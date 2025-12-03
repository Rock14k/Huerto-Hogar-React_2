#!/bin/bash

# =====================================================
# Script de Despliegue Automatizado - Frontend AWS EC2
# =====================================================

echo "Iniciando despliegue del Frontend en AWS EC2..."

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# =====================================================
# 1. VERIFICACIONES PREVIAS
# =====================================================

echo -e "${YELLOW}Verificando prerrequisitos...${NC}"

# Verificamos Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js no encontrado${NC}"
    echo "Instalamos con: curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash - && sudo yum install -y nodejs"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}Node.js detectado: $NODE_VERSION${NC}"

# Verificamos npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}npm no encontrado${NC}"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo -e "${GREEN}npm detectado: $NPM_VERSION${NC}"

# =====================================================
# 2. VERIFICAR BACKEND URL
# =====================================================

echo -e "${YELLOW}Verificando configuración del Backend...${NC}"

if [ -f ".env.production" ]; then
    BACKEND_URL=$(grep REACT_APP_API_URL .env.production | cut -d '=' -f2)
    echo "Backend URL configurado: $BACKEND_URL"
    
    # Verificamos que no sea localhost
    if echo "$BACKEND_URL" | grep -q "localhost"; then
        echo -e "${RED}ADVERTENCIA: Backend URL usa localhost${NC}"
        echo "Cambiamos REACT_APP_API_URL a la IP/dominio de tu EC2 backend"
        echo "Ejemplo: REACT_APP_API_URL=http://54.123.45.67:8080/api"
        read -p "¿Continuamos de todas formas? (y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
else
    echo -e "${RED}No se encontró .env.production${NC}"
    echo "Creamos el archivo con:"
    echo "  REACT_APP_API_URL=http://TU-BACKEND-IP:8080/api"
    exit 1
fi

echo -e "${GREEN}Configuración verificada${NC}"

# =====================================================
# 3. INSTALAR DEPENDENCIAS
# =====================================================

echo -e "${YELLOW}Instalando dependencias...${NC}"

npm install --legacy-peer-deps

if [ $? -ne 0 ]; then
    echo -e "${RED}Error instalando dependencias${NC}"
    exit 1
fi

echo -e "${GREEN}Dependencias instaladas${NC}"

# =====================================================
# 4. BUILD DE PRODUCCIÓN
# =====================================================

echo -e "${YELLOW}Construyendo aplicación de producción...${NC}"

# Limpiamos build anterior
rm -rf build

# Build
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}Build falló${NC}"
    exit 1
fi

if [ ! -d "build" ]; then
    echo -e "${RED}Directorio build no fue creado${NC}"
    exit 1
fi

echo -e "${GREEN}Build completado exitosamente${NC}"
echo "   Tamaño del build: $(du -sh build | cut -f1)"

# =====================================================
# 5. CONFIGURAR NGINX (OPCIONAL)
# =====================================================

echo -e "${YELLOW}¿Deseamos configurar Nginx? (Recomendado para producción)${NC}"
read -p "Configurar Nginx? (y/n) " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Configurando Nginx..."
    
    # Verificamos si nginx está instalado
    if ! command -v nginx &> /dev/null; then
        echo "Instalando Nginx..."
        sudo amazon-linux-extras install nginx1 -y
    fi
    
    # Creamos configuración
    CURRENT_PATH=$(pwd)
    sudo tee /etc/nginx/conf.d/huerto-frontend.conf > /dev/null << EOF
server {
    listen 80;
    server_name _;
    
    root ${CURRENT_PATH}/build;
    index index.html;
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    gzip_min_length 1000;
    
    location / {
        try_files \\\$uri \\\$uri/ /index.html;
    }
    
    # Cache para assets estáticos
    location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)\$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
EOF
    
    # Test de configuración
    sudo nginx -t
    
    if [ $? -eq 0 ]; then
        sudo systemctl enable nginx
        sudo systemctl restart nginx
        echo -e "${GREEN}Nginx configurado y reiniciado${NC}"
    else
        echo -e "${RED}Error en configuración de Nginx${NC}"
    fi
fi

# =====================================================
# 6. INICIAR/REINICIAR SERVICIO
# =====================================================

echo -e "${YELLOW}Iniciando aplicación...${NC}"

# Opción 1: Con serve
if command -v serve &> /dev/null; then
    echo "Usando 'serve' para servir la aplicación..."
    
    # Detenemos serve anterior (si existe)
    pkill -f "serve -s build"
    
    # Iniciamos en background
    nohup serve -s build -l 3000 > /var/log/huerto-frontend.log 2>&1 &
    
    sleep 3
    
    if pgrep -f "serve -s build" > /dev/null; then
        echo -e "${GREEN}Frontend iniciado con serve en puerto 3000${NC}"
    else
        echo -e "${RED}Error al iniciar serve${NC}"
        exit 1
    fi
else
    echo -e "${YELLOW}'serve' no está instalado${NC}"
    echo "Instalamos con: sudo npm install -g serve"
    echo "O usamos nginx que ya fue configurado"
fi

# =====================================================
# 7. VERIFICACIONES POST-DESPLIEGUE
# =====================================================

echo -e "${YELLOW}Verificando despliegue...${NC}"

sleep 5

# Test con curl
if command -v nginx &> /dev/null && systemctl is-active --quiet nginx; then
    # Testeando Nginx
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:80)
    PORT=80
else
    # Testeando serve
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
    PORT=3000
fi

if [ "$HTTP_STATUS" == "200" ]; then
    echo -e "${GREEN}Frontend respondiendo correctamente (HTTP $HTTP_STATUS)${NC}"
else
    echo -e "${RED}Frontend no responde correctamente (HTTP $HTTP_STATUS)${NC}"
    exit 1
fi

# =====================================================
# 8. RESUMEN
# =====================================================

PUBLIC_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)

echo ""
echo "=========================================="
echo -e "${GREEN}DESPLIEGUE COMPLETADO EXITOSAMENTE${NC}"
echo "=========================================="
echo ""
echo "URLs Disponibles:"

if systemctl is-active --quiet nginx 2>/dev/null; then
    echo "   Frontend:  http://$PUBLIC_IP"
    echo "   Nginx:     Activo en puerto 80"
else
    echo "   Frontend:  http://$PUBLIC_IP:3000"
    echo "   Serve:     Activo en puerto 3000"
fi

echo ""
echo "Backend configurado:"
echo "   $BACKEND_URL"
echo ""
echo "Tamaño del build:"
du -sh build
echo ""
echo "Ver logs:"
if systemctl is-active --quiet nginx 2>/dev/null; then
    echo "   sudo tail -f /var/log/nginx/access.log"
else
    echo "   tail -f /var/log/huerto-frontend.log"
fi
echo ""
echo "Recargar cambios:"
echo "   ./deploy-frontend-aws.sh"
echo ""

# =====================================================
# FIN DEL SCRIPT
# =====================================================
