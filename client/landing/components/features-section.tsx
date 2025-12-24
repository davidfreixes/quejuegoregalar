import React from 'react';
import {
  StarIcon,
  UserGroupIcon,
  ClockIcon,
} from '@heroicons/react/24/solid';

interface FeaturesSectionProps {
  className?: string;
}

const features = [
  {
    icon: StarIcon,
    text: 'Bien valorados',
    iconColor: 'text-yellow-500',
  },
  {
    icon: UserGroupIcon,
    text: 'Funciona para casi todo el mundo',
    iconColor: 'text-blue-500',
  },
  {
    icon: ClockIcon,
    text: 'Fáciles de explicar y jugar',
    iconColor: 'text-blue-500',
  },
];

const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  className = '',
}) => {
  return (
    <div className={`border-t border-slate-200 pt-8 mt-8 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="flex flex-col items-center text-center"
            >
              <Icon className={`h-12 w-12 ${feature.iconColor} mb-3`} />
              <p className="text-slate-700 font-medium">{feature.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FeaturesSection;
