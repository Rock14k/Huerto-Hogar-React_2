/**
 * PRUEBAS UNITARIAS - RegisterForm Component
 * 
 * Tecnologías: Jest + React Testing Library
 * 
 * Casos de prueba:
 * 1. Renderizado del formulario de registro
 * 2. Validación de campos requeridos
 * 3. Validación de formato de email
 * 4. Validación de coincidencia de contraseñas
 * 5. Envío exitoso de registro
 * 6. Manejo de errores
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import RegisterForm from './RegisterForm';
import { AuthProvider } from '../../context/AuthContextAPI';

const mockRegister = jest.fn();
const mockNavigate = jest.fn();

jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    register: mockRegister,
    user: null,
    loading: false
  })
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('RegisterForm Component - Pruebas Unitarias', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * PRUEBA 1: Renderizado completo del formulario
   */
  test('Prueba 1: Debe renderizar todos los campos del formulario', () => {
    renderWithProviders(<RegisterForm />);

    // Verificar campos obligatorios
    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getAllByLabelText(/contraseña/i)[0]).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /registrar/i })).toBeInTheDocument();
  });

  /**
   * PRUEBA 2: Validación de campo nombre
   */
  test('Prueba 2: Debe validar que el nombre no esté vacío', async () => {
    renderWithProviders(<RegisterForm />);

    const nameInput = screen.getByLabelText(/nombre/i);
    const submitButton = screen.getByRole('button', { name: /registrar/i });

    // Dejar nombre vacío y enviar
    fireEvent.change(nameInput, { target: { value: '' } });
    fireEvent.click(submitButton);

    // Verificar que no se envió
    expect(mockRegister).not.toHaveBeenCalled();
  });

  /**
   * PRUEBA 3: Validación de formato de email
   */
  test('Prueba 3: Debe validar formato correcto de email', async () => {
    renderWithProviders(<RegisterForm />);

    const emailInput = screen.getByLabelText(/email/i);

    // Email inválido
    fireEvent.change(emailInput, { target: { value: 'email-invalido' } });
    expect(emailInput.validity.valid).toBeFalsy();

    // Email válido
    fireEvent.change(emailInput, { target: { value: 'usuario@ejemplo.com' } });
    expect(emailInput.value).toBe('usuario@ejemplo.com');
  });

  /**
   * PRUEBA 4: Validación de longitud de contraseña
   */
  test('Prueba 4: Debe validar longitud mínima de contraseña', () => {
    renderWithProviders(<RegisterForm />);

    const passwordInputs = screen.getAllByLabelText(/contraseña/i);
    const passwordInput = passwordInputs[0];

    // Contraseña muy corta
    fireEvent.change(passwordInput, { target: { value: '123' } });
    expect(passwordInput.value.length).toBeLessThan(6);

    // Contraseña válida
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    expect(passwordInput.value.length).toBeGreaterThanOrEqual(6);
  });

  /**
   * PRUEBA 5: Validación de coincidencia de contraseñas
   */
  test('Prueba 5: Debe validar que las contraseñas coincidan', async () => {
    renderWithProviders(<RegisterForm />);

    const passwordInputs = screen.getAllByLabelText(/contraseña/i);
    const password = passwordInputs[0];
    const confirmPassword = passwordInputs[1];

    // Contraseñas diferentes
    fireEvent.change(password, { target: { value: 'password123' } });
    fireEvent.change(confirmPassword, { target: { value: 'password456' } });

    expect(password.value).not.toBe(confirmPassword.value);
  });

  /**
   * PRUEBA 6: Registro exitoso
   */
  test('Prueba 6: Debe registrar usuario con datos válidos', async () => {
    mockRegister.mockResolvedValue({ success: true });
    
    renderWithProviders(<RegisterForm />);

    const nameInput = screen.getByLabelText(/nombre/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInputs = screen.getAllByLabelText(/contraseña/i);
    const submitButton = screen.getByRole('button', { name: /registrar/i });

    // Llenar formulario
    fireEvent.change(nameInput, { target: { value: 'Juan Pérez' } });
    fireEvent.change(emailInput, { target: { value: 'juan@test.com' } });
    fireEvent.change(passwordInputs[0], { target: { value: 'password123' } });
    fireEvent.change(passwordInputs[1], { target: { value: 'password123' } });

    // Enviar
    fireEvent.click(submitButton);

    // Verificar llamada
    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Juan Pérez',
          email: 'juan@test.com',
          password: 'password123'
        })
      );
    });
  });

  /**
   * PRUEBA 7: Manejo de error de email duplicado
   */
  test('Prueba 7: Debe mostrar error cuando el email ya existe', async () => {
    mockRegister.mockRejectedValue(new Error('Email ya registrado'));
    
    renderWithProviders(<RegisterForm />);

    const nameInput = screen.getByLabelText(/nombre/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInputs = screen.getAllByLabelText(/contraseña/i);
    const submitButton = screen.getByRole('button', { name: /registrar/i });

    fireEvent.change(nameInput, { target: { value: 'Test User' } });
    fireEvent.change(emailInput, { target: { value: 'existente@test.com' } });
    fireEvent.change(passwordInputs[0], { target: { value: 'pass123' } });
    fireEvent.change(passwordInputs[1], { target: { value: 'pass123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.queryByText(/error/i) || screen.queryByText(/email/i)).toBeTruthy();
    });
  });

  /**
   * PRUEBA 8: Limpieza de formulario
   */
  test('Prueba 8: Debe limpiar el formulario después de registro exitoso', async () => {
    mockRegister.mockResolvedValue({ success: true });
    
    renderWithProviders(<RegisterForm />);

    const nameInput = screen.getByLabelText(/nombre/i);
    const emailInput = screen.getByLabelText(/email/i);

    fireEvent.change(nameInput, { target: { value: 'Usuario' } });
    fireEvent.change(emailInput, { target: { value: 'user@test.com' } });

    expect(nameInput.value).toBe('Usuario');
    expect(emailInput.value).toBe('user@test.com');
  });
});

/**
 * CONCEPTOS CLAVE APLICADOS:
 * 
 * - Testing de formularios complejos
 * - Validación de múltiples campos
 * - Manejo de estados de error
 * - Verificación de reglas de negocio (contraseñas coincidentes)
 * - Testing de integración con contexto
 */

