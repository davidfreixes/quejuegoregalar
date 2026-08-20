-- Migration: Atomic session upsert and message counter
--
-- Dos condiciones de carrera en ChatSessionsService:
--
--  1. createOrUpdateSession hacía SELECT y luego INSERT. Dos peticiones
--     simultáneas con el mismo session_id veían ambas "no existe" e intentaban
--     insertar, y la segunda chocaba con el índice único de session_id.
--
--  2. incrementMessageCount leía message_count, sumaba 1 y escribía. Con
--     mensajes concurrentes se perdían incrementos y el contador quedaba corto,
--     lo que además falseaba las estadísticas del panel.
--
-- Se resuelven en la base de datos, que es donde se puede garantizar
-- atomicidad.

-- Crea la sesión o actualiza su marca de tiempo, en una sola sentencia.
CREATE OR REPLACE FUNCTION public.upsert_chat_session(
  p_session_id TEXT,
  p_context TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO public.chat_sessions (session_id, context, message_count)
  VALUES (p_session_id, p_context, 0)
  ON CONFLICT (session_id) DO UPDATE
    SET updated_at = NOW(),
        -- No se sobrescribe el contexto original con NULL: el contexto solo
        -- llega en la primera petición, desde la landing.
        context = COALESCE(EXCLUDED.context, public.chat_sessions.context);
$$;

COMMENT ON FUNCTION public.upsert_chat_session(TEXT, TEXT) IS
  'Crea o refresca una sesión de chat de forma atómica. Sustituye al patrón SELECT-then-INSERT, que colisionaba con peticiones concurrentes.';

-- Incremento atómico del contador de mensajes.
CREATE OR REPLACE FUNCTION public.increment_chat_message_count(
  p_session_id TEXT,
  p_delta INTEGER DEFAULT 1
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_count INTEGER;
BEGIN
  UPDATE public.chat_sessions
  SET message_count = COALESCE(message_count, 0) + p_delta
  WHERE session_id = p_session_id
  RETURNING message_count INTO new_count;

  RETURN COALESCE(new_count, 0);
END;
$$;

COMMENT ON FUNCTION public.increment_chat_message_count(TEXT, INTEGER) IS
  'Incrementa message_count en una sola sentencia. Sustituye al read-modify-write, que perdía incrementos con mensajes concurrentes.';

-- Solo el rol de servicio debe poder invocarlas.
REVOKE ALL ON FUNCTION public.upsert_chat_session(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.upsert_chat_session(TEXT, TEXT) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_chat_message_count(TEXT, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.increment_chat_message_count(TEXT, INTEGER) FROM anon, authenticated;
