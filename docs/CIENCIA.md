# Procedencia científica y derechos

El registro de Zenodo 24400789 identifica a Luis Adrián Lizama Pérez como autor de *Persistent NISAR L-band radar contrasts at documented collective burial sites and historic cemeteries*, versión 5.1 del 20 de noviembre de 2026. Se cotejaron ambas copias recuperadas con el archivo público usando el MD5 declarado por la API de Zenodo. El DOI resolvió por HTTPS con estado 200 al registro correspondiente. [Registro](https://zenodo.org/records/24400789) · [Metadatos](https://zenodo.org/api/records/24400789)

| Archivo fuente | MD5 de Zenodo verificado |
| --- | --- |
| NISAR_Contrasts_arXiv_V5.1.pdf | fe414ec22310efa6083e5417c940252b |
| NISAR_Contrasts_arXiv_V5.1_source.zip | 0bbbb2fbb62056512a8411b2f113d70c |

El artículo, sus gráficos y tablas se citan bajo CC BY 4.0, como consta en el campo de licencia de Zenodo. La licencia de software del repositorio se refiere al código del portal. Cada dato o imagen externa conserva sus condiciones originales. La fuente científica es una serie observacional con sitios seleccionados de antemano. La persistencia de un contraste local no proporciona una sensibilidad o especificidad para búsqueda en sitios desconocidos. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| Archivo servido | Procedencia | Adaptación |
| --- | --- | --- |
| nashville-radar.webp | Figura 1C, figures/nashville.jpg | Recorte del panel HV sin la ortofoto, conversión a WebP. NASA–ISRO NISAR, ASF DAAC, USGS y catastro metropolitano de Nashville para los límites |
| distributions.webp | Figura 2, figures/distributions.pdf | Rasterización WebP. Distribuciones empíricas de Nashville |
| insets.webp | Figura 5, figures/insets.pdf | Rasterización WebP. Comparación HV entre cementerios de Alexandria |
| hart_series.webp | Figura 6, figures/hart_series.pdf | Rasterización WebP. Serie por fecha y distancia de referencia |
| three_sites.webp | Figura 7, figures/three_sites.pdf | Rasterización WebP. Jojutla, Tetelcingo y Choeung Ek |
| contrastes-publicados.csv | anc/collective/contrastes.csv | Tabla original de contrastes espaciales. Incluye filas por polígono y filas agrupadas de Choeung Ek; no sumar estos recuentos |

Para reproducir las figuras pueden extraerse los originales de la fuente publicada. Los scripts del autor son anc/plot.py y anc/collective/figures.py. Los gráficos de la página proceden de sus PDF originales. El texto alternativo y la explicación en español resumen las comparaciones. Las líneas entre puntos representan intervalos entre observaciones. Las regiones de referencia no certifican ausencia de enterramientos.

Para la revisión también se recuperaron la auditoría V5, Resultados_NISAR_Fase_II.pdf, NISAR_Fosas_Cuatro_Sitios_V1.zip, NISAR_Profundizacion_Alexandria_V1.zip, NISAR_Nashville_V5_analisis.zip, Reporte_NISAR_Forense_V4_Datos_y_Codigo.zip y NISAR_Contrasts_V2_research_archive.zip. Se inspeccionó el algoritmo analyse.py usado en los cuatro sitios. Calcula, por fecha y polarización, la mediana de las diferencias de cada celda objetivo con la mediana de referencia de su clase WorldCover. Las series del estudio usaron potencia positiva y finita y cobertura válida del recorte. No incluyeron máscaras independientes de ruido, sombra o superposición geométrica. En los cuatro sitios se conservaron 49 adquisiciones utilizables. Una adquisición adicional de Hart Island se excluyó por ceros. Los resultados de las parcelas históricas utilizan otros diseños de referencia, detallados en el artículo. La cobertura WorldCover y la cartografía de referencia se acreditan en el manuscrito. [WorldCover 2021 v200, CC BY 4.0](https://doi.org/10.5281/zenodo.7254221) · [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright)

## Comparador local de Nashville

El preprocesamiento usa exclusivamente los ocho recortes de research/nashville. Los seis radar proceden de NISAR_Recortes_Fase_II.zip, dentro del archivo de investigación V2. Comparten dimensiones de 198 × 188 celdas, cuadrícula UTM 16N de 10 m, frecuencia A, modo 4005, trayectoria descendente 156, marco 070 y CRID P05036. Se trata del recorte de la fase II, más amplio que el piloto inicial. El canal se obtiene del dataset HHHH o HVHV de GCOV gamma cero en potencia lineal. Los píxeles deben ser finitos y positivos en ambas fechas y canales con máscara de subfranja 1–254. El soporte común cubre 37 189 de 37 224 celdas. La disponibilidad de ese soporte no acredita la ausencia de ruido, sombra, problemas geométricos o excepciones. Los mapas mostrados no son una clasificación.

- 23/10/2026 UTC, colección C3622241360-ASF. [CMR G4404261591-ASF](https://cmr.earthdata.nasa.gov/search/concepts/G4404261591-ASF.umm_json)
- 04/11/2026 UTC, misma colección. [CMR G4405013193-ASF](https://cmr.earthdata.nasa.gov/search/concepts/G4405013193-ASF.umm_json)
- Fuente radar NASA/JPL/NISAR y ASF DAAC. [Colección GCOV L2 validada](https://doi.org/10.5067/NIL2GCOV-V1) · [Política de datos científicos de NASA](https://www.earthdata.nasa.gov/engage/open-data-services-software-policies)

Los dos recortes Sentinel-2 proceden de Nashville_Spring_Hill_Franjas.zip, dentro del mismo archivo histórico. Producto S2B_16SEF_20261023_0_L2A, banda roja B04 y clasificación SCL, 23/10/2026. Se alineó la escena por sus coordenadas sobre la cuadrícula radar, con vecino más cercano para ambas capas y clases SCL 4–5. El estiramiento entre percentiles 2 y 98 sirve para la visualización de esta única imagen óptica. El usuario regula la opacidad. Contains modified Copernicus Sentinel data (2026). [Licencia Copernicus Sentinel](https://cds.climate.copernicus.eu/licences/ec-sentinel)

Desde la raíz del proyecto, ejecutar con Python 3 y GDAL, NumPy y Pillow instalados:

    python3 scripts/preparar_nashville.py

El script comprueba dimensiones, proyección y geotransformación de todos los recortes radar antes del cálculo. La vista de intensidad satura en −24 y 0 dB. La vista de cambio satura en −6 y +6 dB. La diferencia descargable conserva precisión de coma flotante de 32 bits sin saturación visual, con bandas HH/HV y nodata −9999. No se interpola en el tiempo ni se remuestrea el radar.
