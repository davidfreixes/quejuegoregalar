import React from "react";
import ModernHeader from "@client/landing/components/modern-header";
import ModernHeroSection from "@client/landing/components/modern-hero-section";
import SearchInput from "@client/landing/components/search-input";
import AudienceButtons from "@client/landing/components/audience-buttons";
import HowItWorksSection from "@client/landing/components/how-it-works-section";
import BenefitsSection from "@client/landing/components/benefits-section";
import TestimonialsSection from "@client/landing/components/testimonials-section";
import FinalCTASection from "@client/landing/components/final-cta-section";
import Footer from "@client/landing/components/footer";
import { StarIcon, UserGroupIcon, ClockIcon } from "@heroicons/react/24/solid";

export default function Home() {
  const handleSearch = (query: string) => {
    // TODO: Implementar navegación al flujo de chat
    console.log("Search:", query);
  };

  const handleAudienceSelect = (audience: string) => {
    // TODO: Implementar navegación al flujo de chat con audiencia seleccionada
    console.log("Audience selected:", audience);
  };

  const handleStart = () => {
    // TODO: Implementar navegación al flujo de chat
    console.log("Start clicked");
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <ModernHeader onStart={handleStart} />

      {/* Hero Section - Título y Chat con imagen de fondo */}
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 pt-24">
        {/* Background con blur - solo en hero */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/img/hero.jpg')",
          }}
        >
          <div className="absolute inset-0 bg-white/60 backdrop-blur-md" />
        </div>
        {/* Contenedor principal con glassmorphism - compacto y centrado */}
        <div className="relative z-10 w-full max-w-4xl bg-white/30 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-10 border border-white/30">
          {/* Título */}
          <ModernHeroSection className="mb-8" />

          {/* Chat - PROTAGONISTA */}
          <div className="space-y-6 mb-8">
            {/* Search Input - Más prominente */}
            <div className="flex justify-center">
              <SearchInput onSearch={handleSearch} onStart={handleStart} />
            </div>

            {/* Audience Buttons - Justo debajo del chat */}
            <div>
              <AudienceButtons onSelect={handleAudienceSelect} />
            </div>
          </div>

          {/* Línea de separación */}
          <div className="border-t border-slate-200/80 my-8"></div>

          {/* Features Section - 3 características */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center text-center">
              <StarIcon className="h-12 w-12 text-yellow-500 mb-3" />
              <p className="text-slate-700 font-medium">Bien valorados</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <UserGroupIcon className="h-12 w-12 text-blue-500 mb-3" />
              <p className="text-slate-700 font-medium">
                Funciona para casi todo el mundo
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <ClockIcon className="h-12 w-12 text-blue-500 mb-3" />
              <p className="text-slate-700 font-medium">
                Fáciles de explicar y jugar
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Secciones adicionales - Scroll hacia abajo */}
      <div className="relative">
        {/* Cómo funciona */}
        <HowItWorksSection />

        {/* Beneficios */}
        <BenefitsSection />

        {/* Testimonios */}
        <TestimonialsSection />

        {/* CTA Final */}
        <FinalCTASection onStart={handleStart} />

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
