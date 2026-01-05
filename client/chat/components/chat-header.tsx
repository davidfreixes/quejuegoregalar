'use client';

import React from 'react';
import {
  ArrowLeftIcon,
  PlusIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import Link from 'next/link';

interface ChatHeaderProps {
  onNewChat?: () => void;
  onGoBack?: () => void;
  onToggleFavorites?: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  onNewChat,
  onGoBack,
  onToggleFavorites,
}) => {
  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    }
    // Si no hay callback, el Link se encargará de la navegación
  };

  const handleGoBack = () => {
    if (onGoBack) {
      onGoBack();
    }
    // Si no hay callback, el Link se encargará de la navegación
  };

  return (
    <header className="fixed w-full bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Botón Volver */}
          {onGoBack ? (
            <button
              onClick={handleGoBack}
              className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-all duration-200 hover:bg-slate-100"
            >
              <ArrowLeftIcon className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-1" />
              <span className="hidden sm:inline">Volver</span>
            </button>
          ) : (
            <Link href={WEBSITE_NAVIGATION.HOME}>
              <button className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-all duration-200 hover:bg-slate-100">
                <ArrowLeftIcon className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-1" />
                <span className="hidden sm:inline">Volver</span>
              </button>
            </Link>
          )}

          {/* Botones de acción */}
          <div className="flex items-center gap-3">
            {/* Botón Favoritos */}
            {onToggleFavorites && (
              <button
                onClick={onToggleFavorites}
                className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-all duration-200 hover:bg-slate-100 border border-slate-200"
                aria-label="Ver favoritos"
              >
                <HeartIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Favoritos</span>
              </button>
            )}

            {/* Botón Nueva Búsqueda */}
            {onNewChat ? (
              <button
                onClick={handleNewChat}
                className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:from-orange-600 hover:to-orange-700"
              >
                <PlusIcon className="h-5 w-5" />
                <span>Nueva Búsqueda</span>
              </button>
            ) : (
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <button className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:from-orange-600 hover:to-orange-700">
                  <PlusIcon className="h-5 w-5" />
                  <span>Nueva Búsqueda</span>
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default ChatHeader;
