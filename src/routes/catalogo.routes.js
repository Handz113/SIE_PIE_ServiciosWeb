import { Router } from 'express';
import {
  listarCategorias,
  listarProductos,
  obtenerProductoPorId,
} from '../controllers/catalogo.controller.js';

const router = Router();

router.get('/categorias', listarCategorias);
router.get('/productos', listarProductos);
router.get('/productos/:id', obtenerProductoPorId);

export default router;
