'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import ChatHeader from '@client/landing/components/chat-header';
import ProductCarousel, { Product } from '@client/landing/components/product-carousel';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  questionType?: 'recipient' | 'players' | 'duration' | 'experience' | 'feeling' | 'budget' | 'additional' | 'additional-info' | null;
  games?: string[]; // Juegos recomendados en este mensaje
}

const QUESTION_OPTIONS = {
  recipient: ['Para mí', 'Para un amigo/a', 'Para un niño/a', 'Para mi pareja', 'Para una familia'],
  players: ['2', '3–4', '5 o más'],
  duration: ['15-30 minutos', '30-60 minutos', '1-2 horas', 'Más de 2 horas'],
  experience: ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'],
  feeling: [
    'Pensar y planificar (estrategia, lógica)',
    'Resolver retos o acertijos (puzzles, deducción)',
    'Competir de forma ligera (ganar/perder sin estrés)',
    'Jugar cooperando (todos juntos contra el juego)',
    'Reírse y sorprenderse (party, social)',
    'No lo sé / algo sencillo (fallback seguro)',
  ],
  budget: ['<20 €', '20–30 €', '30–45 €', 'Me da igual'],
  additional: ['Sí, quiero añadir algo', 'No, ya está todo'],
};

// Tipos de preguntas que permiten múltiples selecciones
const MULTIPLE_SELECTION_QUESTIONS: Array<'duration' | 'feeling'> = ['duration', 'feeling'];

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
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});

  // Mapeo de contexto del hero a opciones de recipient
  const contextToRecipient: Record<string, string> = {
    'Necesito un juego para una familia': 'Para una familia',
    'Quiero un regalo para un amigo': 'Para un amigo/a',
    'Busco un juego para un niño': 'Para un niño/a',
    'Quiero un juego para mi pareja': 'Para mi pareja',
  };

  // Ref para rastrear si ya se inicializó para evitar ejecuciones duplicadas
  const initializedRef = useRef<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Ref para rastrear la última ruta completa para detectar navegaciones
  const lastRouteRef = useRef<string>('');

  // Inicializar con mensaje de bienvenida de la IA
  useEffect(() => {
    // Limpiar timeout anterior si existe
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Esperar a que el router esté listo antes de procesar el contexto
    if (!router.isReady) return;
    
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
    if (initializedRef.current === contextKey && messages.length > 0 && !routeChanged) {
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
    
    let welcomeContent = '¡Hola! 👋 Vamos a ayudarte a encontrar el juego de mesa perfecto.\n\n';
    
    // Si hay contexto del hero, responder automáticamente la primera pregunta
    let autoAnswer: string | null = null;
    
    if (context && contextToRecipient[context]) {
      autoAnswer = contextToRecipient[context];
      // Mostrar primero la pregunta, luego indicar que ya se detectó la respuesta
      welcomeContent += '¿Para quién va dirigido el juego?\n\n';
      welcomeContent += `Veo que estás buscando algo ${autoAnswer.toLowerCase()}. Perfecto, continuemos.`;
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
    
    // Focus en el input después de un momento
    setTimeout(() => {
      inputRef.current?.focus();
    }, 500);
    
    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [router.isReady, router.query.context, router.asPath]);

  // Scroll automático al final cuando hay nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleOptionClick = (option: string, questionType: string) => {
    const allowsMultiple = MULTIPLE_SELECTION_QUESTIONS.includes(questionType as 'duration' | 'feeling');
    
    if (allowsMultiple) {
      // Para preguntas de selección múltiple, agregar/quitar de la lista
      setSelectedOptions((prev) => {
        const currentSelections = prev[questionType] || [];
        const isSelected = currentSelections.includes(option);
        const newSelections = isSelected
          ? currentSelections.filter((o) => o !== option)
          : [...currentSelections, option];
        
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
    setIsLoading(true);
    
    // Limpiar selecciones
    setSelectedOptions((prev) => {
      const newState = { ...prev };
      delete newState[questionType];
      return newState;
    });
    
    sendMessage(currentMessages, questionType);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // Si hay productos mostrados, limpiarlos al enviar un nuevo mensaje
    if (recommendedProducts.length > 0) {
      setRecommendedProducts([]);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setInput('');
    setIsLoading(true);

    // Detectar qué tipo de pregunta se está respondiendo basándose en el último mensaje de la IA
    const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();
    const questionType = lastAssistantMessage?.questionType || null;

    sendMessage(currentMessages, questionType);
  };

  const sendMessage = async (currentMessages: Message[], questionType: string | null) => {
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
          })),
          lastQuestionType: questionType,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.message,
          timestamp: new Date(),
          questionType: data.nextQuestionType || null,
          games: data.games || undefined,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Si la IA indica que tiene todas las respuestas, guardar datos
        if (data.recommendationsReady) {
          // Guardar juegos (para compatibilidad)
          if (data.games && data.games.length > 0) {
            sessionStorage.setItem('recommendedGames', JSON.stringify(data.games));
          }
          
          // Guardar productos completos si están disponibles (preferido)
          if (data.products && data.products.length > 0) {
            sessionStorage.setItem('recommendedProducts', JSON.stringify(data.products));
            // Usar productos directamente sin necesidad de buscar
            // Validar y limpiar productos antes de establecerlos
            const validatedProducts = data.products.map((p: any) => {
              // Asegurar que amazonUrl sea válida
              let amazonUrl = p.amazonUrl;
              if (!amazonUrl || !amazonUrl.startsWith('http')) {
                if (p.asin) {
                  amazonUrl = `https://www.amazon.es/dp/${p.asin}`;
                } else {
                  amazonUrl = `https://www.amazon.es/s?k=${encodeURIComponent(p.title || p.gameName || 'juego de mesa')}`;
                }
              }
              
              return {
                id: p.asin || `product-${Date.now()}-${Math.random()}`,
                title: p.title || p.gameName || 'Producto sin título',
                price: p.price,
                imageUrl: p.imageUrl,
                amazonUrl: amazonUrl,
                delivery: p.delivery || 'Entrega rápida',
              };
            });
            setRecommendedProducts(validatedProducts);
          } else if (data.games && data.games.length > 0) {
            // Si no hay productos pero sí hay nombres de juegos, buscar productos
            sessionStorage.setItem('chatHistory', JSON.stringify([...currentMessages, assistantMessage]));
            fetchProducts(data.games);
          }
        } else if (data.recommendationsReady) {
          // Si recommendationsReady es true pero no hay juegos, mostrar error
          console.error('No se pudieron extraer los juegos de la respuesta');
          const errorMessage: Message = {
            id: (Date.now() + 2).toString(),
            role: 'assistant',
            content: 'Lo siento, hubo un problema al procesar las recomendaciones. Por favor, intenta de nuevo.',
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, errorMessage]);
        }
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta de nuevo.',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Lo siento, hubo un error. Por favor, intenta de nuevo.',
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

  const getOptionsForQuestion = (questionType: string | null | undefined): string[] => {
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
          searchTerms: gameNames.map(name => `${name} juego de mesa`),
          marketplace: 'es',
        }),
      });

      const data = await response.json();

      if (data.success && data.products) {
        setRecommendedProducts(data.products);
      } else {
        console.error('Error fetching products:', data.error);
        // Crear productos básicos con los nombres de los juegos
        const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
        setRecommendedProducts(
          gameNames.map((name, index) => {
            const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(name + ' juego de mesa')}`;
            const amazonUrl = affiliateTag 
              ? (baseUrl.includes('?') 
                  ? `${baseUrl}&tag=${affiliateTag}`
                  : `${baseUrl}?tag=${affiliateTag}`)
              : baseUrl;
            
            return {
              id: `game-${index}`,
              title: name,
              price: undefined,
              imageUrl: undefined,
              amazonUrl: amazonUrl,
              delivery: 'Entrega rápida',
            };
          })
        );
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Crear productos básicos en caso de error
      const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
      setRecommendedProducts(
        gameNames.map((name, index) => {
          const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(name + ' juego de mesa')}`;
          const amazonUrl = affiliateTag 
            ? (baseUrl.includes('?') 
                ? `${baseUrl}&tag=${affiliateTag}`
                : `${baseUrl}?tag=${affiliateTag}`)
            : baseUrl;
          
          return {
            id: `game-${index}`,
            title: name,
            price: undefined,
            imageUrl: undefined,
            amazonUrl: amazonUrl,
            delivery: 'Entrega rápida',
          };
        })
      );
    } finally {
      setIsLoadingProducts(false);
    }
  };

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

  const handleNewChat = () => {
    // Limpiar el ref para permitir reinicialización
    initializedRef.current = null;
    
    // Limpiar timeout si existe
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Navegar a /chat sin contexto para limpiar el parámetro de la URL
    router.push('/chat', undefined, { shallow: true });
    
    // Limpiar el estado del chat
    setMessages([]);
    setRecommendedProducts([]);
    setInput('');
    setSelectedOptions({});
    setIsLoading(false);
    setIsInitializing(true);
    
    // Reiniciar con mensaje de bienvenida sin contexto
    let welcomeContent = '¡Hola! 👋 Vamos a ayudarte a encontrar el juego de mesa perfecto.\n\n';
    welcomeContent += '¿Para quién va dirigido el juego?';
    
    const welcomeMessage: Message = {
      id: '1',
      role: 'assistant',
      content: welcomeContent,
      timestamp: new Date(),
      questionType: 'recipient',
    };
    
    setMessages([welcomeMessage]);
    setIsInitializing(false);
    
    // Focus en el input después de un momento
    setTimeout(() => {
      inputRef.current?.focus();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex flex-col">
      <ChatHeader onNewChat={handleNewChat} />

      {/* Chat Container */}
      <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full px-4 pt-24 pb-8">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-6 mb-6">
          {messages.map((message, index) => {
            const options = getOptionsForQuestion(message.questionType);
            
            // Solo mostrar opciones para el último mensaje del asistente con questionType
            // que no tenga respuesta del usuario después
            let showOptions = false;
            
            if (message.role === 'assistant' && message.questionType && options.length > 0) {
              // Verificar si hay un mensaje del usuario después de este
              const hasUserResponseAfter = messages.slice(index + 1).some(m => m.role === 'user');
              
              // Verificar si hay un mensaje del asistente después de este con questionType
              const hasAssistantAfter = messages.slice(index + 1).some(
                m => m.role === 'assistant' && m.questionType !== null && m.questionType !== undefined
              );
              
              // Solo mostrar opciones si:
              // 1. No hay respuesta del usuario después
              // 2. No hay otro mensaje del asistente con questionType después
              // 3. No está cargando
              showOptions = !hasUserResponseAfter && !hasAssistantAfter && !isLoading;
            }

            return (
              <div key={message.id}>
                <div
                  className={`flex ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-6 py-4 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg'
                        : 'bg-white/95 backdrop-blur-sm text-slate-900 border border-slate-200/80 shadow-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed text-base">
                      {message.content}
                    </p>
                  </div>
                </div>

                {/* Options Buttons */}
                {showOptions && (() => {
                  const questionType = message.questionType!;
                  const allowsMultiple = MULTIPLE_SELECTION_QUESTIONS.includes(questionType as 'duration' | 'feeling');
                  const currentSelections = selectedOptions[questionType] || [];
                  
                  return (
                    <div className="flex justify-start mt-2 mb-4">
                      <div className="max-w-[80%] md:max-w-[70%]">
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {options.map((option, index) => {
                            const isSelected = currentSelections.includes(option);
                            return (
                              <button
                                key={index}
                                onClick={() => handleOptionClick(option, questionType)}
                                disabled={isLoading}
                                className={`cursor-pointer px-4 py-2.5 text-sm backdrop-blur-sm border-2 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:scale-95 ${
                                  isSelected && allowsMultiple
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
                              onClick={() => handleConfirmMultipleSelection(questionType)}
                              disabled={isLoading}
                              className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            >
                              Continuar ({currentSelections.length} seleccionada{currentSelections.length > 1 ? 's' : ''})
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Mostrar productos si este mensaje tiene recomendaciones */}
                {message.games && message.games.length > 0 && (
                  <div className="flex justify-start mt-4 mb-6">
                    <div className="w-full">
                      {isLoadingProducts ? (
                        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 shadow-lg">
                          <div className="flex items-center justify-center gap-3">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                            <p className="text-slate-600">Cargando productos...</p>
                          </div>
                        </div>
                      ) : recommendedProducts.length > 0 ? (
                        <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-slate-200 shadow-lg">
                          <ProductCarousel
                            products={recommendedProducts}
                            onLike={(product) => {
                              console.log('Producto liked:', product);
                            }}
                            onDislike={(product) => {
                              console.log('Producto disliked:', product);
                            }}
                            onFavorite={(product) => {
                              console.log('Producto favorited:', product);
                            }}
                            onShare={(product) => {
                              console.log('Producto shared:', product);
                            }}
                          />
                          <div className="mt-4 pt-4 border-t border-slate-200">
                            <button
                              onClick={handleRegenerateRecommendations}
                              className="w-full px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-all duration-200"
                            >
                              Ver otras opciones o modificar preferencias
                            </button>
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
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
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
              placeholder="Escribe tu respuesta o selecciona una opción..."
              disabled={isLoading || isInitializing}
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-slate-900 placeholder-slate-400 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading || isInitializing}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg"
            >
              <PaperAirplaneIcon className="w-5 h-5" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
