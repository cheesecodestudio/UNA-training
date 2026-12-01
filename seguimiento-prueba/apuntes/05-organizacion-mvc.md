# Organización y MVC

Responsabilidades de las capas

**Código del proyecto** · reserva/ReservaController.java · reserva/ReservaService.java

**escrito** · —/10 · 0/2 preguntas calificadas

**entrevista** · 7,3/10 · 3/3 preguntas calificadas

## MVC-E1 · ¿Dónde colocarías una regla de disponibilidad que debe aplicarse a toda creación de reservas?

escrito · Pendiente

- A. En el CSS
- B. En ReservaService
- C. En el botón de React
- D. Solo en el record de respuesta

## MVC-E2 · ¿Qué componente traduce un conflicto del dominio en una respuesta HTTP?

escrito · Pendiente

- A. El DataSource
- B. El componente de paginación
- C. ApiExceptionHandler
- D. La clave foránea

## MVC-A1 · Recorré POST /api/reservas desde el formulario hasta Oracle y de vuelta. Indicá quién valida, quién guarda y dónde se arma la respuesta HTTP de un conflicto.

entrevista · En práctica


### Intento 1 · 2026-12-01T13:50:23.528Z

entrevista · Sin pista · 6/10

> Bueno, cuando la persona entra a Pi Reservas para hacer una reservación. Bueno, este tiene que entrar con la información válida, ¿verdad? Hay un validador que revisa que ciertos campos estén completos para poder proseguir con la reserva. Una vez esa validación del body se hace, llama al servicio. Y también llama a un crear. Ese crear lo que hace es tomar del request las horas, la inicio y la de fin. Y ahí hace ciertas validaciones. Hace una validación de que la fecha de inicio sea mayor a la del final, para que no estén intercambiadas. Luego de eso, si eso es válido, se hace una búsqueda del usuario para ver si el usuario existe y obtener pues la información del mismo. Luego se hace una validación para ver si el usuario está activo. Si estuviera inactivo, también se le notifica con un error. Le digo con un error 409 de que pues el usuario está inactivo. Y luego se aplican las políticas o las reglas que se tienen con respecto a las fechas. Entonces se crea un objeto de políticas dependiendo de si el tipo del usuario es un estudiante o un docente. Y luego pasa la validación para ver si estas fechas llegan a chocar con algún, llegan a chocar con alguna reserva activa. Entonces, bueno, luego de validar que todo eso esté bien. Ah, no, perdón. En la política lo que se hace es validar que se cumpla el rango de horas. Es decir, que se cumpla, que si es docente puede reservar por cuatro horas y que si es estudiante solo puede reservar por dos horas. Es decir que ese rango con el que yo quiero reservar sea de dos horas. Luego se busca el equipo para revisar también que el equipo esté activo. Y luego se hace una validación de igual del, que bueno para saber que las fechas que se están poniendo son futuras. Es decir, que no son horas de ayer o que estoy haciendo una reservación para ayer, sino que es hoy, después de la fecha de hoy y la hora o después, o sea en el futuro. Después de esto sí se hace la validación de si está ocupado o no. Esto se hace con un JDBCO que se creó, vamos a ver, no, lo que se hizo fue en el reservas repository se creó una interfaz o un método en el cual hace esta validación. Y bueno se le pasa la información. Y también se hace un query muy sencillo, ¿verdad? Bueno, se hace este método con palabras claves para que el repository entienda y haga la consulta correctamente utilizando el entity, las columnas, el nombre que tiene cada columna en el entity. De ahí una vez ya validado que si está activo y que las fechas no chocan, entonces se lleva al guardado, ¿verdad? Se guarda esta reserva con un save. Y de igual forma se retorna un modelo de Reservation Response al controller para que sepa que si se guardó o no se guardó o qué pasó con este request

Consigna de la variante: En CampusReserva, un docente envía POST /api/reservas para reservar un proyector de 10:30 a 11:30. El mismo equipo ya tiene una reserva activa de 10:00 a 11:00. ¿Qué recorrido sigue esa petición desde el formulario hasta la respuesta que recibe el cliente? Ubicá quién comprueba el cruce de horarios, qué pasa con el guardado y dónde se decide el estado HTTP.

Exactitud 3/4 · Razonamiento 2/3 · Aplicación 1/3

Reconociste la validación del cuerpo, las políticas de duración, la consulta derivada y el flujo de éxito. El fin debe ser posterior al inicio. Dos y cuatro horas son duraciones máximas. Spring Data usa propiedades Java de la entidad. Para el caso planteado, 10:00 es anterior a 11:30 y 11:00 es posterior a 10:30. Hay solapamiento. ReservaService lanza ReservaEnConflictoException antes de llegar a save y ApiExceptionHandler responde con HTTP 409 y CONFLICTO_RESERVA. ReservaResponse corresponde al camino exitoso.

**Recorrido de una reserva**

| Capa | Trabajo |
| --- | --- |
| React | Captura la selección y muestra el resultado |
| Controlador | Recibe el DTO y delega |
| Servicio | Aplica las reglas |
| Repositorio | Consulta y persiste |

Para practicar: Un docente activo solicita de 11:00 a 12:00 el mismo proyector que tiene una reserva activa de 10:00 a 11:00. Ambos horarios son futuros y el resto de los datos es válido. ¿Qué recorrido sigue ahora la petición hasta la respuesta? Aplicá las dos comparaciones y explicá qué pasa con save y qué recibe el cliente.

### Intento 2 · 2026-12-01T13:55:10.778Z

entrevista · Con pista · 3/10

> Ok, entonces bueno, con, con este caso en específico, lo que pasaría es que sí, la base de datos dejaría que, que esto se pueda crear. Pero para eso hay políticas y una capa de negocios en la que se hacen estas validaciones. Entonces en el caso del proyector, dejaría reservar al estudiante que lo está haciendo de 10 a 11. Y la del docente le devolvería un mensaje diciéndole que ya está utilizado, que no se pudo hacer la reservación como tal porque va a chocar con esa validación de choque de horarios

Consigna de la variante: Un docente activo solicita de 11:00 a 12:00 el mismo proyector que tiene una reserva activa de 10:00 a 11:00. Ambos horarios son futuros y el resto de los datos es válido. ¿Qué recorrido sigue ahora la petición hasta la respuesta? Aplicá las dos comparaciones y explicá qué pasa con save y qué recibe el cliente.

Exactitud 1/4 · Razonamiento 1/3 · Aplicación 1/3

Ubicaste la validación en la capa de negocio. La consulta exige ambas desigualdades estrictas para el mismo equipo y una reserva activa. 10:00 < 12:00 es verdadero y 11:00 > 11:00 es falso. Por eso la reserva de 10:00 a 11:00 no bloquea la solicitud de 11:00 a 12:00. Si los demás datos son válidos y no hay otro cruce, ReservaService llega a save y el controlador devuelve HTTP 200 con ReservaResponse. Se registra ayuda por el refuerzo con las comparaciones mostrado antes del intento.

**Recorrido de una reserva**

| Capa | Trabajo |
| --- | --- |
| React | Captura la selección y muestra el resultado |
| Controlador | Recibe el DTO y delega |
| Servicio | Aplica las reglas |
| Repositorio | Consulta y persiste |

Para practicar: Un proyector tiene una única reserva activa de 14:00 a 15:00. Llega una solicitud futura de 13:00 a 14:01 y los demás datos son válidos. ¿Qué respuesta recibe el cliente? Justificá con las dos comparaciones del repositorio y explicá si se ejecuta save.

### Intento 3 · 2026-12-01T14:00:02.571Z

entrevista · Con pista · 7/10

> Bueno, en este caso, bueno la primera solicitud que ya está reservada, ya está guardada, todo bien. Y la siguiente solicitud daría error por un minuto de diferencia. Entonces, ¿qué es lo que pasaría? Bueno, al entrar al service se hace la validación de si está ocupado en el crear del service hay una validación que dice que si existe el equipo, el ID, si el estado y que el inicio sea mayor. Bueno, tiene una validación para este caso. Entonces no llegaría al save porque va a estar ocupado y le retornaría al usuario un error, ¿verdad? Al momento de pasar por esta validación. Y esta validación pues está antes del save, entonces no se va a guardar. Entonces por ejemplo, como el caso anterior, el caso anterior si se logra hacer porque bueno, justamente, ¿verdad? Termina a las 11 y la otra empieza a las 11. Entonces esta sí cumple porque es exacto, ¿verdad? O sea, si es, no dice si es mayor o igual a la hora final, sino que nada más tiene que ser mayor a la hora final. Entonces sí pasa en el caso anterior. En este caso que estás planteando, no. Y pues le llegaría un mensaje al usuario de esto, de que no se pudo hacer la reserva

Consigna de la variante: Un proyector tiene una única reserva activa de 14:00 a 15:00. Llega una solicitud futura de 13:00 a 14:01 y los demás datos son válidos. ¿Qué respuesta recibe el cliente? Justificá con las dos comparaciones del repositorio y explicá si se ejecuta save.

Exactitud 3/4 · Razonamiento 2/3 · Aplicación 2/3

Predijiste correctamente el cruce de un minuto y que el servicio se detiene antes de save. Faltó aplicar las dos comparaciones con sus campos y nombrar el estado HTTP. Para el mismo equipo y una reserva activa, inicio existente < fin solicitado (14:00 < 14:01) y fin existente > inicio solicitado (15:00 > 13:00). Ambas son verdaderas. ApiExceptionHandler devuelve HTTP 409 con CONFLICTO_RESERVA. Se registró el refuerzo previo como ayuda.

## MVC-A2 · Una interfaz extiende JpaRepository<Equipo, Long> y declara findByCodigo y existsByCodigo. Identificá el componente, explicá sus genéricos y la consulta derivada, y justificá dónde pondrías las reglas de reservas.

entrevista · Aplicado sin ayuda


### Intento 1 · 2026-12-01T13:00:27.286Z

entrevista · Sin pista · 8/10

> When is the Zoom componente repository que es como el middleware en el cual pasan todos los, bueno por donde hacemos pasar las, los requests antes o algunos los que sí tienen una pues ya están definidos en JPA la responsabilidad principal es pues esa que se utilicen ya módulos existentes para poder obtener datos, crear, modificar datos, que son cosas que ya existen dentro de esta librería. Luego la 3D que representa equipo y long dentro de JPA repository. Esa sí no estoy seguro, pero creería que es que equipo representa la tabla, modelo que se utiliza para obtener los datos. Y Long representa de qué tipo es el ID de esa tabla. En este caso es un Long. Y equipo como es el DTO de la tabla. Entonces se utiliza ahí para saber cuáles son los campos, de qué tipo y poder ayudarnos a que tenga exactitud al momento de crear los datos. Luego el 4 porque el JPA nos ayuda a definir eso con nombres, al decirle que es un findBy, él sabe que la idea es ir a hacer un get y hacer un where con cierto dato. Y al ponerle código, código es el la columna a la que quiere hacerse referencia para hacer esa búsqueda. Entonces gracias al JPA es sencillo poder crear este tipo de métodos o estas interfaces para que él identifique más fácil qué es lo que debe hacer. Y no necesariamente, bueno no, este componente no tiene que contener las reglas de negocio porque porque bueno él ya hace pues él tiene cosas por defecto las cuales pues uno puede ir modificando. Pero las reglas como tal deberían hacerse por separado para poder detallar más

Consigna de la variante: Pregunta original del chat. El fragmento es ilustrativo.

```java
public interface ComponenteA
        extends JpaRepository<Equipo, Long> {

    Optional<Equipo> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);
}
```

1. ¿Qué tipo de componente es dentro de la arquitectura de Spring Boot?
2. ¿Cuál es su responsabilidad principal?
3. ¿Qué representan `Equipo` y `Long` dentro de `JpaRepository`?
4. ¿Por qué no necesitamos escribir manualmente la implementación de `findByCodigo`?
5. ¿Este componente debería contener las reglas de negocio de las reservas? ¿Por qué?

Exactitud 2/4 · Razonamiento 3/3 · Aplicación 3/3

En el chat original recibiste 8/10. El desglose adapta esa nota a la rúbrica del cuaderno. Identificaste el Repository, explicaste qué operaciones de persistencia se reutilizan, reconociste Long como tipo del ID y ubicaste las reglas de negocio fuera del repositorio. Al hablar del «where», anticipaste que se buscarían los equipos cuyo código coincida con el valor recibido. El Repository proporciona acceso a datos. Un middleware intercepta solicitudes. Equipo es la Entity que JPA persiste. Un DTO como EquipoResponse transporta datos. Spring Data JPA deriva findByCodigo del atributo Java codigo, aunque el mapeo le asigne otro nombre de columna. Esa lectura consulta la base de datos y no realiza un HTTP GET. Los métodos por código eran ejemplos del ejercicio original.

## MVC-A3 · ComponenteB recibe datos por constructor. En crear, construye un Equipo con los datos de entrada, convierte activo con entrada.activo() ? 1 : 0, llama a datos.save(equipo) y devuelve un EquipoResponse. ¿Qué tipo de componente reconocés? Justificá tu identificación siguiendo un alta con activo = false hasta la respuesta.

entrevista · Explicado sin ayuda


### Intento 1 · 2026-12-01T13:41:06.578Z

entrevista · Sin pista · 7/10

> Bueno, esto yo veo que es un service que es de la capa de negocio, que es la que hace las transacciones para obtener los datos. Entonces es una capa intermedia la cual la llama el controller. El controller es accesado por un request. Luego este controller llama a este método de crear del service, el cual pues recibe un body o ese crear equipo request. Es el body que se envía del controller para crear el objeto que se necesita para en este caso crear un equipo. Entonces al momento de hacer un .save, ya habiendo creado la entidad de equipo que se manda por parámetro a ese save, lo que él hace es ir, pues pasa por la capa de acceso de datos que sería el equipo repository, donde está ese método guardado, digamos ese método que tiene el JPA. Y después cuando obtiene la respuesta se toman los datos del equipo para pasárselos al controller. Y así pues hacer lo que se necesite con ese dato, agregarlo a la lista, mostrarlo de alguna forma, ¿verdad? Básicamente eso es

Exactitud 3/4 · Razonamiento 3/3 · Aplicación 1/3

Identificaste EquipoService y seguiste correctamente el flujo: el controlador convierte el cuerpo HTTP en CrearEquipoRequest, el servicio construye la entidad y el repositorio recibe esa entidad en save. Faltó aplicar el ejemplo de activo = false y nombrar el DTO de salida. Para el proyector, save recibe un Equipo con activo = 0. El controlador recibe un EquipoResponse con el ID generado y activo = false. En este método, el servicio coordina el alta y el mapeo. La llamada a save ejecuta la operación de persistencia y EquipoService.crear carece de una anotación @Transactional propia.

