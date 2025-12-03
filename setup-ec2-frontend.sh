#!/bin/bash

# =====================================================
# Script de Setup Inicial - Frontend EC2
# =====================================================

echo "Configurando instancia EC2 para Frontend..."

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# =====================================================
# 1. INSTALAR NODE.JS
# =====================================================

echo -e "${YELLOW}Instalando Node.js...${NC}"

if ! command -v node &> /dev/null; then
    curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
    sudo yum install -y nodejs
    echo -e "${GREEN}Node.js instalado${NC}"
else
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}Node.js ya está instalado: $NODE_VERSION${NC}"
fi

# =====================================================
# 2. INSTALAR NGINX (OPCIONAL)
# =====================================================

echo -e "${YELLOW}¿Deseamos instalar Nginx? (Recomendado)${NC}"
read -p "Instalar Nginx? (y/n) " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    if ! command -v nginx &> /dev/null; then
        sudo amazon-linux-extras install nginx1 -y
        echo -e "${GREEN}Nginx instalado${NC}"
    else
        echo -e "${GREEN}Nginx ya está instalado${NC}"
    fi
fi

# =====================================================
# 3. INSTALAR SERVE (OPCIONAL)
# =====================================================

echo -e "${YELLOW}¿Deseamos instalar serve? (Alternativa a Nginx)${NC}"
read -p "Instalar serve? (y/n) " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    if ! command -v serve &> /dev/null; then
        sudo npm install -g serve
        echo -e "${GREEN}serve instalado${NC}"
    else
        echo -e "${GREEN}serve ya está instalado${NC}"
    fi
fi

# =====================================================
# 4. CONFIGURAR FIREWALL
# =====================================================

echo -e "${YELLOW}Configurando firewall...${NC}"

# Abrimos puertos 80 y 3000
sudo firewall-cmd --permanent --add-port=80/tcp 2>/dev/null || \
sudo firewall-cmd --permanent --add-port=3000/tcp 2>/dev/null || \
sudo ufw allow 80/tcp 2>/dev/null || \
sudo ufw allow 3000/tcp 2>/dev/null || \
echo "Asegúrate de abrir los puertos 80 y 3000 en el Security Group de EC2"

echo -e "${GREEN}Firewall configurado${NC}"

# =====================================================
# 5. CREAR ARCHIVO .env.production
# =====================================================

echo -e "${YELLOW}Configurando variables de ambiente...${NC}"

if [ ! -f ".env.production" ]; then
    read -p "IP o dominio del backend EC2: " BACKEND_IP
    read -p "Puerto del backend (default 8080): " BACKEND_PORT
    BACKEND_PORT=${BACKEND_PORT:-8080}
    
    cat > .env.production << EOF
REACT_APP_API_URL=http://${BACKEND_IP}:${BACKEND_PORT}/api
EOF
    echo -e "${GREEN}Archivo .env.production creado${NC}"
else
    echo -e "${GREEN}Archivo .env.production ya existe${NC}"
    echo "Contenido actual:"
    cat .env.production
fi

# =====================================================
# 6. PERMISOS DE EJECUCIÓN
# =====================================================

echo -e "${YELLOW}Configurando permisos...${NC}"

chmod +x deploy-frontend-aws.sh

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
echo "1. Verifica que .env.production tenga la IP correcta del backend"
echo "2. Ejecuta: ./deploy-frontend-aws.sh"
echo ""
echo "Comandos útiles:"
echo "  Ver logs Nginx: sudo tail -f /var/log/nginx/access.log"
echo "  Reiniciar Nginx: sudo systemctl restart nginx"
echo "  Ver procesos serve: ps aux | grep serve"
echo ""

