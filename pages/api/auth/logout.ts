import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@utils/supabase/server';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const supabase = createClient({ req, res });

    // Sign out from Supabase - this will clear the session cookies
    const { error } = await supabase.auth.signOut({ scope: 'global' });

    if (error) {
      console.error('Logout error:', error);
      // Continue anyway to clear cookies
    }

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor. Inténtalo más tarde.',
    });
  }
}
