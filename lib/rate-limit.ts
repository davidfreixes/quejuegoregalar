import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Rate limiter de ventana fija en memoria.
 *
 * LIMITACIÓN IMPORTANTE: el contador vive en el proceso, así que en un entorno
 * serverless el límite es por instancia, no global. Frena el abuso casual y los
 * scripts sencillos, pero un atacante distribuido puede multiplicar el límite
 * por el número de instancias activas.
 *
 * Cuando el tráfico lo justifique, sustituir el Map por Upstash Redis
 * (@upstash/ratelimit) manteniendo la misma firma de checkRateLimit().
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Cota superior de entradas para que el Map no crezca sin control si llegan
// muchas IPs distintas. Al superarla se purgan las ventanas ya expiradas.
const MAX_BUCKETS = 10_000;

function pruneExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

/**
 * Identifica al cliente. Detrás de Vercel `x-forwarded-for` lo pone el proxy y
 * es fiable; si algún día se sirve la app sin proxy delante, esta cabecera es
 * falsificable y habría que usar solo req.socket.remoteAddress.
 */
export function getClientId(req: NextApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Consume una unidad de cuota para `key`.
 *
 * @param key       Identificador del cliente ya prefijado por endpoint,
 *                  p. ej. `chat:1.2.3.4`.
 * @param limit     Peticiones permitidas por ventana.
 * @param windowMs  Duración de la ventana en milisegundos.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > MAX_BUCKETS) {
    pruneExpired(now);
  }

  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      ok: true,
      limit,
      remaining: limit - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.resetAt - now) / 1000)
  );

  return {
    ok: existing.count <= limit,
    limit,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds,
  };
}

/**
 * Aplica el límite y, si se ha superado, responde 429 y devuelve false.
 * El llamante solo tiene que hacer `if (!enforceRateLimit(...)) return;`.
 */
export function enforceRateLimit(
  req: NextApiRequest,
  res: NextApiResponse,
  options: { name: string; limit: number; windowMs: number; id?: string }
): boolean {
  const id = options.id ?? getClientId(req);
  const result = checkRateLimit(
    `${options.name}:${id}`,
    options.limit,
    options.windowMs
  );

  res.setHeader('X-RateLimit-Limit', String(result.limit));
  res.setHeader('X-RateLimit-Remaining', String(result.remaining));

  if (!result.ok) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
    res.status(429).json({
      success: false,
      error: 'Demasiadas peticiones. Espera un momento e inténtalo de nuevo.',
    });
    return false;
  }

  return true;
}
