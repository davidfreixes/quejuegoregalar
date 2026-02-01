import type { NextConfig } from "next";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {},
  images: {
    // Incluir 320px para tarjetas/ArticleImage layout half (max-w 320px) y reducir ~36 KiB por imagen.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 320, 384],
  },
};

export default withBundleAnalyzer(nextConfig);
