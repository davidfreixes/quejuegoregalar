import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@utils/supabase/server';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { Auth } from '@entities/auth/auth.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const supabase = createClient({ req, res });

    // IMPORTANT: Authenticate the user by contacting Supabase Auth server
    // This verifies the session is valid and gets the authenticated user
    const {
      data: { user: authenticatedUser },
      error: getUserError,
    } = await supabase.auth.getUser();

    if (getUserError || !authenticatedUser) {
      return res.status(200).json({
        success: false,
        user: null,
      });
    }

    // IMPORTANT: Use admin client to get full user metadata including app_metadata.role
    // The anon key may filter sensitive fields like 'role' from app_metadata
    const supabaseAdmin = getSupabaseAdminClient();
    const { data: { user: fullUser }, error: adminError } = 
      await supabaseAdmin.auth.admin.getUserById(authenticatedUser.id);

    if (adminError || !fullUser) {
      console.error('Error getting full user data:', adminError);
      return res.status(200).json({
        success: false,
        user: null,
      });
    }

    // Verify that the user is an admin
    if (!Auth.isAdmin(fullUser)) {
      return res.status(200).json({
        success: false,
        user: null,
      });
    }

    const user = {
      id: fullUser.id,
      email: fullUser.email || '',
      role: Auth.getUserRole(fullUser) as 'admin' | 'regular' || 'admin',
    };

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor. Inténtalo más tarde.',
    });
  }
}
