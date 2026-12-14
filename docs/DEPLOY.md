# Demostración en Render

[Consultar el catálogo publicado](https://nova-abarrotes-uvm-etg.onrender.com/v1/categorias)

La demo gratuita inicial se desplegó desde main (a5f0508) con despliegue automático desactivado.
El comando de inicio genera una clave JWT efímera. Reiniciar invalida las sesiones y
restablece los datos en memoria. Usar solo datos ficticios.

## Actualización del servicio

Después de integrar la rama, desplegar manualmente el commit actualizado en el servicio
existente. Configurar /v1/health como ruta de monitoreo solo cuando esté implementada.
Verificar HTTP 200, status OK y uptime en segundos. Este control comprueba que el
proceso responde, pero no garantiza la consistencia del inventario.

El archivo render.yaml sirve para reproducir la configuración en un entorno nuevo
con la rama que incluye el monitoreo. Genera una clave persistente administrada por Render.
No crear otra instancia si ya existe una demo. Nunca guardar la clave en Git.
