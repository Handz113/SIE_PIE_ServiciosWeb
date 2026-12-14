import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let base;

async function enviar(ruta, { metodo = 'POST', contentType, cuerpo } = {}) {
  const res = await fetch(`${base}${ruta}`, {
    method: metodo,
    headers: contentType ? { 'Content-Type': contentType } : {},
    body: cuerpo,
  });
  const texto = await res.text();
  return { status: res.status, tipo: res.headers.get('content-type'), json: texto ? JSON.parse(texto) : null };
}

function assertErrorJson(respuesta, status) {
  assert.equal(respuesta.status, status);
  assert.match(respuesta.tipo, /^application\/json/);
  assert.equal(typeof respuesta.json.error, 'string');
  assert.equal(typeof respuesta.json.mensaje, 'string');
}

before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

describe('Formato JSON uniforme (express.json y manejador de errores)', () => {
  test('login válido responde 200 en JSON', async () => {
    const r = await enviar('/v1/autenticacion', {
      contentType: 'application/json',
      cuerpo: JSON.stringify({ correo: 'cliente@novaabarrotes.com', password: 'Cliente2026!' }),
    });
    assert.equal(r.status, 200);
    assert.match(r.tipo, /^application\/json/);
    assert.equal(typeof r.json.token, 'string');
  });

  test('JSON mal formado responde 400 en JSON', async () => {
    assertErrorJson(await enviar('/v1/autenticacion', { contentType: 'application/json', cuerpo: '{malo' }), 400);
  });

  test('login sin Content-Type JSON responde 415', async () => {
    assertErrorJson(await enviar('/v1/autenticacion', { contentType: 'text/plain', cuerpo: '{"correo":"x"}' }), 415);
  });

  test('cuerpo mayor a 1 MB responde 413 en JSON (no 500)', async () => {
    const grande = JSON.stringify({ relleno: 'a'.repeat(1_100_000) });
    assertErrorJson(await enviar('/v1/autenticacion', { contentType: 'application/json', cuerpo: grande }), 413);
  });

  test('charset no soportado responde 415 en JSON (no 500)', async () => {
    assertErrorJson(await enviar('/v1/autenticacion', { contentType: 'application/json; charset=latin9', cuerpo: '{}' }), 415);
  });

  test('ruta inexistente responde 404 en JSON', async () => {
    assertErrorJson(await enviar('/v1/no-existe', { metodo: 'GET' }), 404);
  });

  test('pedidos sin token responde 401 en JSON', async () => {
    assertErrorJson(await enviar('/v1/pedidos', { metodo: 'GET' }), 401);
  });
});
