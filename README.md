# API REST — Preventa Móvil (Distribuidora Nova Abarrotes, S.A. de C.V.)

Servicio web de tipo **REST** desarrollado como parte del **Proyecto Integrador (Etapas 1, 2 y 3)** para la asignatura *Tecnologías de Construcción Web* (UVM Campus Reforma).

## Descripción del Proyecto

**Distribuidora Nova Abarrotes, S.A. de C.V.** es una empresa dedicada a la venta y distribución de abarrotes al mayoreo y medio mayoreo. Esta API REST conecta una aplicación cliente (Android) con la lógica de negocio y la base de datos centralizada para digitalizar el proceso de preventa, permitiendo consultar el catálogo actualizado, verificar existencias y gestionar pedidos mediante operaciones **CRUD** con intercambio de datos en formato **JSON**.

---

## Arquitectura y Tecnologías

El sistema sigue una arquitectura en cuatro capas (Presentación, Servicios, Negocio y Datos) bajo el estilo arquitectónico **REST**:

* **Protocolo y Formato:** HTTP/HTTPS con intercambio de mensajes en **JSON**.
* **Backend (Servicio Web):** Python (Flask) / Java (Spring Boot) *(ajustar según el lenguaje final implementado en la Etapa 3)*.
* **Base de Datos:** PostgreSQL (o MySQL para entorno de pruebas).
* **Cliente Previsto:** Aplicación móvil Android (Kotlin).
* **Herramientas de Prueba:** Postman / Insomnia.

---

## Estructura del Proyecto

```text
├── src/                    # Código fuente de la API REST
│   ├── routes/             # Definición de endpoints (/v1/...)
│   ├── controllers/        # Lógica de negocio y validaciones
│   └── models/             # Modelos de datos y conexión a BD
├── docs/                   # Documentación, diagramas y colección de Postman
├── tests/                  # Evidencias y pruebas de endpoints
├── .gitignore              # Exclusión de dependencias y variables de entorno
└── README.md               # Documentación principal del repositorio
```

---

## Endpoints Principales (CRUD)

Todos los recursos están versionados bajo el prefijo `/v1` y devuelven respuestas en formato `application/json`.

| Método | Endpoint | Acción CRUD | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/v1/autenticacion` | Create | Verifica credenciales y emite un token de acceso. | `200`, `401` |
| `GET` | `/v1/categorias` | Read | Obtiene el listado de categorías del catálogo. | `200` |
| `GET` | `/v1/productos` | Read | Lista productos con soporte de filtros y paginación. | `200` |
| `GET` | `/v1/productos/{id}` | Read | Consulta detalle, precio y existencias de un producto. | `200`, `404` |
| `POST` | `/v1/pedidos` | Create | Valida carrito, reserva inventario y crea un pedido. | `201`, `400`, `409` |
| `GET` | `/v1/pedidos/{id}` | Read | Consulta el detalle de un pedido del cliente autenticado. | `200`, `403`, `404` |
| `PUT` | `/v1/pedidos/{id}` | Update | Modifica un pedido editable y actualiza reservas. | `200`, `400`, `409` |
| `DELETE` | `/v1/pedidos/{id}` | Delete | Realiza baja lógica de un pedido pendiente y libera stock. | `204`, `403`, `409` |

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
   cd <NOMBRE-DEL-REPOSITORIO>
   ```

2. **Instalar dependencias:**
   * *Si usas Python (Flask):*
     ```bash
     python -m venv venv
     source venv/bin/activate  # En Windows: venv\Scripts\activate
     pip install -r requirements.txt
     ```
   * *Si usas Node.js (Express):*
     ```bash
     npm install
     ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz con las credenciales de la base de datos y el puerto del servidor.

4. **Iniciar el servidor:**
   ```bash
   # Ejemplo Python:
   python app.py
   # Ejemplo Node.js:
   npm start
   ```

---

## Pruebas con Postman / Insomnia

1. Inicia el servidor local (por defecto en `http://localhost:5000` o `http://localhost:3000`).
2. Importa la colección de pruebas (o configura las peticiones manualmente).
3. Para peticiones `POST` y `PUT`, selecciona la pestaña **Body -> raw -> JSON** e incluye el encabezado `Content-Type: application/json`.
4. Verifica los códigos de estado esperados (`200`, `201`, `204`, `400`, `404`, `409`) y guarda las capturas de pantalla como evidencia para la sección **3.4 Testeo del servicio web**.

---

## Integrantes del Equipo

* Angulo Aceves Juan Manuel
* De la Cruz De la Cruz Brian
* Trinidad García Emanuel
* Urbina Alcasena Karla Jessica Cecilia