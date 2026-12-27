# Road Arcade · Historial de desarrollo

## v0.3 — 2026-12-26

- El usuario revisó y probó satisfactoriamente v0.2.1. Verificados integridad del ZIP anterior y coincidencia con las fuentes. Se adoptaron los cinco ajustes de `road_arcade_v0.2.1.json` con mouse al iniciar.
- Barrido relativo a 120 Hz, contactos por vehículo, separación, gravedad por velocidad, rebote, protección, integridad y rendimiento. HUD actualizado al cambiar, resaltado y aviso provisional de destrucción. DEV con 20 ajustes adicionales, diagnóstico, reparación, simulación y reinicio. Esquema 4 con migración en memoria de 1 a 3.
- Creado js/collisions.js. Modificados index.html, css/{dev,game}.css, js/{config,controls,dev,driving,environment,hud,main,render,storage,vehicles}.js, tests/prototype.test.cjs, DEVELOPMENT_SPEC.md, README.md y LOG.md. Sin bajas. Assets, JSON y ZIP anteriores intactos.
- Sintaxis y 27 pruebas Node aprobadas, incluidos barridos a 400 km/h con factor 24, contactos sostenidos y protegidos, controles simulados, reparación, reinicio y comparación de 24 a 144 Hz. Corregida la inserción de botones DEV detectada en navegador.
- Navegador integrado en localhost sin errores finales de consola. Verificados HUD, hitboxes en pausa, impacto en marcha, herramientas, 64 controles, guardado, recuperación manual, presets, importación y rechazo de JSON. Portapapeles y descarga simulados. Verificadas cinco resoluciones, también en cargas independientes tras una medición transitoria del marco.
- Pendientes evaluación física del manejo y del rebote, equilibrio de daño, prueba directa file://, descarga y portapapeles reales. Un ZIP de revisión sin assets. Sin publicación ni escritura en Git.

## v0.2.1 — 2026-12-26

- El usuario probó satisfactoriamente v0.2 con mouse, teclado y Xbox One físico. Se adoptaron sus tiempos de teclado de 180 y 50 ms. Cuatro límites independientes, D-pad progresivo con prioridad y retorno al stick, inclinación relativa, diagnóstico y esquema 3.
- Modificados index.html, css/dev.css, js/{config,controls,dev,driving,storage,vehicles}.js, tests/prototype.test.cjs, README.md, DEVELOPMENT_SPEC.md y LOG.md. Sin altas ni bajas de código. Conservado road_arcade_v0.1.json, que contiene esquema 2.
- 16 pruebas Node aprobadas. Comparación con v0.2 durante 2400 pasos por entrada para mouse, stick y teclado con los mismos tiempos, diferencia máxima inferior a 1e-15. Migración de ambos esquemas verificada.
- Navegador integrado sin errores de consola. Se comprobaron 44 parámetros, presets, guardado, nombre y contenido del JSON con descarga y portapapeles simulados, importación y mando simulado. Ante medidas variables en el marco de prueba se verificaron las cinco resoluciones con cargas independientes. Pendiente prueba física de v0.2.1, en especial la cruceta.
- ZIP sin assets. Sin publicación ni operaciones de escritura en Git.

## v0.2 — 2026-12-26

### Cambios
- El usuario revisó y probó satisfactoriamente v0.1. Se adoptaron los 18 ajustes compatibles de su JSON. Motor con arranque automático, turbo, freno prioritario, penalización por superficie y recuperación. Geometría consultable por altura, desplazamiento común y tráfico relativo en ambos sentidos.
- Mouse, teclado y Gamepad API con limpieza de entradas. Inclinación visual con sombra, velocímetro SVG, segmentos y turbo. DEV con 39 parámetros, diagnóstico de mando y migración de esquema 1 a 2 en memoria.

### Archivos
- Creados js/driving.js, js/controls.js y js/hud.js.
- Modificados index.html, css/{game,dev}.css, js/{config,dev,environment,main,render,storage,vehicles}.js, tests/prototype.test.cjs, README.md, DEVELOPMENT_SPEC.md y LOG.md. Sin eliminaciones. Conservados assets, JSON y ZIP v0.1.

### Estado
- 13 pruebas de Node aprobadas, incluidos 90 s a 24, 30, 60, 120 y 144 Hz, histéresis, reciclaje, entradas simuladas y migración de presets. Sintaxis correcta.
- Navegador integrado en localhost sin errores de consola. Comprobados 39 controles, 0 a 400 km/h en SVG, pausa, F2, pérdida de foco, mouse, teclado, mando simulado, desconexión, guardado tras recarga, presets, exportación y reimportación reales, migración y rechazo de JSON inválido. Portapapeles simulado.
- Proporciones verificadas a 1920 × 1080, 1920 × 947, 1366 × 768, 1366 × 610 y 1280 × 720. Pendientes sensación con dispositivos físicos, mando real, portapapeles real y apertura directa file:// de v0.2. Mandos sin mapeo estándar solo para diagnóstico.
- ZIP de revisión sin assets. Sin publicación, commits ni pushes.

## v0.1 — 2026-12-26

### Cambios
- Prototipo cenital para evaluar La Pradera a partir de mockup.webp. HUD HTML/CSS al 24 %, Canvas con carretera al 43,5 %, banquinas de 32 px y jugador al 77,5 % de altura.
- Nueve sprites SVG originales, texturas generadas localmente, movimiento por tiempo, reciclaje, seguimiento lateral, tráfico y pausa.
- Panel DEV superpuesto con 21 parámetros, ajustes en pausa, copia local, presets y transferencia JSON validada.

### Archivos
- Creados index.html, css/game.css, css/dev.css, js/{config,resources,environment,vehicles,render,storage,dev,main}.js y assets/images/{azul,rojo,amarillo,roble,fresno,arbusto,roca,margaritas,flores}.svg.
- Creados DEVELOPMENT_SPEC.md, README.md, LOG.md, .gitignore y tests/prototype.test.cjs. AGENTS.md y referencias conservados.

### Estado
- Sintaxis JavaScript y XML correctos. Siete pruebas de Node aprobadas, incluida la comparación de tráfico tras 90 s simulados a 30 y 144 Hz.
- Chromium aislado sin ventana, apertura local y consola sin errores. Viewports de 1920 × 1080, 1920 × 947, 1366 × 768, 1366 × 610 y 1280 × 720 sin scroll de página ni deformación de vehículos.
- Comprobados scroll, reciclaje, mouse simulado, pausa, F2, botón DEV, 21 pares de controles, persistencia tras recarga, presets, exportación, importación y rechazo de JSON inválido. Portapapeles simulado para preservar el del usuario.
- Pendientes de revisión personal la fidelidad visual, la fluidez con mouse físico, el rendimiento en equipos modestos y el portapapeles real. HUD simulado y menú inactivo. Mecánicas definitivas fuera del alcance.
- Paquete de revisión sin assets. Sin publicación, commits ni pushes.
