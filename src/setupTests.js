/**
 * CONFIGURACIÓN DE TESTING - Setup de Jest
 * 
 * Este archivo se ejecuta automáticamente antes de todas las pruebas
 * Configuración global para testing con Jest + React Testing Library
 */

// jest-dom: Matchers personalizados para Jest
import '@testing-library/jest-dom';

// Configuración global de mocks
global.console = {
  ...console,
  error: jest.fn(), // Mock console.error para evitar logs innecesarios en tests
  warn: jest.fn(),  // Mock console.warn
};

// Mock de window.matchMedia (usado por componentes con media queries)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock de IntersectionObserver (usado por lazy loading)
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
};

// Mock de ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock de localStorage para tests
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock de sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.sessionStorage = sessionStorageMock;

// Configuración de timeouts para tests asíncronos
jest.setTimeout(10000); // 10 segundos

// Mock de fetch API
global.fetch = jest.fn();

// Cleanup después de cada test
afterEach(() => {
  jest.clearAllMocks();
  localStorageMock.clear();
  sessionStorageMock.clear();
});
