'use client';

import React from 'react';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import ArticleImage from '@client/landing/components/article-image';
import { getSiteDomain } from '@lib/seo';
import { getOGPreset } from '@lib/og-presets';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';
import { ArrowRight } from 'lucide-react';

const preset = getOGPreset('guiaNinos');
const siteDomain = getSiteDomain();

export default function GuiaJuegosMesaNinosPage() {
  const fullUrl = `${siteDomain}${preset.path}`;
  return (
    <>
      <PageHead
        title={preset.title}
        description={preset.description}
        fullUrl={fullUrl}
        openGraphImage={{
          url: preset.image,
          width: 1200,
          height: 630,
          alt: preset.alt,
        }}
        keywords="juegos de mesa para niños, juegos de mesa infantiles, juegos mesa niños, regalar juegos mesa niños"
        breadcrumbItems={[
          { name: 'Inicio', url: siteDomain },
          { name: 'Guía', url: `${siteDomain}/guia/regalos-juegos-mesa` },
          { name: preset.title, url: fullUrl },
        ]}
      />
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 sm:pt-20">
          <article className="max-w-4xl mx-auto px-4 sm:px-6 md:px-12 py-12 md:py-16">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-8">
              Juegos de mesa para niños: por edad e ideas para regalar
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Los <strong>juegos de mesa para niños</strong> deben adaptarse a la
              edad y al nivel de comprensión. Si buscas <strong>juegos de mesa
              infantiles</strong> o ideas para regalar a los más pequeños, en{' '}
              <strong>QueJuegoRegalar</strong> indicas la edad del niño y nuestras
              IA te recomienda títulos adecuados y bien valorados en
              BoardGameGeek, con enlaces a Amazon para comprar.
            </p>

            <ArticleImage
              src="/img/products/kingdomino.jpg"
              alt="Juegos de mesa para niños - Por edad y nivel"
              layout="full"
            />

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Por franja de edad
              </h2>
              <ul className="space-y-3 text-slate-600 list-disc pl-6 mb-8">
                <li>
                  <strong>3–6 años:</strong> reglas muy simples, partidas cortas,
                  componentes resistentes. La herramienta filtra por edad mínima.
                </li>
                <li>
                  <strong>7–12 años:</strong> más estrategia y lectura; siguen
                  siendo accesibles para jugar en familia.
                </li>
                <li>
                  <strong>Adolescentes:</strong> se pueden considerar ya opciones
                  de <strong>juegos de mesa para adultos</strong> o de familia
                  según preferencias.
                </li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                Puedes explorar juegos bien valorados para todas las edades en
                nuestro{' '}
                <Link href="/tops/familia" className="text-orange-600 hover:text-orange-500 font-medium">
                  top de juegos de mesa para familia
                </Link>
                . Si el regalo es para jugar con adultos, la{' '}
                <Link href="/guia/juegos-mesa-familia" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de juegos para familia
                </Link>
                {' '}te da más ideas. Para <strong>Navidad</strong> o Reyes,{' '}
                <Link href="/guia/juegos-mesa-navidad" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de juegos de mesa para Navidad
                </Link>
                .
              </p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/kingdomino.jpg"
                alt="Juegos de mesa infantiles - Ideales para regalar"
                layout="half"
              />
              <ArticleImage
                src="/img/products/carcassonne.jpg"
                alt="Juegos de mesa para niños y familia"
                layout="half"
              />
            </div>

            <section className="mb-10">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Recomendaciones en menos de 1 minuto
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Responde 5 preguntas indicando que el regalo es para un niño y su
                edad. La IA te devuelve <strong>juegos de mesa para niños</strong>{' '}
                adecuados. Cada resultado incluye enlace a Amazon. Para más ideas
                por persona y ocasión,{' '}
                <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de qué juego de mesa regalar
                </Link>
                .
              </p>
            </section>

            <div className="mt-14 flex justify-center">
              <Link href={`${WEBSITE_NAVIGATION.CHAT}?context=nino`}>
                <Button variant="orange" size="lg" className="group">
                  <span>Buscar juegos para niños</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </article>
        </main>
        <Footer />
      </div>
    </>
  );
}
