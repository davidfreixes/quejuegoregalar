import { createClient } from '@utils/supabase/component';
import { Auth } from '@entities/auth/auth.service';
import axios, { AxiosError } from 'axios';
import { useRouter } from 'next/router';
import React, {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { User } from '@supabase/supabase-js';

// Type definitions
export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'regular';
}

export interface AuthResponse {
  success: boolean;
  error?: string;
  user?: AuthUser;
}

export interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: () => boolean;
}

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const router = useRouter();

  // Crear cliente de Supabase solo si las variables de entorno están disponibles
  const supabase = React.useMemo(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return null;
    }

    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);

  // El estado inicial se deriva de si hay cliente: sin Supabase configurado no
  // hay nada que cargar, así que arranca en false. Antes se arrancaba en true y
  // se hacía setLoading(false) sincrónicamente dentro del efecto, lo que provoca
  // un render en cascada (y lo marca react-hooks/set-state-in-effect).
  const [loading, setLoading] = useState<boolean>(() => Boolean(supabase));

  /**
   * Loads user from Supabase session
   * Uses the API endpoint to get authenticated user data with full app_metadata
   */
  const loadUserFromSupabaseSession = async (): Promise<boolean> => {
    if (!supabase) {
      return false;
    }

    try {
      // IMPORTANT: Use API endpoint to get authenticated user with full app_metadata
      // The API uses getUser() and admin client to ensure security and complete metadata
      const response = await axios.get('/api/auth/session');
      const result = response?.data;

      if (!result?.success || !result?.user) {
        return false;
      }

      const authUser: AuthUser = result.user;
      setUser(authUser);
      setLoading(false);
      return true;
    } catch (error) {
      console.error('Error loading user from session:', error);
      return false;
    }
  };

  /**
   * Initialize auth state
   */
  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;

    // La suscripción se crea en el cuerpo del efecto, no dentro de la función
    // async. Antes el `return () => subscription.unsubscribe()` estaba dentro de
    // initializeAuth, así que React recibía una promesa en lugar de una función
    // de limpieza y nunca la ejecutaba: el listener quedaba vivo y se duplicaba
    // en cada remontaje del provider.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      if (cancelled) return;

      if (event === 'SIGNED_IN') {
        // IMPORTANT: Verify user via API to get authenticated data with full
        // app_metadata. Don't trust session.user directly as it comes from storage
        const loaded = await loadUserFromSupabaseSession();
        if (!loaded && !cancelled) {
          // If user is not admin or verification failed, sign out
          await supabase.auth.signOut();
          setUser(null);
          setLoading(false);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      }
    });

    // Carga inicial
    loadUserFromSupabaseSession().then((loaded) => {
      if (!loaded && !cancelled) {
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [supabase]);

  /**
   * Handle axios errors
   */
  const handleAxiosError = (error: AxiosError): AuthResponse => {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as any;

      if (status === 401) {
        return {
          success: false,
          error: data?.message || 'Credenciales inválidas',
        };
      }

      if (status === 403) {
        return {
          success: false,
          error: data?.message || 'No tienes permisos para acceder',
        };
      }

      return {
        success: false,
        error: data?.message || 'Error al iniciar sesión',
      };
    }

    if (error.request) {
      return {
        success: false,
        error: 'No se pudo conectar con el servidor',
      };
    }

    return {
      success: false,
      error: error.message || 'Error inesperado',
    };
  };

  const login = async (
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    try {
      if (!supabase) {
        return {
          success: false,
          error:
            'Supabase no está configurado. Configure las variables de entorno.',
        };
      }

      // Call our API endpoint to login
      let response;
      try {
        response = await axios.post('/api/auth/login', {
          email,
          password,
        });
      } catch (axiosError) {
        return handleAxiosError(axiosError as AxiosError);
      }

      const result = response?.data;
      if (!result?.success || !result?.user) {
        return {
          success: false,
          error: result?.message || 'Error al iniciar sesión',
        };
      }

      const authUser: AuthUser = result.user;

      console.log('[AUTH] Login success', {
        id: authUser.id,
        email: authUser.email,
        role: authUser.role,
      });

      setUser(authUser);
      setLoading(false);

      return { success: true, user: authUser };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Error inesperado. Inténtalo de nuevo.',
      };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      if (supabase) {
        await supabase.auth.signOut({ scope: 'global' });
      }

      setUser(null);
      setLoading(false);

      // Redirect to login
      router.push('/login');
    } catch (error) {
      console.error('Error during logout:', error);
      // Force redirect even on error
      setUser(null);
      router.push('/login');
    }
  };

  const isAdmin = (): boolean => {
    if (!user) return false;
    return user.role === 'admin';
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
