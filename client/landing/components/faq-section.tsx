import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { faqs } from './faq-section-data';

interface FAQSectionProps {
  className?: string;
}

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
            Preguntas frecuentes sobre regalar juegos de mesa
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Resolvemos tus dudas: qué juego de mesa regalar, dónde comprar juegos de mesa, cómo elegir y más.{' '}
            <Link href="/faq" className="text-orange-600 hover:text-orange-500 font-medium">
              Ver todas las preguntas
            </Link>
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
                  <div className="shrink-0">
                    {isOpen ? (
                      <ChevronUp className="w-6 h-6 text-orange-500" />
                    ) : (
                      <ChevronDown className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                </button>

                <div
                  id={`faq-answer-${index}`}
                  className={`transition-all duration-300 ease-in-out ${
                    isOpen
                      ? 'max-h-[32rem] opacity-100'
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
export { faqs } from './faq-section-data';
export type { FAQItem } from './faq-section-data';
