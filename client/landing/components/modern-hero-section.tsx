'use client';

import React from 'react';
import Link from 'next/link';

interface ModernHeroSectionProps {
  className?: string;
}

const ModernHeroSection: React.FC<ModernHeroSectionProps> = ({
  className = '',
}) => {
  return (
    <div className={`text-center ${className} min-h-[140px] sm:min-h-[200px] md:min-h-[180px]`}>
      <h1 className="text-lg sm:text-2xl md:text-4xl font-bold text-slate-900 mb-1.5 sm:mb-3 leading-tight px-1 sm:px-2 min-h-9 sm:min-h-8 md:min-h-10">
        ¿No sabes qué juego de mesa regalar?
      </h1>

      {/* CTA grande */}
      <p className="text-base sm:text-2xl md:text-4xl font-bold text-orange-500 mb-1.5 sm:mb-3 leading-tight px-1 sm:px-2 min-h-9 sm:min-h-8 md:min-h-10">
        En menos de 1 minuto te ayudamos a decidir.
      </p>

      {/* Subtitle con keywords y enlace a guía */}
      <p className="text-[10px] sm:text-sm md:text-base text-slate-600 max-w-2xl mx-auto px-1 sm:px-2 min-h-10 sm:min-h-12 leading-tight">
        Nuestra <span className="font-semibold text-slate-800">IA</span> te recomienda los{' '}
        <span className="font-semibold text-slate-800">mejores juegos de mesa</span> para regalar:
        para adultos, niños, parejas o familia.{' '}

      </p>
    </div>
  );
};

export default ModernHeroSection;
