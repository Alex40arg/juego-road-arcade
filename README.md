# Road Arcade · v0.3

Prototipo de conducción cenital para evaluar la composición de La Pradera. Funciona sin conexión, instalación ni compilación.

## Inicio

1. Abrí `index.html` en un navegador de escritorio actual. Mantené `assets/`, `css/` y `js/` junto a ese archivo.
2. El auto azul arranca solo y llega a 250 km/h en unos 3,6 segundos si sigue en el asfalto sin recibir daños. La pantalla conserva la relación 16:9 y centra el contenido si sobra espacio.
3. Usá **Escape** o **Pausa / Continuar**. Podés abrir **DEV** con **F2** o con el botón superior derecho y elegir **Controles → Dispositivo activo**. Cerrá DEV antes de conducir. Mientras esté abierto, el motor sigue funcionando si no pausaste, pero la dirección, el turbo y el freno quedan suspendidos.

| Dispositivo | Dirección | Turbo sostenido | Freno sostenido |
| --- | --- | --- | --- |
| Mouse, activo al iniciar | Mové el puntero horizontalmente dentro del Canvas | Botón izquierdo | Botón derecho |
| Teclado | A / D o ← / → | W, ↑ o Espacio | S o ↓ |
| Gamepad estándar | Stick izquierdo o cruceta | RT / R2 | LT / L2 |

Para probar el mouse, girá con cada botón presionado y luego con ambos. El freno tiene prioridad. Al salir del Canvas se limpian los botones. Con el teclado, mantené una dirección, invertí el sentido y soltá las teclas. Al pausar, perder el foco o cambiar de dispositivo, soltá los controles y volvé a accionarlos.

En **F2 → Controles** desplegá la subsección de cada dirección para ajustar sus valores por separado. Gamepad habilita stick y D-pad a la vez. Probá pulsaciones cortas y sostenidas de la cruceta. Si mantenés el stick hacia el lado contrario, la cruceta tiene prioridad y al soltarla el auto retoma suavemente la dirección del stick. El diagnóstico muestra el origen de la dirección mientras DEV está abierto.

Para probar el mando, conectalo y pulsá un botón con la página enfocada. En **Controles** verificá el nombre, los ejes, los botones y los gatillos. Elegí Gamepad, cerrá DEV y dejá el mando en reposo antes de conducir. **Start / Options** alterna la pausa. Si desconectás el mando seleccionado, el juego se pausa. Elegí otro dispositivo o reconectalo y reanudá. La detección depende del navegador y sus permisos. Si no aparece desde el archivo local, probá desde localhost. Solo se usa para conducir el mapeo `standard`. Otros mandos muestran lecturas de diagnóstico y pueden tener otra distribución. No hay vibración háptica.

El velocímetro muestra km/h enteros y 18 segmentos respecto de la máxima con turbo vigente. El turbo se indica como disponible, activo o inactivo por freno, terreno o destrucción. La barra verde y el porcentaje muestran la integridad real. Al llegar a cero, la conducción se detiene y aparece **Vehículo destruido** con la opción de reiniciar. Combustible, distancia y progreso siguen simulados. Menú principal continúa deshabilitado.

## Ajustes DEV

Desplegá cada grupo y usá el deslizador o el número. Los cambios se ven de inmediato, incluso en pausa. Los efectos de velocidad y suavizado se aprecian al reanudar y, para el mouse, al cerrar DEV.

- **Distribución general** controla el ancho del HUD respecto del escenario completo, el de la carretera respecto del Canvas, las banquinas y la altura del centro del auto.
- **Vehículos** permite cambiar las escalas por separado y muestra el ancho y alto resultantes en píxeles virtuales.
- **Motor y velocidad** permite ajustar los cuatro objetivos y las seis tasas de cambio. El factor de scroll va de 0,5 a 24 px/s por km/h.
- **Controles** permite elegir dispositivo y ajustar velocidad lateral, seguimiento del mouse, respuesta y retorno del teclado, sensibilidad y zona muerta del stick. El suavizado de mouse en 0 ms conserva solo el límite lateral.
- **Colisiones y daños** permite ajustar contactos, consecuencias físicas y resaltado. Incluye diagnóstico y herramientas de prueba.
- **Efectos visuales** habilita la inclinación y ajusta su ángulo y suavizado. La sombra acompaña al auto. La rotación no afecta la huella sobre el asfalto.
- **Carretera** permite elegir uno, dos o tres carriles. Con uno desaparecen las marcas centrales.
- **Entorno** ajusta densidad, escala, variación y opacidad de sombras. La densidad afecta a la decoración distribuida sobre el terreno.
- **Tráfico** controla la cantidad y el intervalo de velocidades propias. Si se cruzan los límites, DEV ajusta los relacionados. El freno y el terreno admiten objetivos independientes hasta la velocidad de crucero. El crucero no puede superar el máximo con turbo.

### Base experimental

| Grupo | Valores |
| --- | --- |
| Distribución | HUD 20 %, carretera 40,5 % del Canvas, banquinas 30 px, jugador al 85 % de altura |
| Escalas y carretera | Jugador 95 %, tráfico 110 %, dos carriles, líneas de 7 px, tramos de 100 px y espacios de 130 px |
| Entorno | Densidad y escala 100 %, variación 22 %, sombras 56 % |
| Objetivos | Crucero 250, turbo 300, freno 0 y terreno 25 km/h |
| Cambio de velocidad por segundo | Aceleración 70, turbo 110, frenado 180, al soltar turbo 55, salida del asfalto 260 y recuperación 95 km/h por segundo |
| Mouse | 1500 px/s y seguimiento de 80 ms |
| Teclado | 1500 px/s, respuesta de 180 ms y desaceleración de 50 ms |
| Stick | 1500 px/s, sensibilidad 70 % y zona muerta 15 % |
| D-pad | 600 px/s, respuesta de 100 ms y desaceleración de 50 ms |
| Inclinación | Habilitada, máximo 5°, suavizado 110 ms |
| Escenario y tráfico | Factor 8 px/s por km/h, dos autos entre 145 y 181 km/h |

La penalización entra con el 40 % de la huella fuera del asfalto y termina cuando queda fuera el 20 % o menos. El turbo no anula el límite. Al regresar, la recuperación apunta a la velocidad que corresponda según los botones. Sin daños, el escenario avanza a 2000 px/s en crucero y a 2400 px/s con turbo máximo. El tráfico se desplaza a (velocidad del jugador − velocidad del otro auto) × factor. Al frenar hasta detenerte, el terreno queda quieto y los demás autos pueden seguir avanzando.

### Colisiones y daños

| Subsección | Ajustes iniciales y uso |
| --- | --- |
| Detección | Colisiones activas. Hitboxes ocultas, de 85 % de ancho y 90 % de largo para cada vehículo. Al mostrarlas, el jugador se marca en turquesa y el tráfico en rosa. |
| Daños | Roce lateral de 5 puntos y choque longitudinal de 15. Multiplicador de 0,5 por cada 100 km/h de diferencia, máximo de 40 puntos y penalización de rendimiento del 50 %. |
| Pérdida de velocidad y rebote | Pérdida de 15 % por roce y 45 % por alcance. Desplazamiento de 20 px virtuales en 180 ms. Protección durante 900 ms. |
| Feedback visual | Resaltado activo, decreciente, de 180 ms al 35 %. Suprimirlo no altera el daño. |
| Herramientas de prueba | Invulnerabilidad inicialmente desactivada, reparación, dos simulaciones, reinicio y diagnóstico del último impacto. |

Las hitboxes rectangulares aproximan las carrocerías sin girar. El dibujo de la sombra queda fuera del cálculo. El barrido relativo determina qué cara se alcanza primero. Un roce limita la entrada lateral y un alcance mantiene la distancia longitudinal mientras los autos compartan trayectoria. Podés girar para separarte. Los autos de tráfico no chocan entre sí ni contra la decoración.

La diferencia de velocidad aumenta el daño. Por ejemplo, con 100 km/h de diferencia, un choque longitudinal quita 23 puntos tras redondear. Con multiplicador cero siempre se usa el daño base hasta el tope. El motor calcula los objetivos a partir de las velocidades configuradas. Con 50 % de integridad quedan 187,5 km/h de crucero y 225 de turbo. Con 20 % quedan 150 y 180 km/h. Reparar devuelve ambos objetivos y la aceleración sigue siendo gradual.

**Prueba sugerida**

1. Pausá al alcanzar 250 km/h. Abrí F2 → Colisiones y daños. Mostrá las hitboxes y simulá un choque longitudinal. Con los valores iniciales deberían quedar 85 % de integridad y unos 138 km/h. La simulación usa diferencia de velocidad cero y comparte la protección con los choques reales. Para repetirla en pausa, ajustá el intervalo a 0 ms.
2. Reiniciá y volvé a 900 ms de protección. Cerrá DEV y reanudá. Acercate por el costado, después alcanzá a un auto por detrás. Frená en su carril para que otro te alcance. Compará el contador y la velocidad perdida. Un contacto sostenido no vuelve a penalizar al terminar la protección.
3. Activá la invulnerabilidad para ajustar el rebote sin perder integridad. Para probar la destrucción, desactivala, subí a 100 el daño longitudinal y el máximo, y simulá el impacto sin protección activa.
4. **Reparar vehículo al 100%** conserva el contador y el escenario. **Reiniciar prueba** restablece también velocidad, posición, tráfico, protección, efectos y desplazamiento del entorno. Conserva los ajustes DEV y el estado de pausa. **Base original** restaura únicamente los parámetros de diseño.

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

El esquema 4 incluye versión del prototipo, resolución virtual, nombre opcional y 64 pares de valor y unidad. Excluye integridad, velocidad instantánea, contador y demás estado de partida. El importador admite hasta 64 KiB y comprueba esquema, dimensiones, claves, unidades, opciones, intervalos, pasos y orden de velocidades. La versión del prototipo es informativa. Un archivo rechazado deja la vista intacta.

Los JSON, copias y presets de esquemas 1 a 3 se validan y migran en memoria con aviso. Los 20 parámetros de colisiones toman los valores base. El esquema 1 conserva 18 ajustes compatibles y descarta `scroll`, `minSpeed` y `maxSpeed` en px/s. Los esquemas 1 y 2 reparten el antiguo límite lateral entre mouse, teclado y stick. El D-pad toma su base propia. El esquema 2 conserva los demás ajustes y el 3 conserva sus 44 parámetros independientes. Para conservar la migración sin reemplazar tu copia, exportala o creá otro preset.

El archivo local `road_arcade_v0.1.json` contiene una exportación de esquema 2 con teclado seleccionado. `road_arcade_v0.2.1.json` contiene el esquema 3 con gamepad. La base de v0.3 incorpora los cinco ajustes de ese último archivo y arranca con mouse. Las nuevas exportaciones se llaman `road_arcade_v0.3.json`.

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
| `js/collisions.js` | Barrido, clasificación, resolución de contactos, daños, protección y rebote. |
| `js/hud.js` | Dígitos SVG, barra segmentada, turbo, integridad y aviso de destrucción. |
| `js/render.js` | Capas de dibujo, resaltado, hitboxes y proyección al Canvas físico. |
| `js/dev.js`, `js/storage.js` | Controles, presets, validación y transferencia JSON. |
| `assets/images/` | Nueve SVG locales. Para sustituirlos por PNG o WebP actualizá el catálogo y conservá las proporciones. Si cambia la proporción de un vehículo, ajustá también sus medidas base en config.js. |
| `tests/prototype.test.cjs` | Geometría, JSON, controles, movimiento, reciclaje, impactos, daños y reinicio. |

Los scripts clásicos comparten el espacio de nombres `Road` para funcionar al abrir un archivo local. Las texturas y los mapas de sombras se preparan al inicio. Las posiciones cambian con el tiempo transcurrido y cada objeto conserva sus variaciones hasta salir de pantalla.

## Verificación y revisión

Con Node.js disponible, ejecutá `node --test tests/prototype.test.cjs` desde la raíz. El juego funciona sin Node. Para la revisión manual usá los tres dispositivos y las dimensiones de LOG.md. Compará con la configuración visual elegida en v0.1.

El ZIP de revisión excluye toda la carpeta `assets/`. Para ejecutar la copia extraída necesitás la carpeta local `assets/` junto a `index.html`, con su estructura original.
