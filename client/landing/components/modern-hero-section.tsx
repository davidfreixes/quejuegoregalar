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
      <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mb-3 leading-tight">
        Encuentra el juego perfecto
        <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
          en menos de 1 minuto
        </span>
      </h1>

      {/* Subtitle */}
      <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
        Responde unas preguntas rápidas y nuestra{' '}
        <span className="font-semibold text-slate-800">IA</span> te recomendará
        los mejores juegos de mesa
      </p>
    </div>
  );
};

export default ModernHeroSection;
