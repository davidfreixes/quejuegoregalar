'use client';

import React from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import Link from 'next/link';

interface FinalCTASectionProps {
  className?: string;
}

const FinalCTASection: React.FC<FinalCTASectionProps> = ({
  className = '',
}) => {
  return (
    <section
      className={`py-16 md:py-24 bg-white/70 backdrop-blur-sm ${className}`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-12 text-center">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-slate-200 shadow-2xl">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            ¿Listo para encontrar el juego perfecto?
          </h2>
          <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Descubre el juego de mesa ideal en menos de 60 segundos. Sin saber
            de juegos, con resultados muy seguros.
          </p>
          <Link href={WEBSITE_NAVIGATION.CHAT}>
            <button className="group inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-4 text-base font-semibold text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 hover:from-orange-600 hover:to-orange-700 cursor-pointer">
              <span>Empezar ahora</span>
              <ArrowRightIcon className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
