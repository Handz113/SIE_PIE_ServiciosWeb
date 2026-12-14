import { before, after } from 'node:test';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
});
after(() => new Promise(resolve => server.close(resolve)));

export async function consultar(ruta, estado, body) {
  const url = 'http://127.0.0.1:' + server.address().port + '/v1' + ruta;
  const res = await fetch(url, body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  assert.equal(res.status, estado);
  assert.match(res.headers.get('content-type'), /^application\/json/);
  const data = await res.json();
  if (estado >= 400) {
    assert.ok(data.error && data.mensaje);
    assert.ok(!('token' in data));
  }
  return data;
}
