#!/bin/bash

# =====================================================
# Script de Setup Inicial - Backend EC2
# =====================================================

echo "Configurando instancia EC2 para Backend..."

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# =====================================================
# 1. INSTALAR JAVA 17
# =====================================================

echo -e "${YELLOW}Instalando Java 17...${NC}"

if ! command -v java &> /dev/null; then
    sudo amazon-linux-extras install corretto17 -y
    echo -e "${GREEN}Java 17 instalado${NC}"
else
    JAVA_VERSION=$(java -version 2>&1 | head -n 1 | cut -d'"' -f2 | cut -d'.' -f1)
    if [ "$JAVA_VERSION" == "17" ]; then
        echo -e "${GREEN}Java 17 ya está instalado${NC}"
    else
        echo -e "${YELLOW}Java $JAVA_VERSION detectado, instalando Java 17...${NC}"
        sudo amazon-linux-extras install corretto17 -y
    fi
fi

# =====================================================
# 2. CONFIGURAR SERVICIO SYSTEMD
# =====================================================

echo -e "${YELLOW}Configurando servicio systemd...${NC}"

CURRENT_DIR=$(pwd)
SERVICE_FILE="/etc/systemd/system/huerto-backend.service"

# Actualizamos la ruta en el archivo de servicio
sed "s|/home/ec2-user/huerto-hogar-react|$CURRENT_DIR/..|g" backend/huerto-backend.service | sudo tee $SERVICE_FILE > /dev/null

# Recargamos systemd
sudo systemctl daemon-reload
sudo systemctl enable huerto-backend

echo -e "${GREEN}Servicio systemd configurado${NC}"

# =====================================================
# 3. CONFIGURAR FIREWALL
# =====================================================

echo -e "${YELLOW}Configurando firewall...${NC}"

# Abrimos puerto 8080
sudo firewall-cmd --permanent --add-port=8080/tcp 2>/dev/null || \
sudo ufw allow 8080/tcp 2>/dev/null || \
echo "Asegúrate de abrir el puerto 8080 en el Security Group de EC2"

echo -e "${GREEN}Firewall configurado${NC}"

# =====================================================
# 4. CREAR ARCHIVO .env
# =====================================================

echo -e "${YELLOW}Configurando variables de ambiente...${NC}"

ENV_FILE="${HOME}/.env.huerto-backend"

if [ ! -f "$ENV_FILE" ]; then
    echo "Creamos archivo de variables de ambiente..."
    cat > "$ENV_FILE" << 'EOF'
# Configuración de Base de Datos
DB_USERNAME=admin
DB_PASSWORD=tu-password-aqui
DB_URL=jdbc:mysql://tu-rds-endpoint:3306/huertohogar

# Configuración JWT
JWT_SECRET=5367566B59703373367639792F423F4528482B4D6251655468576D5A71347437

# CORS Origins (IPs o dominios del frontend)
CORS_ORIGINS=http://tu-frontend-ip:80,http://tu-frontend-ip:3000

# Profile de Spring
SPRING_PROFILES_ACTIVE=aws
EOF
    echo -e "${GREEN}Archivo $ENV_FILE creado${NC}"
    echo -e "${YELLOW}IMPORTANTE: Edita $ENV_FILE con tus valores reales${NC}"
else
    echo -e "${GREEN}Archivo $ENV_FILE ya existe${NC}"
fi

# =====================================================
# 5. PERMISOS DE EJECUCIÓN
# =====================================================

echo -e "${YELLOW}Configurando permisos...${NC}"

chmod +x deploy-backend-aws.sh
chmod +x backend/mvnw

echo -e "${GREEN}Permisos configurados${NC}"

# =====================================================
# RESUMEN
# =====================================================

echo ""
echo "=========================================="
echo -e "${GREEN}SETUP COMPLETADO${NC}"
echo "=========================================="
echo ""
echo "Próximos pasos:"
echo "1. Edita $ENV_FILE con tus valores reales"
echo "2. Ejecuta: ./deploy-backend-aws.sh"
echo ""
echo "Comandos útiles:"
echo "  Ver logs: sudo journalctl -u huerto-backend -f"
echo "  Iniciar:  sudo systemctl start huerto-backend"
echo "  Detener:  sudo systemctl stop huerto-backend"
echo "  Estado:   sudo systemctl status huerto-backend"
echo ""

