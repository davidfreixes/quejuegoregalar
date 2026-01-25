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
    question: '¿Qué juego de mesa regalar?',
    answer:
      'QueJuegoRegalar te ayuda a encontrar el juego perfecto para regalar. Solo responde 5 preguntas rápidas sobre la persona, edad, número de jugadores y preferencias. Nuestra IA analiza miles de juegos de BoardGameGeek y te da recomendaciones personalizadas en menos de 60 segundos, sin necesidad de saber nada sobre juegos de mesa.',
  },
  {
    question: '¿Cuál es el mejor juego de mesa para regalar?',
    answer:
      'No hay un "mejor juego" universal, ya que depende de la persona, edad y preferencias. QueJuegoRegalar te ayuda a encontrar el mejor juego específico para cada situación. Solo recomendamos juegos con ratings altos verificados por BoardGameGeek, garantizando calidad probada por miles de jugadores.',
  },
  {
    question: '¿Qué juego de mesa regalar a un niño?',
    answer:
      'Para niños, recomendamos juegos adaptados a su edad y nivel. Nuestra herramienta pregunta la edad del niño y genera recomendaciones apropiadas. Todos los juegos recomendados tienen ratings verificados de BoardGameGeek y están disponibles en Amazon España.',
  },
  {
    question: '¿Qué juego de mesa regalar a una pareja?',
    answer:
      'Para parejas, hay excelentes opciones de juegos para dos jugadores. Nuestra IA considera el número de jugadores, duración preferida y tipo de juego (estrategia, cooperativo, etc.) para recomendar los mejores títulos. El proceso toma menos de 60 segundos y es completamente gratuito.',
  },
  {
    question: '¿Dónde comprar juegos de mesa baratos?',
    answer:
      'Cada recomendación incluye enlaces directos a Amazon España donde puedes comprar los juegos al mejor precio. Los enlaces son de afiliados y nos ayudan a mantener el servicio gratuito. Todos los juegos recomendados están disponibles para compra inmediata con entrega rápida.',
  },
  {
    question: '¿Qué juego de mesa regalar en Navidad?',
    answer:
      'QueJuegoRegalar funciona perfectamente para Navidad, cumpleaños, aniversarios o cualquier ocasión. La herramienta se adapta a diferentes edades, grupos y niveles de experiencia. Solo necesitas responder 5 preguntas y obtendrás recomendaciones personalizadas en menos de un minuto.',
  },
  {
    question: '¿Cómo elegir un juego de mesa?',
    answer:
      'Elegir un juego de mesa puede ser abrumador con miles de opciones. QueJuegoRegalar simplifica esto: responde preguntas sobre edad, número de jugadores, duración y preferencias. Nuestra IA analiza la base de datos más grande de juegos (BoardGameGeek) y te da las mejores opciones personalizadas.',
  },
  {
    question: '¿Qué juegos de mesa son los más populares?',
    answer:
      'Los juegos más populares varían según categorías y preferencias. Nuestra herramienta accede a los rankings oficiales de BoardGameGeek, la comunidad más grande de jugadores. Puedes ver los tops por categoría (familia, estrategia, party, etc.) directamente en nuestra plataforma.',
  },
  {
    question: '¿Es gratis usar QueJuegoRegalar?',
    answer:
      'Sí, QueJuegoRegalar es completamente gratuito. No hay costos ocultos ni suscripciones. Puedes usar la herramienta todas las veces que quieras para encontrar el juego perfecto para diferentes personas u ocasiones. El servicio se mantiene gracias a enlaces de afiliado a Amazon.',
  },
  {
    question: '¿Cuánto tiempo tarda en dar recomendaciones?',
    answer:
      'El proceso completo toma menos de 60 segundos. Responder las 5 preguntas lleva aproximadamente 30-45 segundos, y la IA genera tus recomendaciones personalizadas en tiempo real. En menos de un minuto tendrás una lista de juegos perfectos para regalar con toda la información que necesitas.',
  },
];

const FAQSection: React.FC<FAQSectionProps> = ({ className = '' }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // Primer FAQ abierto por defecto

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      className={`py-16 md:py-24 ${className}`}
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
                  className="cursor-pointer w-full px-6 py-5 text-left flex items-center justify-between focus:outline-none rounded-xl"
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
