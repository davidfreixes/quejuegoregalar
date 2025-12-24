import React from 'react';

interface HeroSectionProps {
  className?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({ className = '' }) => {
  return (
    <div className={`text-center ${className}`}>
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-4 leading-tight">
        La <span className="text-orange-500">IA</span> que te ayuda a acertar con un juego de mesa en 1 minuto
      </h1>
      <p className="text-lg md:text-xl text-slate-700 mt-4">
        Sin saber de juegos. Resultados muy seguros.
      </p>
    </div>
  );
};

export default HeroSection;
