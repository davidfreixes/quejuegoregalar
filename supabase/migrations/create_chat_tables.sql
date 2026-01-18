-- Migration: Create chat data storage tables
-- Description: Tables for storing chat conversations, messages, preferences, and recommendations

-- Table: chat_sessions
-- Stores conversation session metadata with anonymous session tracking
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  context TEXT, -- Initial context from landing page ('nino', 'adolescente', 'adulto', 'familia')
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE, -- When recommendations were generated
  message_count INTEGER DEFAULT 0
);

-- Table: chat_messages
-- Stores all messages from conversations in real-time
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL REFERENCES public.chat_sessions(session_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  question_type TEXT, -- Type of question if applicable (recipient, players, duration, etc.)
  message_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: chat_preferences
-- Stores extracted user preferences when recommendations are generated
CREATE TABLE IF NOT EXISTS public.chat_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL REFERENCES public.chat_sessions(session_id) ON DELETE CASCADE,
  recipient TEXT,
  child_age TEXT,
  age TEXT,
  players JSONB, -- Array of player preferences
  duration JSONB, -- Array of duration preferences
  experience TEXT,
  feeling JSONB, -- Array of feeling preferences
  theme JSONB, -- Array of theme preferences
  budget JSONB, -- Budget preferences (can be string or array)
  additional TEXT, -- Additional information provided
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: chat_recommendations
-- Stores final game recommendations for each session
CREATE TABLE IF NOT EXISTS public.chat_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL REFERENCES public.chat_sessions(session_id) ON DELETE CASCADE,
  game_names JSONB NOT NULL, -- Array of recommended game names
  products JSONB NOT NULL, -- Full product data (ASIN, title, price, etc.)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_chat_sessions_session_id ON public.chat_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_created_at ON public.chat_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_completed_at ON public.chat_sessions(completed_at);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON public.chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON public.chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_order ON public.chat_messages(session_id, message_order);

CREATE INDEX IF NOT EXISTS idx_chat_preferences_session_id ON public.chat_preferences(session_id);

CREATE INDEX IF NOT EXISTS idx_chat_recommendations_session_id ON public.chat_recommendations(session_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_chat_sessions_updated_at
  BEFORE UPDATE ON public.chat_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS) - Allow anonymous access for now
-- You can modify these policies later if you need authentication
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow anonymous insert, select, update
-- These policies allow anyone to insert/select/update their own session data
-- Adjust these if you implement user authentication later

-- Chat Sessions Policies
CREATE POLICY "Allow anonymous insert on chat_sessions"
  ON public.chat_sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on chat_sessions"
  ON public.chat_sessions FOR SELECT
  USING (true);

CREATE POLICY "Allow anonymous update on chat_sessions"
  ON public.chat_sessions FOR UPDATE
  USING (true);

-- Chat Messages Policies
CREATE POLICY "Allow anonymous insert on chat_messages"
  ON public.chat_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on chat_messages"
  ON public.chat_messages FOR SELECT
  USING (true);

-- Chat Preferences Policies
CREATE POLICY "Allow anonymous insert on chat_preferences"
  ON public.chat_preferences FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on chat_preferences"
  ON public.chat_preferences FOR SELECT
  USING (true);

CREATE POLICY "Allow anonymous update on chat_preferences"
  ON public.chat_preferences FOR UPDATE
  USING (true);

-- Chat Recommendations Policies
CREATE POLICY "Allow anonymous insert on chat_recommendations"
  ON public.chat_recommendations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on chat_recommendations"
  ON public.chat_recommendations FOR SELECT
  USING (true);
