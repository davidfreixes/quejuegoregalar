import type { NextApiRequest, NextApiResponse } from 'next';
import { enforceRateLimit } from '@lib/rate-limit';
import { LEGAL_HOLDER } from '@lib/legal-config';

export const config = {
  api: {
    bodyParser: { sizeLimit: '16kb' },
  },
};

export interface ContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
  consent: boolean;
  /** Campo trampa: los bots lo rellenan, las personas no lo ven. */
  website?: string;
}

export interface ContactResponse {
  success: boolean;
  error?: string;
}

const LIMITS = {
  name: 100,
  email: 200,
  subject: 150,
  message: 3000,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Recibe el formulario de contacto y lo reenvía por correo.
 *
 * Antes el navegador hacía POST directamente a formsubmit.co con la dirección de
 * destino en la URL, así que el email quedaba en el bundle de cliente al alcance
 * de cualquier scraper y el endpoint era scriptable sin ninguna barrera. Ahora la
 * dirección vive solo en el servidor y la petición pasa por límite de peticiones,
 * validación y honeypot.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ContactResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  // Un formulario de contacto legítimo se envía una o dos veces, no veinte.
  if (
    !enforceRateLimit(req, res, {
      name: 'contact',
      limit: 5,
      windowMs: 15 * 60_000,
    })
  ) {
    return;
  }

  try {
    const { name, email, subject, message, consent, website } =
      req.body as ContactRequest;

    // Honeypot: si viene relleno es un bot. Se responde éxito para no darle
    // información sobre por qué ha fallado.
    if (typeof website === 'string' && website.trim() !== '') {
      return res.status(200).json({ success: true });
    }

    if (consent !== true) {
      return res.status(400).json({
        success: false,
        error: 'Debes aceptar la política de privacidad para enviar el mensaje.',
      });
    }

    const fields = { name, email, subject, message };
    for (const [key, value] of Object.entries(fields)) {
      if (typeof value !== 'string' || value.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Faltan campos obligatorios.',
        });
      }
      if (value.length > LIMITS[key as keyof typeof LIMITS]) {
        return res.status(400).json({
          success: false,
          error: `El campo "${key}" es demasiado largo.`,
        });
      }
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'El email no tiene un formato válido.',
      });
    }

    const endpoint = process.env.CONTACT_FORM_ENDPOINT;
    if (!endpoint) {
      console.error(
        'CONTACT_FORM_ENDPOINT no está configurada; no se puede enviar el mensaje de contacto.'
      );
      return res.status(500).json({
        success: false,
        error:
          'El formulario no está disponible ahora mismo. Escríbenos directamente por correo.',
      });
    }

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        _replyto: email.trim(),
        _subject: `[QueJuegoRegalar] ${subject.trim()}`,
        // Destinatario en el servidor, nunca en el cliente.
        _to: LEGAL_HOLDER.email,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!upstream.ok) {
      console.error(
        'Error del proveedor de envío de formularios:',
        upstream.status
      );
      return res.status(502).json({
        success: false,
        error:
          'No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos.',
      });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error enviando el formulario de contacto:', error);
    return res.status(500).json({
      success: false,
      error: 'No se pudo enviar el mensaje. Inténtalo más tarde.',
    });
  }
}
