'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import ModernHeader from '@client/landing/components/modern-header';
import { StarIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';

interface GameResult {
  name: string;
  bggRating?: number;
  amazonLink?: string;
}

export default function ResultsPage() {
  const router = useRouter();
  const [games, setGames] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Obtener datos del sessionStorage
    const savedGames = sessionStorage.getItem('recommendedGames');
    const savedAnswers = sessionStorage.getItem('chatAnswers');

    if (savedGames) {
      try {
        setGames(JSON.parse(savedGames));
      } catch (error) {
        console.error('Error parsing games:', error);
      }
    }

    if (savedAnswers) {
      try {
        setAnswers(JSON.parse(savedAnswers));
      } catch (error) {
        console.error('Error parsing answers:', error);
      }
    }

    setIsLoading(false);

    // Si no hay datos, redirigir al inicio
    if (!savedGames) {
      router.push('/');
    }
  }, [router]);

  const handleStartOver = () => {
    sessionStorage.removeItem('recommendedGames');
    sessionStorage.removeItem('chatAnswers');
    router.push('/chat');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-slate-900">Cargando resultados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <ModernHeader onStart={() => router.push('/')} />

      <div className="max-w-5xl mx-auto px-4 py-12 pt-24">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Tus recomendaciones de juegos
          </h1>
          <p className="text-lg text-slate-600">
            Basadas en tus respuestas, estos son los juegos perfectos para ti
          </p>
        </div>

        {/* Games List */}
        <div className="space-y-4 mb-8">
          {games.map((gameName, index) => (
            <div
              key={index}
              className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-200 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl font-bold text-orange-500">
                      #{index + 1}
                    </span>
                    <h3 className="text-xl font-semibold text-slate-900">
                      {gameName}
                    </h3>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <StarIcon className="w-4 h-4 text-yellow-500" />
                      <span>Bien valorado en BGG</span>
                    </div>
                  </div>
                </div>
                <div className="ml-4">
                  <a
                    href={`https://www.amazon.es/s?k=${encodeURIComponent(gameName + ' juego de mesa')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    <ShoppingCartIcon className="w-5 h-5" />
                    Ver en Amazon
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="text-center">
          <button
            onClick={handleStartOver}
            className="px-8 py-3 bg-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-300 transition-all duration-200"
          >
            Empezar de nuevo
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <p className="text-sm text-slate-700 text-center">
            <strong>Nota:</strong> Los juegos están ordenados por recomendación de nuestra IA.
            Los links de Amazon son de afiliados y nos ayudan a mantener el servicio gratuito.
          </p>
        </div>
      </div>
    </div>
  );
}

