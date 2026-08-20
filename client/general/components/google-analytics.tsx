'use client';

import React from 'react';
import Script from 'next/script';
import { GA_MEASUREMENT_ID } from '@lib/legal-config';
import { useConsent } from '@client/legal/components/consent-context';

/**
 * Carga Google Analytics únicamente cuando el usuario ha aceptado las cookies
 * analíticas.
 *
 * Antes se cargaba tras la primera interacción (scroll, click, mousemove) o a
 * los 4 s, lo que en la práctica significaba cargarlo siempre y sin preguntar.
 * El art. 22.2 de la LSSI exige consentimiento previo e informado, así que el
 * disparador ahora es el consentimiento y no la interacción.
 *
 * El efecto secundario bueno es que se mantiene el ahorro de ~54 KB de JS en la
 * carga inicial para quien no acepta.
 */
export function GoogleAnalytics() {
  const { consent } = useConsent();

  if (consent !== 'granted') return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="lazyOnload"
      />
      <Script id="google-analytics" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          // Consent Mode: por defecto todo denegado. Solo se concede
          // analytics_storage, porque este sitio no usa cookies publicitarias.
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied'
          });
          gtag('consent', 'update', { analytics_storage: 'granted' });
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
