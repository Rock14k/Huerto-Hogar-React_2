#!/bin/bash

# =====================================================
# Script de Despliegue Automatizado - Backend AWS EC2
# =====================================================

echo "Iniciando despliegue del Backend en AWS EC2..."

# Colores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# =====================================================
# 1. VERIFICACIONES PREVIAS
# =====================================================

echo -e "${YELLOW}Verificando prerrequisitos...${NC}"

# Verificamos Java 17
if ! command -v java &> /dev/null; then
    echo -e "${RED}Java no encontrado. Instalamos Java 17.${NC}"
    exit 1
fi

JAVA_VERSION=$(java -version 2>&1 | head -n 1 | cut -d'"' -f2 | cut -d'.' -f1)
if [ "$JAVA_VERSION" != "17" ]; then
    echo -e "${RED}Se requiere Java 17. Version actual: $JAVA_VERSION${NC}"
    echo "Instalamos con: sudo amazon-linux-extras install corretto17"
    exit 1
fi

echo -e "${GREEN}Java 17 detectado${NC}"

# =====================================================
# 2. VARIABLES DE AMBIENTE
# =====================================================

echo -e "${YELLOW}Configurando variables de ambiente...${NC}"

# Verificamos si existe archivo .env
ENV_FILE="${HOME}/.env.huerto-backend"
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}No se encontró $ENV_FILE${NC}"
    echo "Creamos el archivo con las siguientes variables:"
    echo "  DB_USERNAME=admin"
    echo "  DB_PASSWORD=tu-password"
    echo "  DB_URL=jdbc:mysql://tu-rds:3306/huertohogar"
    echo "  JWT_SECRET=tu-secret-64-chars"
    echo "  CORS_ORIGINS=http://tu-frontend-ip:80,http://tu-frontend-ip:3000"
    echo ""
    read -p "¿Deseamos crear el archivo ahora? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "DB_USERNAME: " DB_USERNAME
        read -p "DB_PASSWORD: " DB_PASSWORD
        read -p "DB_URL (jdbc:mysql://...): " DB_URL
        read -p "JWT_SECRET (64 caracteres): " JWT_SECRET
        read -p "CORS_ORIGINS (separados por coma): " CORS_ORIGINS
        
        cat > "$ENV_FILE" << EOF
DB_USERNAME=$DB_USERNAME
DB_PASSWORD=$DB_PASSWORD
DB_URL=$DB_URL
JWT_SECRET=$JWT_SECRET
CORS_ORIGINS=$CORS_ORIGINS
SPRING_PROFILES_ACTIVE=aws
EOF
        echo -e "${GREEN}Archivo $ENV_FILE creado${NC}"
    else
        exit 1
    fi
fi

# Cargamos variables
export $(cat "$ENV_FILE" | grep -v '^#' | xargs)
echo -e "${GREEN}Variables de ambiente cargadas${NC}"

# =====================================================
# 3. BUILD DEL PROYECTO
# =====================================================

echo -e "${YELLOW}Construyendo proyecto...${NC}"

cd backend

# Limpiamos builds anteriores
./mvnw clean

# Build con tests
echo "Ejecutando tests..."
./mvnw test

if [ $? -ne 0 ]; then
    echo -e "${RED}Tests fallaron. No podemos desplegar.${NC}"
    exit 1
fi

echo -e "${GREEN}Tests pasaron correctamente${NC}"

# Build del JAR
echo "Creando JAR de producción..."
./mvnw package -DskipTests

if [ $? -ne 0 ]; then
    echo -e "${RED}Build falló${NC}"
    exit 1
fi

echo -e "${GREEN}Build exitoso${NC}"

# =====================================================
# 4. BACKUP DEL JAR ANTERIOR (si existe)
# =====================================================

if [ -f "target/huerto-hogar-backend-1.0.0.jar" ]; then
    echo -e "${YELLOW}Creando backup del JAR anterior...${NC}"
    cp target/huerto-hogar-backend-1.0.0.jar target/huerto-hogar-backend-1.0.0.jar.backup.$(date +%Y%m%d_%H%M%S)
    echo -e "${GREEN}Backup creado${NC}"
fi

# =====================================================
# 5. DETENER SERVICIO ACTUAL
# =====================================================

echo -e "${YELLOW}Deteniendo servicio actual...${NC}"

if systemctl is-active --quiet huerto-backend; then
    sudo systemctl stop huerto-backend
    echo -e "${GREEN}Servicio detenido${NC}"
else
    echo -e "${YELLOW}Servicio no estaba corriendo${NC}"
fi

# =====================================================
# 6. VERIFICAR CONEXIÓN A BASE DE DATOS
# =====================================================

echo -e "${YELLOW}Verificando conexión a base de datos...${NC}"

# Extraemos host de DB_URL
DB_HOST=$(echo $DB_URL | sed -n 's/.*\/\/\([^:]*\).*/\1/p')
DB_PORT=3306

if [ -n "$DB_HOST" ]; then
    timeout 5 bash -c "cat < /dev/null > /dev/tcp/$DB_HOST/$DB_PORT" 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}Base de datos accesible${NC}"
    else
        echo -e "${RED}No podemos conectar a la base de datos: $DB_HOST:$DB_PORT${NC}"
        echo "Verificamos Security Groups y que RDS esté corriendo"
        exit 1
    fi
fi

# =====================================================
# 7. INICIAR SERVICIO
# =====================================================

echo -e "${YELLOW}Iniciando servicio...${NC}"

sudo systemctl start huerto-backend

# Esperamos a que inicie
echo "Esperando que el servicio inicie (30 segundos)..."
sleep 30

# =====================================================
# 8. VERIFICAR SALUD DEL SERVICIO
# =====================================================

echo -e "${YELLOW}Verificando salud del servicio...${NC}"

# Verificamos que el servicio esté activo
if systemctl is-active --quiet huerto-backend; then
    echo -e "${GREEN}Servicio systemd está activo${NC}"
else
    echo -e "${RED}Servicio no está activo${NC}"
    echo "Ver logs con: sudo journalctl -u huerto-backend -n 50"
    exit 1
fi

# Verificamos endpoint de salud
MAX_RETRIES=10
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/products 2>/dev/null)
    
    if [ "$HTTP_STATUS" == "200" ] || [ "$HTTP_STATUS" == "401" ]; then
        echo -e "${GREEN}Backend respondiendo correctamente${NC}"
        break
    else
        echo "Intento $(($RETRY_COUNT + 1))/$MAX_RETRIES - Status: $HTTP_STATUS"
        RETRY_COUNT=$(($RETRY_COUNT + 1))
        sleep 5
    fi
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo -e "${RED}Backend no responde después de $MAX_RETRIES intentos${NC}"
    echo "Ver logs con: sudo journalctl -u huerto-backend -n 50"
    exit 1
fi

# =====================================================
# 9. PRUEBAS POST-DESPLIEGUE
# =====================================================

echo -e "${YELLOW}Ejecutando pruebas post-despliegue...${NC}"

# Test 1: API disponible
API_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/products)
if [ "$API_STATUS" == "200" ] || [ "$API_STATUS" == "401" ]; then
    echo -e "${GREEN}API endpoint: OK${NC}"
else
    echo -e "${RED}API endpoint: FAIL (Status: $API_STATUS)${NC}"
fi

# Test 2: Swagger disponible
SWAGGER_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/swagger-ui.html)
if [ "$SWAGGER_STATUS" == "200" ]; then
    echo -e "${GREEN}Swagger UI: OK${NC}"
else
    echo -e "${YELLOW}Swagger UI: No disponible (Status: $SWAGGER_STATUS)${NC}"
fi

# =====================================================
# 10. RESUMEN
# =====================================================

echo ""
echo "=========================================="
echo -e "${GREEN}DESPLIEGUE COMPLETADO EXITOSAMENTE${NC}"
echo "=========================================="
echo ""
echo "URLs Disponibles:"
PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo "N/A")
echo "   Backend:  http://$PUBLIC_IP:8080"
echo "   Swagger:  http://$PUBLIC_IP:8080/swagger-ui.html"
echo ""
echo "Estado del Servicio:"
sudo systemctl status huerto-backend --no-pager | head -10
echo ""
echo "Ver logs en tiempo real:"
echo "   sudo journalctl -u huerto-backend -f"
echo ""
echo "Detener servicio:"
echo "   sudo systemctl stop huerto-backend"
echo ""

# =====================================================
# FIN DEL SCRIPT
# =====================================================
