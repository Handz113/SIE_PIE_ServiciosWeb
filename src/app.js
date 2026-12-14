import express from 'express';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import catalogoRoutes from './routes/catalogo.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

/**
 * Middleware básico de registro de peticiones HTTP.
 */
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    const duracionMs = Date.now() - inicio;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duracionMs} ms)`);
  });
  next();
});

// Montaje modular de rutas bajo el prefijo /v1
app.use('/v1', healthRoutes);
app.use('/v1', authRoutes);
app.use('/v1', catalogoRoutes);
app.use('/v1/pedidos', pedidosRoutes);

// Manejo de rutas no encontradas y errores globales en formato JSON
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
