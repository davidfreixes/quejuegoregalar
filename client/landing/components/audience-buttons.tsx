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
import Link from 'next/link';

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
  className = '',
}) => {
  return (
    <div className={`${className}`}>
      <p className="text-center text-xs sm:text-sm font-medium text-slate-600 mb-2 sm:mb-3 px-2">
        ¿Para quién va dirigido el juego?
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {audienceOptions.map((option) => {
          const Icon = option.icon;

          return (
            <Link
              key={option.id}
              href={`${WEBSITE_NAVIGATION.CHAT}?context=${option.context}`}
            >
              <button className="w-full sm:w-auto group flex justify-center items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg border-2 border-slate-200 bg-white text-slate-700 hover:border-orange-500 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-50/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5">
                <Icon className="h-4 w-4 text-orange-500 group-hover:scale-110 transition-transform" />
                <span className="font-medium text-xs sm:text-sm">{option.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AudienceButtons;
