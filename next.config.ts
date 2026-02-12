import type { NextConfig } from "next";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {},
  // Redirigir dominio sin www a www (301) para una sola URL canónica e indexación correcta
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'quejuegoregalar.com' }],
        destination: 'https://www.quejuegoregalar.com/:path*',
        permanent: true,
      },
    ];
  },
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
