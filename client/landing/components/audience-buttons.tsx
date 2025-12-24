'use client';

import React from 'react';
import {
  UserGroupIcon,
  GiftIcon,
  FaceSmileIcon,
  UserIcon,
} from '@heroicons/react/24/outline';

export type AudienceType = 'family' | 'friend' | 'child' | 'partner';

interface AudienceButtonsProps {
  onSelect?: (audience: AudienceType) => void;
  className?: string;
}

const audienceOptions = [
  {
    id: 'family' as AudienceType,
    label: 'Para una familia',
    icon: UserGroupIcon,
  },
  {
    id: 'friend' as AudienceType,
    label: 'Para un amigo',
    icon: GiftIcon,
  },
  {
    id: 'child' as AudienceType,
    label: 'Para un niño',
    icon: FaceSmileIcon,
  },
  {
    id: 'partner' as AudienceType,
    label: 'Para mi pareja',
    icon: UserIcon,
  },
];

const AudienceButtons: React.FC<AudienceButtonsProps> = ({
  onSelect,
  className = '',
}) => {
  const [selected, setSelected] = React.useState<AudienceType | null>(null);

  const handleClick = (audience: AudienceType) => {
    setSelected(audience);
    if (onSelect) {
      onSelect(audience);
    }
  };

  return (
    <div className={`flex flex-wrap gap-3 justify-center ${className}`}>
      {audienceOptions.map((option) => {
        const Icon = option.icon;
        const isSelected = selected === option.id;

        return (
          <button
            key={option.id}
            onClick={() => handleClick(option.id)}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-xl border-2 transition-all duration-200 cursor-pointer
              ${
                isSelected
                  ? 'border-orange-500 bg-orange-50 text-orange-600 shadow-md'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:bg-orange-50'
              }
            `}
          >
            <Icon className="h-5 w-5" />
            <span className="font-medium">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default AudienceButtons;
