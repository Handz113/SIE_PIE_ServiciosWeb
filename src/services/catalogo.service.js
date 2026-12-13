import { categoriasData, productosData } from '../data/index.js';
import { HttpError } from '../middlewares/error.middleware.js';

const MAX_LIMIT_PAGINACION = 50;

/**
 * Valida que un parámetro represente un entero positivo (>= 1).
 */
function parsearEnteroPositivo(valor, nombreCampo) {
  const texto = String(valor).trim();
  if (!/^\d+$/.test(texto)) {
    throw new HttpError(
      400,
      'Parámetro inválido',
      `El parámetro '${nombreCampo}' debe ser un número entero positivo.`,
    );
  }

  const numero = Number(texto);
  if (!Number.isSafeInteger(numero) || numero < 1) {
    throw new HttpError(
      400,
      'Parámetro inválido',
      `El parámetro '${nombreCampo}' debe ser mayor o igual a 1.`,
    );
  }

  return numero;
}

/**
 * Obtiene todas las categorías disponibles en el catálogo de abarrotes.
 */
export async function obtenerCategorias() {
  const categorias = await categoriasData.findAllCategorias();
  return {
    total: categorias.length,
    categorias,
  };
}

/**
 * Obtiene el listado de productos con filtros opcionales y paginación.
 */
export async function obtenerProductos({ categoriaId, buscar, page, limit }) {
  let categoriaIdNum = null;
  if (categoriaId !== undefined && categoriaId !== '') {
    categoriaIdNum = parsearEnteroPositivo(categoriaId, 'categoriaId');
  }

  const pageNum = page !== undefined && page !== '' ? parsearEnteroPositivo(page, 'page') : 1;
  const limitNum = limit !== undefined && limit !== '' ? parsearEnteroPositivo(limit, 'limit') : 10;

  if (limitNum > MAX_LIMIT_PAGINACION) {
    throw new HttpError(
      400,
      'Parámetro inválido',
      `El parámetro 'limit' no puede ser mayor a ${MAX_LIMIT_PAGINACION}.`,
    );
  }

  const terminoBusqueda = typeof buscar === 'string' && buscar.trim() !== '' ? buscar.trim() : null;

  const resultado = await productosData.findProductos({
    categoriaId: categoriaIdNum,
    buscar: terminoBusqueda,
    page: pageNum,
    limit: limitNum,
  });

  return {
    paginacion: {
      page: resultado.page,
      limit: resultado.limit,
      total: resultado.total,
      totalPages: resultado.totalPages,
    },
    filtros: {
      categoriaId: categoriaIdNum,
      buscar: terminoBusqueda,
    },
    productos: resultado.items,
  };
}

/**
 * Obtiene el detalle completo de un producto por su identificador.
 */
export async function obtenerProductoPorId(idParam) {
  const id = parsearEnteroPositivo(idParam, 'id');
  const producto = await productosData.findProductoById(id);

  if (!producto) {
    throw new HttpError(
      404,
      'Producto no encontrado',
      `No existe un producto con el identificador ${id}.`,
    );
  }

  const categoria = await categoriasData.findCategoriaById(producto.categoriaId);

  return {
    ...producto,
    categoria: categoria
      ? {
          id: categoria.id,
          nombre: categoria.nombre,
        }
      : null,
  };
}
