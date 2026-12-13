const CATEGORIAS_SEMILLA = [
  {
    id: 1,
    nombre: 'Alimentos',
    descripcion: 'Granos, pastas, enlatados, aceites y despensa básica al mayoreo.',
  },
  {
    id: 2,
    nombre: 'Bebidas',
    descripcion: 'Refrescos, jugos, aguas embotelladas y bebidas energéticas.',
  },
  {
    id: 3,
    nombre: 'Lácteos',
    descripcion: 'Leches UHT, leches evaporadas, cremas y quesos.',
  },
  {
    id: 4,
    nombre: 'Artículos de limpieza',
    descripcion: 'Detergentes, suavizantes, cloro y limpiadores multiusos.',
  },
  {
    id: 5,
    nombre: 'Higiene personal',
    descripcion: 'Jabones de tocador, shampoo, papel higiénico y cuidado personal.',
  },
];

/**
 * Obtiene el listado completo de categorías del catálogo.
 */
export async function findAllCategorias() {
  return CATEGORIAS_SEMILLA.map((categoria) => ({ ...categoria }));
}

/**
 * Obtiene una categoría por su identificador numérico.
 */
export async function findCategoriaById(id) {
  const categoria = CATEGORIAS_SEMILLA.find((item) => item.id === id);
  return categoria ? { ...categoria } : null;
}
