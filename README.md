# Road Arcade · v0.1

Prototipo de conducción cenital para evaluar la composición de La Pradera. Funciona sin conexión, instalación ni compilación.

## Inicio

1. Abrí `index.html` en un navegador de escritorio actual. Mantené `assets/`, `css/` y `js/` junto a ese archivo.
2. Mové el mouse sobre el escenario para desplazar el auto azul. El movimiento es horizontal y permite salir del asfalto.
3. Usá **Pausa** y **Continuar** para detener y reanudar el escenario. La pantalla conserva la relación 16:9 y centra el contenido si sobra espacio.
4. Abrí o cerrá **DEV** con **F2** o los botones de la esquina superior derecha. La dirección del jugador queda suspendida mientras el panel está abierto. El botón de pausa sigue accesible.

El HUD muestra valores de ejemplo, incluidos los 210 km/h. Las velocidades de diseño se expresan en píxeles virtuales por segundo. El botón Menú principal está deshabilitado. No hay colisiones, daños, consumo de combustible, turbo funcional, resultado de partida ni progresión.

## Ajustes DEV

Desplegá cada grupo y usá el deslizador o el número. Los cambios se ven de inmediato, incluso en pausa. Los efectos de velocidad y suavizado se aprecian al reanudar y, para el mouse, al cerrar DEV.

- **Distribución general** controla el ancho del HUD respecto del escenario completo, el de la carretera respecto del Canvas, las banquinas y la altura del centro del auto.
- **Vehículos** permite cambiar las escalas por separado y muestra el ancho y alto resultantes en píxeles virtuales. Un suavizado mayor demora el seguimiento. Con 0 ms se aplica solo el límite lateral.
- **Carretera** permite elegir uno, dos o tres carriles. Con uno desaparecen las marcas centrales.
- **Entorno** ajusta densidad, escala, variación y opacidad de sombras. La densidad afecta a la decoración distribuida sobre el terreno.
- **Movimiento y tráfico** controla el avance del paisaje y, por separado, la cantidad de autos y su velocidad vertical relativa a la pantalla. Si se cruzan los límites al editar, el otro extremo se ajusta para mantener un intervalo válido.

## Guardar y transferir

La base original está en `js/config.js`. Cada apertura arranca con esa base. Los cambios DEV se mantienen en memoria hasta que se guardan o exportan.

| Acción | Resultado |
| --- | --- |
| Guardar / Recuperar | Escribe o lee una copia local independiente de los presets. Guardar reemplaza esa copia. |
| Crear preset | Guarda los parámetros activos con un nombre nuevo de hasta 48 caracteres. |
| Elegir preset / Eliminar | Aplica el seleccionado o lo borra tras confirmar. Al eliminarlo mantiene los parámetros activos. |
| Base original | Recupera los valores del código sin borrar los datos locales. |
| Copiar JSON / Exportar | Copia el documento al portapapeles o lo descarga en un archivo. |
| Importar | Valida el archivo completo y aplica los parámetros. Para conservarlos usá Guardar o creá un preset. |

El esquema 1 incluye versión del prototipo, resolución virtual, nombre opcional y 21 pares de valor y unidad. El importador admite hasta 64 KiB y comprueba versiones, dimensiones, claves, unidades, intervalos, pasos y orden de velocidades. Un archivo rechazado deja la vista intacta.

El guardado utiliza `road-arcade.dev.v1` y `road-arcade.presets.v1` en localStorage. La disponibilidad del almacenamiento y del portapapeles depende de los permisos del navegador. Al usar archivos locales, cambiar de ruta, perfil o navegador puede impedir recuperar los datos. Exportá el JSON antes de trasladar el proyecto o para compartir una propuesta de nueva base. DEV nunca escribe en el código.

## Organización

| Archivo | Responsabilidad |
| --- | --- |
| `index.html`, `css/game.css`, `css/dev.css` | HUD, Canvas, interfaz DEV y estilos. |
| `js/main.js` | Inicio, estado, pausa, adaptación y único ciclo de animación. |
| `js/config.js` | Parámetros base, unidades, límites y geometría virtual. |
| `js/resources.js` | Catálogo y precarga de imágenes, rasterización y sombras. |
| `js/environment.js` | Texturas periódicas, objetos, scroll y reciclaje. |
| `js/vehicles.js` | Seguimiento, controles y tráfico. |
| `js/render.js` | Capas de dibujo y proyección al Canvas físico. |
| `js/dev.js`, `js/storage.js` | Controles, presets, validación y transferencia JSON. |
| `assets/images/` | Nueve SVG locales. Para sustituirlos por PNG o WebP actualizá el catálogo y conservá las proporciones. Si cambia la proporción de un vehículo, ajustá también sus medidas base en config.js. |
| `tests/prototype.test.cjs` | Comprobaciones de geometría, JSON, movimiento y reciclaje. |

Los scripts clásicos comparten el espacio de nombres `Road` para funcionar al abrir un archivo local. Las texturas y los mapas de sombras se preparan al inicio. Las posiciones cambian con el tiempo transcurrido y cada objeto conserva sus variaciones hasta salir de pantalla.

## Verificación y revisión

Con Node.js disponible, ejecutá `node --test tests/prototype.test.cjs` desde la raíz. El juego funciona sin Node. Para la revisión visual compará la vista inicial con `assets/references/mockup.webp` en las dimensiones indicadas en LOG.md. Probá también los movimientos con el mouse físico.

El ZIP de revisión excluye toda la carpeta `assets/`. Para ejecutar la copia extraída necesitás la carpeta local `assets/` junto a `index.html`, con su estructura original.
