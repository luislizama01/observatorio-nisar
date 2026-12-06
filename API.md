# Catálogo y acceso

El explorador envía una petición POST directamente desde el navegador a `https://cmr.earthdata.nasa.gov/search/granules.umm_json` solo cuando la persona pulsa **Consultar NASA**. Se omiten cookies y referente. No requiere un token para consultar metadatos. La NASA recibe los límites y fechas en el cuerpo y la IP de quien realiza la consulta. El portal no genera enlaces ni registros propios con estos datos.

| Parámetro | Uso |
|---|---|
| `collection_concept_id[]` | C3622241360-ASF para NISAR_L2_GCOV_V1 (validada) y C2854338529-ASF para NISAR_L2_GCOV_PROVISIONAL_V1. Se excluye la colección beta. |
| `bounding_box` | Oeste, sur, este, norte. Grados WGS 84. Dividir en dos las regiones que crucen el antimeridiano. |
| `temporal` | Fechas inclusivas UTC de las 00:00:00 a las 23:59:59.999999. |
| `sort_key[]` | -start_date, adquisición más reciente primero. |
| `page_size`, `page_num` | Doce por página. Cargas adicionales a petición del usuario. Un catálogo en actualización puede desplazar productos entre páginas. |

Usamos Content-Type **application/x-www-form-urlencoded** exacto. CMR rechazó con HTTP 415 el sufijo charset=UTF-8 automático del navegador. La cabecera exacta obtuvo HTTP 200 y Access-Control-Allow-Origin: *. La aplicación distingue fallos de red/servicio de cero productos, descarta respuestas obsoletas y cancela solicitudes tras 45 segundos.

Las huellas pueden incluir píxeles inválidos. Varias versiones o marcos pueden proceder de una sola pasada.

## UMM-G y autenticación

El identificador meta.concept-id da acceso al registro público `https://cmr.earthdata.nasa.gov/search/concepts/{id}.umm_json`. Las fechas se toman de TemporalExtent.RangeDateTime. Los AdditionalAttributes FREQUENCY_A_POLARIZATION, FREQUENCY_B_POLARIZATION, ASCENDING_DESCENDING, TRACK_NUMBER y FRAME_NUMBER dan las características. A y B son subbandas del instrumento L. Un valor ausente se indica como «Sin informar».

RelatedUrls proporciona el enlace HTTPS GET DATA al HDF5 y la vista LATLON PNG opcional. Comprobamos que los enlaces apunten a dominios oficiales. ArchiveAndDistributionInformation puede indicar el tamaño. Los PNG son ilustrativos; las diferencias radiométricas se calculan con los datos calibrados. La autenticación para descarga corresponde a NASA Earthdata, fuera del observatorio. El JSON descargable se genera en memoria con los metadatos mostrados. Excluye la región indicada por el usuario.

## Mantenimiento

Para verificar los identificadores, consultar `https://cmr.earthdata.nasa.gov/search/collections.umm_json` con short_name=NISAR_L2_GCOV* y options[short_name][pattern]=true. Verificar las versiones y su madurez en ASF antes de cambiar las constantes. Repetir `node tests/catalog-live.mjs` (Node.js 18 o posterior, curl y acceso HTTPS a NASA). La planificación se consulta abriendo el mapa oficial de ASF/NISAR, sin transferir selección ni extrapolar futuras adquisiciones.

- [API CMR](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
- [Guía de productos GCOV](https://nisar-docs.asf.alaska.edu/gcov/)
- [Disponibilidad y madurez](https://nisar-docs.asf.alaska.edu/availability-overview/)
- [Guía de acceso](https://nisar-docs.asf.alaska.edu/access-overview/)
- [ASF Vertex](https://search.asf.alaska.edu/)
- [Plan de referencia](https://nisar-docs.asf.alaska.edu/observation-plan/)
