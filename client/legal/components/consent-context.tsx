'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from 'react';

/**
 * Estado del consentimiento de cookies.
 *
 * 'unknown' es el estado inicial: el usuario no ha decidido todavía, así que no
 * se puede cargar nada de analítica. El art. 22.2 de la LSSI exige
 * consentimiento previo, no basta con avisar.
 */
export type ConsentState = 'unknown' | 'granted' | 'denied';

const STORAGE_KEY = 'cookieConsent';

/**
 * localStorage es estado externo y mutable, así que se lee con
 * useSyncExternalStore en lugar de con useEffect + setState.
 *
 * Con el patrón de efecto, React avisa (react-hooks/set-state-in-effect) porque
 * provoca un render en cascada: primer render con el valor por defecto, efecto,
 * segundo render con el valor real. useSyncExternalStore está pensado
 * exactamente para esto: da un snapshot para el servidor y otro para el
 * cliente, y se resuelve en una sola pasada tras la hidratación.
 */
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Otra pestaña puede cambiar la decisión: el evento 'storage' la propaga.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function getSnapshot(): ConsentState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'granted' || stored === 'denied' ? stored : 'unknown';
  } catch {
    // Cookies bloqueadas o modo privado: se trata como "sin decisión", que es
    // el estado seguro (no se carga analítica).
    return 'unknown';
  }
}

/**
 * En el servidor no hay decisión que leer. Devolver 'unknown' garantiza que el
 * HTML servido nunca incluya analítica.
 */
function getServerSnapshot(): ConsentState {
  return 'unknown';
}

function persistConsent(value: ConsentState) {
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
  emitChange();
}

/**
 * Detecta si ya se ha hidratado, sin usar setState en un efecto.
 *
 * Hace falta porque el snapshot de servidor es 'unknown' para todo el mundo: sin
 * este guarda, el banner entraría en el HTML estático y parpadearía en cada carga
 * a quien ya aceptó o rechazó. Con él, el HTML servido no lleva banner y este
 * aparece en la primera pasada de cliente solo si de verdad falta decidir.
 *
 * subscribe es un no-op a propósito: el valor pasa de false a true una única vez,
 * en la hidratación, y no vuelve a cambiar.
 */
const NOOP_UNSUBSCRIBE = () => {};
const subscribeNever = () => NOOP_UNSUBSCRIBE;
const getHydratedClient = () => true;
const getHydratedServer = () => false;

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

export const ConsentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const consent = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const isHydrated = useSyncExternalStore(
    subscribeNever,
    getHydratedClient,
    getHydratedServer
  );

  const accept = useCallback(() => persistConsent('granted'), []);
  const reject = useCallback(() => persistConsent('denied'), []);
  const reopen = useCallback(() => persistConsent('unknown'), []);

  return (
    <ConsentContext.Provider
      value={{
        consent,
        shouldAsk: isHydrated && consent === 'unknown',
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
