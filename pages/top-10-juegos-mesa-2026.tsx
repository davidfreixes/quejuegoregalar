'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import { getSiteDomain } from '@lib/seo';
import { getOGPreset } from '@lib/og-presets';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';
import { ArrowRightIcon, TrophyIcon, StarIcon } from '@heroicons/react/24/outline';

const preset = getOGPreset('top10');

interface TopGame {
  id: number;
  name: string;
  rank: number | null;
  bayesaverage: number | null;
  yearpublished: number | null;
  categoryRank?: number | null;
}

export default function Top10JuegosMesa2026Page() {
  const [games, setGames] = useState<TopGame[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTops = async () => {
      try {
        const res = await fetch('/api/board-games/tops?limit=10');
        const data = await res.json();
        if (data.success && data.general?.length) {
          setGames(data.general);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTops();
  }, []);

  return (
    <>
      <PageHead
        title={preset.title}
        description={preset.description}
        fullUrl={`${getSiteDomain()}${preset.path}`}
        openGraphImage={{
          url: preset.image,
          width: 1200,
          height: 630,
          alt: preset.alt,
        }}
        keywords="mejores juegos mesa 2026, top 10 juegos mesa, BoardGameGeek, juegos de mesa, regalar, Amazon"
      />
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 sm:pt-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 py-12 md:py-16">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
              Top 10 mejores juegos de mesa 2026 según BoardGameGeek
            </h1>
            <p className="text-lg text-slate-600 mb-8">
              <strong>BoardGameGeek</strong> es la referencia mundial para{' '}
              <strong>juegos de mesa</strong>. Millones de jugadores valoran y
              comentan miles de títulos. Aquí tienes los{' '}
              <strong>mejores juegos de mesa</strong> según su ranking general,
              útiles como <strong>ideas de regalos</strong> o para comparar con
              nuestras recomendaciones personalizadas.
            </p>

            {isLoading ? (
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
                        i < 3 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-700'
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
                          <StarIcon className="w-4 h-4 text-yellow-500" />
                          {game.bayesaverage.toFixed(1)}/10
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-slate-600 mb-12">
                No hay datos disponibles en este momento. Prueba el recomendador
                con IA para obtener sugerencias personalizadas.
              </p>
            )}

            <p className="text-slate-600 mb-8">
              Si quieres <strong>comprar juegos de mesa</strong> de este top,
              usa nuestro recomendador para ver enlaces a{' '}
              <strong>Amazon</strong> y recomendaciones adaptadas a quien vaya el
              regalo.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange" size="lg" className="group">
                  <span>Encuentra tu juego ideal</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href={WEBSITE_NAVIGATION.HOME}>
                <Button variant="outline" size="lg">
                  Ver todos los tops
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
