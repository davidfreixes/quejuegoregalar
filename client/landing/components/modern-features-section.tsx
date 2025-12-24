import React from 'react';
import {
  StarIcon,
  UserGroupIcon,
  ClockIcon,
  SparklesIcon,
  GiftIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  bgColor: string;
  iconColor: string;
}

const ModernFeaturesSection: React.FC = () => {
  const features: Feature[] = [
    {
      icon: <StarIcon />,
      title: 'Bien Valorados',
      description:
        'Solo recomendamos juegos con ratings altos en BoardGameGeek. Garantizamos calidad y satisfacción.',
      bgColor: 'bg-yellow-50',
      iconColor: 'bg-gradient-to-r from-yellow-400 to-orange-500',
    },
    {
      icon: <UserGroupIcon />,
      title: 'Funciona para Casi Todo el Mundo',
      description:
        'Nuestro algoritmo encuentra juegos que funcionan para diferentes edades, grupos y niveles de experiencia.',
      bgColor: 'bg-blue-50',
      iconColor: 'bg-gradient-to-r from-blue-500 to-blue-600',
    },
    {
      icon: <ClockIcon />,
      title: 'Fáciles de Explicar y Jugar',
      description:
        'Priorizamos juegos con reglas claras y tiempo de juego razonable. Perfectos para empezar a jugar rápido.',
      bgColor: 'bg-emerald-50',
      iconColor: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    },
    {
      icon: <SparklesIcon />,
      title: 'Recomendaciones por IA',
      description:
        'Usamos inteligencia artificial avanzada para analizar tus preferencias y encontrar el juego perfecto.',
      bgColor: 'bg-purple-50',
      iconColor: 'bg-gradient-to-r from-purple-500 to-purple-600',
    },
    {
      icon: <GiftIcon />,
      title: 'Perfecto para Regalar',
      description:
        'Cada recomendación incluye información detallada y links directos para comprar en Amazon.',
      bgColor: 'bg-orange-50',
      iconColor: 'bg-gradient-to-r from-orange-500 to-orange-600',
    },
    {
      icon: <ChartBarIcon />,
      title: 'Datos Actualizados',
      description:
        'Base de datos sincronizada con BoardGameGeek. Ratings, precios y disponibilidad siempre actualizados.',
      bgColor: 'bg-cyan-50',
      iconColor: 'bg-gradient-to-r from-cyan-500 to-blue-500',
    },
  ];

  return (
    <section className="py-10 md:py-28 bg-gradient-to-br from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 mb-4 md:mb-6 leading-tight tracking-tight px-4">
            ¿Por qué elegir{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
              QueJuegoRegalar?
            </span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 max-w-4xl mx-auto leading-relaxed px-4">
            Encuentra el juego de mesa perfecto en menos de un minuto. Sin
            complicaciones, sin conocimientos previos, solo resultados seguros.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative p-6 bg-white rounded-2xl border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-2xl opacity-50" />

              <div className="flex gap-4 items-start mb-3 relative z-10">
                <div
                  className={`w-10 h-10 ${feature.iconColor} text-white font-semibold rounded-xl transition-all duration-200 shadow-lg transform flex items-center justify-center flex-shrink-0 group-hover:scale-110`}
                >
                  <div className="w-6 h-6">{feature.icon}</div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-sm">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ModernFeaturesSection;

