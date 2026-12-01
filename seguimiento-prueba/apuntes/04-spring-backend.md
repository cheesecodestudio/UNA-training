# Spring y API

Transacciones, DTO y respuestas HTTP

**Código del proyecto** · reserva/ReservaService.java · error/ApiExceptionHandler.java

**escrito** · 10/10 · 2/2 preguntas calificadas

**entrevista** · 8/10 · 2/2 preguntas calificadas

Ronda 1 · 2/2 aciertos · 10/10

## API-E1 · Un equipo está libre al comenzar dos solicitudes simultáneas. ¿Qué hace el servicio para coordinar la comprobación?

escrito · Acierto sin pista

- A. Paginar las reservas
- B. Usar un DTO de respuesta
- C. Bloquear la fila del equipo dentro de la transacción
- D. Desactivar las claves foráneas

### Intento 1 · 2026-12-01T15:39:23.118Z

escrito · Sin pista · 10/10

> Bloquear la fila del equipo dentro de la transacción

Ronda 1 · Acierto · Correcta: Bloquear la fila del equipo dentro de la transacción

Correcta: Bloquear la fila del equipo dentro de la transacción. El bloqueo de escritura sobre el equipo serializa la comprobación y el guardado para ese equipo.

## API-E2 · ¿Cómo debe tratar React una cancelación de reserva que devuelve 204?

escrito · Acierto sin pista

- A. Leer un DTO desde response.json()
- B. Mostrar conflicto
- C. Reintentar con POST
- D. Considerar el éxito y recargar el listado

### Intento 1 · 2026-12-01T15:38:17.971Z

escrito · Sin pista · 10/10

> Considerar el éxito y recargar el listado

Ronda 1 · Acierto · Correcta: Considerar el éxito y recargar el listado

Correcta: Considerar el éxito y recargar el listado. El 204 confirma la cancelación con cuerpo vacío.

## API-A1 · Dos docentes intentan reservar el mismo equipo a la vez. Seguí el flujo de @Transactional, bloqueo y chequeo de solapamiento. ¿Qué respuesta recibiría el segundo si el primero confirma?

entrevista · Explicado sin ayuda


### Intento 1 · 2026-12-01T14:30:36.847Z

entrevista · Sin pista · 7/10

> Bueno, volviendo a la pregunta de reserva simultánea. Bueno, lo que sucede en ese caso es que se reciben las dos, los dos requests. Pero al hacer una reserva, cuando se ejecuta la búsqueda del equipo cuando se hace la búsqueda del equipo, este repository tiene un, bueno este find, bueno se creó un find para reserva by id, el cual tiene un lock, que este lock lo que hace es que bloquea ese elemento para que no haga ninguna, no se pueda hacer otra transacción. Entonces lo que se hace es que, bueno, pues quedan ahí en cola, ¿verdad? O quedan en cola la segunda petición. Y se hace la primera reserva. Y la segunda se bloquea totalmente, ¿verdad? Se espera y al momento de que ya entra la solicitud, ya existe una reserva. Entonces, ¿qué lo bloquea en este caso? Lo bloquea que la misma hora se utiliza el mismo equipo a la misma hora. Entonces hay un conflicto con el equipo porque el unique de la base de datos lo que dice es no se puede tener un equipo que esté reservado a la misma hora de inicio

Consigna de la variante: Dos docentes activos solicitan simultáneamente el mismo proyector libre de 16:00 a 17:00. Ambas solicitudes son válidas. Si la primera transacción guarda y confirma, ¿qué resultado recibe la segunda? Ubicá el bloqueo y la consulta de solapamiento dentro de la transacción.

Exactitud 3/4 · Razonamiento 2/3 · Aplicación 2/3

Identificaste findParaReservaById y la espera de la segunda transacción. El bloqueo pesimista de escritura coordina las operaciones que intentan bloquear la misma fila de EQUIPO. Tras el commit de la primera, la segunda obtiene el bloqueo y la consulta de solapamiento detecta la reserva activa. El servicio lanza ReservaEnConflictoException antes de save y el cliente recibe HTTP 409 con CONFLICTO_RESERVA. El esquema declara un índice ordinario de horario para RESERVA. El UNIQUE de EQUIPO protege el código del equipo.

## API-A2 · Explicá por qué serializar la entidad Reserva podía producir un error de proxy y cómo un DTO permitió listar reservas paginadas. Mostrá qué datos incluirías.

entrevista · En práctica


### Intento 1 · 2026-12-01T15:36:37.404Z

entrevista · Con pista · 9/10

> Entonces, como se obtiene una reserva y el usuario queda en lazy, queda pendiente. Entonces, en el momento que el usuario pregunte por el correo y la sesión esté abierta, entonces ahí es cuando le llega ese dato. Hasta ahí es cuando él el correo. Antes no es necesario. y para poder guardarlo, lo que agregaría al reservation response sería un campo de correo donde pueda guardar ese valor en el record.

Consigna de la variante: El listado necesita el correo del usuario, que todavía no está en el DTO. La asociación Usuario es LAZY. ¿En qué momento leerías el correo y qué guardarías en ReservaResponse para que el JSON pueda generarse después de cerrar la sesión?

Exactitud 4/4 · Razonamiento 2/3 · Aplicación 3/3

Ubicaste la lectura del correo con la sesión abierta y copiaste el valor a un campo del record. En el listado, ReservaService debe hacer la lectura durante el mapeo de la página, dentro de la transacción. El generador de JSON usa el String ya copiado y no accede a la asociación Usuario. Se registró con ayuda por la explicación y el ejemplo visual previos.

