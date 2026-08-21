'use client';

import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import FAQSection, { faqs } from '@client/landing/components/faq-section';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { getSiteDomain } from '@lib/seo';
import { getOGPreset } from '@lib/og-presets';
import { generateFAQPageJsonLd } from '@lib/utils/structured-data';
import { ArrowRight } from 'lucide-react';
import { Button } from '@tailwind/components/ui/button';

const faqPreset = getOGPreset('faq');

export default function FAQPage() {
  const faqJsonLd = generateFAQPageJsonLd(faqs);

  return (
    <>
      <PageHead
        title={faqPreset.title}
        description={faqPreset.description}
        fullUrl={`${getSiteDomain()}${faqPreset.path ?? '/faq'}`}
        openGraphImage={{
          url: faqPreset.image,
          width: 1200,
          height: 630,
          alt: faqPreset.alt,
        }}
        keywords="juegos de mesa, regalar, FAQ, preguntas frecuentes, qué juego regalar, dónde comprar juegos mesa, cómo elegir juego mesa"
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </Head>
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 sm:pt-20">
          <FAQSection
            className="bg-white/70"
            headingLevel="h1"
            heading="Preguntas frecuentes sobre qué juego de mesa regalar"
          />
          <section className="max-w-4xl mx-auto px-4 sm:px-6 md:px-12 pb-16 text-center">
            <p className="text-slate-600 mb-4">
              Sobre <strong>comprar</strong> y <strong>Amazon</strong>: todas las
              recomendaciones incluyen enlaces a Amazon España. Si quieres más
              detalles, consulta nuestra{' '}
              <Link href="/guia/donde-comprar-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                guía de dónde comprar juegos de mesa
              </Link>
              .
            </p>
            <p className="text-slate-600 mb-6">
              ¿Listo para encontrar tu juego ideal?
            </p>
            <Link href={WEBSITE_NAVIGATION.CHAT}>
              <Button variant="orange" size="lg" className="group">
                <span>Usar el recomendador con IA</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Button>
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
