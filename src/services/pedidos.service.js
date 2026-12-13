import { pedidosData, productosData, usuariosData } from '../data/index.js';
import { HttpError } from '../middlewares/error.middleware.js';

export const ESTADOS_PEDIDO = Object.freeze({
  CONFIRMADO: 'CONFIRMADO',
  EN_PREPARACION: 'EN_PREPARACION',
  ENTREGADO: 'ENTREGADO',
  CANCELADO: 'CANCELADO',
});

const MAX_PARTIDAS = 50;
const MAX_CANTIDAD_POR_PARTIDA = 10000;
const MAX_LONGITUD_IDEMPOTENCIA = 64;
const MAX_LONGITUD_OBSERVACIONES = 500;

/**
 * Cola de escritura: serializa las operaciones que modifican pedidos e inventario
 * para que dos peticiones simultáneas no reserven la misma existencia.
 */
let colaEscritura = Promise.resolve();
function enSerie(operacion) {
  const resultado = colaEscritura.then(operacion, operacion);
  colaEscritura = resultado.catch(() => {});
  return resultado;
}

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function esEnteroPositivo(valor) {
  return Number.isSafeInteger(valor) && valor >= 1;
}

function parsearId(valor) {
  const texto = String(valor).trim();
  const numero = Number(texto);
  if (!/^\d+$/.test(texto) || !esEnteroPositivo(numero)) {
    throw new HttpError(400, 'Parámetro inválido', "El parámetro 'id' debe ser un número entero positivo.");
  }
  return numero;
}

/**
 * Valida la estructura de las partidas recibidas en el cuerpo JSON.
 */
function validarPartidas(partidas) {
  const errores = [];

  if (!Array.isArray(partidas) || partidas.length === 0) {
    throw new HttpError(400, 'Datos inválidos', "El campo 'partidas' debe ser un arreglo con al menos una partida.");
  }
  if (partidas.length > MAX_PARTIDAS) {
    throw new HttpError(400, 'Datos inválidos', `Un pedido admite como máximo ${MAX_PARTIDAS} partidas.`);
  }

  const vistos = new Set();
  partidas.forEach((partida, indice) => {
    const productoId = partida?.producto_id;
    const cantidad = partida?.cantidad;

    if (!esEnteroPositivo(productoId)) {
      errores.push({ partida: indice, campo: 'producto_id', mensaje: 'Debe ser un entero positivo.' });
    } else if (vistos.has(productoId)) {
      errores.push({ partida: indice, campo: 'producto_id', mensaje: 'Producto repetido; agrupa la cantidad en una sola partida.' });
    } else {
      vistos.add(productoId);
    }

    if (!esEnteroPositivo(cantidad) || cantidad > MAX_CANTIDAD_POR_PARTIDA) {
      errores.push({
        partida: indice,
        campo: 'cantidad',
        mensaje: `Debe ser un entero entre 1 y ${MAX_CANTIDAD_POR_PARTIDA}.`,
      });
    }
  });

  if (errores.length > 0) {
    throw new HttpError(400, 'Datos inválidos', 'Una o más partidas tienen datos incorrectos.', errores);
  }

  return partidas.map(({ producto_id, cantidad }) => ({ producto_id, cantidad }));
}

function validarObservaciones(observaciones) {
  if (observaciones === undefined || observaciones === null) {
    return null;
  }
  if (typeof observaciones !== 'string' || observaciones.length > MAX_LONGITUD_OBSERVACIONES) {
    throw new HttpError(
      400,
      'Datos inválidos',
      `El campo 'observaciones' debe ser texto de máximo ${MAX_LONGITUD_OBSERVACIONES} caracteres.`,
    );
  }
  return observaciones.trim() || null;
}

/**
 * Construye las partidas con precio vigente y calcula subtotales y total.
 * Lanza 400 si algún producto no existe en el catálogo.
 */
async function cotizarPartidas(partidas) {
  const inexistentes = [];
  const detalle = [];

  for (const { producto_id, cantidad } of partidas) {
    const producto = await productosData.findProductoById(producto_id);
    if (!producto) {
      inexistentes.push(producto_id);
      continue;
    }
    detalle.push({
      producto_id,
      nombre: producto.nombre,
      presentacion: producto.presentacion,
      cantidad,
      precio_unitario: producto.precio,
      subtotal: redondear(producto.precio * cantidad),
    });
  }

  if (inexistentes.length > 0) {
    throw new HttpError(400, 'Producto inexistente', 'Uno o más productos no existen en el catálogo.', {
      productos_inexistentes: inexistentes,
    });
  }

  const total = redondear(detalle.reduce((suma, partida) => suma + partida.subtotal, 0));
  return { detalle, total };
}

/**
 * Reserva/libera existencias; si no alcanza el inventario responde 409 Conflict.
 */
function moverInventario(movimientos) {
  const resultado = productosData.aplicarMovimientosInventario(movimientos.filter((m) => m.cantidad !== 0));
  if (!resultado.ok) {
    throw new HttpError(
      409,
      'Existencias insuficientes',
      'No hay inventario suficiente para surtir el pedido. No se reservó ninguna existencia.',
      { faltantes: resultado.faltantes },
    );
  }
}

/**
 * Determina el cliente del pedido según el rol de quien lo captura.
 * - CLIENTE: siempre él mismo.
 * - VENDEDOR: debe indicar `cliente_id` de un cliente activo.
 */
async function resolverCliente(usuario, clienteIdSolicitado) {
  if (usuario.rol === 'CLIENTE') {
    if (clienteIdSolicitado !== undefined && clienteIdSolicitado !== usuario.id) {
      throw new HttpError(403, 'Acceso denegado', 'Un cliente solo puede registrar pedidos a su propio nombre.');
    }
    return usuarioPublico(await usuariosData.findUsuarioById(usuario.id));
  }

  if (!esEnteroPositivo(clienteIdSolicitado)) {
    throw new HttpError(400, 'Datos inválidos', "El campo 'cliente_id' es obligatorio y debe ser un entero positivo.");
  }

  const cliente = await usuariosData.findUsuarioById(clienteIdSolicitado);
  if (!cliente || cliente.rol !== 'CLIENTE' || !cliente.activo) {
    throw new HttpError(400, 'Cliente inválido', `No existe un cliente activo con el identificador ${clienteIdSolicitado}.`);
  }
  return usuarioPublico(cliente);
}

function usuarioPublico(usuario) {
  return { id: usuario.id, nombre: usuario.nombre };
}

function normalizarUsuario(usuario) {
  return { ...usuario, id: Number(usuario.id) };
}

/**
 * Obtiene el pedido y verifica que el usuario tenga permiso de verlo.
 */
async function obtenerPedidoAutorizado(usuario, idParam) {
  const id = parsearId(idParam);
  const pedido = await pedidosData.findPedidoById(id);

  if (!pedido) {
    throw new HttpError(404, 'Pedido no encontrado', `No existe un pedido con el identificador ${id}.`);
  }
  if (usuario.rol === 'CLIENTE' && pedido.cliente_id !== usuario.id) {
    throw new HttpError(403, 'Acceso denegado', 'No tienes permiso para consultar o modificar este pedido.');
  }
  return pedido;
}

function exigirEditable(pedido, accion) {
  if (pedido.estado !== ESTADOS_PEDIDO.CONFIRMADO) {
    throw new HttpError(
      409,
      'Pedido no editable',
      `No se puede ${accion} un pedido en estado ${pedido.estado}. Solo los pedidos CONFIRMADO admiten cambios.`,
    );
  }
}

/* ========================================================================== */
/* Operaciones CRUD                                                            */
/* ========================================================================== */

/**
 * CREATE — `POST /v1/pedidos`
 */
export function crearPedido(usuarioToken, cuerpo = {}) {
  return enSerie(async () => {
    const usuario = normalizarUsuario(usuarioToken);
    const { cliente_id: clienteId, idempotency_key: idempotencyKey, partidas, observaciones } = cuerpo;

    if (
      idempotencyKey !== undefined &&
      (typeof idempotencyKey !== 'string' || idempotencyKey.trim() === '' || idempotencyKey.length > MAX_LONGITUD_IDEMPOTENCIA)
    ) {
      throw new HttpError(
        400,
        'Datos inválidos',
        `El campo 'idempotency_key' debe ser texto de 1 a ${MAX_LONGITUD_IDEMPOTENCIA} caracteres.`,
      );
    }

    const cliente = await resolverCliente(usuario, clienteId);

    // Idempotencia: si la app reintenta el mismo envío, se devuelve el pedido ya creado.
    if (idempotencyKey) {
      const existente = await pedidosData.findPedidoByIdempotencia(cliente.id, idempotencyKey.trim());
      if (existente) {
        return { pedido: existente, repetido: true };
      }
    }

    const partidasValidas = validarPartidas(partidas);
    const notas = validarObservaciones(observaciones);
    const { detalle, total } = await cotizarPartidas(partidasValidas);

    moverInventario(detalle.map((p) => ({ productoId: p.producto_id, cantidad: p.cantidad })));

    const pedido = await pedidosData.insertPedido({
      cliente_id: cliente.id,
      cliente,
      capturado_por: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol },
      estado: ESTADOS_PEDIDO.CONFIRMADO,
      idempotency_key: idempotencyKey ? idempotencyKey.trim() : null,
      observaciones: notas,
      partidas: detalle,
      total,
    });

    return { pedido, repetido: false };
  });
}

/**
 * READ (colección) — `GET /v1/pedidos`
 */
export async function listarPedidos(usuarioToken, { estado, cliente_id: clienteIdQuery } = {}) {
  const usuario = normalizarUsuario(usuarioToken);
  let estadoFiltro = null;

  if (estado !== undefined && estado !== '') {
    estadoFiltro = String(estado).trim().toUpperCase();
    if (!Object.values(ESTADOS_PEDIDO).includes(estadoFiltro)) {
      throw new HttpError(400, 'Parámetro inválido', `El estado debe ser uno de: ${Object.values(ESTADOS_PEDIDO).join(', ')}.`);
    }
  }

  let clienteFiltro = null;
  if (usuario.rol === 'CLIENTE') {
    clienteFiltro = usuario.id;
  } else if (clienteIdQuery !== undefined && clienteIdQuery !== '') {
    clienteFiltro = parsearId(clienteIdQuery);
  }

  const pedidos = await pedidosData.findPedidos({ clienteId: clienteFiltro, estado: estadoFiltro });
  return {
    total: pedidos.length,
    filtros: { estado: estadoFiltro, cliente_id: clienteFiltro },
    pedidos,
  };
}

/**
 * READ (detalle) — `GET /v1/pedidos/:id`
 */
export async function obtenerPedido(usuarioToken, idParam) {
  return obtenerPedidoAutorizado(normalizarUsuario(usuarioToken), idParam);
}

/**
 * UPDATE — `PUT /v1/pedidos/:id`
 * Reemplaza las partidas del pedido y ajusta las reservas de inventario por diferencia.
 */
export function actualizarPedido(usuarioToken, idParam, cuerpo = {}) {
  return enSerie(async () => {
    const usuario = normalizarUsuario(usuarioToken);
    const pedido = await obtenerPedidoAutorizado(usuario, idParam);
    exigirEditable(pedido, 'modificar');

    const partidasValidas = validarPartidas(cuerpo.partidas);
    const notas = cuerpo.observaciones === undefined ? pedido.observaciones : validarObservaciones(cuerpo.observaciones);
    const { detalle, total } = await cotizarPartidas(partidasValidas);

    // Diferencia entre lo reservado y lo nuevo: + reserva más, − libera.
    const delta = new Map();
    for (const p of pedido.partidas) delta.set(p.producto_id, -p.cantidad);
    for (const p of detalle) delta.set(p.producto_id, (delta.get(p.producto_id) ?? 0) + p.cantidad);
    moverInventario([...delta].map(([productoId, cantidad]) => ({ productoId, cantidad })));

    return pedidosData.updatePedido(pedido.pedido_id, { partidas: detalle, total, observaciones: notas });
  });
}

/**
 * DELETE — `DELETE /v1/pedidos/:id`
 * Baja lógica: el pedido pasa a CANCELADO, se conserva para auditoría y se libera el inventario.
 */
export function cancelarPedido(usuarioToken, idParam) {
  return enSerie(async () => {
    const usuario = normalizarUsuario(usuarioToken);
    const pedido = await obtenerPedidoAutorizado(usuario, idParam);
    exigirEditable(pedido, 'cancelar');

    moverInventario(pedido.partidas.map((p) => ({ productoId: p.producto_id, cantidad: -p.cantidad })));
    await pedidosData.updatePedido(pedido.pedido_id, { estado: ESTADOS_PEDIDO.CANCELADO });
  });
}
