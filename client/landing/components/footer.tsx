import React from 'react';
import Link from 'next/link';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { LEGAL_ROUTES } from '@lib/legal-routes';
import CookiePreferencesButton from '@client/legal/components/cookie-preferences-button';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <h3 className="text-2xl font-bold mb-2">QueJuegoRegalar</h3>
            <p className="text-slate-400 text-sm">
              Encuentra el juego de mesa perfecto con recomendaciones basadas en
              BoardGameGeek y IA
            </p>
          </div>

          {/* Enlaces principales */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Enlaces</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <Link
                  href={WEBSITE_NAVIGATION.HOME}
                  className="hover:text-white transition-colors"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  href={WEBSITE_NAVIGATION.CHAT}
                  className="hover:text-white transition-colors"
                >
                  Recomendador con IA
                </Link>
              </li>
              <li>
                <Link
                  href={WEBSITE_NAVIGATION.FAQ}
                  className="hover:text-white transition-colors"
                >
                  Preguntas frecuentes
                </Link>
              </li>
              <li>
                <Link
                  href={WEBSITE_NAVIGATION.CONTACT}
                  className="hover:text-white transition-colors"
                >
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Guías */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Guías</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <Link
                  href="/guia/regalos-juegos-mesa"
                  className="hover:text-white transition-colors"
                >
                  Qué juego de mesa regalar
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/como-elegir-juego-mesa"
                  className="hover:text-white transition-colors"
                >
                  Cómo elegir un juego
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/donde-comprar-juegos-mesa"
                  className="hover:text-white transition-colors"
                >
                  Dónde comprar y ofertas
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/juegos-mesa-ninos"
                  className="hover:text-white transition-colors"
                >
                  Juegos para niños
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/juegos-mesa-adultos"
                  className="hover:text-white transition-colors"
                >
                  Juegos para adultos
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/juegos-mesa-parejas"
                  className="hover:text-white transition-colors"
                >
                  Juegos para parejas
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/juegos-mesa-familia"
                  className="hover:text-white transition-colors"
                >
                  Juegos para familia
                </Link>
              </li>
              <li>
                <Link
                  href="/guia/juegos-mesa-navidad"
                  className="hover:text-white transition-colors"
                >
                  Juegos para Navidad
                </Link>
              </li>
            </ul>
          </div>

          {/* Tops */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Tops</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <Link
                  href="/top-10-juegos-mesa-2026"
                  className="hover:text-white transition-colors"
                >
                  Top 10 juegos 2026
                </Link>
              </li>
              <li>
                <Link
                  href="/tops/familia"
                  className="hover:text-white transition-colors"
                >
                  Top familia
                </Link>
              </li>
              <li>
                <Link
                  href="/tops/estrategia"
                  className="hover:text-white transition-colors"
                >
                  Top estrategia
                </Link>
              </li>
              <li>
                <Link
                  href="/tops/party"
                  className="hover:text-white transition-colors"
                >
                  Top party
                </Link>
              </li>
              <li>
                <Link
                  href="/tops/2-jugadores"
                  className="hover:text-white transition-colors"
                >
                  Top 2 jugadores
                </Link>
              </li>
            </ul>
            <div className="mt-6 pt-4 border-t border-slate-800">
              <p className="text-xs text-slate-500">
                Datos:{' '}
                <a
                  href="https://boardgamegeek.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-400 hover:text-orange-300 transition-colors"
                >
                  BoardGameGeek
                </a>
              </p>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Legal</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <Link
                  href={LEGAL_ROUTES.NOTICE}
                  className="hover:text-white transition-colors"
                >
                  Aviso Legal
                </Link>
              </li>
              <li>
                <Link
                  href={LEGAL_ROUTES.PRIVACY}
                  className="hover:text-white transition-colors"
                >
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link
                  href={LEGAL_ROUTES.COOKIES}
                  className="hover:text-white transition-colors"
                >
                  Política de Cookies
                </Link>
              </li>
              <li>
                <Link
                  href={LEGAL_ROUTES.TERMS}
                  className="hover:text-white transition-colors"
                >
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <CookiePreferencesButton />
              </li>
            </ul>
          </div>
        </div>

        {/* Separator */}
        <div className="border-t border-slate-800 pt-8 mb-6"></div>

        {/* Bottom */}
        <div className="text-center">
          <p className="text-sm text-slate-400 mb-2">
            Los mejores momentos se crean alrededor de una mesa. Encuentra el
            juego perfecto con QueJuegoRegalar{' '}
            <span className="text-orange-500">🎲</span>
          </p>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} QueJuegoRegalar - Todos los derechos
            reservados.
          </p>
          <p className="text-xs text-slate-600 mt-2">
            Como afiliado de Amazon, recibimos comisiones por compras
            calificadas.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
