import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.middleware.js';
import {
  actualizarPedido,
  cancelarPedido,
  crearPedido,
  listarPedidos,
  obtenerPedido,
} from '../controllers/pedidos.controller.js';

/**
 * Router del módulo de pedidos (CRUD), montado en `src/app.js` bajo `/v1/pedidos`.
 * Todas las rutas requieren `Authorization: Bearer <token>` obtenido en `POST /v1/autenticacion`.
 */
const router = Router();

router.use(verificarToken);

router.post('/', crearPedido);         // CREATE  POST   /v1/pedidos
router.get('/', listarPedidos);        // READ    GET    /v1/pedidos
router.get('/:id', obtenerPedido);     // READ    GET    /v1/pedidos/:id
router.put('/:id', actualizarPedido);  // UPDATE  PUT    /v1/pedidos/:id
router.delete('/:id', cancelarPedido); // DELETE  DELETE /v1/pedidos/:id

export default router;
