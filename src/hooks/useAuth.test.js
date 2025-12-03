/**
 * PRUEBAS UNITARIAS - useAuth Custom Hook
 * 
 * Tecnologías: Jest + React Testing Library + Testing Library Hooks
 * 
 * Casos de prueba:
 * 1. Retorna valores iniciales correctos
 * 2. Función login actualiza estado
 * 3. Función logout limpia estado
 * 4. Persiste sesión en localStorage
 * 5. Recupera sesión al inicializar
 * 6. Maneja errores de autenticación
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContextAPI';
import { useAuth } from './useAuth';

// Mock de localStorage
const localStorageMock = (() => {
  let store = {};

  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock de api
jest.mock('../services/api', () => ({
  login: jest.fn(),
  register: jest.fn(),
  getCurrentUser: jest.fn()
}));

import * as api from '../services/api';

describe('useAuth Hook - Pruebas Unitarias', () => {
  
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  /**
   * PRUEBA 1: Valores iniciales
   */
  test('Prueba 1: Debe retornar valores iniciales correctos', () => {
    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.loading).toBe(true);
    expect(typeof result.current.login).toBe('function');
    expect(typeof result.current.logout).toBe('function');
  });

  /**
   * PRUEBA 2: Login exitoso
   */
  test('Prueba 2: Debe actualizar estado después de login exitoso', async () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
      roles: ['ROLE_USER']
    };

    const mockResponse = {
      token: 'fake-jwt-token',
      ...mockUser
    };

    api.login.mockResolvedValue(mockResponse);

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({
        email: 'test@example.com',
        password: 'password123'
      });
    });

    await waitFor(() => {
      expect(result.current.user).not.toBeNull();
      expect(result.current.user.email).toBe('test@example.com');
    });
  });

  /**
   * PRUEBA 3: Logout limpia estado
   */
  test('Prueba 3: Debe limpiar estado al hacer logout', async () => {
    // Configurar usuario autenticado
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({
      id: 1,
      email: 'test@example.com'
    }));

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });

  /**
   * PRUEBA 4: Persiste token en localStorage
   */
  test('Prueba 4: Debe guardar token en localStorage después del login', async () => {
    const mockResponse = {
      token: 'test-jwt-token',
      id: 1,
      email: 'user@test.com'
    };

    api.login.mockResolvedValue(mockResponse);

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({
        email: 'user@test.com',
        password: 'pass123'
      });
    });

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe('test-jwt-token');
    });
  });

  /**
   * PRUEBA 5: Recupera sesión al inicializar
   */
  test('Prueba 5: Debe recuperar sesión desde localStorage al inicializar', async () => {
    const storedUser = {
      id: 1,
      email: 'stored@test.com',
      name: 'Stored User'
    };

    localStorage.setItem('token', 'stored-token');
    localStorage.setItem('user', JSON.stringify(storedUser));

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.user).not.toBeNull();
      expect(result.current.user.email).toBe('stored@test.com');
    });
  });

  /**
   * PRUEBA 6: Manejo de error en login
   */
  test('Prueba 6: Debe manejar errores de autenticación correctamente', async () => {
    api.login.mockRejectedValue(new Error('Credenciales inválidas'));

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await expect(async () => {
      await act(async () => {
        await result.current.login({
          email: 'wrong@test.com',
          password: 'wrongpass'
        });
      });
    }).rejects.toThrow();

    expect(result.current.user).toBeNull();
  });

  /**
   * PRUEBA 7: Verifica que user tenga roles
   */
  test('Prueba 7: Debe incluir roles en el objeto user', async () => {
    const mockResponse = {
      token: 'token',
      id: 1,
      email: 'admin@test.com',
      roles: ['ROLE_ADMIN', 'ROLE_USER']
    };

    api.login.mockResolvedValue(mockResponse);

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({
        email: 'admin@test.com',
        password: 'pass123'
      });
    });

    await waitFor(() => {
      expect(result.current.user.roles).toContain('ROLE_ADMIN');
      expect(result.current.user.roles).toContain('ROLE_USER');
    });
  });

  /**
   * PRUEBA 8: Loading state durante operaciones
   */
  test('Prueba 8: Debe actualizar loading state durante operaciones async', async () => {
    api.login.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({
        token: 'token',
        id: 1,
        email: 'test@test.com'
      }), 100))
    );

    const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Inicialmente loading debería ser true
    expect(result.current.loading).toBe(true);

    await act(async () => {
      await result.current.login({
        email: 'test@test.com',
        password: 'pass'
      });
    });

    // Después de completar, loading debería ser false
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });
});

/**
 * CONCEPTOS CLAVE APLICADOS:
 * 
 * 1. CUSTOM HOOKS: Testing de hooks personalizados con renderHook
 * 2. ESTADO: Verificación de cambios de estado
 * 3. SIDE EFFECTS: Testing de efectos secundarios (localStorage)
 * 4. ASYNC: Manejo de operaciones asíncronas con act y waitFor
 * 5. MOCKS: localStorage y API mocks
 * 6. ERROR HANDLING: Testing de manejo de errores
 * 7. PERSISTENCE: Verificación de persistencia de sesión
 * 8. CONTEXT: Testing de Context API providers
 */

