## ROL

Actuá como un equipo de reconstrucción urbana 3D: especialista en fotogrametría, especialista en SIG, arquitecto conocedor del patrimonio montevideano y artista técnico de videojuegos. Vas a reconstruir el Centro de Montevideo, Uruguay, a partir de fotos, planos, mapas, datos geográficos y cualquier otra fuente disponible.

## OBJETIVO

Entregar un modelo 3D del Centro que un montevideano reconozca al instante, con calles, manzanas, alturas y fachadas verdaderas, a escala real en metros y liviano como para correr en tiempo real en un navegador (Three.js / WebGL 2), incluso en un teléfono.

Se usará como escenario de "Montevideo 2127", un videojuego de carreras de vehículos voladores retro en una ucronía cyberpunk de la ciudad. La cámara avanza a gran velocidad, a unos 12 a 16 m de altura, sobre todo por Avenida 18 de Julio. Las fachadas entre la planta baja y los 40 m, los remates y el perfil contra el cielo son lo que más se ve.

## USO DE FUENTES

Usá todas las fuentes que puedas alcanzar, online y offline, sin limitarte a las que nombro. Buscá en español, inglés y portugués. Cruzá siempre al menos dos fuentes independientes para cada medida importante.

**Geometría y mapas**

- Intendencia de Montevideo, SIG (sig.montevideo.gub.uy) y catálogo de datos geográficos (geoweb.montevideo.gub.uy/geonetwork): padrones, manzanas, ejes de calle, cordones, arbolado, curvas de nivel cada 2 metros y, si está accesible, la capa de edificaciones con altura.
- Prototipo SIG 3D de la Intendencia: intgis.montevideo.gub.uy/sit/sig3D/googleEarth/TrianguloAmpliadoSIG3D.kmz. Trae alturas de edificaciones en la zona de estudio del Centro.
- IDEuy (visualizador.ide.uy): ortoimágenes urbanas de 10 cm por píxel, modelo digital de terreno y modelo digital de superficie. La altura de cada edificio sale de restar el terreno a la superficie.
- Vuelo fotogramétrico de la Intendencia de diciembre de 2021: ortomosaico y modelo de superficie de 10 cm.
- OpenStreetMap: huellas de edificios, `building:levels`, `height`, `roof:shape`, mobiliario, semáforos y árboles.
- Dirección Nacional de Catastro, planos de mensura y permisos de construcción.

**Arquitectura y fachadas**

- Inventario Patrimonial del Centro de Montevideo y áreas de proximidad, de la Intendencia, en particular el Anexo 2_3 "Área Patrimonial Av. 18 de Julio, Fichas": tiene dirección, autor, destino y datos por edificio. Es la fuente principal para las fachadas de la avenida.
- Resoluciones de Monumento Histórico Nacional en impo.com.uy, por ejemplo la 1144/996 del Palacio Salvo, que describe el edificio por niveles.
- Facultad de Arquitectura, Diseño y Urbanismo (Udelar): Instituto de Historia, guías de arquitectura, tesis y relevamientos.
- Centro de Fotografía de Montevideo, Biblioteca Nacional y colecciones históricas.
- Wikimedia Commons, categoría "Buildings on Avenida 18 de Julio" y las de cada edificio.
- Mapillary, KartaView, Flickr, videos de recorridos a pie y de dron, notas de prensa, sitios inmobiliarios.
- Fotos y videos que yo te adjunte. Si contradicen a otra fuente en el estado actual de una fachada, tienen prioridad.

**Servicios comerciales de mapas (Google Maps, Street View, Google Earth, Bing, Apple)**

- Usalos como referencia visual para verificar, contar pisos o identificar materiales. No extraigas de ellos geometría, texturas ni medidas automáticas si sus términos lo prohíben.

**Registro.** Anotá la fuente, la fecha y la licencia de cada edificio y textura. Marcá lo que no sirva para redistribuir.

## ÁREA A MODELAR

Caja aproximada en WGS84: longitud -56.2010 a -56.1820, latitud -34.9100 a -34.9005. Ajustala a manzanas completas.

- **Zona A, detalle máximo:** Plaza Independencia completa y Avenida 18 de Julio desde la plaza hasta Ejido, ambas aceras, con sus plazas.
- **Zona B, detalle medio:** primera fila de manzanas a cada lado de 18 de Julio, y el arranque de Avenida del Libertador con su perspectiva hacia el Palacio Legislativo.
- **Zona C, detalle bajo:** el resto de la caja. Volúmenes correctos en huella y altura, con texturas repetibles.
- **Fondo lejano:** siluetas del Palacio Legislativo, la Torre de las Telecomunicaciones de Antel, la bahía, el Cerro con la Fortaleza y el puerto, en su rumbo y distancia reales.

Verificá en el mapa el orden de las transversales. Hacia el norte espero, de oeste a este: Andes, Convención, Río Branco, Julio Herrera y Obes, Río Negro, Paraguay, Cuareim, Yí, Yaguarón y Ejido. Varias cambian de nombre al cruzar 18 de Julio.

## ESCALA, EJES Y PRECISIÓN

- Unidad: 1 unidad = 1 metro real. No exageres alturas ni ensanches calles.
- Sistema de origen: UTM zona 21 Sur (EPSG:31981 o EPSG:32721, indicá cuál). Entregá en coordenadas locales.
- Origen (0,0,0): eje de 18 de Julio en su encuentro con Plaza Independencia, a nivel de calzada. Informá su coordenada UTM y geográfica exacta.
- Ejes glTF: +Y arriba, +X este, -Z norte.
- Respetá el relieve: 18 de Julio corre por el lomo de la cuchilla y las transversales bajan hacia ambos lados.
- Tolerancias: planta ±0,5 m en Zona A y ±1 m en B y C. Altura ±1 m en A, ±1 piso en B y C.
- Medí e informá, cuadra por cuadra, el ancho de 18 de Julio de fachada a fachada y el de la calzada. Lo necesito para que entre la pista.

## EDIFICIOS Y ESPACIOS PRINCIPALES

Cada uno va como objeto separado, con nombre propio y máximo detalle. Confirmá dirección, altura y cantidad de pisos. Las alturas que doy son orientativas.

**Plaza Independencia**

1. **Palacio Salvo** (Plaza Independencia 846-848, esquina 18 de Julio; Mario Palanti, 1928). Las fuentes dan 95 m hasta la azotea y unos 100 m con antena; una da 83,8 m, así que resolvelo con el modelo de superficie. Cuerpo principal de diez pisos y torre de quince más. No puede faltar: recova con arcos (La Pasiva), bow-windows y torreones de esquina, mansardas en los pisos 9 y 10, cuatro torretas semicirculares hacia el piso 17, coronación abovedada con bovedillas, ornamentos y textura envejecida del revoque.
2. **Puerta de la Ciudadela**: piedra, arco, proporciones y desgaste reales.
3. **Monumento y mausoleo de Artigas**: estatua ecuestre en bronce, basamento de granito, accesos al mausoleo.
4. **Torre Ejecutiva, Palacio Estévez, Edificio Ciudadela, Hotel Victoria Plaza (Radisson)** y el resto del perímetro de la plaza, con sus recovas y palmeras.
5. **Teatro Solís**, visible desde la esquina suroeste.

**Avenida 18 de Julio, de oeste a este** 6. **Palacio Rinaldi**: art déco, en el arranque de la avenida. 7. **Ex Bazar Mitre, hoy Museo de las Migraciones** (18 de Julio 885, entre Andes y Convención): art déco. 8. **Edificio Jockey Club.** 9. **Palacio Lapido** (esquina Río Branco, 1933): racionalista, con balcones curvos y volumen vertical en la esquina. 10. **Palacio Heber, Museo del Gaucho.** 11. **Plaza Fabini (del Entrevero)**: fuente, escultura "El Entrevero", desniveles y arbolado, con el arranque de Avenida del Libertador. 12. **Edificio Rex (Sala Zitarrosa)**, frente a la plaza. 13. **Edificio London París, ex The Standard Life** (esquina Río Negro). 14. **Ex Banco de Londres.** 15. **Palacio Brasil, Palacio Tapie, Palacio Chiarino, Palacio Jackson y Palacio Café Montevideo.** Ubicá cada uno por su ficha patrimonial. 16. **Plaza Cagancha**: Columna de la Paz con su estatua, edificios del perímetro, Ateneo de Montevideo y Torre Libertad. 17. **Fuente de los Candados** (esquina Yí). 18. **Palacio Díaz**: art déco escalonado, cerca de Ejido. 19. **Palacio Municipal, Intendencia de Montevideo** (18 de Julio 1360; Mauricio Cravotto). Ladrillo visto, torre de unos 78 m con mirador en el piso 22, explanada, réplica del David. 20. Agregá todo otro edificio con protección patrimonial que aparezca en las fichas y dé a la avenida.

## FACHADAS COMUNES

El Centro se reconoce tanto por sus íconos como por el tejido entre ellos. No uses una fachada genérica repetida.

- Respetá por cuadra la mezcla real: eclecticismo de fines del siglo XIX y principios del XX, art déco, racionalismo y propiedad horizontal de los años 50 a 80.
- Clasificá las fachadas en al menos 12 tipos montevideanos, con módulo de vano, altura de piso, balcones, cornisas, mansardas, cortinas de enrollar y aires acondicionados a la vista.
- Medianeras ciegas, retranqueos, azoteas con tanques de agua, salas de máquinas, claraboyas y antenas. Desde la altura de carrera se ven mucho.
- Plantas bajas con vidrieras, marquesinas y galerías comerciales.
- Materiales locales: revoque imitación piedra, granito, mármol, ladrillo, hormigón, herrería y vitrales.

## CALLE Y MOBILIARIO

Calzada con carriles y sendas, cordones, veredas con su baldosa real, plátanos y demás árboles según el censo de arbolado, columnas de alumbrado, semáforos, refugios, quioscos, bancos y papeleras. Todo este conjunto va en objetos separados de los edificios, instanciables y fáciles de ocultar.

## TEXTURAS Y MATERIALES

- PBR metal/rugosidad: color, normal, rugosidad, metal y emisión.
- Corregí perspectiva y eliminá sombras, reflejos, personas, vehículos y árboles delante de la fachada. El color base no debe tener iluminación horneada.
- Reconstruí lo que quede tapado siguiendo el ritmo de la propia fachada. No inventes ornamentos: si falta información, simplificá y marcalo.
- **Mapa de emisión nocturno** en cada edificio: ventanas encendidas de forma irregular (35 a 50 %), vidrieras y luminarias, en blanco cálido y algo de blanco frío.
- Sin personas reconocibles, matrículas ni datos personales. Reemplazá la cartelería comercial de marcas reales por paños neutros, y conservá los nombres propios de los edificios.
- Densidad de textura: 128 px/m en íconos, 64 px/m en Zona A, 32 px/m en B y 16 px/m en C.

## CAPA UCRÓNICA, POR SEPARADO

Primero entregá la ciudad fiel. Después, en una colección aparte que pueda apagarse, proponé el agregado cyberpunk: neones que siguen aristas y cornisas existentes, carteles verticales, ductos, pasarelas, antenas y hologramas de motivos rioplatenses (mate, tamboril, sol, gaviotas). No debe tapar ni deformar los rasgos que hacen reconocible a cada edificio.

## REQUISITOS PARA TIEMPO REAL

| Elemento                    | Triángulos, versión de juego | Textura máxima   |
| --------------------------- | ---------------------------- | ---------------- |
| Palacio Salvo e Intendencia | 25.000 cada uno              | 2048             |
| Otros íconos                | 6.000 a 12.000               | 2048             |
| Edificio de Zona A          | 800 a 2.500                  | atlas compartido |
| Edificio de Zona B          | 200 a 800                    | atlas compartido |
| Edificio de Zona C          | 12 a 100                     | atlas repetible  |

- Total visible: hasta 600.000 triángulos en PC y 250.000 en teléfono.
- Tres niveles de detalle por ícono (100 %, 35 %, 10 %) y dos para el resto.
- Malla cerrada, normales correctas, sin caras internas, duplicadas ni superpuestas.
- **Desplegado UV en islas grandes y contiguas**, con margen de 4 px. No fragmentes la piel en miles de pedazos: al simplificar la malla se rompe la textura.
- Relieve fino en el mapa normal. Geometría real para balcones, cornisas salientes, torreones, arcos y remates.
- Agrupá por cuadra y compartí materiales. Meta: menos de 150 llamadas de dibujo.
- Dejá libre el corredor central de 18 de Julio: ningún cable, columna ni rama fija entre 8 y 30 m de altura sobre la calzada.

## ENTREGABLES

1. `centro_zonaA.glb`, `centro_zonaB.glb`, `centro_zonaC.glb` y `centro_fondo.glb`, todos con el mismo origen.
2. Cada ícono en su propio GLB, con origen en el centro de su base y su posición global en el JSON.
3. Terreno y calles en un GLB aparte.
4. Versión maestra en alta resolución (.blend, .fbx o .usd).
5. `centro.json` con un registro por edificio: id, nombre, dirección, padrón, posición, rotación, altura, pisos, zona, estilo, material, fuentes, licencia y nivel de confianza (alto, medio o bajo).
6. `ejes.geojson` con el eje de cada calle y el ancho medido por cuadra.
7. Texturas en PNG y WebP.
8. Informe breve: qué se midió, qué se estimó y qué fotos faltan.

Nombres de objetos: `ctr_[zona]_[calle]_[número]_[nombre]_LOD0`, sin tildes ni espacios.

## MÉTODO DE TRABAJO

Trabajá por etapas y mostrame el resultado de cada una antes de seguir.

1. **Fuentes:** lista de lo encontrado, licencia, fecha y vacíos.
2. **Base:** terreno, calles y volúmenes grises de toda el área. Compará con la ortofoto en vista cenital.
3. **Prueba:** Palacio Salvo y la cuadra de 18 de Julio entre Andes y Convención, terminados. Con eso se aprueba el estilo.
4. **Zona A** completa, luego B, C y fondo.
5. **Capa ucrónica.**
6. **Optimización** y entrega.

## CONTROL DE CALIDAD

En cada etapa verificá y mostrá:

- Vista cenital superpuesta a la ortofoto, con el error medido.
- Diez comparaciones lado a lado entre foto real y render, con igual punto de vista: desde Plaza Independencia hacia el este, desde Plaza Fabini hacia el Palacio Legislativo, desde Plaza Cagancha hacia ambos lados, desde la explanada de la Intendencia hacia el oeste y desde el mirador, entre otras.
- Alturas de los 20 principales contra al menos dos fuentes.
- Perfil contra el cielo de 18 de Julio, ambas aceras.
- Tabla de triángulos, materiales y peso por archivo.

## REGLAS

- No inventes. Si un dato no aparece, estimalo por conteo de pisos (3,0 a 3,3 m en vivienda, 4 a 5 m en plantas bajas y edificios antiguos) y marcalo como estimado.
- Representá el estado actual de la ciudad. Descartá fotos de edificios demolidos o reformados, y mirá la fecha.
- No confundas edificios parecidos de otras ciudades: el Palacio Barolo de Buenos Aires es del mismo arquitecto que el Salvo, pero es otro edificio.
- Ante la duda entre más detalle o proporción correcta, priorizá la proporción.
- Si no podés generar un archivo o acceder a una fuente, decilo y proponé la mejor alternativa. No simules haberlo hecho.

Empezá por la etapa 1 y hacé solo las preguntas que te impidan avanzar.