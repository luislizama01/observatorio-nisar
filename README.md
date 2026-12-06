# Observatorio Satelital para la Búsqueda Humanitaria · NISAR

Portal gratuito en español para familias, colectivos y organizaciones. Consulta en vivo los productos de radar GCOV de banda L de NASA–ISRO que intersectan una región y un intervalo UTC. Una coincidencia de catálogo no garantiza datos válidos en cada píxel. Un contraste radar no identifica restos humanos ni justifica por sí mismo una intervención.

## Ejecutar

Con Python 3, desde el directorio del proyecto:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abrir http://127.0.0.1:8000/. El sitio estático distribuido en `dist/` es la fuente común para los alojamientos. No requiere compilación, base de datos, suscripciones ni claves. Servir por HTTP(S) para cargar módulos y cartografía. La consulta de NASA requiere Internet. Los archivos originales pueden requerir Earthdata Login.

## Contenido

- `dist/explorador.html`: mapa, índice local, consulta anónima a CMR mediante POST, polarizaciones por frecuencia, metadatos, productos y exportación JSON.
- `dist/casos.html`: seis sitios públicos, serie publicada de Hart Island, comparación de dos fechas de Nashville en HH y HV, superposición óptica y GeoTIFF de diferencias.
- `dist/guia.html` y `dist/tecnica.html`: glosario, acceso a datos, privacidad y arquitectura de la segunda versión.
- `API.md`, `CARTOGRAFIA.md`, `tests/` y `docs/`: fuentes y pruebas. Los recortes de Nashville y las instrucciones de reproducción están en el paquete.
- [Manuscrito fuente, v5.1, 20 de noviembre de 2026](https://doi.org/10.5281/zenodo.24400789).

## Mantenimiento y distribución

Editar HTML, CSS y los módulos en `dist/`. Para regenerar la navegación ejecutar `python3 scripts/layout.py`. Comprobar las consultas y rutas relativas antes de desplegar `dist/` en la raíz o bajo el prefijo de un repositorio. Mantener las distinciones entre validado y provisional, productos y pasadas, y previsión y observación. Revisar periódicamente los identificadores CMR, CORS, máscaras y enlaces ASF.

```sh
node --test tests/map.mjs
node tests/catalog-live.mjs
python3 scripts/package.py /tmp/observatorio-nisar.zip
```

Las pruebas usan Node 22 o posterior. El ZIP contiene fuente, documentación, pruebas y datos de ejemplo, con orden y marcas de tiempo estables, sin credenciales ni metadatos Git. La licencia MIT se aplica al software original. Cartografía, imágenes y datos conservan los créditos y las condiciones documentadas en CARTOGRAFIA.md y docs/CIENCIA.md.

## Segunda versión

Ampliar el comparador a archivos GCOV locales con controles de geometría, radiometría y cobertura común, referencias ópticas fechadas y exportación de series con trazabilidad. La propuesta está en `dist/tecnica.html`.

## Publicación en GitHub Pages

En un repositorio público, activar Settings → Pages → Source → GitHub Actions. El flujo de .github/workflows/pages.yml publica exclusivamente dist al recibir un cambio en main o al ejecutarse manualmente. El código fuente y los datos científicos de reproducción se mantienen en el repositorio. Para una instalación con otro proveedor estático basta con servir ese mismo directorio dist.
