/**
 * Repositorio en memoria de pedidos (fase piloto).
 *
 * Mantiene la misma interfaz que tendría un repositorio sobre PostgreSQL
 * (tabla `pedidos` + tabla `pedido_partidas`), de modo que la capa de servicios
 * no cambie al migrar la persistencia.
 */

const PEDIDOS = [];
let siguienteId = 501;

function clonarPedido(pedido) {
  return {
    ...pedido,
    partidas: pedido.partidas.map((partida) => ({ ...partida })),
  };
}

/**
 * Inserta un pedido nuevo y le asigna identificador y folio.
 */
export async function insertPedido(datos) {
  const ahora = new Date().toISOString();
  const id = siguienteId++;
  const pedido = {
    ...datos,
    pedido_id: id,
    folio: `PED-${String(id).padStart(6, '0')}`,
    fecha_creacion: ahora,
    fecha_actualizacion: ahora,
  };
  PEDIDOS.push(pedido);
  return clonarPedido(pedido);
}

/**
 * Busca un pedido por identificador.
 */
export async function findPedidoById(id) {
  const pedido = PEDIDOS.find((item) => item.pedido_id === id);
  return pedido ? clonarPedido(pedido) : null;
}

/**
 * Busca un pedido por cliente y clave de idempotencia (evita duplicados por reintentos de red).
 */
export async function findPedidoByIdempotencia(clienteId, idempotencyKey) {
  const pedido = PEDIDOS.find(
    (item) => item.cliente_id === clienteId && item.idempotency_key === idempotencyKey,
  );
  return pedido ? clonarPedido(pedido) : null;
}

/**
 * Lista pedidos con filtros opcionales por cliente y estado, ordenados del más reciente al más antiguo.
 */
export async function findPedidos({ clienteId = null, estado = null } = {}) {
  return PEDIDOS
    .filter((item) => (clienteId === null ? true : item.cliente_id === clienteId))
    .filter((item) => (estado === null ? true : item.estado === estado))
    .sort((a, b) => b.pedido_id - a.pedido_id)
    .map(clonarPedido);
}

/**
 * Actualiza campos de un pedido existente.
 */
export async function updatePedido(id, cambios) {
  const pedido = PEDIDOS.find((item) => item.pedido_id === id);
  if (!pedido) {
    return null;
  }
  Object.assign(pedido, cambios, { fecha_actualizacion: new Date().toISOString() });
  return clonarPedido(pedido);
}
