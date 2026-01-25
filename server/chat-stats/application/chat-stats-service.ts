import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@lib/db/types';

export interface ChatStats {
  totalSessions: number;
  totalMessages: number;
  completedSessions: number;
  completionRate: number;
  sessionsByDate: Array<{ date: string; count: number }>;
  messagesByDate: Array<{ date: string; count: number }>;
  mostCommonRecipient: string | null;
  mostCommonAge: string | null;
  mostCommonPlayers: string | null;
  mostCommonDuration: string | null;
  mostCommonBudget: string | null;
  topRecommendedGames: Array<{ gameName: string; count: number }>;
  recipientDistribution: Array<{ name: string; value: number }>;
  ageDistribution: Array<{ name: string; value: number }>;
  playersDistribution: Array<{ name: string; value: number }>;
  durationDistribution: Array<{ name: string; value: number }>;
  budgetDistribution: Array<{ name: string; value: number }>;
}

export class ChatStatsService {
  private supabaseClient: SupabaseClient<Database>;

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.supabaseClient = supabaseClient;
  }

  /**
   * Normalize date string to ISO format for database queries
   * Converts "YYYY-MM-DD" to "YYYY-MM-DDTHH:mm:ss.sssZ" in UTC
   * startDate -> start of day in UTC (00:00:00.000Z)
   * endDate -> end of day in UTC (23:59:59.999Z)
   * 
   * IMPORTANT: Uses UTC explicitly to avoid timezone issues
   */
  private normalizeDate(dateString: string, isEndDate: boolean = false): string {
    // If already in ISO format with time, return as is
    if (dateString.includes('T')) {
      return dateString;
    }
    
    // Parse date string (YYYY-MM-DD) and create in UTC explicitly
    const [year, month, day] = dateString.split('-').map(Number);
    
    if (isEndDate) {
      // End of day in UTC: 23:59:59.999
      const date = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));
      return date.toISOString();
    } else {
      // Start of day in UTC: 00:00:00.000
      const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
      return date.toISOString();
    }
  }

  /**
   * Get total number of chat sessions
   * When date filters are provided, counts sessions with activity in the date range:
   * - Sessions created in the range, OR
   * - Sessions completed in the range, OR
   * - Sessions with messages in the range
   */
  async getTotalSessions(startDate?: string, endDate?: string): Promise<number> {
    console.log('[ChatStatsService] 📊 getTotalSessions - Filtros:', { startDate, endDate });
    
    // If no date filters, just count all sessions
    if (!startDate && !endDate) {
      const { count, error } = await this.supabaseClient
        .from('chat_sessions')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error('[ChatStatsService] ❌ Error getting total sessions:', error);
        return 0;
      }

      console.log('[ChatStatsService] ✅ Total sesiones obtenidas (sin filtros):', count || 0);
      return count || 0;
    }

    // With date filters, we need to find sessions with activity in the range
    // Get session IDs from:
    // 1. Sessions created in range
    // 2. Sessions completed in range
    // 3. Sessions with messages in range
    const sessionIdSets = new Set<string>();

    // 1. Sessions created in range
    let createdQuery = this.supabaseClient
      .from('chat_sessions')
      .select('session_id');
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      createdQuery = createdQuery.gte('created_at', normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      createdQuery = createdQuery.lt('created_at', endDateInclusive.toISOString());
    }
    const { data: createdSessions, error: createdError } = await createdQuery;
    if (!createdError && createdSessions) {
      createdSessions.forEach(s => sessionIdSets.add(s.session_id));
      console.log('[ChatStatsService] 📅 Sesiones creadas en rango:', createdSessions.length);
    }

    // 2. Sessions completed in range
    let completedQuery = this.supabaseClient
      .from('chat_sessions')
      .select('session_id')
      .not('completed_at', 'is', null);
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      completedQuery = completedQuery.gte('completed_at', normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      completedQuery = completedQuery.lt('completed_at', endDateInclusive.toISOString());
    }
    const { data: completedSessions, error: completedError } = await completedQuery;
    if (!completedError && completedSessions) {
      completedSessions.forEach(s => sessionIdSets.add(s.session_id));
      console.log('[ChatStatsService] ✅ Sesiones completadas en rango:', completedSessions.length);
    }

    // 3. Sessions with messages in range
    let messagesQuery = this.supabaseClient
      .from('chat_messages')
      .select('session_id')
      .not('session_id', 'is', null);
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      messagesQuery = messagesQuery.gte('created_at', normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      messagesQuery = messagesQuery.lt('created_at', endDateInclusive.toISOString());
    }
    const { data: messages, error: messagesError } = await messagesQuery;
    if (!messagesError && messages) {
      messages.forEach(m => {
        if (m.session_id) {
          sessionIdSets.add(m.session_id);
        }
      });
      console.log('[ChatStatsService] 💬 Sesiones con mensajes en rango:', new Set(messages.map(m => m.session_id)).size);
    }

    const totalSessions = sessionIdSets.size;
    console.log('[ChatStatsService] ✅ Total sesiones con actividad en rango:', totalSessions);
    return totalSessions;
  }

  /**
   * Get total number of messages
   */
  async getTotalMessages(startDate?: string, endDate?: string): Promise<number> {
    console.log('[ChatStatsService] 💬 getTotalMessages - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_messages')
      .select('*', { count: 'exact', head: true });

    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      query = query.gte('created_at', normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      query = query.lt('created_at', endDateInclusive.toISOString());
    }

    const { count, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting total messages:', error);
      return 0;
    }

    console.log('[ChatStatsService] ✅ Total mensajes obtenidos:', count || 0);
    return count || 0;
  }

  /**
   * Get number of completed sessions
   * Filters by completed_at (when session was completed) instead of created_at
   */
  async getCompletedSessions(startDate?: string, endDate?: string): Promise<number> {
    console.log('[ChatStatsService] ✅ getCompletedSessions - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_sessions')
      .select('*', { count: 'exact', head: true })
      .not('completed_at', 'is', null);

    // Filter by completed_at (when session was actually completed)
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      query = query.gte('completed_at', normalizedStart);
      console.log('[ChatStatsService] 📅 Filtrando sesiones completadas por completed_at >=', normalizedStart, '(normalizado desde', startDate, ')');
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      query = query.lt('completed_at', endDateInclusive.toISOString());
      console.log('[ChatStatsService] 📅 Filtrando sesiones completadas por completed_at <', endDateInclusive.toISOString(), '(normalizado desde', endDate, ')');
    }

    const { count, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting completed sessions:', error);
      return 0;
    }

    console.log('[ChatStatsService] ✅ Sesiones completadas obtenidas:', count || 0);
    return count || 0;
  }

  /**
   * Get sessions grouped by date
   */
  async getSessionsByDateRange(
    days?: number,
    startDate?: string,
    endDate?: string
  ): Promise<Array<{ date: string; count: number }>> {
    console.log('[ChatStatsService] 📅 getSessionsByDateRange - Parámetros:', { days, startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_sessions')
      .select('created_at');

    // Use provided dates or calculate from days
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      query = query.gte('created_at', normalizedStart);
      console.log('[ChatStatsService] 📅 Usando startDate proporcionado:', normalizedStart, '(normalizado desde', startDate, ')');
    } else if (days !== undefined) {
      const calculatedStartDate = new Date();
      calculatedStartDate.setDate(calculatedStartDate.getDate() - days);
      calculatedStartDate.setHours(0, 0, 0, 0);
      query = query.gte('created_at', calculatedStartDate.toISOString());
      console.log('[ChatStatsService] 📅 Calculando startDate desde días:', { days, calculatedStartDate: calculatedStartDate.toISOString() });
    }

    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      query = query.lt('created_at', endDateInclusive.toISOString());
      console.log('[ChatStatsService] 📅 Usando endDate proporcionado:', { endDate, normalizedEnd, endDateInclusive: endDateInclusive.toISOString() });
    }

    query = query.order('created_at', { ascending: true });

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting sessions by date:', error);
      return [];
    }

    console.log('[ChatStatsService] 📊 Sesiones obtenidas de BD:', data?.length || 0, 'registros');

    // Group by date
    const grouped = (data || []).reduce((acc, session) => {
      const date = new Date(session.created_at).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const result = Object.entries(grouped).map(([date, count]) => ({ date, count }));
    console.log('[ChatStatsService] ✅ Sesiones agrupadas por fecha:', result.length, 'fechas únicas');
    console.log('[ChatStatsService] 📋 Detalle sesiones por fecha:', result);

    return result;
  }

  /**
   * Get messages grouped by date
   */
  async getMessagesByDateRange(
    days?: number,
    startDate?: string,
    endDate?: string
  ): Promise<Array<{ date: string; count: number }>> {
    console.log('[ChatStatsService] 💬 getMessagesByDateRange - Parámetros:', { days, startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_messages')
      .select('created_at');

    // Use provided dates or calculate from days
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      query = query.gte('created_at', normalizedStart);
      console.log('[ChatStatsService] 📅 Usando startDate proporcionado:', normalizedStart, '(normalizado desde', startDate, ')');
    } else if (days !== undefined) {
      const calculatedStartDate = new Date();
      calculatedStartDate.setDate(calculatedStartDate.getDate() - days);
      calculatedStartDate.setHours(0, 0, 0, 0);
      query = query.gte('created_at', calculatedStartDate.toISOString());
      console.log('[ChatStatsService] 📅 Calculando startDate desde días:', { days, calculatedStartDate: calculatedStartDate.toISOString() });
    }

    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      query = query.lt('created_at', endDateInclusive.toISOString());
      console.log('[ChatStatsService] 📅 Usando endDate proporcionado:', { endDate, normalizedEnd, endDateInclusive: endDateInclusive.toISOString() });
    }

    query = query.order('created_at', { ascending: true });

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting messages by date:', error);
      return [];
    }

    console.log('[ChatStatsService] 📊 Mensajes obtenidos de BD:', data?.length || 0, 'registros');

    // Group by date
    const grouped = (data || []).reduce((acc, message) => {
      const date = new Date(message.created_at).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const result = Object.entries(grouped).map(([date, count]) => ({ date, count }));
    console.log('[ChatStatsService] ✅ Mensajes agrupados por fecha:', result.length, 'fechas únicas');
    console.log('[ChatStatsService] 📋 Detalle mensajes por fecha:', result);

    return result;
  }

  /**
   * Get session IDs in date range (helper method)
   * Returns session IDs for sessions that have activity in the date range:
   * - Sessions created in the range, OR
   * - Sessions completed in the range
   * This ensures preferences and recommendations are included even if saved later
   */
  private async getSessionIdsInRange(
    startDate?: string,
    endDate?: string
  ): Promise<string[] | null> {
    console.log('[ChatStatsService] 🔍 getSessionIdsInRange - Filtros:', { startDate, endDate });
    
    if (!startDate && !endDate) {
      console.log('[ChatStatsService] ℹ️ No hay filtros de fecha, retornando null');
      return null; // No filter needed
    }

    // Get session IDs from sessions with activity in the range
    const sessionIdSets = new Set<string>();

    // 1. Sessions created in range
    let createdQuery = this.supabaseClient
      .from('chat_sessions')
      .select('session_id');
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      createdQuery = createdQuery.gte('created_at', normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      createdQuery = createdQuery.lt('created_at', endDateInclusive.toISOString());
    }
    const { data: createdSessions, error: createdError } = await createdQuery;
    if (!createdError && createdSessions) {
      createdSessions.forEach(s => sessionIdSets.add(s.session_id));
      console.log('[ChatStatsService] 📅 Sesiones creadas en rango:', createdSessions.length);
    }

    // 2. Sessions completed in range (even if created earlier)
    let completedQuery = this.supabaseClient
      .from('chat_sessions')
      .select('session_id')
      .not('completed_at', 'is', null);
    if (startDate) {
      const normalizedStart = this.normalizeDate(startDate, false);
      completedQuery = completedQuery.gte('completed_at', normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = this.normalizeDate(endDate, true);
      const endDateInclusive = new Date(normalizedEnd);
      endDateInclusive.setDate(endDateInclusive.getDate() + 1);
      completedQuery = completedQuery.lt('completed_at', endDateInclusive.toISOString());
    }
    const { data: completedSessions, error: completedError } = await completedQuery;
    if (!completedError && completedSessions) {
      completedSessions.forEach(s => sessionIdSets.add(s.session_id));
      console.log('[ChatStatsService] ✅ Sesiones completadas en rango:', completedSessions.length);
    }

    const sessionIds = Array.from(sessionIdSets);
    console.log('[ChatStatsService] ✅ Session IDs encontrados (total único):', sessionIds.length, 'sesiones');
    if (sessionIds.length > 0 && sessionIds.length <= 10) {
      console.log('[ChatStatsService] 📋 Session IDs:', sessionIds);
    }

    return sessionIds.length > 0 ? sessionIds : [];
  }

  /**
   * Get most common recipient
   * Filters by session activity date (created_at or completed_at) instead of preferences.created_at
   * This ensures preferences are included when filtering by session creation date
   */
  async getMostCommonRecipient(startDate?: string, endDate?: string): Promise<string | null> {
    console.log('[ChatStatsService] 👤 getMostCommonRecipient - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('recipient')
      .not('recipient', 'is', null);

    // Filter by session activity date (not preferences.created_at)
    // If no filters, get all preferences
    if (!startDate && !endDate) {
      console.log('[ChatStatsService] ℹ️ Sin filtros de fecha - obteniendo todas las preferencias');
    } else {
      // Get session IDs for sessions with activity in the date range
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters, get all
      } else if (sessionIds.length === 0) {
        // No sessions in range, return null
        console.log('[ChatStatsService] ⚠️ No hay sesiones en el rango de fechas');
        return null;
      } else {
        query = query.in('session_id', sessionIds);
        console.log('[ChatStatsService] 📅 Filtrando preferencias por', sessionIds.length, 'session IDs');
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting most common recipient:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('[ChatStatsService] ⚠️ No se encontraron preferencias en BD');
      return null;
    }

    console.log('[ChatStatsService] 📊 Preferencias obtenidas de BD:', data.length, 'registros');

    const counts = data.reduce((acc, pref) => {
      const recipient = pref.recipient;
      if (recipient) {
        acc[recipient] = (acc[recipient] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const result = mostCommon ? mostCommon[0] : null;
    console.log('[ChatStatsService] ✅ Destinatario más común:', result, counts);
    return result;
  }

  /**
   * Get most common age
   * Filters by session activity date (created_at or completed_at) instead of preferences.created_at
   */
  async getMostCommonAge(startDate?: string, endDate?: string): Promise<string | null> {
    console.log('[ChatStatsService] 👤 getMostCommonAge - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('age, child_age')
      .or('age.not.is.null,child_age.not.is.null');

    // Filter by session activity date
    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters, get all
      } else if (sessionIds.length === 0) {
        console.log('[ChatStatsService] ⚠️ No hay sesiones en el rango de fechas');
        return null;
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting most common age:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('[ChatStatsService] ⚠️ No se encontraron preferencias en BD');
      return null;
    }

    console.log('[ChatStatsService] 📊 Preferencias obtenidas de BD:', data.length, 'registros');

    const counts = data.reduce((acc, pref) => {
      const age = pref.age || pref.child_age;
      if (age) {
        acc[age] = (acc[age] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const result = mostCommon ? mostCommon[0] : null;
    console.log('[ChatStatsService] ✅ Edad más común:', result);
    return result;
  }

  /**
   * Get most common players preference
   * Filters by session activity date (created_at or completed_at) instead of preferences.created_at
   */
  async getMostCommonPlayers(startDate?: string, endDate?: string): Promise<string | null> {
    console.log('[ChatStatsService] 👤 getMostCommonPlayers - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('players')
      .not('players', 'is', null);

    // Filter by session activity date
    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters, get all
      } else if (sessionIds.length === 0) {
        console.log('[ChatStatsService] ⚠️ No hay sesiones en el rango de fechas');
        return null;
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting most common players:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('[ChatStatsService] ⚠️ No se encontraron preferencias en BD');
      return null;
    }

    console.log('[ChatStatsService] 📊 Preferencias obtenidas de BD:', data.length, 'registros');

    const counts: Record<string, number> = {};
    data.forEach((pref) => {
      if (pref.players) {
        const players = Array.isArray(pref.players) ? pref.players : [pref.players];
        players.forEach((player) => {
          if (player && typeof player === 'string') {
            counts[player] = (counts[player] || 0) + 1;
          }
        });
      }
    });

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const result = mostCommon ? mostCommon[0] : null;
    console.log('[ChatStatsService] ✅ Jugadores más común:', result);
    return result;
  }

  /**
   * Get most common duration preference
   * Filters by session activity date (created_at or completed_at) instead of preferences.created_at
   */
  async getMostCommonDuration(startDate?: string, endDate?: string): Promise<string | null> {
    console.log('[ChatStatsService] 👤 getMostCommonDuration - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('duration')
      .not('duration', 'is', null);

    // Filter by session activity date
    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters, get all
      } else if (sessionIds.length === 0) {
        console.log('[ChatStatsService] ⚠️ No hay sesiones en el rango de fechas');
        return null;
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting most common duration:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('[ChatStatsService] ⚠️ No se encontraron preferencias en BD');
      return null;
    }

    console.log('[ChatStatsService] 📊 Preferencias obtenidas de BD:', data.length, 'registros');

    const counts: Record<string, number> = {};
    data.forEach((pref) => {
      if (pref.duration) {
        const durations = Array.isArray(pref.duration) ? pref.duration : [pref.duration];
        durations.forEach((duration) => {
          if (duration && typeof duration === 'string') {
            counts[duration] = (counts[duration] || 0) + 1;
          }
        });
      }
    });

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const result = mostCommon ? mostCommon[0] : null;
    console.log('[ChatStatsService] ✅ Duración más común:', result);
    return result;
  }

  /**
   * Get most common budget preference
   * Filters by session activity date (created_at or completed_at) instead of preferences.created_at
   */
  async getMostCommonBudget(startDate?: string, endDate?: string): Promise<string | null> {
    console.log('[ChatStatsService] 👤 getMostCommonBudget - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('budget')
      .not('budget', 'is', null);

    // Filter by session activity date
    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters, get all
      } else if (sessionIds.length === 0) {
        console.log('[ChatStatsService] ⚠️ No hay sesiones en el rango de fechas');
        return null;
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting most common budget:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('[ChatStatsService] ⚠️ No se encontraron preferencias en BD');
      return null;
    }

    console.log('[ChatStatsService] 📊 Preferencias obtenidas de BD:', data.length, 'registros');

    const counts: Record<string, number> = {};
    data.forEach((pref) => {
      if (pref.budget) {
        const budgets = Array.isArray(pref.budget) ? pref.budget : [pref.budget];
        budgets.forEach((budget) => {
          if (budget) {
            const budgetStr = typeof budget === 'string' ? budget : String(budget);
            counts[budgetStr] = (counts[budgetStr] || 0) + 1;
          }
        });
      }
    });

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const result = mostCommon ? mostCommon[0] : null;
    console.log('[ChatStatsService] ✅ Presupuesto más común:', result);
    return result;
  }

  /**
   * Get recipient distribution (all values with counts)
   */
  async getRecipientDistribution(startDate?: string, endDate?: string): Promise<Array<{ name: string; value: number }>> {
    console.log('[ChatStatsService] 📊 getRecipientDistribution - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('recipient')
      .not('recipient', 'is', null);

    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters
      } else if (sessionIds.length === 0) {
        return [];
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return [];
    }

    const counts = data.reduce((acc, pref) => {
      const recipient = pref.recipient;
      if (recipient) {
        acc[recipient] = (acc[recipient] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    return Object.entries(counts)
      .map(([name, count]) => ({ name, value: count }))
      .sort((a, b) => b.value - a.value);
  }

  /**
   * Get age distribution (all values with counts)
   */
  async getAgeDistribution(startDate?: string, endDate?: string): Promise<Array<{ name: string; value: number }>> {
    console.log('[ChatStatsService] 📊 getAgeDistribution - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('age, child_age')
      .or('age.not.is.null,child_age.not.is.null');

    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters
      } else if (sessionIds.length === 0) {
        return [];
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return [];
    }

    const counts = data.reduce((acc, pref) => {
      const age = pref.age || pref.child_age;
      if (age) {
        acc[age] = (acc[age] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }

  /**
   * Get players distribution (all values with counts)
   */
  async getPlayersDistribution(startDate?: string, endDate?: string): Promise<Array<{ name: string; value: number }>> {
    console.log('[ChatStatsService] 📊 getPlayersDistribution - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('players')
      .not('players', 'is', null);

    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters
      } else if (sessionIds.length === 0) {
        return [];
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return [];
    }

    const counts: Record<string, number> = {};
    data.forEach((pref) => {
      if (pref.players) {
        const players = Array.isArray(pref.players) ? pref.players : [pref.players];
        players.forEach((player) => {
          if (player && typeof player === 'string') {
            counts[player] = (counts[player] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }

  /**
   * Get duration distribution (all values with counts)
   */
  async getDurationDistribution(startDate?: string, endDate?: string): Promise<Array<{ name: string; value: number }>> {
    console.log('[ChatStatsService] 📊 getDurationDistribution - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('duration')
      .not('duration', 'is', null);

    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters
      } else if (sessionIds.length === 0) {
        return [];
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return [];
    }

    const counts: Record<string, number> = {};
    data.forEach((pref) => {
      if (pref.duration) {
        const durations = Array.isArray(pref.duration) ? pref.duration : [pref.duration];
        durations.forEach((duration) => {
          if (duration && typeof duration === 'string') {
            counts[duration] = (counts[duration] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }

  /**
   * Get budget distribution (all values with counts)
   */
  async getBudgetDistribution(startDate?: string, endDate?: string): Promise<Array<{ name: string; value: number }>> {
    console.log('[ChatStatsService] 📊 getBudgetDistribution - Filtros:', { startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_preferences')
      .select('budget')
      .not('budget', 'is', null);

    if (startDate || endDate) {
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters
      } else if (sessionIds.length === 0) {
        return [];
      } else {
        query = query.in('session_id', sessionIds);
      }
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return [];
    }

    const counts: Record<string, number> = {};
    data.forEach((pref) => {
      if (pref.budget) {
        const budgets = Array.isArray(pref.budget) ? pref.budget : [pref.budget];
        budgets.forEach((budget) => {
          if (budget && typeof budget === 'string') {
            counts[budget] = (counts[budget] || 0) + 1;
          }
        });
      }
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }

  /**
   * Get top recommended games
   * Filters by session activity date (created_at or completed_at) instead of recommendations.created_at
   * This ensures recommendations are included when filtering by session creation date
   */
  async getTopRecommendedGames(
    limit: number = 10,
    startDate?: string,
    endDate?: string
  ): Promise<Array<{ gameName: string; count: number }>> {
    console.log('[ChatStatsService] 🎮 getTopRecommendedGames - Parámetros:', { limit, startDate, endDate });
    
    let query = this.supabaseClient
      .from('chat_recommendations')
      .select('game_names');

    // Filter by session activity date (not recommendations.created_at)
    // If no filters, get all recommendations
    if (!startDate && !endDate) {
      console.log('[ChatStatsService] ℹ️ Sin filtros de fecha - obteniendo todas las recomendaciones');
    } else {
      // Get session IDs for sessions with activity in the date range
      const sessionIds = await this.getSessionIdsInRange(startDate, endDate);
      if (sessionIds === null) {
        // No filters, get all
      } else if (sessionIds.length === 0) {
        // No sessions in range, return empty array
        console.log('[ChatStatsService] ⚠️ No hay sesiones en el rango de fechas');
        return [];
      } else {
        query = query.in('session_id', sessionIds);
        console.log('[ChatStatsService] 📅 Filtrando recomendaciones por', sessionIds.length, 'session IDs');
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error('[ChatStatsService] ❌ Error getting top recommended games:', error);
      return [];
    }

    if (!data || data.length === 0) {
      console.log('[ChatStatsService] ⚠️ No se encontraron recomendaciones en BD');
      return [];
    }

    console.log('[ChatStatsService] 📊 Recomendaciones obtenidas de BD:', data.length, 'registros');

    const counts: Record<string, number> = {};
    data.forEach((rec) => {
      if (rec.game_names && Array.isArray(rec.game_names)) {
        rec.game_names.forEach((gameName: any) => {
          if (typeof gameName === 'string') {
            counts[gameName] = (counts[gameName] || 0) + 1;
          }
        });
      }
    });

    const result = Object.entries(counts)
      .map(([gameName, count]) => ({ gameName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
    
    console.log('[ChatStatsService] ✅ Top juegos recomendados:', result.length, 'juegos');
    console.log('[ChatStatsService] 📋 Detalle top juegos:', result);

    return result;
  }

  /**
   * Get all statistics
   */
  async getAllStats(startDate?: string, endDate?: string): Promise<ChatStats> {
    console.log('[ChatStatsService] 🚀 getAllStats - Iniciando con filtros:', { startDate, endDate });
    
    // If no dates provided, use default 30 days for date range views
    const daysForDateRange = !startDate && !endDate ? 30 : undefined;
    console.log('[ChatStatsService] 📅 Días para rango de fechas:', daysForDateRange);
    
    console.log('[ChatStatsService] ⚡ Ejecutando todas las consultas en paralelo...');
    const [
      totalSessions,
      totalMessages,
      completedSessions,
      sessionsByDate,
      messagesByDate,
      mostCommonRecipient,
      mostCommonAge,
      mostCommonPlayers,
      mostCommonDuration,
      mostCommonBudget,
      topRecommendedGames,
      recipientDistribution,
      ageDistribution,
      playersDistribution,
      durationDistribution,
      budgetDistribution,
    ] = await Promise.all([
      this.getTotalSessions(startDate, endDate),
      this.getTotalMessages(startDate, endDate),
      this.getCompletedSessions(startDate, endDate),
      this.getSessionsByDateRange(daysForDateRange, startDate, endDate),
      this.getMessagesByDateRange(daysForDateRange, startDate, endDate),
      this.getMostCommonRecipient(startDate, endDate),
      this.getMostCommonAge(startDate, endDate),
      this.getMostCommonPlayers(startDate, endDate),
      this.getMostCommonDuration(startDate, endDate),
      this.getMostCommonBudget(startDate, endDate),
      this.getTopRecommendedGames(10, startDate, endDate),
      this.getRecipientDistribution(startDate, endDate),
      this.getAgeDistribution(startDate, endDate),
      this.getPlayersDistribution(startDate, endDate),
      this.getDurationDistribution(startDate, endDate),
      this.getBudgetDistribution(startDate, endDate),
    ]);

    const completionRate =
      totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

    const stats = {
      totalSessions,
      totalMessages,
      completedSessions,
      completionRate: Math.round(completionRate * 100) / 100,
      sessionsByDate,
      messagesByDate,
      mostCommonRecipient,
      mostCommonAge,
      mostCommonPlayers,
      mostCommonDuration,
      mostCommonBudget,
      topRecommendedGames,
      recipientDistribution,
      ageDistribution,
      playersDistribution,
      durationDistribution,
      budgetDistribution,
    };

    console.log('[ChatStatsService] ✅ getAllStats - Estadísticas completas:', {
      totalSessions,
      totalMessages,
      completedSessions,
      completionRate: stats.completionRate,
      sessionsByDateCount: sessionsByDate.length,
      messagesByDateCount: messagesByDate.length,
      mostCommonRecipient,
      mostCommonAge,
      mostCommonPlayers,
      mostCommonDuration,
      mostCommonBudget,
      topRecommendedGamesCount: topRecommendedGames.length,
    });

    return stats;
  }
}
