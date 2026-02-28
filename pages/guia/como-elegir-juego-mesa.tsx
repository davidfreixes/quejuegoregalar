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

const preset = getOGPreset('guiaComoElegir');
const siteDomain = getSiteDomain();

export default function GuiaComoElegirJuegoMesaPage() {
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
        keywords="cómo elegir juego de mesa, elegir juego mesa regalar, juegos de mesa, regalar, BoardGameGeek, Amazon"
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
              Cómo elegir un juego de mesa para regalar
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-10">
              Saber <strong>cómo elegir un juego de mesa</strong> para regalar es
              más fácil si sigues un método claro. En{' '}
              <strong>QueJuegoRegalar</strong> lo resumimos en cuatro pasos. Si
              tienes dudas frecuentes, consulta nuestra{' '}
              <Link href={WEBSITE_NAVIGATION.FAQ} className="text-orange-600 hover:text-orange-500 font-medium">
                preguntas frecuentes
              </Link>
              {' '}y las guías por persona ({' '}
              <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">regalos</Link>
              ,{' '}
              <Link href="/guia/juegos-mesa-adultos" className="text-orange-600 hover:text-orange-500 font-medium">adultos</Link>
              ,{' '}
              <Link href="/guia/juegos-mesa-familia" className="text-orange-600 hover:text-orange-500 font-medium">familia</Link>
              ).
            </p>

            <ArticleImage
              src="/img/products/7-wonders.jpg"
              alt="7 Wonders - Juego de mesa de estrategia y cartas. Ejemplo de juego bien valorado para regalar."
              layout="full"
            />

            <section className="mb-14">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Paso 1 — Responde 5 preguntas
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Indicamos para quién es el regalo (niño, adulto, pareja,
                familia), edad aproximada, número de jugadores, duración deseada
                y tipo de juego. No hace falta conocer{' '}
                <strong>juegos de mesa</strong>; las opciones son sencillas.
              </p>
              <ul className="space-y-2 text-slate-600 list-disc pl-6">
                <li>Para quién es el regalo</li>
                <li>Edad aproximada</li>
                <li>Número de jugadores</li>
                <li>Duración deseada (rápida, media, larga)</li>
                <li>Tipo: estrategia, party, cooperativo, etc.</li>
              </ul>
            </section>

            <section className="mb-14">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Paso 2 — La IA analiza y recomienda
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Nuestro sistema cruza tus respuestas con miles de juegos de{' '}
                <strong>BoardGameGeek</strong> y filtra por valoración y
                adecuación. Solo recomendamos títulos con buenas puntuaciones.
              </p>
            </section>

            <ArticleImage
              src="/img/products/splendor.jpg"
              alt="Splendor - Juego de mesa de colección de gemas. Muy valorado para regalar."
              layout="single"
            />

            <section className="mb-14">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Paso 3 — Recibe recomendaciones
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Obtienes una lista ordenada con nombre, valoración, jugadores,
                duración y breve explicación. Puedes comparar y elegir con
                criterio.
              </p>
              <ul className="space-y-2 text-slate-600 list-disc pl-6">
                <li>Lista ordenada por adecuación y valoración</li>
                <li>Datos de jugadores, duración y tipo</li>
                <li>Breve explicación de cada juego</li>
              </ul>
            </section>

            <section className="mb-14">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Paso 4 — Compra directamente
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Cada recomendación incluye enlace a{' '}
                <strong>Amazon España</strong>. Compras al mejor precio y
                nosotros recibimos una pequeña comisión que nos ayuda a
                mantener el servicio <strong>gratis</strong>.
              </p>
            </section>

            <ArticleImage
              src="/img/products/carcassonne.jpg"
              alt="Carcassonne - Juego de mesa clásico. Fácil de comprar en Amazon."
              layout="single"
            />

            <p className="text-slate-600 leading-relaxed mt-10 mb-4">
              Este proceso sirve para <strong>regalos de Navidad</strong>,{' '}
              <strong>cumpleaños</strong>, <strong>Reyes</strong> o cualquier
              ocasión. Si quieres{' '}
              <strong>ideas de regalos con juegos de mesa</strong> sin invertir
              horas en búsquedas, esta es la forma más rápida de{' '}
              <strong>encontrar el juego de mesa perfecto para regalar</strong>.
            </p>

            <div className="mt-14 flex justify-center">
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange" size="lg" className="group">
                  <span>Empezar ahora</span>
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
