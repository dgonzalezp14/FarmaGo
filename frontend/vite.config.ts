import { defineConfig, Plugin } from 'vite';

// Plugin mínimo para confirmar que Vite tomó este archivo
const loadedLog = (): Plugin => ({
  name: 'loaded-log',
  configureServer() {
    console.log('[vite.config.ts] ✅ Vite config cargado');
  }
});

export default defineConfig({
  plugins: [loadedLog()],
  server: {
    host: '0.0.0.0',
    port: 4200,

    // 1) Permitir explícitamente tu subdominio exacto
    allowedHosts: [
      'guateplast-challenge-mrkzzcndvj.dynamic-m.com',
      'localhost',
      '127.0.0.1',
      '192.168.0.44',
      // 2) Y también todo *.dynamic-m.com por si cambia el subdominio
    ],

    // 3) HMR por tu puerto público (si usas el 5007 externo)
    hmr: {
      host: 'guateplast-challenge-mrkzzcndvj.dynamic-m.com',
      protocol: 'ws',   // usa 'wss' si tu frente es HTTPS
      clientPort: 5007
    },

    cors: true
  }
});
