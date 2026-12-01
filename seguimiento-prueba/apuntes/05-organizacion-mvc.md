# Organización y MVC

Responsabilidades de las capas

**Código del proyecto** · reserva/ReservaController.java · reserva/ReservaService.java

**escrito** · —/10 · 0/2 preguntas calificadas

**entrevista** · 7,5/10 · 2/3 preguntas calificadas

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

entrevista · Pendiente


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

