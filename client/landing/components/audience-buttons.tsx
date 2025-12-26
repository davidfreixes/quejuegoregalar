'use client';

import React from 'react';
import { useRouter } from 'next/router';
import {
  UserGroupIcon,
  GiftIcon,
  FaceSmileIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';

export type AudienceType = 'family' | 'friend' | 'child' | 'partner';

interface AudienceButtonsProps {
  onSelect?: (audience: AudienceType, context: string) => void;
  className?: string;
}

const audienceOptions = [
  {
    id: 'family' as AudienceType,
    label: 'Para una familia',
    context: 'Necesito un juego para una familia',
    icon: UserGroupIcon,
    color: 'blue',
  },
  {
    id: 'friend' as AudienceType,
    label: 'Para un amigo',
    context: 'Quiero un regalo para un amigo',
    icon: GiftIcon,
    color: 'purple',
  },
  {
    id: 'child' as AudienceType,
    label: 'Para un niño/a',
    context: 'Busco un juego para un niño',
    icon: FaceSmileIcon,
    color: 'yellow',
  },
  {
    id: 'partner' as AudienceType,
    label: 'Para mi pareja',
    context: 'Quiero un juego para mi pareja',
    icon: HeartIcon,
    color: 'pink',
  },
];

const AudienceButtons: React.FC<AudienceButtonsProps> = ({
  onSelect,
  className = '',
}) => {
  const router = useRouter();

  const handleClick = (audience: AudienceType, context: string) => {
    // Pasar el contexto como query param para que el chat pueda usarlo
    router.push({
      pathname: '/chat',
      query: { context },
    });
    
    if (onSelect) {
      onSelect(audience, context);
    }
  };

  return (
    <div className={`${className}`}>
      <p className="text-center text-sm font-medium text-slate-600 mb-4">
        O elige una opción rápida:
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        {audienceOptions.map((option) => {
          const Icon = option.icon;

          return (
            <button
              key={option.id}
              onClick={() => handleClick(option.id, option.context)}
              className="group flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 hover:border-orange-500 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-50/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5"
            >
              <Icon className="h-5 w-5 text-orange-500 group-hover:scale-110 transition-transform" />
              <span className="font-medium">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AudienceButtons;
