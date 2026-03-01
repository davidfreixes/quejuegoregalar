'use client';

import React, { useEffect, useState } from 'react';
import { Trophy, Star, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { Button } from '@tailwind/components/ui/button';

interface TopBoardGame {
  id: number;
  name: string;
  rank: number | null;
  bayesaverage: number | null;
  yearpublished: number | null;
  categoryRank?: number | null;
}

export interface TopsData {
  general?: TopBoardGame[];
  family?: TopBoardGame[];
  strategy?: TopBoardGame[];
  party?: TopBoardGame[];
  thematic?: TopBoardGame[];
  abstracts?: TopBoardGame[];
  children?: TopBoardGame[];
  cgs?: TopBoardGame[];
  wargames?: TopBoardGame[];
}

interface BGGTopsSectionProps {
  className?: string;
  /** When provided, initial data is used and no client fetch is performed */
  initialTops?: TopsData | null;
}

const categoryConfig = [
  {
    key: 'general' as keyof TopsData,
    title: 'Top General',
    description: 'Los mejores juegos de mesa según BoardGameGeek',
    icon: Trophy,
    color: 'yellow',
  },
  {
    key: 'family' as keyof TopsData,
    title: 'Top Familia',
    description: 'Mejores juegos para jugar en familia',
    icon: Trophy,
    color: 'blue',
  },
  {
    key: 'strategy' as keyof TopsData,
    title: 'Top Estrategia',
    description: 'Los mejores juegos de estrategia',
    icon: Trophy,
    color: 'purple',
  },
  {
    key: 'party' as keyof TopsData,
    title: 'Top Party',
    description: 'Mejores juegos para fiestas y grupos',
    icon: Trophy,
    color: 'orange',
  },
  {
    key: 'thematic' as keyof TopsData,
    title: 'Top Temático',
    description: 'Mejores juegos temáticos',
    icon: Trophy,
    color: 'red',
  },
  {
    key: 'abstracts' as keyof TopsData,
    title: 'Top Abstractos',
    description: 'Mejores juegos abstractos',
    icon: Trophy,
    color: 'indigo',
  },
  {
    key: 'children' as keyof TopsData,
    title: 'Top Niños',
    description: 'Mejores juegos para niños',
    icon: Trophy,
    color: 'pink',
  },
  {
    key: 'cgs' as keyof TopsData,
    title: 'Top CGS',
    description: 'Mejores juegos de cartas',
    icon: Trophy,
    color: 'green',
  },
  {
    key: 'wargames' as keyof TopsData,
    title: 'Top Wargames',
    description: 'Mejores juegos de guerra',
    icon: Trophy,
    color: 'slate',
  },
];

function buildTopsFromApiResponse(data: { success?: boolean; general?: TopBoardGame[]; family?: TopBoardGame[]; strategy?: TopBoardGame[]; party?: TopBoardGame[]; thematic?: TopBoardGame[]; abstracts?: TopBoardGame[]; children?: TopBoardGame[]; cgs?: TopBoardGame[]; wargames?: TopBoardGame[] }): TopsData {
  const filteredTops: TopsData = {};
  if (data.general && data.general.length > 0) filteredTops.general = data.general;
  if (data.family && data.family.length > 0) filteredTops.family = data.family;
  if (data.strategy && data.strategy.length > 0) filteredTops.strategy = data.strategy;
  if (data.party && data.party.length > 0) filteredTops.party = data.party;
  if (data.thematic && data.thematic.length > 0) filteredTops.thematic = data.thematic;
  if (data.abstracts && data.abstracts.length > 0) filteredTops.abstracts = data.abstracts;
  if (data.children && data.children.length > 0) filteredTops.children = data.children;
  if (data.cgs && data.cgs.length > 0) filteredTops.cgs = data.cgs;
  if (data.wargames && data.wargames.length > 0) filteredTops.wargames = data.wargames;
  return filteredTops;
}

const BGGTopsSection: React.FC<BGGTopsSectionProps> = ({ className = '', initialTops }) => {
  const [tops, setTops] = useState<TopsData>(() => (initialTops && Object.keys(initialTops).length > 0 ? initialTops : {}));
  const [isLoading, setIsLoading] = useState(() => !(initialTops && Object.keys(initialTops).length > 0));
  const [activeCategory, setActiveCategory] = useState<keyof TopsData>(() => {
    if (initialTops?.general?.length) return 'general';
    if (initialTops && Object.keys(initialTops).length > 0) return Object.keys(initialTops)[0] as keyof TopsData;
    return 'general';
  });

  useEffect(() => {
    if (initialTops && Object.keys(initialTops).length > 0) return;
    const fetchTops = async () => {
      try {
        const response = await fetch('/api/board-games/tops?limit=10');
        const data = await response.json();
        if (data.success) {
          const filteredTops = buildTopsFromApiResponse(data);
          setTops(filteredTops);
          if (!filteredTops.general && Object.keys(filteredTops).length > 0) {
            setActiveCategory(Object.keys(filteredTops)[0] as keyof TopsData);
          }
        }
      } catch (error) {
        console.error('Error fetching tops:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTops();
  }, [initialTops]);

  const activeTops = tops[activeCategory] || [];
  const activeConfig = categoryConfig.find((cat) => cat.key === activeCategory);

  const colorClasses: Record<string, string> = {
    yellow: 'bg-yellow-100 text-yellow-600',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    red: 'bg-red-100 text-red-600',
    indigo: 'bg-indigo-100 text-indigo-600',
    pink: 'bg-pink-100 text-pink-600',
    green: 'bg-green-100 text-green-600',
    slate: 'bg-slate-100 text-slate-600',
  };

  if (isLoading) {
    return (
      <section
        id="tops-bgg"
        className={`py-16 md:py-24 ${className}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-slate-600">Cargando tops de BoardGameGeek...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="tops-bgg"
      className={`py-16 md:py-24 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Los mejores juegos de mesa según BoardGameGeek
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Descubre los <strong>mejores juegos de mesa</strong> por categoría:
            familia, estrategia, party, 2 jugadores. Ideales para regalar. Datos
            de la comunidad más grande de jugadores del mundo.
          </p>
        </div>

        {/* Categorías */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {categoryConfig
            .filter((category) => tops[category.key] && tops[category.key]!.length > 0)
            .map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.key;
              return (
                <button
                  key={category.key}
                  onClick={() => setActiveCategory(category.key)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? `${colorClasses[category.color]} shadow-lg scale-105`
                      : 'bg-white text-slate-600 hover:bg-slate-100 shadow-md'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {category.title}
                </button>
              );
            })}
        </div>

        {/* Lista de juegos */}
        {activeTops.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {activeTops.slice(0, 9).map((game, index) => (
              <div
                key={game.id}
                className="bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg ${
                        index < 3
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 text-sm leading-tight">
                        {game.name}
                      </h3>
                      {game.yearpublished && (
                        <p className="text-xs text-slate-500 mt-1">
                          {game.yearpublished}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  {game.categoryRank && (
                    <div className="flex items-center gap-1 text-slate-600">
                      <Trophy className="w-4 h-4" />
                      <span>#{game.categoryRank}</span>
                    </div>
                  )}
                  {game.bayesaverage && (
                    <div className="flex items-center gap-1 text-slate-600">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="font-semibold">
                        {game.bayesaverage.toFixed(1)}/10
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600">
              No hay datos disponibles para esta categoría
            </p>
          </div>
        )}

        {/* CTA y enlaces a tops */}
        <div className="text-center mb-6">
          <Link href={WEBSITE_NAVIGATION.CHAT}>
            <Button variant="orange" size="lg" className="flex items-center gap-2 mx-auto">
              <span>Encuentra tu juego perfecto</span>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
        <p className="text-center text-sm text-slate-600 mb-6">
          <Link href="/top-10-juegos-mesa-2026" className="text-orange-600 hover:text-orange-500 font-medium mr-2">
            Top 10 juegos 2026
          </Link>
          · Tops por categoría:{' '}
          <Link href="/tops/familia" className="text-orange-600 hover:text-orange-500 font-medium">Familia</Link>
          ,{' '}
          <Link href="/tops/estrategia" className="text-orange-600 hover:text-orange-500 font-medium">Estrategia</Link>
          ,{' '}
          <Link href="/tops/party" className="text-orange-600 hover:text-orange-500 font-medium">Party</Link>
          ,{' '}
          <Link href="/tops/2-jugadores" className="text-orange-600 hover:text-orange-500 font-medium">2 jugadores</Link>
        </p>

        {/* Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <p className="text-sm text-slate-700">
            <strong>Nota:</strong> Estos rankings se actualizan automáticamente
            desde BoardGameGeek, la base de datos más grande de juegos de mesa
            del mundo. Los datos reflejan las valoraciones de millones de
            jugadores.
          </p>
        </div>
      </div>
    </section>
  );
};

export default BGGTopsSection;
