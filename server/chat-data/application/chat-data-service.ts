import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@lib/db/types';
import { SupabaseService } from '@lib/db/supabase-service';
import {
  CreateSessionDTO,
  UpdateSessionDTO,
  SaveMessageDTO,
  SaveManyMessagesDTO,
  SavePreferencesDTO,
  SaveRecommendationsDTO,
  ChatPreferences,
} from '../domain/chat-data-dto';

/**
 * Service for managing chat sessions
 * Extends SupabaseService for chat_sessions table operations
 */
export class ChatSessionsService extends SupabaseService<'chat_sessions'> {
  constructor(supabaseClient: SupabaseClient<Database>) {
    super('chat_sessions', supabaseClient);
  }

  /**
   * Create or update a chat session
   * If session exists, it updates updated_at; if not, creates new one
   */
  async createOrUpdateSession(sessionId: string, context?: string | null) {
    // First, try to get existing session
    const existing = await this.get({
      filters: [{ column: 'session_id', operator: 'eq', value: sessionId }],
    });

    if (existing.data) {
      // Session exists, update it
      return this.update(
        {
          context: context ?? undefined,
          updated_at: new Date().toISOString(),
        },
        {
          filters: [{ column: 'session_id', operator: 'eq', value: sessionId }],
        }
      );
    } else {
      // Create new session
      return this.create({
        session_id: sessionId,
        context: context ?? null,
        message_count: 0,
      });
    }
  }

  /**
   * Mark session as completed
   */
  async markSessionCompleted(sessionId: string) {
    return this.update(
      {
        completed_at: new Date().toISOString(),
      },
      {
        filters: [{ column: 'session_id', operator: 'eq', value: sessionId }],
      }
    );
  }

  /**
   * Get current message count for a session
   * More efficient than counting messages - uses the cached count in the session
   */
  async getMessageCount(sessionId: string): Promise<number> {
    const session = await this.get({
      filters: [{ column: 'session_id', operator: 'eq', value: sessionId }],
    });

    return (session.data?.message_count as number) || 0;
  }

  /**
   * Increment message count for a session
   */
  async incrementMessageCount(sessionId: string) {
    // Get current count
    const session = await this.get({
      filters: [{ column: 'session_id', operator: 'eq', value: sessionId }],
    });

    const currentCount = (session.data?.message_count as number) || 0;

    return this.update(
      {
        message_count: currentCount + 1,
      },
      {
        filters: [{ column: 'session_id', operator: 'eq', value: sessionId }],
      }
    );
  }
}

/**
 * Service for managing chat messages
 * Uses direct Supabase client access for batch operations
 */
export class ChatMessagesService {
  private supabaseClient: SupabaseClient<Database>;

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.supabaseClient = supabaseClient;
  }

  /**
   * Save a single message
   */
  async saveMessage(dto: SaveMessageDTO) {
    try {
      const { data, error, status } = await this.supabaseClient
        .from('chat_messages')
        .insert({
          session_id: dto.session_id,
          role: dto.role,
          content: dto.content,
          question_type: dto.question_type ?? null,
          message_order: dto.message_order,
        })
        .select()
        .single();

      if (error) {
        return {
          data: null,
          error: error.message,
          status: status || 500,
        };
      }

      return {
        data,
        error: null,
        status: status || 200,
      };
    } catch (error: any) {
      console.error('Error saving message:', error);
      return {
        data: null,
        error: error?.message || 'Unknown error',
        status: 500,
      };
    }
  }

  /**
   * Save multiple messages in batch
   */
  async saveManyMessages(dto: SaveManyMessagesDTO) {
    try {
      const messagesToInsert = dto.messages.map((msg) => ({
        session_id: dto.session_id,
        role: msg.role,
        content: msg.content,
        question_type: msg.question_type ?? null,
        message_order: msg.message_order,
      }));

      const { data, error, status } = await this.supabaseClient
        .from('chat_messages')
        .insert(messagesToInsert)
        .select();

      if (error) {
        return {
          data: null,
          error: error.message,
          status: status || 500,
        };
      }

      return {
        data,
        error: null,
        status: status || 200,
      };
    } catch (error: any) {
      console.error('Error saving many messages:', error);
      return {
        data: null,
        error: error?.message || 'Unknown error',
        status: 500,
      };
    }
  }
}

/**
 * Service for managing chat preferences
 * Uses direct Supabase client access for upsert operations
 */
export class ChatPreferencesService {
  private supabaseClient: SupabaseClient<Database>;

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.supabaseClient = supabaseClient;
  }

  /**
   * Save preferences (upsert - insert or update)
   */
  async savePreferences(dto: SavePreferencesDTO) {
    try {
      // Convert preferences to match DB schema (arrays to JSONB)
      const preferencesData: any = {
        session_id: dto.session_id,
        recipient: dto.recipient ?? null,
        child_age: dto.child_age ?? null,
        age: dto.age ?? null,
        additional: dto.additional ?? null,
      };

      // Convert arrays to JSONB for multi-value fields
      if (dto.players !== undefined) {
        preferencesData.players = Array.isArray(dto.players)
          ? dto.players
          : dto.players
          ? [dto.players]
          : null;
      }

      if (dto.duration !== undefined) {
        preferencesData.duration = Array.isArray(dto.duration)
          ? dto.duration
          : dto.duration
          ? [dto.duration]
          : null;
      }

      if (dto.experience !== undefined) {
        preferencesData.experience = Array.isArray(dto.experience)
          ? dto.experience
          : dto.experience
          ? dto.experience
          : null;
      }

      if (dto.feeling !== undefined) {
        preferencesData.feeling = Array.isArray(dto.feeling)
          ? dto.feeling
          : dto.feeling
          ? [dto.feeling]
          : null;
      }

      if (dto.theme !== undefined) {
        preferencesData.theme = Array.isArray(dto.theme)
          ? dto.theme
          : dto.theme
          ? [dto.theme]
          : null;
      }

      if (dto.budget !== undefined) {
        preferencesData.budget = Array.isArray(dto.budget)
          ? dto.budget
          : dto.budget
          ? dto.budget
          : null;
      }

      // Use upsert to insert or update
      const { data, error, status } = await this.supabaseClient
        .from('chat_preferences')
        .upsert(preferencesData, {
          onConflict: 'session_id',
        })
        .select()
        .single();

      if (error) {
        return {
          data: null,
          error: error.message,
          status: status || 500,
        };
      }

      return {
        data,
        error: null,
        status: status || 200,
      };
    } catch (error: any) {
      console.error('Error saving preferences:', error);
      return {
        data: null,
        error: error?.message || 'Unknown error',
        status: 500,
      };
    }
  }
}

/**
 * Service for managing chat recommendations
 * Uses direct Supabase client access for upsert operations
 */
export class ChatRecommendationsService {
  private supabaseClient: SupabaseClient<Database>;

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.supabaseClient = supabaseClient;
  }

  /**
   * Save recommendations (upsert - insert or update)
   */
  async saveRecommendations(dto: SaveRecommendationsDTO) {
    try {
      const { data, error, status } = await this.supabaseClient
        .from('chat_recommendations')
        .upsert(
          {
            session_id: dto.session_id,
            game_names: dto.game_names,
            products: dto.products,
          },
          {
            onConflict: 'session_id',
          }
        )
        .select()
        .single();

      if (error) {
        return {
          data: null,
          error: error.message,
          status: status || 500,
        };
      }

      return {
        data,
        error: null,
        status: status || 200,
      };
    } catch (error: any) {
      console.error('Error saving recommendations:', error);
      return {
        data: null,
        error: error?.message || 'Unknown error',
        status: 500,
      };
    }
  }
}

/**
 * Main Chat Data Service - aggregates all chat data services
 */
export class ChatDataService {
  public sessions: ChatSessionsService;
  public messages: ChatMessagesService;
  public preferences: ChatPreferencesService;
  public recommendations: ChatRecommendationsService;

  constructor(supabaseClient: SupabaseClient<Database>) {
    this.sessions = new ChatSessionsService(supabaseClient);
    this.messages = new ChatMessagesService(supabaseClient);
    this.preferences = new ChatPreferencesService(supabaseClient);
    this.recommendations = new ChatRecommendationsService(supabaseClient);
  }
}
