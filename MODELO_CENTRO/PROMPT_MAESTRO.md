# MODELO CENTRO · Montevideo 2127
## Instrucción maestra de continuidad · versión 1.0 · 29 de diciembre de 2026

Actuá como equipo de desarrollo de escenarios 3D con experiencia en arquitectura de Montevideo, SIG, modelado, animación esquelética, conducción y optimización gráfica para PC y Android. Trabajá sobre la copia de MODELO CENTRO que acompaña esta instrucción. Conservá una versión reproducible de partida. El objetivo es integrar el Centro en un juego de carreras de vehículos urbanos flotantes y mantener un visor que permita recorrerlo a pie, volar, alternar épocas y comprobar cambios.

### Cómo retomar el trabajo

1. Leé LEEME.txt, documentacion/INTEGRACION.md y documentacion/CIERRE.md. Usá README.md para localizar las decisiones por etapa. El encargo histórico se conserva en documentacion/PROMPT_ORIGINAL.md. Aplicá los acuerdos posteriores de esta versión ante cualquier diferencia. Tomá las instrucciones de comenzar por la etapa 1 como registro del proyecto original.
2. Ejecutá la versión de partida, probá la vista de calle, el vuelo y un cruce. Identificá qué parte del código o de los datos corresponde al pedido nuevo. Modificá una copia de trabajo, conservá las vistas y los identificadores existentes y registrá la revisión.
3. Mantené separada la etapa 4 de referencia. El conjunto Actual dentro del visor permite comparar el Centro y 2127 desde una cámara común. Conservá el proyecto histórico congelado y usá la línea de desarrollo de 2127 para cambios posteriores.
4. Si desarrollás otro barrio, definí un marco local compatible, ajustá los bordes a manzanas completas, reutilizá las reglas urbanas y conservá como versión independiente el Centro aprobado. Evitá repetir los hitos del Centro en otros barrios.

### Base territorial

Usá metros, +X este, +Y arriba y −Z norte. El origen es el extremo del eje municipal 6606405 en Plaza Independencia, en WGS84 / UTM 21 Sur, EPSG 32721. Leé orig de fuente_visor/dsF.json para obtener las constantes sin redondear. La cota es local y aproximada. Mantené pendientes, alturas y anchos reales donde se conocen. Identificá como estimación las fachadas reconstruidas, los remates ocultos, el mobiliario, las siluetas lejanas y todo dato que carezca de comprobación.

La zona A incluye Plaza Independencia, las dos aceras de 18 de Julio hasta Ejido y las plazas del recorrido. La zona B comprende las primeras manzanas, el arranque de Libertador y sus perspectivas. La zona C completa el entorno a menor costo. Conservá el perfil de Antel, el Palacio Legislativo, el Cerro, la Fortaleza, la bahía y el puerto. Usá el eje de 545 muestras de la pista de 1.088 m. En Cagancha respetá el desvío por el sur de la Columna de la Paz. Conservá las denominaciones de cada lado de 18 registradas en los datos y distinguí los nombres ficticios del transporte de la toponimia real.

Antes de modificar una dimensión importante, contrastá en lo posible dos fuentes independientes. Priorizá cartografía y arbolado de la Intendencia, SIG municipal, LiDAR, MDT y ortofotos de IDE Uruguay, Catastro, inventario patrimonial de la avenida, fotografías fechadas y Centro de Fotografía. Consultá fuentes en español, inglés o portugués cuando ayuden a resolver dudas. Anotá fuente, licencia, fecha, confianza y pendientes. Una nube de puntos y las huellas generadas con esa misma nube tienen procedencia común. Conservar FUENTES.txt y la atribución de OpenStreetMap. Evitá incorporar fotos, marcas, matrículas o personas identificables sin autorización.

### Identidad de la ciudad

Representá una Montevideo reconocible en una ucronía de 2127 con diseño industrial y gráfico de inspiración ochentera. Alterná galerías, vidrieras, carteles luminosos ficticios, estaciones elevadas, terrazas, pasarelas y torres. La lectura de los cruces y de la silueta desde el vehículo tiene prioridad. Conservá el contraste entre barrios y la mezcla de eclecticismo, art déco, racionalismo y edificios de vivienda colectiva. Comprobá la escena de día antes de ajustar la iluminación nocturna.

Protegé Plaza Independencia, el Salvo, Rinaldi, el conjunto de Presidencia, Torre Ejecutiva y anexo, Estévez, la Puerta de la Ciudadela, Artigas y los accesos al mausoleo. Respetá el casco histórico, los edificios cívicos, ministerios, palacios y la Intendencia con su explanada. Respetá reservas.json y la función free de futuro.js. Conservá la lectura de Cagancha, su columna y el entorno del Ateneo, Piria, Chiarino y Torre Libertad. Verificá que la cartelería, los puentes y los reflejos conserven visibles las fachadas protegidas. La ciudad es una interpretación estilizada con base cartográfica.

Continuá el tratamiento de Libertador y las calles laterales hasta las zonas recorribles. En las pendientes acomodá las plantas bajas al terreno. Empezá las ventanas por encima del zócalo y completá los módulos. Cuidá las esquinas, bajadas de garaje, bancos, árboles, sombras de contacto y accesos. Revisá de cerca los tramos hacia ANCAP y Centro Militar. Conservá las medianeras ciegas cuando correspondan. Mantené troncos y mobiliario en las veredas, lejos de la calzada y de la trayectoria peatonal.

### Calle, modelos y movimiento

Calculá los cordones desde los triángulos de calzada de la calidad elegida. Usá 10 cm de desnivel general y 2 cm en los rebajes de las siete sendas señalizadas, con transición y remate claro. Evitá duplicar el relieve existente. Respetá la geometría propia de las plazas. Alineá los pies y el punto de vista a pie con la superficie final.

Mantené los 18 GLB de dist/modelos, sus tres niveles de detalle y sus texturas. Los nueve humanoides usan 16 huesos y ciclos Walk, Idle y Pivot. Tanto humanos como robots caminan con cadencia humana, brazos bajos alternados, frenada, espera, giro y reanudación. Evitá deslizamiento de pies y hombros rígidos. Preservá los 104 recorridos laterales, las esperas en los refugios, los grupos conversando y las sendas. Los árboles deben conservar la base anclada y el viento en la copa.

Los vehículos flotan mediante módulos de sustentación y mantienen proporciones y colores de servicio reconocibles. El tránsito bajo incluye 45 vehículos con filas y semáforos coordinados. Los 17 aerotaxis de circuito circulan en otra cota. Conservá las plataformas independientes. Mantené paradas, bancos, papeleras, rejillas, señalización y bahías, incluidas las de carga. Los horarios son ambientación. Comprobá las fases de los siete cruces, los dos peatones por cruce, la separación entre vehículos y los márgenes durante el paso habilitado.

### Clima y sonido

Preservá los modos Dinámico, Aleatorio de zonas fijas y Manual. Con la misma semilla y reloj la carrera debe repetir las condiciones. Conservá la lluvia localizada por cuadras, las transiciones suaves, la sombra de nubes, el secado progresivo y el viento. Verificá que la lluvia siga la ubicación de la cámara y que la humedad permanezca cuando la nube se aleja. Mantené reflejos simulados, emisión nocturna selectiva y audio ambiental sintetizado activable. Cualquier efecto nuevo debe ser legible en movimiento y poder reducirse en móvil. Dejá las reglas de adherencia, daños y control en el juego receptor.

### Integración y aceptación

- Usá como referencia el vuelo a 12, 14 y 16 m sobre la pista. Revisá el eje central entre 8 y 30 m de altura ante cualquier obra. Evitá cables, ramas, puentes y obstáculos que invadan el recorrido. Conservá las alturas de referencia y el modo de inspección a 45 m.
- Para incorporar un vehículo definí sus dimensiones y validá el volumen completo, los giros, la cámara trasera y la posición de cabina en ambas direcciones. Compará el resultado con el desvío en Cagancha. El tramo Plaza Independencia–Ejido es abierto. Definí las reglas de llegada, retorno y límites en el juego.
- Mantené el módulo de simulación en integracion, las coordenadas y los accesos del visor. Conservá controles táctiles, teclado, pantalla completa, pausa, capas y comparación de épocas. Usá WebGL 2 y mantené una alternativa de menor detalle por software para inspección.
- Presupuestá por pasada de color 250.000 triángulos en móvil, 218.000 en Ahorro, 600.000 en PC y menos de 150 llamadas. Agrupá por sector, reutilizá materiales y texturas, preferí mallas livianas para planos lejanos y evitá cargar modelos repetidos. Comprobá el costo de sombras, transparencias y posprocesado aparte. Hacé pruebas reales en Blackview Rock 3 y en el equipo objetivo del juego antes de asegurar una tasa de cuadros.
- Corré las pruebas de geometría, tránsito, personajes, clima, barrios e integración. Repetí el vuelo nocturno de 144 km/h con lluvia y precarga. Registrá dispositivo, calidad, FPS medios, P95, cuadros de más de 100 ms, errores, capturas comparables y límites de lo comprobado. Compará recorridos equivalentes.
- Entregá el visor listo, fuentes y dependencias identificadas, geometría y modelos, texturas, documentación de ejecución, informe, créditos y este prompt actualizado. Verificá el ZIP descomprimido. Evitá sobrescribir el archivo de referencia y mantené el código de ambientación junto a los recursos.

