'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';

const GA_MEASUREMENT_ID = 'G-MHLP1R4JY9';

/**
 * Carga Google Analytics solo tras la primera interacción del usuario
 * (scroll, click, keydown) o tras 4s. Reduce ~54 KiB del JS bloqueante inicial.
 */
export function GoogleAnalytics() {
  const [loadGA, setLoadGA] = useState(false);

  useEffect(() => {
    if (loadGA) return;

    const trigger = () => setLoadGA(true);

    const events = ['scroll', 'click', 'keydown', 'mousemove', 'touchstart'];
    const opts = { passive: true, once: true };

    events.forEach((ev) => window.addEventListener(ev, trigger, opts));

    const fallback = window.setTimeout(trigger, 4000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, trigger));
      window.clearTimeout(fallback);
    };
  }, [loadGA]);

  if (!loadGA) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
