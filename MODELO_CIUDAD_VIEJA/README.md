# Montevideo 2127 · Ciudad Vieja

## [Etapa 2 · Base urbana 3D y control de la unión](etapa_2/README.md)

[Explorar la maqueta](https://montevideo-2127-ciudad-vieja.facs-zero.chatgpt.site) · [Ver el borde con Centro](https://montevideo-2127-ciudad-vieja.facs-zero.chatgpt.site/#union). La base gris está en revisión. La aceptación en el motor sigue pendiente.

## [Etapa 1 · Fuentes, alturas y cobertura](fuentes/README.md)

El relevamiento de fuentes está completo para revisión. Se contrastaron 18 hitos y seis puntos de enlace.

## Etapa 0 · Preparación de la unión

**Referencia anterior a la construcción de Ciudad Vieja.** Los resultados que siguen miden únicamente el modelo del Centro. La [referencia numérica](referencia.json) incluye el origen exacto, los identificadores municipales y la cobertura de cada punto.

Se usó la [versión congelada v1.0.0](https://github.com/facszero/MVD2127_DESIGN_CITY/tree/v1.0.0/MODELO_CENTRO) y se comprobó la [vista publicada](https://montevideo-2127-etapa-5.facs-zero.chatgpt.site/#casco). Los módulos de integración viven [fuera de ambos mapas](../INTEGRACION_MAPAS/README.md).

### Seis puntos sobre el terreno existente

Usamos el extremo oriental del tramo identificado en cada calle como referencia provisional. Se proyectó cada coordenada de ejes.geojson a UTM 21 Sur. En ese lugar se interpoló la altura sobre el triángulo original del relieve y sobre el que usa la reducción móvil de appF.js. Los cálculos se hicieron con los datos de los dos perfiles, sin medir un teléfono físico. Las coordenadas X y Z son metros locales.

| Calle | GID | X | Z | Diferencia PC / móvil | Cobertura del Centro |
|---|---:|---:|---:|---:|---|
| Piedras | 7120212 | −240,50 | −435,77 | 6,17 cm | Solo relieve |
| Cerrito | 183835234 | −201,70 | −344,20 | 21,49 cm | Fuera del paseo, dentro de la grilla |
| 25 de Mayo | 7120204 | −167,85 | −265,95 | 5,01 cm | Dentro del paseo |
| Rincón | 289496 | −122,17 | −159,24 | 1,57 cm | Dentro del paseo |
| Sarandí | 289712 | −199,79 | 7,80 | 13,35 cm | Dentro del paseo |
| Buenos Aires | 289878 | −180,35 | 76,32 | 1,14 cm | Dentro del paseo |

### Decisiones para la base

- Delimitar por tramos reales y manzanas completas. Un corte fijo en X = −190 perdería parte de las conexiones. El eje de Sarandí y el centro visual de la Puerta son referencias distintas.
- Usar en el cargador conjunto una banda de relieve común para PC y móvil. Conservar los mismos vértices de borde y adaptar la triangulación vecina sin modificar los archivos del Centro. Medir el costo en triángulos y llamadas de dibujo.
- Mantener independientes la cota de la calzada, el cordón, la altura de cámara y el suelo de colisiones. La grilla cruda del Centro no contiene las correcciones del paseo por Plaza Independencia. Para Piedras hace falta extender la cobertura con datos de terreno. No prolongar la última fila de la grilla.
- Proteger la zona A del Centro, la Puerta, el Solís, el Edificio Ciudadela y la plaza. Los sectores de geometría agrupan varios edificios. Para sustituir los de B y C se deberá cruzar cada par de id y gid con sus rangos de índices y cuerpos de colisión por LOD. Ocultar un sector entero produciría ausencias.
- Compartir los 18 GLB y el atlas del Centro. La nueva ruta, los límites, la costa y los cruces dependerán de datos propios.

### Controles de la etapa 2.1

Cargar en una misma escena ambos terrenos y ambas ciudades. Comparar las dos mallas ya recortadas a lo largo de toda la unión, en PC y móvil. El máximo vertical permitido es **5 cm**. Mostrar la captura conjunta, la posición del peor punto y el resultado de las seis calles, con detalle en planta y a nivel de calle. Revisar pendientes, calzada, aceras, colisiones y continuidad visual. Repetir el cruce en ambos sentidos a pie y en vuelo a 144 km/h.

Verificar duplicados, huecos y edificios protegidos en ambos niveles de detalle. Registrar el error sobre ortofoto y contra referencias independientes, el peso, las llamadas de dibujo y los triángulos visibles de la escena combinada. Las pruebas automáticas de esta etapa no certifican ninguno de esos resultados futuros.

### Datos de partida

| Elemento del Centro | Medición |
|---|---:|
| dsF.json | 2.068.835 bytes |
| streamF.gz | 8.206.685 bytes |
| centro_terreno_calles.glb | 1.909.000 bytes |
| LOD0 del stream | 83 mallas · 531.512 triángulos |
| LOD1 del stream | 63 mallas · 169.627 triángulos |
| Prismas de colisión | 2.219 |
| Solo relieve PC / móvil | 55.744 / 13.936 triángulos |

Los dos LOD son alternativas de representación. El total de los archivos no describe la carga de un cuadro. Para Ciudad Vieja el presupuesto es de 550.000 triángulos en LOD0, con 600.000 visibles en PC y 250.000 en móvil y menos de 150 llamadas por cuadro en conjunto.

Las referencias de partida proceden del [inventario del Centro](../MODELO_CENTRO/FUENTES.txt), con ejes IM y ortofoto urbana de IDE Uruguay 2017–2018.
