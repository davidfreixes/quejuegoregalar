'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import { getSiteDomain } from '@lib/seo';
import { LEGAL_ROUTES } from '@lib/legal-routes';
import { Send } from 'lucide-react';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    // Campo trampa para bots: se envía siempre y el servidor descarta la
    // petición si llega con contenido.
    website: '',
  });
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación
    if (!formData.name.trim()) {
      setSubmitStatus({
        type: 'error',
        message: 'Por favor, ingresa tu nombre',
      });
      return;
    }

    if (!formData.email.trim() || !validateEmail(formData.email)) {
      setSubmitStatus({
        type: 'error',
        message: 'Por favor, ingresa un email válido',
      });
      return;
    }

    if (!formData.subject.trim()) {
      setSubmitStatus({
        type: 'error',
        message: 'Por favor, ingresa un asunto',
      });
      return;
    }

    if (!formData.message.trim()) {
      setSubmitStatus({
        type: 'error',
        message: 'Por favor, ingresa un mensaje',
      });
      return;
    }

    if (!consent) {
      setSubmitStatus({
        type: 'error',
        message:
          'Para enviarnos el mensaje necesitamos que aceptes la política de privacidad',
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: '' });

    try {
      // El envío pasa por nuestra propia API: así la dirección de destino no
      // viaja en el bundle del cliente y la petición se valida y limita.
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          website: formData.website,
          consent,
        }),
      });

      if (response.ok) {
        setSubmitStatus({
          type: 'success',
          message:
            '¡Mensaje enviado con éxito! 🎲 Te responderemos lo antes posible y te ayudaremos a encontrar el juego perfecto.',
        });
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
          website: '',
        });
        setConsent(false);
      } else {
        // El servidor explica qué ha fallado (campo demasiado largo, límite de
        // envíos alcanzado); merece la pena mostrarlo en vez de un genérico.
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Error al enviar el mensaje');
      }
    } catch (error) {
      setSubmitStatus({
        type: 'error',
        message:
          error instanceof Error && error.message
            ? error.message
            : 'Hubo un error al enviar tu mensaje. Por favor, inténtalo de nuevo más tarde.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHead
        title="Contacto | QueJuegoRegalar"
        description="¿Tienes alguna pregunta sobre nuestros recomendadores de juegos de mesa? Escríbenos y te responderemos lo antes posible."
        fullUrl={`${getSiteDomain()}/contact`}
      />
      <div className="min-h-screen flex flex-col bg-white">
        <ModernHeader />

      <main className="flex-grow pt-20 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-12">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 mb-4">
              Contacto
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              ¿Tienes alguna pregunta sobre nuestros recomendadores de juegos de
              mesa, sugerencias para mejorar o simplemente quieres saludarnos?
              Rellena el formulario y te responderemos lo antes posible.
            </p>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name and Email - Two columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-semibold text-slate-900 mb-2"
                  >
                    Nombre *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Tu nombre"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-slate-900 mb-2"
                  >
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="tu@email.com"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="subject"
                  className="block text-sm font-semibold text-slate-900 mb-2"
                >
                  Asunto *
                </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Ej: Sugerencia de juego, pregunta sobre recomendaciones..."
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                  />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-semibold text-slate-900 mb-2"
                >
                  Mensaje *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Cuéntanos sobre tu consulta relacionada con juegos de mesa..."
                  rows={6}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-y"
                  required
                />
              </div>

              {/* Honeypot: oculto para personas, visible para bots.
                  aria-hidden + tabIndex lo mantienen fuera del lector de
                  pantalla y del recorrido con teclado. */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">No rellenar</label>
                <input
                  type="text"
                  id="website"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* Consentimiento */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-orange-600 focus:ring-2 focus:ring-orange-500"
                  required
                />
                <label htmlFor="consent" className="text-sm text-slate-600">
                  He leído y acepto la{' '}
                  <Link
                    href={LEGAL_ROUTES.PRIVACY}
                    className="text-orange-600 hover:text-orange-500 font-medium underline"
                  >
                    política de privacidad
                  </Link>
                  . Usaremos tu nombre y tu email únicamente para responder a
                  esta consulta. *
                </label>
              </div>

              {/* Status Message */}
              {submitStatus.type && (
                <div
                  className={`p-4 rounded-lg ${
                    submitStatus.type === 'success'
                      ? 'bg-green-50 text-green-800 border border-green-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {submitStatus.message}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full group inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 text-base font-semibold text-white transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 hover:from-orange-600 hover:to-orange-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
                    <span>Enviar mensaje</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
      </div>
    </>
  );
};

export default ContactPage;

