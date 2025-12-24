'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import ModernHeader from '@client/landing/components/modern-header';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  questionType?: 'age' | 'players' | 'experience' | 'feeling' | 'budget' | null;
}

const QUESTION_OPTIONS = {
  age: ['2-4 años', '5-7 años', '8-11 años', '12+ años', 'Familia'],
  players: ['2', '3-4', '5 o más'],
  experience: ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'],
  feeling: ['Reírse y pasarlo bien', 'Jugar todos juntos', 'Algo tranquilo', 'Algo diferente'],
  budget: ['<20 €', '20-30 €', '30-45 €', 'Me da igual'],
};

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Inicializar con mensaje de bienvenida de la IA
  useEffect(() => {
    const welcomeMessage: Message = {
      id: '1',
      role: 'assistant',
      content: '¡Hola! 👋 Soy tu asistente para encontrar el juego de mesa perfecto. Te haré algunas preguntas para conocerte mejor y recomendarte los mejores juegos.\n\n¿Para quién es el regalo?',
      timestamp: new Date(),
      questionType: 'age',
    };
    setMessages([welcomeMessage]);
    setIsInitializing(false);
    
    // Focus en el input después de un momento
    setTimeout(() => {
      inputRef.current?.focus();
    }, 500);
  }, []);

  // Scroll automático al final cuando hay nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleOptionClick = (option: string, questionType: string) => {
    // Enviar la opción seleccionada como si fuera un mensaje del usuario
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: option,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    sendMessage([...messages, userMessage], questionType);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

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
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Si la IA indica que tiene todas las respuestas, redirigir a resultados
        if (data.recommendationsReady && data.games) {
          sessionStorage.setItem('recommendedGames', JSON.stringify(data.games));
          sessionStorage.setItem('chatHistory', JSON.stringify([...currentMessages, assistantMessage]));
          setTimeout(() => {
            router.push('/results');
          }, 2000);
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
    return QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex flex-col">
      <ModernHeader onStart={() => router.push('/')} />

      {/* Chat Container */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 pt-24 pb-8">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-6 mb-6">
          {messages.map((message) => {
            const options = getOptionsForQuestion(message.questionType);
            const showOptions = message.role === 'assistant' && options.length > 0 && !isLoading;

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
                        ? 'bg-orange-500 text-white'
                        : 'bg-white/90 backdrop-blur-sm text-slate-900 border border-slate-200 shadow-lg'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {message.content}
                    </p>
                  </div>
                </div>

                {/* Options Buttons */}
                {showOptions && (
                  <div className="flex justify-start mt-3 mb-6">
                    <div className="max-w-[80%] md:max-w-[70%] flex flex-wrap gap-2">
                      {options.map((option, index) => (
                        <button
                          key={index}
                          onClick={() => handleOptionClick(option, message.questionType!)}
                          disabled={isLoading}
                          className="px-4 py-2 bg-white border-2 border-slate-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 text-slate-900 font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                          {option}
                        </button>
                      ))}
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
              className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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
