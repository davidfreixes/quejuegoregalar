'use client';

import React from 'react';

interface ModernHeroSectionProps {
  className?: string;
}

const ModernHeroSection: React.FC<ModernHeroSectionProps> = ({
  className = '',
}) => {
  return (
    <div className={`text-center ${className}`}>
      <h1 className="text-xl sm:text-2xl md:text-4xl font-bold text-slate-900 mb-2 sm:mb-3 leading-tight px-2">
        ¿No sabes qué juego de mesa regalar?
      </h1>

      {/* CTA grande */}
      <p className="text-xl sm:text-2xl md:text-4xl font-bold text-orange-500 mb-2 sm:mb-3 leading-tight px-2">
        En menos de 1 minuto te ayudamos a decidir.
      </p>

      {/* Subtitle */}
      <p className="text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl mx-auto px-2">
        Nuestra <span className="font-semibold text-slate-800">IA</span> te
        recomienda juegos de mesa según los intereses de la persona.
      </p>
    </div>
  );
};

export default ModernHeroSection;
