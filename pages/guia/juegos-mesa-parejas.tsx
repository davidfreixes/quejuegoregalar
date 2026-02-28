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

const preset = getOGPreset('guiaParejas');
const siteDomain = getSiteDomain();

export default function GuiaJuegosMesaParejasPage() {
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
        keywords="juegos de mesa para dos, juegos de mesa para parejas, mejores juegos de mesa para dos, juegos de mesa para dos personas"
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
              Juegos de mesa para parejas y para 2 jugadores
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Los <strong>juegos de mesa para dos</strong> son perfectos para
              parejas, tardes en casa o regalos en <strong>San Valentín</strong> o
              aniversarios. Si buscas <strong>juegos de mesa para parejas</strong> o{' '}
              <strong>mejores juegos de mesa para dos</strong>, en{' '}
              <strong>QueJuegoRegalar</strong> indicas &quot;2 jugadores&quot; y
              preferencias (estrategia, cooperativo, duración), y la IA te
              recomienda <strong>juegos de mesa para dos personas</strong> bien
              valorados, con enlaces a Amazon para comprar.
            </p>

            <ArticleImage
              src="/img/products/azul.jpg"
              alt="Juegos de mesa para 2 jugadores - Ideas para parejas"
              layout="full"
            />

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Por ocasión
              </h2>
              <ul className="space-y-3 text-slate-600 list-disc pl-6 mb-8">
                <li>
                  <strong>San Valentín o aniversario:</strong> un juego para dos
                  es un regalo original y reutilizable.
                </li>
                <li>
                  <strong>Tardes en casa:</strong> estrategia, cooperativos o
                  abstractos; la herramienta filtra por estilo.
                </li>
                <li>
                  <strong>Regalo sorpresa:</strong> las mismas preguntas sirven
                  para cualquier fecha.
                </li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                Puedes ver nuestro{' '}
                <Link href="/tops/2-jugadores" className="text-orange-600 hover:text-orange-500 font-medium">
                  top de juegos de mesa para 2 jugadores
                </Link>
                {' '}y usar el recomendador para una lista personalizada. Si
                también te interesan <strong>juegos de mesa para adultos</strong> en
                general, la{' '}
                <Link href="/guia/juegos-mesa-adultos" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de juegos para adultos
                </Link>
                {' '}incluye opciones para dos.
              </p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/splendor.jpg"
                alt="Juegos de mesa para dos - Estrategia y colocación"
                layout="half"
              />
              <ArticleImage
                src="/img/products/wingspan.jpg"
                alt="Wingspan - Juego para 2 jugadores muy valorado"
                layout="half"
              />
            </div>

            <section className="mb-10">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Recomendaciones en menos de 1 minuto
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Responde 5 preguntas indicando 2 jugadores y tus preferencias. La
                IA te devuelve <strong>mejores juegos de mesa para dos</strong>{' '}
                adaptados. Cada resultado incluye enlace a Amazon. Para más ideas,{' '}
                <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de qué juego de mesa regalar
                </Link>
                .
              </p>
            </section>

            <div className="mt-14 flex justify-center">
              <Link href={`${WEBSITE_NAVIGATION.CHAT}?context=pareja`}>
                <Button variant="orange" size="lg" className="group">
                  <span>Buscar juegos para dos</span>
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
