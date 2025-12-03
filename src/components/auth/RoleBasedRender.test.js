/**
 * PRUEBAS UNITARIAS - RoleBasedRender Component
 * 
 * Tecnologías: Jest + React Testing Library
 * 
 * Casos de prueba:
 * 1. Muestra contenido para usuario con rol correcto
 * 2. Oculta contenido sin rol requerido
 * 3. Muestra fallback cuando no tiene permisos
 * 4. Maneja múltiples roles requeridos
 * 5. Funciona con usuario sin autenticar
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import RoleBasedRender from './RoleBasedRender';

const mockUseAuth = jest.fn();

jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth()
}));

describe('RoleBasedRender Component - Pruebas Unitarias', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * PRUEBA 1: Renderiza contenido con rol correcto
   */
  test('Prueba 1: Debe mostrar contenido cuando el usuario tiene el rol requerido', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'admin@test.com',
        roles: ['ROLE_ADMIN']
      }
    });

    render(
      <RoleBasedRender requiredRoles={['ROLE_ADMIN']}>
        <div>Contenido de Admin</div>
      </RoleBasedRender>
    );

    expect(screen.getByText('Contenido de Admin')).toBeInTheDocument();
  });

  /**
   * PRUEBA 2: Oculta contenido sin rol requerido
   */
  test('Prueba 2: Debe ocultar contenido cuando el usuario no tiene el rol', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'user@test.com',
        roles: ['ROLE_USER']
      }
    });

    render(
      <RoleBasedRender requiredRoles={['ROLE_ADMIN']}>
        <div>Contenido de Admin</div>
      </RoleBasedRender>
    );

    expect(screen.queryByText('Contenido de Admin')).not.toBeInTheDocument();
  });

  /**
   * PRUEBA 3: Muestra fallback sin permisos
   */
  test('Prueba 3: Debe mostrar componente fallback cuando no tiene permisos', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'user@test.com',
        roles: ['ROLE_USER']
      }
    });

    render(
      <RoleBasedRender 
        requiredRoles={['ROLE_ADMIN']}
        fallback={<div>No tienes permisos</div>}
      >
        <div>Contenido de Admin</div>
      </RoleBasedRender>
    );

    expect(screen.getByText('No tienes permisos')).toBeInTheDocument();
    expect(screen.queryByText('Contenido de Admin')).not.toBeInTheDocument();
  });

  /**
   * PRUEBA 4: Maneja múltiples roles (OR logic)
   */
  test('Prueba 4: Debe mostrar contenido si usuario tiene al menos uno de los roles', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'moderator@test.com',
        roles: ['ROLE_MODERATOR']
      }
    });

    render(
      <RoleBasedRender requiredRoles={['ROLE_ADMIN', 'ROLE_MODERATOR']}>
        <div>Contenido para Staff</div>
      </RoleBasedRender>
    );

    expect(screen.getByText('Contenido para Staff')).toBeInTheDocument();
  });

  /**
   * PRUEBA 5: Usuario sin autenticar
   */
  test('Prueba 5: Debe ocultar contenido cuando no hay usuario autenticado', () => {
    mockUseAuth.mockReturnValue({
      user: null
    });

    render(
      <RoleBasedRender requiredRoles={['ROLE_USER']}>
        <div>Contenido Privado</div>
      </RoleBasedRender>
    );

    expect(screen.queryByText('Contenido Privado')).not.toBeInTheDocument();
  });

  /**
   * PRUEBA 6: Sin roles requeridos
   */
  test('Prueba 6: Debe mostrar contenido cuando no se especifican roles requeridos', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'user@test.com',
        roles: ['ROLE_USER']
      }
    });

    render(
      <RoleBasedRender requiredRoles={[]}>
        <div>Contenido Público</div>
      </RoleBasedRender>
    );

    expect(screen.getByText('Contenido Público')).toBeInTheDocument();
  });

  /**
   * PRUEBA 7: Usuario con múltiples roles
   */
  test('Prueba 7: Debe funcionar correctamente con usuario que tiene múltiples roles', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'superuser@test.com',
        roles: ['ROLE_USER', 'ROLE_ADMIN', 'ROLE_MODERATOR']
      }
    });

    render(
      <RoleBasedRender requiredRoles={['ROLE_ADMIN']}>
        <div>Panel de Administración</div>
      </RoleBasedRender>
    );

    expect(screen.getByText('Panel de Administración')).toBeInTheDocument();
  });

  /**
   * PRUEBA 8: Renderizado condicional de botones
   */
  test('Prueba 8: Debe permitir renderizado condicional de elementos interactivos', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'admin@test.com',
        roles: ['ROLE_ADMIN']
      }
    });

    render(
      <div>
        <RoleBasedRender requiredRoles={['ROLE_ADMIN']}>
          <button>Eliminar Usuario</button>
        </RoleBasedRender>
        <RoleBasedRender requiredRoles={['ROLE_USER']}>
          <button>Ver Perfil</button>
        </RoleBasedRender>
      </div>
    );

    expect(screen.getByText('Eliminar Usuario')).toBeInTheDocument();
    expect(screen.getByText('Ver Perfil')).toBeInTheDocument();
  });

  /**
   * PRUEBA 9: No renderiza null ni elementos vacíos
   */
  test('Prueba 9: No debe renderizar nada cuando no hay permisos y no hay fallback', () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: 1,
        email: 'user@test.com',
        roles: ['ROLE_USER']
      }
    });

    const { container } = render(
      <RoleBasedRender requiredRoles={['ROLE_ADMIN']}>
        <div>Admin Only</div>
      </RoleBasedRender>
    );

    // El container debe estar vacío o solo tener whitespace
    expect(container.textContent.trim()).toBe('');
  });
});

/**
 * CONCEPTOS CLAVE APLICADOS:
 * 
 * 1. CONDITIONAL RENDERING: Renderizado basado en condiciones
 * 2. AUTHORIZATION UI: Control visual de permisos
 * 3. FALLBACK COMPONENTS: Componentes alternativos
 * 4. ROLE-BASED ACCESS: Control de acceso por roles
 * 5. COMPOSITION: Componentes como children
 * 6. NULL RENDERING: Manejo de casos sin renderizado
 */

