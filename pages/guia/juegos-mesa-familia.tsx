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

const preset = getOGPreset('guiaFamilia');
const siteDomain = getSiteDomain();

export default function GuiaJuegosMesaFamiliaPage() {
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
        keywords="juegos de mesa en familia, juegos familiares, juegos de mesa para familia, juegos de mesa para jugar en familia"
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
              Juegos de mesa para familia: los mejores para jugar en casa
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Los <strong>juegos de mesa en familia</strong> son ideales para
              fines de semana, vacaciones o cualquier tarde en casa. Si buscas{' '}
              <strong>juegos familiares</strong> o <strong>juegos de mesa para
              familia</strong>, en <strong>QueJuegoRegalar</strong> te ayudamos:
              indica edades mezcladas, número de jugadores y duración, y nuestra
              IA te recomienda <strong>juegos de mesa para jugar en familia</strong>{' '}
              bien valorados en BoardGameGeek, con enlaces a Amazon.
            </p>

            <ArticleImage
              src="/img/products/kingdomino.jpg"
              alt="Juegos de mesa para jugar en familia - Recomendaciones con IA"
              layout="full"
            />

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Qué tener en cuenta para juegos de mesa en familia
              </h2>
              <ul className="space-y-3 text-slate-600 list-disc pl-6 mb-8">
                <li>
                  <strong>Edades mezcladas:</strong> si hay niños y adultos,
                  conviene elegir reglas claras y partidas no demasiado largas.
                </li>
                <li>
                  <strong>Duración:</strong> para familias, suelen funcionar bien
                  partidas de 30–60 minutos.
                </li>
                <li>
                  <strong>Tipo de juego:</strong> desde colocación y estrategia
                  ligera hasta party; la herramienta filtra por preferencias.
                </li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                Puedes explorar nuestro{' '}
                <Link href="/tops/familia" className="text-orange-600 hover:text-orange-500 font-medium">
                  top de mejores juegos de mesa para familia
                </Link>
                {' '}según BoardGameGeek y usar el recomendador para una lista
                personalizada. Si el regalo es sobre todo para los más pequeños,{' '}
                <Link href="/guia/juegos-mesa-ninos" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de juegos de mesa para niños
                </Link>
                {' '}te da ideas por edad.
              </p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/ticket-to-ride.jpg"
                alt="Ticket to Ride - Juego familiar muy valorado"
                layout="half"
              />
              <ArticleImage
                src="/img/products/carcassonne.jpg"
                alt="Carcassonne - Juego de mesa para toda la familia"
                layout="half"
              />
            </div>

            <section className="mb-10">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Recomendaciones en menos de 1 minuto
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Responde 5 preguntas (para quién, edad, jugadores, duración y
                estilo). La IA te devuelve <strong>juegos de mesa para familia</strong>{' '}
                adaptados. Cada resultado incluye enlace a Amazon para comprar.
                Para más ideas generales, consulta la{' '}
                <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de qué juego de mesa regalar
                </Link>
                .
              </p>
            </section>

            <div className="mt-14 flex justify-center">
              <Link href={`${WEBSITE_NAVIGATION.CHAT}?context=familia`}>
                <Button variant="orange" size="lg" className="group">
                  <span>Buscar juegos para familia</span>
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
