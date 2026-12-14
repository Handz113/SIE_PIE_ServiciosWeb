import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultar } from '../support/http.js';

test('Estado público del proceso HTTP', async () => {
  const estado = await consultar('/health', 200);
  assert.equal(estado.status, 'OK');
  assert.equal(estado.service, 'Nova Abarrotes API');
  assert.match(estado.version, /^\d+\.\d+\.\d+/);
  assert.ok(Number.isInteger(estado.uptime) && estado.uptime >= 0);
  assert.equal(estado.environment, process.env.NODE_ENV || 'development');
});
test('Una ruta inexistente responde en JSON', async () => {
  await consultar('/ruta-inexistente', 404);
});
