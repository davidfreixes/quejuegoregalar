'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import GameInfoModal from '@client/board-games/components/game-info-modal';
import { getSiteDomain } from '@lib/seo';
import { getOGPreset } from '@lib/og-presets';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';
import { ArrowRight, Star, Info, ShoppingCart, Sparkles } from 'lucide-react';
import { getTopsGeneral } from '@server/board-games/get-tops-data';
import type { GetStaticProps } from 'next';
import type { TopBoardGame } from '@server/board-games/get-tops-data';

const preset = getOGPreset('top10');
const siteDomain = getSiteDomain();

/** Reemplaza el nombre del juego (con o sin comillas) por versión en negrita sin comillas */
function renderWithBoldGame(text: string, gameName: string) {
  if (!gameName || !text) return text;
  const escaped = gameName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const quoteChars = '"\'"\u201C\u201D\u2018\u2019'; // comillas rectas y curvas
  const regex = new RegExp(`[${quoteChars}]*${escaped}[${quoteChars}]*`, 'g');
  const parts: (string | React.ReactNode)[] = [];
  let lastIndex = 0;
  let match;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    parts.push(text.slice(lastIndex, match.index));
    parts.push(<strong key={key++}>{gameName}</strong>);
    lastIndex = regex.lastIndex;
  }
  parts.push(text.slice(lastIndex));
  return parts;
}

export interface Top10JuegosMesa2026PageProps {
  games: TopBoardGame[];
}

/**
 * ISR en lugar de SSR: los tops de BGG cambian a lo sumo semanalmente, así que
 * no tiene sentido consultar la base de datos en cada visita y en cada rastreo.
 * Antes, además, se pedían las nueve categorías para usar solo la general.
 */
export const getStaticProps: GetStaticProps<Top10JuegosMesa2026PageProps> = async () => {
  const games = await getTopsGeneral(10);
  return {
    props: { games },
    // Si la consulta falla, se reintenta en la siguiente revalidación en lugar
    // de quedar congelada hasta el próximo despliegue.
    revalidate: games.length > 0 ? 3600 : 60,
  };
};

export default function Top10JuegosMesa2026Page({ games = [] }: Top10JuegosMesa2026PageProps) {
  const [modalGame, setModalGame] = useState<TopBoardGame | null>(null);
  const [gameInfo, setGameInfo] = useState<string | null>(null);
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);
  const [infoCache, setInfoCache] = useState<Record<number, string>>({});

  const handleSaberMas = async (game: TopBoardGame) => {
    if (infoCache[game.id]) {
      setGameInfo(infoCache[game.id]);
      setModalGame(game);
      setInfoError(null);
      return;
    }
    setModalGame(game);
    setGameInfo(null);
    setInfoError(null);
    setInfoLoading(true);
    try {
      const res = await fetch('/api/board-games/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: game.name, id: game.id }),
      });
      const data = await res.json();
      if (data.success && data.info) {
        setGameInfo(data.info);
        setInfoCache((prev) => ({ ...prev, [game.id]: data.info }));
      } else {
        setInfoError(
          data.error || 'No se pudo cargar la información. Inténtalo más tarde.'
        );
      }
    } catch {
      setInfoError('No se pudo cargar la información. Inténtalo más tarde.');
    } finally {
      setInfoLoading(false);
    }
  };

  const closeModal = () => {
    setModalGame(null);
    setGameInfo(null);
    setInfoError(null);
  };

  return (
    <>
      <PageHead
        title={preset.title}
        description={preset.description}
        fullUrl={`${siteDomain}${preset.path}`}
        openGraphImage={{
          url: preset.image,
          width: 1200,
          height: 630,
          alt: preset.alt,
        }}
        keywords="mejores juegos mesa 2026, top 10 juegos mesa, BoardGameGeek, juegos de mesa, regalar, Amazon"
        breadcrumbItems={[
          { name: 'Inicio', url: siteDomain },
          { name: 'Top 10', url: `${siteDomain}${preset.path}` },
          { name: preset.title, url: `${siteDomain}${preset.path}` },
        ]}
      />
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 sm:pt-20">
          {/* Hero */}
          <div className="bg-linear-to-br from-orange-50 to-amber-50 border-b border-orange-100">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 py-10 md:py-14">
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
                Top 10 mejores juegos de mesa 2026 según BoardGameGeek
              </h1>
              <p className="text-lg text-slate-600 mb-6">
                <strong>BoardGameGeek</strong> es la referencia mundial con millones de valoraciones. Este es su ranking general actualizado, ideal como punto de partida para elegir un juego.
              </p>
              <div className="bg-white rounded-2xl border border-orange-200 p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-800 mb-1">
                      ¿No sabes cuál es el adecuado para ti o para regalar?
                    </p>
                    <p className="text-sm text-slate-600 mb-3">
                      El top BGG son juegos para jugadores expertos. Cuéntanos a quién va el regalo, cuántos jugarán y el presupuesto — y te damos la recomendación perfecta en menos de 1 minuto.
                    </p>
                    <Link href={WEBSITE_NAVIGATION.CHAT}>
                      <Button variant="orange" size="sm" className="group">
                        <span>Usar el recomendador con IA</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 py-10 md:py-14">
            <p className="text-sm text-slate-500 mb-6">
              También puedes ver tops por categoría:{' '}
              <Link href="/tops/familia" className="text-orange-600 hover:text-orange-500 font-medium">familia</Link>
              ,{' '}
              <Link href="/tops/estrategia" className="text-orange-600 hover:text-orange-500 font-medium">estrategia</Link>
              ,{' '}
              <Link href="/tops/party" className="text-orange-600 hover:text-orange-500 font-medium">party</Link>
              ,{' '}
              <Link href="/tops/2-jugadores" className="text-orange-600 hover:text-orange-500 font-medium">2 jugadores</Link>.
            </p>

            {games.length > 0 ? (
              <ol className="space-y-3 mb-10">
                {games.map((game, i) => (
                  <React.Fragment key={game.id}>
                    {i === 5 && (
                      <li className="my-2">
                        <div className="rounded-xl bg-linear-to-r from-orange-500 to-amber-500 p-4 text-white flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="flex-1">
                            <p className="font-semibold text-sm sm:text-base">
                              ¿Alguno te encaja pero no estás seguro?
                            </p>
                            <p className="text-orange-100 text-xs sm:text-sm">
                              Nuestro recomendador adapta la lista a quién recibe el regalo.
                            </p>
                          </div>
                          <Link href={WEBSITE_NAVIGATION.CHAT} className="shrink-0">
                            <Button variant="outline" size="sm" className="bg-white text-orange-600 border-white hover:bg-orange-50 hover:text-orange-700 whitespace-nowrap">
                              Personalizar lista
                            </Button>
                          </Link>
                        </div>
                      </li>
                    )}
                    <li className="flex items-center gap-3 p-4 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-base shrink-0 ${
                          i < 3 ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 truncate text-sm sm:text-base">
                          {game.name}
                        </p>
                        {game.yearpublished && (
                          <p className="text-xs text-slate-400">{game.yearpublished}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                        {game.bayesaverage != null && (
                          <span className="flex items-center gap-1 text-slate-500 text-xs font-semibold">
                            <Star className="w-3.5 h-3.5 text-yellow-500" />
                            {game.bayesaverage.toFixed(1)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSaberMas(game)}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5" />
                          Info
                        </button>
                        {game.amazonUrl ? (
                          <a
                            href={game.amazonUrl}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Comprar
                          </a>
                        ) : (
                          <a
                            href={`https://www.amazon.es/s?k=${encodeURIComponent(game.name)}+juego+mesa`}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 border border-orange-200 rounded-lg transition-colors"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Comprar
                          </a>
                        )}
                      </div>
                    </li>
                  </React.Fragment>
                ))}
              </ol>
            ) : (
              <p className="text-slate-600 mb-12">
                No hay datos disponibles en este momento. Prueba el recomendador
                con IA para obtener sugerencias personalizadas.
              </p>
            )}

            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange" size="lg" className="group">
                  <span>Encuentra tu juego ideal</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href={`${WEBSITE_NAVIGATION.HOME}#tops-bgg`}>
                <Button variant="outline" size="lg">
                  Ver todos los tops
                </Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>

      <GameInfoModal
        isOpen={!!modalGame}
        onClose={closeModal}
        title={modalGame?.name ?? ''}
      >
        {infoLoading ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="relative flex items-center justify-center w-14 h-14">
              <div className="absolute inset-0 rounded-full border-2 border-orange-200 animate-ping opacity-60" />
              <div className="w-10 h-10 rounded-full border-b-2 border-orange-500 animate-spin" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-sm">La IA está analizando este juego…</p>
              <p className="text-xs text-slate-400 mt-1">Generando información personalizada</p>
            </div>
          </div>
        ) : infoError ? (
          <p className="text-slate-600">{infoError}</p>
        ) : gameInfo ? (
          <div className="space-y-5">
            <div className="space-y-4 text-slate-700 leading-relaxed">
              {gameInfo.split(/\n\n+/).map((paragraph, i) => (
                <p key={i} className="text-base">
                  {renderWithBoldGame(paragraph.trim(), modalGame?.name ?? '')}
                </p>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-200">
              <Link
                href={WEBSITE_NAVIGATION.CHAT}
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-linear-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg"
              >
                <span>Chatea con la IA para más recomendaciones</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        ) : null}
      </GameInfoModal>
    </>
  );
}
