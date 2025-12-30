'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { WEBSITE_NAVIGATION } from '@utils/navigation';

interface ModernHeaderProps {
  onStart?: () => void;
}

const ModernHeader: React.FC<ModernHeaderProps> = ({ onStart }) => {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header
      className={`fixed w-full ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm'
          : 'bg-transparent'
      } z-50 transition-all duration-300`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href={WEBSITE_NAVIGATION.HOME}>
              <h2
                className={`font-extrabold transition-all duration-300 cursor-pointer hover:opacity-80 ${
                  isScrolled ? 'text-xl' : 'text-2xl'
                } text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600`}
              >
                RegalarJuego
              </h2>
            </Link>
          </div>

          {/* CTA Button */}
          <button
            onClick={onStart}
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:from-orange-600 hover:to-orange-700 cursor-pointer"
          >
            <span>Empezar</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default ModernHeader;
