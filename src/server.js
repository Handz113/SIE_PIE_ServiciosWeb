import { networkInterfaces } from 'node:os';
import app from './app.js';
import { getEnv, loadEnv } from './config/env.js';

loadEnv();
const env = getEnv();

/**
 * Devuelve las direcciones IPv4 de la red local (LAN/Wi-Fi) del equipo,
 * para consumir la API desde otro dispositivo de la misma red.
 */
function direccionesLan() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((red) => red && red.family === 'IPv4' && !red.internal)
    .map((red) => red.address);
}

const server = app.listen(env.port, env.host, () => {
  console.log('==============================================================');
  console.log(' API REST Preventa Móvil — Distribuidora Nova Abarrotes');
  console.log('==============================================================');
  console.log(` Entorno        : ${env.nodeEnv}`);
  console.log(` URL local      : http://localhost:${env.port}/v1`);
  console.log(` Escuchando en  : http://${env.host}:${env.port}/v1`);
  if (env.host === '0.0.0.0') {
    const ips = direccionesLan();
    if (ips.length > 0) {
      ips.forEach((ip) => console.log(` URL en red LAN : http://${ip}:${env.port}/v1`));
    } else {
      console.log(' URL en red LAN : sin red local detectada (conéctate a Wi-Fi o Ethernet)');
    }
  } else {
    console.log(` Aviso          : con HOST=${env.host} solo se acepta tráfico de esa interfaz; usa HOST=0.0.0.0 para la red local.`);
  }
  console.log('==============================================================');
});

function cerrarServidor(signal) {
  console.log(`\nRecibida señal ${signal}. Cerrando servidor HTTP...`);
  server.close(() => {
    console.log('Servidor cerrado correctamente.');
    process.exit(0);
  });
}

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${env.port} ya está en uso. Cambia PORT en el archivo .env o cierra el otro proceso.`);
    process.exit(1);
  }
  throw error;
});

process.on('SIGINT', () => cerrarServidor('SIGINT'));
process.on('SIGTERM', () => cerrarServidor('SIGTERM'));
