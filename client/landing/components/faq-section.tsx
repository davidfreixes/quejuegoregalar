import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  className?: string;
}

const faqs: FAQItem[] = [
  {
    question: '¿Cómo funciona QueJuegoRegalar?',
    answer:
      'QueJuegoRegalar es una herramienta de inteligencia artificial que te ayuda a encontrar el juego de mesa perfecto para regalar. Solo necesitas responder 5 preguntas rápidas sobre la persona, edad, número de jugadores y preferencias. Nuestra IA analiza miles de juegos de BoardGameGeek y te proporciona recomendaciones personalizadas en menos de 60 segundos.',
  },
  {
    question: '¿Es gratis usar la herramienta?',
    answer:
      'Sí, QueJuegoRegalar es completamente gratuito. No hay costos ocultos ni suscripciones. Puedes usar la herramienta todas las veces que quieras para encontrar el juego perfecto para diferentes personas u ocasiones.',
  },
  {
    question: '¿Qué información necesito para obtener recomendaciones?',
    answer:
      'Solo necesitas responder 5 preguntas sencillas: para quién es el regalo (tú, un amigo, un niño, pareja o familia), número de jugadores, duración preferida del juego, nivel de experiencia y tipo de juego que buscas (estrategia, cooperativo, party, etc.). No necesitas saber nada sobre juegos de mesa para usar la herramienta.',
  },
  {
    question: '¿Cómo se generan las recomendaciones?',
    answer:
      'Nuestra inteligencia artificial utiliza una base de datos de miles de juegos de BoardGameGeek, la comunidad más grande de jugadores de mesa del mundo. La IA analiza tus respuestas y encuentra juegos que coinciden con tus preferencias, filtrando solo aquellos con ratings altos verificados por la comunidad.',
  },
  {
    question: '¿Los juegos están disponibles en Amazon?',
    answer:
      'Sí, cada recomendación incluye enlaces directos a Amazon España donde puedes comprar el juego al mejor precio. Los enlaces son de afiliados y nos ayudan a mantener el servicio gratuito. Todos los juegos recomendados están disponibles para compra inmediata.',
  },
  {
    question: '¿Puedo usar esto para cualquier ocasión?',
    answer:
      'Absolutamente. QueJuegoRegalar funciona para cualquier ocasión: cumpleaños, Navidad, aniversarios, regalos sorpresa o simplemente cuando quieras encontrar un nuevo juego. La herramienta se adapta a diferentes edades, grupos y niveles de experiencia.',
  },
  {
    question: '¿Qué es BoardGameGeek y por qué es importante?',
    answer:
      'BoardGameGeek (BGG) es la base de datos más grande y completa de juegos de mesa del mundo, con millones de usuarios que califican y reseñan juegos. Solo recomendamos juegos con ratings altos verificados por esta comunidad, garantizando que cada recomendación sea de calidad probada por miles de jugadores.',
  },
  {
    question: '¿Cuánto tiempo toma el proceso?',
    answer:
      'El proceso completo toma menos de 60 segundos. Responder las 5 preguntas lleva aproximadamente 30-45 segundos, y la IA genera tus recomendaciones personalizadas en tiempo real. En menos de un minuto tendrás una lista de juegos perfectos para regalar.',
  },
  {
    question: '¿Necesito saber de juegos de mesa para usar la herramienta?',
    answer:
      'No, no necesitas ningún conocimiento previo sobre juegos de mesa. La herramienta está diseñada para personas que quieren acertar con un regalo sin tener que investigar durante horas. Solo responde las preguntas con lo que sabes sobre la persona y la IA se encarga del resto.',
  },
  {
    question: '¿Las recomendaciones son realmente personalizadas?',
    answer:
      'Sí, cada recomendación es completamente personalizada basada en tus respuestas específicas. La IA analiza edad, número de jugadores, duración, nivel de experiencia y preferencias de tipo de juego para encontrar opciones que realmente funcionan para tu situación particular.',
  },
];

const FAQSection: React.FC<FAQSectionProps> = ({ className = '' }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // Primer FAQ abierto por defecto

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      className={`py-16 md:py-24 bg-gradient-to-br from-slate-50 to-white ${className}`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Preguntas Frecuentes
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Todo lo que necesitas saber sobre QueJuegoRegalar
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className="bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between focus:outline-none rounded-xl"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                >
                  <h3 className="text-lg font-semibold text-slate-900 pr-8 flex-1">
                    {faq.question}
                  </h3>
                  <div className="flex-shrink-0">
                    {isOpen ? (
                      <ChevronUpIcon className="w-6 h-6 text-orange-500" />
                    ) : (
                      <ChevronDownIcon className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                </button>

                <div
                  id={`faq-answer-${index}`}
                  className={`transition-all duration-300 ease-in-out ${
                    isOpen
                      ? 'max-h-96 opacity-100'
                      : 'max-h-0 opacity-0 overflow-hidden'
                  }`}
                >
                  <div className="px-6 pb-5 pt-0">
                    <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
export { faqs, type FAQItem };
