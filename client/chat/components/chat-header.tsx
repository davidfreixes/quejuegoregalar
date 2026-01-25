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
import { Button } from '@tailwind/components/ui/button';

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
            <Button variant="ghost" onClick={handleGoBack} className="group">
              <ArrowLeftIcon className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-1" />
              <span className="hidden sm:inline">Volver</span>
            </Button>
          ) : (
            <Link href={WEBSITE_NAVIGATION.HOME}>
              <Button variant="ghost" className="group">
                <ArrowLeftIcon className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-1" />
                <span className="hidden sm:inline">Volver</span>
              </Button>
            </Link>
          )}

          {/* Botones de acción */}
          <div className="flex items-center gap-3">
            {/* Botón Favoritos */}
            {onToggleFavorites && (
              <Button
                variant="outline"
                onClick={onToggleFavorites}
                aria-label="Ver favoritos"
              >
                <HeartIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Favoritos</span>
              </Button>
            )}

            {/* Botón Nueva Búsqueda */}
            {onNewChat ? (
              <Button variant="orange" onClick={handleNewChat}>
                <PlusIcon className="h-5 w-5" />
                <span>Nueva Búsqueda</span>
              </Button>
            ) : (
              <Link href={WEBSITE_NAVIGATION.CHAT}>
                <Button variant="orange">
                  <PlusIcon className="h-5 w-5" />
                  <span>Nueva Búsqueda</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default ChatHeader;
