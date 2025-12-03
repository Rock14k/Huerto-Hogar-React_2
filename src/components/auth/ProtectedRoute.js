import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthAPI } from '../../context/AuthContextAPI';

/**
 * Componente para proteger rutas que requieren autenticación
 * @param {Object} props
 * @param {React.ReactNode} props.children - Componente hijo a renderizar si está autenticado
 * @param {string[]} props.allowedRoles - Roles permitidos para acceder (opcional)
 * @param {string} props.redirectTo - Ruta a redirigir si no está autenticado (default: '/login')
 */
const ProtectedRoute = ({ children, allowedRoles, redirectTo = '/login' }) => {
  const { currentUser } = useAuthAPI();

  // Si no hay usuario autenticado, redirigir al login
  if (!currentUser) {
    return <Navigate to={redirectTo} replace />;
  }

  // Si se especifican roles permitidos, verificar que el usuario tenga uno de esos roles
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = currentUser.role || 'user';
    const hasPermission = allowedRoles.includes(userRole);
    
    if (!hasPermission) {
      // Usuario no tiene permiso, redirigir a home
      return <Navigate to="/" replace />;
    }
  }

  // Usuario autenticado y con permisos correctos
  return children;
};

export default ProtectedRoute;

