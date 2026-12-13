import { scryptSync } from 'node:crypto';

/**
 * Genera el hash derivado con scrypt para evitar almacenar contraseñas en texto plano.
 */
function crearHashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString('hex');
}

/**
 * Usuarios semilla para pruebas del piloto (Distribuidora Nova Abarrotes, S.A. de C.V.).
 *
 * Credenciales de prueba disponibles:
 * - vendedor@novaabarrotes.com / Nova2026! (VENDEDOR)
 * - preventa@novaabarrotes.com / Preventa2026! (VENDEDOR)
 * - cliente@novaabarrotes.com  / Cliente2026! (CLIENTE)
 * - cliente2@novaabarrotes.com / Cliente2026! (CLIENTE)
 */
const USUARIOS_SEMILLA = [
  {
    id: 101,
    nombre: 'Juan Manuel Angulo',
    correo: 'vendedor@novaabarrotes.com',
    rol: 'VENDEDOR',
    activo: true,
    passwordSalt: 'nova-salt-101',
    passwordHash: crearHashPassword('Nova2026!', 'nova-salt-101'),
  },
  {
    id: 102,
    nombre: 'Karla Urbina',
    correo: 'preventa@novaabarrotes.com',
    rol: 'VENDEDOR',
    activo: true,
    passwordSalt: 'nova-salt-102',
    passwordHash: crearHashPassword('Preventa2026!', 'nova-salt-102'),
  },
  {
    id: 104,
    nombre: 'Abarrotes La Esquina',
    correo: 'cliente@novaabarrotes.com',
    rol: 'CLIENTE',
    activo: true,
    passwordSalt: 'nova-salt-104',
    passwordHash: crearHashPassword('Cliente2026!', 'nova-salt-104'),
  },
  {
    id: 105,
    nombre: 'Miscelánea Don Pepe',
    correo: 'cliente2@novaabarrotes.com',
    rol: 'CLIENTE',
    activo: true,
    passwordSalt: 'nova-salt-105',
    passwordHash: crearHashPassword('Cliente2026!', 'nova-salt-105'),
  },
];

/**
 * Busca un usuario por correo electrónico (insensible a mayúsculas y espacios).
 * Devuelve el registro completo (incluyendo salt y hash) para validación interna en el servicio.
 */
export async function findUsuarioByCorreo(correo) {
  const correoNormalizado = String(correo).trim().toLowerCase();
  const usuario = USUARIOS_SEMILLA.find(
    (item) => item.correo.toLowerCase() === correoNormalizado,
  );

  return usuario ? { ...usuario } : null;
}

/**
 * Busca un usuario por su identificador y devuelve los datos públicos sanitizados.
 */
export async function findUsuarioById(id) {
  const usuario = USUARIOS_SEMILLA.find((item) => item.id === id);
  if (!usuario) {
    return null;
  }

  const { passwordHash, passwordSalt, ...usuarioPublico } = usuario;
  return usuarioPublico;
}
