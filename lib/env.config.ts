// Configuración de variables de entorno para RegalarJuego
export const ENV_CONFIG = {
  // NVIDIA API (ÚNICA API de IA)
  NVIDIA_API_KEY: process.env.NVIDIA_API_KEY,
  // Llama 3.1 8B lo retiró NVIDIA (410 Gone, dic. 2026). Nemotron 3.5 Super sin
  // razonar contesta en 1–5 s, dentro del presupuesto de 9,5 s de Vercel; Nemotron
  // 3 Ultra es más grande pero tardaba 5–19 s y agotaba ese presupuesto.
  AI_MODEL: process.env.AI_MODEL || 'nvidia/nemotron-3.5-super-vl-120b-a12b',
  // Se usa solo si NVIDIA responde que el principal ya no existe (404/410).
  AI_FALLBACK_MODEL:
    process.env.AI_FALLBACK_MODEL || 'nvidia/nemotron-3.5-lightning-30b-a3b',

  // Supabase
  SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,

  // Amazon Associates / Product Advertising API
  AMAZON_ACCESS_KEY: process.env.AMAZON_ACCESS_KEY,
  AMAZON_SECRET_KEY: process.env.AMAZON_SECRET_KEY,
  AMAZON_PARTNER_TAG: process.env.AMAZON_PARTNER_TAG,
  AMAZON_MARKETPLACE: process.env.AMAZON_MARKETPLACE || 'es',

  // App URL
  NEXT_PUBLIC_APP_URL:
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

  // Entorno
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const;

// Validar variables de entorno requeridas
export function validateEnvConfig() {
  const required = ['NVIDIA_API_KEY'];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.warn(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  // Recomendado para auth y middleware /app/*: sin estas el auth falla en runtime
  const recommended = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ];
  const missingRecommended = recommended.filter((key) => !process.env[key]);
  if (missingRecommended.length > 0) {
    console.warn(
      `Missing recommended environment variables: ${missingRecommended.join(', ')} (needed for auth and /app/*)`
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn(
      'SUPABASE_SERVICE_ROLE_KEY is not set; admin auth and server-side Supabase may fail.'
    );
  }

  return missing.length === 0;
}
