# Ciudad Vieja · Etapa 1 · Fuentes y cobertura

**Corte del 29 de diciembre de 2026.** La cobertura permite empezar la base urbana y medir la unión. Hay que completar el extremo de la escollera, controlar la costa portuaria actual y validar el arbolado y las restricciones de tránsito en calle. **Prueba obligatoria pendiente** hasta cargar las dos ciudades y los dos terrenos en la misma escena.

## Alcance y material disponible

Se amplió la consulta hasta el puerto y el extremo oeste. La ventana de consulta en UTM 21 Sur va de E 570380 a 573160 y N 6136000 a 6138700. Incluye agua y parte del Centro. Los conteos corresponden a insumos de trabajo, no al número final de objetos del juego. El faro de la Escollera Sarandí se ubica aproximadamente en X −2213,43 y Z 752,77 según el [nodo de OSM](https://www.openstreetmap.org/node/1922246631). Llega unos 513 m más al oeste que la caja de partida. Se propone ajustar la costa y el perímetro a ese saliente.

| Insumo | Qué se pudo comprobar | Fecha, uso y confianza |
|---|---|---|
| [LiDAR IM](https://sig.montevideo.gub.uy/lidar-2024.html) | 12 LAZ leídos completos, 145.195.970 puntos incluyendo agua y zonas vecinas. [Detalle de hojas y clases](hojas.csv) | Oct.–nov. de 2024. Datos abiertos IM. Alta para cubierta y suelo despejado. Los retornos sobre agua no definen terreno transitable. |
| [IDE Uruguay](https://catalogodatos.gub.uy/dataset/ide-ortofotos-urbano) | 11 ortoimágenes a 10 cm con georreferencia, 11 modelos de terreno a 1 m y 7 de superficie a 10 cm descargados. Se identificaron otros 4 de superficie en catálogo. | Vuelo 2017–2018, licencia de Datos Abiertos de Uruguay. Alta como segundo relevamiento en construcciones estables. Baja para obras recientes. |
| [SIG municipal](https://montevideo.gub.uy/app/geoserver/ows?service=WFS&request=GetCapabilities) | 1.957 siluetas, 1.833 parcelas, 21 construcciones notables, 136 manzanas, 154 registros de aceras, 87 de espacios públicos. | Consultas del 28 y 29/12/2026. Alta como referencia planimétrica, con contrastes pendientes. Las siluetas derivadas del vuelo IM no constituyen una segunda medición del LiDAR. |
| Vialidad y vegetación IM | 423 registros de ejes, 353 del inventario vial y 419 de la capa de vías peatonales, de los que 20 tienen tipo PEATONAL. Solo 39 registros en la consulta de árboles. | Corte de consulta. La capa peatonal incluye calles y ramblas. El [censo de arbolado](https://ckan.montevideo.gub.uy/dataset/censo-de-arbolado-2008) tiene base histórica de 2005–2008. No alcanza para ubicar los árboles actuales. |
| [OpenStreetMap](https://download.geofabrik.de/south-america/uruguay.html) | El extracto filtrado por nodos o vías con algún vértice en la ventana contiene 747 elementos con building, 260 con building:levels, 26 con highway=traffic_signals, 95 árboles y 11 tramos de costa. | Réplica del 27/12/2026. © colaboradores de OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Confianza variable. Conservar procedencia y separar los derivados. |
| [Inventario IM y Facultad de Arquitectura](https://inventariociudadvieja.montevideo.gub.uy/) | Se abrieron fichas individuales de los 18 hitos, plazas y otros inmuebles. La capa sectorial trae 1.879 filas y CITIM 1.658 padrones. | Inventario 2010, consultado el 29/12/2026. Alta para composición histórica y autoría. No hay fecha individual de actualización verificada para cada fachada. El sitio reserva derechos sobre sus contenidos. Se enlazan fichas sin copiar fotografías. |

[Inventario de 76 archivos](archivos.json) con URL, fecha, bytes y SHA-256. Suman 3.499.095.693 bytes e incluyen material reutilizado del Centro. Los originales quedan fuera del paquete de juego. La fecha de una consulta WFS no acredita la fecha de actualización de cada entidad. La resolución municipal [640/10](https://montevideo.gub.uy/areas-tematicas/servicios-digitales/desarrollo-sostenible-e-inteligente/gobierno-abierto) y los [términos del portal](https://ckan.montevideo.gub.uy/im/docs/Terminos%20y%20condiciones%20de%20uso%20-%20Portal%20Datos%20Abiertos%20IM.pdf) son referencias generales. Falta comprobar la licencia individual de las capas WFS antes de redistribuir originales. Los resultados son cálculos propios, sin aval institucional.

## Controles de altura y de suelo

Se contrastaron dos campañas independientes dentro de los mismos polígonos. Las muestras comparten delimitación y no constituyen una validación topográfica externa. En los 18 hitos, la mediana de las diferencias absolutas entre alturas superiores es 0,132 m redondeada y el máximo es 0,308 m en el BROU. [Tabla completa](hitos.csv) con coordenadas locales de los centroides, muestras, niveles del inventario, GPP y ficha individual.

| Hito | Padrón y sector | Parte alta IM | Parte alta IDE | Diferencia |
|---|---|---:|---:|---:|
| Catedral | 4247 A | 42,370 m | 42,357 m | 0,013 m |
| Cabildo | 4597 | 15,424 m | 15,353 m | 0,071 m |
| Club Uruguay | 4384 | 23,460 m | 23,285 m | 0,175 m |
| Mercado del Puerto | 2606 | 17,933 m | 17,729 m | 0,204 m |
| Aduana | 410104 B | 70,880 m | 70,650 m | 0,230 m |

Se tomó la geometría de construcciones notables para Catedral, Cabildo, Templo Inglés, Aduana y Hospital Maciel, y el polígono patrimonial sectorial para los demás. Se retrajo cada contorno 0,75 m, se tomaron retornos de clase 6 y se muestreó el MDS cada 0,5 m. Por campaña se restó el suelo mediano de una banda exterior entre 0,25 y 4 m, usando retornos de clase 2 y las celdas MDT correspondientes. Se calcularon P90 y P99,8 por separado. El segundo es una aproximación de la parte alta que puede incluir estructura vecina o instalaciones y omitir agujas finas. El primero ayuda a identificar cambios de volumen. Por ejemplo, para la Catedral el P90 es 27,13 m. Usar el P99,8 como altura de toda su fachada sobredimensionaría la nave.

El vuelo IM y los GeoTIFF declaran EPSG 5382. La transformación local de PROJ a EPSG 32721 usada en el proyecto devuelve las mismas coordenadas planas en la zona de control. Se conserva el origen exacto de [Centro](../referencia.json). No hay una verificación geodésica centimétrica independiente.

| Referencia vial | Suelo LiDAR IM | MDT IDE | Diferencia |
|---|---:|---:|---:|
| Piedras | 2,730 m | 2,657 m | 7,3 cm |
| Cerrito | 4,340 m | 4,326 m | 1,4 cm |
| 25 de Mayo | 8,820 m | 8,790 m | 3,0 cm |
| Rincón | 14,160 m | 14,041 m | 11,9 cm |
| Sarandí | 20,890 m | 20,899 m | 0,9 cm |
| Buenos Aires | 20,300 m | 20,262 m | 3,8 cm |

[Seis puntos de control](ejes_control.csv). Comparación de la mediana de clase 2 en 1,5 m de radio con la celda MDT del eje. La diferencia puede incluir pendiente, resolución, registro y cambios del pavimento. No aplicar un desplazamiento uniforme. En la unión se debe compartir la geometría final del borde, resolver por separado suelo y cordón y comprobar también las colisiones. Piedras necesita cobertura nueva de suelo.

## Patrimonio y decisiones de identificación

- [Candidatos de protección](proteccion_preliminar.csv). Hay 257 registros de grado 3 y 32 de grado 4 en la capa sectorial. Sumando los que solo figuran altos en CITIM quedan 301 registros de 282 padrones. Se conserva el dato de cada capa. Los enlaces candidatos sin consulta individual quedan marcados. Ni los valores negativos ni la ausencia de grado autorizan intervenciones.
- [Declaraciones de la IM](declaraciones.csv). Se separan los 126 registros poligonales de los 8 puntuales, entre ellos la fuente de la Plaza Constitución y el monumento a Zabala. Revisar las [declaraciones de 1975](https://www.impo.com.uy/bases/resoluciones/1097-1975) y [modificaciones posteriores](https://www.impo.com.uy/bases/resoluciones/1097-1975?verreferencias=norma) al cerrar las reservas. Los polígonos pueden contener varios bienes.
- [Catedral](https://inventariociudadvieja.montevideo.gub.uy/padrones/4247a). La [planilla municipal de 2017](https://montevideo.gub.uy/sites/default/files/biblioteca/planillabienespatrimonialesversionenero2017.pdf) distingue el templo de la Casa Parroquial de Ituzaingó 1373. Usar la huella 4247 A y comprobar los accesos en imagen actual.
- [Plaza Constitución](https://inventariociudadvieja.montevideo.gub.uy/espacios/plaza-de-la-constituci%C3%B3n) y [Plaza Zabala](https://inventariociudadvieja.montevideo.gub.uy/espacios/plaza-zabala). Conservar la orientación propia de cada perímetro y separar fuente, reja, vegetación y monumentos. Las Bóvedas figuran por geometría y denominación en el registro IM.
- [Bolsa de Valores](https://inventariociudadvieja.montevideo.gub.uy/padrones/4153). El edificio consultado es el de 1937, [Misiones 1400 y Rincón](https://www.bvm.com.uy/contacto), distinto del edificio demolido en el solar del BROU. La [Casa Rivera](https://icau.mec.gub.uy/innovaportal/v/42193/6/mecweb/casa-rivera?contid=42192) conserva Rincón 437 como referencia del museo. La numeración discrepa entre capas.
- En el Mercado del Puerto las fuentes no coinciden sobre la numeración de Pérez Castellano. Delimitar el padrón 2606 con sus tres frentes y revisar cada acceso. Para Aduana y terminal usar los sectores B y A del padrón 410104. Nunca extruir todo el padrón portuario.
- [Cruce con Centro](coincidencias_centro.csv). Coinciden 302 GID dentro de la ventana. Conservar los 26 de A. Revisar 52 de B y 224 de C con el borde definitivo, incluyendo los padrones 4693, 4695 y 4862. Esta lista no ordena borrar ni ocultar objetos. Faltan el control geométrico de otros solapes y la correspondencia de mallas y colisiones.

## Vacíos y controles pendientes

1. **Escollera y puerto.** La hoja K29D5P9 no figura para Montevideo en los tres índices de IDE. El LiDAR sí existe y tiene pocos retornos de suelo en relación con el agua. Confirmar el perfil con la [vista aérea de Santiago Mazzarovich del 10/03/2025](https://commons.wikimedia.org/wiki/File:Vista_aerea_de_Montevideo_-_20250310dicimouysm2965.jpg) (CC BY 2.0), el [plano de ANP](https://www.anp.com.uy/sites/default/files/archivos/parrafo-colapsable/2025-11/FOLLETO%20puerto%20Montevideo%202025.pdf) y el estado real de la [ampliación portuaria](https://idbinvest.org/en/news-media/idb-invest-supports-expansion-port-montevideo-boost-uruguays-foreign-trade). Los documentos de proyecto no prueban qué obras se terminaron.
2. **Estado actual.** Se obtuvieron los índices de vuelos IM 2021 y 2024, pero no las imágenes de esas capas. La [guía turística en portugués](https://www.descubrimontevideo.uy/sites/default/files/2024-05/Gui%CC%81a%20Turi%CC%81stica_Portugue%CC%81s.pdf), [Nómada](https://nomada.uy/guide/view/attractions/4000) y las fotos históricas sirven de referencia visual. Revisar la [señalización turística de 2026](https://montevideo.gub.uy/noticias/ciudad-vieja-tiene-nueva-carteleria-turistica) y el [parque lineal Reconquista](https://montevideo.gub.uy/noticias/urbanismo-y-obras/quedo-inaugurado-el-parque-lineal-reconquista). No se incorporaron imágenes de terceros como texturas.
3. **Movilidad.** Cruzar vegetación LiDAR con alcorques y fotos, comprobar sentidos, semáforos y tramos por cuadra. Restringir siempre el tránsito de juego en peatonales. Aún no hay anchos ni corredor de 17 × 8 m validados.
4. **Calidad del modelo.** En esta etapa solo existen insumos, mediciones y el atlas. Quedan pendientes el error en planta frente al modelo, comparativas foto/render, triángulos, llamadas de dibujo, peso del escenario y prueba conjunta. [Protocolo de integración](../../INTEGRACION_MAPAS/README.md). No se generaron volúmenes ni se modificó el Centro.

## Reproducción

Desde la raíz del repositorio, ejecutar `python MODELO_CIUDAD_VIEJA/fuentes/verificar.py` con Python 3.11 o superior. Si se añade la ruta al directorio de insumos que contiene raw y cv1, también se comprueban los SHA-256. La verificación básica no requiere esos archivos.

Para repetir las mediciones, disponer las hojas y capas con los nombres de archivos.json en una copia de trabajo. Usar solo las hojas LAZ y TIFF inventariadas. Ejecutar `python MODELO_CIUDAD_VIEJA/fuentes/medir.py` desde esa copia de la raíz con numpy, shapely, pyshp, laspy con lazrs y rasterio. Se generan las muestras y los recuentos en cv1. No se necesita OSM para la medición vertical. Los originales de gran tamaño quedan fuera de Git.

El atlas usa un recorte JPEG de 3450 × 2760 píxeles entre E 570880–573180 y N 6136190–6138030, norte arriba. Para reconstruirlo con las 11 ortoimágenes y sus archivos JGW, crear el mosaico con GDAL y ejecutar los siguientes comandos en la copia de trabajo.

```sh
gdalbuildvrt -addalpha cv1/foto.vrt raw/O*.jpg cv1/K*.jpg
gdal_translate -projwin 570880 6138030 573180 6136190 -outsize 3450 2760 -r average -b 1 -b 2 -b 3 -of JPEG -co QUALITY=85 cv1/foto.vrt cv1/ortho.jpg
python MODELO_CIUDAD_VIEJA/fuentes/atlas.py cv1/ortho.jpg Ciudad_Vieja_Etapa_1.html
```
