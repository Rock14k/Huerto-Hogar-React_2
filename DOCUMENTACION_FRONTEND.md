# Documentación Frontend - Huerto Hogar

## Descripción General

Frontend desarrollado en React para la plataforma de e-commerce Huerto Hogar, especializada en productos orgánicos y frescos. La aplicación permite a los usuarios navegar, comprar productos, gestionar su perfil y realizar pedidos, mientras que los administradores pueden gestionar productos, usuarios, órdenes y generar reportes de ventas.

---

## Tecnologías Utilizadas

### Core
- **React 19.2.0** - Framework principal
- **React Router DOM 7.9.5** - Enrutamiento
- **React Bootstrap 2.10.10** - Componentes UI
- **Bootstrap 5.3.8** - Framework CSS

### Estado y Contexto
- **Context API** - Gestión de estado global
- **Custom Hooks** - Lógica reutilizable

### HTTP y API
- **Axios 1.13.2** - Cliente HTTP
- **JWT** - Autenticación basada en tokens

### Internacionalización
- **i18next 22.5.1** - Internacionalización
- **react-i18next 12.3.1** - Integración con React

### Testing
- **Jest** - Framework de testing
- **React Testing Library** - Testing de componentes
- **@testing-library/jest-dom** - Matchers personalizados

### Utilidades
- **Chart.js 4.5.1** - Gráficos y visualizaciones
- **react-chartjs-2 5.3.1** - Wrapper de Chart.js para React
- **File Saver 2.0.5** - Descarga de archivos
- **jsPDF 3.0.3** - Generación de PDFs
- **XLSX 0.18.5** - Manejo de archivos Excel

---

## Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── auth/            # Componentes de autenticación
│   ├── cart/            # Componentes del carrito
│   ├── home/            # Componentes de la página principal
│   └── layout/           # Componentes de layout
├── context/             # Contextos de React
├── hooks/               # Custom hooks
├── pages/               # Páginas principales
│   └── admin/           # Páginas de administración
├── services/            # Servicios (API, etc.)
├── utils/               # Utilidades
├── locales/             # Archivos de traducción
└── App.js               # Componente principal
```

---

## Rutas y Páginas

### Rutas Públicas
- `/` - Página de inicio
- `/nosotros` - Sobre nosotros
- `/productos` - Catálogo de productos
- `/productos/:id` - Detalle de producto
- `/contacto` - Formulario de contacto
- `/blog` - Blog
- `/iniciar-sesion` - Login
- `/registro` - Registro de usuario
- `/olvide-contrasena` - Recuperación de contraseña

### Rutas Protegidas (Usuario Autenticado)
- `/perfil` - Perfil de usuario
- `/carrito` - Carrito de compras
- `/checkout` - Proceso de pago
- `/historial-compras` - Historial de pedidos

### Rutas de Administración
- `/admin` - Dashboard de administración
- `/admin/productos` - Gestión de productos
- `/admin/usuarios` - Gestión de usuarios
- `/admin/pedidos` - Gestión de pedidos
- `/admin/ventas` - Reportes de ventas

---

## Componentes Principales

### Autenticación
- **LoginForm** - Formulario de inicio de sesión
- **RegisterForm** - Formulario de registro
- **ForgotPassword** - Recuperación de contraseña
- **ProtectedRoute** - Componente para proteger rutas
- **RoleBasedRender** - Renderizado basado en roles

### Layout
- **Header** - Encabezado con navegación y búsqueda
- **Footer** - Pie de página

### Carrito
- **CartSidebar** - Sidebar del carrito
- **CartPage** - Página del carrito
- **Checkout** - Proceso de checkout

### Productos
- **Products** - Lista de productos con filtros
- **ProductDetail** - Detalle de producto
- **FeaturedProducts** - Productos destacados

### Administración
- **AdminDashboard** - Dashboard principal
- **AdminProducts** - CRUD de productos
- **AdminUsers** - Gestión de usuarios
- **AdminOrders** - Gestión de pedidos
- **SalesReport** - Reportes de ventas
- **SalesManagement** - Gestión de ventas

---

## Contextos y Estado Global

### AuthContextAPI
Gestiona la autenticación del usuario:
- Login y logout
- Registro de usuarios
- Verificación de tokens JWT
- Gestión de sesión
- Roles y permisos

### CartContext
Gestiona el carrito de compras:
- Agregar/eliminar productos
- Actualizar cantidades
- Calcular totales
- Persistencia en localStorage

---

## Servicios

### API Service (`src/services/api.js`)
Configuración de Axios y endpoints:

- **authAPI** - Autenticación y registro
- **productsAPI** - Gestión de productos
- **ordersAPI** - Gestión de pedidos
- **salesAPI** - Reportes de ventas
- **usersAPI** - Gestión de usuarios

**Características:**
- Interceptores para agregar tokens JWT
- Manejo de errores centralizado
- Verificación de expiración de tokens
- Timeout configurado (10 segundos)

---

## Autenticación y Seguridad

### Flujo de Autenticación
1. Usuario inicia sesión con email y contraseña
2. Backend valida credenciales y retorna token JWT
3. Almacenamos el token en `localStorage`
4. Incluimos el token en todas las peticiones HTTP
5. Verificamos la expiración del token antes de enviar peticiones

### Protección de Rutas
- **PrivateRoute** - Requiere usuario autenticado
- **AdminRoute** - Requiere rol de administrador
- Redirección automática si no hay permisos

### Roles
- **ROLE_USER** - Usuario regular
- **ROLE_ADMIN** - Administrador

---

## Internacionalización (i18n)

Soporte para múltiples idiomas:
- Español (es)
- Inglés (en)
- Francés (fr)

Archivos de traducción en `src/locales/{idioma}/common.json`

---

## Testing

### Pruebas Implementadas
- **39 pruebas unitarias** en total
- **5 archivos de prueba**:
  - LoginForm.test.js (7 pruebas)
  - RegisterForm.test.js (8 pruebas)
  - ProtectedRoute.test.js (7 pruebas)
  - RoleBasedRender.test.js (9 pruebas)
  - useAuth.test.js (8 pruebas)

### Ejecutar Tests
```bash
npm test
npm test -- --coverage --watchAll=false
```

Ver documentación completa en `TESTS_FRONTEND.md`

---

## Configuración

### Variables de Entorno
Crear archivo `.env`:
```
REACT_APP_API_URL=http://localhost:8080/api
```

### Build
```bash
npm run build
```

### Desarrollo
```bash
npm start
```

---

## Características Principales

### Para Usuarios
- Navegación de productos con filtros
- Búsqueda de productos
- Carrito de compras
- Proceso de checkout
- Gestión de perfil
- Historial de pedidos
- Visualización de detalles de productos

### Para Administradores
- Dashboard con estadísticas
- CRUD completo de productos
- Gestión de usuarios
- Gestión de pedidos
- Reportes de ventas
- Exportación de datos (CSV, PDF, Excel)
- Gráficos y visualizaciones

---

## Dependencias Principales

```json
{
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "react-router-dom": "^7.9.5",
  "react-bootstrap": "^2.10.10",
  "bootstrap": "^5.3.8",
  "axios": "^1.13.2",
  "i18next": "^22.5.1",
  "react-i18next": "^12.3.1",
  "chart.js": "^4.5.1",
  "react-chartjs-2": "^5.3.1"
}
```

---

## Scripts Disponibles

- `npm start` - Iniciamos servidor de desarrollo
- `npm build` - Construimos aplicación para producción
- `npm test` - Ejecutamos pruebas unitarias

---

## Notas de Desarrollo

### Webpack y CRACO
Usamos CRACO en el proyecto para configurar Webpack y agregar polyfills necesarios para Node.js.

### Bootstrap
Utilizamos Bootstrap 5 para el diseño responsive y componentes UI.

### Responsive Design
Diseñamos la aplicación para ser responsive y funcionar en dispositivos móviles, tablets y desktop.

---

**Versión:** 0.1.0  
**Última actualización:** Noviembre 2025

