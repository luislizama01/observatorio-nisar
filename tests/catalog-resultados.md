# Catálogo real · 4 de diciembre de 2026

Se ejecutó node tests/catalog-live.mjs con las funciones de producción. Cuatro POST anónimos al CMR comprobaron la respuesta CORS. Se cotejaron identificación del original HDF5, fecha de adquisición y polarización A con un GET independiente al registro oficial de cada primer resultado. Se probaron las dos colecciones para el intervalo del 1 al 30 de noviembre de 2026 UTC, en las cajas públicas del script.

| Región | Productos | Primer gránulo | Fecha y hora UTC | Canales A / B |
|---|---:|---|---|---|
| Nashville | 10 | G4437054036-ASF | 28 nov, 00:43:42 | HH, HV / HH, HV |
| Jojutla | 7 | G4434776957-ASF | 30 nov, 12:05:40 | HH, HV / HH, HV |
| Tetelcingo (Morelos) | 11 | G4434776957-ASF | 30 nov, 12:05:40 | HH, HV / HH, HV |
| Océano Pacífico | 0 | — | — | — |

Los conteos miden productos cuya huella interseca el rectángulo. Jojutla y Tetelcingo comparten el primer gránulo por el tamaño de su huella. Esta prueba no descarga los archivos de varios gigabytes ni valida píxeles individuales.
