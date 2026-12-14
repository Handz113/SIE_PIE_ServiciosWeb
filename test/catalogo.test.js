import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultar } from '../support/http.js';

test('El total coincide con las categorías disponibles', async () => {
  const { total, categorias } = await consultar('/categorias', 200);
  assert.ok(total > 0);
  assert.equal(categorias.length, total);
});
test('El límite controla el tamaño de la página', async () => {
  const { paginacion, productos } = await consultar('/productos?page=1&limit=2', 200);
  assert.equal(paginacion.page, 1);
  assert.equal(productos.length, 2);
  assert.notEqual(productos[0].id, productos[1].id);
});
test('Búsqueda de arroz sin distinguir mayúsculas', async () => {
  const { productos } = await consultar('/productos?buscar=ARROZ', 200);
  assert.ok(productos.length && productos.every(p => /arroz/i.test(p.nombre)));
});
test('Solo se incluyen artículos de la categoría solicitada', async () => {
  const { productos } = await consultar('/productos?categoriaId=1', 200);
  assert.ok(productos.length && productos.every(p => p.categoriaId === 1));
});
test('El detalle incluye precio, categoría y existencias', async () => {
  const articulo = await consultar('/productos/1', 200);
  assert.equal(articulo.id, 1);
  assert.equal(articulo.categoria.id, articulo.categoriaId);
  assert.ok(articulo.precio > 0 && articulo.existencias >= 0);
});
test('Producto inexistente', async () => {
  assert.equal((await consultar('/productos/999999', 404)).error, 'Producto no encontrado');
});
test('La numeración de páginas inicia en uno', async () => {
  await consultar('/productos?page=0', 400);
});
