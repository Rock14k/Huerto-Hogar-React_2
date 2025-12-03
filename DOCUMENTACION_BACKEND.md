# Documentación Backend - Huerto Hogar

## Descripción General

Backend REST API desarrollado con Spring Boot para la plataforma de e-commerce Huerto Hogar. Proporciona endpoints para autenticación, gestión de productos, órdenes, usuarios y reportes de ventas, con seguridad basada en JWT y roles.

---

## Tecnologías Utilizadas

### Core
- **Spring Boot 3.2.0** - Framework principal
- **Java 17** - Lenguaje de programación
- **Maven** - Gestión de dependencias

### Persistencia
- **Spring Data JPA** - Abstracción de acceso a datos
- **Hibernate** - ORM
- **MySQL** - Base de datos de producción
- **H2 Database** - Base de datos en memoria para desarrollo

### Seguridad
- **Spring Security** - Framework de seguridad
- **JWT (jjwt 0.12.3)** - Tokens de autenticación
- **BCrypt** - Encriptación de contraseñas

### Validación
- **Spring Boot Validation** - Validación de datos
- **Jakarta Validation** - Anotaciones de validación

### Documentación
- **SpringDoc OpenAPI 3.0** - Documentación de API (Swagger)

### Utilidades
- **Lombok** - Reducción de boilerplate
- **ModelMapper** - Mapeo de objetos

---

## Estructura del Proyecto

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/huerto/
│   │   │   ├── config/          # Configuraciones
│   │   │   ├── controller/      # Controladores REST
│   │   │   ├── dto/             # Data Transfer Objects
│   │   │   ├── exception/       # Manejo de excepciones
│   │   │   ├── model/           # Entidades JPA
│   │   │   ├── repository/      # Repositorios JPA
│   │   │   ├── security/        # Configuración de seguridad
│   │   │   └── service/         # Lógica de negocio
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/huerto/service/  # Tests unitarios
└── pom.xml
```

---

## Endpoints de la API

### Autenticación (`/api/auth`)
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/me` - Obtener perfil del usuario autenticado
- `PUT /api/auth/me/profile` - Actualizar perfil
- `PUT /api/auth/me/password` - Cambiar contraseña

### Productos (`/api/products`)
- `GET /api/products` - Listar todos los productos (público)
- `GET /api/products/{id}` - Obtener producto por ID (público)
- `POST /api/products` - Crear producto (ADMIN)
- `PUT /api/products/{id}` - Actualizar producto (ADMIN)
- `DELETE /api/products/{id}` - Eliminar producto (ADMIN)

### Órdenes (`/api/orders`)
- `GET /api/orders` - Listar todas las órdenes (ADMIN)
- `GET /api/orders/my-orders` - Obtener mis órdenes
- `GET /api/orders/{id}` - Obtener orden por ID
- `POST /api/orders` - Crear orden
- `PATCH /api/orders/{id}/status` - Actualizar estado (ADMIN)
- `DELETE /api/orders/{id}` - Eliminar orden (ADMIN)

### Usuarios (`/api/users`)
- `GET /api/users` - Listar usuarios (ADMIN)
- `GET /api/users/{id}` - Obtener usuario por ID (ADMIN)
- `PUT /api/users/{id}` - Actualizar usuario (ADMIN)
- `DELETE /api/users/{id}` - Eliminar usuario (ADMIN)

### Ventas (`/api/sales`)
- `GET /api/sales` - Listar ventas (ADMIN)
- `GET /api/sales/report` - Reporte de ventas (ADMIN)

---

## Modelos de Datos

### User
- id, name, email, password, phone, rut
- address (embeddable)
- roles (ROLE_USER, ROLE_ADMIN)
- enabled, photoURL, displayName
- createdAt, updatedAt

### Product
- id, name, description, price, originalPrice
- category, image, stock
- rating, reviews, isNew, isSale, discount
- energy, benefits, uses
- recipe (embeddable)
- purchaseCount

### Order
- id, user, items, total, subtotal
- shippingCost, discount, status
- customer (embeddable), paymentMethod
- createdAt, updatedAt, deliveredAt
- statusHistory

### OrderItem
- id, productId, name, price, quantity, image
- order (relación)

### Sale
- id, order, total, date, customerInfo

---

## Seguridad

### Autenticación JWT
1. Usuario se autentica con email y contraseña
2. Backend genera token JWT con expiración
3. Token se envía en header: `Authorization: Bearer <token>`
4. Backend valida token en cada petición

### Configuración de Seguridad
- CORS configurado para desarrollo local
- CSRF deshabilitado (API REST)
- Endpoints públicos: `/api/auth/register`, `/api/auth/login`
- Endpoints protegidos requieren autenticación
- Endpoints de administración requieren rol ADMIN

### Roles y Permisos
- **ROLE_USER**: Acceso a productos, creación de órdenes, gestión de perfil
- **ROLE_ADMIN**: Acceso completo + gestión de productos, usuarios, órdenes, reportes

---

## Base de Datos

### Desarrollo (H2)
```properties
spring.datasource.url=jdbc:h2:mem:huertohogar
spring.jpa.hibernate.ddl-auto=create-drop
```

### Producción (MySQL)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/huerto_hogar
spring.jpa.hibernate.ddl-auto=update
spring.datasource.username=root
spring.datasource.password=Rock.0518
```

### Entidades Principales
- users
- products
- orders
- order_items
- order_status_history
- sales
- user_roles
- product_benefits
- product_uses

---

## Configuración

### application.properties
```properties
# JWT
jwt.secret=tu-secret-key-muy-segura-y-larga
jwt.expiration=86400000

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/huerto_hogar
spring.datasource.username=root
spring.datasource.password=Rock.0518

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
```

---

## Swagger UI

### Acceso
```
http://localhost:8080/swagger-ui.html
```

### Características
- Documentación interactiva de todos los endpoints
- Prueba de endpoints directamente desde la interfaz
- Autenticación JWT integrada
- Ejemplos de request/response

---

## Testing

### Pruebas Implementadas
- **15 pruebas unitarias** en total
- **3 archivos de prueba**:
  - ProductServiceTest.java (5 pruebas)
  - UserServiceTest.java (5 pruebas)
  - OrderServiceTest.java (5 pruebas)

### Ejecutar Tests
```bash
cd backend
./mvnw test
```

Ver documentación completa en `TESTS_BACKEND.md`

---

## Inicialización de Datos

### DataInitializer
Al iniciar la aplicación, creamos automáticamente:
- 2 usuarios administradores
- 1 usuario de prueba
- 10 productos de ejemplo

### Usuarios de Prueba
- **Admin 1**: huertohogar.info@gmail.com / admin123
- **Admin 2**: ha.durant@duocuc.cl / admin123
- **Usuario**: usuario@test.com / user123

---

## Manejo de Excepciones

### GlobalExceptionHandler
Manejo centralizado de excepciones:
- `ConstraintViolationException` - Errores de validación
- `MethodArgumentNotValidException` - Validación de argumentos
- `RuntimeException` - Errores de negocio
- `Exception` - Errores genéricos

Respuestas estructuradas con mensajes de error claros.

---

## Dependencias Principales

```xml
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-api</artifactId>
        <version>0.12.3</version>
    </dependency>
    <dependency>
        <groupId>org.springdoc</groupId>
        <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
        <version>2.2.0</version>
    </dependency>
</dependencies>
```

---

## Cómo Ejecutar

### Requisitos
- Java 17
- Maven 3.6+
- MySQL (para producción) o H2 (para desarrollo)

### Desarrollo
```bash
cd backend
./mvnw spring-boot:run
```

### Producción
```bash
cd backend
./mvnw clean package
java -jar target/huerto-hogar-backend-1.0.0.jar
```

---

## Características Principales

- Autenticación JWT robusta
- Roles y permisos granulares
- CRUD completo de productos
- Gestión de órdenes y pedidos
- Reportes de ventas
- Validación de datos
- Manejo centralizado de excepciones
- Documentación Swagger
- Tests unitarios
- CORS configurado
- Seguridad de contraseñas con BCrypt

---

**Versión:** 1.0.0  
**Última actualización:** Noviembre 2025

