import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@utils/supabase/server';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { Auth } from '@entities/auth/auth.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { email, password } = req.body;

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
        message: 'Credenciales incorrectas. Verifica tu email y contraseña.',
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

    // Debug logs

    // Verify that the user is an admin
    if (!Auth.isAdmin(fullUser)) {
      // Sign out the user if they're not an admin
      await supabase.auth.signOut();
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder. Solo administradores pueden iniciar sesión.',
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
