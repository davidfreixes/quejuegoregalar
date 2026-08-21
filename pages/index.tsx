'use client';

import React from 'react';
import NextImage from 'next/image';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import Link from 'next/link';
import { faqs } from '@client/landing/components/faq-section-data';
import { buildHomePageSchemaGraph } from '@lib/utils/page-schema';
import { getSiteDomain } from '@lib/seo';
import { getOGPreset } from '@lib/og-presets';
import type { PageSchemaGraph } from '@client/general/components/page-head';
import { getTopsData } from '@server/board-games/get-tops-data';
import type { TopsData } from '@client/landing/components/bgg-tops-section';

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
// ssr: true. Son cuatro enlaces internos al recomendador (niño, adolescente,
// adulto, familia) situados above the fold: con ssr: false no existían en el HTML
// servido, así que no se rastreaban como enlaces internos y provocaban CLS en la
// zona más visible de la portada. El ahorro de JS de cuatro botones no compensa.
const AudienceButtons = dynamic(
  () => import('@client/landing/components/audience-buttons'),
  { ssr: true }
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

export interface HomePageProps {
  pageSchema: PageSchemaGraph;
  topsData?: TopsData | null;
}

export async function getStaticProps() {
  const siteDomain = getSiteDomain();
  const preset = getOGPreset('home');
  const pageSchema = buildHomePageSchemaGraph({
    pageUrl: siteDomain,
    title: preset.title,
    description: preset.description,
    primaryImageUrl: `${siteDomain}/img/hero.webp`,
    faqItems: faqs,
  });
  const topsResult = await getTopsData(10);
  const topsData: TopsData = {};
  if (topsResult.success) {
    if (topsResult.general?.length) topsData.general = topsResult.general;
    if (topsResult.family?.length) topsData.family = topsResult.family;
    if (topsResult.strategy?.length) topsData.strategy = topsResult.strategy;
    if (topsResult.party?.length) topsData.party = topsResult.party;
    if (topsResult.thematic?.length) topsData.thematic = topsResult.thematic;
    if (topsResult.abstracts?.length) topsData.abstracts = topsResult.abstracts;
    if (topsResult.children?.length) topsData.children = topsResult.children;
    if (topsResult.cgs?.length) topsData.cgs = topsResult.cgs;
    if (topsResult.wargames?.length) topsData.wargames = topsResult.wargames;
  }
  return {
    props: { pageSchema, topsData },
    // Sin revalidate, los tops quedaban fijados en el build para siempre. Y si
    // getTopsData fallaba durante el despliegue (pasa: un error transitorio de
    // Supabase), la portada se quedaba sin tops hasta el siguiente deploy. Con
    // una ventana corta cuando no hay datos, se recupera sola.
    revalidate: topsResult.success ? 3600 : 60,
  };
}

export default function Home({ pageSchema, topsData }: HomePageProps) {
  return (
    <>
      {/* Preload del hero: solo en la portada, que es la única página donde
          existe. Los parámetros deben coincidir con el <Image> de abajo
          (w según el breakpoint, q=40) o el navegador descarga la imagen dos
          veces. */}
      <Head>
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fimg%2Fhero.webp&w=640&q=40"
          fetchPriority="high"
          media="(max-width: 640px)"
        />
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fimg%2Fhero.webp&w=1024&q=40"
          fetchPriority="high"
          media="(min-width: 641px)"
        />
      </Head>
      <PageHead
        title={getOGPreset('home').title}
        description={getOGPreset('home').description}
        fullUrl={getSiteDomain()}
        openGraphImage={{
          url: getOGPreset('home').image,
          width: 1200,
          height: 630,
          alt: getOGPreset('home').alt,
        }}
        primaryImageUrl={`${getSiteDomain()}/img/hero.webp`}
        keywords="juegos de mesa, qué juego de mesa regalar, mejores juegos de mesa, regalar juegos de mesa, ideas regalo juegos mesa, juegos de mesa para adultos, juegos de mesa para niños, juegos de mesa para parejas, juegos de mesa familia, juegos de mesa para dos, comprar juegos de mesa, ofertas juegos de mesa, cómo elegir juego de mesa, dónde comprar juegos mesa, Amazon juegos mesa, recomendaciones IA"
        pageSchema={pageSchema}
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
              src="/img/hero.webp"
              alt="Qué juego de mesa regalar - Recomendador con IA en 1 minuto | QueJuegoRegalar"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1024px"
              className="object-cover object-center"
              quality={40}
              loading="eager"
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/60 to-white/70 backdrop-blur-lg" />
          </div>
          {/* Contenedor principal con glassmorphism - compacto y centrado */}
          {/* Renderizado después de la imagen para no interferir con LCP */}
          <div className="relative w-full max-w-4xl bg-white/40 backdrop-blur-xl rounded-lg sm:rounded-2xl shadow-2xl p-3 sm:p-6 md:p-8 border border-white/50 h-[1000px] sm:h-[450px] md:h-[530px]" style={{ zIndex: 10 }}>
            {/* Título - renderizado inmediatamente con altura fija */}
            <ModernHeroSection />

            {/* Botón Empezar - Centrado */}
            <div className="flex justify-center mb-3 sm:mb-6 h-10 sm:h-12">
              <Link href={WEBSITE_NAVIGATION.CHAT} className="w-full md:w-auto">
                <Button variant="orange" size="lg" className="w-full md:w-auto text-sm sm:text-base">
                  <span>Empezar</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </Link>
            </div>

            {/* Audience Buttons - Justo debajo del botón */}
            <div className="mb-3 sm:mb-6 h-[50px] sm:h-[60px]">
              <AudienceButtons />
            </div>

            {/* Línea de separación */}
            <div className="border-t border-slate-300/60 my-3 sm:my-5 h-px"></div>

            {/* Features Section - 3 características - Dimensiones fijas para prevenir CLS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 sm:gap-5 h-[330px] md:h-[140px] mt-[170px] sm:mt-0">
              <div className="flex flex-col items-center text-center group h-[100px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-yellow-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] flex items-center justify-center shrink-0">
                  <Star className="h-5 w-5 sm:h-7 sm:w-7 text-yellow-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center w-full">
                  Bien valorados
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight w-full">
                  Juegos de mesa con más de 6 en BoardGameGeek.
                </p>
              </div>
              <div className="flex flex-col items-center text-center group h-[100px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] flex items-center justify-center shrink-0">
                  <Users className="h-5 w-5 sm:h-7 sm:w-7 text-blue-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center w-full">
                  Para todos
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight w-full">
                  Para adultos, niños, parejas o familia.
                </p>
              </div>
              <div className="flex flex-col items-center text-center group h-[100px] sm:h-[120px]">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-orange-100/80 backdrop-blur-sm mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform w-[40px] h-[40px] sm:w-[48px] sm:h-[48px] flex items-center justify-center shrink-0">
                  <Gift className="h-5 w-5 sm:h-7 sm:w-7 text-orange-600 fill-current" />
                </div>
                <p className="text-slate-800 font-semibold text-xs sm:text-base h-5 sm:h-6 flex items-center justify-center w-full">
                  Para cualquier ocasión
                </p>
                <p className="text-slate-600 text-[10px] sm:text-xs mt-0.5 sm:mt-1 px-1 sm:px-2 h-10 sm:h-10 flex items-center justify-center text-center leading-tight w-full">
                  Regalar en Navidad, cumpleaños o sorpresa.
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
          <BGGTopsSection initialTops={topsData} />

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
