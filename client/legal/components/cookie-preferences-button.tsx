'use client';

import React from 'react';
import { useConsent } from './consent-context';

/**
 * Enlace del pie de página para revisar la decisión sobre cookies.
 *
 * La normativa exige que retirar el consentimiento sea tan fácil como darlo, así
 * que tiene que haber un acceso permanente y visible, no solo el banner de la
 * primera visita.
 */
export default function CookiePreferencesButton() {
  const { reopen } = useConsent();

  return (
    <button
      type="button"
      onClick={reopen}
      className="cursor-pointer text-left hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
    >
      Preferencias de cookies
    </button>
  );
}
