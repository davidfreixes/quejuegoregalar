import React from "react";
import {
  ChatBubbleLeftRightIcon,
  SparklesIcon,
  GiftIcon,
  ShoppingCartIcon,
} from "@heroicons/react/24/outline";

interface HowItWorksSectionProps {
  className?: string;
}

const steps = [
  {
    number: "1",
    icon: ChatBubbleLeftRightIcon,
    title: "Responde 5 preguntas",
    description:
      "Cuéntanos sobre la persona, edad, número de jugadores y preferencias. El proceso es rápido y sencillo.",
    color: "blue",
  },
  {
    number: "2",
    icon: SparklesIcon,
    title: "IA analiza y recomienda",
    description:
      "Nuestra inteligencia artificial analiza miles de juegos de BoardGameGeek y encuentra los perfectos para ti.",
    color: "orange",
  },
  {
    number: "3",
    icon: GiftIcon,
    title: "Recibe recomendaciones",
    description:
      "Obtén una lista personalizada de juegos ordenados por rating, con toda la información que necesitas.",
    color: "purple",
  },
  {
    number: "4",
    icon: ShoppingCartIcon,
    title: "Compra directamente",
    description:
      "Cada recomendación incluye links directos a Amazon para comprar el juego perfecto al mejor precio.",
    color: "green",
  },
];

const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  className = "",
}) => {
  return (
    <section
      className={`py-16 md:py-24 bg-white/80 backdrop-blur-sm ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            ¿Cómo funciona?
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            En menos de 60 segundos encontrarás el juego de mesa perfecto para
            regalar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const colorClasses: Record<string, string> = {
              blue: "bg-blue-100 text-blue-600",
              orange: "bg-orange-100 text-orange-600",
              purple: "bg-purple-100 text-purple-600",
              green: "bg-green-100 text-green-600",
            };

            return (
              <div
                key={index}
                className="relative flex flex-col items-center text-center p-8 md:p-10 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                {/* Number Badge */}
                <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-2xl">
                  {step.number}
                </div>

                {/* Icon */}
                <div
                  className={`w-20 h-20 md:w-24 md:h-24 ${
                    colorClasses[step.color]
                  } rounded-xl flex items-center justify-center mb-6 mt-3`}
                >
                  <Icon className="w-10 h-10 md:w-12 md:h-12" />
                </div>

                {/* Content */}
                <h3 className="text-2xl md:text-2xl font-semibold text-slate-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-base md:text-lg text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
