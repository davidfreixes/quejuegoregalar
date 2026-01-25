'use client';

import React from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { Button } from '@tailwind/components/ui/button';

interface ModernCTASectionProps {
  onStart?: () => void;
}

const ModernCTASection: React.FC<ModernCTASectionProps> = ({ onStart }) => {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 md:px-12 bg-gradient-to-br from-white to-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center backdrop-blur-xl rounded-2xl md:rounded-3xl p-8 md:p-12 bg-gradient-to-br from-orange-50 via-white to-blue-50 text-slate-900 border border-slate-200 shadow-2xl">
          <h3 className="text-slate-900 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 px-4">
            ¿Listo para encontrar el juego perfecto?
          </h3>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 mb-8 md:mb-10 max-w-2xl mx-auto px-4">
            Descubre el juego de mesa ideal en menos de 60 segundos. Sin saber
            de juegos, con resultados muy seguros.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
            <Button
              variant="orange"
              size="lg"
              onClick={onStart}
              className="group"
            >
              <span>Empezar ahora</span>
              <ArrowRightIcon className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={onStart}
            >
              <span>Ver cómo funciona</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModernCTASection;
