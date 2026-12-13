import { Router } from 'express';

const router = Router();

/**
 * ============================================================================
 * PUNTO DE INTEGRACIÓN RESERVADO — INTEGRANTE 2 (MÓDULO DE PEDIDOS / CRUD)
 * ============================================================================
 * Este router ya se encuentra montado en `src/app.js` bajo el prefijo `/v1/pedidos`
 * para evitar conflictos de merge al integrar la segunda fase del proyecto.
 *
 * Pasos sugeridos para implementar aquí el CRUD de pedidos:
 * 1. Importar el middleware de autenticación:
 *    import { verificarToken } from '../middlewares/auth.middleware.js';
 * 2. Importar los controladores de pedidos desde `../controllers/pedidos.controller.js`.
 * 3. Registrar las rutas protegidas sobre este router:
 *    - router.use(verificarToken);
 *    - router.post('/', crearPedido);        // POST   /v1/pedidos
 *    - router.get('/:id', obtenerPedido);    // GET    /v1/pedidos/:id
 *    - router.put('/:id', actualizarPedido); // PUT    /v1/pedidos/:id
 *    - router.delete('/:id', cancelarPedido);// DELETE /v1/pedidos/:id
 * ============================================================================
 */

export default router;
