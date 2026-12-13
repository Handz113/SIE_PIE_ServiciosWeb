import {
  actualizarPedido as actualizarPedidoService,
  cancelarPedido as cancelarPedidoService,
  crearPedido as crearPedidoService,
  listarPedidos as listarPedidosService,
  obtenerPedido as obtenerPedidoService,
} from '../services/pedidos.service.js';
import { HttpError } from '../middlewares/error.middleware.js';

/**
 * Validación de entrada común a POST y PUT: el cuerpo debe ser un objeto JSON.
 * Las reglas de negocio (productos, cantidades, existencias, estado) se validan en el servicio.
 */
function exigirCuerpoJson(req) {
  if (!req.is('application/json')) {
    throw new HttpError(415, 'Tipo de contenido no soportado', "Envía el cuerpo con 'Content-Type: application/json'.");
  }
  const cuerpo = req.body;
  if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    throw new HttpError(400, 'Datos inválidos', 'El cuerpo de la petición debe ser un objeto JSON.');
  }
  return cuerpo;
}

/**
 * CREATE — `POST /v1/pedidos`
 * Momento de la preventa: el vendedor (o el cliente) confirma el carrito en la app.
 */
export async function crearPedido(req, res, next) {
  try {
    const cuerpo = exigirCuerpoJson(req);
    const { pedido, repetido } = await crearPedidoService(req.usuario, cuerpo);

    if (repetido) {
      res.set('Idempotent-Replayed', 'true');
      return res.status(200).json({ ...pedido, mensaje: 'El pedido ya había sido registrado con esta clave de idempotencia.' });
    }

    res.location(`/v1/pedidos/${pedido.pedido_id}`);
    return res.status(201).json({ ...pedido, mensaje: 'Pedido registrado y existencias reservadas correctamente.' });
  } catch (error) {
    return next(error);
  }
}

/**
 * READ — `GET /v1/pedidos`
 * Momento de la preventa: historial de pedidos del cliente o de la ruta del vendedor.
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
 * Momento de la preventa: seguimiento y consulta del detalle de un pedido.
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
 * Momento de la preventa: el cliente pide cambiar cantidades antes de que el almacén surta.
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
 * Momento de la preventa: el cliente cancela antes del surtido; baja lógica y liberación de stock.
 */
export async function cancelarPedido(req, res, next) {
  try {
    await cancelarPedidoService(req.usuario, req.params.id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}
