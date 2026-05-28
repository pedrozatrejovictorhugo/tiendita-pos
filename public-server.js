const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');

function log(msg) {
  const line = `[${new Date().toLocaleTimeString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync('/tmp/server.log', line + '\n');
}

log('Iniciando Tiendita POS + Cloudflare Tunnel...');

// 1. Iniciar Next.js
const next = spawn('npx', ['next', 'dev', '-p', '3000'], {
  cwd: __dirname,
  stdio: 'pipe',
});

let nextReady = false;
next.stdout.on('data', d => {
  if (!nextReady && (d.toString().includes('Ready in') || d.toString().includes('Local:'))) {
    nextReady = true;
    log('Next.js listo en http://localhost:3000');
  }
});
next.stderr.on('data', d => {});

// 2. Esperar a que localhost:3000 responda, luego iniciar cloudflared
function waitForNext() {
  return new Promise((resolve) => {
    let attempts = 0;
    const check = setInterval(() => {
      attempts++;
      http.get('http://localhost:3000/login', (res) => {
        clearInterval(check);
        resolve(true);
      }).on('error', () => {
        if (attempts > 40) {
          clearInterval(check);
          resolve(false);
        }
      });
    }, 1000);
  });
}

(async () => {
  const ok = await waitForNext();
  if (!ok) {
    log('ERROR: Next.js no respondió. Revisa /tmp/server.log');
    process.exit(1);
  }

  // 3. Iniciar cloudflared
  log('Iniciando túnel público...');
  const cf = spawn('./cloudflared', ['tunnel', '--url', 'http://localhost:3000'], {
    cwd: __dirname,
    stdio: 'pipe',
  });

  let urlPrinted = false;
  function printUrl(data) {
    if (urlPrinted) return;
    const str = data.toString();
    const match = str.match(/(https:\/\/[a-zA-Z0-9\-]+\.trycloudflare\.com)/);
    if (match) {
      urlPrinted = true;
      const url = match[1];
      log('');
      log('========================================');
      log('ENLACE PUBLICO PARA TU CELULAR:');
      log(url);
      log('========================================');
      log('');
      log('Credenciales demo:');
      log('  demo@tiendita.pos / demo123');
      log('');
      log('El servidor se mantendra activo por 25 minutos.');
      log('Presiona Ctrl+C aqui para cerrar.');
      log('');
      fs.writeFileSync('/tmp/public.url', url);
    }
  }

  cf.stdout.on('data', printUrl);
  cf.stderr.on('data', printUrl);

  cf.on('exit', (code) => {
    log(`Cloudflared terminó con código ${code}`);
    process.exit(0);
  });

  next.on('exit', (code) => {
    log(`Next.js terminó con código ${code}`);
    cf.kill('SIGTERM');
    process.exit(0);
  });

  // 4. Mantener vivo por 25 minutos (1500 segundos)
  setTimeout(() => {
    log('Tiempo expirado (25 min). Cerrando...');
    next.kill('SIGTERM');
    cf.kill('SIGTERM');
    process.exit(0);
  }, 25 * 60 * 1000);

})();

// Mantener el event loop vivo
setInterval(() => {}, 5000);
