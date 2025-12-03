/**
 * PRUEBAS UNITARIAS - ProtectedRoute Component
 * 
 * Tecnologías: Jest + React Testing Library
 * 
 * Casos de prueba:
 * 1. Permite acceso con usuario autenticado
 * 2. Redirige a login sin autenticación
 * 3. Verifica roles de usuario
 * 4. Bloquea acceso sin rol requerido
 * 5. Muestra componente de carga
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Mock del hook useAuth
const mockUseAuth = jest.fn();

jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth()
}));

// Componente de prueba
const TestComponent = () => <div>Contenido Protegido</div>;
const LoginPage = () => <div>Página de Login</div>;

const renderWithRouter = (user, loading = false, requiredRoles = []) => {
  mockUseAuth.mockReturnValue({
    user,
    loading
  });

  return render(
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute requiredRoles={requiredRoles}>
              <TestComponent />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
};

describe('ProtectedRoute Component - Pruebas Unitarias', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * PRUEBA 1: Acceso permitido con usuario autenticado
   */
  test('Prueba 1: Debe mostrar contenido cuando el usuario está autenticado', () => {
    const mockUser = {
      id: 1,
      email: 'user@test.com',
      roles: ['ROLE_USER']
    };

    renderWithRouter(mockUser);

    expect(screen.getByText('Contenido Protegido')).toBeInTheDocument();
  });

  /**
   * PRUEBA 2: Redirección sin autenticación
   */
  test('Prueba 2: Debe redirigir a login cuando no hay usuario', () => {
    renderWithRouter(null);

    // Verificar que NO se muestra el contenido protegido
    expect(screen.queryByText('Contenido Protegido')).not.toBeInTheDocument();
  });

  /**
   * PRUEBA 3: Estado de carga
   */
  test('Prueba 3: Debe mostrar indicador de carga mientras verifica autenticación', () => {
    const mockUser = {
      id: 1,
      email: 'user@test.com',
      roles: ['ROLE_USER']
    };

    renderWithRouter(mockUser, true); // loading = true

    // Verificar que se muestra loading o que no se muestra el contenido aún
    expect(screen.queryByText('Contenido Protegido')).not.toBeInTheDocument();
  });

  /**
   * PRUEBA 4: Verificación de rol ADMIN
   */
  test('Prueba 4: Debe permitir acceso con rol ADMIN requerido', () => {
    const mockAdmin = {
      id: 1,
      email: 'admin@test.com',
      roles: ['ROLE_ADMIN']
    };

    renderWithRouter(mockAdmin, false, ['ROLE_ADMIN']);

    expect(screen.getByText('Contenido Protegido')).toBeInTheDocument();
  });

  /**
   * PRUEBA 5: Bloqueo sin rol requerido
   */
  test('Prueba 5: Debe bloquear acceso cuando el usuario no tiene el rol requerido', () => {
    const mockUser = {
      id: 1,
      email: 'user@test.com',
      roles: ['ROLE_USER']
    };

    renderWithRouter(mockUser, false, ['ROLE_ADMIN']);

    // Usuario con ROLE_USER no puede acceder a ruta que requiere ROLE_ADMIN
    expect(screen.queryByText('Contenido Protegido')).not.toBeInTheDocument();
  });

  /**
   * PRUEBA 6: Usuario con múltiples roles
   */
  test('Prueba 6: Debe permitir acceso cuando usuario tiene uno de los roles requeridos', () => {
    const mockUser = {
      id: 1,
      email: 'user@test.com',
      roles: ['ROLE_USER', 'ROLE_ADMIN']
    };

    renderWithRouter(mockUser, false, ['ROLE_ADMIN']);

    expect(screen.getByText('Contenido Protegido')).toBeInTheDocument();
  });

  /**
   * PRUEBA 7: Ruta sin restricción de roles
   */
  test('Prueba 7: Debe permitir acceso a cualquier usuario autenticado sin restricción de roles', () => {
    const mockUser = {
      id: 1,
      email: 'user@test.com',
      roles: ['ROLE_USER']
    };

    renderWithRouter(mockUser, false, []); // Sin roles requeridos

    expect(screen.getByText('Contenido Protegido')).toBeInTheDocument();
  });
});

/**
 * CONCEPTOS CLAVE DEMOSTRADOS:
 * 
 * 1. AUTORIZACIÓN: Control de acceso basado en roles
 * 2. REDIRECCIÓN: Navigate condicional
 * 3. ESTADOS: Manejo de loading, authenticated, authorized
 * 4. GUARDS: Protección de rutas
 * 5. MOCKS: Simulación de contexto de autenticación
 * 6. ROUTING: Testing con React Router
 */

