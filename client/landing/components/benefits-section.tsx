import React from "react";
import {
  Star,
  Clock,
  ShieldCheck,
  BarChart3,
  Sparkles,
  Users,
  StarIcon,
  SparklesIcon,
} from "lucide-react";

interface BenefitsSectionProps {
  className?: string;
}

type BenefitColor = "yellow" | "blue" | "green" | "purple" | "orange";

const benefits: Array<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: BenefitColor;
}> = [
  {
    icon: StarIcon,
    title: "Ratings de BoardGameGeek",
    description:
      "Solo recomendamos juegos con ratings altos verificados por la comunidad más grande de jugadores de mesa.",
    color: "yellow",
  },
  {
    icon: Clock,
    title: "Resultados en 60 segundos",
    description:
      "No necesitas investigar durante horas. Nuestra IA encuentra el juego perfecto en menos de un minuto.",
    color: "blue",
  },
  {
    icon: ShieldCheck,
    title: "Recomendaciones seguras",
    description:
      "Cada juego está verificado y probado por miles de jugadores. Garantizamos calidad y satisfacción.",
    color: "green",
  },
  {
    icon: BarChart3,
    title: "Datos actualizados",
    description:
      "Base de datos sincronizada con BoardGameGeek. Ratings, precios y disponibilidad siempre actualizados.",
    color: "purple",
  },
  {
    icon: SparklesIcon,
    title: "IA personalizada",
    description:
      "Nuestro algoritmo aprende de tus preferencias y encuentra juegos que realmente funcionan para ti.",
    color: "orange",
  },
  {
    icon: Users,
    title: "Para todos los públicos",
    description:
      "Juegos de mesa para niños, adultos, parejas o familias. Cualquier edad, grupo o nivel: desde principiantes hasta expertos.",
    color: "blue",
  },
];

const BenefitsSection: React.FC<BenefitsSectionProps> = ({
  className = "",
}) => {
  return (
    <section
      className={`py-16 md:py-24 bg-white/70 backdrop-blur-sm ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Por qué usar QueJuegoRegalar para elegir juegos de mesa
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Combinamos IA con BoardGameGeek para que puedas{' '}
            <strong>elegir un juego de mesa</strong> para regalar con confianza y{' '}
            <strong>comprar juegos de mesa</strong> en Amazon al mejor precio.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            const colorClasses: Record<BenefitColor, string> = {
              yellow: "bg-yellow-100 text-yellow-600",
              blue: "bg-blue-100 text-blue-600",
              green: "bg-green-100 text-green-600",
              purple: "bg-purple-100 text-purple-600",
              orange: "bg-orange-100 text-orange-600",
            };

            return (
              <div
                key={index}
                className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 ${
                      colorClasses[benefit.color]
                    } rounded-xl flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {benefit.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
