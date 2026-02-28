'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import Link from 'next/link';
import { Button } from '@tailwind/components/ui/button';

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
            Encuentra tu juego de mesa ideal en menos de 1 minuto
          </h2>
          <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Recomendaciones personalizadas de <strong>juegos de mesa para regalar</strong>, con
            enlaces a Amazon para comprar. Gratis y sin necesidad de ser experto.
          </p>
          <Link href={WEBSITE_NAVIGATION.CHAT}>
            <Button variant="orange" size="lg" className="group">
              <span>Empezar ahora</span>
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
