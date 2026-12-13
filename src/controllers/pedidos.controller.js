import { HttpError } from '../middlewares/error.middleware.js';
import {
  actualizarPedido as actualizarPedidoService,
  cancelarPedido as cancelarPedidoService,
  crearPedido as crearPedidoService,
  listarPedidos as listarPedidosService,
  obtenerPedido as obtenerPedidoService,
} from '../services/pedidos.service.js';

/**
 * Verifica que el cuerpo de la petición sea un objeto JSON (no arreglo, no vacío).
 */
function exigirCuerpoJson(req) {
  const cuerpo = req.body;
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    throw new HttpError(
      400,
      'Cuerpo inválido',
      'La petición debe enviar un objeto JSON con el encabezado Content-Type: application/json.',
    );
  }
  return cuerpo;
}

/**
 * CREATE — `POST /v1/pedidos`
 * El vendedor (o el cliente) envía el carrito; se valida, se reservan existencias y se crea el pedido.
 */
export async function crearPedido(req, res, next) {
  try {
    const cuerpo = exigirCuerpoJson(req);
    const { pedido, repetido } = await crearPedidoService(req.usuario, cuerpo);

    if (repetido) {
      res.set('Idempotent-Replayed', 'true');
      return res.status(200).json({
        ...pedido,
        mensaje: 'El pedido ya había sido registrado con esta clave de idempotencia; no se duplicó.',
      });
    }

    return res
      .status(201)
      .location(`/v1/pedidos/${pedido.pedido_id}`)
      .json({ ...pedido, mensaje: 'Pedido registrado y existencias reservadas correctamente.' });
  } catch (error) {
    return next(error);
  }
}

/**
 * READ — `GET /v1/pedidos`
 * Historial de pedidos: el cliente ve solo los suyos; el vendedor puede filtrar por cliente y estado.
 */
export async function listarPedidos(req, res, next) {
  try {
    const resultado = await listarPedidosService(req.usuario, req.query);
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}

/**
 * READ — `GET /v1/pedidos/:id`
 */
export async function obtenerPedido(req, res, next) {
  try {
    const pedido = await obtenerPedidoService(req.usuario, req.params.id);
    return res.status(200).json(pedido);
  } catch (error) {
    return next(error);
  }
}

/**
 * UPDATE — `PUT /v1/pedidos/:id`
 * Reemplaza las partidas de un pedido CONFIRMADO y ajusta las reservas de inventario.
 */
export async function actualizarPedido(req, res, next) {
  try {
    const cuerpo = exigirCuerpoJson(req);
    const pedido = await actualizarPedidoService(req.usuario, req.params.id, cuerpo);
    return res.status(200).json({ ...pedido, mensaje: 'Pedido actualizado y reservas ajustadas correctamente.' });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE — `DELETE /v1/pedidos/:id`
 * Baja lógica: el pedido queda CANCELADO y se liberan sus existencias.
 */
export async function cancelarPedido(req, res, next) {
  try {
    await cancelarPedidoService(req.usuario, req.params.id);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}
