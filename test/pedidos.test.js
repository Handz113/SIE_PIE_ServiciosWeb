import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let base;
const tokens = {};

async function api(metodo, ruta, { token, body } = {}) {
  const res = await fetch(`${base}${ruta}`, {
    method: metodo,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const texto = await res.text();
  return { status: res.status, headers: res.headers, json: texto ? JSON.parse(texto) : null };
}

async function login(correo, password) {
  const { status, json } = await api('POST', '/v1/autenticacion', { body: { correo, password } });
  assert.equal(status, 200);
  return json.token;
}

async function existencias(productoId) {
  return (await api('GET', `/v1/productos/${productoId}`)).json.existencias;
}

before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
  tokens.vendedor = await login('vendedor@novaabarrotes.com', 'Nova2026!');
  tokens.cliente = await login('cliente@novaabarrotes.com', 'Cliente2026!');
  tokens.cliente2 = await login('cliente2@novaabarrotes.com', 'Cliente2026!');
});

after(() => server.close());

describe('CRUD /v1/pedidos', () => {
  let pedidoId;

  test('401 sin token', async () => {
    const r = await api('GET', '/v1/pedidos/501');
    assert.equal(r.status, 401);
  });

  test('POST crea pedido (201), calcula total y reserva existencias', async () => {
    const antes1 = await existencias(1);
    const antes4 = await existencias(4);
    const r = await api('POST', '/v1/pedidos', {
      token: tokens.vendedor,
      body: {
        cliente_id: 104,
        idempotency_key: 'ped-2026-0001',
        partidas: [{ producto_id: 1, cantidad: 5 }, { producto_id: 4, cantidad: 2 }],
      },
    });
    assert.equal(r.status, 201);
    assert.equal(r.json.estado, 'CONFIRMADO');
    assert.equal(r.json.total, 345 * 5 + 384 * 2);
    assert.equal(r.headers.get('location'), `/v1/pedidos/${r.json.pedido_id}`);
    assert.equal(await existencias(1), antes1 - 5);
    assert.equal(await existencias(4), antes4 - 2);
    pedidoId = r.json.pedido_id;
  });

  test('POST repetido con la misma idempotency_key no duplica (200)', async () => {
    const antes = await existencias(1);
    const r = await api('POST', '/v1/pedidos', {
      token: tokens.vendedor,
      body: { cliente_id: 104, idempotency_key: 'ped-2026-0001', partidas: [{ producto_id: 1, cantidad: 5 }] },
    });
    assert.equal(r.status, 200);
    assert.equal(r.json.pedido_id, pedidoId);
    assert.equal(r.headers.get('idempotent-replayed'), 'true');
    assert.equal(await existencias(1), antes);
  });

  test('POST 400: partidas vacías, cantidad inválida, producto repetido o inexistente', async () => {
    const casos = [
      { cliente_id: 104, partidas: [] },
      { cliente_id: 104, partidas: [{ producto_id: 1, cantidad: 0 }] },
      { cliente_id: 104, partidas: [{ producto_id: 1, cantidad: 1 }, { producto_id: 1, cantidad: 2 }] },
      { cliente_id: 104, partidas: [{ producto_id: 999, cantidad: 1 }] },
      { partidas: [{ producto_id: 1, cantidad: 1 }] },
      { cliente_id: 101, partidas: [{ producto_id: 1, cantidad: 1 }] },
    ];
    for (const body of casos) {
      const r = await api('POST', '/v1/pedidos', { token: tokens.vendedor, body });
      assert.equal(r.status, 400, JSON.stringify(body));
    }
    const malformado = await api('POST', '/v1/pedidos', { token: tokens.vendedor, body: '{"partidas": [' });
    assert.equal(malformado.status, 400);
  });

  test('POST 409: existencias insuficientes y no reserva nada', async () => {
    const antes1 = await existencias(1);
    const r = await api('POST', '/v1/pedidos', {
      token: tokens.vendedor,
      body: { cliente_id: 104, partidas: [{ producto_id: 1, cantidad: 1 }, { producto_id: 15, cantidad: 9999 }] },
    });
    assert.equal(r.status, 409);
    assert.equal(r.json.detalles.faltantes[0].producto_id, 15);
    assert.equal(await existencias(1), antes1);
  });

  test('POST de un cliente a nombre de otro: 403', async () => {
    const r = await api('POST', '/v1/pedidos', {
      token: tokens.cliente,
      body: { cliente_id: 105, partidas: [{ producto_id: 1, cantidad: 1 }] },
    });
    assert.equal(r.status, 403);
  });

  test('GET detalle: dueño 200, otro cliente 403, inexistente 404, id inválido 400', async () => {
    assert.equal((await api('GET', `/v1/pedidos/${pedidoId}`, { token: tokens.cliente })).status, 200);
    assert.equal((await api('GET', `/v1/pedidos/${pedidoId}`, { token: tokens.cliente2 })).status, 403);
    assert.equal((await api('GET', '/v1/pedidos/99999', { token: tokens.vendedor })).status, 404);
    assert.equal((await api('GET', '/v1/pedidos/abc', { token: tokens.vendedor })).status, 400);
  });

  test('GET listado: el cliente solo ve sus pedidos', async () => {
    const r1 = await api('GET', '/v1/pedidos', { token: tokens.cliente });
    assert.equal(r1.status, 200);
    assert.ok(r1.json.pedidos.every((p) => p.cliente_id === 104));
    const r2 = await api('GET', '/v1/pedidos', { token: tokens.cliente2 });
    assert.equal(r2.json.total, 0);
  });

  test('PUT ajusta partidas y reservas por diferencia (200)', async () => {
    const antes1 = await existencias(1);
    const antes4 = await existencias(4);
    const antes7 = await existencias(7);
    const r = await api('PUT', `/v1/pedidos/${pedidoId}`, {
      token: tokens.vendedor,
      body: { partidas: [{ producto_id: 1, cantidad: 8 }, { producto_id: 7, cantidad: 1 }] },
    });
    assert.equal(r.status, 200);
    assert.equal(r.json.total, 345 * 8 + 318);
    assert.equal(await existencias(1), antes1 - 3);
    assert.equal(await existencias(4), antes4 + 2);
    assert.equal(await existencias(7), antes7 - 1);
  });

  test('DELETE cancela (204) con baja lógica y libera existencias', async () => {
    const antes1 = await existencias(1);
    const antes7 = await existencias(7);
    const r = await api('DELETE', `/v1/pedidos/${pedidoId}`, { token: tokens.cliente });
    assert.equal(r.status, 204);
    assert.equal(await existencias(1), antes1 + 8);
    assert.equal(await existencias(7), antes7 + 1);
    const consulta = await api('GET', `/v1/pedidos/${pedidoId}`, { token: tokens.vendedor });
    assert.equal(consulta.status, 200);
    assert.equal(consulta.json.estado, 'CANCELADO');
  });

  test('Pedido cancelado: PUT y DELETE responden 409', async () => {
    const put = await api('PUT', `/v1/pedidos/${pedidoId}`, {
      token: tokens.vendedor,
      body: { partidas: [{ producto_id: 1, cantidad: 1 }] },
    });
    assert.equal(put.status, 409);
    assert.equal((await api('DELETE', `/v1/pedidos/${pedidoId}`, { token: tokens.vendedor })).status, 409);
  });

  test('Pedidos simultáneos no sobrevenden el inventario', async () => {
    const disponible = await existencias(15);
    const mitad = Math.floor(disponible / 2) + 1;
    const envios = await Promise.all(
      [0, 1].map(() =>
        api('POST', '/v1/pedidos', {
          token: tokens.vendedor,
          body: { cliente_id: 105, partidas: [{ producto_id: 15, cantidad: mitad }] },
        }),
      ),
    );
    assert.deepEqual(envios.map((e) => e.status).sort(), [201, 409]);
    assert.equal(await existencias(15), disponible - mitad);
  });
});
