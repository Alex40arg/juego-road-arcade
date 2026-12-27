# Road Arcade · Especificación de desarrollo

## v0.3 · Colisiones, daños e integridad del vehículo

La base conserva los ajustes aprobados de v0.2.1 con los cinco cambios de `road_arcade_v0.2.1.json`. Centro a 85 %, crucero a 250 km/h, turbo a 300 km/h, freno a 0 km/h y sensibilidad del stick al 70 %. El dispositivo inicial es el mouse. Recuperar o importar conserva el dispositivo elegido en el documento.

### Contacto y respuesta

- En cada paso de 1/120 s comprobar el recorrido relativo entre jugador y tráfico antes del reciclaje. Rectángulos físicos centrados sin rotación, sombra ni extensión por efectos. Base de 85 % de ancho y 90 % de largo para ambos, ajustables por separado. Determinar la cara de entrada por geometría y movimiento, incluidos alcances desde atrás.
- Un contacto nuevo puede producir un impacto lateral o longitudinal. Mantener la separación por la normal del contacto, con libertad de movimiento tangencial. Liberar el contacto al separarse, retirar el auto, desactivar las colisiones o reciclarlo. Los contactos iniciados durante la protección mantienen la separación física y no penalizan al vencer el plazo.
- Daños de 5 y 15 puntos, respectivamente. Multiplicar por `1 + 0,5 × |diferencia en km/h| / 100`, redondear y limitar a 40 puntos y a la integridad restante. Quitar el 15 % o el 45 % de la velocidad actual. Rebote lateral de 20 px virtuales en 180 ms, sin mover al jugador fuera del área. Protección de 900 ms de simulación. La pausa congela los tiempos.
- Integridad entre 100 y 0, con actualización del HUD al cambiar. Aplicar a crucero y turbo base el factor `1 − (100 − integridad) / 100 × intensidad` con intensidad inicial 0,5. Mantener la aceleración gradual y la prioridad del freno y del límite en terreno. Con integridad cero, detener la prueba e impedir la conducción. Mostrar un aviso provisional con reinicio.
- Resaltado único decreciente de 180 ms al 35 %, desactivable e independiente del contacto. Limitar su frecuencia aun con protección nula.

### DEV y compatibilidad

**Colisiones y daños** incorpora Detección, Daños, Pérdida de velocidad y rebote, Feedback visual y Herramientas de prueba. Todos los valores anteriores son experimentales. Mostrar hitboxes en marcha y en pausa. La invulnerabilidad conserva la respuesta física. Las simulaciones comparten la aplicación de impactos con diferencia de velocidad cero. Informar cantidad, tipo, daño y velocidad perdida. Reparar restituye la integridad y el rendimiento. Reiniciar regenera jugador, tráfico, contactos, protección, contador y entorno conservando configuración y pausa.

El esquema 4 incluye 64 parámetros de diseño. Migrar los esquemas 1, 2 y 3 en memoria con los valores nuevos de la base, sin reescritura automática de presets. No persistir el estado de partida. Se mantiene el inicio con la base y la recuperación manual.

Siguen fuera de alcance los choques entre autos de tráfico o con la decoración, el consumo, las recompensas, los objetivos reales de etapa, la progresión, el menú definitivo, el audio y los efectos adicionales. Las versiones anteriores se conservan como antecedentes.

## v0.2.1 · Ajustes e independencia de los controles

DEV mantiene tres dispositivos y cuatro subsecciones desplegables con límites laterales independientes. Mouse a 1500 px/s con seguimiento de 80 ms. Teclado a 1500 px/s con respuesta de 180 ms y desaceleración de 50 ms. Stick a 1500 px/s con sensibilidad al 100 % y zona muerta del 15 %. D-pad a 600 px/s con respuesta de 100 ms y desaceleración de 50 ms.

La cruceta tiene prioridad y cambia de velocidad progresivamente. Al liberarla se interpola hacia el stick o el reposo. La inclinación usa el límite de la dirección activa y conserva los 5° y el suavizado original. El diagnóstico distingue ambas entradas. El esquema 3 migra en memoria los esquemas 1 y 2, distribuye el límite anterior entre mouse, teclado y stick y usa la base del D-pad. Se conservan los presets originales.

## v0.2 · Motor de conducción y controles

Sobre la composición aprobada de La Pradera, la base visual pasa a ser la seleccionada en `road_arcade_v0.1.json`. Se conservan sus 18 ajustes compatibles. Las tres velocidades provisionales quedan retiradas. Los requisitos de v0.1 se conservan debajo como antecedente.

- Un motor independiente de la captura de eventos y del dibujo arranca desde reposo. Acelera hasta 210 km/h, admite turbo sostenido hasta 250 y prioriza el freno con objetivo de 60. El límite en terreno es 25 km/h. Las transiciones son progresivas. La salida se evalúa sobre la huella sin rotar, con umbrales separados de salida y retorno.
- El escenario avanza a velocidad actual × 8 px/s por km/h. El tráfico parte de dos vehículos con velocidades individuales de 145 a 181 km/h. Se mueve según la diferencia con el jugador, mantiene carril y se recicla fuera de vista por ambos extremos.
- La carretera permanece recta. La consulta por posición vertical devuelve centro, bordes, ancho transitable y centros de carril. Quedan para más adelante los cambios de ancho o de cantidad de carriles en ruta, diagonales y posibles curvas.
- Mouse, teclado o mando estándar elegibles en DEV, con limpieza de entradas al cambiar, pausar o perder el foco. El mando activo desconectado provoca una pausa. Sin vibración háptica. El sprite y su sombra giran juntos hasta 5° por defecto, sin cambiar la física.
- El HUD conserva su diseño. Velocidad entera, barra segmentada y estado del turbo son reales. Combustible, integridad, distancia y progreso siguen simulados. El menú continúa deshabilitado.
- DEV mantiene ajustes en pausa, guardado, recuperación, presets, copia e intercambio JSON. El esquema 2 admite configuraciones compatibles aunque cambie la versión del prototipo y migra el esquema 1 en memoria con aviso. Los parámetros y controles se detallan en README.md.

### Posibilidades posteriores, sin implementar en v0.2

- Vibración visual muy leve proporcional a la velocidad, partículas detrás de los vehículos, polvo y tierra fuera del asfalto, humo por daños, efectos de turbo y luces de freno dinámicas. Nivel de efectos gráficos ajustable para equipos modestos.
- Colisiones, integridad del vehículo, consumo de combustible, objetos recolectables, objetivos y condiciones de victoria y derrota.
- Stages con distintos ambientes y modos Endless y Práctica. Garaje y vehículos desbloqueables quedan como posibilidades sin confirmar.

## v0.1 · Prototipo de diseño

Evaluar el aspecto, las proporciones y el movimiento de una escena de conducción 2D cenital. La guía visual es `assets/references/mockup.webp`. Usarla únicamente para observar y medir. Los componentes deben poder modificarse por separado y funcionar sin red, librerías, motor externo ni proceso de compilación.

### Composición y escala

- Espacio virtual de 1920 × 1080. Ajuste uniforme al área disponible sin desplazamiento de página, con márgenes cuando cambia la relación de aspecto. Comprobar 1920 × 1080 y 1366 × 768, tanto en pantalla completa como con altura de ventana reducida.
- HUD izquierdo HTML/CSS de estética deportiva, fondo azul muy oscuro, títulos inclinados, separadores fríos y botones biselados. Ancho inicial del 24 %. El resto corresponde al Canvas 2D.
- ROAD ARCADE, STAGE 1 — LA PRADERA, objetivo «Llegá a la meta antes de quedarte sin combustible», velocímetro digital segmentado, combustible amarillo, integridad verde, distancia, progreso, turbo disponible, Pausa/Continuar y Menú principal provisional. Indicadores simulados según la referencia.
- Carretera centrada de aproximadamente 635 px virtuales, dos carriles en el mismo sentido, bordes blancos continuos y separadores discontinuos. Banquinas angostas de grava, pasto, árboles variados, arbustos, rocas y vegetación pequeña. Mantener independientes terreno, asfalto, banquinas, marcas, decoración y vehículos.
- Sprites SVG originales en `assets/images/`, cenitales, con detalles de luces, cristales, volumen y sombras. Escalado uniforme y carga compatible con sustitución por PNG o WebP.

### Simulación y límites

Un único ciclo requestAnimationFrame con tiempos en segundos y velocidades en píxeles virtuales por segundo. Desplazamiento vertical descendente continuo, texturas repetibles y objetos estables hasta su reciclaje fuera de vista. Precargar imágenes y preparar texturas antes de animar. Evitar trabajo de DOM, generación de imágenes y aleatoriedad por fotograma.

Jugador azul cerca del borde inferior, con seguimiento horizontal libre del mouse, suavizado y velocidad máxima. Tráfico inicial rojo y amarillo con velocidades relativas independientes. Pausa y reanudación sin acumular el tiempo detenido. No implementar colisiones, daños, consumo, turbo funcional, victoria, derrota, cambio de etapa ni menú completo.

### Panel DEV

Superposición con botón y F2. Mostrar los cambios también en pausa sin dirigir al jugador desde los controles. Cada parámetro tendrá deslizador, número editable, unidad y límites. Centralizar en código la base y los rangos.

1. Distribución general. Anchos del HUD y carretera, banquinas y posición vertical del jugador.
2. Vehículos. Escalas independientes de jugador y tráfico, dimensiones virtuales resultantes, velocidad lateral y suavizado.
3. Carretera. Uno a tres carriles, grosor central y lateral, longitud y separación de los segmentos.
4. Entorno. Densidad, escala, variación de tamaño y opacidad de sombras.
5. Movimiento y tráfico. Velocidad del escenario, cantidad de vehículos y límites de velocidad relativa.

Distinguir base inmutable, valores activos, copia guardada y presets con nombre. Guardar y recuperar mediante localStorage, crear, seleccionar y eliminar presets, restaurar la base, copiar JSON, exportar e importar. Validar el documento completo antes de reemplazar los valores activos. Incluir versión de esquema y prototipo, resolución virtual, parámetros con unidades y nombre de preset si corresponde. Ninguna operación DEV modifica los archivos fuente.

### Entrega y control

Separar inicio, configuración, estado, entorno, jugador, tráfico, renderizado, recursos, DEV y persistencia en JavaScript puro. Verificar carga, consola, movimiento, pausa, parámetros, persistencia, transferencia JSON y proporciones en los tamaños previstos. Documentar resultados y límites en LOG.md. Un único ZIP de revisión sin assets según AGENTS.md. Sin publicación ni operaciones de escritura en Git en esta iteración.
