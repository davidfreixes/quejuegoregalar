export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      board_games: {
        Row: {
          abstracts_rank: number | null
          average: number | null
          bayesaverage: number | null
          cgs_rank: number | null
          childrensgames_rank: number | null
          created_at: string | null
          familygames_rank: number | null
          id: number
          is_expansion: boolean | null
          name: string
          partygames_rank: number | null
          rank: number | null
          strategygames_rank: number | null
          thematic_rank: number | null
          updated_at: string | null
          usersrated: number | null
          wargames_rank: number | null
          yearpublished: number | null
        }
        Insert: {
          abstracts_rank?: number | null
          average?: number | null
          bayesaverage?: number | null
          cgs_rank?: number | null
          childrensgames_rank?: number | null
          created_at?: string | null
          familygames_rank?: number | null
          id?: number
          is_expansion?: boolean | null
          name: string
          partygames_rank?: number | null
          rank?: number | null
          strategygames_rank?: number | null
          thematic_rank?: number | null
          updated_at?: string | null
          usersrated?: number | null
          wargames_rank?: number | null
          yearpublished?: number | null
        }
        Update: {
          abstracts_rank?: number | null
          average?: number | null
          bayesaverage?: number | null
          cgs_rank?: number | null
          childrensgames_rank?: number | null
          created_at?: string | null
          familygames_rank?: number | null
          id?: number
          is_expansion?: boolean | null
          name?: string
          partygames_rank?: number | null
          rank?: number | null
          strategygames_rank?: number | null
          thematic_rank?: number | null
          updated_at?: string | null
          usersrated?: number | null
          wargames_rank?: number | null
          yearpublished?: number | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          message_order: number
          question_type: string | null
          role: string
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          message_order: number
          question_type?: string | null
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          message_order?: number
          question_type?: string | null
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["session_id"]
          },
        ]
      }
      chat_preferences: {
        Row: {
          additional: string | null
          age: string | null
          budget: Json | null
          child_age: string | null
          created_at: string | null
          duration: Json | null
          experience: string | null
          feeling: Json | null
          id: string
          players: Json | null
          recipient: string | null
          session_id: string
          theme: Json | null
        }
        Insert: {
          additional?: string | null
          age?: string | null
          budget?: Json | null
          child_age?: string | null
          created_at?: string | null
          duration?: Json | null
          experience?: string | null
          feeling?: Json | null
          id?: string
          players?: Json | null
          recipient?: string | null
          session_id: string
          theme?: Json | null
        }
        Update: {
          additional?: string | null
          age?: string | null
          budget?: Json | null
          child_age?: string | null
          created_at?: string | null
          duration?: Json | null
          experience?: string | null
          feeling?: Json | null
          id?: string
          players?: Json | null
          recipient?: string | null
          session_id?: string
          theme?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_preferences_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "chat_sessions"
            referencedColumns: ["session_id"]
          },
        ]
      }
      chat_recommendations: {
        Row: {
          created_at: string | null
          game_names: Json
          id: string
          products: Json
          session_id: string
        }
        Insert: {
          created_at?: string | null
          game_names: Json
          id?: string
          products: Json
          session_id: string
        }
        Update: {
          created_at?: string | null
          game_names?: Json
          id?: string
          products?: Json
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_recommendations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "chat_sessions"
            referencedColumns: ["session_id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          completed_at: string | null
          context: string | null
          created_at: string | null
          id: string
          message_count: number | null
          session_id: string
          updated_at: string | null
        }
        Insert: {
          completed_at?: string | null
          context?: string | null
          created_at?: string | null
          id?: string
          message_count?: number | null
          session_id: string
          updated_at?: string | null
        }
        Update: {
          completed_at?: string | null
          context?: string | null
          created_at?: string | null
          id?: string
          message_count?: number | null
          session_id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      chat_messages_by_date: {
        Args: { p_end?: string; p_start?: string }
        Returns: {
          count: number
          date: string
        }[]
      }
      chat_sessions_by_date: {
        Args: { p_end?: string; p_start?: string }
        Returns: {
          count: number
          date: string
        }[]
      }
      increment_chat_message_count: {
        Args: { p_delta?: number; p_session_id: string }
        Returns: number
      }
      purge_expired_chat_sessions: { Args: never; Returns: number }
      upsert_chat_session: {
        Args: { p_context?: string; p_session_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
  | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
  : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
  ? R
  : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
    DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] &
    DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
  ? R
  : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema["Tables"]
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Insert: infer I
  }
  ? I
  : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Insert: infer I
  }
  ? I
  : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema["Tables"]
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Update: infer U
  }
  ? U
  : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Update: infer U
  }
  ? U
  : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
  | keyof DefaultSchema["Enums"]
  | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
  : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
  | keyof DefaultSchema["CompositeTypes"]
  | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
  : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
