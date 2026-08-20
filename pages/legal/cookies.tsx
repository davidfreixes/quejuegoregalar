'use client';

import React from 'react';
import Link from 'next/link';
import LegalLayout from '@client/legal/components/legal-layout';
import { useConsent } from '@client/legal/components/consent-context';
import {
  LEGAL_ROUTES,
  GA_MEASUREMENT_ID,
  CHAT_RETENTION_MONTHS,
} from '@lib/legal-config';

/** Control para revisar la decisión sin salir de la página. */
function ConsentControls() {
  const { consent, accept, reject, reopen } = useConsent();

  const label =
    consent === 'granted'
      ? 'Ahora mismo has aceptado las cookies analíticas.'
      : consent === 'denied'
        ? 'Ahora mismo has rechazado las cookies analíticas.'
        : 'Ahora mismo no has tomado ninguna decisión, así que Analytics no está activo.';

  return (
    <div className="not-prose my-6 rounded-lg border border-slate-200 bg-slate-50 p-5">
      <p className="text-sm font-semibold text-slate-900 mb-1">
        Tu configuración
      </p>
      <p className="text-sm text-slate-600 mb-4">{label}</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={accept}
          disabled={consent === 'granted'}
          className="cursor-pointer px-4 py-2 text-sm font-semibold rounded-lg bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Aceptar analíticas
        </button>
        <button
          type="button"
          onClick={reject}
          disabled={consent === 'denied'}
          className="cursor-pointer px-4 py-2 text-sm font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Rechazar analíticas
        </button>
        {consent !== 'unknown' && (
          <button
            type="button"
            onClick={reopen}
            className="cursor-pointer px-4 py-2 text-sm font-medium rounded-lg text-slate-600 hover:text-slate-900 underline transition-colors"
          >
            Volver a preguntarme
          </button>
        )}
      </div>
    </div>
  );
}

export default function CookiesPage() {
  return (
    <LegalLayout
      title="Política de Cookies | QueJuegoRegalar"
      description="Qué cookies y almacenamiento local usa QueJuegoRegalar, para qué sirven y cómo aceptarlas o rechazarlas."
      path={LEGAL_ROUTES.COOKIES}
      heading="Política de cookies"
    >
      <p>
        Esta política explica qué cookies y qué mecanismos de almacenamiento en
        tu dispositivo utiliza <strong>quejuegoregalar.com</strong>, conforme al
        artículo 22.2 de la LSSI-CE.
      </p>

      <h2>1. Qué usamos y qué no</h2>
      <p>
        Este sitio <strong>no usa cookies publicitarias</strong>, ni de
        personalización de anuncios, ni de redes sociales. Solo hay dos
        categorías: lo estrictamente necesario para que el sitio funcione, y una
        cookie analítica que <strong>no se activa sin tu permiso</strong>.
      </p>

      <ConsentControls />

      <h2>2. Almacenamiento técnico necesario</h2>
      <p>
        No requiere consentimiento, porque sin él el servicio no puede funcionar.
        Se guarda en el almacenamiento local de tu navegador, no en cookies, y{' '}
        <strong>no sale de tu dispositivo</strong> salvo lo indicado.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Clave</th>
              <th>Para qué</th>
              <th>Duración</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>cookieConsent</code>
              </td>
              <td>
                Recuerda si has aceptado o rechazado las analíticas, para no
                volver a preguntártelo
              </td>
              <td>Hasta que borres los datos del sitio</td>
            </tr>
            <tr>
              <td>
                <code>chat_session_id</code>
              </td>
              <td>
                Identificador aleatorio que agrupa los mensajes de una misma
                conversación. Se envía al servidor junto con la conversación
              </td>
              <td>Hasta que borres los datos del sitio</td>
            </tr>
            <tr>
              <td>
                <code>favoriteProducts</code>
              </td>
              <td>
                Guarda los juegos que marcas como favoritos, para que sigan ahí
                al volver
              </td>
              <td>Hasta que borres los datos del sitio</td>
            </tr>
            <tr>
              <td>
                <code>recommendedProducts</code>,{' '}
                <code>recommendedGames</code>
              </td>
              <td>
                Traslada las recomendaciones entre páginas del sitio
              </td>
              <td>Se borra al cerrar la pestaña</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Además, si accedes al panel de administración se usan cookies de sesión
        propias del sistema de autenticación. Solo afectan a las cuentas de
        administración.
      </p>

      <h2>3. Cookies analíticas (requieren tu consentimiento)</h2>
      <p>
        Solo se instalan si pulsas «Aceptar». Si rechazas o no decides,{' '}
        <strong>
          el script de Google Analytics no llega a cargarse en la página
        </strong>
        , de modo que no se crea ninguna cookie.
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Cookie</th>
              <th>Titular</th>
              <th>Para qué</th>
              <th>Duración</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>_ga</code>
              </td>
              <td>Google</td>
              <td>Distinguir visitantes de forma agregada</td>
              <td>2 años</td>
            </tr>
            <tr>
              <td>
                <code>_ga_{GA_MEASUREMENT_ID.replace('G-', '')}</code>
              </td>
              <td>Google</td>
              <td>Mantener el estado de la sesión de medición</td>
              <td>2 años</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        La propiedad está configurada con el Consent Mode de Google: las
        categorías publicitarias se declaran denegadas de forma permanente, y la
        analítica solo pasa a «concedida» tras tu aceptación. También está activa
        la anonimización de IP.
      </p>

      <h2>4. Cómo cambiar tu decisión</h2>
      <p>
        Puedes cambiarla en cualquier momento con los botones del apartado 1, o
        desde el enlace <strong>«Cookies»</strong> del pie de página. Si retiras
        el consentimiento, Analytics deja de cargarse de inmediato; para eliminar
        las cookies ya creadas, bórralas desde la configuración de tu navegador.
      </p>
      <p>
        Los navegadores también permiten bloquear cookies de forma general:
        consulta la ayuda de{' '}
        <a
          href="https://support.google.com/chrome/answer/95647"
          target="_blank"
          rel="noopener noreferrer"
        >
          Chrome
        </a>
        ,{' '}
        <a
          href="https://support.mozilla.org/es/kb/Borrar%20cookies"
          target="_blank"
          rel="noopener noreferrer"
        >
          Firefox
        </a>
        ,{' '}
        <a
          href="https://support.apple.com/es-es/guide/safari/sfri11471/mac"
          target="_blank"
          rel="noopener noreferrer"
        >
          Safari
        </a>{' '}
        o{' '}
        <a
          href="https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
          target="_blank"
          rel="noopener noreferrer"
        >
          Edge
        </a>
        . Ten en cuenta que bloquear el almacenamiento local puede impedir que
        funcionen los favoritos y el recomendador.
      </p>

      <h2>5. Qué no es una cookie pero conviene saber</h2>
      <p>
        Las conversaciones del recomendador se guardan en nuestra base de datos
        durante {CHAT_RETENTION_MONTHS} meses, asociadas al identificador
        aleatorio de sesión y no a tu identidad. Esto no es una cookie, pero es
        información sobre tu uso del sitio y por eso lo mencionamos aquí. El
        detalle está en la{' '}
        <Link href={LEGAL_ROUTES.PRIVACY}>política de privacidad</Link>.
      </p>

      <h2>6. Dudas</h2>
      <p>
        Si algo de esta política no queda claro, escríbenos desde el{' '}
        <Link href="/contact">formulario de contacto</Link>.
      </p>
    </LegalLayout>
  );
}
