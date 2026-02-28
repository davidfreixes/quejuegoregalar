'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import { getSiteDomain } from '@lib/seo';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';
import { ArrowRight, Trophy, Star, TrophyIcon } from 'lucide-react';

const SLUG_TO_API_KEY: Record<string, string> = {
  familia: 'family',
  estrategia: 'strategy',
  party: 'party',
};

const SLUG_META: Record<
  string,
  { title: string; description: string; h1: string; intro: React.ReactNode }
> = {
  familia: {
    title: 'Mejores Juegos de Mesa para Familia | Top BoardGameGeek',
    description:
      'Los mejores juegos de mesa para jugar en familia según BoardGameGeek. Valoraciones reales. Enlaces a Amazon. Recomendaciones con IA.',
    h1: 'Mejores juegos de mesa para familia',
    intro: (
      <>
        Ranking de <strong>juegos familiares</strong> y{' '}
        <strong>juegos de mesa para jugar en familia</strong> según BoardGameGeek.
        Si buscas ideas de regalos o recomendaciones personalizadas, usa nuestro
        recomendador con IA.
      </>
    ),
  },
  estrategia: {
    title: 'Mejores Juegos de Estrategia | Top BoardGameGeek',
    description:
      'Los mejores juegos de estrategia según BoardGameGeek. Ideas para regalar. Enlaces a Amazon. Recomendaciones con IA.',
    h1: 'Mejores juegos de estrategia',
    intro: (
      <>
        Ranking de <strong>juegos de mesa de estrategia</strong> según
        BoardGameGeek. Si buscas ideas para regalar o una lista personalizada,
        usa nuestro recomendador con IA. Más en la{' '}
        <Link href="/guia/juegos-mesa-adultos" className="text-orange-600 hover:text-orange-500 font-medium">
          guía de juegos para adultos
        </Link>
        .
      </>
    ),
  },
  party: {
    title: 'Mejores Party Games | Top BoardGameGeek',
    description:
      'Los mejores party games y juegos para fiestas según BoardGameGeek. Ideas para regalar. Enlaces a Amazon.',
    h1: 'Mejores party games',
    intro: (
      <>
        Ranking de <strong>party juego de mesa</strong> y{' '}
        <strong>juegos de mesa party</strong> más divertidos según BoardGameGeek.
        Si buscas ideas para regalar o recomendaciones personalizadas, usa nuestro
        recomendador con IA. Más en la{' '}
        <Link href="/guia/juegos-mesa-adultos" className="text-orange-600 hover:text-orange-500 font-medium">
          guía de juegos para adultos
        </Link>
        .
      </>
    ),
  },
  '2-jugadores': {
    title: 'Mejores Juegos de Mesa para 2 Jugadores | Recomendaciones',
    description:
      'Juegos de mesa para dos jugadores: parejas, tarde en casa. Recomendaciones con IA. Enlaces a Amazon.',
    h1: 'Juegos de mesa para 2 jugadores',
    intro: (
      <>
        Los <strong>juegos de mesa para dos</strong> son ideales para parejas o
        para jugar en casa a dúo. Si buscas <strong>mejores juegos de mesa para
        dos</strong> o recomendaciones personalizadas, usa nuestro recomendador.
        Más en la{' '}
        <Link href="/guia/juegos-mesa-parejas" className="text-orange-600 hover:text-orange-500 font-medium">
          guía de juegos para parejas
        </Link>
        .
      </>
    ),
  },
};

interface TopGame {
  id: number;
  name: string;
  rank: number | null;
  bayesaverage: number | null;
  yearpublished: number | null;
  categoryRank?: number | null;
}

export default function TopsSlugPage() {
  const router = useRouter();
  const { slug } = router.query;
  const s = typeof slug === 'string' ? slug : '';

  const [games, setGames] = useState<TopGame[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const apiKey = SLUG_TO_API_KEY[s];
  const meta = SLUG_META[s];
  const isTwoPlayers = s === '2-jugadores';
  const unknownSlug = router.isReady && !meta;
  const pending = !router.isReady;

  useEffect(() => {
    if (!s) return;
    if (isTwoPlayers) {
      setIsLoading(false);
      return;
    }
    const fetchTops = async () => {
      try {
        const res = await fetch('/api/board-games/tops?limit=10');
        const data = await res.json();
        if (data.success && apiKey && data[apiKey]?.length) {
          setGames(data[apiKey]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTops();
  }, [s, apiKey, isTwoPlayers]);

  if (pending) {
    return (
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
        </main>
        <Footer />
      </div>
    );
  }

  if (unknownSlug) {
    return (
      <>
        <PageHead
          title="Top no encontrado | QueJuegoRegalar"
          description="Explora los mejores juegos de mesa por categoría."
          noindex
        />
        <div className="min-h-screen flex flex-col">
          <ModernHeader />
          <main className="flex-1 pt-16 flex items-center justify-center px-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-slate-900 mb-4">
                Top no encontrado
              </h1>
              <Link href={WEBSITE_NAVIGATION.HOME}>
                <Button variant="orange">Ir al inicio</Button>
              </Link>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  const siteDomain = getSiteDomain();
  const canonicalPath = `/tops/${s}`;
  const fullUrl = `${siteDomain}${canonicalPath}`;

  return (
    <>
      <PageHead
        title={meta.title}
        description={meta.description}
        fullUrl={fullUrl}
        keywords="juegos de mesa, BoardGameGeek, mejores juegos, regalar, Amazon"
        breadcrumbItems={[
          { name: 'Inicio', url: siteDomain },
          { name: 'Tops', url: `${siteDomain}/tops` },
          { name: meta.title, url: fullUrl },
        ]}
      />
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 sm:pt-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 py-12 md:py-16">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
              {meta.h1}
            </h1>
            <p className="text-lg text-slate-600 mb-8">
              {meta.intro}
            </p>

            {isTwoPlayers ? (
              <div className="bg-white/90 rounded-2xl border border-slate-200 p-8 mb-12">
                <p className="text-slate-600 mb-6">
                  Los <strong>juegos de mesa para dos jugadores</strong> son
                  ideales para parejas o para jugar en casa a dúo. Nuestra
                  herramienta te permite filtrar por 2 jugadores y obtener
                  recomendaciones personalizadas (cooperativos, estrategia, etc.)
                  en menos de un minuto.
                </p>
                <Link href={`${WEBSITE_NAVIGATION.CHAT}?context=pareja`}>
                  <Button variant="orange" size="lg" className="group">
                    <span>Buscar juegos para 2</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            ) : isLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
              </div>
            ) : games.length > 0 ? (
              <ol className="space-y-4 mb-12">
                {games.map((game, i) => (
                  <li
                    key={game.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/90 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg shrink-0 ${
                        i < 3
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {game.name}
                      </p>
                      {game.yearpublished && (
                        <p className="text-sm text-slate-500">
                          {game.yearpublished}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {game.categoryRank != null && (
                        <span className="flex items-center gap-1 text-slate-600 text-sm">
                          <TrophyIcon className="w-4 h-4" />
                          #{game.categoryRank}
                        </span>
                      )}
                      {game.bayesaverage != null && (
                        <span className="flex items-center gap-1 text-slate-600 text-sm font-semibold">
                          <Star className="w-4 h-4 text-yellow-500" />
                          {game.bayesaverage.toFixed(1)}/10
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-slate-600 mb-12">
                No hay datos disponibles. Usa el recomendador para obtener
                sugerencias personalizadas.
              </p>
            )}

            <div className="flex flex-wrap gap-4 justify-center">
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange" size="lg" className="group">
                  <span>Encuentra tu juego ideal</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href={WEBSITE_NAVIGATION.HOME}>
                <Button variant="outline" size="lg">
                  Inicio
                </Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
