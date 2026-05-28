#!/bin/bash
set -e

echo "🚀 Tiendita POS - Túnel público para celular"
echo ""

# 1. Instalar cloudflared si no existe
if [ ! -f ./cloudflared ]; then
  echo "📥 Descargando cloudflared..."
  curl -sL https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o cloudflared
  chmod +x cloudflared
  echo "✅ Cloudflared listo"
fi

# 2. Asegurar base de datos
if [ ! -f prisma/dev.db ]; then
  echo "🗄️  Creando base de datos..."
  npx prisma db push --accept-data-loss > /dev/null 2>&1
  npx prisma db seed > /dev/null 2>&1
  echo "✅ Base de datos lista"
fi

# 3. Función limpia al cerrar
cleanup() {
  echo ""
  echo "🛑 Cerrando servidor..."
  kill $NEXT_PID $CF_PID 2>/dev/null || true
  exit 0
}
trap cleanup SIGINT SIGTERM

# 4. Iniciar Next.js
echo "🟠 Iniciando Tiendita POS en http://localhost:3000 ..."
npx next dev -p 3000 > /tmp/next.log 2>&1 &
NEXT_PID=$!

# Esperar que compile
for i in {1..30}; do
  if curl -s http://localhost:3000/login > /dev/null 2>&1; then
    break
  fi
  sleep 1
done

# 5. Iniciar túnel público
echo "🌐 Abriendo túnel público con Cloudflare..."
./cloudflared tunnel --url http://localhost:3000 2>&1 | while read -r line; do
  url=$(echo "$line" | grep -oP 'https://[a-zA-Z0-9\-]+\.trycloudflare\.com' | head -1)
  if [ -n "$url" ]; then
    echo ""
    echo "========================================"
    echo "📱 ABRE ESTE ENLACE EN TU CELULAR:"
    echo ""
    echo "   $url"
    echo ""
    echo "========================================"
    echo ""
    echo "🛒 Credenciales demo:"
    echo "   Correo: demo@tiendita.pos"
    echo "   Contraseña: demo123"
    echo ""
    echo "⚠️  El enlace durará mientras esta terminal esté abierta."
    echo "   Presiona Ctrl+C para cerrar."
    echo ""
  fi
done &
CF_PID=$!

# Mantener vivo
wait $NEXT_PID
