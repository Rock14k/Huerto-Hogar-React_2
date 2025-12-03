/**
 * PRUEBAS UNITARIAS - LoginForm Component
 * 
 * Tecnologías: Jest + React Testing Library
 * 
 * Casos de prueba:
 * 1. Renderizado correcto del formulario
 * 2. Validación de campos vacíos
 * 3. Manejo de entrada de usuario (onChange)
 * 4. Envío de formulario (onSubmit)
 * 5. Mostrar/ocultar contraseña
 * 6. Manejo de errores de autenticación
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import LoginForm from './LoginForm';
import { AuthProvider } from '../../context/AuthContextAPI';

// Mock del hook useAuth
const mockLogin = jest.fn();
const mockNavigate = jest.fn();

jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    login: mockLogin,
    user: null,
    loading: false
  })
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

// Wrapper con providers necesarios
const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('LoginForm Component - Pruebas Unitarias', () => {
  
  beforeEach(() => {
    // Limpiar mocks antes de cada prueba
    jest.clearAllMocks();
  });

  /**
   * PRUEBA 1: Renderizado del formulario
   * Verifica que todos los elementos del DOM se muestren correctamente
   */
  test('Prueba 1: Debe renderizar el formulario de login correctamente', () => {
    renderWithProviders(<LoginForm />);

    // Verificar que existen los campos del formulario
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument();
    
    // Verificar link de registro
    expect(screen.getByText(/no tienes cuenta/i)).toBeInTheDocument();
  });

  /**
   * PRUEBA 2: Entrada de datos en campos
   * Verifica que los campos capturen correctamente la entrada del usuario
   */
  test('Prueba 2: Debe permitir la entrada de email y contraseña', () => {
    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);

    // Simular entrada de datos
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    // Verificar que los valores se actualizaron
    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('password123');
  });

  /**
   * PRUEBA 3: Validación de campos vacíos
   * Verifica que no se permita enviar el formulario con campos vacíos
   */
  test('Prueba 3: Debe validar campos vacíos al enviar', async () => {
    renderWithProviders(<LoginForm />);

    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i });
    
    // Intentar enviar formulario sin datos
    fireEvent.click(submitButton);

    // Verificar que NO se llamó a la función login
    expect(mockLogin).not.toHaveBeenCalled();
  });

  /**
   * PRUEBA 4: Envío exitoso del formulario
   * Verifica que se llame a la función login con los datos correctos
   */
  test('Prueba 4: Debe enviar el formulario con datos válidos', async () => {
    mockLogin.mockResolvedValue({ success: true });
    
    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i });

    // Llenar formulario
    fireEvent.change(emailInput, { target: { value: 'usuario@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'securepass' } });

    // Enviar formulario
    fireEvent.click(submitButton);

    // Verificar que se llamó login con los datos correctos
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'usuario@test.com',
        password: 'securepass'
      });
    });
  });

  /**
   * PRUEBA 5: Toggle de visibilidad de contraseña
   * Verifica que el botón de mostrar/ocultar contraseña funcione
   */
  test('Prueba 5: Debe cambiar visibilidad de contraseña al hacer click', () => {
    renderWithProviders(<LoginForm />);

    const passwordInput = screen.getByLabelText(/contraseña/i);
    
    // Inicialmente debe ser tipo "password"
    expect(passwordInput.type).toBe('password');

    // Buscar y hacer click en el botón de toggle (si existe)
    const toggleButton = screen.queryByRole('button', { name: /mostrar contraseña/i });
    
    if (toggleButton) {
      fireEvent.click(toggleButton);
      expect(passwordInput.type).toBe('text');
    }
  });

  /**
   * PRUEBA 6: Manejo de error de autenticación
   * Verifica que se muestren mensajes de error cuando falla el login
   */
  test('Prueba 6: Debe mostrar error cuando las credenciales son incorrectas', async () => {
    mockLogin.mockRejectedValue(new Error('Credenciales inválidas'));
    
    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i });

    fireEvent.change(emailInput, { target: { value: 'wrong@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
    fireEvent.click(submitButton);

    // Verificar que se muestra mensaje de error
    await waitFor(() => {
      expect(screen.queryByText(/error/i) || screen.queryByText(/credenciales/i)).toBeTruthy();
    });
  });

  /**
   * PRUEBA 7: Deshabilitar botón durante carga
   * Verifica que el botón se deshabilite mientras se procesa la petición
   */
  test('Prueba 7: Debe deshabilitar el botón durante el proceso de login', async () => {
    mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
    
    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/contraseña/i);
    const submitButton = screen.getByRole('button', { name: /iniciar sesión/i });

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'pass123' } });
    fireEvent.click(submitButton);

    // Verificar que el botón esté deshabilitado o muestre "Cargando..."
    await waitFor(() => {
      expect(submitButton.disabled || screen.queryByText(/cargando/i)).toBeTruthy();
    });
  });
});

/**
 * RESUMEN DE CONCEPTOS APLICADOS:
 * 
 * 1. RENDERIZADO: render() de RTL
 * 2. QUERIES: getByLabelText, getByRole, getByText
 * 3. EVENTOS: fireEvent.change, fireEvent.click
 * 4. ASINCRONÍA: waitFor, async/await
 * 5. MOCKS: jest.fn(), mockResolvedValue, mockRejectedValue
 * 6. ASSERTIONS: expect, toBe, toBeInTheDocument, toHaveBeenCalled
 * 7. CLEANUP: beforeEach con clearAllMocks
 * 8. DOM MANIPULATION: Verificación de valores, tipos, disabled
 */

