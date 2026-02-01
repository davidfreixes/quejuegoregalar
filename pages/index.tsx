'use client';

import React from 'react';
import NextImage from 'next/image';
import dynamic from 'next/dynamic';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import Link from 'next/link';
import { faqs } from '@client/landing/components/faq-section-data';
import {
  generateSoftwareApplicationJsonLd,
  generateFAQPageJsonLd,
  generateHowToJsonLd,
} from '@lib/utils/structured-data';

// PageHead dinámico para reducir JS inicial y mejorar Speed Index
const PageHead = dynamic(
  () => import('@client/general/components/page-head'),
  { ssr: true }
);

// Iconos de lucide-react - mantener import estático pero optimizado en bundle
import { Star, Users, Gift, ArrowRight } from 'lucide-react';

// Button component dinámico para reducir JS inicial
const Button = dynamic(
  () => import('@tailwind/components/ui/button').then(mod => ({ default: mod.Button })),
  { ssr: true }
);

// Header dinámico para reducir JS inicial y mejorar Speed Index
const ModernHeader = dynamic(
  () => import('@client/landing/components/modern-header'),
  { ssr: true }
);

// ModernHeroSection dinámico para retrasar renderizado y permitir que imagen hero sea LCP
const ModernHeroSection = dynamic(
  () => import('@client/landing/components/modern-hero-section'),
  { ssr: true }
);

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

  // Estado para controlar visibilidad del texto y permitir que imagen hero sea LCP
  const [showContent, setShowContent] = React.useState(false);

  // Generar JSON-LD para SEO - lazy para no bloquear renderizado inicial
  const [jsonLdScripts, setJsonLdScripts] = React.useState<{
    software: object;
    faq: object;
    howTo: object;
  } | null>(null);

  React.useEffect(() => {
    // Retrasar renderizado del texto para permitir que imagen hero sea LCP
    // Usar requestIdleCallback o setTimeout para no bloquear
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 100); // Pequeño delay para permitir que imagen se renderice primero

    // Generar JSON-LD después del primer render para no bloquear Speed Index
    setJsonLdScripts({
      software: generateSoftwareApplicationJsonLd(),
      faq: generateFAQPageJsonLd(faqs),
      howTo: generateHowToJsonLd(),
    });

    return () => clearTimeout(timer);
  }, []);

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
          {/* Imagen hero renderizada primero y de forma independiente para ser el LCP */}
          <div className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
            <NextImage
              src="/img/hero.jpg"
              alt="Hero background"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1024px"
              className="object-cover object-center"
              quality={45}
              loading="eager"
              unoptimized={false}
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/60 to-white/70 backdrop-blur-lg" />
          </div>
          {/* Contenedor principal con glassmorphism - compacto y centrado */}
          {/* Renderizado después de la imagen para no interferir con LCP */}
          <div className="relative w-full max-w-4xl bg-white/40 backdrop-blur-xl rounded-lg sm:rounded-2xl shadow-2xl p-3 sm:p-6 md:p-8 border border-white/50 min-h-[680px] sm:min-h-[450px] md:min-h-[500px]" style={{ zIndex: 10 }}>
            {/* Título - renderizado después de la imagen para permitir que imagen hero sea LCP */}
            {showContent ? (
              <ModernHeroSection />
            ) : (
              <div className="text-center min-h-[140px] sm:min-h-[200px] md:min-h-[180px]" aria-hidden="true" />
            )}

            {/* Botón Empezar - Centrado */}
            {showContent && (
              <>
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
              </>
            )}

            {/* Features Section - 3 características - Siempre renderizado para prevenir CLS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5 h-[420px] md:h-[140px]">
              <div className="flex flex-col items-center text-center group h-[140px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-yellow-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] flex items-center justify-center shrink-0">
                  <Star className={`h-5 w-5 sm:h-7 sm:w-7 text-yellow-600 fill-current transition-opacity duration-200 ${showContent ? 'opacity-100' : 'opacity-0'}`} />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center w-full">
                  <span className={showContent ? 'opacity-100' : 'opacity-0'}>Bien valorados</span>
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight w-full">
                  <span className={showContent ? 'opacity-100' : 'opacity-0'}>Todos los juegos tienen más de un 6 en la BGG.</span>
                </p>
              </div>
              <div className="flex flex-col items-center text-center group h-[140px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] flex items-center justify-center shrink-0">
                  <Users className={`h-5 w-5 sm:h-7 sm:w-7 text-blue-600 fill-current transition-opacity duration-200 ${showContent ? 'opacity-100' : 'opacity-0'}`} />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center w-full">
                  <span className={showContent ? 'opacity-100' : 'opacity-0'}>Para todos</span>
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight w-full">
                  <span className={showContent ? 'opacity-100' : 'opacity-0'}>Funciona para cualquier tipo de jugador</span>
                </p>
              </div>
              <div className="flex flex-col items-center text-center group h-[140px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-orange-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] flex items-center justify-center shrink-0">
                  <Gift className={`h-5 w-5 sm:h-7 sm:w-7 text-orange-600 fill-current transition-opacity duration-200 ${showContent ? 'opacity-100' : 'opacity-0'}`} />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center w-full">
                  <span className={showContent ? 'opacity-100' : 'opacity-0'}>Para cualquier ocasión</span>
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight w-full">
                  <span className={showContent ? 'opacity-100' : 'opacity-0'}>Cumpleaños, Navidad o una sorpresa inesperada</span>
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
      {/* JSON-LD cargado después del primer render para no bloquear Speed Index */}
      {jsonLdScripts && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLdScripts.software),
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLdScripts.faq),
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLdScripts.howTo),
            }}
          />
        </>
      )}
    </>
  );
}
