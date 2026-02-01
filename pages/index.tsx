'use client';

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import NextImage from 'next/image';
import dynamic from 'next/dynamic';
import ModernHeader from '@client/landing/components/modern-header';
import ModernHeroSection from '@client/landing/components/modern-hero-section';
import AudienceButtons from '@client/landing/components/audience-buttons';
import PageLoader from '@client/landing/components/page-loader';
import PageHead from '@client/general/components/page-head';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Star, Users, Gift, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@tailwind/components/ui/button';
import { faqs } from '@client/landing/components/faq-section-data';
import {
  generateSoftwareApplicationJsonLd,
  generateFAQPageJsonLd,
  generateHowToJsonLd,
} from '@lib/utils/structured-data';

// Below-the-fold: cargar en chunks separados para reducir JS inicial
const HowItWorksSection = dynamic(
  () => import('@client/landing/components/how-it-works-section'),
  { ssr: true }
);
const BenefitsSection = dynamic(
  () => import('@client/landing/components/benefits-section'),
  { ssr: true }
);
const ParaQuienEsSection = dynamic(
  () => import('@client/landing/components/para-quien-es-section'),
  { ssr: true }
);
const BGGTopsSection = dynamic(
  () => import('@client/landing/components/bgg-tops-section'),
  { ssr: true }
);
const FAQSection = dynamic(
  () => import('@client/landing/components/faq-section'),
  { ssr: true }
);
const FinalCTASection = dynamic(
  () => import('@client/landing/components/final-cta-section'),
  { ssr: true }
);
const Footer = dynamic(
  () => import('@client/landing/components/footer'),
  { ssr: true }
);

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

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

  // Generar JSON-LD para SEO
  const softwareApplicationJsonLd = generateSoftwareApplicationJsonLd();
  const faqPageJsonLd = generateFAQPageJsonLd(faqs);
  const howToJsonLd = generateHowToJsonLd();

  return (
    <>
      <PageHead
        title="Qué Juego de Mesa Regalar 2026 | Recomendaciones con IA en 1 Minuto"
        description="¿Qué juego de mesa regalar? Usa nuestra IA para obtener recomendaciones personalizadas en 1 minuto. Por edad, jugadores y preferencias. Enlaces a Amazon. Gratis."
        keywords="juegos de mesa, regalos, recomendaciones, IA, qué juego regalar, mejores juegos mesa regalar, ideas regalo juegos mesa, juegos mesa navidad, comprar juegos mesa"
      />
      <Head>
        {/* JSON-LD para SoftwareApplication (herramienta de IA) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareApplicationJsonLd),
          }}
        />
        {/* JSON-LD para FAQPage (preguntas frecuentes) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqPageJsonLd),
          }}
        />
        {/* JSON-LD para HowTo (proceso paso a paso) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(howToJsonLd),
          }}
        />
      </Head>
      <PageLoader isLoading={isLoading} />
      <div
        className={`md:min-h-screen ${
          isLoading
            ? 'opacity-0'
            : 'opacity-100 transition-opacity duration-300'
        }`}
      >
        {/* Header */}
        <ModernHeader />

        {/* Hero Section - Título y Chat con imagen de fondo */}
        <div className="relative max-h-[900px] md:min-h-dvh flex flex-col items-center justify-center px-3 sm:px-4 py-6 sm:py-8 pt-16 sm:pt-20">
          {/* Fondo optimizado (Next Image: WebP, tamaños responsive, ~300–500 KiB en vez de 3.5 MiB) */}
          <div className="absolute inset-0">
            <NextImage
              src="/img/hero.jpg"
              alt=""
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1920px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/60 to-white/70 backdrop-blur-lg" />
          </div>
          {/* Contenedor principal con glassmorphism - compacto y centrado */}
          <div className="relative z-10 w-full max-w-4xl bg-white/40 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8 border border-white/50">
            {/* Título */}
            <ModernHeroSection className="mb-4 sm:mb-6" />

            {/* Botón Empezar - Centrado */}
            <div className="flex justify-center mb-4 sm:mb-6">
              <Link href={WEBSITE_NAVIGATION.CHAT} className="w-full md:w-auto">
                <Button variant="orange" size="lg" className="w-full md:w-auto">
                  <span>Empezar</span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Audience Buttons - Justo debajo del botón */}
            <div className="mb-4 sm:mb-6">
              <AudienceButtons />
            </div>

            {/* Línea de separación */}
            <div className="border-t border-slate-300/60 my-4 sm:my-5"></div>

            {/* Features Section - 3 características */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              <div className="flex flex-col items-center text-center group">
                <div className="p-2 rounded-xl bg-yellow-100/80 backdrop-blur-sm mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
                  <Star className="h-6 w-6 sm:h-7 sm:w-7 text-yellow-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-sm sm:text-base">
                  Bien valorados
                </p>
                <p className="text-slate-600 text-xs mt-1 px-2">
                  Todos los juegos tienen más de un 6 en la BGG.
                </p>
              </div>
              <div className="flex flex-col items-center text-center group">
                <div className="p-2 rounded-xl bg-blue-100/80 backdrop-blur-sm mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
                  <Users className="h-6 w-6 sm:h-7 sm:w-7 text-blue-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-sm sm:text-base">
                  Para todos
                </p>
                <p className="text-slate-600 text-xs mt-1 px-2">
                  Funciona para cualquier tipo de jugador
                </p>
              </div>
              <div className="flex flex-col items-center text-center group">
                <div className="p-2 rounded-xl bg-orange-100/80 backdrop-blur-sm mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
                  <Gift className="h-6 w-6 sm:h-7 sm:w-7 text-orange-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-sm sm:text-base">
                  Para cualquier ocasión
                </p>
                <p className="text-slate-600 text-xs mt-1 px-2">
                  Cumpleaños, Navidad o una sorpresa inesperada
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

          {/* Para quién es */}
          <ParaQuienEsSection />

          {/* Tops de BoardGameGeek */}
          <BGGTopsSection />

          {/* Preguntas Frecuentes */}
          <FAQSection />

          {/* Testimonios */}
          {/* <TestimonialsSection /> */}

          {/* CTA Final */}
          <FinalCTASection />

          {/* Footer */}
          <Footer />
        </div>
      </div>
    </>
  );
}
