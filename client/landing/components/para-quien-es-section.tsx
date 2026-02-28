'use client';

import React from 'react';
import Link from 'next/link';
import {
  Smile,
  User,
  Heart,
  Users,
  CalendarDays,
  Sparkles,
  ArrowRight,
  HeartIcon,
  SparklesIcon,
} from 'lucide-react';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';
import ArticleImage from '@client/landing/components/article-image';

interface ParaQuienEsSectionProps {
  className?: string;
}

const audiences = [
  {
    id: 'ninos',
    label: 'Juegos de mesa para niños',
    summary:
      'Por edad y nivel. La IA sugiere títulos adecuados valorados en BoardGameGeek.',
    icon: Smile,
    context: 'nino',
    guiaPath: '/guia/juegos-mesa-ninos',
  },
  {
    id: 'adultos',
    label: 'Juegos de mesa para adultos',
    summary:
      'Estrategia, party, cooperativos o temáticos. Recomendaciones adaptadas a cada perfil.',
    icon: User,
    context: 'adulto',
    guiaPath: '/guia/juegos-mesa-adultos',
  },
  {
    id: 'parejas',
    label: 'Juegos de mesa para parejas',
    summary:
      'Para dos jugadores. Ideales para San Valentín, aniversarios o tardes en casa.',
    icon: HeartIcon,
    context: 'pareja',
    guiaPath: '/guia/juegos-mesa-parejas',
  },
  {
    id: 'familia',
    label: 'Juegos de mesa para familias',
    summary:
      'Edades mezcladas, duración y tipo. Perfectos para Navidad o fines de semana.',
    icon: Users,
    context: 'familia',
    guiaPath: '/guia/juegos-mesa-familia',
  },
  {
    id: 'ocasion',
    label: 'Por ocasión',
    summary:
      'Navidad, Reyes, cumpleaños o aniversario. Las mismas preguntas sirven para cualquier fecha.',
    icon: CalendarDays,
    context: 'navidad',
    guiaPath: '/guia/juegos-mesa-navidad',
  },
  {
    id: 'principiantes',
    label: 'Para principiantes',
    summary:
      'Primera vez con juegos de mesa. Sugerimos títulos fáciles de aprender y que enganchan.',
    icon: SparklesIcon,
    context: 'principiantes',
    guiaPath: '/guia/como-elegir-juego-mesa',
  },
];

const ParaQuienEsSection: React.FC<ParaQuienEsSectionProps> = ({
  className = '',
}) => {
  return (
    <section
      className={`py-16 md:py-24 bg-white/70 backdrop-blur-sm ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Juegos de mesa para regalar: por persona y ocasión
          </h2>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            No existe un solo mejor juego de mesa para regalar — depende de a
            quién y cuándo. Tanto si buscas <strong>juegos de mesa para adultos</strong>,{' '}
            <strong>para dos</strong> o <strong>ofertas juegos de mesa</strong>, organizamos
            ideas de regalos por persona y por ocasión.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-12 max-w-6xl mx-auto items-start">
          <div className="flex-1 min-w-0 space-y-5 text-slate-600 text-base leading-relaxed text-left">
            <p>
              Para los más pequeños conviene mirar la edad (3–6, 7–12…) y que el
              juego sea claro y divertido. Nuestra IA sugiere títulos adecuados por
              edad y valorados en <strong>BoardGameGeek</strong>. Para adultos hay
              opciones de estrategia, party, cooperativos o temáticos: indica
              número de jugadores y duración y obtienes{' '}
              <strong>recomendaciones de juegos de mesa</strong> adaptadas a cada
              perfil.
            </p>
            <p>
              Los <strong>juegos de mesa para parejas</strong> (dos jugadores) son
              ideales para San Valentín, aniversarios o una tarde en casa. Si el
              regalo es para jugar en familia, se tienen en cuenta edades
              mezcladas, duración y tipo. ¿Qué juego de mesa regalar en{' '}
              <strong>Navidad</strong>, en <strong>Reyes</strong> o en{' '}
              <strong>cumpleaños</strong>? Las mismas preguntas sirven para
              cualquier ocasión.
            </p>
            <p>
              Responde las 5 preguntas en la herramienta y recibirás{' '}
              <strong>los mejores juegos de mesa para regalar</strong> en esa
              situación. Luego puedes <strong>comprar juegos de mesa</strong> en{' '}
              <strong>Amazon</strong> con un solo clic. Sobre precios y{' '}
              <strong>ofertas juegos de mesa</strong>, más en nuestra{' '}
              <Link href="/guia/donde-comprar-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
                guía de dónde comprar
              </Link>
              .
            </p>
          </div>
          <div className="w-full lg:w-[320px] shrink-0 flex justify-center lg:justify-end">
            <ArticleImage
              src="/img/products/catan.jpg"
              alt="Catan - Juego de mesa de estrategia. Ideal para regalar a familias y grupos."
              layout="half"
              className="!my-0 shrink-0"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {audiences.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 p-6 flex flex-col"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {item.label}
                  </h3>
                </div>
                <p className="text-slate-600 text-sm mb-4 flex-1">
                  {item.summary}
                </p>
                <Link
                  href={`${WEBSITE_NAVIGATION.CHAT}?context=${item.context}`}
                  className="inline-flex"
                >
                  <Button variant="orange" size="sm" className="group w-full sm:w-auto">
                    <span>Buscar juegos</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-slate-600 text-sm">
          Descubre más en nuestras guías:{' '}
          <Link href="/guia/regalos-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
            Qué juego regalar
          </Link>
          ,{' '}
          <Link href="/guia/juegos-mesa-ninos" className="text-orange-600 hover:text-orange-500 font-medium">
            Niños
          </Link>
          ,{' '}
          <Link href="/guia/juegos-mesa-adultos" className="text-orange-600 hover:text-orange-500 font-medium">
            Adultos
          </Link>
          ,{' '}
          <Link href="/guia/juegos-mesa-parejas" className="text-orange-600 hover:text-orange-500 font-medium">
            Parejas
          </Link>
          ,{' '}
          <Link href="/guia/juegos-mesa-familia" className="text-orange-600 hover:text-orange-500 font-medium">
            Familia
          </Link>
          ,{' '}
          <Link href="/guia/como-elegir-juego-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
            Cómo elegir
          </Link>
          ,{' '}
          <Link href="/guia/juegos-mesa-navidad" className="text-orange-600 hover:text-orange-500 font-medium">
            Navidad
          </Link>
          ,{' '}
          <Link href="/guia/donde-comprar-juegos-mesa" className="text-orange-600 hover:text-orange-500 font-medium">
            Dónde comprar
          </Link>
          .
        </p>
      </div>
    </section>
  );
};

export default ParaQuienEsSection;
