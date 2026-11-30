# CampusReserva · Cuaderno de práctica

Seguimiento de seis temas de la prueba técnica UNA. Los datos se guardan en esta carpeta y se pueden revisar en VS Code. Requiere Node.js 22 o 24. El servidor usa módulos incluidos con Node y escucha en la interfaz local del equipo.

## Abrir en Windows

Desde la raíz de UNA-training:

```powershell
cd .\seguimiento-prueba
node servidor.mjs
```

Abrí **http://127.0.0.1:4178**. Dejá abierta la terminal durante la práctica. Detené el servidor con Ctrl+C. El tablero funciona independientemente de Spring Boot, Docker y Oracle. Los cambios persisten después de refrescar o reiniciar. Los JSON se leen por medio del servidor local, que también registra los intentos.

## Practicar

1. Elegí un tema y una modalidad. En **Escrito**, marcá una opción y pulsá **Comprobar respuesta**. El resultado incluye la explicación. Completá las preguntas escritas del tema para abrir otra ronda.
2. En **Entrevista**, escribí tu respuesta y un ejemplo. El maestro lee el intento y registra exactitud (0–4), razonamiento (0–3) y aplicación (0–3), más una devolución. Puede hacerlo en **Historial → Registrar devolución del maestro** o mediante la API. El formulario manual también sirve para transcribir una corrección recibida durante una tutoría.
3. Revisá las notas de cada modalidad junto con la cobertura. Una nota de 6 o menos activa el refuerzo visual y una variante. La ayuda consultada se registra con el intento; no altera por sí sola la puntuación.
4. Abrí **Apuntes Markdown** dentro del tema para leer las preguntas, las respuestas originales y sus correcciones. Usá el filtro **Por evaluar** para ver los intentos abiertos pendientes.

## Qué significa cada nota

La nota vigente por pregunta es la última calificada. Las respuestas anteriores se conservan. El cambio indica la diferencia entre el primer y el último intento calificados de la pregunta. Las respuestas de entrevista pendientes y los antecedentes no entran en el promedio ni cuentan como cobertura evaluada.

El escrito muestra dos medidas. La nota del tema usa el último acierto o error de cada pregunta evaluada. La nota de cada ronda muestra 10 × aciertos / respondidas, con mínimo de 1. Siempre se muestra el denominador, incluso en una ronda en curso. En entrevista, la nota del tema es la media de las últimas calificaciones por pregunta. Las notas de ambas modalidades se presentan separadas.

## Archivos

| Ruta | Uso |
|---|---|
| AGENTS.md | Instrucciones del maestro, criterios de corrección y selección del próximo ejercicio. |
| datos/temas.json | Índice de los seis temas. |
| datos/01-…json a datos/06-…json | Banco de preguntas, claves del escrito, ayudas visuales e intentos. |
| apuntes/ | Markdown generado por tema al iniciar y después de cada guardado. |
| index.html, app.mjs, styles.css | Interfaz del tablero. |
| modelo.mjs | Reglas de cálculo compartidas por el servidor y el navegador. |
| servidor.mjs | Servicio local que lee los JSON, guarda y exporta. |

Para regenerar únicamente los apuntes, ejecutá `node servidor.mjs --apuntes`. Para respaldar todo el historial, copiá la carpeta `datos`. Usá una sola instancia del tablero sobre la misma carpeta. Al editar el banco directamente desde VS Code, detené el servidor hasta terminar.

## Registrar un turno desde el chat

Con el servidor activo, el maestro puede consultar `GET /api/temas` y registrar respuestas usando JSON en las siguientes rutas. Una misma clave de intento permite reintentar el envío sin duplicarlo. En el navegador se genera automáticamente. Para PowerShell, se puede generar con `[guid]::NewGuid().ToString()` y conservarla si se reintenta el mismo envío.

| Ruta | Campos |
|---|---|
| POST /api/intentos (escrito) | tema (slug), pregunta (ID), clave, ayuda (booleano), ronda (número actual), opcion (índice de 0 a 3). |
| POST /api/intentos (entrevista) | tema, pregunta, clave, ayuda, respuesta textual y opcionalmente consigna para una variante. |
| POST /api/evaluar | tema, pregunta, intento (la clave del intento guardado), exactitud, razonamiento, aplicacion, comentario y variante si la nota es de 6 o menos. |

El maestro puede usar `Invoke-RestMethod -Method Post -ContentType 'application/json; charset=utf-8' -Body ($datos | ConvertTo-Json) -Uri $url`. Los enunciados nuevos incluyen criterios comparables a la rúbrica. Las respuestas antiguas recuperadas del chat figuran como antecedentes, sin notas retroactivas. En BD-06 se estudia una restricción hipotética: el archivo actual db scripts/tables.sql declara un índice ordinario de horario.
