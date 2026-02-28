import React from 'react';
import Link from 'next/link';
import { WEBSITE_NAVIGATION } from '@utils/navigation';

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

          {/* Legal y redes */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Legal</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors"
                >
                  Aviso Legal
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors"
                >
                  Política de Privacidad
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors"
                >
                  Política de Cookies
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-white transition-colors"
                >
                  Términos y Condiciones
                </a>
              </li>
            </ul>
            <h4 className="font-semibold mb-4 text-white mt-6">Redes</h4>
            <div className="flex gap-4">
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="TikTok"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>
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
