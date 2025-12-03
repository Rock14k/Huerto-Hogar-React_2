# Huerto Hogar - E-commerce de Productos Orgánicos

Es una plataforma completa de e-commerce desarrollada con React (Frontend) y Spring Boot (Backend) para la venta de productos orgánicos, lacteos etc...

---

## Inicio Rápido

### Prerrequisitos
- **Node.js** 16+ y npm
- **Java** 17
- **Maven** 3.6+
- **MySQL** (opcional, H2 para desarrollo)

### 1. Clonar el Repositorio
```bash
git clone <repository-url>
cd huerto-hogar-react
```

### 2. Configurar Backend
```bash
cd backend
./mvnw clean install
./mvnw spring-boot:run
```

El backend estará disponible en: `http://localhost:8080`

### 3. Configurar Frontend
```bash
npm install
npm start
```

El frontend estará disponible en: `http://localhost:3000`

---

## Características

### Para Usuarios
- Navegación y búsqueda de productos
- Carrito de compras
- Proceso de checkout
- Gestión de perfil
- Historial de pedidos
- Autenticación segura con JWT

### Para Administradores
- Dashboard con estadísticas
- CRUD completo de productos
- Gestión de usuarios
- Gestión de pedidos
- Reportes de ventas
- Exportación de datos (CSV, PDF, Excel)

---

## Arquitectura

### Frontend
- **React 19.2.0** - Framework principal
- **React Router** - Enrutamiento
- **Bootstrap 5** - UI Framework
- **Axios** - Cliente HTTP
- **Context API** - Gestión de estado

### Backend
- **Spring Boot 3.2.0** - Framework principal
- **Spring Security** - Seguridad
- **JWT** - Autenticación
- **Spring Data JPA** - Persistencia
- **MySQL/H2** - Base de datos

---

## Estructura del Proyecto

```
huerto-hogar-react/
├── backend/                 # Backend Spring Boot
│   ├── src/
│   │   ├── main/java/      # Código fuente
│   │   └── test/           # Tests unitarios
│   └── pom.xml
├── src/                     # Frontend React
│   ├── components/         # Componentes
│   ├── pages/              # Páginas
│   ├── context/            # Contextos
│   ├── services/           # Servicios API
│   └── ...
├── TESTS_BACKEND.md        # Documentación tests backend
├── TESTS_FRONTEND.md       # Documentación tests frontend
├── DOCUMENTACION_BACKEND.md # Documentación completa backend
├── DOCUMENTACION_FRONTEND.md # Documentación completa frontend
├── GUIA_RAPIDA_TESTS_SWAGGER.md # Guía rápida Swagger
├── GUIA_RAPIDA_TESTING_FRONTEND.md # Guía rápida tests frontend
└── README.md               # Este archivo
```

---

## Testing

### Backend
```bash
cd backend
./mvnw test
```
**Resultado:** 15 pruebas unitarias pasando

Ver detalles en: `TESTS_BACKEND.md`

### Frontend
```bash
npm test
```
**Resultado:** 39 pruebas unitarias pasando

Ver detalles en: `TESTS_FRONTEND.md`

---

## Documentación

### Documentación Completa
- **Backend:** `DOCUMENTACION_BACKEND.md`
- **Frontend:** `DOCUMENTACION_FRONTEND.md`

### Guías Rápidas
- **Swagger:** `GUIA_RAPIDA_TESTS_SWAGGER.md`
- **Tests Frontend:** `GUIA_RAPIDA_TESTING_FRONTEND.md`

### Swagger UI
Accede a la documentación interactiva de la API:
```
http://localhost:8080/swagger-ui.html
```

---

## Autenticación

### Usuarios de Prueba

**Administradores:**
- Email: `huertohogar.info@gmail.com` / Password: `admin123`
- Email: `ha.durant@duocuc.cl` / Password: `admin123`

**Usuario Regular:**
- Email: `usuario@test.com` / Password: `user123`

### Flujo de Autenticación
1. Usuario inicia sesión con email y contraseña
2. Backend valida y retorna token JWT
3. Token se almacena en localStorage
4. Token se incluye en todas las peticiones HTTP

---

## Base de Datos

### Desarrollo
- **H2 Database** (en memoria)
- Se inicializa automáticamente con datos de prueba

### Producción
- **MySQL**
- Configuración en `backend/src/main/resources/application.properties`

---

## Scripts Disponibles

### Frontend
```bash
npm start      # Inicia servidor de desarrollo
npm build      # Construye para producción
npm test       # Ejecuta tests
```

### Backend
```bash
./mvnw spring-boot:run    # Inicia servidor
./mvnw test               # Ejecuta tests
./mvnw clean package      # Construye JAR
```

---

## Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Perfil del usuario

### Productos
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto (ADMIN)
- `PUT /api/products/{id}` - Actualizar (ADMIN)
- `DELETE /api/products/{id}` - Eliminar (ADMIN)

### Órdenes
- `GET /api/orders/my-orders` - Mis órdenes
- `POST /api/orders` - Crear orden
- `PATCH /api/orders/{id}/status` - Actualizar estado (ADMIN)

Ver documentación completa en Swagger UI.

---

## Seguridad

- Autenticación JWT
- Roles y permisos (USER, ADMIN)
- Contraseñas encriptadas con BCrypt
- Validación de datos en backend y frontend
- CORS configurado
- Protección de rutas en frontend

---

## Tecnologías Utilizadas

### Frontend
- React, React Router, Bootstrap, Axios, i18next, Chart.js

### Backend
- Spring Boot, Spring Security, JWT, JPA, MySQL, Swagger

### Testing
- Jest, React Testing Library, JUnit 5, Mockito

---

## Troubleshooting

### Backend no inicia
- Verifica que Java 17 esté instalado
- Verifica que el puerto 8080 esté libre
- Revisa los logs en la consola

### Frontend no conecta con Backend
- Verifica que el backend esté corriendo
- Verifica la URL en `.env`: `REACT_APP_API_URL=http://localhost:8080/api`
- Revisa la consola del navegador para errores CORS

### Tests fallan
- Ejecuta `npm install` en frontend
- Ejecuta `./mvnw clean install` en backend
- Verifica que todas las dependencias estén instaladas

---


---

## Autores

Hawk Durant

---

## Contacto

Correo: hawkdurant.jed@gmail.com
Github: Rock14k


---

**Versión:** 1.0.0  
**Última actualización:** 30 Noviembre 2025
