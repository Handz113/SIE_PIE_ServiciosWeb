import app from './app.js';
import { getEnv, loadEnv } from './config/env.js';

loadEnv();
const env = getEnv();

const server = app.listen(env.port, env.host, () => {
  console.log('==============================================================');
  console.log(' API REST Preventa Móvil — Distribuidora Nova Abarrotes');
  console.log('==============================================================');
  console.log(` Entorno        : ${env.nodeEnv}`);
  console.log(` URL local      : http://localhost:${env.port}/v1`);
  console.log(` Escuchando en  : http://${env.host}:${env.port}/v1`);
  console.log('==============================================================');
});

function cerrarServidor(signal) {
  console.log(`\nRecibida señal ${signal}. Cerrando servidor HTTP...`);
  server.close(() => {
    console.log('Servidor cerrado correctamente.');
    process.exit(0);
  });
}

process.on('SIGINT', () => cerrarServidor('SIGINT'));
process.on('SIGTERM', () => cerrarServidor('SIGTERM'));
