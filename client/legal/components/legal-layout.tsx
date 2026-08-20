'use client';

import React from 'react';
import ModernHeader from '@client/landing/components/modern-header';
import Footer from '@client/landing/components/footer';
import PageHead from '@client/general/components/page-head';
import { getSiteDomain } from '@lib/seo';
import {
  LEGAL_DATA_INCOMPLETE,
  LEGAL_LAST_UPDATED,
  MISSING_LEGAL_FIELDS,
} from '@lib/legal-config';

/**
 * El recordatorio de datos pendientes es para quien desarrolla, no para el
 * visitante: en producción un cartel de "documento incompleto" resta más
 * credibilidad de la que aporta. Los bloques de identidad están comentados en
 * las propias páginas, así que en producción no se publica nada inventado.
 */
const SHOW_INCOMPLETE_WARNING =
  process.env.NODE_ENV !== 'production' && LEGAL_DATA_INCOMPLETE;

interface LegalLayoutProps {
  title: string;
  description: string;
  /** Ruta relativa, p. ej. /legal/privacidad */
  path: string;
  heading: string;
  children: React.ReactNode;
}

/**
 * Marco común de las páginas legales: cabecera, breadcrumb, tipografía de
 * lectura larga y pie. Mantiene los cuatro documentos consistentes entre sí.
 */
export default function LegalLayout({
  title,
  description,
  path,
  heading,
  children,
}: LegalLayoutProps) {
  const siteDomain = getSiteDomain();
  const fullUrl = `${siteDomain}${path}`;

  return (
    <>
      <PageHead
        title={title}
        description={description}
        fullUrl={fullUrl}
        breadcrumbItems={[
          { name: 'Inicio', url: siteDomain },
          { name: heading, url: fullUrl },
        ]}
      />
      <div className="min-h-screen flex flex-col">
        <ModernHeader />
        <main className="flex-1 pt-16 sm:pt-20">
          <article className="max-w-3xl mx-auto px-4 sm:px-6 md:px-12 py-12 md:py-16">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
              {heading}
            </h1>
            <p className="text-sm text-slate-500 mb-10">
              Última actualización: {LEGAL_LAST_UPDATED}
            </p>

            {SHOW_INCOMPLETE_WARNING && (
              <div className="mb-10 rounded-lg border border-amber-300 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-900 mb-1">
                  Documento pendiente de completar
                </p>
                <p className="text-sm text-amber-800 leading-relaxed">
                  Sin rellenar: {MISSING_LEGAL_FIELDS.join(', ')}. Los campos
                  pendientes no se publican. Este aviso solo se ve en
                  desarrollo; desaparece al completar{' '}
                  <code>LEGAL_HOLDER</code> en{' '}
                  <code>lib/legal-config.ts</code>.
                </p>
              </div>
            )}

            <div className="legal-prose text-slate-600 leading-relaxed">
              {children}
            </div>
          </article>
        </main>
        <Footer />
      </div>

      <style jsx>{`
        .legal-prose :global(h2) {
          font-size: 1.375rem;
          font-weight: 700;
          color: #0f172a;
          margin-top: 2.5rem;
          margin-bottom: 0.75rem;
        }
        .legal-prose :global(h3) {
          font-size: 1.0625rem;
          font-weight: 600;
          color: #1e293b;
          margin-top: 1.75rem;
          margin-bottom: 0.5rem;
        }
        .legal-prose :global(p) {
          margin-bottom: 1rem;
        }
        .legal-prose :global(ul) {
          list-style: disc;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .legal-prose :global(li) {
          margin-bottom: 0.375rem;
        }
        .legal-prose :global(a) {
          color: #ea580c;
          font-weight: 500;
          text-decoration: underline;
        }
        .legal-prose :global(a:hover) {
          color: #f97316;
        }
        .legal-prose :global(strong) {
          color: #0f172a;
          font-weight: 600;
        }
        .legal-prose :global(code) {
          font-size: 0.875em;
          background: #f1f5f9;
          padding: 0.1em 0.35em;
          border-radius: 3px;
        }
        .legal-prose :global(table) {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.9375rem;
          margin-bottom: 1.25rem;
        }
        .legal-prose :global(th),
        .legal-prose :global(td) {
          text-align: left;
          vertical-align: top;
          padding: 0.625rem 0.75rem 0.625rem 0;
          border-bottom: 1px solid #e2e8f0;
        }
        .legal-prose :global(th) {
          color: #0f172a;
          font-weight: 600;
        }
        .legal-prose :global(.table-scroll) {
          overflow-x: auto;
        }
      `}</style>
    </>
  );
}
