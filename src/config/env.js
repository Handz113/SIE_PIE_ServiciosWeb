/**
 * Carga las variables de entorno desde el archivo `.env` usando la API nativa de Node.js.
 * Si el archivo `.env` no existe, continúa usando las variables del entorno y valores por defecto.
 */
export function loadEnv() {
  if (typeof process.loadEnvFile !== 'function') {
    return;
  }

  try {
    process.loadEnvFile();
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      throw error;
    }
  }
}

/**
 * Devuelve la configuración normalizada de la aplicación.
 */
export function getEnv() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    host: process.env.HOST || '0.0.0.0',
    port: Number(process.env.PORT) || 3000,
    jwtSecret: process.env.JWT_SECRET || 'nova-abarrotes-dev-secret-cambiar-en-produccion',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
    db: {
      client: process.env.DB_CLIENT || 'memory',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      name: process.env.DB_NAME || 'nova_abarrotes_preventa',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      ssl: process.env.DB_SSL === 'true',
    },
  };
}
