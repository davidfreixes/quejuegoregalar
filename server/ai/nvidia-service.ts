/**
 * NVIDIA AI Service - Servicio para obtener recomendaciones de juegos usando NVIDIA API
 */

import { ENV_CONFIG } from '@lib/env.config';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface GameRecommendationRequest {
  age: string;
  players: string;
  experience: string;
  feeling: string;
  budget: string;
}

/** Error de la llamada al proveedor, con el dato que decide si se reintenta. */
export class NvidiaAIError extends Error {
  readonly status?: number;
  readonly reintentable: boolean;

  constructor(
    message: string,
    opciones: { status?: number; reintentable: boolean }
  ) {
    super(message);
    this.name = 'NvidiaAIError';
    this.status = opciones.status;
    this.reintentable = opciones.reintentable;
  }
}

/**
 * Presupuesto de tiempo de una llamada al LLM.
 *
 * El total se queda por debajo de los 10 s porque es el límite de ejecución más
 * estricto de una función serverless en Vercel. Pasarse no da un error legible:
 * la plataforma corta la función y el usuario se queda mirando el "escribiendo…"
 * para siempre. Si el plan permite más, subir PRESUPUESTO_TOTAL_MS y declarar el
 * maxDuration correspondiente en la ruta.
 */
const TIMEOUT_POR_INTENTO_MS = 7_000;
const PRESUPUESTO_TOTAL_MS = 9_500;
const MAX_INTENTOS = 3;
const ESPERA_BASE_MS = 300;

/**
 * Qué se reintenta y qué no.
 *
 * Un 429 o un 5xx son transitorios: el proveedor está saturado y el mismo
 * cuerpo puede funcionar un segundo después. Un 400/401/403 no: la petición o la
 * clave están mal y reintentar solo gasta el presupuesto para acabar fallando
 * igual, pero más tarde.
 */
function esEstadoReintentable(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class NvidiaAIService {
  private apiKey: string;
  private model: string;
  private fallbackModel: string;
  private baseUrl = 'https://integrate.api.nvidia.com/v1/chat/completions';

  constructor() {
    if (!ENV_CONFIG.NVIDIA_API_KEY) {
      throw new Error('NVIDIA_API_KEY no está configurada');
    }
    this.apiKey = ENV_CONFIG.NVIDIA_API_KEY;
    this.model = ENV_CONFIG.AI_MODEL;
    this.fallbackModel = ENV_CONFIG.AI_FALLBACK_MODEL;
  }

  /**
   * Genera recomendaciones de juegos basadas en las respuestas del usuario
   */
  async generateGameRecommendations(
    request: GameRecommendationRequest
  ): Promise<string> {
    const systemPrompt = `Eres un experto en juegos de mesa que ayuda a encontrar el juego perfecto para regalar.
Debes analizar las respuestas del usuario y recomendar juegos de mesa específicos que cumplan con sus criterios.
Responde SOLO con un array JSON de nombres de juegos (en español), sin explicaciones adicionales.
Ejemplo de formato: ["Catan", "Ticket to Ride", "Azul", "Codenames", "Wingspan"]`;

    const userPrompt = `Necesito recomendaciones de juegos de mesa para regalar con estas características:
- Edad: ${request.age}
- Número de jugadores: ${request.players}
- Experiencia con juegos de mesa: ${request.experience}
- Sensación deseada: ${request.feeling}
- Presupuesto: ${request.budget}

Por favor, recomienda entre 5 y 10 juegos de mesa específicos que cumplan estos criterios.
Responde SOLO con un array JSON de nombres de juegos en español, sin explicaciones adicionales.`;

    const messages: AIMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    const response = await this.generate(messages, {
      temperature: 0.7,
      maxTokens: 500,
    });

    return response.content;
  }

  /**
   * Genera respuesta usando NVIDIA API
   */
  async generate(
    messages: AIMessage[],
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<AIResponse> {
    const finDelPlazo = Date.now() + PRESUPUESTO_TOTAL_MS;
    let ultimoError: unknown;

    for (let intento = 1; intento <= MAX_INTENTOS; intento++) {
      const restante = finDelPlazo - Date.now();
      if (restante <= 0) break;

      try {
        return await this.intentarGenerar(
          messages,
          options,
          Math.min(TIMEOUT_POR_INTENTO_MS, restante)
        );
      } catch (error) {
        ultimoError = error;

        // El modelo ya no existe en NVIDIA (pasó con Llama 3.1 8B: 410 Gone y el
        // chat entero sin IA). Se pasa al de respaldo en vez de rendirse.
        if (
          error instanceof NvidiaAIError &&
          (error.status === 404 || error.status === 410) &&
          this.fallbackModel &&
          this.model !== this.fallbackModel &&
          intento < MAX_INTENTOS
        ) {
          console.error(
            `[nvidia] el modelo ${this.model} no está disponible (${error.status}); uso ${this.fallbackModel}`
          );
          this.model = this.fallbackModel;
          continue;
        }

        const reintentable =
          error instanceof NvidiaAIError ? error.reintentable : false;
        if (!reintentable || intento === MAX_INTENTOS) break;

        // Backoff exponencial con algo de jitter, para no sincronizar todos los
        // reintentos del mismo minuto contra un proveedor que ya va justo.
        const espera =
          ESPERA_BASE_MS * 2 ** (intento - 1) + Math.floor(Math.random() * 150);

        // Solo se espera si después queda tiempo para un intento de verdad.
        if (Date.now() + espera + 500 >= finDelPlazo) break;

        console.warn(
          `[nvidia] intento ${intento}/${MAX_INTENTOS} fallido (${
            error instanceof Error ? error.message : 'desconocido'
          }); reintentando en ${espera} ms`
        );
        await dormir(espera);
      }
    }

    throw ultimoError instanceof Error
      ? ultimoError
      : new NvidiaAIError('NVIDIA API: fallo desconocido', {
          reintentable: false,
        });
  }

  /** Un único intento, con su propio timeout. */
  private async intentarGenerar(
    messages: AIMessage[],
    options: { temperature?: number; maxTokens?: number } | undefined,
    timeoutMs: number
  ): Promise<AIResponse> {
    let response: Response;
    try {
      response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 1000,
          // Los Nemotron "razonan" por defecto: con los max_tokens cortos del chat
          // (50–500) gastaban todo pensando y devolvían el texto vacío. Apagado,
          // contestan en 1–5 s con la misma calidad para estas tareas.
          ...(this.model.includes('nemotron')
            ? { chat_template_kwargs: { enable_thinking: false } }
            : {}),
        }),
        // Sin esto, una llamada que se queda colgada agota la función entera y el
        // chat nunca contesta. Era la causa más probable de los "se queda
        // pensando y no responde".
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      // Timeout del AbortSignal o fallo de red: los dos son transitorios.
      const esTimeout =
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.name === 'AbortError');
      throw new NvidiaAIError(
        esTimeout
          ? `NVIDIA API: sin respuesta en ${timeoutMs} ms`
          : `NVIDIA API: fallo de red (${
              error instanceof Error ? error.message : 'desconocido'
            })`,
        { reintentable: true }
      );
    }

    if (!response.ok) {
      const cuerpo = await response
        .json()
        .catch(() => ({ error: { message: response.statusText } }));
      throw new NvidiaAIError(
        `NVIDIA API error ${response.status}: ${
          cuerpo.error?.message || response.statusText
        }`,
        { status: response.status, reintentable: esEstadoReintentable(response.status) }
      );
    }

    const data = await response.json().catch(() => null);
    const content = data?.choices?.[0]?.message?.content;

    // Antes esto era `|| ''`, así que una respuesta vacía del modelo -por filtro
    // de contenido, por corte de tokens o por un fallo del proveedor- se daba por
    // buena y el chat contestaba con una burbuja en blanco. Contarlo como fallo
    // permite reintentar y, si no hay suerte, deja que actúen los fallbacks por
    // reglas del handler.
    if (typeof content !== 'string' || content.trim() === '') {
      throw new NvidiaAIError('NVIDIA API: respuesta vacía del modelo', {
        reintentable: true,
      });
    }

    return { content, usage: data.usage };
  }

  /**
   * Parsea la respuesta JSON de la IA
   */
  parseJSONResponse<T>(content: string): T {
    // Intenta extraer JSON de bloques de código markdown
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]) as T;
    }

    // Intenta encontrar JSON en el contenido
    const jsonStart = content.indexOf('[');
    const jsonEnd = content.lastIndexOf(']') + 1;
    if (jsonStart !== -1 && jsonEnd > jsonStart) {
      return JSON.parse(content.substring(jsonStart, jsonEnd)) as T;
    }

    // Intenta parsear directamente
    return JSON.parse(content) as T;
  }
}

/**
 * Obtiene instancia del servicio NVIDIA AI
 */
export function getNvidiaAIService(): NvidiaAIService {
  return new NvidiaAIService();
}

