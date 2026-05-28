const { spawn } = require('child_process');
const fs = require('fs');

const TUNNEL_TIMEOUT = 5 * 60 * 1000; // 5 minutos para que el usuario lo pruebe

function log(msg) {
  console.log(`[TUNNEL] ${msg}`);
  fs.appendFileSync('/tmp/tunnel.log', `${new Date().toISOString()} ${msg}\n`);
}

log('Iniciando Tiendita POS + Cloudflare Tunnel...');

// 1. Iniciar Next.js
const next = spawn('./node_modules/.bin/next', ['dev', '-p', '3000'], {
  cwd: '/home/user/tiendita-pos',
  stdio: 'pipe',
});

let nextReady = false;
next.stdout.on('data', (data) => {
  const str = data.toString();
  if (str.includes('Ready in') || str.includes('Local:')) {
    nextReady = true;
    log('Next.js listo en http://localhost:3000');
  }
});
next.stderr.on('data', (data) => {
  // Ignorar warnings comunes
});
next.on('exit', (code) => {
  log(`Next.js terminó con código ${code}`);
  process.exit(code || 0);
});

// 2. Esperar que Next.js esté listo, luego iniciar cloudflared
function startCloudflared() {
  const cf = spawn('./cloudflared', ['tunnel', '--url', 'http://localhost:3000'], {
    cwd: '/home/user/tiendita-pos',
    stdio: 'pipe',
  });

  let urlPrinted = false;
  cf.stdout.on('data', (data) => {
    const str = data.toString();
    const match = str.match(/(https:\/\/[a-zA-Z0-9\-]+\.trycloudflare\.com)/);
    if (match && !urlPrinted) {
      urlPrinted = true;
      const url = match[1];
      log('');
      log('========================================');
      log(`ENLACE PUBLICO: ${url}`);
      log('========================================');
      log('');
      log('Abre este enlace en tu celular para probar la app!');
      log('El enlace estara activo por 5 minutos.');
      log('');
      fs.writeFileSync('/tmp/public.url', url);
    }
  });

  cf.stderr.on('data', (data) => {
    const str = data.toString();
    const match = str.match(/(https:\/\/[a-zA-Z0-9\-]+\.trycloudflare\.com)/);
    if (match && !urlPrinted) {
      urlPrinted = true;
      const url = match[1];
      log('');
      log('========================================');
      log(`ENLACE PUBLICO: ${url}`);
      log('========================================');
      log('');
      fs.writeFileSync('/tmp/public.url', url);
    }
  });

  cf.on('exit', (code) => {
    log(`Cloudflared terminó con código ${code}`);
  });
}

// Esperar a que Next.js compile (max 20 segundos)
let waited = 0;
const interval = setInterval(() => {
  waited += 500;
  if (nextReady || waited > 20000) {
    clearInterval(interval);
    if (!nextReady) {
      log('Next.js no respondio, iniciando tunnel de todos modos...');
    }
    startCloudflared();
  }
}, 500);

// Mantener vivo por N minutos, luego salir limpiamente
setTimeout(() => {
  log('Tiempo de tunnel expirado. Cerrando procesos...');
  next.kill('SIGTERM');
  process.exit(0);
}, TUNNEL_TIMEOUT);

// Handle ctrl+c gracefully
process.on('SIGTERM', () => {
  log('Recibido SIGTERM, cerrando...');
  next.kill('SIGTERM');
  process.exit(0);
});
