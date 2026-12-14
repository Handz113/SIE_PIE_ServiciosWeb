import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultar } from '../support/http.js';

const correo = 'cliente@novaabarrotes.com';
const login = (estado, body) => consultar('/autenticacion', estado, body);

test('La sesión devuelve un token y omite datos privados', async () => {
  const { token, tipo, usuario } = await login(200, { correo, password: 'Cliente2026!' });
  assert.equal(tipo, 'Bearer');
  assert.equal(token.split('.').length, 3);
  assert.equal(usuario.correo, correo);
  assert.deepEqual(Object.keys(usuario).sort(), ['correo', 'id', 'nombre', 'rol']);
});
test('Contraseña incorrecta', async () => {
  await login(401, { correo, password: 'incorrecta' });
});
test('Falta la contraseña', async () => {
  await login(400, { correo });
});
test('El analizador rechaza JSON incompleto', async () => {
  assert.equal((await login(400, '{"correo":')).error, 'JSON inválido');
});
