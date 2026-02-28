'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import GameInfoModal from '@client/board-games/components/game-info-modal';
import { getSiteDomain } from '@lib/seo';
import { getOGPreset } from '@lib/og-presets';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';
import { ArrowRight, Star, TrophyIcon, Info } from 'lucide-react';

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
  const [modalGame, setModalGame] = useState<TopGame | null>(null);
  const [gameInfo, setGameInfo] = useState<string | null>(null);
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);

  const [infoCache, setInfoCache] = useState<Record<number, string>>({});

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

  const handleSaberMas = async (game: TopGame) => {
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
          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 py-12 md:py-16">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
              Top 10 mejores juegos de mesa 2026 según BoardGameGeek
            </h1>
            <p className="text-lg text-slate-600 mb-4">
              <strong>BoardGameGeek</strong> es la referencia mundial para{' '}
              <strong>juegos de mesa</strong>. Millones de jugadores valoran y
              comentan miles de títulos. Aquí tienes el <strong>top 10 juegos de
              mesa</strong> y los <strong>mejores juegos de mesa</strong> según su
              ranking general, útiles como <strong>ideas de regalos</strong> o
              para comparar con nuestras recomendaciones personalizadas.
            </p>
            <p className="text-slate-600 mb-8">
              También puedes ver tops por categoría:{' '}
              <Link href="/tops/familia" className="text-orange-600 hover:text-orange-500 font-medium">familia</Link>
              ,{' '}
              <Link href="/tops/estrategia" className="text-orange-600 hover:text-orange-500 font-medium">estrategia</Link>
              ,{' '}
              <Link href="/tops/party" className="text-orange-600 hover:text-orange-500 font-medium">party</Link>
              ,{' '}
              <Link href="/tops/2-jugadores" className="text-orange-600 hover:text-orange-500 font-medium">2 jugadores</Link>
              . Para una lista personalizada en menos de 1 minuto, usa el{' '}
              <Link href={WEBSITE_NAVIGATION.CHAT} className="text-orange-600 hover:text-orange-500 font-medium">recomendador con IA</Link>.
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
                          <Star className="w-4 h-4 text-yellow-500" />
                          {game.bayesaverage.toFixed(1)}/10
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSaberMas(game)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Info className="w-4 h-4" />
                        Saber más
                      </button>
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
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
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
                className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg"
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
