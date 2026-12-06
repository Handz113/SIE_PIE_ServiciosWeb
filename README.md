API REST — Preventa Móvil (Distribuidora Nova Abarrotes, S.A. de C.V.)Servicio web de tipo REST desarrollado como parte del Proyecto Integrador (Etapas 1, 2 y 3) para la asignatura Tecnologías de Construcción Web. Descripción del ProyectoDistribuidora Nova Abarrotes, S.A. de C.V. es una empresa dedicada a la venta y distribución de abarrotes al mayoreo y medio mayoreo. Esta API REST conecta una aplicación cliente (Android) con la lógica de negocio y la base de datos centralizada para digitalizar el proceso de preventa, permitiendo consultar el catálogo actualizado, verificar existencias y gestionar pedidos mediante operaciones CRUD con intercambio de datos en formato JSON.Arquitectura y TecnologíasEl sistema sigue una arquitectura en cuatro capas (Presentación, Servicios, Negocio y Datos) bajo el estilo arquitectónico REST:Protocolo y Formato: HTTP/HTTPS con intercambio de mensajes en JSON.Backend (Servicio Web): Python (Flask) / Java (Spring Boot) (ajustar según el lenguaje final implementado en la Etapa 3).Base de Datos: PostgreSQL (o MySQL para entorno de pruebas).Cliente Previsto: Aplicación móvil Android (Kotlin).Herramientas de Prueba: Postman / Insomnia.Estructura del Proyecto├── src/                    # Código fuente de la API REST
│   ├── routes/             # Definición de endpoints (/v1/...)
│   ├── controllers/        # Lógica de negocio y validaciones
│   └── models/             # Modelos de datos y conexión a BD
├── docs/                   # Documentación, diagramas y colección de Postman
├── tests/                  # Evidencias y pruebas de endpoints
├── .gitignore              # Exclusión de dependencias y variables de entorno
└── README.md               # Documentación principal del repositorio
Endpoints Principales (CRUD)Todos los recursos están versionados bajo el prefijo /v1 y devuelven respuestas en formato application/json.MétodoEndpointAcción CRUDDescripciónCódigos HTTPPOST/v1/autenticacionCreateVerifica credenciales y emite un token de acceso.200, 401GET/v1/categoriasReadObtiene el listado de categorías del catálogo.200GET/v1/productosReadLista productos con soporte de filtros y paginación.200GET/v1/productos/{id}ReadConsulta detalle, precio y existencias de un producto.200, 404POST/v1/pedidosCreateValida carrito, reserva inventario y crea un pedido.201, 400, 409GET/v1/pedidos/{id}ReadConsulta el detalle de un pedido del cliente autenticado.200, 403, 404PUT/v1/pedidos/{id}UpdateModifica un pedido editable y actualiza reservas.200, 400, 409DELETE/v1/pedidos/{id}DeleteRealiza baja lógica de un pedido pendiente y libera stock.204, 403, 409Ejemplo de Intercambio JSONSolicitud: Crear un pedido (POST /v1/pedidos){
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
Respuesta Exitosa (201 Created){
  "pedido_id": 501,
  "estado": "CONFIRMADO",
  "total": 1850.00,
  "mensaje": "Pedido registrado y existencias reservadas correctamente."
}
Instalación y Ejecución LocalClonar el repositorio:git clone <URL-DEL-REPOSITORIO>
cd <NOMBRE-DEL-REPOSITORIO>
Instalar dependencias:Si usas Python (Flask):python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
Si usas Node.js (Express):npm install
Configurar variables de entorno:
Crea un archivo .env en la raíz con las credenciales de la base de datos y el puerto del servidor.Iniciar el servidor:# Ejemplo Python:
python app.py
# Ejemplo Node.js:
npm start
Pruebas con Postman / InsomniaInicia el servidor local (por defecto en http://localhost:5000 o http://localhost:3000).Importa la colección de pruebas (o configura las peticiones manualmente).Para peticiones POST y PUT, selecciona la pestaña Body -> raw -> JSON e incluye el encabezado Content-Type: application/json.Verifica los códigos de estado esperados (200, 201, 204, 400, 404, 409) y guarda las capturas de pantalla como evidencia para la sección 3.4 Testeo del servicio web.Integrantes del EquipoAngulo Aceves Juan ManuelDe la Cruz De la Cruz BrianTrinidad García EmanuelUrbina Alcasena Karla Jessica Cecilia
