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
}

export class ChatStatsService {
  private supabaseClient: SupabaseClient<Database>;

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.supabaseClient = supabaseClient;
  }

  /**
   * Get total number of chat sessions
   */
  async getTotalSessions(): Promise<number> {
    const { count, error } = await this.supabaseClient
      .from('chat_sessions')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error('Error getting total sessions:', error);
      return 0;
    }

    return count || 0;
  }

  /**
   * Get total number of messages
   */
  async getTotalMessages(): Promise<number> {
    const { count, error } = await this.supabaseClient
      .from('chat_messages')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error('Error getting total messages:', error);
      return 0;
    }

    return count || 0;
  }

  /**
   * Get number of completed sessions
   */
  async getCompletedSessions(): Promise<number> {
    const { count, error } = await this.supabaseClient
      .from('chat_sessions')
      .select('*', { count: 'exact', head: true })
      .not('completed_at', 'is', null);

    if (error) {
      console.error('Error getting completed sessions:', error);
      return 0;
    }

    return count || 0;
  }

  /**
   * Get sessions grouped by date
   */
  async getSessionsByDateRange(days: number = 30): Promise<
    Array<{ date: string; count: number }>
  > {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await this.supabaseClient
      .from('chat_sessions')
      .select('created_at')
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error getting sessions by date:', error);
      return [];
    }

    // Group by date
    const grouped = (data || []).reduce((acc, session) => {
      const date = new Date(session.created_at).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([date, count]) => ({ date, count }));
  }

  /**
   * Get messages grouped by date
   */
  async getMessagesByDateRange(days: number = 30): Promise<
    Array<{ date: string; count: number }>
  > {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await this.supabaseClient
      .from('chat_messages')
      .select('created_at')
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error getting messages by date:', error);
      return [];
    }

    // Group by date
    const grouped = (data || []).reduce((acc, message) => {
      const date = new Date(message.created_at).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([date, count]) => ({ date, count }));
  }

  /**
   * Get most common recipient
   */
  async getMostCommonRecipient(): Promise<string | null> {
    const { data, error } = await this.supabaseClient
      .from('chat_preferences')
      .select('recipient')
      .not('recipient', 'is', null);

    if (error || !data) {
      console.error('Error getting most common recipient:', error);
      return null;
    }

    const counts = data.reduce((acc, pref) => {
      const recipient = pref.recipient;
      if (recipient) {
        acc[recipient] = (acc[recipient] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return mostCommon ? mostCommon[0] : null;
  }

  /**
   * Get most common age
   */
  async getMostCommonAge(): Promise<string | null> {
    const { data, error } = await this.supabaseClient
      .from('chat_preferences')
      .select('age, child_age')
      .or('age.not.is.null,child_age.not.is.null');

    if (error || !data) {
      console.error('Error getting most common age:', error);
      return null;
    }

    const counts = data.reduce((acc, pref) => {
      const age = pref.age || pref.child_age;
      if (age) {
        acc[age] = (acc[age] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return mostCommon ? mostCommon[0] : null;
  }

  /**
   * Get most common players preference
   */
  async getMostCommonPlayers(): Promise<string | null> {
    const { data, error } = await this.supabaseClient
      .from('chat_preferences')
      .select('players')
      .not('players', 'is', null);

    if (error || !data) {
      console.error('Error getting most common players:', error);
      return null;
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

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return mostCommon ? mostCommon[0] : null;
  }

  /**
   * Get most common duration preference
   */
  async getMostCommonDuration(): Promise<string | null> {
    const { data, error } = await this.supabaseClient
      .from('chat_preferences')
      .select('duration')
      .not('duration', 'is', null);

    if (error || !data) {
      console.error('Error getting most common duration:', error);
      return null;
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

    const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return mostCommon ? mostCommon[0] : null;
  }

  /**
   * Get most common budget preference
   */
  async getMostCommonBudget(): Promise<string | null> {
    const { data, error } = await this.supabaseClient
      .from('chat_preferences')
      .select('budget')
      .not('budget', 'is', null);

    if (error || !data) {
      console.error('Error getting most common budget:', error);
      return null;
    }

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
    return mostCommon ? mostCommon[0] : null;
  }

  /**
   * Get top recommended games
   */
  async getTopRecommendedGames(limit: number = 10): Promise<
    Array<{ gameName: string; count: number }>
  > {
    const { data, error } = await this.supabaseClient
      .from('chat_recommendations')
      .select('game_names');

    if (error || !data) {
      console.error('Error getting top recommended games:', error);
      return [];
    }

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

    return Object.entries(counts)
      .map(([gameName, count]) => ({ gameName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  /**
   * Get all statistics
   */
  async getAllStats(): Promise<ChatStats> {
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
    ] = await Promise.all([
      this.getTotalSessions(),
      this.getTotalMessages(),
      this.getCompletedSessions(),
      this.getSessionsByDateRange(30),
      this.getMessagesByDateRange(30),
      this.getMostCommonRecipient(),
      this.getMostCommonAge(),
      this.getMostCommonPlayers(),
      this.getMostCommonDuration(),
      this.getMostCommonBudget(),
      this.getTopRecommendedGames(10),
    ]);

    const completionRate =
      totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

    return {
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
    };
  }
}
