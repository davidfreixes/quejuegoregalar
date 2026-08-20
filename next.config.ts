import type { NextConfig } from "next";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

// CSP en modo Report-Only para empezar: permite detectar qué rompería antes de
// aplicarla de verdad. Cuando los informes estén limpios, cambiar la cabecera a
// 'Content-Security-Policy'.
// 'unsafe-inline' en script-src es necesario mientras los JSON-LD y el snippet
// de gtag se inyecten inline; migrar a nonces lo permitiría quitar.
const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://www.googletagmanager.com",
  "connect-src 'self' https://www.google-analytics.com https://*.supabase.co",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy-Report-Only', value: CSP_DIRECTIVES },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {},
  async headers() {
    return [
      { source: '/(.*)', headers: SECURITY_HEADERS },
      // Bloqueo de indexación por cabecera para las rutas no indexables.
      //
      // La meta `noindex` no basta en /products y /results: durante el
      // prerenderizado `isInitializing` es true, así que esas páginas devuelven
      // la rama de "Cargando…" / "No hay productos", que no monta PageHead. El
      // rastreador recibía HTML sin ninguna directiva. La cabecera se envía
      // siempre, independientemente de qué rama de React se renderice.
      //
      // Mantener sincronizado con NON_INDEXABLE_ROUTES en utils/navigation.ts,
      // y con el prop noindex/nofollow de cada página: si la cabecera y la meta
      // se contradicen, Google aplica la más restrictiva, y entonces el HTML
      // deja de reflejar lo que realmente ocurre.
      ...[
        // /products y /results: noindex, pero se dejan seguir los enlaces
        // internos hacia el resto del sitio.
        { source: '/products', value: 'noindex' },
        { source: '/results', value: 'noindex' },
        // /login además nofollow: no hay nada que rastrear detrás.
        { source: '/login', value: 'noindex, nofollow' },
      ].map(({ source, value }) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value }],
      })),
    ];
  },
  // Redirección www ↔ no-www se hace en Vercel (canonical: quejuegoregalar.com sin www)
  // Configurar para navegadores modernos y eliminar polyfills innecesarios
  compiler: {
    // Deshabilitar polyfills innecesarios para navegadores modernos
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  images: {
    // Incluir 320px para tarjetas/ArticleImage layout half (max-w 320px) y reducir ~36 KiB por imagen.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 320, 384],
    // Optimizar deviceSizes para reducir tamaños de imagen hero (priorizar 640px para móvil)
    // Eliminado 828px para evitar tamaño intermedio innecesario
    deviceSizes: [640, 1024],
    // Configurar calidades permitidas para optimización de imágenes
    qualities: [40, 45, 50, 55, 60, 65, 75],
  },
  webpack: (config, { isServer }) => {
    // Optimizar tree-shaking y code splitting para el cliente
    if (!isServer) {
      // Mejorar code splitting separando librerías grandes en chunks individuales
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks?.cacheGroups,
            // Separar vendor libraries grandes en chunks individuales para mejor caching
            lucide: {
              name: 'lucide-react',
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              priority: 20,
              reuseExistingChunk: true,
            },
            radix: {
              name: 'radix-ui',
              test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
              priority: 20,
              reuseExistingChunk: true,
            },
            recharts: {
              name: 'recharts',
              test: /[\\/]node_modules[\\/]recharts[\\/]/,
              priority: 20,
              reuseExistingChunk: true,
            },
          },
        },
      };
    }
    return config;
  },
};

export default withBundleAnalyzer(nextConfig);
