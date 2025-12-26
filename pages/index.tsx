import React from "react";
import { useRouter } from "next/router";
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
  const router = useRouter();

  const handleSearch = () => {
    router.push("/chat");
  };

  const handleAudienceSelect = () => {
    router.push("/chat");
  };

  const handleStart = () => {
    router.push("/chat");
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
          <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/60 to-white/70 backdrop-blur-lg" />
        </div>
        {/* Contenedor principal con glassmorphism - compacto y centrado */}
        <div className="relative z-10 w-full max-w-5xl bg-white/40 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-10 border border-white/50">
          {/* Título */}
          <ModernHeroSection className="mb-10" />

          {/* Chat - PROTAGONISTA */}
          <div className="space-y-6 mb-8">
            {/* Search Input - Más prominente */}
            <div className="flex justify-center">
              <SearchInput onSearch={handleSearch} onStart={handleStart} />
            </div>

            {/* Audience Buttons - Justo debajo del chat */}
            <AudienceButtons onSelect={handleAudienceSelect} />
          </div>

          {/* Línea de separación */}
          <div className="border-t border-slate-300/60 my-8"></div>

          {/* Features Section - 3 características */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center group">
              <div className="p-3 rounded-2xl bg-yellow-100/80 backdrop-blur-sm mb-4 group-hover:scale-110 transition-transform">
                <StarIcon className="h-10 w-10 text-yellow-600" />
              </div>
              <p className="text-slate-800 font-semibold text-lg">Bien valorados</p>
              <p className="text-slate-600 text-sm mt-1">Juegos con excelentes reseñas</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="p-3 rounded-2xl bg-blue-100/80 backdrop-blur-sm mb-4 group-hover:scale-110 transition-transform">
                <UserGroupIcon className="h-10 w-10 text-blue-600" />
              </div>
              <p className="text-slate-800 font-semibold text-lg">
                Para todos
              </p>
              <p className="text-slate-600 text-sm mt-1">Funciona para cualquier tipo de jugador</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="p-3 rounded-2xl bg-orange-100/80 backdrop-blur-sm mb-4 group-hover:scale-110 transition-transform">
                <ClockIcon className="h-10 w-10 text-orange-600" />
              </div>
              <p className="text-slate-800 font-semibold text-lg">
                Fáciles de jugar
              </p>
              <p className="text-slate-600 text-sm mt-1">Rápido de aprender y explicar</p>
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
