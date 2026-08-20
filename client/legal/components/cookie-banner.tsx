'use client';

import React from 'react';
import Link from 'next/link';
import { useConsent } from './consent-context';
import { LEGAL_ROUTES } from '@lib/legal-routes';

/**
 * Banner de consentimiento de cookies.
 *
 * Aceptar y rechazar tienen el mismo peso visual a propósito: la AEPD considera
 * que un rechazo escondido o menos accesible que la aceptación invalida el
 * consentimiento. Tampoco hay botón de cerrar sin decidir, porque cerrar no es
 * ni aceptar ni rechazar.
 */
export default function CookieBanner() {
  const { shouldAsk, accept, reject } = useConsent();

  if (!shouldAsk) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-sm shadow-[0_-4px_16px_rgba(15,23,42,0.08)]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
        <div className="flex-1">
          <p
            id="cookie-banner-title"
            className="text-sm font-semibold text-slate-900 mb-1"
          >
            Cookies analíticas
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Usamos Google Analytics para saber qué páginas resultan útiles. No lo
            activamos hasta que lo aceptes y no usamos cookies publicitarias.
            Puedes cambiar de opinión cuando quieras desde el enlace del pie de
            página. Más detalle en la{' '}
            <Link
              href={LEGAL_ROUTES.COOKIES}
              className="text-orange-600 hover:text-orange-500 font-medium underline"
            >
              política de cookies
            </Link>
            .
          </p>
        </div>

        <div className="flex gap-3 shrink-0">
          <button
            type="button"
            onClick={reject}
            className="cursor-pointer flex-1 md:flex-none px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 transition-colors"
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={accept}
            className="cursor-pointer flex-1 md:flex-none px-5 py-2.5 text-sm font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 transition-colors"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
