#!/bin/bash

# =====================================================
# Script de Inicialización de Base de Datos
# Proyecto: Huerto Hogar
# =====================================================

set -e

echo "🗄️  Inicializando base de datos huerto-hogar..."

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Variables
DB_NAME="huerto-hogar"
DB_USER="root"
DB_PASSWORD="Rock.0518"
DB_HOST="localhost"
DB_PORT="3307"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SQL_FILE="$SCRIPT_DIR/../docker/mysql/init/01-init-database.sql"

# Verificar si Docker está corriendo
if ! docker ps > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker no está corriendo${NC}"
    echo "Inicia Docker Desktop y vuelve a intentar"
    exit 1
fi

# Verificar si el contenedor MySQL está corriendo
if ! docker ps | grep -q "huerto-mysql"; then
    echo -e "${YELLOW}⚠️  Contenedor MySQL no está corriendo${NC}"
    echo "Iniciando contenedor..."
    cd "$SCRIPT_DIR/.."
    docker-compose up -d mysql
    
    echo "Esperando que MySQL esté listo..."
    sleep 10
fi

# Verificar que MySQL está listo
echo -e "${YELLOW}⏳ Verificando conexión a MySQL...${NC}"
until docker exec huerto-mysql mysqladmin ping -h localhost -u root -pRock.0518 --silent; do
    echo "Esperando que MySQL esté listo..."
    sleep 2
done

echo -e "${GREEN}✅ MySQL está listo${NC}"

# Verificar si el script SQL existe
if [ ! -f "$SQL_FILE" ]; then
    echo -e "${RED}❌ No se encontró el archivo SQL: $SQL_FILE${NC}"
    exit 1
fi

# Ejecutar script SQL
echo -e "${YELLOW}📝 Ejecutando script de inicialización...${NC}"
docker exec -i huerto-mysql mysql -u root -pRock.0518 < "$SQL_FILE"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Base de datos inicializada correctamente${NC}"
else
    echo -e "${RED}❌ Error al inicializar la base de datos${NC}"
    exit 1
fi

# Verificar que la base de datos fue creada
echo -e "${YELLOW}🔍 Verificando base de datos...${NC}"
DB_EXISTS=$(docker exec huerto-mysql mysql -u root -pRock.0518 -e "SHOW DATABASES LIKE '$DB_NAME';" | grep -c "$DB_NAME" || true)

if [ "$DB_EXISTS" -gt 0 ]; then
    echo -e "${GREEN}✅ Base de datos '$DB_NAME' existe${NC}"
else
    echo -e "${RED}❌ Base de datos '$DB_NAME' no fue creada${NC}"
    exit 1
fi

# Mostrar tablas creadas
echo -e "${YELLOW}📊 Tablas creadas:${NC}"
docker exec huerto-mysql mysql -u root -pRock.0518 -D "$DB_NAME" -e "SHOW TABLES;" 2>/dev/null | tail -n +2

echo ""
echo -e "${GREEN}✅ Inicialización completada exitosamente${NC}"
echo ""
echo "📋 Información de conexión:"
echo "   Host: $DB_HOST"
echo "   Port: $DB_PORT"
echo "   Database: $DB_NAME"
echo "   Username: $DB_USER"
echo "   Password: $DB_PASSWORD"
echo ""
echo "🔗 Conectar desde MySQL Workbench:"
echo "   Hostname: 127.0.0.1"
echo "   Port: 3307 (puerto externo, 3306 interno del contenedor)"
echo "   Username: root"
echo "   Password: Rock.0518"
echo "   Default Schema: huerto-hogar"
echo ""

