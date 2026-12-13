import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.middleware.js';
import {
  actualizarPedido,
  cancelarPedido,
  crearPedido,
  listarPedidos,
  obtenerPedido,
} from '../controllers/pedidos.controller.js';

const router = Router();

// Todas las operaciones sobre pedidos requieren un token JWT válido (Authorization: Bearer <token>).
router.use(verificarToken);

router.post('/', crearPedido);          // Create  -> POST   /v1/pedidos
router.get('/', listarPedidos);         // Read    -> GET    /v1/pedidos
router.get('/:id', obtenerPedido);      // Read    -> GET    /v1/pedidos/:id
router.put('/:id', actualizarPedido);   // Update  -> PUT    /v1/pedidos/:id
router.delete('/:id', cancelarPedido);  // Delete  -> DELETE /v1/pedidos/:id (baja lógica)

export default router;
