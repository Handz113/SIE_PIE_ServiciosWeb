/**
 * Error HTTP controlado para propagar respuestas JSON semánticas desde servicios y middlewares.
 */
export class HttpError extends Error {
  constructor(statusCode, error, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.error = error;
    this.details = details;
  }
}

/**
 * Middleware para rutas no registradas bajo la API.
 */
export function notFoundHandler(req, res, next) {
  next(
    new HttpError(
      404,
      'Recurso no encontrado',
      `La ruta ${req.method} ${req.originalUrl} no existe en la API.`,
    ),
  );
}

/**
 * Manejador global de errores que garantiza respuestas consistentes en JSON.
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400 && 'body' in err)) {
    return res.status(400).json({
      error: 'JSON inválido',
      mensaje: 'El cuerpo de la petición no contiene un JSON bien formado.',
    });
  }

  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      error: err.error,
      mensaje: err.message,
      ...(err.details ? { detalles: err.details } : {}),
    });
  }

  console.error('[ERROR]', err);
  return res.status(500).json({
    error: 'Error interno del servidor',
    mensaje: 'Ocurrió un error inesperado al procesar la solicitud.',
  });
}
