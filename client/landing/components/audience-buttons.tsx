'use client';

import React from 'react';
import { useQueryParams } from '@client/hooks/useQueryParams';
import {
  UserIcon,
  UserGroupIcon,
  GiftIcon,
  FaceSmileIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import { WEBSITE_NAVIGATION } from '@utils/navigation';

export type AudienceType = 'me' | 'family' | 'friend' | 'child' | 'partner';

interface AudienceButtonsProps {
  onSelect?: (audience: AudienceType, context: string) => void;
  className?: string;
}

const audienceOptions = [
  {
    id: 'me' as AudienceType,
    label: 'Para mí',
    context: 'mi',
    icon: UserIcon,
    color: 'orange',
  },
  {
    id: 'family' as AudienceType,
    label: 'Para una familia',
    context: 'familia',
    icon: UserGroupIcon,
    color: 'blue',
  },
  {
    id: 'friend' as AudienceType,
    label: 'Para un amigo',
    context: 'amigo',
    icon: GiftIcon,
    color: 'purple',
  },
  {
    id: 'child' as AudienceType,
    label: 'Para un niño/a',
    context: 'niño',
    icon: FaceSmileIcon,
    color: 'yellow',
  },
  {
    id: 'partner' as AudienceType,
    label: 'Para mi pareja',
    context: 'pareja',
    icon: HeartIcon,
    color: 'pink',
  },
];

const AudienceButtons: React.FC<AudienceButtonsProps> = ({
  onSelect,
  className = '',
}) => {
  const { navigateWithQuery } = useQueryParams<{ context: string }>();

  const handleClick = (audience: AudienceType, context: string) => {
    // Usar navigateWithQuery para navegar a /chat con el parámetro context
    // Esto asegura que el query param se incluya correctamente en la URL
    navigateWithQuery(WEBSITE_NAVIGATION.CHAT, { context });

    if (onSelect) {
      onSelect(audience, context);
    }
  };

  return (
    <div className={`${className}`}>
      <p className="text-center text-xs font-medium text-slate-600 mb-3">
        O elige una opción rápida:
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
