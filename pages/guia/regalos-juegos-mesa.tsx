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

const preset = getOGPreset('guiaRegalos');
const siteDomain = getSiteDomain();

export default function GuiaRegalosJuegosMesaPage() {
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
        keywords="juegos de mesa, regalar, qué juego regalar, mejores juegos de mesa, ideas regalo juegos mesa, juegos mesa navidad, comprar juegos mesa, Amazon"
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
              Qué juego de mesa regalar: guía por persona y ocasión
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Elegir <strong>qué juego de mesa regalar</strong> puede resultar
              abrumador: hay miles de opciones y no siempre sabemos por dónde
              empezar. En <strong>QueJuegoRegalar</strong> te ayudamos a acertar
              con el regalo en menos de un minuto, sin necesidad de ser experto
              en <strong>juegos de mesa</strong>.
            </p>

            <ArticleImage
              src="/img/products/catan.jpg"
              alt="Catan - Juego de mesa de estrategia y comercio. Ideal para regalar a familias y grupos."
              layout="full"
            />

            <p className="text-slate-600 leading-relaxed mb-10">
              Nuestra herramienta usa <strong>inteligencia artificial</strong> para
              recomendarte <strong>juegos de mesa para regalar</strong> según la
              persona, la edad, el número de jugadores y el tipo de partida que
              buscas. Todas las recomendaciones se basan en{' '}
              <strong>BoardGameGeek</strong>, la base de datos más grande del
              mundo, así que solo verás juegos bien valorados por la comunidad.
            </p>

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Para quién puedes regalar juegos de mesa
              </h2>
              <ul className="space-y-3 text-slate-600 list-disc pl-6 mb-8">
                <li>
                  <strong>Juegos de mesa para niños:</strong> por edad y nivel.
                  La IA sugiere títulos adecuados, claros y divertidos.
                </li>
                <li>
                  <strong>Para adultos:</strong> estrategia, party, cooperativos
                  o temáticos. Recomendaciones adaptadas a cada perfil.
                </li>
                <li>
                  <strong>Para parejas:</strong> juegos de dos jugadores, ideales
                  para aniversarios o tardes en casa.
                </li>
                <li>
                  <strong>Para familias:</strong> edades mezcladas, duración y
                  tipo. Perfectos para fines de semana.
                </li>
              </ul>

              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Por ocasión
              </h2>
              <ul className="space-y-3 text-slate-600 list-disc pl-6">
                <li>
                  <strong>Navidad y Reyes:</strong> las mismas preguntas sirven;
                  solo cambias para quién y preferencias.
                </li>
                <li>
                  <strong>Cumpleaños y aniversarios:</strong> misma herramienta,
                  resultados personalizados.
                </li>
                <li>
                  <strong>Sorpresa sin motivo:</strong> cualquier momento es bueno
                  para regalar un juego de mesa.
                </li>
              </ul>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/carcassonne.jpg"
                alt="Carcassonne - Juego de mesa de colocación de losas. Muy recomendado para regalar a familias."
                layout="half"
              />
              <ArticleImage
                src="/img/products/wingspan.jpg"
                alt="Wingspan - Juego de mesa de estrategia y aves. Excelente regalo para adultos y aficionados."
                layout="half"
              />
            </div>

            <section className="mb-10">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Los mejores juegos de mesa y dónde comprarlos
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Si buscas <strong>los mejores juegos de mesa</strong> para regalar,
                nuestra IA te recomienda títulos con buenas valoraciones en
                BoardGameGeek. Cada resultado incluye enlace a{' '}
                <strong>Amazon</strong> para <strong>comprar juegos de mesa</strong>{' '}
                al mejor precio. Si quieres más información sobre precios y
                ofertas, consulta nuestra{' '}
                <Link href="/guia/donde-comprar-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de dónde comprar juegos de mesa
                </Link>
                .
              </p>
              <h2 className="text-xl font-semibold text-slate-900 mb-4 mt-8">
                Cómo funciona
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Responde 5 preguntas (para quién es el regalo, edad, número de
                jugadores, duración y estilo). Nuestra IA analiza miles de títulos
                y te devuelve las mejores opciones. Todo en menos de 60 segundos.
                Es <strong>gratis</strong> y pensado para que cualquiera pueda{' '}
                <strong>elegir un juego de mesa</strong> con seguridad.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Recibes una lista personalizada con enlaces directos a{' '}
                <strong>Amazon</strong> para comprar al mejor precio. Si buscas{' '}
                <strong>los mejores juegos de mesa para regalar</strong> o{' '}
                <strong>ideas de regalos con juegos de mesa</strong>, empieza
                ahora y descubre tu <strong>juego de mesa ideal</strong> en un
                minuto.
              </p>
            </section>

            <div className="mt-14 flex justify-center">
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange" size="lg" className="group">
                  <span>Usar el recomendador con IA</span>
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
