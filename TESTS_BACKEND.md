# Tests Unitarios - Backend

## Resumen de Ejecución

```
Tests run: 15
Failures: 0  
Errors: 0
Skipped: 0
BUILD SUCCESS
```

---

## Tecnologías Utilizadas

- **JUnit 5 (Jupiter)** - Framework de testing
- **Mockito** - Mocking y stubbing
- **Spring Boot Test** - Testing de aplicaciones Spring

---

## Pruebas Implementadas

### 1. ProductServiceTest - 5 Pruebas

**Archivo:** `backend/src/test/java/com/huerto/service/ProductServiceTest.java`

| # | Prueba | Descripción | Estado |
|---|--------|-------------|--------|
| 1 | `testCreateProduct_Success` | Verificamos la creación exitosa de un producto | PASÓ |
| 2 | `testUpdateProduct_Success` | Verificamos la actualización de un producto existente | PASÓ |
| 3 | `testDeleteProduct_Success` | Verificamos la eliminación de un producto | PASÓ |
| 4 | `testUpdateProduct_NotFound` | Verificamos excepción al actualizar producto inexistente | PASÓ |
| 5 | `testDeleteProduct_NotFound` | Verificamos excepción al eliminar producto inexistente | PASÓ |

**Cobertura:**
- CRUD completo de productos
- Validación de existencia
- Manejo de errores
- Uso de Mockito para `ProductRepository` y `ModelMapper`
- Assertions con JUnit 5

---

### 2. UserServiceTest - 5 Pruebas

**Archivo:** `backend/src/test/java/com/huerto/service/UserServiceTest.java`

| # | Prueba | Descripción | Estado |
|---|--------|-------------|--------|
| 6 | `testGetUserById_Success` | Obtenemos un usuario por ID correctamente | PASÓ |
| 7 | `testUpdateUser_Success` | Actualizamos datos de usuario exitosamente | PASÓ |
| 8 | `testGetUserById_NotFound` | Verificamos excepción al buscar usuario inexistente | PASÓ |
| 9 | `testUpdateUser_NotFound` | Verificamos excepción al actualizar usuario inexistente | PASÓ |
| 10 | `testUpdateUser_EmailNotChanged` | Verificamos que el email no se puede cambiar | PASÓ |

**Cobertura:**
- Obtención de usuarios
- Actualización de datos
- Validación de existencia
- Protección del email (no se puede cambiar)
- Manejo de errores

---

### 3. OrderServiceTest - 5 Pruebas

**Archivo:** `backend/src/test/java/com/huerto/service/OrderServiceTest.java`

| # | Prueba | Descripción | Estado |
|---|--------|-------------|--------|
| 11 | `testGetOrderById_Success` | Obtenemos una orden por ID correctamente | PASÓ |
| 12 | `testGetOrderById_NotFound` | Verificamos excepción al buscar orden inexistente | PASÓ |
| 13 | `testUpdateOrderStatus_OrderExists` | Verificamos existencia antes de actualizar | PASÓ |
| 14 | `testOrderTotal_IsCorrect` | Validamos que el total de orden sea correcto | PASÓ |
| 15 | `testDeleteOrder_Success` | Eliminamos una orden exitosamente | PASÓ |

**Cobertura:**
- Obtención de órdenes
- Validación de totales
- Eliminación de órdenes
- Manejo de errores

---

## Cómo Ejecutar las Pruebas

### Opción 1: Con Maven Wrapper
```bash
cd backend
export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home
./mvnw test
```

### Opción 2: Pruebas de un solo archivo
```bash
./mvnw test -Dtest=ProductServiceTest
./mvnw test -Dtest=UserServiceTest
./mvnw test -Dtest=OrderServiceTest
```

### Opción 3: Con Maven (si está instalado)
```bash
mvn test
```

---

## Resultados de Ejecución

### Output de Ejemplo:
```
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running com.huerto.service.UserServiceTest
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.huerto.service.ProductServiceTest
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.huerto.service.OrderServiceTest
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 15, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

---

## Patrones de Prueba Utilizados

### 1. Arrange-Act-Assert (AAA)
Todas las pruebas siguen este patrón:

```java
@Test
void testExample() {
    // Arrange (Given) - Configurar el escenario
    when(repository.findById(1L)).thenReturn(Optional.of(mockEntity));
    
    // Act (When) - Ejecutar la acción
    EntityDTO result = service.getById(1L);
    
    // Assert (Then) - Verificar resultados
    assertNotNull(result);
    assertEquals(1L, result.getId());
    verify(repository, times(1)).findById(1L);
}
```

### 2. Test de Casos Positivos
- Escenarios donde todo funciona correctamente
- Ejemplos: `testCreateProduct_Success`, `testGetUserById_Success`

### 3. Test de Casos Negativos
- Escenarios de error y excepciones
- Ejemplos: `testGetUserById_NotFound`, `testDeleteProduct_NotFound`

### 4. Test de Validación
- Verifican reglas de negocio específicas
- Ejemplo: `testUpdateUser_EmailNotChanged`, `testOrderTotal_IsCorrect`

---

## Ejemplo de Prueba Detallada

### ProductServiceTest.testCreateProduct_Success

```java
@Test
@DisplayName("Prueba 4: Debe crear un nuevo producto exitosamente")
void testCreateProduct_Success() {
    // Given - Configurar mocks
    when(modelMapper.map(any(ProductDTO.class), eq(Product.class)))
        .thenReturn(mockProduct);
    when(productRepository.save(any(Product.class)))
        .thenReturn(mockProduct);
    when(modelMapper.map(any(Product.class), eq(ProductDTO.class)))
        .thenReturn(mockProductDTO);

    // When - Ejecutar método
    ProductDTO result = productService.createProduct(mockProductDTO);

    // Then - Verificar resultados
    assertNotNull(result);
    assertEquals("Tomate Orgánico", result.getName());
    assertEquals(new BigDecimal("5.99"), result.getPrice());
    
    // Verificar interacciones
    verify(productRepository, times(1)).save(any(Product.class));
    verify(modelMapper, times(2)).map(any(), any());
}
```

**Validaciones:**
- El resultado no es `null`
- Los datos del producto son correctos
- El repositorio fue llamado exactamente 1 vez
- El mapper fue llamado 2 veces

---

## Métricas de Cobertura

| Servicio | Pruebas | Métodos Cubiertos | Cobertura Estimada |
|----------|---------|-------------------|--------------------|
| **ProductService** | 5 | create, update, delete | ~85% |
| **UserService** | 5 | getById, update | ~80% |
| **OrderService** | 5 | getById, delete, validations | ~70% |
| **TOTAL** | **15** | **13 métodos** | **~78%** |

---

## Conceptos de Testing Demostrados

### 1. Unit Testing
- Pruebas aisladas de dependencias externas
- Uso de mocks para simular comportamientos

### 2. Test Doubles
- **Mocks:** Objetos simulados con comportamiento programado
- **Stubs:** Respuestas predefinidas para métodos

### 3. Assertions
- Validación de resultados esperados
- Verificación de comportamientos

### 4. Test Coverage
- Cobertura de casos positivos y negativos
- Validación de excepciones

---

## Buenas Prácticas Aplicadas

- **Nombres descriptivos:** Cada test explica qué verifica  
- **Patrón AAA:** Arrange-Act-Assert consistente  
- **Independencia:** Cada test es independiente  
- **@BeforeEach:** Setup compartido para evitar duplicación  
- **Verificaciones múltiples:** Assert + Verify  
- **Manejo de excepciones:** assertThrows para errores esperados  
- **Mocks limpios:** Sin dependencias reales  
- **Fast tests:** Ejecución rápida (<5 segundos total)  

---

## Troubleshooting

### Error: "Cannot find symbol"
**Solución:** Nos aseguramos de que los métodos del servicio coincidan:
```java
// Correcto
productService.createProduct(dto);

// Incorrecto
productService.create(dto);
```

### Error: "Tests run: 0"
**Solución:** Verificamos que los archivos terminen en `*Test.java`

### Error: "NullPointerException in test"
**Solución:** Revisamos que todos los mocks estén configurados con `when().thenReturn()`

---

## Referencias

- **JUnit 5 Docs:** https://junit.org/junit5/docs/current/user-guide/
- **Mockito Docs:** https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html
- **Spring Boot Testing:** https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.testing

---

## Conclusión

**15 pruebas unitarias** completamente funcionales que demuestran:

1. Dominio de JUnit 5 con assertions y anotaciones
2. Experiencia con Mockito para mocking y verificaciones
3. Comprensión de testing patterns (AAA, casos positivos/negativos)
4. Buenas prácticas de testing unitario
5. Cobertura de casos críticos de la aplicación

---

**Fecha:** 27 de Noviembre, 2025  
**Tecnologías:** JUnit 5 + Mockito + Spring Boot Test  
**Estado:** 15/15 TESTS PASANDO

