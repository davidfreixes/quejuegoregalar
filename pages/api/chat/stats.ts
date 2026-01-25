import { NextApiRequest, NextApiResponse } from 'next';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { createClient } from '@utils/supabase/server';
import { Auth } from '@entities/auth/auth.service';
import { ChatStatsService } from '@server/chat-stats/application/chat-stats-service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Verify authentication
    const supabase = createClient({ req, res });
    
    // IMPORTANT: Authenticate the user by contacting Supabase Auth server
    // This verifies the session is valid and gets the authenticated user
    const {
      data: { user: authenticatedUser },
      error: getUserError,
    } = await supabase.auth.getUser();

    if (getUserError || !authenticatedUser) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado',
      });
    }

    // IMPORTANT: Use admin client to get full user metadata including app_metadata.role
    // The anon key may filter sensitive fields like 'role' from app_metadata
    const supabaseAdmin = getSupabaseAdminClient();
    const { data: { user: fullUser }, error: adminError } = 
      await supabaseAdmin.auth.admin.getUserById(authenticatedUser.id);

    if (adminError || !fullUser) {
      console.error('Error getting full user data:', adminError);
      return res.status(401).json({
        success: false,
        message: 'Error al verificar la autenticación',
      });
    }

    // Verify that the user is an admin
    if (!Auth.isAdmin(fullUser)) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder a estas estadísticas',
      });
    }

    // Get admin client for stats (uses service role key for full access)
    const adminClient = getSupabaseAdminClient();
    const statsService = new ChatStatsService(adminClient);

    // Get date range from query params (optional)
    // Treat empty strings as undefined
    let startDate = req.query.startDate as string | undefined;
    let endDate = req.query.endDate as string | undefined;
    
    console.log('[API /api/chat/stats] 📥 Query params recibidos:', {
      startDate: startDate,
      endDate: endDate,
      allQueryParams: req.query,
    });
    
    if (startDate === '' || startDate === null) {
      startDate = undefined;
    }
    if (endDate === '' || endDate === null) {
      endDate = undefined;
    }

    console.log('[API /api/chat/stats] 🔄 Fechas normalizadas:', {
      startDate,
      endDate,
      hasFilters: !!(startDate || endDate),
    });

    // Validate dates if provided
    if (startDate && isNaN(Date.parse(startDate))) {
      console.error('[API /api/chat/stats] ❌ Fecha inválida (startDate):', startDate);
      return res.status(400).json({
        success: false,
        message: 'startDate debe ser una fecha válida en formato ISO',
      });
    }

    if (endDate && isNaN(Date.parse(endDate))) {
      console.error('[API /api/chat/stats] ❌ Fecha inválida (endDate):', endDate);
      return res.status(400).json({
        success: false,
        message: 'endDate debe ser una fecha válida en formato ISO',
      });
    }

    // Get all statistics with optional date filter
    console.log('[API /api/chat/stats] 🔍 Llamando a getAllStats con:', { startDate, endDate });
    const stats = await statsService.getAllStats(startDate, endDate);
    
    console.log('[API /api/chat/stats] ✅ Estadísticas obtenidas:', {
      totalSessions: stats.totalSessions,
      totalMessages: stats.totalMessages,
      completedSessions: stats.completedSessions,
      completionRate: stats.completionRate,
      sessionsByDateCount: stats.sessionsByDate.length,
      messagesByDateCount: stats.messagesByDate.length,
      topRecommendedGamesCount: stats.topRecommendedGames.length,
    });

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error getting chat stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor. Inténtalo más tarde.',
    });
  }
}
