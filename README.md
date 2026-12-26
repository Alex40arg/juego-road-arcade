# Road Arcade · v0.2.1

Prototipo de conducción cenital para evaluar la composición de La Pradera. Funciona sin conexión, instalación ni compilación.

## Inicio

1. Abrí `index.html` en un navegador de escritorio actual. Mantené `assets/`, `css/` y `js/` junto a ese archivo.
2. El auto azul arranca solo y llega a 210 km/h en tres segundos. La pantalla conserva la relación 16:9 y centra el contenido si sobra espacio.
3. Usá **Escape** o **Pausa / Continuar**. Podés abrir **DEV** con **F2** o con el botón superior derecho y elegir **Controles → Dispositivo activo**. Cerrá DEV antes de conducir. Mientras esté abierto, el motor sigue funcionando si no pausaste, pero la dirección, el turbo y el freno quedan suspendidos.

| Dispositivo | Dirección | Turbo sostenido | Freno sostenido |
| --- | --- | --- | --- |
| Mouse, activo al iniciar | Mové el puntero horizontalmente dentro del Canvas | Botón izquierdo | Botón derecho |
| Teclado | A / D o ← / → | W, ↑ o Espacio | S o ↓ |
| Gamepad estándar | Stick izquierdo o cruceta | RT / R2 | LT / L2 |

Para probar el mouse, girá con cada botón presionado y luego con ambos. El freno tiene prioridad. Al salir del Canvas se limpian los botones. Con el teclado, mantené una dirección, invertí el sentido y soltá las teclas. Al pausar, perder el foco o cambiar de dispositivo, soltá los controles y volvé a accionarlos.

En **F2 → Controles** desplegá la subsección de cada dirección para ajustar sus valores por separado. Gamepad habilita stick y D-pad a la vez. Probá pulsaciones cortas y sostenidas de la cruceta. Si mantenés el stick hacia el lado contrario, la cruceta tiene prioridad y al soltarla el auto retoma suavemente la dirección del stick. El diagnóstico muestra el origen de la dirección mientras DEV está abierto.

Para probar el mando, conectalo y pulsá un botón con la página enfocada. En **Controles** verificá el nombre, los ejes, los botones y los gatillos. Elegí Gamepad, cerrá DEV y dejá el mando en reposo antes de conducir. **Start / Options** alterna la pausa. Si desconectás el mando seleccionado, el juego se pausa. Elegí otro dispositivo o reconectalo y reanudá. La detección depende del navegador y sus permisos. Si no aparece desde el archivo local, probá desde localhost. Solo se usa para conducir el mapeo `standard`. Otros mandos muestran lecturas de diagnóstico y pueden tener otra distribución. No hay vibración háptica.

El velocímetro muestra km/h enteros y 18 segmentos respecto de la máxima con turbo. El turbo se indica como disponible, activo o inactivo por freno o terreno. Combustible, integridad, distancia y progreso son ejemplos. Menú principal sigue deshabilitado. No hay colisiones, daños, consumo ni resultado de partida.

## Ajustes DEV

Desplegá cada grupo y usá el deslizador o el número. Los cambios se ven de inmediato, incluso en pausa. Los efectos de velocidad y suavizado se aprecian al reanudar y, para el mouse, al cerrar DEV.

- **Distribución general** controla el ancho del HUD respecto del escenario completo, el de la carretera respecto del Canvas, las banquinas y la altura del centro del auto.
- **Vehículos** permite cambiar las escalas por separado y muestra el ancho y alto resultantes en píxeles virtuales.
- **Motor y velocidad** permite ajustar los cuatro objetivos y las seis tasas de cambio. El factor de scroll va de 0,5 a 24 px/s por km/h.
- **Controles** permite elegir dispositivo y ajustar velocidad lateral, seguimiento del mouse, respuesta y retorno del teclado, sensibilidad y zona muerta del stick. El suavizado de mouse en 0 ms conserva solo el límite lateral.
- **Efectos visuales** habilita la inclinación y ajusta su ángulo y suavizado. La sombra acompaña al auto. La rotación no afecta la huella sobre el asfalto.
- **Carretera** permite elegir uno, dos o tres carriles. Con uno desaparecen las marcas centrales.
- **Entorno** ajusta densidad, escala, variación y opacidad de sombras. La densidad afecta a la decoración distribuida sobre el terreno.
- **Tráfico** controla la cantidad y el intervalo de velocidades propias. Si se cruzan los límites, DEV ajusta los relacionados. El freno y el terreno admiten objetivos independientes hasta la velocidad de crucero. El crucero no puede superar el máximo con turbo.

### Base experimental

| Grupo | Valores |
| --- | --- |
| Distribución | HUD 20 %, carretera 40,5 % del Canvas, banquinas 30 px, jugador al 80 % de altura |
| Escalas y carretera | Jugador 95 %, tráfico 110 %, dos carriles, líneas de 7 px, tramos de 100 px y espacios de 130 px |
| Entorno | Densidad y escala 100 %, variación 22 %, sombras 56 % |
| Objetivos | Crucero 210, turbo 250, freno 60 y terreno 25 km/h |
| Cambio de velocidad por segundo | Aceleración 70, turbo 110, frenado 180, al soltar turbo 55, salida del asfalto 260 y recuperación 95 km/h por segundo |
| Mouse | 1500 px/s y seguimiento de 80 ms |
| Teclado | 1500 px/s, respuesta de 180 ms y desaceleración de 50 ms |
| Stick | 1500 px/s, sensibilidad 100 % y zona muerta 15 % |
| D-pad | 600 px/s, respuesta de 100 ms y desaceleración de 50 ms |
| Inclinación | Habilitada, máximo 5°, suavizado 110 ms |
| Escenario y tráfico | Factor 8 px/s por km/h, dos autos entre 145 y 181 km/h |

La penalización entra con el 40 % de la huella fuera del asfalto y termina cuando queda fuera el 20 % o menos. El turbo no anula el límite. Al regresar, la recuperación apunta a la velocidad que corresponda según los botones. El escenario avanza a 1680 px/s en crucero y a 2000 px/s con turbo máximo. El tráfico se desplaza a (velocidad del jugador − velocidad del otro auto) × factor. Al detenerte, el terreno queda quieto y los demás autos pueden seguir avanzando.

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

El esquema 3 incluye versión del prototipo, resolución virtual, nombre opcional y 44 pares de valor y unidad. El importador admite hasta 64 KiB y comprueba esquema, dimensiones, claves, unidades, opciones, intervalos, pasos y orden de velocidades. La versión del prototipo es informativa. Un archivo rechazado deja la vista intacta.

Los JSON, copias y presets de esquema 1 se validan y migran en memoria con aviso. Se conservan 18 ajustes compatibles. Se descartan `scroll`, `minSpeed` y `maxSpeed` en px/s y se completan los valores nuevos desde la base. Para conservar la migración sin reemplazar tu copia, exportala o creá otro preset. Los esquemas 1 y 2 reparten el antiguo límite lateral entre mouse, teclado y stick. El D-pad toma su base propia. El esquema 2 conserva todos los demás ajustes. El archivo local `road_arcade_v0.1.json` contiene la exportación de esquema 2 del usuario con teclado seleccionado. Las nuevas exportaciones se llaman `road_arcade_v0.2.1.json`.

El guardado utiliza `road-arcade.dev.v1` y `road-arcade.presets.v1` en localStorage. La disponibilidad del almacenamiento y del portapapeles depende de los permisos del navegador. Al usar archivos locales, cambiar de ruta, perfil o navegador puede impedir recuperar los datos. Exportá el JSON antes de trasladar el proyecto o para compartir una propuesta de nueva base. DEV nunca escribe en el código.

## Organización

| Archivo | Responsabilidad |
| --- | --- |
| `index.html`, `css/game.css`, `css/dev.css` | HUD, Canvas, interfaz DEV y estilos. |
| `js/main.js` | Inicio, estado, pausa, adaptación y único ciclo de animación. |
| `js/config.js` | Parámetros base, unidades, límites y geometría virtual. |
| `js/resources.js` | Catálogo y precarga de imágenes, rasterización y sombras. |
| `js/environment.js` | Texturas periódicas, objetos, scroll y reciclaje. |
| `js/driving.js` | Estado, aceleración, dirección y huella sobre el asfalto. |
| `js/controls.js` | Mouse, teclado y Gamepad API. |
| `js/vehicles.js` | Paso fijo de 1/120 s, inclinación y tráfico relativo. |
| `js/hud.js` | Dígitos SVG, barra segmentada y estado del turbo. |
| `js/render.js` | Capas de dibujo y proyección al Canvas físico. |
| `js/dev.js`, `js/storage.js` | Controles, presets, validación y transferencia JSON. |
| `assets/images/` | Nueve SVG locales. Para sustituirlos por PNG o WebP actualizá el catálogo y conservá las proporciones. Si cambia la proporción de un vehículo, ajustá también sus medidas base en config.js. |
| `tests/prototype.test.cjs` | Comprobaciones de geometría, JSON, movimiento y reciclaje. |

Los scripts clásicos comparten el espacio de nombres `Road` para funcionar al abrir un archivo local. Las texturas y los mapas de sombras se preparan al inicio. Las posiciones cambian con el tiempo transcurrido y cada objeto conserva sus variaciones hasta salir de pantalla.

## Verificación y revisión

Con Node.js disponible, ejecutá `node --test tests/prototype.test.cjs` desde la raíz. El juego funciona sin Node. Para la revisión manual usá los tres dispositivos y las dimensiones de LOG.md. Compará con la configuración visual elegida en v0.1.

El ZIP de revisión excluye toda la carpeta `assets/`. Para ejecutar la copia extraída necesitás la carpeta local `assets/` junto a `index.html`, con su estructura original.
