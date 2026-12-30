# Ciudad Vieja · Etapa 2

[Abrir la maqueta](https://montevideo-2127-ciudad-vieja.facs-zero.chatgpt.site) · [Unión con Centro](https://montevideo-2127-ciudad-vieja.facs-zero.chatgpt.site/#union) · [Matriz](https://montevideo-2127-ciudad-vieja.facs-zero.chatgpt.site/#matriz)

Versión privada de revisión. Para recorrer la copia de este repositorio, servir la carpeta `visor` con cualquier servidor HTTP estático, por ejemplo `python -m http.server 8080 --directory visor` desde esta carpeta. No requiere compilación. Conservar los archivos .gz. El visor admite respuestas comprimidas y descomprimidas.

El botón Ciudad Vieja abre 13 destinos. Arrastrar para mirar. WASD o control táctil para moverse, E/Q para cambiar altura, Mayús para acelerar. El botón ▶ recorre 1.253,4 m sobre Sarandí. En Mapa se puede consultar un tramo, trasladarse, cambiar el zoom y superponer huellas sobre la ortofoto IDE. La línea naranja es el borde integrado. Los puntos indican las seis conexiones de control.

## Prueba preliminar de integración

La vista de control combina el terreno de Ciudad Vieja con una copia de trabajo recortada y retriangulada del relieve del Centro y los volúmenes de ambos lados. Se mantiene el origen UTM 21 S de Centro. El terreno toma la altura del GLB original en el encuentro, con una transición de 25 m al oeste y aceras de 10 cm. Se conserva el entorno próximo del Centro y una selección de fondo por distancia. Se excluyen por identificador [110 sustituciones](../reemplaza_centro.json). El modelo congelado queda intacto.

Se leyeron ambos GLB de terreno ya exportados y se buscaron las aristas de su superficie en planta. Los 306 tramos entre los 307 vértices están presentes a ambos lados. Máxima diferencia vertical de 0 cm en 1.255,081 m de borde común. Los triángulos comparten cada segmento lineal completo. [Mediciones](borde.csv) · [Resumen](control_borde.json) · [Conexiones de los dos GeoJSON](enlaces.json)

| Eje | Cruce o continuación en Centro | Y Ciudad Vieja (m) | Y Centro integrado (m) |
|---|---|---:|---:|
| Piedras | Ciudadela y Cerro Largo | −18,4853 | −18,4853 |
| Cerrito | Ciudadela y Paysandú | −16,8833 | −16,8833 |
| 25 de Mayo | Ciudadela y Av. Uruguay | −12,4803 | −12,4803 |
| Rincón | Ciudadela y Mercedes | −7,1609 | −7,1609 |
| Sarandí | Juncal, acceso a la Puerta | −0,2804 | −0,2804 |
| Buenos Aires | Juncal, Plaza Independencia y Santiago de Liniers | −0,9931 | −0,9931 |

Los seis extremos de Ciudad Vieja coinciden a menos de 1 mm con extremos de otros tramos del GeoJSON de Centro. Es una medida de consistencia digital entre fuentes que comparten cartografía. No mide el error frente al terreno real. En Sarandí hay que comprobar también el paso por la Puerta. **Pendiente de aceptación en 2.1** con las versiones completas del motor, el suelo de colisión de ambos lados, el cruce a nivel de calle en ambos sentidos y la revisión visual de los solapamientos. El resultado sobre el borde integrado no se puede extrapolar a dos mallas originales superpuestas.

## Cobertura y límites

- [1.742 registros de edificios](../base_urbana/ciudad_vieja.json) con 1.743 prismas. Para volúmenes y cubiertas se emplearon siluetas IM, LiDAR IM 2024 y MDT IDE. Hay seis estimaciones de una planta. Las torres y cúpulas se aproximan por niveles. Las referencias incluyen 319 árboles derivados de máximos de vegetación, mobiliario esquemático y grúas aproximadas.
- [352 tramos](../base_urbana/ejes.geojson) con [1.760 cortes](../base_urbana/secciones.csv) y [anchos](../base_urbana/anchos.csv). Para la calzada hay 275 registros del inventario, 30 estimaciones entre aceras, 3 aproximaciones entre manzanas, 20 peatonales y 24 sin dato suficiente. En 100 tramos falta una medida entre dos fachadas.
- En 180 tramos se detectó estrechez para 17 m. Otros 37 requieren comprobar el espacio vertical y los obstáculos. Faltan secciones fiables en 135. Ningún tramo está homologado para el corredor continuo de 17 × 8 m.
- Las [alturas de referencia](../fuentes/hitos.csv) comparan IM e IDE. La ortofoto es de 2017–18. Faltan la medición independiente de desplazamientos en planta, las comparaciones con fotos a nivel de calle y la revisión del puerto. Las fachadas de detalle, el tránsito y el clima se reservan para las etapas posteriores.

## Geometría y lectura

| Archivo GLB en visor | Triángulos | Mallas | Bytes gzip |
|---|---:|---:|---:|
| ciudad_vieja_terreno_calles | 75.397 | 10 | 683.361 |
| ciudad_vieja_gris | 56.254 | 103 | 431.507 |
| referencias | 17.898 | 3 | 150.142 |
| centro_relieve_integrado | 34.488 | 8 | 334.991 |
| centro_gris, PC | 185.817 | 23 | 2.073.285 |
| centro_movil, teléfono | 65.282 | 10 | 752.974 |

Las variantes del Centro son alternativas. Con la esfera del cielo son 370.294 triángulos en PC o 249.759 en móvil y 148 o 135 llamadas posibles en la pasada principal antes de descartar lo que queda fuera de cámara. El mapa de sombras WebGL se calcula aparte al iniciar. El navegador de prueba utilizó la alternativa por CPU. En la vista Matriz registró 113.523 triángulos y 80 grupos. Quedan pendientes mediciones WebGL 2 en el Blackview.

Ejecutar `node verificar.mjs` desde esta carpeta con Node 22. El lector común verificó 103 mallas, 66.208 vértices y 168.762 índices, con los 628 puntos del recorrido dentro del perímetro. La [grilla](../fuente_visor/dsF.json) tiene 711 × 412 alturas en centímetros cada 4 m. El [stream](../fuente_visor/streamF.gz) contiene los volúmenes grises de Ciudad Vieja en LOD0, zonas 0 A, 1 B y 2 C, atlas 0 y UV neutras. Los GLB adicionales se distribuyen comprimidos en visor. Se puede recuperar cada original con gzip. Son datos parciales de revisión, todavía sin la interfaz completa del paquete final.

Los [scripts de proceso](cv2/) documentan el cálculo. Para regenerar los datos se requiere el espacio de trabajo con el repositorio en cierre/extraido y los [insumos de la etapa 1](../fuentes/) en raw y cv1, incluidos el mosaico t.vrt, LAZ, capas SIG, osm.json y reporte.json. Los insumos brutos quedan fuera del repositorio. Usar Python con NumPy, SciPy, PyProj, Shapely 2.1, pyshp, rasterio, laspy con lazrs, triangle y mapbox-earcut. Con cv2/site/dist creado, el orden es lidar, red, terreno, ciudad, extras, bundle.sh, motor, control y enlaces. El visor usa Three.js r180 y esbuild. Para reconstruir solo el JavaScript, ejecutar `npx esbuild cv2/app.js --bundle --minify --format=esm --outfile=visor/app.js` con Three.js instalado.

Datos de la IM e IDE Uruguay, licencia de Datos Abiertos de Uruguay. Costa y referencias portuarias © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) bajo ODbL. [Licencia de Three.js](visor/THREE-LICENSE.txt).
