# API REST — Preventa Móvil (Distribuidora Nova Abarrotes, S.A. de C.V.)

Servicio web de tipo **REST** desarrollado como parte del **Proyecto Integrador (Etapas 1, 2 y 3)** para la asignatura *Tecnologías de Construcción Web*.

## Descripción del Proyecto

**Distribuidora Nova Abarrotes, S.A. de C.V.** es una empresa dedicada a la venta y distribución de abarrotes al mayoreo y medio mayoreo. Esta API REST conecta una aplicación cliente (Android) con la lógica de negocio y la base de datos centralizada para digitalizar el proceso de preventa, permitiendo consultar el catálogo actualizado, verificar existencias y gestionar pedidos mediante operaciones **CRUD** con intercambio de datos en formato **JSON**.

---

## Arquitectura y Tecnologías

El sistema sigue una arquitectura en cuatro capas (Presentación, Servicios, Negocio y Datos) bajo el estilo arquitectónico **REST**:

* **Protocolo y Formato:** HTTP/HTTPS con intercambio de mensajes en **JSON**.
* **Backend (Servicio Web):** Node.js >= 20.12 (ES Modules) + Express 5.
* **Gestor de Paquetes:** `pnpm` (con bandera `--ignore-scripts`).
* **Base de Datos:** Capa `src/data/` desacoplada con datos semilla en memoria para piloto (preparada para migrar a PostgreSQL).
* **Cliente Previsto:** Aplicación móvil Android (Kotlin).
* **Herramientas de Prueba:** Postman / Insomnia.

---

## Estructura del Proyecto

```text
├── src/
│   ├── config/
│   │   └── env.js                  # Carga nativa de .env y variables de entorno
│   ├── controllers/
│   │   ├── auth.controller.js      # Controlador HTTP de autenticación
│   │   └── catalogo.controller.js  # Controlador HTTP de categorías y productos
│   ├── data/
│   │   ├── index.js                # Exportación unificada de repositorios de datos
│   │   ├── usuarios.data.js        # Usuarios semilla de prueba (hash scrypt)
│   │   ├── categorias.data.js      # Categorías semilla del catálogo de abarrotes
│   │   └── productos.data.js       # Productos semilla con filtros y paginación
│   ├── middlewares/
│   │   ├── auth.middleware.js      # Verificación JWT Bearer para rutas protegidas
│   │   └── error.middleware.js     # Clase HttpError, 404 y manejador global JSON
│   ├── routes/
│   │   ├── auth.routes.js          # Rutas de autenticación (/v1/autenticacion)
│   │   ├── catalogo.routes.js      # Rutas de catálogo (/v1/categorias, /v1/productos)
│   │   └── pedidos.routes.js       # Router reservado para el CRUD de /v1/pedidos (Integrante 2)
│   ├── services/
│   │   ├── auth.service.js         # Lógica de validación de credenciales y firma JWT
│   │   └── catalogo.service.js     # Lógica de negocio, validaciones y paginación
│   ├── app.js                      # Configuración de Express, logger y montaje /v1
│   └── server.js                   # Punto de entrada HTTP (HOST y PORT)
├── .env.example                    # Plantilla de variables de entorno
├── .gitignore                      # Exclusión de node_modules, .env, logs y cachés
├── package.json                    # Configuración ESM, scripts start/dev y dependencias
├── pnpm-lock.yaml                  # Lockfile reproducible de pnpm
└── README.md                       # Documentación principal del repositorio
```

---

## Endpoints Principales (CRUD)

Todos los recursos están versionados bajo el prefijo `/v1` y devuelven respuestas en formato `application/json`.

| Método | Endpoint | Acción CRUD | Estado | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/v1/autenticacion` | Create | Implementado (Fase 1) | Verifica credenciales (`correo`, `password`) y emite un token JWT. | `200`, `400`, `401` |
| `GET` | `/v1/categorias` | Read | Implementado (Fase 1) | Obtiene el listado de categorías del catálogo de abarrotes. | `200` |
| `GET` | `/v1/productos` | Read | Implementado (Fase 1) | Lista productos con filtros (`categoriaId`, `buscar`) y paginación (`page`, `limit`). | `200`, `400` |
| `GET` | `/v1/productos/{id}` | Read | Implementado (Fase 1) | Consulta detalle, precio, fotografía, presentación y existencias de un producto. | `200`, `400`, `404` |
| `POST` | `/v1/pedidos` | Create | Reservado (Integrante 2) | Valida carrito, reserva inventario y crea un pedido. | `201`, `400`, `409` |
| `GET` | `/v1/pedidos/{id}` | Read | Reservado (Integrante 2) | Consulta el detalle de un pedido del cliente autenticado. | `200`, `403`, `404` |
| `PUT` | `/v1/pedidos/{id}` | Update | Reservado (Integrante 2) | Modifica un pedido editable y actualiza reservas. | `200`, `400`, `409` |
| `DELETE` | `/v1/pedidos/{id}` | Delete | Reservado (Integrante 2) | Realiza baja lógica de un pedido pendiente y libera stock. | `204`, `403`, `409` |

---

## Ejemplo de Intercambio JSON

### Solicitud: Crear un pedido (`POST /v1/pedidos`)
```json
{
  "cliente_id": 104,
  "idempotency_key": "ped-2026-0001",
  "partidas": [
    {
      "producto_id": 12,
      "cantidad": 5
    },
    {
      "producto_id": 28,
      "cantidad": 2
    }
  ]
}
```

### Respuesta Exitosa (`201 Created`)
```json
{
  "pedido_id": 501,
  "estado": "CONFIRMADO",
  "total": 1850.00,
  "mensaje": "Pedido registrado y existencias reservadas correctamente."
}
```

---

## Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone <URL-DEL-REPOSITORIO>
   cd SIE_PIE_ServiciosWeb
   ```

2. **Instalar dependencias (exclusivamente con `pnpm`):**
   ```bash
   pnpm install --ignore-scripts
   ```

3. **Configurar variables de entorno (opcional en piloto):**
   Copia la plantilla `.env.example` a `.env` y ajusta los valores si requieres cambiar puerto o clave JWT:
   ```bash
   cp .env.example .env
   ```
   *(En Windows PowerShell: `Copy-Item .env.example .env`)*

4. **Iniciar el servidor:**
   - Modo estándar:
     ```bash
     pnpm start
     ```
   - Modo desarrollo con recarga automática:
     ```bash
     pnpm dev
     ```

5. **Ejecución en red LAN (pruebas desde móvil Android o Postman externo):**
   El servidor escucha por defecto en `HOST=0.0.0.0` y `PORT=3000`. Consulta tu IP local (por ejemplo `ipconfig` en Windows) y consume la API desde otro dispositivo en la misma red usando `http://<TU_IP_LOCAL>:3000/v1`.

---

## Pruebas con Postman / Insomnia

1. Inicia el servidor local (`http://localhost:3000/v1`).
2. Credenciales semilla disponibles para probar `POST /v1/autenticacion`:
   - `vendedor@novaabarrotes.com` / `Nova2026!` (`VENDEDOR`)
   - `preventa@novaabarrotes.com` / `Preventa2026!` (`VENDEDOR`)
   - `cliente@novaabarrotes.com` / `Cliente2026!` (`CLIENTE`)
3. Para peticiones `POST` y `PUT`, selecciona **Body -> raw -> JSON** e incluye el encabezado `Content-Type: application/json`.
4. Verifica los códigos de estado esperados (`200`, `400`, `401`, `404`) y guarda las capturas de pantalla como evidencia para la sección **3.4 Testeo del servicio web**.

---

## Integrantes del Equipo

* Angulo Aceves Juan Manuel
* De la Cruz De la Cruz Brian
* Trinidad García Emanuel
* Urbina Alcasena Karla Jessica Cecilia
