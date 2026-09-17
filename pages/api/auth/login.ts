import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@utils/supabase/server';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { Auth } from '@entities/auth/auth.service';
import { enforceRateLimit } from '@lib/rate-limit';

export const config = {
  api: {
    bodyParser: { sizeLimit: '4kb' },
  },
};

// Mensaje único para credenciales incorrectas y para usuario sin permisos: si se
// distinguen, el 403 confirma que ese email existe como usuario no admin.
const GENERIC_AUTH_ERROR =
  'No has podido iniciar sesión. Revisa tus credenciales.';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  // Por IP: frena el barrido de contraseñas desde un origen.
  if (
    !enforceRateLimit(req, res, {
      name: 'login-ip',
      limit: 10,
      windowMs: 15 * 60_000,
    })
  ) {
    return;
  }

  try {
    const { email, password } = req.body;

    // Por email, sin la IP en la clave: así también frena un ataque distribuido
    // contra una cuenta concreta. El límite es holgado a propósito, porque una
    // clave puramente por email permite dejar fuera al admin legítimo durante
    // la ventana; 20 intentos fallidos en 15 min no son un uso normal.
    if (typeof email === 'string' && email.length > 0) {
      if (
        !enforceRateLimit(req, res, {
          name: 'login-email',
          limit: 20,
          windowMs: 15 * 60_000,
          id: email.toLowerCase(),
        })
      ) {
        return;
      }
    }

    // Validate credentials
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son obligatorios',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'El email no tiene un formato válido',
      });
    }

    // Create Supabase client for session management
    const supabase = createClient({ req, res });

    // Sign in with Supabase Auth - this will set the session cookies
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: GENERIC_AUTH_ERROR,
      });
    }

    // IMPORTANT: Authenticate the user by contacting Supabase Auth server
    // This verifies the session is valid and gets the authenticated user ID
    const { data: { user: authenticatedUser }, error: getUserError } =
      await supabase.auth.getUser();

    if (getUserError || !authenticatedUser) {
      console.error('Error authenticating user:', getUserError);
      await supabase.auth.signOut();
      return res.status(401).json({
        success: false,
        message: 'Error al autenticar la sesión. Inténtalo nuevamente.',
      });
    }

    // IMPORTANT: Use admin client to get full user metadata including app_metadata.role
    // The anon key may filter sensitive fields like 'role' from app_metadata
    // We use the authenticated user ID to ensure security
    const supabaseAdmin = getSupabaseAdminClient();
    const { data: { user: fullUser }, error: adminError } =
      await supabaseAdmin.auth.admin.getUserById(authenticatedUser.id);

    if (adminError || !fullUser) {
      console.error('Error getting full user data:', adminError);
      await supabase.auth.signOut();
      return res.status(500).json({
        success: false,
        message: 'Error al obtener información del usuario',
      });
    }

    // Verify that the user is an admin
    if (!Auth.isAdmin(fullUser)) {
      // Fallo de AUTORIZACIÓN, no de autenticación. Al cliente le llega el mismo
      // texto que a unas credenciales incorrectas -distinguirlos confirmaría qué
      // emails existen-, así que sin esta traza un usuario sin `role` es
      // indistinguible desde fuera de una contraseña mal escrita.
      //
      // Se registra el id, nunca el email ni la contraseña. Para usar el log
      // como oráculo de credenciales habría que poder mapear ids a usuarios, o
      // sea tener acceso a la base de datos, que ya concede bastante más de lo
      // que revela esta línea.
      console.warn('⛔ Login rechazado: autenticado pero sin rol admin', {
        id: authenticatedUser.id,
        app_metadata_role: fullUser.app_metadata?.role ?? '(ausente)',
        user_metadata_role: fullUser.user_metadata?.role ?? '(ausente)',
      });
      // Sign out the user if they're not an admin
      await supabase.auth.signOut();
      return res.status(403).json({
        success: false,
        message: GENERIC_AUTH_ERROR,
      });
    }

    const responseData = {
      success: true,
      message: 'Login successful',
      user: {
        id: fullUser.id,
        email: fullUser.email || '',
        role: Auth.getUserRole(fullUser) as 'admin' | 'regular' || 'admin',
      },
    };

    console.log('✅ Login exitoso - Sesión establecida:', {
      id: responseData.user.id,
      email: responseData.user.email,
      role: responseData.user.role,
    });

    return res.status(200).json(responseData);
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor. Inténtalo más tarde.',
    });
  }
}
