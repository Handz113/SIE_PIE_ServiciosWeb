# Pruebas de integración de la preventa

Emanuel Trinidad García · 13 de diciembre de 2026

Se usaron Node.js 24.24.0 y pnpm 11.25.0. Desde la raíz del proyecto, ejecutar
`pnpm install --frozen-lockfile --ignore-scripts` y después `pnpm test`.
Cada archivo de pruebas abre un servidor en un puerto local disponible y lo cierra al terminar.

| Ejecución local | Casos o solicitudes | Verificaciones correctas | Fallos |
| --- | ---: | ---: | ---: |
| [Node.js](evidencias/node.txt) | 25 | 25 pruebas | 0 |
| [Newman, catálogo](evidencias/catalogo.txt) | 13 | 39 | 0 |
| [Newman, pedidos](evidencias/pedidos.txt) | 21 | 31 | 0 |

Las 13 pruebas nuevas cubren sesión, productos, categorías, disponibilidad y errores.
Las otras 12 corresponden al CRUD de pedidos del equipo. Las colecciones comprueban
varios aspectos por solicitud, así que su total se contabiliza por separado.

## Repetir las colecciones

Iniciar una instancia local limpia con `pnpm start`. En otra terminal, ejecutar

```sh
npx newman run postman/NovaAbarrotes_Catalogo.postman_collection.json
npx newman run postman/NovaAbarrotes_Pedidos.postman_collection.json
```

También se pueden importar ambas colecciones en Postman y usar Runner en ese orden.
Conservar baseUrl en http://localhost:3000 y reiniciar el servidor antes de repetir pedidos
para restablecer existencias y claves de idempotencia. Evitar capturar tokens en las evidencias.

Una búsqueda de ARROZ debe devolver coincidencias sin distinguir mayúsculas.
En cambio, page=0 debe dar 400 y un producto inexistente debe dar 404.
Si un caso falla, revisar el código HTTP y el mensaje JSON antes de cambiar los datos.
