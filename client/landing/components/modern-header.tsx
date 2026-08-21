'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';

const ModernHeader: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    // Usar requestIdleCallback para no bloquear el renderizado crítico
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > 50);
    };

    // Delay inicial para no bloquear LCP
    const timeoutId = setTimeout(() => {
      window.addEventListener('scroll', handleScroll, { passive: true });
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header
      className={`fixed w-full ${isScrolled
          ? 'bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm'
          : 'bg-transparent'
        } z-50 transition-all duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* El logo era un <h2>, así que en cada página aparecía antes del
                encabezado real y rompía la jerarquía (h2 logo -> h2 título). Un
                logo no es una sección de contenido: va en un <span>. */}
            <Link href={WEBSITE_NAVIGATION.HOME}>
              <span
                className={`block font-extrabold transition-all duration-300 cursor-pointer hover:opacity-80 text-lg sm:text-xl md:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600`}
              >
                QueJuegoRegalar
              </span>
            </Link>
          </div>

          {/* CTA Button */}
          <Link href={WEBSITE_NAVIGATION.CHAT}>
            <Button variant="orange" size="default" className="group text-xs sm:text-sm">
              <span>Empezar</span>
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default ModernHeader;
