# Cierre técnico del entorno · MODELO CENTRO 1.0

29 de diciembre de 2026 · Montevideo, Uruguay  
Revisión web de referencia `1dd069642f6268e37a8bb54399194443f74a9d39`

## Resultado

El visor conserva las vistas de la etapa 15 y añade precarga, medición de rendimiento e interfaz de integración. Se corrigió el cálculo de altura al aterrizar y comprobar obstáculos a pie para que use la misma superficie que la cámara. En el modo por software se descartaron triángulos fuera del encuadre antes de rasterizarlos, se acotó el trabajo por fila de píxeles y se redujo la resolución durante el vuelo en Automática y Ahorro. Detalle conserva la resolución de referencia.

### Pruebas realizadas

| Prueba | Resultado observado |
|---|---|
| Corredor | 1.088 m de longitud nominal, 545 puntos. 52.248 consultas del eje frente a la capa futura entre 8 y 30 m y a 45 m |
| Aproximación del vehículo | 117.531 consultas sin impacto con cilindro vertical de radio 1,20 m y semialtura 0,85 m. Alturas de 12, 14 y 16 m. Nueve líneas desde −4 hasta +4 m de desplazamiento lateral. Paso de 25 cm |
| Vuelo con tránsito y clima | 4.080 desplazamientos a 144 km/h en ambos sentidos y tres modos meteorológicos. Comprobaciones del volumen estático entre muestras y repetición por semilla |
| Control de obstáculos | 2.219 prismas de referencia y 368 cajas futuras. El módulo detectó los casos de control de salida de límites, punto ocupado y barrido que atraviesa un obstáculo |
| Circulación | Simulación de 480 s a 25 Hz. Siete cruces, sin invasiones detectadas por el ensayo peatonal. Separación mínima longitudinal de 1,35 m entre vehículos y distancia mínima al centro de la senda de 3,15 m durante el paso |
| Veredas | Dos resoluciones de terreno. Los 28 puntos de espera y 32 posiciones de personas en paradas y encuentros pasaron la comprobación. Otros 104 recorridos laterales probados en 2.600 puntos |
| Modelos | 18 archivos GLB con tres escenas de detalle. Nueve personajes con esqueleto y animación, siete vehículos y dos árboles |
| Edición | Blender 4.3.2 abrió el maestro de referencia e importó la nueva exportación estática de 83 mallas y 531.512 caras triangulares |

Los registros de pruebas se conservan en PRUEBAS.txt. La cifra de caras del GLB suma toda la ciudad exportada. El visor selecciona sectores y niveles de detalle en cada cuadro.

### Rendimiento observado

Durante una ejecución completa del recorrido de referencia en el navegador remoto con renderizado por software se registraron 1 FPS medio, 193.180 triángulos máximos y 95 llamadas máximas. Una ejecución con las optimizaciones registró 1,6 FPS medios, 144.909 triángulos máximos, 84 llamadas máximas y P95 de 1.083,1 ms. Las cifras del modo compatible dependen de la carga del navegador remoto y de su programación de cuadros. El descarte previo también modifica el recuento de triángulos. Estos ensayos verifican la continuidad y los contadores. El modo por software sigue siendo insuficiente para conducir en tiempo real.

El botón de prueba recorre el mapa en cabina a 14 m, de noche, con tránsito y lluvia continua. Inicia la medición después de cargar los GLB. La duración nominal es 27,2 s de simulación. Si un cuadro demora más de 550 ms, se limita el avance. El tiempo de reloj puede ser mayor. Compará FPS y P95 en el equipo objetivo con la misma orientación, calidad, nivel de batería y temperatura. Prestá atención a pausas de más de 100 ms.

## Alcance y validación pendiente

- El usuario había informado buen funcionamiento en Blackview Rock 3 antes del cierre. Falta medir esta revisión con WebGL 2 en ese equipo y dentro del juego definitivo. No se ha establecido un mínimo garantizado de FPS.
- Los ensayos de pista cubren los volúmenes representados. Un coche largo, un giro pronunciado, un vehículo rival, un saliente, un cable o un árbol requieren comprobaciones adicionales en el motor receptor. El cilindro es una hipótesis técnica de prueba, no una dimensión impuesta al jugador.
- La ciudad conserva aproximaciones y datos de diferentes fechas. Los controles de planta y altura del visor explican sus márgenes. Las alturas puntuales de remates, fachadas ocultas o reformadas, detalles escultóricos y vistas fotográficas desde posiciones equivalentes siguen abiertos a una verificación de campo.
- La capa 2127 es ficticia. El pavimento húmedo, la luz reflejada y la lluvia son efectos visuales. La presencia de agua no aplica fuerzas sobre vehículos. Los servicios de transporte y los itinerarios peatonales son ambientales.

Se recomienda usar esta revisión como base para la integración y priorizar cambios que resuelvan problemas observados al correr. Antes de distribuir el juego, revisar atribuciones, permisos de los recursos y el comportamiento con las dimensiones y cámaras definitivas.

