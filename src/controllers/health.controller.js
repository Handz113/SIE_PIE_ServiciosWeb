import { createRequire } from 'node:module';
import { getEnv } from '../config/env.js';

const { version } = createRequire(import.meta.url)('../../package.json');

// Comprueba el proceso HTTP sin consultar datos de clientes ni exponer secretos.
export function health(req, res) {
  res.set('Cache-Control', 'no-store').json({
    status: 'OK',
    service: 'Nova Abarrotes API',
    version,
    environment: getEnv().nodeEnv,
    uptime: Math.floor(process.uptime()),
  });
}
