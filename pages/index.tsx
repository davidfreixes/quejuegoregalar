'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ModernHeader from '@client/landing/components/modern-header';
import ModernHeroSection from '@client/landing/components/modern-hero-section';
import AudienceButtons from '@client/landing/components/audience-buttons';
import HowItWorksSection from '@client/landing/components/how-it-works-section';
import BenefitsSection from '@client/landing/components/benefits-section';
import TestimonialsSection from '@client/landing/components/testimonials-section';
import FinalCTASection from '@client/landing/components/final-cta-section';
import Footer from '@client/landing/components/footer';
import PageLoader from '@client/landing/components/page-loader';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { StarIcon, UserGroupIcon, ClockIcon } from '@heroicons/react/24/solid';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const handleAudienceSelect = () => {
    router.push(WEBSITE_NAVIGATION.CHAT);
  };

  const handleStart = () => {
    router.push(WEBSITE_NAVIGATION.CHAT);
  };

  useEffect(() => {
    let isMounted = true;

    const checkImagesLoaded = () => {
      const imageLoadPromises: Promise<void>[] = [];

      // Verificar imágenes normales
      const images = document.querySelectorAll('img');
      images.forEach((img) => {
        if (img.complete) {
          return;
        }
        const promise = new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        });
        imageLoadPromises.push(promise);
      });

      // Verificar imagen de fondo del hero
      const heroBgDiv = document.querySelector('[style*="background-image"]');
      if (heroBgDiv) {
        const bgImage = window.getComputedStyle(heroBgDiv).backgroundImage;
        const urlMatch = bgImage.match(/url\(['"]?([^'"]+)['"]?\)/);

        if (urlMatch && urlMatch[1]) {
          const img = new Image();
          const promise = new Promise<void>((resolve) => {
            if (img.complete) {
              resolve();
            } else {
              img.addEventListener('load', () => resolve(), { once: true });
              img.addEventListener('error', () => resolve(), { once: true });
            }
          });
          img.src = urlMatch[1];
          imageLoadPromises.push(promise);
        }
      }

      // Si no hay imágenes que cargar, ocultar loader inmediatamente
      if (imageLoadPromises.length === 0) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      // Esperar a que todas las imágenes se carguen
      Promise.all(imageLoadPromises).then(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });
    };

    // Esperar a que el DOM esté listo
    if (document.readyState === 'complete') {
      setTimeout(checkImagesLoaded, 150);
    } else {
      const handleLoad = () => {
        setTimeout(checkImagesLoaded, 150);
      };
      window.addEventListener('load', handleLoad);

      return () => {
        isMounted = false;
        window.removeEventListener('load', handleLoad);
      };
    }

    // Timeout de seguridad: ocultar loader después de 3 segundos máximo
    const timeout = setTimeout(() => {
      if (isMounted) {
        setIsLoading(false);
      }
    }, 3000);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, []);

  return (
    <>
      <PageLoader isLoading={isLoading} />
      <div
        className={`min-h-screen ${
          isLoading
            ? 'opacity-0'
            : 'opacity-100 transition-opacity duration-300'
        }`}
      >
        {/* Header */}
        <ModernHeader onStart={handleStart} />

        {/* Hero Section - Título y Chat con imagen de fondo */}
        <div className="relative min-h-[100dvh] flex flex-col items-center justify-center px-4 py-8 pt-20">
          {/* Background con blur - solo en hero */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('/img/hero.jpg')",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/60 to-white/70 backdrop-blur-lg" />
          </div>
          {/* Contenedor principal con glassmorphism - compacto y centrado */}
          <div className="relative z-10 w-full max-w-4xl bg-white/40 backdrop-blur-xl rounded-2xl shadow-2xl p-6 md:p-8 border border-white/50">
            {/* Título */}
            <ModernHeroSection className="mb-6" />

            {/* Botón Empezar - Centrado */}
            <div className="flex justify-center mb-6">
              <button
                onClick={handleStart}
                className="w-full md:w-auto px-6 py-3 md:px-8 md:py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2 text-base md:text-lg"
              >
                <span>Empezar</span>
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Audience Buttons - Justo debajo del botón */}
            <div className="mb-6">
              <AudienceButtons onSelect={handleAudienceSelect} />
            </div>

            {/* Línea de separación */}
            <div className="border-t border-slate-300/60 my-5"></div>

            {/* Features Section - 3 características */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col items-center text-center group">
                <div className="p-2 rounded-xl bg-yellow-100/80 backdrop-blur-sm mb-3 group-hover:scale-110 transition-transform">
                  <StarIcon className="h-7 w-7 text-yellow-600" />
                </div>
                <p className="text-slate-800 font-semibold text-base">
                  Bien valorados
                </p>
                <p className="text-slate-600 text-xs mt-1">
                  Juegos con excelentes reseñas
                </p>
              </div>
              <div className="flex flex-col items-center text-center group">
                <div className="p-2 rounded-xl bg-blue-100/80 backdrop-blur-sm mb-3 group-hover:scale-110 transition-transform">
                  <UserGroupIcon className="h-7 w-7 text-blue-600" />
                </div>
                <p className="text-slate-800 font-semibold text-base">
                  Para todos
                </p>
                <p className="text-slate-600 text-xs mt-1">
                  Funciona para cualquier tipo de jugador
                </p>
              </div>
              <div className="flex flex-col items-center text-center group">
                <div className="p-2 rounded-xl bg-orange-100/80 backdrop-blur-sm mb-3 group-hover:scale-110 transition-transform">
                  <ClockIcon className="h-7 w-7 text-orange-600" />
                </div>
                <p className="text-slate-800 font-semibold text-base">
                  Fáciles de jugar
                </p>
                <p className="text-slate-600 text-xs mt-1">
                  Rápido de aprender y explicar
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Secciones adicionales - Scroll hacia abajo */}
        <div className="relative">
          {/* Cómo funciona */}
          <HowItWorksSection />

          {/* Beneficios */}
          <BenefitsSection />

          {/* Testimonios */}
          <TestimonialsSection />

          {/* CTA Final */}
          <FinalCTASection onStart={handleStart} />

          {/* Footer */}
          <Footer />
        </div>
      </div>
    </>
  );
}
