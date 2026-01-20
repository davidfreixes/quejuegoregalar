import { User } from '@supabase/supabase-js';

export class Auth {
  /**
   * Verifica si el usuario es admin
   * El rol se almacena en app_metadata.role === 'admin'
   */
  static isAdmin(user: User | null): boolean {
    try {
      if (!user) return false;

      const appRole = user.app_metadata?.role;
      const userRole = user.user_metadata?.role;

      return (
        appRole === 'admin' ||
        userRole === 'admin'
      );
    } catch (e) {
      console.error('Error checking admin role:', e);
      return false;
    }
  }

  /**
   * Obtiene el rol del usuario
   */
  static getUserRole(user: User | null): string | null {
    try {
      if (!user) return null;

      return user.app_metadata?.role || user.user_metadata?.role || null;
    } catch (e) {
      console.error('Error getting user role:', e);
      return null;
    }
  }
}
