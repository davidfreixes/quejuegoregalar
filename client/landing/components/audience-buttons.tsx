'use client';

import React from 'react';
import { useRouter } from 'next/router';
import { useQueryParams } from '@client/hooks/useQueryParams';
import {
  UserIcon,
  UserGroupIcon,
  FaceSmileIcon,
} from '@heroicons/react/24/outline';
import { WEBSITE_NAVIGATION } from '@utils/navigation';

export type AudienceType = 'child' | 'teenager' | 'adult' | 'family';

interface AudienceButtonsProps {
  onSelect?: (audience: AudienceType, context: string) => void;
  className?: string;
}

const audienceOptions = [
  {
    id: 'child' as AudienceType,
    label: 'Para un niño/a',
    context: 'nino',
    icon: FaceSmileIcon,
    color: 'yellow',
  },
  {
    id: 'teenager' as AudienceType,
    label: 'Para un adolescente',
    context: 'adolescente',
    icon: UserIcon,
    color: 'orange',
  },
  {
    id: 'adult' as AudienceType,
    label: 'Para un adulto',
    context: 'adulto',
    icon: UserIcon,
    color: 'blue',
  },
  {
    id: 'family' as AudienceType,
    label: 'Para una familia',
    context: 'familia',
    icon: UserGroupIcon,
    color: 'purple',
  },
];

const AudienceButtons: React.FC<AudienceButtonsProps> = ({
  onSelect,
  className = '',
}) => {
  const { navigateWithQuery } = useQueryParams<{ context: string }>();
  const router = useRouter();

  const handleClick = (audience: AudienceType, context: string) => {
    // Asegurarse de que el router esté listo antes de navegar
    // Esto es especialmente importante en producción
    if (!router.isReady) {
      // Si el router no está listo, esperar un momento y reintentar
      setTimeout(() => {
        navigateWithQuery(WEBSITE_NAVIGATION.CHAT, { context });
      }, 100);
      return;
    }

    // Usar navigateWithQuery que construye la URL manualmente para producción
    navigateWithQuery(WEBSITE_NAVIGATION.CHAT, { context });

    if (onSelect) {
      onSelect(audience, context);
    }
  };

  return (
    <div className={`${className}`}>
      <p className="text-center text-xs font-medium text-slate-600 mb-3">
        ¿Para quién va dirigido el juego?
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {audienceOptions.map((option) => {
          const Icon = option.icon;

          return (
            <button
              key={option.id}
              onClick={() => handleClick(option.id, option.context)}
              className="w-full md:w-auto group flex justify-center items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-slate-200 bg-white text-slate-700 hover:border-orange-500 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-50/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5"
            >
              <Icon className="h-4 w-4 text-orange-500 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-sm">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AudienceButtons;
