'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

/**
 * Estado del consentimiento de cookies analíticas.
 *
 * 'unknown' es el estado inicial: el usuario no ha decidido todavía, así que no
 * se puede cargar nada de analítica. El art. 22.2 de la LSSI exige
 * consentimiento previo, no basta con avisar.
 */
export type ConsentState = 'unknown' | 'granted' | 'denied';

const STORAGE_KEY = 'cookieConsent';

interface ConsentContextValue {
  consent: ConsentState;
  /** true cuando hay que mostrar el banner. */
  shouldAsk: boolean;
  accept: () => void;
  reject: () => void;
  /** Vuelve a preguntar; se usa desde el enlace del footer. */
  reopen: () => void;
}

const ConsentContext = createContext<ConsentContextValue | undefined>(undefined);

function readStoredConsent(): ConsentState {
  if (typeof window === 'undefined') return 'unknown';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'granted' || stored === 'denied' ? stored : 'unknown';
  } catch {
    // Cookies bloqueadas o modo privado: se trata como "sin decisión", que es
    // el estado seguro (no se carga analítica).
    return 'unknown';
  }
}

function persistConsent(value: ConsentState) {
  if (typeof window === 'undefined') return;
  try {
    if (value === 'unknown') {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, value);
    }
  } catch {
    // Si no se puede persistir, el banner reaparecerá en la siguiente visita.
    // Preferimos eso a asumir un consentimiento que no podemos acreditar.
  }
}

export const ConsentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Se arranca siempre en 'unknown' para que el HTML servido y el primer render
  // del cliente coincidan; la decisión guardada se lee en el efecto.
  const [consent, setConsent] = useState<ConsentState>('unknown');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setConsent(readStoredConsent());
    setHydrated(true);
  }, []);

  const accept = useCallback(() => {
    setConsent('granted');
    persistConsent('granted');
  }, []);

  const reject = useCallback(() => {
    setConsent('denied');
    persistConsent('denied');
  }, []);

  const reopen = useCallback(() => {
    setConsent('unknown');
    persistConsent('unknown');
  }, []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        // No se muestra el banner hasta haber leído localStorage, para que no
        // parpadee en cada carga a quien ya decidió.
        shouldAsk: hydrated && consent === 'unknown',
        accept,
        reject,
        reopen,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
};

export function useConsent(): ConsentContextValue {
  const context = useContext(ConsentContext);
  if (!context) {
    throw new Error('useConsent debe usarse dentro de ConsentProvider');
  }
  return context;
}
