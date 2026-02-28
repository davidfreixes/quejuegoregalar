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

const preset = getOGPreset('guiaNavidad');
const siteDomain = getSiteDomain();

export default function GuiaJuegosMesaNavidadPage() {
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
        keywords="juegos de mesa para navidad, juegos de mesa navidad, regalos navidad juegos, qué juego regalar navidad, juegos mesa reyes, ideas regalos juegos mesa navidad"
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
              Juegos de mesa para Navidad y Reyes: ideas para regalar
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Si buscas <strong>juegos de mesa para navidad</strong> o ideas para
              Reyes, en <strong>QueJuegoRegalar</strong> la respuesta llega en
              menos de un minuto: nuestra IA te recomienda{' '}
              <strong>juegos de mesa</strong> según la persona, la edad, el
              número de jugadores y el tipo de partida que buscas.
            </p>
            <p className="text-slate-600 leading-relaxed mb-6">
              Para más ideas por persona, consulta la{' '}
              <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                guía de qué juego de mesa regalar
              </Link>
              , las guías por receptor ({' '}
              <Link href="/guia/juegos-mesa-ninos" className="text-orange-600 hover:text-orange-500 font-medium">niños</Link>
              ,{' '}
              <Link href="/guia/juegos-mesa-adultos" className="text-orange-600 hover:text-orange-500 font-medium">adultos</Link>
              ,{' '}
              <Link href="/guia/juegos-mesa-parejas" className="text-orange-600 hover:text-orange-500 font-medium">parejas</Link>
              ,{' '}
              <Link href="/guia/juegos-mesa-familia" className="text-orange-600 hover:text-orange-500 font-medium">familia</Link>
              ) y el recomendador con IA.
            </p>

            <ArticleImage
              src="/img/products/ticket-to-ride.jpg"
              alt="Ticket to Ride - Juego de mesa de trenes. Muy popular para regalar en Navidad a familias."
              layout="full"
            />

            <p className="text-slate-600 leading-relaxed mb-10">
              Ya sea para un niño, un adolescente, un adulto, una pareja o una
              familia, las mismas 5 preguntas sirven para cualquier ocasión.
              Solo cambias &quot;para quién&quot; y &quot;preferencias&quot; y obtienes{' '}
              <strong>ideas de regalos</strong> con <strong>juegos de mesa</strong>{' '}
              muy bien valorados en <strong>BoardGameGeek</strong>. Todos
              incluyen enlace a <strong>Amazon España</strong> para comprar al
              mejor precio.
            </p>

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Ideas por tipo de regalo
              </h2>
              <ul className="space-y-4 text-slate-600 list-disc pl-6">
                <li>
                  <strong>Juegos de mesa para niños en Navidad:</strong> la
                  herramienta pregunta la edad y sugiere títulos adecuados, claros
                  y divertidos.
                </li>
                <li>
                  <strong>Para familias:</strong> se tienen en cuenta edades
                  mezcladas, duración y tipo de juego (más ligero o más
                  estratégico). Ideales para jugar en vacaciones.
                </li>
                <li>
                  <strong>Para parejas o adultos:</strong> opciones de estrategia,
                  party, cooperativos o temáticos. Perfectos para regalar entre
                  mayores.
                </li>
              </ul>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/kingdomino.jpg"
                alt="Kingdomino - Juego de mesa de colocación. Gran opción para regalar en Navidad a familias."
                layout="half"
              />
              <ArticleImage
                src="/img/products/codenames.jpg"
                alt="Código Secreto - Juego de mesa tipo party. Muy recomendado para regalar en Reyes."
                layout="half"
              />
            </div>

            <p className="text-slate-600 leading-relaxed mb-4">
              No hace falta saber de juegos. Responde las preguntas, recibe tus{' '}
              <strong>recomendaciones de juegos de mesa para regalar</strong> en
              Navidad o Reyes y compra con un solo clic. Si buscas{' '}
              <strong>regalos de juegos de mesa para Navidad</strong> sin dar
              muchas vueltas, <strong>QueJuegoRegalar</strong> te lo pone fácil.
            </p>

            <div className="mt-14 flex justify-center">
              <Link href={`${WEBSITE_NAVIGATION.CHAT}?context=navidad`}>
                <Button variant="orange" size="lg" className="group">
                  <span>Buscar juegos para Navidad</span>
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
