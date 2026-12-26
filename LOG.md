# Road Arcade · Historial de desarrollo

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
