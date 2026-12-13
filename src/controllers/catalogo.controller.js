import {
  obtenerCategorias,
  obtenerProductos,
  obtenerProductoPorId as obtenerDetalleProducto,
} from '../services/catalogo.service.js';

/**
 * Controlador para `GET /v1/categorias`.
 */
export async function listarCategorias(req, res, next) {
  try {
    const resultado = await obtenerCategorias();
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}

/**
 * Controlador para `GET /v1/productos`.
 */
export async function listarProductos(req, res, next) {
  try {
    const { categoriaId, buscar, page, limit } = req.query;
    const resultado = await obtenerProductos({ categoriaId, buscar, page, limit });
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}

/**
 * Controlador para `GET /v1/productos/:id`.
 */
export async function obtenerProductoPorId(req, res, next) {
  try {
    const resultado = await obtenerDetalleProducto(req.params.id);
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}
