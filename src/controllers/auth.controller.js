import { autenticarUsuario } from '../services/auth.service.js';
import { exigirCuerpoJson } from '../middlewares/json.middleware.js';

/**
 * Controlador para `POST /v1/autenticacion`.
 */
export async function login(req, res, next) {
  try {
    const { correo, password } = exigirCuerpoJson(req);
    const resultado = await autenticarUsuario({ correo, password });
    return res.status(200).json(resultado);
  } catch (error) {
    return next(error);
  }
}
