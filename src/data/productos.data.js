const PRODUCTOS_SEMILLA = [
  // Categoría 1: Alimentos
  {
    id: 1,
    nombre: 'Arroz Súper Extra 1 kg',
    marca: 'Verde Valle',
    fotografia: 'https://cdn.novaabarrotes.com/productos/arroz-verde-valle-1kg.jpg',
    presentacion: 'Fardo con 10 bolsas de 1 kg',
    precio: 345.00,
    existencias: 85,
    categoriaId: 1,
  },
  {
    id: 2,
    nombre: 'Frijol Pinto Americano 1 kg',
    marca: 'La Sierra',
    fotografia: 'https://cdn.novaabarrotes.com/productos/frijol-pinto-lasierra-1kg.jpg',
    presentacion: 'Fardo con 10 bolsas de 1 kg',
    precio: 410.00,
    existencias: 62,
    categoriaId: 1,
  },
  {
    id: 3,
    nombre: 'Aceite Vegetal Comestible 1 L',
    marca: 'Nutrioli',
    fotografia: 'https://cdn.novaabarrotes.com/productos/aceite-nutrioli-1l.jpg',
    presentacion: 'Caja con 12 botellas de 1 L',
    precio: 528.00,
    existencias: 48,
    categoriaId: 1,
  },
  // Categoría 2: Bebidas
  {
    id: 4,
    nombre: 'Refresco de Cola 600 ml',
    marca: 'Coca-Cola',
    fotografia: 'https://cdn.novaabarrotes.com/productos/refresco-cola-600ml.jpg',
    presentacion: 'Paquete con 24 botellas de 600 ml',
    precio: 384.00,
    existencias: 120,
    categoriaId: 2,
  },
  {
    id: 5,
    nombre: 'Agua Purificada Natural 1 L',
    marca: 'Bonafont',
    fotografia: 'https://cdn.novaabarrotes.com/productos/agua-bonafont-1l.jpg',
    presentacion: 'Paquete con 12 botellas de 1 L',
    precio: 138.00,
    existencias: 150,
    categoriaId: 2,
  },
  {
    id: 6,
    nombre: 'Néctar de Mango 1 L',
    marca: 'Jumex',
    fotografia: 'https://cdn.novaabarrotes.com/productos/nectar-jumex-mango-1l.jpg',
    presentacion: 'Caja con 12 envases Tetra Pak de 1 L',
    precio: 294.00,
    existencias: 74,
    categoriaId: 2,
  },
  // Categoría 3: Lácteos
  {
    id: 7,
    nombre: 'Leche Entera Ultrapasteurizada 1 L',
    marca: 'Alpura',
    fotografia: 'https://cdn.novaabarrotes.com/productos/leche-alpura-entera-1l.jpg',
    presentacion: 'Caja con 12 envases de 1 L',
    precio: 318.00,
    existencias: 96,
    categoriaId: 3,
  },
  {
    id: 8,
    nombre: 'Leche Evaporada 360 g',
    marca: 'Carnation Clavel',
    fotografia: 'https://cdn.novaabarrotes.com/productos/leche-evaporada-clavel-360g.jpg',
    presentacion: 'Caja con 24 latas de 360 g',
    precio: 540.00,
    existencias: 55,
    categoriaId: 3,
  },
  {
    id: 9,
    nombre: 'Media Crema 250 ml',
    marca: 'Nestlé',
    fotografia: 'https://cdn.novaabarrotes.com/productos/media-crema-nestle-250ml.jpg',
    presentacion: 'Caja con 24 envases de 250 ml',
    precio: 420.00,
    existencias: 64,
    categoriaId: 3,
  },
  // Categoría 4: Artículos de limpieza
  {
    id: 10,
    nombre: 'Detergente en Polvo Multiusos 1 kg',
    marca: 'Roma',
    fotografia: 'https://cdn.novaabarrotes.com/productos/detergente-roma-1kg.jpg',
    presentacion: 'Bulto con 10 bolsas de 1 kg',
    precio: 365.00,
    existencias: 70,
    categoriaId: 4,
  },
  {
    id: 11,
    nombre: 'Blanqueador Desinfectante 1 L',
    marca: 'Cloralex',
    fotografia: 'https://cdn.novaabarrotes.com/productos/cloralex-1l.jpg',
    presentacion: 'Caja con 12 botellas de 1 L',
    precio: 228.00,
    existencias: 110,
    categoriaId: 4,
  },
  {
    id: 12,
    nombre: 'Limpiador Líquido Lavanda 1 L',
    marca: 'Fabuloso',
    fotografia: 'https://cdn.novaabarrotes.com/productos/fabuloso-lavanda-1l.jpg',
    presentacion: 'Caja con 12 botellas de 1 L',
    precio: 282.00,
    existencias: 88,
    categoriaId: 4,
  },
  // Categoría 5: Higiene personal
  {
    id: 13,
    nombre: 'Papel Higiénico 4 Rollos',
    marca: 'Pétalo',
    fotografia: 'https://cdn.novaabarrotes.com/productos/papel-petalo-4r.jpg',
    presentacion: 'Fardo con 12 paquetes de 4 rollos',
    precio: 372.00,
    existencias: 92,
    categoriaId: 5,
  },
  {
    id: 14,
    nombre: 'Jabón de Tocador Clásico 135 g',
    marca: 'Dove',
    fotografia: 'https://cdn.novaabarrotes.com/productos/jabon-dove-135g.jpg',
    presentacion: 'Caja con 24 piezas de 135 g',
    precio: 576.00,
    existencias: 45,
    categoriaId: 5,
  },
  {
    id: 15,
    nombre: 'Shampoo Restauración 650 ml',
    marca: 'Pantene',
    fotografia: 'https://cdn.novaabarrotes.com/productos/shampoo-pantene-650ml.jpg',
    presentacion: 'Caja con 6 botellas de 650 ml',
    precio: 468.00,
    existencias: 34,
    categoriaId: 5,
  },
];

/**
 * Normaliza cadenas eliminando acentos y convirtiendo a minúsculas para búsquedas flexibles.
 */
function normalizarTexto(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Consulta productos aplicando filtros opcionales y paginación en memoria.
 */
export async function findProductos({ categoriaId, buscar, page, limit }) {
  let resultados = PRODUCTOS_SEMILLA;

  if (categoriaId !== undefined && categoriaId !== null) {
    resultados = resultados.filter((producto) => producto.categoriaId === categoriaId);
  }

  if (buscar) {
    const termino = normalizarTexto(buscar);
    resultados = resultados.filter((producto) => {
      const campos = [producto.nombre, producto.marca, producto.presentacion];
      return campos.some((campo) => normalizarTexto(campo).includes(termino));
    });
  }

  const total = resultados.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  const inicio = (page - 1) * limit;
  const items = resultados.slice(inicio, inicio + limit).map((producto) => ({ ...producto }));

  return {
    items,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Obtiene un producto por su identificador numérico.
 */
export async function findProductoById(id) {
  const producto = PRODUCTOS_SEMILLA.find((item) => item.id === id);
  return producto ? { ...producto } : null;
}

/**
 * Aplica de forma atómica un conjunto de movimientos de inventario.
 *
 * Cada movimiento es `{ productoId, cantidad }`: una cantidad positiva reserva
 * (descuenta existencias) y una negativa libera (devuelve existencias).
 * Primero se validan todos los movimientos y solo si todos son posibles se aplican,
 * por lo que nunca queda un pedido con reservas a medias.
 *
 * @returns {{ ok: true } | { ok: false, faltantes: Array<object> }}
 */
export function aplicarMovimientosInventario(movimientos) {
  const faltantes = [];

  for (const { productoId, cantidad } of movimientos) {
    const producto = PRODUCTOS_SEMILLA.find((item) => item.id === productoId);
    if (!producto) {
      faltantes.push({ producto_id: productoId, motivo: 'PRODUCTO_INEXISTENTE' });
      continue;
    }
    if (cantidad > 0 && producto.existencias < cantidad) {
      faltantes.push({
        producto_id: productoId,
        nombre: producto.nombre,
        solicitado: cantidad,
        disponible: producto.existencias,
        motivo: 'EXISTENCIAS_INSUFICIENTES',
      });
    }
  }

  if (faltantes.length > 0) {
    return { ok: false, faltantes };
  }

  for (const { productoId, cantidad } of movimientos) {
    const producto = PRODUCTOS_SEMILLA.find((item) => item.id === productoId);
    producto.existencias -= cantidad;
  }

  return { ok: true };
}
