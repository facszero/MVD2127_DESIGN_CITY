# Guía de integración · MODELO CENTRO 1.0

## Usar el escenario en el juego

Para conservar el comportamiento completo, usá el proyecto Three.js bajo fuente_visor y su versión compilada en dist. Para otro motor, empezá por la geometría estática y la ruta, luego adaptá las capas procedurales. Los modelos GLB usan metros. La simulación mide el tiempo en segundos y los ángulos en radianes.

| Archivo o carpeta | Uso |
|---|---|
| dist/index.html y dist/modelos | Visor completo listo para servir con modelos individuales |
| ABRIR_CENTRO.html | Visor portátil con los mismos modelos incrustados |
| integracion/Centro_estatico.glb | Exportación de las 83 mallas LOD0 de streamF.gz con atlas PNG integrados. 531.512 triángulos en total |
| centro_terreno_calles.glb | Terreno, plazas, veredas y marcas de referencia, con el mismo origen |
| base_urbana/ | Maestro de Blender, GLB históricos por zona, variantes LOD, hitos individuales y sus posiciones, datos de referencia |
| integracion/centro.json | Eje, origen, límites, volúmenes de colisión y cruces para la simulación |
| base_urbana/centro.json | Catálogo urbano de referencia. Tiene otra estructura |
| fuente_visor/dsF.json y streamF.gz | Datos y geometría compactada de la versión final. Abrir juntos |
| fuente_visor/futuro.js, arte.js, infra.js | Construcciones y señalización ficticias, luz, carteles y plataformas |
| barrios.js, libertador.js y vidrieras.js | Fachadas y comercios que se generan durante la ejecución |
| cordones.js y esquinas.js | Alturas de aceras, sendas, semáforos y mobiliario de 2127 |
| ciudad.js, transito.js, reparto.js, movimiento.js y paseos.js | Tránsito, personas, carga por distancia, esqueletos y viento |
| clima.js, atmosfera.js, panel-clima.js y ambiente.js | Lluvia, humedad, iluminación y síntesis de audio |

Para montar una base actualizada en Blender, importá juntos integracion/Centro_estatico.glb y centro_terreno_calles.glb sin recentrar ni cambiar la escala. Los edificios, plazas y objetos del maestro histórico también están representados en esta base. Elegí una sola versión para evitar solapamientos. El material de la exportación estática se entrega de día, con la emisión a cero. El visor activa la iluminación nocturna y aplica los cambios de mobiliario, veredas y arquitectura de 2127 en tiempo de ejecución. El GLB estático completo sirve para edición y particionado. Para móviles, usá selección por sectores y niveles de detalle.

## Coordenadas

El eje de referencia tiene 545 puntos cada 2 m del parámetro del recorrido. La cámara usa una curva Catmull-Rom centrípeta. El valor m expresa el progreso nominal del visor. El origen exacto se guarda en orig. En EPSG 32721, Este = orig.este_m + X, Norte = orig.norte_m − Z y cota aproximada = orig.cota_modelo_m + Y. El frente de los vehículos importados apunta a +X. En Three.js usá rotation.y = -rumbo. Para Blender dejá que el importador glTF convierta los ejes. Si el motor utiliza centímetros, aplicá el factor 100 una sola vez.

## Módulo independiente

El archivo integracion/centro.mjs se entrega compilado. No requiere paquetes externos. Desde una página de desarrollo servida en la raíz del paquete podés ejecutar este ejemplo como módulo ES. En Node se puede ejecutar directamente `node integracion/verificar.mjs`.

```js
import { crearCentro } from './integracion/centro.mjs'
const datos = await fetch('./integracion/centro.json').then(r => r.json())
const centro = crearCentro(datos, { mode: 'dynamic', seed: 2115 })
let anterior = centro.punto(0)
for (let i = 0; i <= 680; ++i) {
  const t = i / 25
  const actual = centro.punto(40 * t, 0, 14)
  const toca = centro.barrido(anterior, actual, 1.2, 0.85)
  if (toca) throw Error(JSON.stringify(toca))
  const {vehiculos, cruces} = centro.avanzar(t)
  const clima = centro.clima(actual)
  // Actualizá aquí la posición del jugador, los modelos y la iluminación.
  anterior = actual
}
```

- `punto(m, lateral, altura)` entrega x, y, z, rumbo y metros. El lateral positivo queda a la derecha mirando hacia Ejido. La altura se suma a la referencia de la trayectoria. El progreso se limita a [0, 1088]. Para volver, restá el progreso a 1088 y rotá el vehículo π radianes.
- `avanzar(t)` recibe tiempo absoluto creciente desde la largada. Devuelve 45 vehículos bajos, 17 aerotaxis y siete cruces. En cada cruce car vale 0 en verde, 1 en amarillo y 2 en rojo. walk habilita el cruce y closing avisa que está terminando. Los peatones traen una Y de referencia que debe corregirse contra el piso final. Las plataformas, los grupos, el viento, la iluminación y los demás paseos se resuelven en el visor.
- `clima(p)` devuelve lluvia, humedad y nubes de 0 a 1 en el instante actual. `reiniciar()` conserva la configuración. También admite un objeto nuevo con mode igual a dynamic, random o manual y seed entera. Con manual, rain elige lluvia o sol. Usá intervalos cortos y un reloj común. El módulo rechaza retrocesos o saltos de más de 600 s.
- `choque(p, radio, semialto)` evalúa un cilindro vertical centrado en p. Devuelve null, limite u obstaculo. `barrido(a,b,radio,semialto)` muestrea a intervalos de hasta 25 cm y entrega el primer contacto detectado más su fracción t en [0,1]. Esta prueba aproxima el volumen. Tiene que complementarse con la envolvente real del vehículo, el suelo, objetos móviles, detalles de fachadas y física del juego. Las coordenadas límite del explorador no definen el ancho permitido de la carrera.
- El vuelo es un trayecto lineal entre dos extremos. El tránsito ambiental utiliza su propio circuito con retorno. Las posiciones de los coches decorativos no definen una línea de carrera.

## Integración en el visor

En una página del mismo origen, esperá el evento `centro-listo` en la ventana del visor o consultá `window.ModeloCentro` si ya cargó. Su versión de interfaz es 1. La propiedad scene es la escena Three.js y camera la cámara activa. El juego puede agregar objetos propios y llamar a refrescar(). El visor conserva su ciclo de animación, su interfaz y la gestión de cámaras. Para tomar el control por completo, integrá el bucle del juego en appF.js. El renderizador por software presupone los atributos de las mallas del visor. Usá WebGL 2 para nuevos materiales y objetos.

```js
const mapa = window.ModeloCentro
const faltantes = await mapa.precargar()
if (faltantes.length) throw Error(faltantes.join(', '))
mapa.situar(674, 14, 1)
console.log(mapa.estado())
```

`situar(m,altura,sentido)` detiene el avance, mueve la cámara y admite 12, 14, 16 o 45 m y sentido 1 o −1. `estado()` entrega tiempo de ambiente, posición nominal de vuelo, modo, lluvia y humedad local. `suelo(x,z)` consulta la altura de caminata. `ocupado(x,y,z)` usa la lógica de obstáculos de la cámara a pie y las capas activas. El módulo independiente y el visor mantienen relojes separados. Si los usás juntos, designá un único reloj de simulación.

## Recompilar

Desde fuente_visor ejecutá `npm ci`, luego `npx esbuild appF.js --bundle --minify --legal-comments=inline --outfile=bundleF.js` y `python compilar.py`. Volvé a la raíz y ejecutá `python herramientas/portatil.py` para actualizar la variante portátil. El script comprueba las dos rutas de los modelos antes de sustituirlas. La exportación estática se regenera con `python herramientas/exportar_base.py` y NumPy. Usá Python 3 en UTF-8.

Desde la raíz, `node herramientas/reconstruir.mjs` regenera el módulo y los datos de integración y lanza las pruebas después de instalar las dependencias. Ejecutalo en una copia de trabajo. Para recrear los esqueletos se usa el procedimiento de README.md con Python, SciPy y NumPy. Las pruebas del módulo y del proyecto usan Node 24. La versión compilada del visor ya lleva Three.js. El archivo de terceros conserva el paquete fuente de Three.js y la licencia de esbuild. Para reconstruir, npm instala esbuild según la plataforma.

## Materiales y procedencia

Conservá las atribuciones de FUENTES.txt, base_urbana/FUENTES.txt y THREE-LICENSE.txt. Los 18 modelos GLB optimizados proceden de archivos suministrados por el titular del proyecto. Los originales FBX de alta densidad quedan en sus fuentes originales. Revisá las condiciones de cada insumo antes de distribuir un juego comercial. El paquete no incluye certificados de titularidad. Las referencias cartográficas, imágenes históricas y datos de alturas corresponden a fechas distintas.

