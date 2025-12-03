#!/bin/bash

echo "=== Base de Datos: huerto-hogar ==="
echo ""

echo "--- Tablas disponibles ---"
docker exec huerto-mysql mysql -uroot -pRock.0518 -e "USE \`huerto-hogar\`; SHOW TABLES;" 2>/dev/null

echo ""
echo "--- Usuarios ---"
docker exec huerto-mysql mysql -uroot -pRock.0518 -e "USE \`huerto-hogar\`; SELECT id, name, email, enabled FROM users;" 2>/dev/null

echo ""
echo "--- Productos ---"
docker exec huerto-mysql mysql -uroot -pRock.0518 -e "USE \`huerto-hogar\`; SELECT id, name, price, stock FROM products LIMIT 10;" 2>/dev/null

echo ""
echo "--- Órdenes ---"
docker exec huerto-mysql mysql -uroot -pRock.0518 -e "USE \`huerto-hogar\`; SELECT id, total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 5;" 2>/dev/null

echo ""
echo "--- Conteo de registros ---"
docker exec huerto-mysql mysql -uroot -pRock.0518 -e "USE \`huerto-hogar\`; SELECT 'users' as tabla, COUNT(*) as total FROM users UNION ALL SELECT 'products', COUNT(*) FROM products UNION ALL SELECT 'orders', COUNT(*) FROM orders;" 2>/dev/null

