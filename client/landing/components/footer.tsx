import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900/90 backdrop-blur-sm text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold mb-4">QueJuegoRegalar.com</h3>
            <p className="text-slate-400 text-sm">
              Encuentra el juego de mesa perfecto con IA
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Enlaces</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Cómo funciona
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Sobre nosotros
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Contacto
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Política de privacidad
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Términos de uso
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Cookies
                </a>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-semibold mb-4">Información</h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>Datos de BoardGameGeek</li>
              <li>Recomendaciones por IA</li>
              <li>Links de afiliado Amazon</li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800 pt-8 text-center">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} QueJuegoRegalar.com - Todos los
            derechos reservados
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

