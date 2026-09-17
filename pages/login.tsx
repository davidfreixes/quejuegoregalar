import { useAuth } from '@context/AuthContext';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import PageHead from '@client/general/components/page-head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export async function getServerSideProps() {
  // Disable static generation for this page
  return {
    props: {},
  };
}

const DEFAULT_REDIRECT = '/app/dashboard';

/**
 * Solo se acepta una ruta interna. Sin esta comprobación,
 * /login?redirect=https://sitio-atacante lleva al admin fuera del dominio justo
 * después de autenticarse. Se rechaza también "//host", que el navegador
 * interpreta como URL protocol-relative.
 */
function safeRedirect(target: string | string[] | undefined): string {
  if (typeof target !== 'string') return DEFAULT_REDIRECT;
  if (!target.startsWith('/')) return DEFAULT_REDIRECT;
  if (target.startsWith('//')) return DEFAULT_REDIRECT;
  // "/\evil.com" también lo tratan algunos navegadores como protocol-relative
  if (target.startsWith('/\\')) return DEFAULT_REDIRECT;
  // Tampoco /login: redirigir al propio formulario tras autenticarse deja un
  // destino sin salida. Y ahora duele más que antes, porque el botón ya no se
  // rehabilita cuando el login va bien: quedaría con el spinner puesto.
  if (target === '/login' || target.startsWith('/login?')) {
    return DEFAULT_REDIRECT;
  }
  return target;
}

export default function Login() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /**
   * Único punto de navegación de la página, a propósito.
   *
   * Cubre los dos casos: llegar a /login con una sesión ya válida, y acabar de
   * autenticarse (login() hace setUser, que enciende isAuthenticated). Antes
   * handleSubmit hacía además su propio router.push, así que en el camino de
   * éxito competían dos navegaciones y ganaba esta, que iba fija a
   * /app/dashboard: safeRedirect y el parámetro ?redirect= no se aplicaban
   * nunca.
   */
  useEffect(() => {
    if (isAuthenticated) {
      router.push(safeRedirect(router.query.redirect));
    }
  }, [isAuthenticated, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev: any) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.email.trim()) {
      newErrors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no tiene un formato válido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es obligatoria';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // `disabled` en el botón no basta: con el foco en un input, Enter envía el
    // formulario aunque el botón de submit esté deshabilitado. Sin esta guarda
    // se pueden encadenar peticiones a /api/auth/login y gastar la cuota del
    // rate limit (10 por IP cada 15 min) hasta autobloquearse.
    if (isLoading) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const result = await login(formData.email, formData.password);

      if (result.success) {
        // Aquí NO se apaga isLoading, y no es un olvido.
        //
        // La navegación la dispara el efecto de arriba, y /app/dashboard tarda
        // en aparecer: es la ruta más pesada del sitio (~1,3 MB de JS en la
        // primera carga) y además pasa por el proxy, que valida la sesión
        // contra Supabase. Durante toda esa ventana este componente sigue
        // montado. Si se apagase el loading, el botón volvería a estar activo
        // con el formulario todavía relleno, invitando a reenviar un login que
        // ya ha funcionado.
        //
        // El estado se limpia solo: al completarse la navegación, /login se
        // desmonta y con él este estado.
        return;
      }

      setErrors({ general: result.error });
    } catch (error: any) {
      console.error('Login form error:', error);
      setErrors({
        general: 'Error inesperado. Inténtalo de nuevo.',
      });
    }

    // Solo se llega hasta aquí si el login ha fallado, que es cuando hay que
    // devolver el botón a su estado normal para poder reintentar.
    setIsLoading(false);
  };

  return (
    <>
      {/* noindex: es el acceso al panel de administración. */}
      <PageHead
        title="Iniciar Sesión - QueJuegoRegalar"
        description="Accede al panel de administración de QueJuegoRegalar para ver estadísticas del chat."
        noindex
        nofollow
      />
      <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <Link
              href={WEBSITE_NAVIGATION.HOME}
              className="inline-flex items-center gap-3 mb-8"
            >
              <div className="relative flex items-center justify-center">
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">QJR</span>
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  QueJuegoRegalar
                </h1>
                <p className="text-xs text-slate-500">Panel de Administración</p>
              </div>
            </Link>

            <h2 className="text-3xl font-bold text-slate-900 mb-2">
              Iniciar Sesión
            </h2>
            <p className="text-slate-600">
              Accede al panel de administración
            </p>
          </div>

          {/* Form */}
          <div className="bg-white border border-slate-200 rounded-lg p-8">
            {errors.general && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}

            {/*
              method="post" no lo usa React -handleSubmit hace preventDefault-,
              pero es la red de seguridad para cuando el handler NO llega a
              engancharse. Un <form> sin method hace submit nativo por GET, y eso
              serializa email y contraseña en la query string: historial del
              navegador, logs de acceso, cabecera Referer y Analytics. Ya pasó
              una vez, con el provider diferido que rompía la hidratación (ver
              pages/_app.tsx). Con POST, un fallo equivalente vuelve a fallar,
              pero sin publicar la credencial.
            */}
            <form onSubmit={handleSubmit} method="post" className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.email ? 'border-red-300' : 'border-slate-300'
                  }`}
                  placeholder="admin@quejuegoregalar.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 pr-10 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      errors.password ? 'border-red-300' : 'border-slate-300'
                    }`}
                    placeholder="Tu contraseña"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Iniciando sesión...
                  </div>
                ) : (
                  'Iniciar sesión'
                )}
              </button>
            </form>
          </div>

          {/* Back to Home */}
          <div className="text-center">
            <Link
              href={WEBSITE_NAVIGATION.HOME}
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              ← Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
