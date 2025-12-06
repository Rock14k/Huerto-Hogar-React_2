#!/bin/bash

echo "=== Reiniciando Backend con Profile local-mysql ==="
echo ""

BACKEND_DIR="backend"
PID_FILE="/tmp/huerto-backend.pid"

echo "1. Deteniendo backend actual si está corriendo..."
if [ -f "$PID_FILE" ]; then
    OLD_PID=$(cat "$PID_FILE")
    if ps -p "$OLD_PID" > /dev/null 2>&1; then
        echo "Deteniendo proceso $OLD_PID..."
        kill "$OLD_PID" 2>/dev/null
        sleep 2
    fi
    rm -f "$PID_FILE"
fi

pkill -f "HuertoHogarApplication" 2>/dev/null
pkill -f "spring-boot:run" 2>/dev/null
sleep 2

echo "OK: Backend detenido"
echo ""

echo "2. Verificando que MySQL está corriendo..."
if docker ps | grep -q "huerto-mysql"; then
    echo "OK: MySQL está corriendo"
else
    echo "ERROR: MySQL no está corriendo. Ejecuta: docker start huerto-mysql"
    exit 1
fi
echo ""

echo "3. Verificando conexión a MySQL en puerto 3307..."
if nc -z localhost 3307 2>/dev/null; then
    echo "OK: Puerto 3307 está accesible"
else
    echo "ERROR: Puerto 3307 no está accesible"
    exit 1
fi
echo ""

echo "4. Iniciando backend con profile local-mysql..."
cd "$BACKEND_DIR" || exit 1

export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home

if [ ! -d "$JAVA_HOME" ]; then
    echo "ERROR: Java 17 no encontrado en $JAVA_HOME"
    echo "Por favor, instala Java 17 o actualiza la ruta en este script."
    exit 1
fi

echo "Usando Java: $JAVA_HOME"
echo "Profile: local-mysql"
echo "Base de datos: MySQL (localhost:3307)"
echo ""

nohup ./mvnw spring-boot:run -Dspring-boot.run.profiles=local-mysql -Dmaven.compiler.fork=true > ../logs/backend.log 2>&1 &
NEW_PID=$!
echo $NEW_PID > "$PID_FILE"

echo "Backend iniciado con PID: $NEW_PID"
echo "Logs: logs/backend.log"
echo ""
echo "Esperando 10 segundos para que el backend inicie..."
sleep 10

if ps -p "$NEW_PID" > /dev/null 2>&1; then
    echo "OK: Backend está corriendo"
    echo ""
    echo "Verificando conexión..."
    if curl -s http://localhost:8080/swagger-ui.html > /dev/null 2>&1; then
        echo "OK: Backend responde en http://localhost:8080"
        echo ""
        echo "Swagger UI: http://localhost:8080/swagger-ui.html"
        echo ""
        echo "Para ver los logs en tiempo real:"
        echo "  tail -f logs/backend.log"
    else
        echo "ADVERTENCIA: Backend aún no responde. Revisa los logs:"
        echo "  tail -f logs/backend.log"
    fi
else
    echo "ERROR: Backend no pudo iniciarse. Revisa los logs:"
    echo "  tail -f logs/backend.log"
    exit 1
fi

cd ..



