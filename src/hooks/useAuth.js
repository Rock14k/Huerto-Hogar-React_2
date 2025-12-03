import { useAuthAPI } from '../context/AuthContextAPI';

/**
 * Hook personalizado para acceder al contexto de autenticación
 * y verificar permisos de usuario
 */
export const useAuth = () => {
  const auth = useAuthAPI();

  /**
   * Verifica si el usuario actual tiene un rol específico
   * @param {string} role - Rol a verificar ('admin' o 'user')
   * @returns {boolean}
   */
  const hasRole = (role) => {
    if (!auth.currentUser) return false;
    return auth.currentUser.role === role;
  };

  /**
   * Verifica si el usuario es administrador
   * @returns {boolean}
   */
  const isAdmin = () => hasRole('admin');

  /**
   * Verifica si el usuario está autenticado
   * @returns {boolean}
   */
  const isAuthenticated = () => !!auth.currentUser;

  /**
   * Verifica si el usuario tiene uno de los roles especificados
   * @param {string[]} roles - Array de roles a verificar
   * @returns {boolean}
   */
  const hasAnyRole = (roles) => {
    if (!auth.currentUser) return false;
    return roles.includes(auth.currentUser.role);
  };

  return {
    ...auth,
    hasRole,
    isAdmin,
    isAuthenticated,
    hasAnyRole,
  };
};

export default useAuth;

