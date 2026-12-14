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
│   │   ├── catalogo.controller.js  # Controlador HTTP de categorías y productos
│   │   └── pedidos.controller.js   # Controlador HTTP del CRUD de pedidos
│   ├── data/
│   │   ├── index.js                # Exportación unificada de repositorios de datos
│   │   ├── usuarios.data.js        # Usuarios semilla de prueba (hash scrypt)
│   │   ├── categorias.data.js      # Categorías semilla del catálogo de abarrotes
│   │   ├── productos.data.js       # Productos semilla, filtros, paginación y movimientos de inventario
│   │   └── pedidos.data.js         # Repositorio en memoria de pedidos
│   ├── middlewares/
│   │   ├── auth.middleware.js      # Verificación JWT Bearer para rutas protegidas
│   │   ├── json.middleware.js      # Exige Content-Type JSON y cuerpo objeto en POST/PUT
│   │   └── error.middleware.js     # Clase HttpError, 404 y manejador global JSON
│   ├── routes/
│   │   ├── auth.routes.js          # Rutas de autenticación (/v1/autenticacion)
│   │   ├── catalogo.routes.js      # Rutas de catálogo (/v1/categorias, /v1/productos)
│   │   └── pedidos.routes.js       # Rutas protegidas del CRUD de pedidos (/v1/pedidos)
│   ├── services/
│   │   ├── auth.service.js         # Lógica de validación de credenciales y firma JWT
│   │   ├── catalogo.service.js     # Lógica de negocio, validaciones y paginación
│   │   └── pedidos.service.js      # Reglas de negocio de pedidos: validación, existencias y baja lógica
│   ├── app.js                      # Configuración de Express, logger y montaje /v1
│   └── server.js                   # Punto de entrada HTTP (HOST, PORT y URL en red LAN)
├── postman/
│   └── NovaAbarrotes_Pedidos.postman_collection.json  # Colección de pruebas (Postman / Insomnia)
├── test/
│   ├── formato-json.test.js        # Pruebas del formato JSON uniforme y códigos de error
│   └── pedidos.test.js             # Pruebas automáticas del CRUD de pedidos (node:test)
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
| `POST` | `/v1/autenticacion` | Create | Implementado (Fase 1) | Verifica credenciales (`correo`, `password`) y emite un token JWT. | `200`, `400`, `401`, `415` |
| `GET` | `/v1/categorias` | Read | Implementado (Fase 1) | Obtiene el listado de categorías del catálogo de abarrotes. | `200` |
| `GET` | `/v1/productos` | Read | Implementado (Fase 1) | Lista productos con filtros (`categoriaId`, `buscar`) y paginación (`page`, `limit`). | `200`, `400` |
| `GET` | `/v1/productos/{id}` | Read | Implementado (Fase 1) | Consulta detalle, precio, fotografía, presentación y existencias de un producto. | `200`, `400`, `404` |
| `POST` | `/v1/pedidos` | Create | Implementado (Fase 2) | Valida carrito, reserva inventario y crea un pedido (idempotente con `idempotency_key`). | `201`, `200`, `400`, `401`, `403`, `409`, `415` |
| `GET` | `/v1/pedidos` | Read | Implementado (Fase 2) | Historial de pedidos (el cliente ve solo los suyos; filtros `estado`, `cliente_id`). | `200`, `400`, `401` |
| `GET` | `/v1/pedidos/{id}` | Read | Implementado (Fase 2) | Consulta el detalle de un pedido del cliente autenticado. | `200`, `400`, `401`, `403`, `404` |
| `PUT` | `/v1/pedidos/{id}` | Update | Implementado (Fase 2) | Modifica un pedido `CONFIRMADO` y ajusta reservas por diferencia. | `200`, `400`, `401`, `403`, `404`, `409`, `415` |
| `DELETE` | `/v1/pedidos/{id}` | Delete | Implementado (Fase 2) | Baja lógica (`CANCELADO`) de un pedido `CONFIRMADO` y liberación de stock. | `204`, `401`, `403`, `404`, `409` |

> Todas las rutas de `/v1/pedidos` requieren `Authorization: Bearer <token>`.

### Formato uniforme de respuestas

* Todas las respuestas con cuerpo se envían con `Content-Type: application/json; charset=utf-8` (`204 No Content` no lleva cuerpo).
* El middleware `express.json({ limit: '1mb' })` convierte el cuerpo de las peticiones en objetos JavaScript; `POST` y `PUT` exigen `Content-Type: application/json`.
* Todos los errores tienen la misma estructura:

```json
{
  "error": "Datos inválidos",
  "mensaje": "Una o más partidas tienen datos incorrectos.",
  "detalles": [ { "partida": 0, "campo": "cantidad", "mensaje": "..." } ]
}
```

(`detalles` solo aparece cuando hay información adicional.)

| Código | Cuándo se usa |
| :--- | :--- |
| `200 OK` | Consulta, login o actualización correcta. |
| `201 Created` | Pedido creado. |
| `204 No Content` | Pedido cancelado (baja lógica). |
| `400 Bad Request` | JSON mal formado o datos inválidos. |
| `401 Unauthorized` | Falta el token, es inválido o expiró; credenciales incorrectas. |
| `403 Forbidden` | El usuario no tiene permiso sobre el recurso. |
| `404 Not Found` | La ruta o el recurso no existe. |
| `409 Conflict` | Existencias insuficientes o estado del pedido que no permite el cambio. |
| `413 Payload Too Large` | El cuerpo supera 1 MB. |
| `415 Unsupported Media Type` | El cuerpo no se envió como JSON (UTF-8). |
| `500 Internal Server Error` | Error inesperado (sin exponer detalles internos). |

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
   El servidor escucha por defecto en `HOST=0.0.0.0` y `PORT=3000`, es decir, en todas las interfaces de red del equipo. Al arrancar, la consola muestra la URL para la red local, por ejemplo:
   ```text
    URL local      : http://localhost:3000/v1
    Escuchando en  : http://0.0.0.0:3000/v1
    URL en red LAN : http://192.168.1.70:3000/v1
   ```
   Desde otro equipo o celular conectado a **la misma red Wi-Fi**, usa esa URL (por ejemplo `GET http://192.168.1.70:3000/v1/productos`).

   Si la petición no llega, abre el puerto en el firewall de Windows (PowerShell como administrador):
   ```powershell
   New-NetFirewallRule -DisplayName "Nova Abarrotes API 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow -Profile Private
   ```
   La red Wi-Fi debe estar marcada como **Privada** en Windows. Para quitar la regla al terminar: `Remove-NetFirewallRule -DisplayName "Nova Abarrotes API 3000"`. Algunas redes escolares o públicas aíslan a los dispositivos entre sí; en ese caso usa el hotspot del celular.

---

## Pruebas con Postman / Insomnia

1. Inicia el servidor local (`http://localhost:3000/v1`).
2. Credenciales semilla disponibles para probar `POST /v1/autenticacion`:
   - `vendedor@novaabarrotes.com` / `Nova2026!` (`VENDEDOR`)
   - `preventa@novaabarrotes.com` / `Preventa2026!` (`VENDEDOR`)
   - `cliente@novaabarrotes.com` / `Cliente2026!` (`CLIENTE`, id 104)
   - `cliente2@novaabarrotes.com` / `Cliente2026!` (`CLIENTE`, id 105)
3. Para peticiones `POST` y `PUT`, selecciona **Body -> raw -> JSON** e incluye el encabezado `Content-Type: application/json`.
4. Importa `postman/NovaAbarrotes_Pedidos.postman_collection.json` (Postman: *Import*; Insomnia: *Import → From File*) y ejecuta la colección completa con el *Runner*: guarda los tokens y el `pedidoId` automáticamente.
5. Verifica los códigos de estado esperados (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `413`, `415`) y guarda las capturas de pantalla como evidencia para la sección **3.4 Testeo del servicio web**.

### Pruebas automáticas

```bash
pnpm test
```

Ejecuta 12 pruebas de integración del flujo de pedidos (creación, idempotencia, validaciones, existencias, permisos, actualización, baja lógica y pedidos simultáneos) y 7 pruebas del formato JSON uniforme (400, 401, 404, 413 y 415 con la misma estructura de error).

---

## Integrantes del Equipo

* Angulo Aceves Juan Manuel
* De la Cruz De la Cruz Brian
* Trinidad García Emanuel
* Urbina Alcasena Karla Jessica Cecilia

## Validación y disponibilidad

Consulta las [pruebas y resultados de Newman](docs/PRUEBAS.md) y la [guía de Render](docs/DEPLOY.md). En esta versión, `GET /v1/health` devuelve el estado del proceso, su versión, el entorno y los segundos de actividad.
