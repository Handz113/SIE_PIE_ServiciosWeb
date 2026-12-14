import { HttpError } from './error.middleware.js';

/**
 * Validación de entrada común a las rutas que reciben datos (POST y PUT):
 * exige `Content-Type: application/json` y que el cuerpo sea un objeto JSON.
 * El parseo lo hace `express.json()` en `src/app.js`; los errores de parseo
 * (JSON mal formado, cuerpo > 1 MB, charset no soportado) los responde el
 * manejador global de `error.middleware.js` con 400, 413 y 415.
 */
export function exigirCuerpoJson(req) {
  if (!req.is('application/json')) {
    throw new HttpError(415, 'Tipo de contenido no soportado', "Envía el cuerpo con 'Content-Type: application/json'.");
  }
  const cuerpo = req.body;
  if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    throw new HttpError(400, 'Datos inválidos', 'El cuerpo de la petición debe ser un objeto JSON.');
  }
  return cuerpo;
}
