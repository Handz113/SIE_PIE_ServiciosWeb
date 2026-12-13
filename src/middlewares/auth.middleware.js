import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { HttpError } from './error.middleware.js';

/**
 * Verifica el token JWT enviado en el encabezado `Authorization: Bearer <token>`.
 * Diseñado para proteger rutas futuras (por ejemplo `/v1/pedidos`).
 */
export function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return next(
      new HttpError(
        401,
        'No autorizado',
        'Se requiere un token de acceso Bearer en el encabezado Authorization.',
      ),
    );
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(
      new HttpError(
        401,
        'No autorizado',
        'El encabezado Authorization no contiene un token válido.',
      ),
    );
  }

  try {
    const payload = jwt.verify(token, getEnv().jwtSecret);
    req.usuario = {
      id: payload.sub,
      correo: payload.correo,
      nombre: payload.nombre,
      rol: payload.rol,
    };
    return next();
  } catch (error) {
    if (error?.name === 'TokenExpiredError') {
      return next(
        new HttpError(
          401,
          'Token expirado',
          'El token de acceso ha expirado. Inicia sesión nuevamente.',
        ),
      );
    }

    return next(
      new HttpError(
        401,
        'Token inválido',
        'El token de acceso proporcionado no es válido.',
      ),
    );
  }
}
