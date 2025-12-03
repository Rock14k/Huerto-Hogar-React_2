#!/bin/bash

# =====================================================
# Script para Iniciar MySQL con Docker
# Proyecto: Huerto Hogar
# =====================================================

set -e

echo "🚀 Iniciando MySQL con Docker..."

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Ir al directorio raíz del proyecto
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR/.."
cd "$PROJECT_ROOT"

# Verificar si Docker está instalado
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo "Instala Docker Desktop desde: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Verificar si Docker está corriendo
if ! docker ps > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker no está corriendo${NC}"
    echo "Inicia Docker Desktop y vuelve a intentar"
    exit 1
fi

# Verificar si docker-compose está disponible
if command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
elif docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
else
    echo -e "${RED}❌ docker-compose no está disponible${NC}"
    exit 1
fi

# Iniciar MySQL
echo -e "${YELLOW}📦 Iniciando contenedor MySQL...${NC}"
$COMPOSE_CMD up -d mysql

# Esperar a que MySQL esté listo
echo -e "${YELLOW}⏳ Esperando que MySQL esté listo...${NC}"
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if docker exec huerto-mysql mysqladmin ping -h localhost -u root -pRock.0518 --silent 2>/dev/null; then
        echo -e "${GREEN}✅ MySQL está listo${NC}"
        break
    fi
    
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "   Intento $RETRY_COUNT/$MAX_RETRIES..."
    sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo -e "${RED}❌ MySQL no respondió después de $MAX_RETRIES intentos${NC}"
    echo "Ver logs con: docker logs huerto-mysql"
    exit 1
fi

# Verificar que la base de datos existe
echo -e "${YELLOW}🔍 Verificando base de datos...${NC}"
sleep 2

DB_EXISTS=$(docker exec huerto-mysql mysql -u root -pRock.0518 -e "SHOW DATABASES LIKE 'huerto-hogar';" 2>/dev/null | grep -c "huerto-hogar" || true)

if [ "$DB_EXISTS" -gt 0 ]; then
    echo -e "${GREEN}✅ Base de datos 'huerto-hogar' existe${NC}"
else
    echo -e "${YELLOW}⚠️  Base de datos 'huerto-hogar' no existe aún${NC}"
    echo "Ejecuta: ./scripts/init-database.sh"
fi

# Mostrar información
echo ""
echo -e "${GREEN}✅ MySQL está corriendo${NC}"
echo ""
echo " Información de conexión:"
echo "   Container: huerto-mysql"
echo "   Host: localhost"
echo "   Port: 3307 (puerto externo, 3306 interno)"
echo "   Database: huerto-hogar"
echo "   Username: root"
echo "   Password: Rock.0518"
echo ""
echo "🔧 Comandos útiles:"
echo "   Ver logs:        docker logs -f huerto-mysql"
echo "   Detener:         docker-compose down"
echo "   Conectar:        docker exec -it huerto-mysql mysql -u root -pRock.0518"
echo "   Inicializar BD:  ./scripts/init-database.sh"
echo ""

