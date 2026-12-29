# Montevideo 2127 · Modelo Centro · 1.0

Esta línea de desarrollo parte de la etapa 4 publicada el 28 de diciembre de 2026. La etapa 4 permanece en su propio proyecto. Para continuar el desarrollo, usá el repositorio de la etapa 5 y conservá su identidad en `.openai/hosting.json`.

El visor abre de día en el cruce de Río Branco (#cruce). En las vistas fijas el selector Actual / 2127 conserva la cámara. En el viaje conserva la posición sobre la ruta y desactiva el vehículo al volver al presente. Los accesos directos #galerias, #fabini, #sol, #pasarela, #torres, #radio, #ejido y #andes abren de noche. #casco, #cagancha, #santos y #municipal abren de día.

En la etapa 5, `fuente_visor/futuro.js` arma la escena con la geometría de referencia. `arte.js` genera las texturas y los afiches. `infra.js` agrega las estaciones, torres y proyecciones. El pavimento húmedo y los reflejos son simulados. Se puede pausar la animación. Los vuelos de referencia, las mediciones y las ortofotos provienen de la etapa 4.

`reservas.json` enumera las áreas que excluyen la arquitectura y cartelería del futuro. Los límites son una interpretación artística de las manzanas y edificios identificados en el modelo. Cada fila guarda los límites inferior y superior sobre el eje de 18 de Julio, los límites transversales en metros y el nombre. La conversión se define en `futuro.js`. Las colisiones son aproximadas.

## Etapas 6 a 9

- **6. Rendimiento.** En `presupuesto.js` se reserva espacio para terreno, cielo, estructuras y todo el lote móvil antes de seleccionar los edificios por distancia y prioridad. Metas por pasada de color de 250.000 triángulos en móvil o modo compatible, 600.000 en PC y menos de 150 llamadas. Ahorro baja el límite a 218.000 y reduce la resolución. Detalle aumenta la resolución WebGL. La versión de CPU conserva el color y la profundidad de la ciudad quieta para volver a dibujar solo lo que se mueve. Las pasarelas se elevaron para liberar la franja de 8 a 30 m.
- **7. Vida urbana.** `ciudad.js` agrupa 45 vehículos de superficie, 17 aerotaxis en circuito, cinco en plataformas y caminantes en un único lote de hasta 16.600 triángulos. Se dibujan los que están a la vista y se simplifican a distancia. Son diseños estilizados con movimientos ambientales. Las rutas de los vehículos se calculan sobre el eje de la avenida. Las veredas y las trayectorias son aproximadas. Los actores no interactúan físicamente con el visitante. Vistas #vereda, #parada y #aereo.
- **8. Ambiente.** #lluvia abre de noche con precipitación en profundidad y bruma. `ambiente.js` sintetiza viento, tránsito, lluvia y propulsión mediante Web Audio, solo tras activar Sonido. Animación congela el ambiente sin detener el vuelo. Vehículos y Peatones se conmutan en Capas.
- **9. Viaje.** #taxi y #cabina preparan el viaje en pausa en el metro 158. Recorrer sigue el eje hasta Ejido o Plaza Independencia. La cámara exterior se inclina con el taxi en las curvas. El tablero muestra velocidad de simulación, altura, siguiente cruce y distancia restante. El tiempo real de viaje depende del rendimiento. Para recorrer desde el inicio, llevá el deslizador a cero. En Explorar siguen disponibles los controles libres a pie y en altura.

## Etapa 10 · Modelos de Meshy

Los 12 modelos y sus mapas provienen de los archivos del proyecto. Cada GLB contiene tres escenas de glTF que comparten texturas. La escena predeterminada es la de mayor detalle. La orientación local de avance es +X con +Y vertical y las dimensiones se expresan en metros. El visor solicita hasta dos archivos a la vez y reutiliza las mallas. Para descargar un modelo desplegá «Modelos 3D» debajo de las vistas.

- **#omnibus y #sombrero** muestran la parada y dos pasajeros. Los otros ómnibus circulan por la avenida con los deportivos, los camiones y los taxis. Las trayectorias son aproximadas.
- **#guardia** muestra la plataforma de Fabini con N7, CY-7X y Centinela. En la etapa 10, los cinco personajes importados mantenían la pose de origen. La etapa 11 les agrega animación.
- **#arboleda** permite ver pinos y abedules en los canteros de Fabini. Su distribución y la de la parada son decisiones artísticas.
- **#taxi** usa el aerotaxi importado para el viaje exterior. El tránsito lejano o pendiente de carga usa las versiones sencillas de la etapa 9.

La reducción parte de los FBX triangulados en Blender. En las dos especies de árboles y los dos camiones se aplicó una segunda reducción por error cuadrático. En los árboles se conservaron además las ramas largas. Los atlas principales usan JPEG de 1024 o 1536 píxeles. Los mapas auxiliares, cuando existen, se redujeron a 512. El modo compatible usa los colores y una iluminación simplificada. La reserva de geometría para el conjunto incluye sombras de contacto y limita el total a 24.000 triángulos en Ahorro, 34.000 en CPU, 46.000 en móvil con WebGL y 105.000 en PC con WebGL. Se descuenta antes de elegir las fachadas.

| GLB | Original | Cerca | Media | Lejos | Bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| n7.glb | 268125 | 9999 | 2599 | 719 | 1205940 |
| cy7x.glb | 533921 | 9999 | 2599 | 1099 | 1735048 |
| omnibus.glb | 1403384 | 16000 | 3900 | 1050 | 1818044 |
| sombrero.glb | 1001636 | 15998 | 3900 | 1050 | 2058920 |
| viajera.glb | 1920042 | 10000 | 2600 | 1480 | 1322824 |
| pino.glb | 1771653 | 14388 | 4980 | 1729 | 2278464 |
| carguero.glb | 1524411 | 13631 | 3292 | 988 | 1757692 |
| aerotaxi.glb | 1395456 | 16000 | 3900 | 1050 | 1633640 |
| deportivo.glb | 1986168 | 10000 | 2600 | 720 | 1016484 |
| abedul.glb | 1890859 | 14514 | 5154 | 1777 | 2554732 |
| centinela.glb | 28974 | 10000 | 2599 | 719 | 1425200 |
| cohete.glb | 1350760 | 13450 | 3258 | 964 | 1717368 |

Para probar las cargas, las capas y los límites en ambos formatos de pantalla, ejecutá desde la raíz con las dependencias instaladas en fuente_visor. La prueba usa las geometrías reales y sustituye el decodificador de imágenes del navegador. No mide los fotogramas por segundo.

```sh
fuente_visor/node_modules/.bin/esbuild fuente_visor/check-modelos.mjs --bundle --platform=node --format=esm --outfile=check-modelos.mjs
node check-modelos.mjs
```

## Etapa 11 · Caminantes y arbolado

- En #patrulla, CY-7X y Centinela recorren la vereda. En #caminata, Sombrero y Viajera se mueven junto al ómnibus. En #guardia, N7 comparte la plataforma de Fabini con los dos robots. Las rutas son ambientales y admiten cruces. No existe navegación autónoma ni detección de choques entre personajes.
- Los cinco modelos incluyen 16 huesos y tres animaciones. Walk desplaza las extremidades en función de la distancia y de la zancada en metros guardada en asset.extras.stride. Idle añade un cambio de apoyo, respiración y movimiento de cabeza. Pivot aporta los pasos de giro. movimiento.js calcula el desplazamiento, la desaceleración, la espera y la rotación de 180 grados. Se comparte la mecánica de marcha entre humanos y robots. Los movimientos se pausan con Animación. En la distancia se conservan siluetas simples según el presupuesto de dibujo.
- #viento activa la lluvia sobre 18 de Julio. Hay 30 árboles en arboles.json y ocho en Fabini. El viento flexiona la copa en el visor y aumenta con la lluvia. Los GLB de los árboles conservan su geometría en reposo.
- Para regenerar los cinco modelos con Python, NumPy y SciPy, ejecutar desde la raíz `python fuente_visor/rig.py dist/modelos modelos_prueba`. Los puntos de articulación se ajustaron a las proporciones de cada malla. check-modelos.mjs verifica el movimiento opuesto de manos y pies, la pausa y la vuelta, la fijación del tronco de los árboles, las cargas y los límites de dibujo.

## Etapa 12 · Microclimas del Centro

La vista #clima muestra el corredor con dos chaparrones. #chaparron coloca la cámara dentro del primero. El panel Clima está disponible en 2127 de día y de noche. Su franja permite saltar a cualquier tramo entre Plaza Independencia y Ejido. El control Recorrer del panel reinicia el clima y el viaje. La barra inferior permite pausar el viaje sin interrumpir la evolución del clima. Animación congela el tiempo del entorno.

- Dinámico usa una semilla numérica y un reloj independiente de la cámara. Las nubes se desplazan y la intensidad varía. Aleatorio sortea una distribución que se mantiene fija. En ambos modos, Sortear cambia la semilla y Aplicar reinicia la simulación con el número ingresado. Manual aplica cielo despejado o lluvia continua a toda la avenida.
- Guardar conserva una configuración en el almacenamiento local del navegador. Recuperar restablece el modo, la semilla, la lluvia manual, la bruma y el día o la noche desde el instante inicial. La humedad previa y el instante exacto de una partida no forman parte del guardado.
- Para reproducir el ejemplo, elegir Dinámico, semilla 2115, cámara Vuelo, 72 km/h y Animación activada. Al usar Recorrer en el panel, la simulación estima lluvia aproximadamente en los metros 156 a 362 y 622 a 810. Con otra velocidad o si se detiene el viaje cambian los puntos de encuentro.
- En clima.js, crear el campo con `const campo=climate(d.length,d.traj)`, iniciar con `campo.reset({mode:'dynamic',seed:2115})` y avanzar con `campo.advance(segundosDesdeInicio)` en orden creciente. Para una nueva carrera, reiniciar el campo. Las coordenadas XZ del mundo se miden en metros. `campo.sample(x,z)` devuelve lluvia y `campo.humidityAt(x,z)` devuelve humedad, ambas de 0 a 1. El campo se actualiza cuatro veces por segundo y cubre el corredor a una resolución de tres metros. La humedad acumulada se disipa en hasta 180 segundos de simulación. La física de conducción queda a cargo del juego.
- atmosfera.js genera capas de nubes y cortinas de lluvia con volumen aparente. La iluminación y el brillo del pavimento son aproximados. Las gotas de proximidad rodean la cámara sin detectar techos. El viento de cada árbol se calcula en su ubicación. El audio responde al clima local cuando se activa Sonido.
- Para ejecutar las pruebas de semilla, movimiento, repetición, secado y materiales, usar los comandos de check-modelos sustituyendo check-modelos por check-clima.

## Etapa 13 · Libertador y calles laterales

Las vistas diurnas `#libertador`, `#libertador-norte` y `#libertador-regreso` permiten probar la caminata desde Fabini y desde el borde norte. La selección de detalle usa la distancia de la cámara a cada grupo de edificios. En los grupos periféricos hay una variante más liviana para planos alejados.

La geometría del visor en `streamF.gz` incorpora plantas bajas adaptadas a la pendiente, paños de ventanas completos y detalles de fachada generados. Las fachadas genéricas son interpretaciones. Los GLB originales se conservan como referencia. Las posiciones y las colisiones de los árboles se guardan en la malla, `dsF.json` y `arboles.json`. Las torres de fondo se ubican dentro de las manzanas. Cada fila de `torres.json` guarda índice visual, coordenadas locales, ancho, altura y cota de inicio de los vidrios.

Desde la raíz, ejecutá `node fuente_visor/check-veredas.mjs` para comparar la posición de los troncos con los triángulos de aceras y plazas y comprobar la altura de las aberturas en los dos niveles de detalle. La prueba general de geometría también verifica tres líneas de paso por Libertador frente a los volúmenes de 2127.

## Etapa 14 · Piloto de Libertador

En la versión 2127, los accesos `#comercios`, `#balcones` y `#libertador-noche` permiten revisar las fachadas a pie. El modo Actual mantiene el entorno de referencia. El piloto comprende 13 frentes de 8 edificios. Hay 36 módulos comerciales, incluidos garajes y locales cerrados, y 13 entradas residenciales o de oficinas. Las marcas y los interiores son ficticios. Las vidrieras simulan profundidad y los edificios siguen cerrados.

`fuente_visor/libertador.js` contiene la selección de frentes en `blocks`. Cada fila incluye el índice del edificio en `d.walls`, la arista, el grupo de proximidad, el estilo y los índices de los locales. Un valor de −1 corresponde a un acceso. Si cambia el orden de los polígonos hay que revisar esas referencias antes de publicar. La geometría y las colisiones parten de los mismos segmentos. La iluminación nocturna de las veredas utiliza una textura de 1280 por 640 muestras compartida con las calles de la etapa 14.1.

`fuente_visor/vidrieras.js` crea la textura compartida de 2048 por 2048 para los negocios, los anuncios, las puertas y las ventanas. Las dos variantes de iluminación se generan según la hora. Las piezas de cercanía se ocultan a 81 metros del grupo, o a 49 metros con la calidad económica.

La prueba `check-libertador.mjs` verifica alturas, posiciones, validación de índices, colisiones y selección por distancia. Con las dependencias instaladas se ejecuta desde la raíz del proyecto.

```sh
fuente_visor/node_modules/.bin/esbuild fuente_visor/check-libertador.mjs --bundle --platform=node --format=esm --outfile=check-libertador.mjs
node check-libertador.mjs
```

## Etapa 14.1 · Calles del Centro

En 2127 se suman 1.000 frentes en 836 edificios de 24 calles y avenidas. Los 12,55 km son la suma de las longitudes de fachada, incluidas las dos aceras. Las plantas bajas incluyen 763 módulos comerciales y garajes, 919 entradas y 586 módulos residenciales con antepecho. Hay 423 azoteas con tanques, antenas o equipos de climatización. Son interpretaciones del Centro futuro. Se conservan las reservas patrimoniales y el piloto de Libertador.

Las vistas de día son `#san-jose`, `#colonia`, `#soriano`, `#convencion` y `#ejido-sur`. La vista `#mercedes-noche` enciende las luces. Cada enlace se puede abrir directamente en el visor.

Cada fila de `fuente_visor/tramos.json` guarda edificio, arista, capa, estilo, módulos de izquierda a derecha según la orientación del segmento, equipamiento de azotea, margen para toldos y calle. El módulo −2 es una ventana residencial y el −1 es un acceso. El equipamiento indica la fracción del frente donde se instala y su tipo. Si cambia la geometría de referencia hay que revalidar aristas, veredas y azoteas. Los tramos corresponden a muros genéricos con frente a calles secundarias, fuera de zonas protegidas.

`barrios.js` agrupa los tramos en celdas de 36 metros. Al recorrer el mapa, el visor arma las mallas cercanas, reutiliza la textura de Libertador y libera las celdas inactivas más antiguas. La capa adicional admite hasta 18.500 triángulos en Ahorro, 31.000 en móvil o renderizado por software y 61.000 en escritorio. La detección de colisiones es independiente de la carga de las mallas.

Para verificar los tramos, la separación de los árboles y los límites de detalle desde la raíz, ejecutá los siguientes comandos.

```sh
fuente_visor/node_modules/.bin/esbuild fuente_visor/check-barrios.mjs --bundle --platform=node --format=esm --outfile=check-barrios.mjs
node check-barrios.mjs
node fuente_visor/check-veredas.mjs
```

## Etapa 14.1 · Ampliación del reparto

Cuatro personajes y dos vehículos de Meshy se suman a los doce modelos anteriores. Las seis vistas permiten ubicarlos sin depender del paso del tránsito por la avenida. Los modelos se cargan a demanda. Los mapas de color se redujeron a 1280 o 1536 píxeles por lado. Cuando existe información adicional, el GLB conserva mapas de normales y materiales a 512 píxeles.

| Modelo | Acceso | Original | Cerca | Media | Lejos | Bytes del GLB |
|---|---|---:|---:|---:|---:|---:|
| neon.glb | #neon-patch | 1879482 | 12700 | 3100 | 790 | 2038000 |
| shadow.glb | #neon-shadow | 1244952 | 12700 | 3100 | 1078 | 1696492 |
| ironclad.glb | #ironclad | 2231438 | 15800 | 3800 | 978 | 2400256 |
| inventor.glb | #inventor | 2882470 | 14400 | 3522 | 1044 | 2289392 |
| colossus.glb | #colossus | 2045770 | 15800 | 3800 | 978 | 1864004 |
| desert.glb | #desert-tread | 2769602 | 15800 | 3800 | 978 | 1801932 |

Los personajes comparten el sistema de 16 huesos y los ciclos Walk, Idle y Pivot. Cada uno tiene ajustes de articulaciones, pesos y postura en `fuente_visor/rig.py`. El Inventor baja los brazos desde su pose en T y el abrigo sigue parcialmente los muslos. Neon Patch mantiene el bolso junto a la cadera. La ropa se mueve con el esqueleto y carece de simulación física independiente.

En `fuente_visor/paseos.json` cada tramo identifica el edificio, la arista, el personaje, la mitad de la longitud de marcha, el posible vehículo estacionado, su distancia al frente y la calle. Son 104 tramos en 22 calles secundarias y 11 vehículos junto al cordón. El centro de la trayectoria del peatón queda a 1,56 metros del frente. Los dos vehículos también circulan en los carriles bajos de 18 de Julio. Se conserva la estética de suspensión flotante del resto del tránsito. Las cámaras de `paseos.js` se calculan desde estos mismos datos.

`check-modelos.mjs` ensaya carga, animación, capas y presupuestos con los 18 modelos. `check-veredas.mjs` verifica 25 puntos por recorrido sobre la superficie peatonal y comprueba que los vehículos estacionados queden fuera de las veredas.

## Etapa 15 · Vida en la calle

El modo 2127 agrega siete cruces de 18 de Julio, con fases coordinadas entre los semáforos, los 45 vehículos del nivel inferior y dos peatones por cruce. Los vehículos del nivel aéreo mantienen su ruta. El ciclo de 40 segundos, las paradas, los servicios indicados y las bahías son parte de la ambientación ficticia. Los horarios de los refugios son ilustrativos. No hay simulación de pasajeros subiendo al ómnibus. La vista Actual conserva las aceras y marcas de la fuente original.

En `cordones.js` la altura se calcula sobre los triángulos de la calzada con el muestreo del dispositivo. En las aceras modeladas se usan 10 cm de desnivel, con un remate claro de 5 mm y rebajes a 2 cm en las sendas nuevas. Las plazas usan su propio modelo. La cámara a pie responde a la superficie y la física de carrera se define al integrar el mapa. `esquinas.js` agrupa las señales y el mobiliario, con cinco refugios, once lugares de encuentro y once bahías de las que cinco son de carga. `transito.js` define las fases, las colas y el movimiento de los peatones de las sendas.

Accesos de prueba disponibles en el visor y por URL con #cruce, #cordon, #terminal, #carga, #semaforos y #encuentro. Los chaparrones siguen en #clima.

Desde la raíz, con las dependencias instaladas, ejecutar las pruebas de circulación y de la geometría de las aceras en ambas resoluciones.

```sh
for prueba in check-transito check-cordones; do
  fuente_visor/node_modules/.bin/esbuild fuente_visor/$prueba.mjs --bundle --platform=node --format=esm --outfile=/tmp/$prueba.mjs
  node /tmp/$prueba.mjs
done
```

## Cierre técnico · 29 de diciembre de 2026

La prueba de carga #prueba se ejecuta con el botón Probar a 144 km/h. Precarga los 18 GLB, activa el entorno y el tránsito, fija la altura a 14 m y viaja desde la plaza hasta Ejido bajo lluvia constante nocturna. Usa la calidad elegida y conserva los ajustes de la prueba al finalizar. El P95 se calcula sobre intervalos entre cuadros del navegador. En modo compatible se reduce la resolución en viaje salvo en Detalle. La velocidad del reloj de simulación tiene un tope de 0,55 s por cuadro. Con menos de dos cuadros por segundo el viaje puede extenderse.

El evento centro-listo anuncia la interfaz web window.ModeloCentro. Para la simulación sin navegador se incluye integracion/centro.mjs y su archivo centro.json. Para verificarla desde la raíz se puede ejecutar node integracion/verificar.mjs.

## Edición

El código de la cámara, la navegación y el renderizado está en `fuente_visor/appF.js`. El diseño y los controles están en `fuente_visor/viewerF.html`. Para recompilar, seguí `fuente_visor/LEEME.txt`. Solo se sirve `dist/`.

El visor utiliza la geometría compactada de `streamF.gz`. Para editar los modelos originales, conservá como referencia la carpeta `base_urbana/` con el maestro de Blender y los GLB. Los cambios en esos modelos requieren regenerar la geometría compactada.

## Verificación

Tras instalar las dependencias, desde la raíz del proyecto se puede ejecutar la prueba geométrica. Comprueba la separación entre los agregados y las áreas reservadas en dos instantes, el cambio de cartelería y los volúmenes de colisión de la capa nueva en el vuelo de referencia. También recorre los laterales del corredor a cuatro distancias y comprueba el lote móvil en ambos sentidos con lluvia. Excluye el terreno, la iluminación y la geometría de referencia. El control de ruta usa volúmenes aproximados, sin garantizar la ausencia de cruces con todos los detalles. La evaluación en el teléfono y la GPU reales queda pendiente.

```sh
fuente_visor/node_modules/.bin/esbuild fuente_visor/check.mjs --bundle --platform=node --outfile=check.cjs
node check.cjs
```
