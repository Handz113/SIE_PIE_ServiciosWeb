import { scryptSync, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';
import { usuariosData } from '../data/index.js';
import { HttpError } from '../middlewares/error.middleware.js';

/**
 * Compara una contraseña en texto plano contra el hash almacenado usando tiempo constante.
 */
function verificarPassword(passwordPlano, salt, hashEsperado) {
  const hashCalculado = scryptSync(passwordPlano, salt, 64);
  const hashBuffer = Buffer.from(hashEsperado, 'hex');

  if (hashCalculado.length !== hashBuffer.length) {
    return false;
  }

  return timingSafeEqual(hashCalculado, hashBuffer);
}

/**
 * Valida credenciales de usuario y emite un token JWT de acceso sin exponer contraseñas.
 */
export async function autenticarUsuario({ correo, password }) {
  const correoValido = typeof correo === 'string' && correo.trim().length > 0;
  const passwordValido = typeof password === 'string' && password.trim().length > 0;

  if (!correoValido || !passwordValido) {
    throw new HttpError(
      400,
      'Datos incompletos',
      'Debes proporcionar correo y password válidos.',
      { camposRequeridos: ['correo', 'password'] },
    );
  }

  const usuario = await usuariosData.findUsuarioByCorreo(correo);

  if (
    !usuario ||
    !usuario.activo ||
    !verificarPassword(password, usuario.passwordSalt, usuario.passwordHash)
  ) {
    throw new HttpError(
      401,
      'Credenciales inválidas',
      'El correo electrónico o la contraseña son incorrectos.',
    );
  }

  const env = getEnv();
  const payload = {
    sub: usuario.id,
    correo: usuario.correo,
    nombre: usuario.nombre,
    rol: usuario.rol,
  };

  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  return {
    token,
    tipo: 'Bearer',
    expiraEn: env.jwtExpiresIn,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    },
  };
}
