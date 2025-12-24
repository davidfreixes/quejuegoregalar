import React from 'react';
import { StarIcon } from '@heroicons/react/24/solid';

interface TestimonialsSectionProps {
  className?: string;
}

const testimonials = [
  {
    name: 'María González',
    role: 'Madre de familia',
    content:
      'No sabía nada de juegos de mesa y encontré el regalo perfecto para mi hijo en menos de un minuto. ¡Funciona de verdad!',
    rating: 5,
  },
  {
    name: 'Carlos Martínez',
    role: 'Amante de los juegos',
    content:
      'Como experto en juegos, pensé que no me sorprendería, pero las recomendaciones fueron excelentes. Muy bien valorados.',
    rating: 5,
  },
  {
    name: 'Ana Rodríguez',
    role: 'Buscando regalo',
    content:
      'Perfecto para encontrar regalos sin complicaciones. Los links a Amazon hacen todo súper fácil.',
    rating: 5,
  },
];

const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  className = '',
}) => {
  return (
    <section className={`py-16 md:py-24 bg-white/80 backdrop-blur-sm ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Lo que dicen nuestros usuarios
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Miles de personas ya han encontrado el juego perfecto con nuestra
            ayuda
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-2xl border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="w-5 h-5 text-yellow-500 fill-current"
                  />
                ))}
              </div>

              {/* Content */}
              <p className="text-slate-700 mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>

              {/* Author */}
              <div>
                <p className="font-semibold text-slate-900">
                  {testimonial.name}
                </p>
                <p className="text-sm text-slate-600">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;

