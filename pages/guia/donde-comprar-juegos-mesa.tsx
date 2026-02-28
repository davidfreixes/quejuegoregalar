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

const preset = getOGPreset('guiaDondeComprar');
const siteDomain = getSiteDomain();

export default function GuiaDondeComprarJuegosMesaPage() {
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
        keywords="dónde comprar juegos de mesa, amazon juegos de mesa, juegos de mesa amazon, ofertas juegos de mesa, juegos de mesa baratos, comprar juegos de mesa"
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
              Dónde comprar juegos de mesa: Amazon, ofertas y precios
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              Si quieres <strong>comprar juegos de mesa</strong> al mejor precio,
              en <strong>QueJuegoRegalar</strong> todas las recomendaciones incluyen
              enlaces directos a <strong>Amazon España</strong>. Así puedes ver
              disponibilidad, precios y <strong>ofertas juegos de mesa</strong> en
              un solo clic. Si buscas <strong>juegos de mesa baratos</strong> o{' '}
              <strong>amazon juegos de mesa</strong>, nuestra herramienta te ayuda
              a elegir y luego comprar con seguridad.
            </p>

            <ArticleImage
              src="/img/products/catan.jpg"
              alt="Comprar juegos de mesa en Amazon - Recomendaciones con IA"
              layout="full"
            />

            <section className="mb-12">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Por qué comprar juegos de mesa en Amazon
              </h2>
              <ul className="space-y-3 text-slate-600 list-disc pl-6 mb-8">
                <li>
                  <strong>Precios y ofertas:</strong> Amazon suele tener buenas
                  ofertas en juegos de mesa, sobre todo en Black Friday y en
                  épocas como Navidad o Reyes.
                </li>
                <li>
                  <strong>Entrega rápida:</strong> Envío a domicilio en toda España,
                  con opciones de entrega en 24–48 horas en muchos productos.
                </li>
                <li>
                  <strong>Devoluciones:</strong> Política de devoluciones que te
                  permite devolver el juego si no es lo que esperabas.
                </li>
                <li>
                  <strong>Valoraciones:</strong> Puedes leer opiniones de otros
                  compradores antes de decidir.
                </li>
              </ul>

              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Cómo encontrar juegos de mesa baratos
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                Para <strong>juegos de mesa baratos</strong> o en oferta, usa
                nuestro recomendador: indica para quién es el regalo, edad,
                jugadores y preferencias. La IA te devuelve una lista de juegos
                bien valorados en BoardGameGeek; cada uno lleva enlace a{' '}
                <strong>juegos de mesa amazon</strong> para que veas el precio
                actual. Así combinas recomendación de calidad con la posibilidad
                de <strong>comprar juegos de mesa</strong> al mejor precio.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Si tienes dudas sobre <strong>dónde comprar juegos de mesa</strong>{' '}
                baratos, en nuestra <Link href={WEBSITE_NAVIGATION.FAQ} className="text-orange-600 hover:text-orange-500 font-medium">preguntas frecuentes</Link> te
                explicamos cómo funcionan los enlaces y que el servicio es
                gratuito gracias a la afiliación con Amazon.
              </p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
              <ArticleImage
                src="/img/products/carcassonne.jpg"
                alt="Comprar Carcassonne y otros juegos de mesa en Amazon"
                layout="half"
              />
              <ArticleImage
                src="/img/products/wingspan.jpg"
                alt="Juegos de mesa en Amazon - Ofertas y envío rápido"
                layout="half"
              />
            </div>

            <section className="mb-10">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Recomendación y compra en menos de 1 minuto
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                No hace falta buscar horas: responde 5 preguntas en la herramienta,
                recibe tus <strong>recomendaciones de juegos de mesa</strong> y
                accede a <strong>Amazon</strong> desde cada resultado. Si buscas{' '}
                <strong>ofertas juegos de mesa</strong> o ideas para regalar,{' '}
                <strong>QueJuegoRegalar</strong> te guía desde la elección hasta la
                compra. Para más ideas por persona y ocasión, consulta nuestra{' '}
                <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                  guía de qué juego de mesa regalar
                </Link>
                .
              </p>
            </section>

            <div className="mt-14 flex justify-center">
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange" size="lg" className="group">
                  <span>Obtener recomendaciones y ver en Amazon</span>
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
