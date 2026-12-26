# Datos de transporte de Bolivia · Viva Santa Cruz GPS

Rutas de micros, minibuses, trufis, buses y teleférico, terminales, lugares y pasajes de ciudades de Bolivia.
La app **Viva Santa Cruz GPS** descarga estos archivos.

| Archivo | Contenido |
|---|---|
| `bolivia.json` | Lista de ciudades, pasajes (con fecha), terminales de todo el país e índice de líneas |
| `ciudad_<nombre>.json` | Líneas y lugares de una ciudad |
| `pueblos.tsv` | Ciudades y pueblos de Bolivia con su departamento |

Los recorridos y los pasajes son **aproximados** y pueden haber cambiado: confírmalos con el chofer.
Este proyecto no es oficial y no representa a ninguna entidad pública ni a Mi Teleférico.

## Créditos y licencias

- Líneas, lugares, terminales y pueblos: **© colaboradores de OpenStreetMap**, licencia
  [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · <https://www.openstreetmap.org/copyright>
- En Cochabamba, muchas rutas de OpenStreetMap fueron levantadas por la **Trufi Association** y sus voluntarios.
- Líneas, estaciones y horarios del teleférico de La Paz – El Alto: **Datos Bolivia**,
  [GTFS de Mi Teleférico](https://github.com/datosbolivia/gtfs), licencia
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Adaptado: se cambió el formato y se simplificaron los trazos.
- Tarija: recorridos trazados sobre OpenStreetMap a partir de las calles descritas en dos trabajos de la **Universidad Autónoma Juan Misael Saracho**:
  V. Sosa (2016), *Diagnóstico del transporte público en la ciudad de Tarija*, y B. A. Rodríguez Castellón (2025),
  *Análisis de la movilidad urbana y su relación con el transporte público de taxi-trufis en la ciudad de Tarija*.
- Pasajes: prensa boliviana y Agencia Boliviana de Información; cada uno lleva la fecha del dato.

Esta base de datos derivada se publica con la licencia **Open Database License (ODbL) 1.0**: puedes usarla, compartirla y
adaptarla si das crédito y compartes las mejoras con la misma licencia.

## Cambios hechos a los datos originales

Se unieron los tramos de cada recorrido, se quitaron los repetidos y los que estaban cortados o sin número, y se corrigió el
sentido de los que estaban al revés.
En Tarija, la lista de calles de cada estudio se siguió sobre el mapa de calles; se dejaron fuera los recorridos que no coincidían bien.
En Potosí: la única línea disponible está incompleta. En Trinidad y Cobija todavía no hay recorridos.
