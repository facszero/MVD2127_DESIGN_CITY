# Integración del Centro y Ciudad Vieja

Módulos ES sin dependencias externas. Comandos desde la raíz, probados con Node 24.

```sh
node --test INTEGRACION_MAPAS/pruebas.mjs
node INTEGRACION_MAPAS/referencia.mjs
node INTEGRACION_MAPAS/lamina.mjs > referencia.svg
node INTEGRACION_MAPAS/control.mjs
```

El primer comando contrasta los datos reales del Centro con [la referencia](../MODELO_CIUDAD_VIEJA/referencia.json) y prueba casos sintéticos. El segundo reproduce las mediciones. El tercero arma una lámina local con la ortofoto original, sin conexión a servicios externos. El último comprueba la disponibilidad de insumos y ejecutará el control numérico con la geometría exportada por el visor conjunto.

| Salida del control | Significado |
|---|---|
| 2 | Pendiente por insumos ausentes. Se espera este resultado en la etapa 0. |
| 1 | Error en los datos o en los controles numéricos. |
| 0 | Controles numéricos conformes. Falta revisar la escena y adjuntar evidencias. |

## Leer ambos modelos

Usar `datos(ds, dsCentro.orig, opciones)` y consumir hasta el final el iterador que devuelve `await leerGzip(ds.meta, bytesGzip, opciones)`. Los bytes deben conservar la envoltura gzip. Para un cuerpo ya descomprimido usar `decodificar(meta, bytes, opciones)`. En ambos casos usar Uint8Array. La comprobación de bytes sobrantes ocurre al agotar el iterador.

Solo el Centro requiere `{legado:true, limitesCentro:configCentro.limites}`, con los límites de integracion/centro.json. Los registros históricos tienen ocho campos y toman atlas 0. Ciudad Vieja exige nueve.

| Posición en meta | Campo | Interpretación |
|---|---|---|
| 0 | zona | 0 A, 1 B, 2 C, 3 reservado para terreno separado, 4 fondo, 5 piloto y frentes, 6 Plaza Independencia y entorno, 7 otros espacios públicos |
| 1, 2 | sector, lod | Clave de agrupación y detalle 0 o 1 |
| 3, 4 | n, k | Cantidades de vértices e índices |
| 5, 6 | origen, amplitud | Vectores XYZ en metros para descomprimir posiciones |
| 7 | inicio | Desplazamiento absoluto en bytes en el flujo descomprimido, alineado a 4 |
| 8 | atlas | 0 compartido con Centro, 1 exclusivo de Ciudad Vieja |

Se leen posiciones y UV de 16 bits sin signo en orden little-endian, divididas por 65535. La posición se multiplica por la amplitud y se suma al origen de la malla. Color RGB de 8 bits por canal, seguido por relleno hasta múltiplo de 4. Índices de 16 bits para menos de 65.536 vértices y de 32 bits desde ese valor. Las claves de caché deben distinguir mapa, sector, zona, LOD y atlas.

El módulo valida el origen común, la cobertura del polígono, los prismas y el número de muestras de la trayectoria a intervalos de 2 m con extremo final. La función `muestra(x,z)` interpola la grilla en centímetros y devuelve metros. Fuera de la grilla devuelve null. La función `suelo(x,z)` exige además que el punto esté en el perímetro. El Centro conserva sus correcciones históricas en su propio visor. Ciudad Vieja deberá almacenar alturas finales en los datos.

## Control numérico de la unión

La función `comparar` de costura.mjs admite un borde común y pares de superficies en coordenadas de mundo. En la etapa 2.1 el visor deberá exportar en MODELO_CIUDAD_VIEJA/integracion/perfiles_costura.json los siguientes campos de trabajo.

- `borde` es la polilínea de unión completa en pares [x,z] ordenados.
- `pc` y `movil` contienen cada uno `centro` y `cv`, con `position` XYZ e `index` de triángulos en listas planas. Deben ser los triángulos de calzada usados por cada perfil a lo largo de la unión, después del recorte y del cambio de detalle.
- `ejes` usa como claves los seis nombres de calle, con tildes. Cada calle contiene `centro` y `cv`, cada uno formado por dos puntos [x,z], primero el extremo de unión y después un punto hacia el interior de ese mapa.

El comparador divide cada tramo en todas sus intersecciones con los triángulos de ambos terrenos. Entre cortes la diferencia de altura es lineal. El máximo absoluto ocurre en un extremo. El punto medio comprueba que existe superficie en cada intervalo. Se rechazan huecos, alturas ambiguas y desniveles mayores de 5 cm. El control auxiliar en planta admite hasta 5 cm entre extremos y respecto al borde y rechaza direcciones que vuelven hacia el mismo lado. Se informa el giro para revisar visualmente cualquier quiebre.

El control comprueba la presencia de ambos GLB y del inventario de reemplazos, pero no valida aún que los perfiles sean los del fotograma ni que el inventario se haya aplicado. La escena, la continuidad vial real, el suelo físico, la protección patrimonial y las capturas son requisitos adicionales para la [prueba obligatoria](../MODELO_CIUDAD_VIEJA/README.md).
