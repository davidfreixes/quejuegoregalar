-- Migration: Retention policy for chat data
--
-- La política de privacidad declara un plazo de conservación de 12 meses para
-- las conversaciones del recomendador (principio de limitación del plazo de
-- conservación, art. 5.1.e RGPD). Sin un borrado efectivo, ese plazo declarado
-- no se cumple.
--
-- chat_messages, chat_preferences y chat_recommendations tienen ON DELETE
-- CASCADE sobre chat_sessions.session_id, así que basta con borrar las sesiones.

CREATE OR REPLACE FUNCTION public.purge_expired_chat_sessions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count integer;
BEGIN
  -- Se usa updated_at (última actividad), no created_at: una conversación
  -- retomada meses después reinicia su plazo.
  WITH removed AS (
    DELETE FROM public.chat_sessions
    WHERE COALESCE(updated_at, created_at) < NOW() - INTERVAL '12 months'
    RETURNING 1
  )
  SELECT COUNT(*) INTO deleted_count FROM removed;

  RAISE NOTICE 'purge_expired_chat_sessions: % sesiones suprimidas', deleted_count;
  RETURN deleted_count;
END;
$$;

COMMENT ON FUNCTION public.purge_expired_chat_sessions() IS
  'Suprime las sesiones de chat sin actividad en los últimos 12 meses, junto con sus mensajes, preferencias y recomendaciones (ON DELETE CASCADE). Plazo declarado en /legal/privacidad.';

-- La función no debe poder invocarse desde el cliente.
REVOKE ALL ON FUNCTION public.purge_expired_chat_sessions() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purge_expired_chat_sessions() FROM anon, authenticated;

-- ⚠️ PASO MANUAL PENDIENTE: programar la ejecución.
--
-- Opción A (recomendada) — pg_cron desde el panel de Supabase:
--   Database > Extensions > activar «pg_cron», y después:
--
--   select cron.schedule(
--     'purge-expired-chat-sessions',
--     '0 4 1 * *',                      -- día 1 de cada mes a las 04:00 UTC
--     $$ select public.purge_expired_chat_sessions(); $$
--   );
--
-- Opción B — una Scheduled Function de Supabase, o un cron de Vercel que llame
-- a un endpoint protegido que ejecute el RPC con la clave de servicio.
--
-- Sin este paso la función existe pero no se ejecuta nunca, y el plazo de
-- conservación de la política de privacidad no se cumple.
