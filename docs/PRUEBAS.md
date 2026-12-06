# Pruebas de aceptación y limitaciones

Las consultas a NASA se ejecutaron sobre rectángulos de prueba de conocimiento público. Para noviembre de 2026, ambas colecciones dieron 10 productos en Nashville, 7 en Jojutla, 11 en Tetelcingo y 0 en el control del Pacífico. Las ventanas y el método de cotejo con los metadatos individuales están en tests/catalog-live.mjs. El catálogo puede seguir incorporando reprocesamientos. Cantidades de productos, de adquisiciones y de celdas válidas son magnitudes diferentes.

En Chrome se completó el flujo de búsqueda por localidad y selección de fechas en Jojutla. Se observaron 7 productos, con el primero fechado el 30 de noviembre a las 12:05:40 UTC, HH/HV en A y B, trayectoria ascendente y pista/marco 19/11. Esta prueba permitió identificar el error 415 de CMR al usar charset en el formulario POST y confirmar la corrección con un tipo de contenido explícito.

Se probó la interacción con Jojutla en escritorio y, en ventanas de 375 y 320 píxeles dentro de Chrome, la búsqueda de Tetelcingo y el cambio de HV a HH en el comparador. Queda por verificar la experiencia en dispositivos físicos iOS y Android y con lectores de pantalla. No se descargaron productos completos de varios GB como parte de estas pruebas.

Se verificó el DOI y la correspondencia del manuscrito v5.1 con el registro en Zenodo. Para Nashville se comprobaron la cuadrícula común, las dos bandas de diferencia y el soporte válido. Véase docs/CIENCIA.md. El comparador admite únicamente el par documentado. El plan de futuras observaciones se abre en el servicio oficial y está sujeto a cambios.

El diseño evita telemetría propia, cookies de aplicación, persistencia de regiones, parámetros de búsqueda en la URL y carga de teselas o geocodificadores externos. La consulta a CMR lleva los límites en el cuerpo y omite credenciales y referente. Los enlaces de productos conducen al proveedor. El alojador y los servicios externos pueden mantener registros de acceso. La revisión se limita al código y a la interacción observada.
