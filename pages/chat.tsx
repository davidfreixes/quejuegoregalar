'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import PageHead from '@client/general/components/page-head';
import ChatHeader from '@client/chat/components/chat-header';
import ProductCarousel, {
  Product,
} from '@client/chat/components/product-carousel';
import ConfirmationModal from '@client/chat/components/confirmation-modal';
import FavoritesSidebar from '@client/chat/components/favorites-sidebar';
import { Send, ArrowLeft, ArrowRightIcon } from 'lucide-react';
import {
  getProductKey,
  getStableProductId,
} from '@lib/utils/deduplicate-products';
import {
  convertChatPreferencesToFilters,
} from '@lib/utils/chat-preferences-to-filters';
import { getOGPreset } from '@lib/og-presets';
import { getSiteDomain } from '@lib/seo';
import { LEGAL_ROUTES } from '@lib/legal-routes';
const CHAT_STORAGE_KEY = 'chatSession';
const CHAT_SHOULD_RESTORE_KEY = 'chatShouldRestore';
const FAVORITES_STORAGE_KEY = 'favoriteProducts';

// Helper para verificar si localStorage está disponible
const isLocalStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

// Helper para guardar en localStorage de forma segura
const saveToLocalStorage = (key: string, value: string): boolean => {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage no está disponible');
    return false;
  }
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error('Error guardando en localStorage:', error);
    return false;
  }
};

// Helper para leer de localStorage de forma segura
const getFromLocalStorage = (key: string): string | null => {
  if (!isLocalStorageAvailable()) {
    return null;
  }
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error('Error leyendo de localStorage:', error);
    return null;
  }
};

// Helper para eliminar de localStorage de forma segura
const removeFromLocalStorage = (key: string): void => {
  if (!isLocalStorageAvailable()) return;
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error eliminando de localStorage:', error);
  }
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  questionType?:
  | 'recipient'
  | 'child-age'
  | 'players'
  | 'duration'
  | 'experience'
  | 'feeling'
  | 'theme'
  | 'budget'
  | 'additional'
  | 'additional-info'
  | null;
  games?: string[]; // Juegos recomendados en este mensaje
  products?: Product[]; // Productos recomendados en este mensaje
}

const QUESTION_OPTIONS = {
  recipient: [
    'Para un niño/a',
    'Para un adolescente',
    'Para un adulto',
    'Para una familia',
  ],
  'child-age': ['2-4 años', '5-7 años', '8-11 años'],
  players: ['Solo', '2 personas', '3–4 personas', '5 o más', 'No lo sé'],
  duration: ['15-30 minutos', '30-60 minutos', '1-2 horas', 'Más de 2 horas'],
  experience: ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'],
  feeling: [
    'Pensar y planificar',
    'Resolver retos o acertijos',
    'Competir',
    'Jugar cooperando',
    'Reírse y sorprenderse',
    'No lo sé / algo sencillo',
  ],
  theme: [
    'Magia y fantasía',
    'Espacio y futuro',
    'Exploración y aventuras',
    'Detectives y misterios',
    'Animales y naturaleza',
    'Época histórica',
    'Deportes y competición',
    'No lo sé',
  ],
  budget: ['<20 €', '20–30 €', '30–45 €', '>45 €', 'Me da igual'],
  additional: ['Sí, quiero añadir algo', 'No, ya está todo'],
};

// Tipos de preguntas que permiten múltiples selecciones
const MULTIPLE_SELECTION_QUESTIONS: Array<
  'duration' | 'feeling' | 'players' | 'theme' | 'budget'
> = ['duration', 'feeling', 'players', 'theme', 'budget'];

// El resultado de formatMessageContent se inyecta con dangerouslySetInnerHTML,
// así que el contenido debe escaparse ANTES de añadir cualquier etiqueta. Sin
// esto, un mensaje (del usuario o devuelto por la IA) que contenga HTML se
// ejecuta en el navegador.
const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Función para formatear el contenido del mensaje (convertir markdown básico y mejorar formato)
const formatMessageContent = (content: string): string => {
  // Escapar primero: a partir de aquí las únicas etiquetas son las que añadimos nosotros
  let formatted = escapeHtml(content);

  // Normalizar múltiples saltos de línea consecutivos (máximo 2 saltos = 1 párrafo)
  formatted = formatted.replace(/\n{3,}/g, '\n\n');

  // Convertir **texto** a <strong>texto</strong> (negrita)
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>');

  // Dividir en líneas y procesar
  const lines = formatted.split('\n');
  const result: string[] = [];
  let inList = false;
  let pendingParagraph: string[] = [];

  const flushParagraph = () => {
    if (pendingParagraph.length > 0) {
      result.push(`<p>${pendingParagraph.join(' ')}</p>`);
      pendingParagraph = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const listMatch = lines[i].match(/^[\s]*[-*]\s+(.+)$/);

    if (listMatch) {
      // Es un elemento de lista
      flushParagraph(); // Cerrar cualquier párrafo pendiente

      if (!inList) {
        result.push('<ul class="list-disc list-inside my-2 space-y-1">');
        inList = true;
      }
      result.push(`<li class="ml-2">${listMatch[1]}</li>`);
    } else if (line) {
      // Es una línea de texto normal
      if (inList) {
        result.push('</ul>');
        inList = false;
      }
      pendingParagraph.push(line);
    } else {
      // Línea vacía - finalizar párrafo si hay contenido pendiente
      flushParagraph();
    }
  }

  // Finalizar elementos pendientes
  flushParagraph();
  if (inList) {
    result.push('</ul>');
  }

  return result.join('');
};

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const firstOptionsRef = useRef<HTMLDivElement>(null);
  const productsContainerRef = useRef<HTMLDivElement>(null);
  const lastProductsCountRef = useRef<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string[]>
  >({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showGoBackModal, setShowGoBackModal] = useState(false);
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [isFavoritesSidebarOpen, setIsFavoritesSidebarOpen] = useState(false);
  const [loadingMoreProducts, setLoadingMoreProducts] = useState<
    Record<string, boolean>
  >({});
  const [hasMoreProductsMap, setHasMoreProductsMap] = useState<
    Record<string, boolean>
  >({});

  // Session ID management
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Mapeo de contexto del hero a opciones de recipient
  const contextToRecipient: Record<string, string> = {
    nino: 'Para un niño/a',
    adolescente: 'Para un adolescente',
    adulto: 'Para un adulto',
    familia: 'Para una familia',
    // Mantener compatibilidad con contextos antiguos
    niño: 'Para un niño/a', // Mantener compatibilidad con versión anterior
    mi: 'Para un adulto',
    amigo: 'Para un adulto',
    pareja: 'Para un adulto',
  };

  // Ref para rastrear si ya se inicializó para evitar ejecuciones duplicadas
  const initializedRef = useRef<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Ref para rastrear la última ruta completa para detectar navegaciones
  const lastRouteRef = useRef<string>('');
  // Ref para evitar guardar durante la restauración
  const isRestoringRef = useRef(false);
  // Ref para rastrear si ya se intentó restaurar
  const hasTriedRestoreRef = useRef(false);

  // Generate or retrieve session ID on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const STORAGE_KEY = 'chat_session_id';

    // A través de los helpers con try/catch definidos arriba: el acceso directo
    // a localStorage lanza en Safari privado o con cookies bloqueadas, y eso
    // rompía el montaje del chat entero.
    const existingSessionId = getFromLocalStorage(STORAGE_KEY);

    if (existingSessionId) {
      setSessionId(existingSessionId);
      return;
    }

    let newSessionId: string;
    try {
      newSessionId = crypto.randomUUID();
    } catch {
      // Fallback si crypto.randomUUID() no está disponible
      newSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    }

    // Si no se puede persistir, la sesión sigue siendo válida en memoria; solo
    // no se reutilizará al recargar.
    saveToLocalStorage(STORAGE_KEY, newSessionId);
    setSessionId(newSessionId);
  }, []);

  // Guardar estado en localStorage cuando cambie - COMENTADO: No guardamos el chat cuando el usuario se va
  // useEffect(() => {
  //   // No guardar si estamos en el servidor
  //   if (typeof window === 'undefined') {
  //     console.log('⚠️ Guardado bloqueado: servidor');
  //     return;
  //   }
  //
  //   // No guardar si estamos restaurando
  //   if (isRestoringRef.current) {
  //     console.log('⚠️ Guardado bloqueado: restaurando');
  //     return;
  //   }
  //
  //   // No guardar si no hay mensajes
  //   if (messages.length === 0) {
  //     console.log('⚠️ Guardado bloqueado: sin mensajes');
  //     return;
  //   }

  //   console.log('💾 Intentando guardar chat...', {
  //     messagesCount: messages.length,
  //     isRestoring: isRestoringRef.current,
  //     hasWindow: typeof window !== 'undefined'
  //   });

  //   try {
  //     const sessionData = {
  //       messages: messages.map(msg => ({
  //         ...msg,
  //         timestamp: msg.timestamp.toISOString(),
  //       })),
  //       recommendedProducts,
  //       selectedOptions,
  //       input,
  //     };
  //
  //     const serialized = JSON.stringify(sessionData);
  //     console.log('📦 Datos serializados:', {
  //       size: serialized.length,
  //       messagesCount: sessionData.messages.length
  //     });
  //
  //     const saved = saveToLocalStorage(CHAT_STORAGE_KEY, serialized);
  //
  //     if (saved) {
  //       // Marcar que se debe restaurar la próxima vez
  //       saveToLocalStorage(CHAT_SHOULD_RESTORE_KEY, 'true');
  //       console.log('✅ Chat guardado en localStorage', {
  //         messagesCount: messages.length,
  //         productsCount: recommendedProducts.length,
  //         key: CHAT_STORAGE_KEY
  //       });
  //
  //       // Verificar que se guardó correctamente
  //       const verify = getFromLocalStorage(CHAT_STORAGE_KEY);
  //       if (verify) {
  //         console.log('✅ Verificación: datos guardados correctamente');
  //       } else {
  //         console.error('❌ Verificación fallida: no se encontraron datos guardados');
  //       }
  //     } else {
  //       console.error('❌ No se pudo guardar en localStorage');
  //     }
  //   } catch (error) {
  //     console.error('❌ Error saving chat session:', error);
  //   }
  // }, [messages, recommendedProducts, selectedOptions, input]);

  // Restaurar estado desde localStorage al cargar (solo una vez)
  useEffect(() => {
    // No restaurar si estamos en el servidor
    if (typeof window === 'undefined') {
      return;
    }

    if (!router.isReady) {
      return;
    }

    // Solo intentar restaurar una vez
    if (hasTriedRestoreRef.current) {
      return;
    }

    const shouldRestore =
      getFromLocalStorage(CHAT_SHOULD_RESTORE_KEY) === 'true';

    // Marcar que ya se intentó restaurar
    hasTriedRestoreRef.current = true;

    if (shouldRestore) {
      try {
        const savedSession = getFromLocalStorage(CHAT_STORAGE_KEY);

        if (savedSession) {
          const sessionData = JSON.parse(savedSession);

          // Restaurar mensajes con timestamps convertidos
          if (sessionData.messages && sessionData.messages.length > 0) {
            isRestoringRef.current = true;

            const restoredMessages = sessionData.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp),
            }));

            setMessages(restoredMessages);
            setRecommendedProducts(sessionData.recommendedProducts || []);
            setSelectedOptions(sessionData.selectedOptions || {});
            setInput(sessionData.input || '');
            setIsInitializing(false);
            setIsLoading(false);

            // Marcar como inicializado para evitar reinicialización
            initializedRef.current = 'restored';
            lastRouteRef.current = router.asPath;

            // Focus en el input después de un momento y resetear flag
            setTimeout(() => {
              inputRef.current?.focus();
              isRestoringRef.current = false;
            }, 500);

            return; // No ejecutar la inicialización normal
          }
        }
      } catch (error) {
        console.error('❌ Error restoring chat session:', error);
        // Si hay error, limpiar y continuar con inicialización normal
        removeFromLocalStorage(CHAT_STORAGE_KEY);
        removeFromLocalStorage(CHAT_SHOULD_RESTORE_KEY);
      }
    }
  }, [router.isReady]); // Solo ejecutar cuando router esté listo

  // Inicializar con mensaje de bienvenida de la IA (solo si no se restauró)
  useEffect(() => {
    // Esperar a que el router esté listo
    if (!router.isReady) return;

    // No inicializar si hay una sesión guardada que debería restaurarse
    // (el useEffect de restauración se encargará de eso)
    const shouldRestore =
      getFromLocalStorage(CHAT_SHOULD_RESTORE_KEY) === 'true';
    if (shouldRestore) {
      // Si ya se restauró, no hacer nada
      if (initializedRef.current === 'restored') {
        return;
      }
      // Si aún no se restauró, esperar un momento
      return;
    }

    // No inicializar si ya hay mensajes y está marcado como inicializado
    if (messages.length > 0 && initializedRef.current !== null) {
      return;
    }

    // Limpiar timeout anterior si existe
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const context = router.query.context as string | undefined;
    const contextKey = context || 'no-context';

    // Usar router.asPath para detectar cuando se navega al chat (incluso con el mismo contexto)
    // Esto asegura que se reinicialice cuando vuelves de la landing
    const currentRoute = router.asPath;
    const routeChanged = lastRouteRef.current !== currentRoute;

    // Si la ruta cambió (navegación nueva al chat), limpiar el ref para permitir reinicialización
    if (routeChanged) {
      initializedRef.current = null;
      lastRouteRef.current = currentRoute;
    }

    // Si ya se inicializó con este contexto y hay mensajes, y la ruta no cambió, no hacer nada
    if (
      initializedRef.current === contextKey &&
      messages.length > 0 &&
      !routeChanged
    ) {
      return;
    }

    // Verificar una vez más si hay sesión guardada antes de limpiar
    const shouldRestoreCheck =
      getFromLocalStorage(CHAT_SHOULD_RESTORE_KEY) === 'true';
    if (shouldRestoreCheck && initializedRef.current !== 'restored') {
      return;
    }
    // Limpiar estado anterior cuando cambia el contexto o es la primera vez
    setMessages([]);
    setRecommendedProducts([]);
    setInput('');
    setSelectedOptions({});
    setIsLoading(false);
    setIsInitializing(true);

    // Marcar como inicializado
    initializedRef.current = contextKey;

    let welcomeContent =
      '¡Hola! 👋 Vamos a ayudarte a encontrar el juego de mesa perfecto.\n\n';

    // Si hay contexto del hero, responder automáticamente la primera pregunta
    let autoAnswer: string | null = null;

    if (context && contextToRecipient[context]) {
      autoAnswer = contextToRecipient[context];
      // Mostrar primero la pregunta, luego indicar que ya se detectó la respuesta
      welcomeContent += '¿Para quién va dirigido el juego?\n\n';
      // Mapear las respuestas a la forma en segunda persona (la IA habla al usuario)
      let recipientText: string;
      if (autoAnswer === 'Para un adulto') {
        recipientText = 'para un adulto';
      } else if (autoAnswer === 'Para una familia') {
        recipientText = 'para una familia';
      } else {
        recipientText = autoAnswer.toLowerCase();
      }
      welcomeContent += `Veo que estás buscando algo ${recipientText}. Perfecto, continuemos.`;
    } else {
      welcomeContent += '¿Para quién va dirigido el juego?';
    }

    const welcomeMessage: Message = {
      id: '1',
      role: 'assistant',
      content: welcomeContent,
      timestamp: new Date(),
      questionType: 'recipient',
    };

    const initialMessages: Message[] = [welcomeMessage];

    // Si hay respuesta automática, agregarla como mensaje del usuario
    if (autoAnswer) {
      const autoUserMessage: Message = {
        id: '2',
        role: 'user',
        content: autoAnswer,
        timestamp: new Date(),
      };
      initialMessages.push(autoUserMessage);
    }

    setMessages(initialMessages);
    setIsInitializing(false);

    // Si hay respuesta automática, enviarla después de un breve delay
    if (autoAnswer) {
      timeoutRef.current = setTimeout(() => {
        setIsLoading(true);
        // Usar el array de mensajes actualizado
        const messagesToSend = [...initialMessages];
        fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: messagesToSend.map((msg) => ({
              role: msg.role,
              content: msg.content,
              questionType: msg.questionType || undefined,
            })),
            lastQuestionType: 'recipient',
            session_id: sessionId || undefined,
            context: router.query.context as string | undefined,
          }),
        })
          .then((response) => response.json())
          .then((data) => {
            if (data.success) {
              const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.message,
                timestamp: new Date(),
                questionType: data.nextQuestionType || null,
              };
              setMessages((prev) => [...prev, assistantMessage]);
            }
            setIsLoading(false);
          })
          .catch((error) => {
            console.error('Error:', error);
            setIsLoading(false);
          });
        timeoutRef.current = null;
      }, 800);
    }

    // Focus en móvil: scroll a las opciones de la primera pregunta
    // En desktop: focus en el input
    setTimeout(() => {
      // Detectar si es móvil (ancho de pantalla menor a 768px)
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

      if (isMobile && firstOptionsRef.current) {
        // En móvil: hacer scroll a las opciones y enfocar el primer botón
        firstOptionsRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
        // Enfocar el primer botón de opciones después de un pequeño delay
        setTimeout(() => {
          const firstButton = firstOptionsRef.current?.querySelector('button');
          if (firstButton) {
            firstButton.focus();
          }
        }, 300);
      } else {
        // En desktop: focus en el input
        inputRef.current?.focus();
      }
    }, 500);

    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [router.isReady, router.query.context, router.asPath]);

  // Scroll automático al final cuando hay nuevos mensajes (pero no cuando hay productos)
  useEffect(() => {
    // No hacer scroll si hay productos recién cargados - el useEffect de productos se encargará
    const hasProducts = messages.some((m) => m.products && m.products.length > 0);
    if (!hasProducts) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Scroll a los productos cuando se cargan
  useEffect(() => {
    const productsCount = messages.reduce(
      (count, m) => count + (m.products?.length || 0),
      0
    );

    // Solo hacer scroll si hay productos nuevos (el contador aumentó)
    if (productsCount > lastProductsCountRef.current) {
      lastProductsCountRef.current = productsCount;
      // Delay para asegurar que el DOM se haya actualizado y el ref esté disponible
      setTimeout(() => {
        if (productsContainerRef.current) {
          // Calcular la posición del elemento
          const element = productsContainerRef.current;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset;

          // Calcular altura del header (variable según breakpoint)
          // h-14 (56px) en móvil, h-16 (64px) en sm, h-20 (80px) en md+
          const headerHeight = window.innerWidth >= 768
            ? 80  // md: h-20
            : window.innerWidth >= 640
              ? 64  // sm: h-16
              : 56; // base: h-14

          // Scroll con offset para dejar espacio para el header + padding extra
          const scrollOffset = offsetPosition - headerHeight - 20; // 20px de padding extra

          window.scrollTo({
            top: scrollOffset,
            behavior: 'smooth',
          });
        }
      }, 500);
    } else if (productsCount > 0) {
      // Actualizar el contador incluso si no hacemos scroll
      lastProductsCountRef.current = productsCount;
    }
  }, [messages]);

  // Ref para evitar guardar durante la carga inicial
  const isInitialLoadRef = useRef(true);
  const hasLoadedFavoritesRef = useRef(false);

  // Cargar favoritos desde localStorage al montar
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasLoadedFavoritesRef.current) return; // Solo cargar una vez

    try {
      const savedFavorites = getFromLocalStorage(FAVORITES_STORAGE_KEY);
      if (savedFavorites) {
        const parsed = JSON.parse(savedFavorites);
        if (Array.isArray(parsed)) {
          setFavoriteProducts(parsed);
        }
      }
      hasLoadedFavoritesRef.current = true;
      // Marcar que la carga inicial terminó después de un breve delay
      setTimeout(() => {
        isInitialLoadRef.current = false;
      }, 200);
    } catch (error) {
      console.error('Error cargando favoritos:', error);
      hasLoadedFavoritesRef.current = true;
      isInitialLoadRef.current = false;
    }
  }, []);

  // Guardar favoritos en localStorage cuando cambien (pero no durante la carga inicial)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isInitialLoadRef.current) return; // No guardar durante la carga inicial
    if (!hasLoadedFavoritesRef.current) return; // No guardar antes de cargar

    try {
      const serialized = JSON.stringify(favoriteProducts);
      saveToLocalStorage(FAVORITES_STORAGE_KEY, serialized);
    } catch (error) {
      console.error('Error guardando favoritos:', error);
    }
  }, [favoriteProducts]);

  const PLAYERS_NO_LO_SE = 'No lo sé';
  const THEME_NO_LO_SE = 'No lo sé';
  const FEELING_NO_LO_SE = 'No lo sé / algo sencillo';
  const BUDGET_ME_DA_IGUAL = 'Me da igual';

  const handleOptionClick = (option: string, questionType: string) => {
    const allowsMultiple = MULTIPLE_SELECTION_QUESTIONS.includes(
      questionType as 'duration' | 'feeling' | 'players' | 'theme' | 'budget'
    );

    if (allowsMultiple) {
      // Para preguntas de selección múltiple, agregar/quitar de la lista
      setSelectedOptions((prev) => {
        const currentSelections = prev[questionType] || [];
        const isSelected = currentSelections.includes(option);
        let newSelections: string[];

        if (questionType === 'players') {
          // "No lo sé" y otros rangos no pueden marcarse juntos
          if (isSelected) {
            newSelections = currentSelections.filter((o) => o !== option);
          } else if (option === PLAYERS_NO_LO_SE) {
            newSelections = [PLAYERS_NO_LO_SE];
          } else if (currentSelections.includes(PLAYERS_NO_LO_SE)) {
            newSelections = [option];
          } else {
            newSelections = [...currentSelections, option];
          }
        } else if (questionType === 'theme') {
          // "No lo sé" y otros temas no pueden marcarse juntos
          if (isSelected) {
            newSelections = currentSelections.filter((o) => o !== option);
          } else if (option === THEME_NO_LO_SE) {
            newSelections = [THEME_NO_LO_SE];
          } else if (currentSelections.includes(THEME_NO_LO_SE)) {
            newSelections = [option];
          } else {
            newSelections = [...currentSelections, option];
          }
        } else if (questionType === 'feeling') {
          // "No lo sé / algo sencillo" y otros sentimientos no pueden marcarse juntos
          if (isSelected) {
            newSelections = currentSelections.filter((o) => o !== option);
          } else if (option === FEELING_NO_LO_SE) {
            newSelections = [FEELING_NO_LO_SE];
          } else if (currentSelections.includes(FEELING_NO_LO_SE)) {
            newSelections = [option];
          } else {
            newSelections = [...currentSelections, option];
          }
        } else if (questionType === 'budget') {
          // "Me da igual" y otros presupuestos no pueden marcarse juntos
          if (isSelected) {
            newSelections = currentSelections.filter((o) => o !== option);
          } else if (option === BUDGET_ME_DA_IGUAL) {
            newSelections = [BUDGET_ME_DA_IGUAL];
          } else if (currentSelections.includes(BUDGET_ME_DA_IGUAL)) {
            newSelections = [option];
          } else {
            newSelections = [...currentSelections, option];
          }
        } else {
          newSelections = isSelected
            ? currentSelections.filter((o) => o !== option)
            : [...currentSelections, option];
        }

        return {
          ...prev,
          [questionType]: newSelections,
        };
      });
    } else {
      // Para preguntas de selección única, enviar inmediatamente
      // Limpiar selecciones para esta pregunta antes de enviar
      setSelectedOptions((prev) => {
        const newState = { ...prev };
        delete newState[questionType];
        return newState;
      });

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: option,
        timestamp: new Date(),
      };

      const currentMessages = [...messages, userMessage];
      setMessages(currentMessages);

      // Si es la última pregunta, agregar mensaje de búsqueda antes del loading
      // Para 'additional', solo mostrar si el usuario seleccionó "No, ya está todo"
      // Para 'additional-info', siempre mostrar porque es la última pregunta
      const shouldShowSearchingMessage =
        questionType === 'budget' ||
        questionType === 'additional-info' ||
        (questionType === 'additional' && option === 'No, ya está todo');

      if (shouldShowSearchingMessage) {
        const searchingMessage: Message = {
          id: (Date.now() + 0.5).toString(),
          role: 'assistant',
          content: 'Buscando los productos recomendados para ti...',
          timestamp: new Date(),
          questionType: null,
        };
        setMessages((prev) => [...prev, searchingMessage]);
      }

      setIsLoading(true);
      sendMessage(currentMessages, questionType);
    }
  };

  const handleConfirmMultipleSelection = (questionType: string) => {
    const selections = selectedOptions[questionType] || [];
    if (selections.length === 0) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: selections.join(', '),
      timestamp: new Date(),
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);

    // Limpiar selecciones
    setSelectedOptions((prev) => {
      const newState = { ...prev };
      delete newState[questionType];
      return newState;
    });

    // Si es la última pregunta, agregar mensaje de búsqueda antes del loading
    // Para 'additional-info', siempre mostrar porque es la última pregunta
    // Nota: 'additional' no es una pregunta de selección múltiple, pero por consistencia lo incluimos
    if (questionType === 'budget' || questionType === 'additional-info') {
      const searchingMessage: Message = {
        id: (Date.now() + 0.5).toString(),
        role: 'assistant',
        content: 'Buscando los productos recomendados para ti...',
        timestamp: new Date(),
        questionType: null,
      };
      setMessages((prev) => [...prev, searchingMessage]);
    }

    setIsLoading(true);
    sendMessage(currentMessages, questionType);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // NO limpiar productos aquí - se limpiarán solo cuando lleguen nuevos productos del backend
    // Esto permite que los productos recomendados se mantengan visibles durante la conversación

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setInput('');

    // Detectar qué tipo de pregunta se está respondiendo basándose en el último mensaje de la IA
    const lastAssistantMessage = messages
      .filter((m) => m.role === 'assistant')
      .pop();
    const questionType = lastAssistantMessage?.questionType || null;

    // Si es la última pregunta, agregar mensaje de búsqueda antes del loading
    // Solo mostrar para 'additional-info' porque es la última pregunta cuando el usuario quiere añadir algo
    if (questionType === 'additional-info') {
      const searchingMessage: Message = {
        id: (Date.now() + 0.5).toString(),
        role: 'assistant',
        content: 'Buscando los productos recomendados para ti...',
        timestamp: new Date(),
        questionType: null,
      };
      setMessages((prev) => [...prev, searchingMessage]);
    }

    setIsLoading(true);
    sendMessage(currentMessages, questionType);
  };

  const sendMessage = async (
    currentMessages: Message[],
    questionType: string | null
  ) => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: currentMessages.map((msg) => ({
            role: msg.role,
            content: msg.content,
            questionType: msg.questionType || undefined,
            games: msg.games || undefined, // Incluir juegos recomendados
            products: msg.products || undefined, // Incluir productos recomendados
          })),
          lastQuestionType: questionType,
          session_id: sessionId || undefined,
          context: router.query.context as string | undefined,
        }),
        // Tope propio del cliente. El servidor ya se limita por dentro, pero si
        // la función se queda colgada o la plataforma la corta sin responder, sin
        // esto el "escribiendo…" se queda puesto indefinidamente y el chat parece
        // muerto. Con el corte, al menos se ofrece reintentar.
        signal: AbortSignal.timeout(25_000),
      });

      const data = await response.json();

      if (data.success) {
        // Si hay una siguiente pregunta, añadir un mensaje de feedback corto primero
        // NO mostrar feedback después de la pregunta del presupuesto ni de la pregunta adicional
        if (
          data.nextQuestionType &&
          !data.recommendationsReady &&
          questionType !== 'budget' &&
          questionType !== 'additional'
        ) {
          // Generar feedback contextual basado en la respuesta del usuario y el tipo de pregunta
          let feedbackMessage = '';

          // Feedback según el tipo de pregunta respondida
          if (questionType === 'recipient') {
            const feedbackOptions = [
              '¡Perfecto! Va a estar encantad@ 🎁',
              '¡Genial! Vamos bien 👍',
              '¡Estupendo! Esto me ayuda mucho ✨',
              '¡Muy bien! Sigamos 🎯',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          } else if (questionType === 'child-age') {
            const feedbackOptions = [
              '¡Perfecto! Buscaré juegos para esa edad 🧒',
              '¡Genial! Tengo juegos perfectos para esa edad 🎲',
              '¡Estupendo! Vamos a encontrar algo ideal ✨',
              '¡Muy bien! Sé exactamente qué buscar 🎯',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          } else if (questionType === 'players') {
            const feedbackOptions = [
              '¡Perfecto! Esto me ayuda mucho 👥',
              '¡Genial! Sigamos... 👍',
              '¡Entendido! Continuemos 🎯',
              '¡Muy bien! Casi lo tenemos ✨',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          } else if (questionType === 'duration') {
            const feedbackOptions = [
              '¡Perfecto! Esto me ayuda mucho ⏱️',
              '¡Genial! Entendido 👍',
              '¡Muy bien! Continuemos 🎲',
              '¡Estupendo! Vamos progresando ✨',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          } else if (questionType === 'experience') {
            const feedbackOptions = [
              '¡Perfecto! Buscaré algo adecuado 🎯',
              '¡Genial! Entendido 👍',
              '¡Muy bien! Ya casi terminamos ✨',
              '¡Estupendo! Eso ayuda mucho 🎲',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          } else if (questionType === 'feeling') {
            const feedbackOptions = [
              '¡Perfecto! Me encanta saberlo 🎮',
              '¡Genial! Entendido 👍',
              '¡Muy bien! Quedan pocas preguntas ✨',
              '¡Estupendo! Esto define mucho 🎯',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          } else if (questionType === 'theme') {
            const feedbackOptions = [
              '¡Perfecto! Gran elección 🌟',
              '¡Genial! Ya casi tenemos todo 👍',
              '¡Muy bien! Solo una pregunta más ✨',
              '¡Estupendo! Me encanta ese estilo 🎲',
            ];
            feedbackMessage =
              feedbackOptions[
              Math.floor(Math.random() * feedbackOptions.length)
              ];
          }

          const feedbackMessagesArray: Message[] = [
            {
              id: (Date.now() + 0.5).toString(),
              role: 'assistant',
              content: feedbackMessage,
              timestamp: new Date(),
              questionType: null,
            },
            {
              id: (Date.now() + 1).toString(),
              role: 'assistant',
              content: data.message,
              timestamp: new Date(),
              questionType: data.nextQuestionType || null,
              games: data.games || undefined,
            },
          ];
          setMessages((prev) => [...prev, ...feedbackMessagesArray]);
        } else {
          // Si no hay siguiente pregunta o las recomendaciones están listas, solo añadir el mensaje principal
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: data.message,
            timestamp: new Date(),
            questionType: data.nextQuestionType || null,
            games: data.games || undefined,
          };

          setMessages((prev) => {
            const updatedMessages = [...prev, assistantMessage];
            // Si las recomendaciones están listas y hay juegos, asegurarse de que el mensaje tenga los games
            if (
              data.recommendationsReady &&
              data.games &&
              data.games.length > 0
            ) {
              updatedMessages[updatedMessages.length - 1] = {
                ...assistantMessage,
                games: data.games,
              };
            }
            return updatedMessages;
          });
        }

        // Si la IA indica que tiene todas las respuestas, guardar datos
        if (data.recommendationsReady) {
          // Guardar juegos (para compatibilidad)
          if (data.games && data.games.length > 0) {
            sessionStorage.setItem(
              'recommendedGames',
              JSON.stringify(data.games)
            );
          }

          // Procesar productos después de un pequeño delay para que el mensaje se renderice primero
          setTimeout(() => {
            // Guardar productos completos si están disponibles (preferido)
            if (data.products && data.products.length > 0) {
              sessionStorage.setItem(
                'recommendedProducts',
                JSON.stringify(data.products)
              );
              // Usar productos directamente sin necesidad de buscar
              // Validar y limpiar productos antes de establecerlos
              const validatedProducts = data.products.map((p: any, index: number) => {
                // Asegurar que amazonUrl sea válida
                let amazonUrl = p.amazonUrl;
                if (!amazonUrl || !amazonUrl.startsWith('http')) {
                  if (p.asin) {
                    amazonUrl = `https://www.amazon.es/dp/${p.asin}`;
                  } else {
                    amazonUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
                      p.title || p.gameName || 'juego de mesa'
                    )}`;
                  }
                }

                return {
                  id: getStableProductId(p, index),
                  title: p.title || p.gameName || 'Producto sin título',
                  price: p.price,
                  imageUrl: p.imageUrl,
                  amazonUrl: amazonUrl,
                  delivery: p.delivery || 'Entrega rápida',
                  gameName: p.gameName, // Incluir gameName para matching
                  rankingInfo: p.rankingInfo, // Incluir rankingInfo
                };
              });
              setRecommendedProducts(validatedProducts);

              // Actualizar el mensaje con los productos
              setMessages((prev) => {
                const updated = [...prev];
                // Encontrar el último mensaje del asistente con games
                for (let i = updated.length - 1; i >= 0; i--) {
                  if (updated[i].role === 'assistant' && updated[i].games) {
                    updated[i] = {
                      ...updated[i],
                      products: validatedProducts,
                    };
                    break;
                  }
                }
                return updated;
              });
            } else if (data.games && data.games.length > 0) {
              // Si no hay productos pero sí hay nombres de juegos, buscar productos
              setIsLoadingProducts(true);
              fetchProducts(data.games);
            }
          }, 300); // Pequeño delay para que el mensaje se muestre primero
        } else if (data.recommendationsReady) {
          // Si recommendationsReady es true pero no hay juegos, mostrar error
          console.error('No se pudieron extraer los juegos de la respuesta');
          const errorMessage: Message = {
            id: (Date.now() + 2).toString(),
            role: 'assistant',
            content:
              'Lo siento, hubo un problema al procesar las recomendaciones. Por favor, intenta de nuevo.',
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, errorMessage]);
        }
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content:
            'Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta de nuevo.',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error:', error);
      // Distinguir el corte por tiempo: no es lo mismo "algo ha fallado" que
      // "he tardado demasiado". En el segundo caso reintentar suele funcionar,
      // y decirlo evita que el usuario abandone pensando que el chat está roto.
      const esTimeout =
        error instanceof DOMException &&
        (error.name === 'TimeoutError' || error.name === 'AbortError');
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: esTimeout
          ? 'Estoy tardando más de la cuenta. Vuelve a enviarme tu respuesta, por favor.'
          : 'Lo siento, hubo un error. Por favor, intenta de nuevo.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleGoBack = () => {
    // No hacer nada si no hay mensajes o está cargando
    if (messages.length === 0 || isLoading || isInitializing) return;

    // Encontrar la pregunta actual (último mensaje del asistente sin respuesta)
    let currentQuestionIndex = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].questionType) {
        // Verificar que no tenga respuesta después
        const hasResponse = messages
          .slice(i + 1)
          .some((m) => m.role === 'user');
        if (!hasResponse) {
          currentQuestionIndex = i;
          break;
        }
      }
    }

    // Si no hay pregunta actual sin respuesta, no hacer nada
    if (currentQuestionIndex === -1) return;

    // Encontrar la última respuesta del usuario (antes de la pregunta actual)
    let lastUserResponseIndex = -1;
    for (let i = currentQuestionIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserResponseIndex = i;
        break;
      }
    }

    // Si no hay respuesta del usuario, no se puede volver atrás
    if (lastUserResponseIndex === -1) return;

    // Encontrar la pregunta anterior (el mensaje del asistente antes de la última respuesta)
    let previousQuestionIndex = -1;
    for (let i = lastUserResponseIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].questionType) {
        previousQuestionIndex = i;
        break;
      }
    }

    // Si no hay pregunta anterior, no hacer nada
    if (previousQuestionIndex === -1) return;

    // Eliminar: la pregunta actual, la última respuesta del usuario, y cualquier mensaje entre ellos
    const indicesToRemove: number[] = [];

    // Eliminar desde la pregunta anterior + 1 hasta la pregunta actual (incluyendo la respuesta)
    for (let i = previousQuestionIndex + 1; i <= currentQuestionIndex; i++) {
      indicesToRemove.push(i);
    }

    // Crear nuevo array sin los mensajes a eliminar
    const newMessages = messages.filter(
      (_, index) => !indicesToRemove.includes(index)
    );

    // Limpiar productos recomendados si se estaban mostrando
    if (recommendedProducts.length > 0) {
      setRecommendedProducts([]);
    }

    // Limpiar selecciones de la pregunta que se eliminó
    if (messages[currentQuestionIndex].questionType) {
      const questionType = messages[currentQuestionIndex].questionType!;
      setSelectedOptions((prev) => {
        const newState = { ...prev };
        delete newState[questionType];
        return newState;
      });
    }

    // Actualizar mensajes
    setMessages(newMessages);

    // Limpiar input
    setInput('');

    // Asegurarse de que no esté cargando
    setIsLoading(false);

    // Focus en el input
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Función para saltar/pasar una pregunta (selecciona todas las opciones)
  // Cuando el usuario hace clic en "Pasar pregunta", significa que no tiene preferencia,
  // por lo que se seleccionan todas las opciones disponibles para no filtrar resultados
  const handleSkipQuestion = (questionType: string) => {
    if (isLoading || isInitializing) return;

    const options = getOptionsForQuestion(questionType);
    if (!options || options.length === 0) return;

    // SIEMPRE enviar todas las opciones al backend cuando se pasa una pregunta
    // Esto indica "sin preferencia" y no filtra resultados
    const allOptions = options.join(', ');

    // Mensaje visual para el usuario
    const displayMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: 'Sin preferencia',
      timestamp: new Date(),
    };

    // Mensaje para el backend (con todas las opciones)
    const backendMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: allOptions, // Todas las opciones para que no se filtre
      timestamp: new Date(),
    };

    // Mostrar al usuario el mensaje simple
    const displayMessages = [...messages, displayMessage];
    setMessages(displayMessages);

    // Limpiar selecciones
    setSelectedOptions((prev) => {
      const newState = { ...prev };
      delete newState[questionType];
      return newState;
    });

    // Activar loading antes de enviar
    setIsLoading(true);

    // Enviar al servidor con todas las opciones
    const backendMessages = [...messages, backendMessage];
    sendMessage(backendMessages, questionType);
  };

  // Verificar si se puede saltar una pregunta
  const canSkipQuestion = (questionType: string | null | undefined): boolean => {
    if (!questionType) return false;
    // No permitir saltar recipient ni child-age
    return questionType !== 'recipient' && questionType !== 'child-age';
  };

  // Verificar si se puede volver atrás para un mensaje específico (la pregunta actual sin respuesta)
  const canGoBackForMessage = (messageIndex: number): boolean => {
    if (messages.length === 0 || isLoading || isInitializing) return false;
    if (messageIndex < 0 || messageIndex >= messages.length) return false;

    const message = messages[messageIndex];

    // Solo se puede volver atrás desde mensajes del asistente con questionType
    if (message.role !== 'assistant' || !message.questionType) return false;

    // Verificar que NO haya una respuesta del usuario después de esta pregunta
    // (es la pregunta actual, sin respuesta aún)
    const hasUserResponseAfter = messages
      .slice(messageIndex + 1)
      .some((m) => m.role === 'user');

    if (hasUserResponseAfter) return false; // Si ya tiene respuesta, no es la pregunta actual

    // Verificar que haya al menos otra pregunta del asistente antes de esta
    // (para no mostrar el botón en la primera pregunta)
    const previousAssistantQuestions = messages
      .slice(0, messageIndex)
      .filter((m) => m.role === 'assistant' && m.questionType);

    if (previousAssistantQuestions.length === 0) return false;

    // Verificar que sea el último mensaje del asistente con questionType
    // (la pregunta actual que se está mostrando)
    const isLastAssistantQuestion = !messages
      .slice(messageIndex + 1)
      .some((m) => m.role === 'assistant' && m.questionType);

    return isLastAssistantQuestion;
  };

  const getOptionsForQuestion = (
    questionType: string | null | undefined
  ): string[] => {
    if (!questionType || !(questionType in QUESTION_OPTIONS)) return [];
    // La pregunta 'additional-info' es abierta, no tiene opciones
    if (questionType === 'additional-info') return [];
    return QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];
  };

  const fetchProducts = async (gameNames: string[]) => {
    setIsLoadingProducts(true);
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          searchTerms: gameNames.map((name) => `${name} juego de mesa`),
          marketplace: 'es',
        }),
      });

      const data = await response.json();

      if (data.success && data.products) {
        // Validar y limpiar productos antes de establecerlos, incluyendo rankingInfo
        const validatedProducts = data.products.map((p: any, index: number) => {
          // Asegurar que amazonUrl sea válida
          let amazonUrl = p.amazonUrl;
          if (!amazonUrl || !amazonUrl.startsWith('http')) {
            if (p.asin) {
              amazonUrl = `https://www.amazon.es/dp/${p.asin}`;
            } else {
              amazonUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
                p.title || p.gameName || 'juego de mesa'
              )}`;
            }
          }

          return {
            id: getStableProductId(p, index),
            title: p.title || p.gameName || 'Producto sin título',
            price: p.price,
            imageUrl: p.imageUrl,
            amazonUrl: amazonUrl,
            delivery: p.delivery || 'Entrega rápida',
            asin: p.asin,
            gameName: p.gameName, // Incluir gameName para matching
            rankingInfo: p.rankingInfo, // Incluir rankingInfo
          };
        });
        setRecommendedProducts(validatedProducts);

        // Actualizar el mensaje con los productos
        setMessages((prev) => {
          const updated = [...prev];
          // Encontrar el último mensaje del asistente con games
          for (let i = updated.length - 1; i >= 0; i--) {
            if (updated[i].role === 'assistant' && updated[i].games) {
              updated[i] = {
                ...updated[i],
                products: validatedProducts,
              };
              break;
            }
          }
          return updated;
        });
      } else {
        console.error('Error fetching products:', data.error);
        // Crear productos básicos con los nombres de los juegos
        const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
        const fallbackProducts = gameNames.map((name, index) => {
          const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
            name + ' juego de mesa'
          )}`;
          const amazonUrl = affiliateTag
            ? baseUrl.includes('?')
              ? `${baseUrl}&tag=${affiliateTag}`
              : `${baseUrl}?tag=${affiliateTag}`
            : baseUrl;

          return {
            id: `game-${index}`,
            title: name,
            price: undefined,
            imageUrl: undefined,
            amazonUrl: amazonUrl,
            delivery: 'Entrega rápida',
          };
        });
        setRecommendedProducts(fallbackProducts);

        // Actualizar el mensaje con los productos
        setMessages((prev) => {
          const updated = [...prev];
          // Encontrar el último mensaje del asistente con games
          for (let i = updated.length - 1; i >= 0; i--) {
            if (updated[i].role === 'assistant' && updated[i].games) {
              updated[i] = {
                ...updated[i],
                products: fallbackProducts,
              };
              break;
            }
          }
          return updated;
        });
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Crear productos básicos en caso de error
      const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
      const errorFallbackProducts = gameNames.map((name, index) => {
        const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
          name + ' juego de mesa'
        )}`;
        const amazonUrl = affiliateTag
          ? baseUrl.includes('?')
            ? `${baseUrl}&tag=${affiliateTag}`
            : `${baseUrl}?tag=${affiliateTag}`
          : baseUrl;

        return {
          id: `game-${index}`,
          title: name,
          price: undefined,
          imageUrl: undefined,
          amazonUrl: amazonUrl,
          delivery: 'Entrega rápida',
        };
      });
      setRecommendedProducts(errorFallbackProducts);

      // Actualizar el mensaje con los productos
      setMessages((prev) => {
        const updated = [...prev];
        // Encontrar el último mensaje del asistente con games
        for (let i = updated.length - 1; i >= 0; i--) {
          if (updated[i].role === 'assistant' && updated[i].games) {
            updated[i] = {
              ...updated[i],
              products: errorFallbackProducts,
            };
            break;
          }
        }
        return updated;
      });
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // Feature a medio conectar: no hay ningún control que llame a esto todavía.
  // Se conserva en lugar de borrarla porque es funcionalidad pensada, no residuo.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleRegenerateRecommendations = () => {
    setRecommendedProducts([]);
    // El usuario puede seguir hablando para modificar la petición
    const regenerateMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: 'Quiero ver otras opciones o modificar mis preferencias',
      timestamp: new Date(),
    };
    const updatedMessages = [...messages, regenerateMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    sendMessage(updatedMessages, null);
  };

  // Handler to load more products for a specific message
  const handleLoadMoreProducts = async (messageId: string) => {
    const message = messages.find((m) => m.id === messageId);
    if (!message || !message.products) return;

    // Prevent multiple simultaneous loads
    if (loadingMoreProducts[messageId]) return;

    setLoadingMoreProducts((prev) => ({ ...prev, [messageId]: true }));

    const currentProducts = message.products;
    const currentCount = currentProducts.length;

    try {
      // Convert chat preferences to filters to ensure products respect user characteristics
      const filters = convertChatPreferencesToFilters(selectedOptions);

      const response = await fetch('/api/products/filtered', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          offset: currentCount,
          limit: 5, // Load 5 more products
          filters: filters, // Use converted filters to respect user characteristics
          chatPreferences: selectedOptions, // Also pass preferences for API to use
          sortBy: 'rating',
          sortOrder: 'desc',
        }),
      });

      const data = await response.json();

      if (data.success && data.products && data.products.length > 0) {
        // Validate and clean new products
        const validatedProducts = data.products.map((p: any, index: number) => {
          let amazonUrl = p.amazonUrl;
          if (!amazonUrl || !amazonUrl.startsWith('http')) {
            if (p.asin) {
              amazonUrl = `https://www.amazon.es/dp/${p.asin}`;
            } else {
              amazonUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
                p.title || p.gameName || 'juego de mesa'
              )}`;
            }
          }

          return {
            id: getStableProductId(p, index),
            title: p.title || p.gameName || 'Producto sin título',
            price: p.price,
            imageUrl: p.imageUrl,
            amazonUrl: amazonUrl,
            delivery: p.delivery || 'Entrega rápida',
            asin: p.asin,
            gameName: p.gameName,
            rankingInfo: p.rankingInfo,
          };
        });

        // Create a Set of existing product keys to avoid duplicates
        const existingKeys = new Set(
          currentProducts.map((p) => getProductKey(p)).filter((key) => key)
        );

        // Filter out duplicates from new products
        const newProducts = validatedProducts.filter((p) => {
          const key = getProductKey(p);
          return key && !existingKeys.has(key);
        });

        // Only update if there are actually new products
        if (newProducts.length > 0) {
          // Update the message with new products appended
          setMessages((prev) => {
            const updated = [...prev];
            const messageIndex = updated.findIndex((m) => m.id === messageId);
            if (messageIndex !== -1 && updated[messageIndex]) {
              updated[messageIndex] = {
                ...updated[messageIndex],
                products: [...currentProducts, ...newProducts],
              };
            }
            return updated;
          });

          // Update hasMore status based on API response and whether we got new products
          setHasMoreProductsMap((prev) => ({
            ...prev,
            [messageId]: data.hasMore === true,
          }));
        } else {
          // No new products (all were duplicates) - mark as no more available
          setHasMoreProductsMap((prev) => ({
            ...prev,
            [messageId]: false,
          }));
        }
      } else {
        // No more products from API
        setHasMoreProductsMap((prev) => ({
          ...prev,
          [messageId]: false,
        }));
      }
    } catch (error) {
      console.error('Error loading more products:', error);
      setHasMoreProductsMap((prev) => ({
        ...prev,
        [messageId]: false,
      }));
    } finally {
      setLoadingMoreProducts((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  // Initialize hasMore status when products are first loaded
  useEffect(() => {
    messages.forEach((message) => {
      if (message.products && message.products.length > 0) {
        const messageId = message.id;
        // Only check if not already set
        if (hasMoreProductsMap[messageId] === undefined) {
          // Assume there might be more products initially
          setHasMoreProductsMap((prev) => ({
            ...prev,
            [messageId]: true,
          }));
        }
      }
    });
  }, [messages]);

  const handleNewChat = () => {
    // Mostrar modal de confirmación
    setShowConfirmModal(true);
  };

  const handleConfirmNewChat = () => {
    // Limpiar localStorage primero
    removeFromLocalStorage(CHAT_STORAGE_KEY);
    removeFromLocalStorage(CHAT_SHOULD_RESTORE_KEY);

    // Usar window.location.href para forzar un refresh completo
    window.location.href = '/chat';
  };

  const handleGoBackToHome = () => {
    // Mostrar modal de confirmación
    setShowGoBackModal(true);
  };

  const handleConfirmGoBack = () => {
    // Limpiar localStorage primero
    removeFromLocalStorage(CHAT_STORAGE_KEY);
    removeFromLocalStorage(CHAT_SHOULD_RESTORE_KEY);

    // Usar window.location.href para forzar un refresh completo y que las opciones rápidas se muestren
    window.location.href = '/';
  };

  // Funciones para gestionar favoritos
  const handleAddFavorite = (product: Product) => {
    const productId = product.id || product.title;
    setFavoriteProducts((prev) => {
      // Verificar si ya existe
      const exists = prev.some((p) => (p.id || p.title) === productId);
      if (exists) {
        // Si ya existe, eliminarlo (toggle)
        return prev.filter((p) => (p.id || p.title) !== productId);
      }
      // Si no existe, añadirlo
      return [...prev, product];
    });
    // Abrir sidebar cuando se interactúa con favoritos
    setIsFavoritesSidebarOpen(true);
  };

  const handleRemoveFavorite = (product: Product) => {
    const productId = product.id || product.title;
    setFavoriteProducts((prev) =>
      prev.filter((p) => (p.id || p.title) !== productId)
    );
  };

  const handleToggleFavoritesSidebar = () => {
    setIsFavoritesSidebarOpen((prev) => !prev);
  };

  // Crear Set de IDs de favoritos para pasar al ProductCarousel
  const favoriteProductIds = new Set(
    favoriteProducts.map((p) => p.id || p.title)
  );

  const chatPreset = getOGPreset('chat');
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex flex-col">
      <PageHead
        title={chatPreset.title}
        description={chatPreset.description}
        fullUrl={`${getSiteDomain()}${chatPreset.path ?? '/chat'}`}
        openGraphImage={{
          url: chatPreset.image,
          width: 1200,
          height: 630,
          alt: chatPreset.alt,
        }}
      />
      <ChatHeader
        onNewChat={handleNewChat}
        onGoBack={handleGoBackToHome}
        onToggleFavorites={handleToggleFavoritesSidebar}
      />

      {/* Modal de confirmación para nueva búsqueda */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmNewChat}
        title="¿Iniciar nueva búsqueda?"
        message="Se perderá el progreso actual del chat. ¿Estás seguro de que quieres continuar?"
        confirmText="Sí, nueva búsqueda"
        cancelText="Cancelar"
      />

      {/* Modal de confirmación para volver */}
      <ConfirmationModal
        isOpen={showGoBackModal}
        onClose={() => setShowGoBackModal(false)}
        onConfirm={handleConfirmGoBack}
        title="¿Volver a la página principal?"
        message="Se perderá el progreso actual del chat. ¿Estás seguro de que quieres continuar?"
        confirmText="Sí, volver"
        cancelText="Cancelar"
      />

      {/* Sidebar de Favoritos */}
      <FavoritesSidebar
        isOpen={isFavoritesSidebarOpen}
        onClose={() => setIsFavoritesSidebarOpen(false)}
        favorites={favoriteProducts}
        onRemoveFavorite={handleRemoveFavorite}
      />

      {/* Chat Container */}
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 pt-24 pb-8">
        {/* h1 accesible: la página no tenía ninguno (su encabezado superior era
            el logo del header). Se oculta visualmente porque el diseño del chat
            no tiene hueco para un título, pero lo leen los rastreadores y los
            lectores de pantalla. */}
        <h1 className="sr-only">
          Recomendador de juegos de mesa con IA: responde unas preguntas y
          encuentra el juego ideal para regalar
        </h1>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-6 mb-6">
          {messages.map((message, index) => {
            const options = getOptionsForQuestion(message.questionType);

            // Solo mostrar opciones para el último mensaje del asistente con questionType
            // que no tenga respuesta del usuario después
            let showOptions = false;

            if (
              message.role === 'assistant' &&
              message.questionType &&
              options.length > 0
            ) {
              // Verificar si hay un mensaje del usuario después de este
              const hasUserResponseAfter = messages
                .slice(index + 1)
                .some((m) => m.role === 'user');

              // Verificar si hay un mensaje del asistente después de este con questionType
              const hasAssistantAfter = messages
                .slice(index + 1)
                .some(
                  (m) =>
                    m.role === 'assistant' &&
                    m.questionType !== null &&
                    m.questionType !== undefined
                );

              // Solo mostrar opciones si:
              // 1. No hay respuesta del usuario después
              // 2. No hay otro mensaje del asistente con questionType después
              // 3. No está cargando
              showOptions =
                !hasUserResponseAfter && !hasAssistantAfter && !isLoading;
            }

            return (
              <div key={message.id}>
                <div
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                >
                  <div
                    className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-6 py-4 ${message.role === 'user'
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg'
                      : 'bg-white/95 backdrop-blur-sm text-slate-900 border border-slate-200/80 shadow-md'
                      }`}
                  >
                    <div
                      className="leading-relaxed text-base prose prose-slate max-w-none"
                      dangerouslySetInnerHTML={{
                        __html: formatMessageContent(message.content)
                      }}
                    />

                    {/* Botones de navegación - Solo para mensajes del asistente con pregunta actual */}
                    {message.role === 'assistant' &&
                      message.questionType &&
                      canGoBackForMessage(index) && (
                        <div className="mt-2 pt-1 border-t border-slate-200/60 flex items-center justify-between gap-4">
                          <button
                            onClick={handleGoBack}
                            disabled={isLoading || isInitializing}
                            className="cursor-pointer gap-2 inline-flex items-center text-xs font-medium text-slate-600 hover:text-slate-900 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ArrowLeft className="w-3 h-3" />
                            <span>Volver respuesta anterior</span>
                          </button>
                          {canSkipQuestion(message.questionType) && (
                            <button
                              onClick={() => handleSkipQuestion(message.questionType!)}
                              disabled={isLoading || isInitializing}
                              className="cursor-pointer gap-2 inline-flex items-center text-xs font-medium text-slate-600 hover:text-orange-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <span>Pasar pregunta</span>
                              <ArrowRightIcon className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                  </div>
                </div>

                {/* Options Buttons */}
                {showOptions &&
                  (() => {
                    const questionType = message.questionType!;
                    const allowsMultiple =
                      MULTIPLE_SELECTION_QUESTIONS.includes(
                        questionType as 'duration' | 'feeling' | 'players'
                      );
                    const currentSelections =
                      selectedOptions[questionType] || [];
                    // Es la primera pregunta si es el primer mensaje del asistente con opciones que se muestra
                    // Verificar si hay algún mensaje anterior del asistente con opciones que ya fue respondido
                    const hasPreviousAnsweredQuestion = messages
                      .slice(0, index)
                      .some(
                        (m, i) =>
                          m.role === 'assistant' &&
                          m.questionType &&
                          messages
                            .slice(i + 1)
                            .some((msg) => msg.role === 'user')
                      );
                    const isFirstQuestion = !hasPreviousAnsweredQuestion;

                    return (
                      <div
                        ref={isFirstQuestion ? firstOptionsRef : null}
                        className="flex justify-start mt-2 mb-4"
                      >
                        <div className="max-w-[80%] md:max-w-[70%]">
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {options.map((option, index) => {
                              const isSelected =
                                currentSelections.includes(option);
                              return (
                                <button
                                  key={index}
                                  onClick={() =>
                                    handleOptionClick(option, questionType)
                                  }
                                  disabled={isLoading}
                                  className={`cursor-pointer px-4 py-2.5 text-sm backdrop-blur-sm border-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:scale-95 ${isSelected && allowsMultiple
                                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white border-orange-600'
                                    : 'bg-white/95 border-slate-200 hover:border-orange-500 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-50/80 text-slate-700'
                                    }`}
                                >
                                  {option}
                                </button>
                              );
                            })}
                          </div>
                          {allowsMultiple && currentSelections.length > 0 && (
                            <div className="mt-2">
                              <button
                                onClick={() =>
                                  handleConfirmMultipleSelection(questionType)
                                }
                                disabled={isLoading}
                                className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                              >
                                Continuar ({currentSelections.length}{' '}
                                seleccionada
                                {currentSelections.length > 1 ? 's' : ''})
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                {/* Mostrar productos si este mensaje tiene recomendaciones */}
                {message.games && message.games.length > 0 && (
                  <div
                    ref={
                      message.products && message.products.length > 0 &&
                        (() => {
                          // Encontrar el último índice con productos
                          let lastIndex = -1;
                          for (let i = messages.length - 1; i >= 0; i--) {
                            if (messages[i].products && messages[i].products.length > 0) {
                              lastIndex = i;
                              break;
                            }
                          }
                          return index === lastIndex;
                        })()
                        ? productsContainerRef
                        : null
                    }
                    className="flex justify-start mt-4 mb-6"
                  >
                    <div className="w-full">
                      {isLoadingProducts && !message.products ? (
                        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 shadow-lg">
                          <div className="flex items-center justify-center gap-3">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                            <p className="text-slate-600 font-medium">
                              Buscando productos recomendados...
                            </p>
                          </div>
                          <p className="text-sm text-slate-500 text-center mt-2">
                            Esto puede tardar unos segundos
                          </p>
                        </div>
                      ) : message.products && message.products.length > 0 ? (
                        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-slate-200 shadow-lg">
                          <ProductCarousel
                            products={message.products}
                            onFavorite={handleAddFavorite}
                            onShare={() => {
                              // Compartir se gestiona dentro del propio componente
                            }}
                            favoriteProductIds={favoriteProductIds}
                            onLoadMore={() => handleLoadMoreProducts(message.id)}
                            hasMore={hasMoreProductsMap[message.id] ?? true}
                            isLoadingMore={loadingMoreProducts[message.id] ?? false}
                          />
                          <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                            {/* TODO: Abrir en otra rama - botón no acaba de funcionar
                            <Link href={WEBSITE_NAVIGATION.PRODUCTS}>
                              <button
                                onClick={() => {
                                  if (typeof window !== 'undefined') {
                                    sessionStorage.setItem(
                                      'chatPreferences',
                                      JSON.stringify(selectedOptions)
                                    );
                                  }
                                }}
                                className="cursor-pointer w-full px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-md hover:shadow-lg"
                              >
                                Ver todos los productos y explorar más opciones
                              </button>
                            </Link>
                            */}
                            <div className="bg-blue-50/50 backdrop-blur-sm rounded-xl p-4 border border-blue-100">
                              <p className="text-sm text-slate-700 font-medium mb-3">
                                💬 ¿Tienes dudas sobre los juegos?
                              </p>
                              <div className="flex flex-wrap gap-2 mb-2">
                                <button
                                  onClick={() => {
                                    setInput('¿Cuál de estos juegos es mejor para principiantes?');
                                    setTimeout(() => inputRef.current?.focus(), 100);
                                  }}
                                  className="cursor-pointer px-3 py-1.5 text-xs bg-white border border-slate-200 text-slate-700 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-all duration-200"
                                >
                                  ¿Cuál para principiantes?
                                </button>
                                <button
                                  onClick={() => {
                                    setInput('¿Puedes explicarme más sobre estos juegos recomendados?');
                                    setTimeout(() => inputRef.current?.focus(), 100);
                                  }}
                                  className="cursor-pointer px-3 py-1.5 text-xs bg-white border border-slate-200 text-slate-700 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-all duration-200"
                                >
                                  Explícame más
                                </button>
                                <button
                                  onClick={() => {
                                    setInput('¿Cuál de estos juegos es el más divertido?');
                                    setTimeout(() => inputRef.current?.focus(), 100);
                                  }}
                                  className="cursor-pointer px-3 py-1.5 text-xs bg-white border border-slate-200 text-slate-700 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-all duration-200"
                                >
                                  ¿Cuál es más divertido?
                                </button>
                                <button
                                  onClick={() => {
                                    setInput('¿Cuáles son las diferencias entre estos juegos?');
                                    setTimeout(() => inputRef.current?.focus(), 100);
                                  }}
                                  className="cursor-pointer px-3 py-1.5 text-xs bg-white border border-slate-200 text-slate-700 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-all duration-200"
                                >
                                  Comparar juegos
                                </button>
                              </div>
                              <p className="text-xs text-slate-500 italic">
                                Puedes hacer cualquier pregunta sobre los juegos recomendados...
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 border border-slate-200 shadow-lg">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: '0.1s' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Indicador global de carga de productos - se muestra siempre que se estén cargando productos */}
          {isLoadingProducts && recommendedProducts.length === 0 && (
            <div className="flex justify-start mt-4 mb-6">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 shadow-lg max-w-[80%] md:max-w-[70%]">
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                  <p className="text-slate-600 font-medium">
                    Buscando productos recomendados...
                  </p>
                </div>
                <p className="text-sm text-slate-500 text-center mt-2">
                  Esto puede tardar unos segundos
                </p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg p-4">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                messages.some((m) => m.products && m.products.length > 0)
                  ? "Pregúntame sobre los juegos recomendados..."
                  : "Escribe tu respuesta o selecciona una opción..."
              }
              disabled={isLoading || isInitializing}
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-slate-900 placeholder-slate-400 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading || isInitializing}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg"
            >
              <Send className="w-5 h-5" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </div>

          {/* Aviso de tratamiento: el texto del chat se envía a un modelo de
              lenguaje externo, así que hay que informarlo en el punto de
              recogida, no solo en la política de privacidad. */}
          <p className="text-[11px] leading-snug text-slate-400 mt-3">
            Guardamos las conversaciones para mejorar las recomendaciones y las
            interpretamos con un modelo de lenguaje externo. No escribas datos
            personales.{' '}
            <Link
              href={LEGAL_ROUTES.PRIVACY}
              className="underline hover:text-slate-600 transition-colors"
            >
              Más información
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
