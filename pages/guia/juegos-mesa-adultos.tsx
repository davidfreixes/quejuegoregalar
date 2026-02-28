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

const preset = getOGPreset('guiaAdultos');
const siteDomain = getSiteDomain();

export default function GuiaJuegosMesaAdultosPage() {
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
        keywords="juegos de mesa adultos, juegos de mesa para adultos, mejores juegos mesa adultos, estrategia, party, cooperativos"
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
              Juegos de mesa para adultos: ideas para regalar y jugar
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Los <strong>juegos de mesa para adultos</strong> son una de las
              categorías con más oferta: desde <strong>juegos de mesa de
              estrategia</strong> hasta <strong>party juego de mesa</strong> o{' '}
              <strong>juegos de mesa cooperativos</strong>. En{' '}
              <strong>QueJuegoRegalar</strong> te ayudamos a acertar con el regalo:
              indica número de jugadores, duración y estilo, y nuestra IA te
              recomienda <strong>juegos de mesa adultos</strong> bien valorados en
              BoardGameGeek, con enlaces a Amazon para comprar.
            </p>

            <ArticleImage
              src="/img/products/catan.jpg"
              alt="Juegos de mesa para adultos - Estrategia y comercio"
              layout="full"
            />

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Por tipo de juego
              </h2>
              <ul className="space-y-4 text-slate-600 list-disc pl-6">
                <li>
                  <strong>Juegos de mesa de estrategia:</strong> para quien guste
                  de pensar, planificar y competir. Puedes ver nuestro{' '}
                  <Link href="/tops/estrategia" className="text-orange-600 hover:text-orange-500 font-medium">
                    top de mejores juegos de estrategia
                  </Link>
                  {' '}y usar la herramienta filtrando por estilo.
                </li>
                <li>
                  <strong>Party y juegos de mesa divertidos:</strong> ideales para
                  grupos y fiestas. Consulta el{' '}
                  <Link href="/tops/party" className="text-orange-600 hover:text-orange-500 font-medium">
                    top de party games
                  </Link>
                  {' '}y pide recomendaciones indicando &quot;party&quot; o &quot;divertido&quot;.
                </li>
                <li>
                  <strong>Juegos de mesa cooperativos:</strong> todos juegan contra
                  el juego, sin competir entre sí. Si buscas{' '}
                  <strong>juegos de mesa cooperativos</strong> para regalar, indica
                  &quot;cooperativo&quot; en las preferencias y la IA te sugerirá
                  títulos adecuados.
                </li>
                <li>
                  <strong>Para dos:</strong> si el regalo es para una pareja o
                  para jugar en casa a dúo, enlaza con nuestra{' '}
                  <Link href="/guia/juegos-mesa-parejas" className="text-orange-600 hover:text-orange-500 font-medium">
                    guía de juegos para parejas
                  </Link>
                  {' '}y al <Link href="/tops/2-jugadores" className="text-orange-600 hover:text-orange-500 font-medium">top 2 jugadores</Link>.
                </li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Por ocasión
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Ya sea para <strong>cumpleaños</strong>, <strong>Navidad</strong>,
                <strong>Reyes</strong>, aniversario o una sorpresa sin motivo, las
                mismas 5 preguntas de la herramienta sirven para cualquier
                ocasión. Solo cambia &quot;para quién&quot; y &quot;preferencias&quot; y
                obtendrás <strong>ideas para regalar</strong> juegos de mesa para
                adultos adaptadas al momento. Si quieres más ideas generales,{' '}
                <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de qué juego de mesa regalar
                </Link>
                {' '}y{' '}
                <Link href="/guia/donde-comprar-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  dónde comprar juegos de mesa
                </Link>
                {' '}te ayudan a cerrar la elección y la compra.
              </p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/wingspan.jpg"
                alt="Wingspan - Juego de mesa para adultos muy valorado"
                layout="half"
              />
              <ArticleImage
                src="/img/products/codenames.jpg"
                alt="Party games - Juegos de mesa divertidos para adultos"
                layout="half"
              />
            </div>

            <section className="mb-10">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Cómo recibir recomendaciones en menos de 1 minuto
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Responde 5 preguntas (para quién, edad, jugadores, duración y tipo
                de juego). Nuestra IA cruza tus respuestas con la base de datos de
                BoardGameGeek y te devuelve una lista de{' '}
                <strong>mejores juegos de mesa para adultos</strong> en esa
                situación. Cada recomendación incluye enlace a Amazon para comprar.
                Es gratis y pensado para que cualquiera pueda elegir con seguridad,
                ya sea la primera vez o la décima.
              </p>
            </section>

            <div className="mt-14 flex justify-center">
              <Link href={`${WEBSITE_NAVIGATION.CHAT}?context=adulto`}>
                <Button variant="orange" size="lg" className="group">
                  <span>Buscar juegos para adultos</span>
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
