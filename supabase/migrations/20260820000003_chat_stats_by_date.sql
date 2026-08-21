-- Migration: Date aggregations for the chat stats dashboard
--
-- getSessionsByDateRange y getMessagesByDateRange traían TODAS las filas del
-- rango con .select('created_at') y las agrupaban por fecha en JavaScript.
--
-- PostgREST limita la respuesta a 1.000 filas por defecto cuando no se pide un
-- rango explícito. A partir de 1.000 sesiones o mensajes, el panel empezaría a
-- mostrar cifras incompletas sin ningún error: los números simplemente serían
-- más bajos de lo real.
--
-- Agrupar en SQL elimina el problema y devuelve unas pocas decenas de filas en
-- lugar de miles.
--
-- Las fechas se truncan en UTC, igual que hacía el código anterior con
-- toISOString().split('T')[0], para que el panel no cambie de comportamiento.

CREATE OR REPLACE FUNCTION public.chat_sessions_by_date(
  p_start TIMESTAMPTZ DEFAULT NULL,
  p_end   TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (date TEXT, count BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    to_char(date_trunc('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS date,
    COUNT(*) AS count
  FROM public.chat_sessions
  WHERE (p_start IS NULL OR created_at >= p_start)
    AND (p_end   IS NULL OR created_at <  p_end)
  GROUP BY 1
  ORDER BY 1;
$$;

COMMENT ON FUNCTION public.chat_sessions_by_date(TIMESTAMPTZ, TIMESTAMPTZ) IS
  'Sesiones agrupadas por día (UTC). Sustituye a la agregación en JS, que se truncaba al límite de 1.000 filas de PostgREST.';

CREATE OR REPLACE FUNCTION public.chat_messages_by_date(
  p_start TIMESTAMPTZ DEFAULT NULL,
  p_end   TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (date TEXT, count BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    to_char(date_trunc('day', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS date,
    COUNT(*) AS count
  FROM public.chat_messages
  WHERE (p_start IS NULL OR created_at >= p_start)
    AND (p_end   IS NULL OR created_at <  p_end)
  GROUP BY 1
  ORDER BY 1;
$$;

COMMENT ON FUNCTION public.chat_messages_by_date(TIMESTAMPTZ, TIMESTAMPTZ) IS
  'Mensajes agrupados por día (UTC). Sustituye a la agregación en JS, que se truncaba al límite de 1.000 filas de PostgREST.';

-- Solo el rol de servicio: el panel las consume desde /api/chat/stats, que ya
-- comprueba que quien llama es administrador.
REVOKE ALL ON FUNCTION public.chat_sessions_by_date(TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.chat_sessions_by_date(TIMESTAMPTZ, TIMESTAMPTZ) FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.chat_messages_by_date(TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.chat_messages_by_date(TIMESTAMPTZ, TIMESTAMPTZ) FROM anon, authenticated;
