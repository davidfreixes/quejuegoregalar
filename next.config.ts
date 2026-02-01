import type { NextConfig } from "next";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Next.js 16 usa Turbopack por defecto; esto evita el error al tener también config webpack (bundle-analyzer).
  turbopack: {},
};

export default withBundleAnalyzer(nextConfig);
