"use client";

import React from "react";

interface ModernHeroSectionProps {
  className?: string;
}

const ModernHeroSection: React.FC<ModernHeroSectionProps> = ({
  className = "",
}) => {
  return (
    <div className={`text-center ${className}`}>
      <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 leading-tight">
        La <span className="text-orange-500">IA</span> que te ayuda a acertar
        con un juego de mesa en 1 minuto
      </h1>

      {/* Subtitle */}
      <p className="text-base sm:text-lg text-slate-700">
        Sin saber de juegos. Resultados muy seguros.
      </p>
    </div>
  );
};

export default ModernHeroSection;
