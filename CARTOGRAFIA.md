# Cartografía e índice local

El explorador dibuja el mundo y los límites estatales de México. Se puede desplazar por arrastre o flechas del teclado, cambiar la escala y delimitar una región mediante dos esquinas, cuatro límites, un nombre de localidad o un punto. En una consulta puntual, escribe primero la latitud y después la longitud. Un punto o localidad selecciona un rectángulo de 0.1° por 0.1°. La extensión en kilómetros varía con la latitud. Para áreas que cruzan el meridiano de 180°, se requieren dos consultas. El mapa representa longitud y latitud WGS84 en proyección equirectangular.

La cartografía es regional y generalizada. Los nombres indican centros de localidades y pueden diferir de los nombres de los sitios estudiados. No se califican las localidades como lugares de interés humanitario. El índice agrupa 34 796 localidades después de incorporar localidades de Morelos con 100 habitantes o más y los registros denominados Tetelcingo. Los resultados incluyen país y coordenadas para distinguir homónimos.

## Créditos y licencia

- Países y estados mexicanos se obtuvieron del [GeoPackage mundial distribuido por QGIS](https://github.com/qgis/QGIS/tree/master/resources/data), derivado de capas administrativas de Natural Earth v4.1.0. Se simplificaron y redondearon las geometrías a 0.01°. [Natural Earth, dominio público](https://www.naturalearthdata.com/about/terms-of-use/).
- Los nombres y coordenadas proceden de los [archivos de GeoNames](https://download.geonames.org/export/dump/), cities15000.zip y MX.zip, descargados el 5 de diciembre de 2026. Se seleccionaron registros y columnas y se redondearon las coordenadas a cuatro decimales. Atribución a GeoNames, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Condiciones](https://www.geonames.org/export/). Los datos conservan sus propias licencias.
- Las fronteras y nombres se incluyen como referencia geográfica.

## Privacidad y acceso

El mapa usa un archivo del mismo sitio, idéntico para todos los encuadres. La búsqueda por nombre descarga el índice completo del propio portal a partir de la primera consulta. La selección y las palabras introducidas permanecen en la memoria de la pestaña. No se solicitan teselas, ubicación del dispositivo ni geocodificación en otros servicios. Una vez cargados los recursos, estas operaciones funcionan sin conexión en esa pestaña. Consultar el catálogo NASA requiere conexión y autorización expresa mediante su botón.

## Reproducción

El paquete incluye las capas procesadas. Para regenerarlas, instala Python 3 y GDAL con ogr2ogr:

```sh
python3 scripts/prepare-map.py /usr/share/qgis/resources/data/world_map.gpkg cities15000.zip MX.zip dist/cartografia
node --test tests/map.mjs
```

Los archivos de GeoNames se actualizan regularmente. SHA-256 de las entradas:

| Origen | SHA-256 |
|---|---|
| world_map.gpkg | 386bc75f4ac46c329cdc44caff01e2e27385d3d89ca3ded26495090def11f669 |
| cities15000.zip | 2505a127ec8349c9db9b5a2649d47d7b5d55f56f5cea7a4b3aaf02c07446f41a |
| MX.zip | bdc2b6446a27c43aecb55ea2d8fda125df0c4b1296528a13d72bedf9a834462e |
