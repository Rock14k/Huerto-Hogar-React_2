#!/bin/bash

# =====================================================
# Script para Consultar Base de Datos MySQL
# Proyecto: Huerto Hogar
# =====================================================

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Variables
DB_NAME="huerto-hogar"
DB_USER="root"
DB_PASSWORD="Rock.0518"
CONTAINER="huerto-mysql"

# Función para ejecutar consulta
execute_query() {
    local query="$1"
    docker exec $CONTAINER mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME -e "$query" 2>/dev/null | grep -v "Warning"
}

# Menú
show_menu() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}  CONSULTAS RÁPIDAS - Base de Datos${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
    echo "1. Ver todas las tablas"
    echo "2. Ver usuarios"
    echo "3. Ver productos"
    echo "4. Ver órdenes"
    echo "5. Ver ventas"
    echo "6. Contar registros por tabla"
    echo "7. Ver productos con stock bajo"
    echo "8. Ver productos en oferta"
    echo "9. Ver órdenes pendientes"
    echo "10. Ver total de ventas"
    echo "11. Consulta personalizada"
    echo "0. Salir"
    echo ""
    echo -n "Selecciona una opción: "
}

# Opciones
case "$1" in
    "1"|"tablas")
        echo -e "${GREEN}📊 Tablas disponibles:${NC}"
        execute_query "SHOW TABLES;"
        ;;
    "2"|"usuarios")
        echo -e "${GREEN}👥 Usuarios:${NC}"
        execute_query "SELECT id, name, email, enabled FROM users;"
        ;;
    "3"|"productos")
        echo -e "${GREEN}📦 Productos:${NC}"
        execute_query "SELECT id, name, price, stock, category FROM products LIMIT 20;"
        ;;
    "4"|"ordenes")
        echo -e "${GREEN}🛒 Órdenes:${NC}"
        execute_query "SELECT id, user_id, total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 10;"
        ;;
    "5"|"ventas")
        echo -e "${GREEN}💰 Ventas:${NC}"
        execute_query "SELECT id, order_id, total, status, created_at FROM sales ORDER BY created_at DESC LIMIT 10;"
        ;;
    "6"|"contar")
        echo -e "${GREEN}📊 Conteo de registros:${NC}"
        execute_query "SELECT 'users' as tabla, COUNT(*) as total FROM users UNION ALL SELECT 'products', COUNT(*) FROM products UNION ALL SELECT 'orders', COUNT(*) FROM orders UNION ALL SELECT 'sales', COUNT(*) FROM sales;"
        ;;
    "7"|"stock-bajo")
        echo -e "${GREEN}⚠️  Productos con stock bajo:${NC}"
        execute_query "SELECT name, stock, price, category FROM products WHERE stock < 10 ORDER BY stock ASC;"
        ;;
    "8"|"ofertas")
        echo -e "${GREEN}🏷️  Productos en oferta:${NC}"
        execute_query "SELECT name, price, original_price, discount FROM products WHERE is_sale = TRUE;"
        ;;
    "9"|"pendientes")
        echo -e "${GREEN}⏳ Órdenes pendientes:${NC}"
        execute_query "SELECT o.id, o.total, u.name as cliente, o.created_at FROM orders o JOIN users u ON o.user_id = u.id WHERE o.status = 'PENDIENTE' ORDER BY o.created_at;"
        ;;
    "10"|"ventas-total")
        echo -e "${GREEN}💰 Total de ventas:${NC}"
        execute_query "SELECT COUNT(*) as total_ordenes, SUM(total) as total_ventas, AVG(total) as promedio FROM orders WHERE status = 'ENTREGADO';"
        ;;
    "11"|"custom")
        if [ -z "$2" ]; then
            echo -e "${YELLOW}Ingresa tu consulta SQL:${NC}"
            read -r query
        else
            query="$2"
        fi
        execute_query "$query"
        ;;
    *)
        # Modo interactivo
        while true; do
            show_menu
            read -r option
            
            case $option in
                1) "$0" "1" ;;
                2) "$0" "2" ;;
                3) "$0" "3" ;;
                4) "$0" "4" ;;
                5) "$0" "5" ;;
                6) "$0" "6" ;;
                7) "$0" "7" ;;
                8) "$0" "8" ;;
                9) "$0" "9" ;;
                10) "$0" "10" ;;
                11) "$0" "11" ;;
                0) echo "¡Hasta luego!"; exit 0 ;;
                *) echo -e "${YELLOW}Opción inválida${NC}" ;;
            esac
        done
        ;;
esac

