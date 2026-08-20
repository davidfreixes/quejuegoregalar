-- Migration: Lock down RLS on chat tables
--
-- create_chat_tables.sql enabled RLS on the four chat tables and then opened
-- `USING (true)` policies for anonymous SELECT and UPDATE. Because
-- NEXT_PUBLIC_SUPABASE_ANON_KEY ships in the browser bundle, anyone could read
-- every user's conversations, preferences and recommendations, and overwrite
-- other people's sessions.
--
-- Those policies were never needed: every write path goes through
-- getSupabaseAdminClient() (service role), which bypasses RLS by design.
--
-- With RLS enabled and no policies, the anon role is denied by default.

DROP POLICY IF EXISTS "Allow anonymous insert on chat_sessions" ON public.chat_sessions;
DROP POLICY IF EXISTS "Allow anonymous select on chat_sessions" ON public.chat_sessions;
DROP POLICY IF EXISTS "Allow anonymous update on chat_sessions" ON public.chat_sessions;

DROP POLICY IF EXISTS "Allow anonymous insert on chat_messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Allow anonymous select on chat_messages" ON public.chat_messages;

DROP POLICY IF EXISTS "Allow anonymous insert on chat_preferences" ON public.chat_preferences;
DROP POLICY IF EXISTS "Allow anonymous select on chat_preferences" ON public.chat_preferences;
DROP POLICY IF EXISTS "Allow anonymous update on chat_preferences" ON public.chat_preferences;

DROP POLICY IF EXISTS "Allow anonymous insert on chat_recommendations" ON public.chat_recommendations;
DROP POLICY IF EXISTS "Allow anonymous select on chat_recommendations" ON public.chat_recommendations;

-- Belt and braces: even with no policies, revoke the table grants that
-- PostgREST relies on to expose these tables to the anon/authenticated roles.
REVOKE ALL ON public.chat_sessions FROM anon, authenticated;
REVOKE ALL ON public.chat_messages FROM anon, authenticated;
REVOKE ALL ON public.chat_preferences FROM anon, authenticated;
REVOKE ALL ON public.chat_recommendations FROM anon, authenticated;

-- RLS stays enabled so the tables are never reachable without an explicit
-- policy, should a grant be reintroduced later.
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_recommendations ENABLE ROW LEVEL SECURITY;
