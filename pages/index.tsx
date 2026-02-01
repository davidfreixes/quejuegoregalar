'use client';

import React from 'react';
import NextImage from 'next/image';
import dynamic from 'next/dynamic';
import ModernHeader from '@client/landing/components/modern-header';
import ModernHeroSection from '@client/landing/components/modern-hero-section';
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
const AudienceButtons = dynamic(
  () => import('@client/landing/components/audience-buttons'),
  { ssr: false }
);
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
  // Eliminado el loader bloqueante para mejorar Speed Index
  // El contenido se renderiza inmediatamente sin esperar imágenes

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
      <div className="md:min-h-screen">
        {/* Header */}
        <ModernHeader />

        {/* Hero Section - Título y Chat con imagen de fondo */}
        <div className="relative max-h-[900px] md:min-h-dvh flex flex-col items-center justify-center px-2 sm:px-4 py-4 sm:py-8 pt-16 sm:pt-20">
          {/* Fondo optimizado (Next Image: WebP, tamaños responsive, ~300–500 KiB en vez de 3.5 MiB) */}
          <div className="absolute inset-0 w-full h-full">
            <NextImage
              src="/img/hero.jpg"
              alt=""
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 640px) 640px, (max-width: 1024px) 1024px, 1024px"
              className="object-cover object-center"
              quality={60}
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/60 to-white/70 backdrop-blur-lg" />
          </div>
          {/* Contenedor principal con glassmorphism - compacto y centrado */}
          <div className="relative z-10 w-full max-w-4xl bg-white/40 backdrop-blur-xl rounded-lg sm:rounded-2xl shadow-2xl p-3 sm:p-6 md:p-8 border border-white/50 min-h-[680px] sm:min-h-[450px] md:min-h-[500px]">
            {/* Título */}
            <ModernHeroSection />

            {/* Botón Empezar - Centrado */}
            <div className="flex justify-center mb-3 sm:mb-6">
              <Link href={WEBSITE_NAVIGATION.CHAT} className="w-full md:w-auto">
                <Button variant="orange" size="lg" className="w-full md:w-auto text-sm sm:text-base">
                  <span>Empezar</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </Link>
            </div>

            {/* Audience Buttons - Justo debajo del botón */}
            <div className="mb-3 sm:mb-6 min-h-[50px] sm:min-h-[60px]">
              <AudienceButtons />
            </div>

            {/* Línea de separación */}
            <div className="border-t border-slate-300/60 my-3 sm:my-5 h-px"></div>

            {/* Features Section - 3 características */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5 min-h-[420px] md:min-h-[140px]">
              <div className="flex flex-col items-center text-center group h-[140px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-yellow-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-fit h-fit shrink-0">
                  <Star className="h-5 w-5 sm:h-7 sm:w-7 text-yellow-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center">
                  Bien valorados
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight">
                  Todos los juegos tienen más de un 6 en la BGG.
                </p>
              </div>
              <div className="flex flex-col items-center text-center group h-[140px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-fit h-fit shrink-0">
                  <Users className="h-5 w-5 sm:h-7 sm:w-7 text-blue-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center">
                  Para todos
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight">
                  Funciona para cualquier tipo de jugador
                </p>
              </div>
              <div className="flex flex-col items-center text-center group h-[140px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-orange-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-fit h-fit shrink-0">
                  <Gift className="h-5 w-5 sm:h-7 sm:w-7 text-orange-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center">
                  Para cualquier ocasión
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight">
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
      {/* JSON-LD movido al final para no bloquear renderizado inicial */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(howToJsonLd),
        }}
      />
    </>
  );
}
