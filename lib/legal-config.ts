/**
 * Datos que aparecen en las páginas legales.
 *
 * ⚠️ PENDIENTE DE COMPLETAR: los campos marcados como PENDIENTE son obligatorios
 * por el art. 10 de la LSSI-CE y por el art. 13 del RGPD. Mientras tengan el
 * valor por defecto, las páginas legales muestran un aviso visible de que están
 * incompletas, para no publicar datos inventados.
 *
 * Cuando decidas si el titular es persona física o sociedad, rellena aquí y no
 * hay que tocar ninguna página.
 */

export const PENDING = 'PENDIENTE' as const;

export interface LegalHolder {
  /** Nombre y apellidos, o denominación social. */
  name: string;
  /** NIF (persona física) o CIF (sociedad). */
  taxId: string;
  /** Domicilio a efectos de notificaciones. */
  address: string;
  /** Email de contacto para ejercicio de derechos y avisos legales. */
  email: string;
  /**
   * Solo si el titular es una sociedad: datos de inscripción registral.
   * Dejar en null para persona física.
   */
  registry: string | null;
}

export const LEGAL_HOLDER: LegalHolder = {
  name: 'David',
  // NIF y domicilio los exige el art. 10 LSSI-CE, que se activa con la
  // actividad económica. Se dejan pendientes mientras el proyecto no genere
  // ingresos; al rellenarlos aparecen solos en el aviso legal y en la política
  // de privacidad, sin tocar ninguna página.
  taxId: PENDING,
  address: PENDING,
  email: 'regalarjuego@gmail.com',
  registry: null,
};

/**
 * Un campo solo se publica si tiene un valor real. Evita que salga la palabra
 * "PENDIENTE" en una página legal, y hace que rellenar el config sea suficiente
 * para que el dato aparezca.
 */
export function isPublishable(value: string | null): value is string {
  return typeof value === 'string' && value !== PENDING && value.trim() !== '';
}

/** Campos obligatorios del titular que siguen sin rellenar. */
export const MISSING_LEGAL_FIELDS = (
  [
    ['nombre', LEGAL_HOLDER.name],
    ['NIF/CIF', LEGAL_HOLDER.taxId],
    ['domicilio', LEGAL_HOLDER.address],
  ] as const
)
  .filter(([, value]) => !isPublishable(value))
  .map(([label]) => label);

/** true cuando falta algún dato obligatorio del titular. */
export const LEGAL_DATA_INCOMPLETE = MISSING_LEGAL_FIELDS.length > 0;

/**
 * Proveedor de alojamiento. Se deduce de la configuración del proyecto
 * (next.config.ts menciona la redirección www en Vercel), pero conviene
 * confirmarlo antes de publicar.
 */
export const HOSTING_PROVIDER = {
  name: 'Vercel Inc.',
  location: 'Estados Unidos, con red de distribución global',
  privacyUrl: 'https://vercel.com/legal/privacy-policy',
};

/**
 * Región del proyecto de Supabase. ⚠️ Verificar en el panel de Supabase antes de
 * publicar: si el proyecto no está en la UE hay que declarar la transferencia
 * internacional también para la base de datos.
 */
export const DATABASE_REGION = PENDING;

/** Plazo de conservación de las conversaciones del chat. */
export const CHAT_RETENTION_MONTHS = 12;

/** Identificador de medición de Google Analytics 4. */
export const GA_MEASUREMENT_ID = 'G-MHLP1R4JY9';

/** Fecha de última actualización de los textos legales. */
export const LEGAL_LAST_UPDATED = '20 de agosto de 2026';

// Las rutas viven en su propio módulo para que el footer no arrastre toda esta
// configuración al bundle de cada página. Se re-exportan por comodidad.
export { LEGAL_ROUTES } from './legal-routes';

/**
 * Terceros que tratan datos por cuenta del sitio, o a los que se transfieren
 * datos. Se usa para construir la tabla de la política de privacidad, de modo
 * que la lista viva en un solo sitio.
 */
export interface Processor {
  name: string;
  purpose: string;
  data: string;
  transfer: string;
  privacyUrl: string;
}

export const PROCESSORS: Processor[] = [
  {
    name: 'Supabase',
    purpose: 'Base de datos donde se guardan las conversaciones y estadísticas',
    data: 'Mensajes del chat, preferencias, recomendaciones generadas',
    // Mientras no se confirme la región del proyecto en el panel de Supabase, se
    // describe de forma genérica en lugar de afirmar una ubicación sin verificar
    // (o de dejar asomar el marcador PENDIENTE en la página).
    transfer: isPublishable(DATABASE_REGION)
      ? `Región del proyecto: ${DATABASE_REGION}`
      : 'Según la región contratada del proyecto',
    privacyUrl: 'https://supabase.com/privacy',
  },
  {
    name: 'NVIDIA Corporation',
    purpose:
      'Modelo de lenguaje que interpreta tus respuestas y genera las recomendaciones',
    data: 'El texto de los mensajes que escribes en el chat',
    transfer: 'Estados Unidos',
    privacyUrl: 'https://www.nvidia.com/en-us/about-nvidia/privacy-policy/',
  },
  {
    name: 'Google Ireland Ltd. (Google Analytics 4)',
    purpose: 'Medición de audiencia, solo si aceptas las cookies analíticas',
    data: 'Identificador de cookie, páginas vistas, datos de navegación',
    transfer: 'Estados Unidos, bajo el Marco de Privacidad de Datos UE-EEUU',
    privacyUrl: 'https://policies.google.com/privacy',
  },
  {
    // ⚠️ VERIFICAR: ajustar al proveedor que quede configurado en
    // CONTACT_FORM_ENDPOINT. Si se cambia a Resend, Brevo o SMTP propio, hay que
    // actualizar el nombre, la ubicación y el enlace a su política.
    name: 'FormSubmit',
    purpose: 'Entrega por correo de los mensajes del formulario de contacto',
    data: 'Nombre, email, asunto y mensaje que introduces en el formulario',
    transfer: 'Estados Unidos',
    privacyUrl: 'https://formsubmit.co/privacy',
  },
  {
    name: HOSTING_PROVIDER.name,
    purpose: 'Alojamiento del sitio web y registros técnicos de servidor',
    data: 'Dirección IP, cabeceras de la petición, marca de tiempo',
    transfer: HOSTING_PROVIDER.location,
    privacyUrl: HOSTING_PROVIDER.privacyUrl,
  },
];
