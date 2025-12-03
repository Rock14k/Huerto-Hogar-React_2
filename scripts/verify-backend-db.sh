#!/bin/bash

echo "=== Verificando conexión del Backend a MySQL ==="
echo ""

DB_NAME="huerto-hogar"
DB_USER="root"
DB_PASS="Rock.0518"
CONTAINER_NAME="huerto-mysql"

echo "1. Verificando que el contenedor MySQL está corriendo..."
if ! docker ps | grep -q "$CONTAINER_NAME"; then
    echo "ERROR: El contenedor $CONTAINER_NAME no está corriendo"
    exit 1
fi
echo "OK: Contenedor MySQL está corriendo"
echo ""

echo "2. Verificando conexión desde el host al puerto 3307..."
if nc -z localhost 3307 2>/dev/null; then
    echo "OK: Puerto 3307 está accesible"
else
    echo "ERROR: Puerto 3307 no está accesible"
    exit 1
fi
echo ""

echo "3. Verificando datos en la base de datos..."
docker exec "$CONTAINER_NAME" mysql -u"$DB_USER" -p"$DB_PASS" -e "USE \`$DB_NAME\`; SELECT COUNT(*) as total_usuarios FROM users; SELECT COUNT(*) as total_productos FROM products;" 2>/dev/null
echo ""

echo "4. Verificando últimas inserciones..."
echo "Últimos usuarios creados:"
docker exec "$CONTAINER_NAME" mysql -u"$DB_USER" -p"$DB_PASS" -e "USE \`$DB_NAME\`; SELECT id, name, email, created_at FROM users ORDER BY created_at DESC LIMIT 3;" 2>/dev/null
echo ""
echo "Últimos productos creados:"
docker exec "$CONTAINER_NAME" mysql -u"$DB_USER" -p"$DB_PASS" -e "USE \`$DB_NAME\`; SELECT id, name, price, created_at FROM products ORDER BY created_at DESC LIMIT 3;" 2>/dev/null
echo ""

echo "5. Verificando si el backend está corriendo..."
if curl -s http://localhost:8080/swagger-ui.html > /dev/null 2>&1; then
    echo "OK: Backend está respondiendo en http://localhost:8080"
else
    echo "ADVERTENCIA: Backend no está respondiendo en http://localhost:8080"
fi
echo ""

echo "=== Instrucciones ==="
echo "Si los datos no aparecen después de crear usuarios/productos desde Swagger:"
echo "1. Verifica que el backend esté usando el profile 'local-mysql'"
echo "2. Reinicia el backend usando: ./backend/start-backend.sh"
echo "3. Verifica los logs del backend para ver qué base de datos está usando"
echo "4. Asegúrate de que el backend esté conectado a MySQL y no a H2"
echo ""

