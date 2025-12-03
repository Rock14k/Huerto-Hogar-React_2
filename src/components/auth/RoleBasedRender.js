import React from 'react';
import { useAuthAPI } from '../../context/AuthContextAPI';

/**
 * Componente para renderizar contenido basado en roles
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenido a renderizar si el usuario tiene el rol
 * @param {string[]} props.allowedRoles - Roles permitidos para ver el contenido
 * @param {React.ReactNode} props.fallback - Contenido alternativo si no tiene permiso (opcional)
 */
const RoleBasedRender = ({ children, allowedRoles, fallback = null }) => {
  const { currentUser } = useAuthAPI();

  // Si no hay usuario, no mostrar nada (o el fallback)
  if (!currentUser) {
    return fallback;
  }

  // Si no se especifican roles, mostrar para usuarios autenticados
  if (!allowedRoles || allowedRoles.length === 0) {
    return children;
  }

  // Verificar si el usuario tiene uno de los roles permitidos
  const userRole = currentUser.role || 'user';
  const hasPermission = allowedRoles.includes(userRole);

  return hasPermission ? children : fallback;
};

export default RoleBasedRender;

