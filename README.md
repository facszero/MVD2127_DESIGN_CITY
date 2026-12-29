# Montevideo 2127 · MODELO CENTRO 1.0

Escenario 3D del Centro de Montevideo para carreras de vehículos flotantes, con recorrido a pie y vuelo entre Plaza Independencia y Ejido. Versión de referencia del 29 de diciembre de 2026.

[Visor en línea](https://montevideo-2127-etapa-5.facs-zero.chatgpt.site/) · [Prueba a 144 km/h](https://montevideo-2127-etapa-5.facs-zero.chatgpt.site/#prueba) · [Guía de integración](MODELO_CENTRO/documentacion/INTEGRACION.md) · [Prompt maestro](MODELO_CENTRO/PROMPT_MAESTRO.md)

## Abrir la ciudad

Descargá el repositorio desde **Code → Download ZIP** o clonalo. Extraé todos los archivos y abrí `MODELO_CENTRO/ABRIR_CENTRO.html` en un navegador con WebGL 2. Para servir los archivos separados, desde la raíz del repositorio ejecutá lo siguiente con Python 3.

```sh
python MODELO_CENTRO/iniciar.py
```

## Archivos principales

| Ruta dentro de MODELO_CENTRO | Contenido |
|---|---|
| [LEEME.txt](MODELO_CENTRO/LEEME.txt) | Inicio, controles y herramientas |
| [dist](MODELO_CENTRO/dist/) | Visor web y 18 modelos GLB con niveles de detalle |
| [fuente_visor](MODELO_CENTRO/fuente_visor/) | Fuentes de Three.js, animaciones, clima y pruebas |
| [integracion](MODELO_CENTRO/integracion/) | Geometría estática, eje de vuelo, obstáculos y simulación JavaScript |
| [base_urbana](MODELO_CENTRO/base_urbana/) | Maestro de Blender de la ciudad de referencia, zonas, hitos y cartografía |
| [Cierre técnico](MODELO_CENTRO/documentacion/CIERRE.md) | Resultados de pruebas y validaciones pendientes |
| [Fuentes](MODELO_CENTRO/FUENTES.txt) | Créditos y procedencia de los materiales |

El visor genera la ambientación de 2127 al ejecutarse. Para integrar la geometría base en otro motor, cargá juntos `integracion/Centro_estatico.glb` y `centro_terreno_calles.glb` y seguí la guía de integración. La física de carrera corresponde al juego receptor.

## Versión de referencia

Conservá la rama [modelo-centro-v1.0](https://github.com/facszero/MVD2127_DESIGN_CITY/tree/modelo-centro-v1.0) para reproducir esta entrega. Continuá los cambios en otra rama. La carpeta MODELO_CENTRO contiene los 187 archivos originales, incluido el manifiesto. El ZIP generado por GitHub tiene su propio empaquetado. Para comprobar el contenido después de extraerlo, ejecutá desde la raíz del repositorio los siguientes comandos.

```sh
python MODELO_CENTRO/herramientas/verificar.py
node MODELO_CENTRO/integracion/verificar.mjs
```

El primer comando verifica los 186 archivos registrados y la presencia de los 18 modelos en la versión portátil. El segundo prueba el módulo de integración con Node.js 24.

SHA-256 del archivo de entrega original `MODELO_CENTRO.zip`

```text
98b10fc5984aa59db39f0accfdd8fce6b2507941c613fe4d48d94fe939bb0787
```

© OpenStreetMap contributors. Consultá [FUENTES.txt](MODELO_CENTRO/FUENTES.txt) y [THREE-LICENSE.txt](MODELO_CENTRO/THREE-LICENSE.txt) antes de redistribuir.
