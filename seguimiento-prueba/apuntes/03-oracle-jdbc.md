# Oracle y JDBC

Restricciones, transacciones y reportes

**Código del proyecto** · db scripts/tables.sql · reporte/ReporteJdbcDao.java

**escrito** · 10/10 · 3/3 preguntas calificadas

**entrevista** · 9,1/10 · 7/7 preguntas calificadas

Ronda 1 · 3/3 aciertos · 10/10

## BD-E1 · Un equipo sin reservas coincide con cero filas derechas. Con el LEFT JOIN del reporte, ¿qué devuelve COUNT(r.id) para ese equipo?

escrito · Acierto sin pista

- A. Una fila con total 1
- B. Ninguna fila
- C. Una fila con total 0
- D. Un error de integridad

### Intento 1 · 2026-12-02T02:31:01.127Z

escrito · Sin pista · 10/10

> Una fila con total 0

Ronda 1 · Acierto · Correcta: Una fila con total 0

Correcta: Una fila con total 0. El equipo se conserva, r.id queda NULL y COUNT(r.id) cuenta valores no nulos.

## BD-E2 · Para el equipo 22 existe 10:00–11:00. ¿Qué intervalo futuro podría comenzar justo al terminar esa reserva?

escrito · Acierto sin pista

- A. 09:50–10:10
- B. 11:00–12:00
- C. 09:00–10:30
- D. 10:30–10:45

### Intento 1 · 2026-12-02T02:32:14.269Z

escrito · Sin pista · 10/10

> 11:00–12:00

Ronda 1 · Acierto · Correcta: 11:00–12:00

Correcta: 11:00–12:00. A las 11:00 el inicio nuevo es igual al fin existente. Los intervalos contiguos son compatibles.

## BD-E3 · Con autocommit desactivado, confirmaste A; después insertaste B y ejecutaste ROLLBACK. ¿Qué queda?

escrito · Acierto sin pista

- A. Solo A
- B. Solo B
- C. A y B
- D. Ninguna fila

### Intento 1 · 2026-12-02T02:30:09.982Z

escrito · Sin pista · 10/10

> Solo A

Ronda 1 · Acierto · Correcta: Solo A

Correcta: Solo A. ROLLBACK revierte la transacción pendiente. El COMMIT anterior hizo persistente A.

## BD-01 · Compará LEFT JOIN e INNER JOIN en el reporte. Predecí el resultado para un equipo sin reservas y otro con dos, y explicá COUNT(r.id).

entrevista · En práctica


### Intento 1 · 2026-11-30

antecedente · Ayuda sin registrar · Sin nota

> Si hiciera un inner join aparecerían reservas sin equipo, porque puede darse el caso de que un equipo haya sido reservado. La reserva queda como historial y yo podría eliminar ese equipo. Y cuando elimine ese equipo va a aparecer como que hay un equipo nulo con X cantidad de reservas. Entonces por eso se hace un left join para que sea las reservas que tenga cada uno de los equipos

Identificaste que el reporte parte de equipos. INNER JOIN exige una coincidencia y la FK impide borrar un equipo referenciado.

### Intento 2 · 2026-12-02T02:34:12.969Z

entrevista · Sin pista · 6/10

> Ok, con el inner join al hacer un inner join tiene que cumplir que ambos lados tengan datos. En el caso de equipo A no tiene reservas en la tabla de reservas. Entonces al momento de hacer esa comparación no va a aparecer el equipo A. Solo va a aparecer el equipo B porque tiene equipo y aparece en reservas. Entonces al momento de hacer el group by solo va a aparecer el equipo B

Consigna de la variante: El equipo A no tiene reservas y B tiene dos reservas activas dentro del rango. Conservamos los filtros del reporte. ¿Qué filas llegan a GROUP BY con LEFT JOIN e INNER JOIN y qué cuenta COUNT(r.id)?

Exactitud 2/4 · Razonamiento 2/3 · Aplicación 2/3

Explicaste correctamente que INNER JOIN elimina A y deja a B como único grupo. Faltó comparar con LEFT JOIN y dar ambos conteos. Antes de agrupar, INNER JOIN deja dos filas de B. LEFT JOIN añade una fila de A con r.id NULL. COUNT(r.id) ignora NULL y cuenta las dos reservas de B.

**Reservas activas en el rango**

| Equipo | Reserva que coincide | COUNT(r.id) |
| --- | --- | --- |
| Proyector | R-12, activa | 1 |
| Micrófono | NULL | 0 |

Para practicar: Un equipo C solo tiene una reserva cancelada y D tiene tres activas dentro del rango. El filtro ACTIVA sigue en ON. ¿Qué filas y conteos devuelve cada versión, LEFT JOIN e INNER JOIN?

### Intento 3 · 2026-12-02T02:41:17.612Z

entrevista · Con pista · 10/10

> Bueno, con el problema que planteas sería algo así. Si hacemos un inner join con estos datos y este filtro, lo que va a pasar es que al momento de hacer el inner join, el C no va a tener ningún valor porque tiene que estar activo. Y C lo que tiene es una reserva cancelada. Entonces va a ser un dato que no retorna nada. La de equipo C no va a retornar una fila al momento de hacer el group by porque ese dato o esa fila no se retornó. Y el D sí, porque D va a tener, este, bueno tiene un equipo con tres reservas activas. Entonces va a devolver tres filas. Entonces al momento de hacer el group by va a mostrar B con C, perdón, D con tres, con un valor de tres, que son las tres reservas. Ahora, si lo hacemos con un left, lo que sucede es que encuentra un equipo que es el lado de la izquierda de la consulta. Y al hacer el join con reservas, a C le van a aparecer datos nulos porque no cumple, o sea tiene una reserva pero está cancelada. Entonces el filtro de estado lo va a quitar y bueno va a decir que A, pero va a mostrar una fila donde va a decir que C tiene una reserva nula o que tiene un ID nulo. Y D va a seguir igual, va a tener los tres activos. Entonces va a mostrar C cero y D tres

Consigna de la variante: Un equipo C solo tiene una reserva cancelada y D tiene tres activas dentro del rango. El filtro ACTIVA sigue en ON. ¿Qué filas y conteos devuelve cada versión, LEFT JOIN e INNER JOIN?

Exactitud 4/4 · Razonamiento 3/3 · Aplicación 3/3

Identificaste las filas que llegan a GROUP BY en ambas consultas. INNER JOIN deja solo D con 3. LEFT JOIN conserva C con r.id NULL, que COUNT(r.id) ignora, y devuelve C con 0 y D con 3. La fila con NULL representa al equipo sin una reserva activa que coincida con ON. Se registró la ayuda visual previa.

## BD-02 · Mové mentalmente r.estado = 'ACTIVA' de ON a WHERE. ¿Qué filas se pierden? Ilustralo con un equipo sin reservas y uno con una cancelada.

entrevista · En práctica


### Intento 1 · 2026-12-01T15:42:10.871Z

entrevista · Sin pista · 4/10

> Bueno, para el caso del ON mostraría el equipo A y el equipo B con 0. y para el caso en el que se mueve a un WHERE, pienso que igual quedarían 0 las dos.

Consigna de la variante: El equipo A nunca tuvo reservas y B solo tiene una reserva cancelada dentro del rango. ¿Aparece cada equipo y cuánto da COUNT(r.id) con el filtro de estado en ON o en WHERE?

Exactitud 2/4 · Razonamiento 0/3 · Aplicación 2/3

Acertaste con ON: ambos equipos se conservan y COUNT(r.id) da 0. Al mover el estado a WHERE, A tiene r.estado NULL y la comparación con ACTIVA devuelve UNKNOWN. B tiene estado CANCELADA y la comparación es falsa. WHERE solo conserva TRUE, así que desaparecen los dos equipos antes de agrupar.

**Reservas activas en el rango**

| Equipo | Reserva que coincide | COUNT(r.id) |
| --- | --- | --- |
| Proyector | R-12, activa | 1 |
| Micrófono | NULL | 0 |

Para practicar: Un equipo C tiene una reserva activa y otra cancelada. Un equipo D tiene solo una cancelada. Las tres reservas están dentro del rango. ¿Qué filas y conteos devuelve el reporte con el filtro en ON y con el filtro en WHERE? Justificá qué le pasa a D.

### Intento 2 · 2026-12-01T16:09:09.462Z

entrevista · Con pista · 4/10

> Bueno, en este caso sí quedaría igual porque hay al menos una reserva, ya sea activa o cancelada. Y entonces el equipo C mostraría el equipo C en ON mostraría una reserva activa, que tiene una reserva. Y el equipo D aparecería pero con cero

Consigna de la variante: Un equipo C tiene una reserva activa y otra cancelada. Un equipo D tiene solo una cancelada. Las tres reservas están dentro del rango. ¿Qué filas y conteos devuelve el reporte con el filtro en ON y con el filtro en WHERE? Justificá qué le pasa a D.

Exactitud 2/4 · Razonamiento 0/3 · Aplicación 2/3

Acertaste con ON: C aparece con 1 y D con 0. Con WHERE, C conserva su fila activa y sigue con 1. La única fila de D tiene estado CANCELADA y WHERE la elimina antes de agrupar, por lo que D desaparece. Se registró ayuda por el refuerzo visual previo.

**Reservas activas en el rango**

| Equipo | Reserva que coincide | COUNT(r.id) |
| --- | --- | --- |
| Proyector | R-12, activa | 1 |
| Micrófono | NULL | 0 |

Para practicar: En un reporte con el filtro ACTIVA en WHERE, el equipo E solo tiene una reserva cancelada. Justo antes de GROUP BY, ¿cuántas filas quedan para E y cómo se ve eso en el resultado del reporte?

### Intento 3 · 2026-12-01T16:17:15.282Z

entrevista · Con pista · 10/10

> Ya, ya, ya comprendí. Entonces es con el on él aunque den nulo o no tenga reservas igual muestra el group by porque o esa fila porque en el on tiene el equipo y va a tener cero reservas. Pero ya está en el left join con el on. En cambio con el where cuando sí se encuentra el valor, se encuentra el equipo con una reserva cancelada. Va bien hasta ahí. Pero en el momento en que se topa con el where para que sea activo, ya no va a tener ninguna. Entonces al momento de agrupar, él ve que no tiene nada. Entonces no va a mostrar el esa fila porque ese equipo no tiene nada, entonces no hay nada que lo retenga a mostrarse. Si pudieras darme los SQL para comprobar que así es

Consigna de la variante: En un reporte con el filtro ACTIVA en WHERE, el equipo E solo tiene una reserva cancelada. Justo antes de GROUP BY, ¿cuántas filas quedan para E y cómo se ve eso en el resultado del reporte?

Exactitud 4/4 · Razonamiento 3/3 · Aplicación 3/3

Predijiste el resultado y explicaste el momento decisivo: WHERE elimina la única fila de E antes de GROUP BY. Con ON, el LEFT JOIN conserva la fila del equipo y el lado de la reserva queda en NULL, de modo que COUNT(r.id) devuelve 0. Se registró el refuerzo previo como ayuda.

## BD-03 · ¿Cómo identifica Oracle un duplicado de código en un INSERT o UPDATE? Distinguí restricción y código de error con un ejemplo.

entrevista · Aplicado sin ayuda


### Intento 1 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> Oracle no lo permite, y la restricción especifica es ORA-00001 Que por ser unique no deja crear un dato con el mismo valor en otra fila.

Reconociste el duplicado. ORA-00001 identifica el error y UQ_EQUIPO_CODIGO identifica la restricción.

### Intento 2 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> Si, tambien aplica al update

También se valida al modificar la fila.

### Intento 3 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> UQ es restriccion y ORA es error

Precisaste la distinción después de la devolución.

### Intento 4 · 2026-12-02T02:12:15.493Z

entrevista · Sin pista · 9/10

> Bueno, el hora cero cero cero uno lo que nos dice es que hubo un conflicto al momento de hacer alguna transacción. Y el código UQ equipo código lo que dice es que la validación de unique key es la que está el constraint de unique key, es el que está diciendo que hay un problema ahí al momento de crear la línea. Entonces esos dos podemos decir que se está haciendo una inserción. Lo que está fallando es que el código project 01 ya existe

Consigna de la variante: En CampusReserva ya existe un proyector con código PROY-01. Otro INSERT con ese código devuelve ORA-00001 y menciona UQ_EQUIPO_CODIGO. ¿Qué te dice cada nombre al diagnosticar el fallo?

Exactitud 3/4 · Razonamiento 3/3 · Aplicación 3/3

Distinguís la restricción concreta y detectás correctamente el código duplicado del caso. ORA-00001 identifica específicamente una violación de unicidad. UQ_EQUIPO_CODIGO identifica el UNIQUE sobre EQUIPO.codigo. El contexto de la operación indica que fue un INSERT; el mismo error también puede ocurrir en un UPDATE.

## BD-04 · Con autocommit desactivado, ¿qué pasa con el primer INSERT si el segundo falla? Mostrá el efecto de COMMIT y ROLLBACK.

entrevista · Aplicado sin ayuda


### Intento 1 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> No, porque se ejecutaron separados, entonces, el primero se inserta bien y el segundo no se inserta por la restriccion.

El primer cambio puede seguir pendiente hasta COMMIT o ROLLBACK.

### Intento 2 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> Si el autocommit no está habilitado se puede perder ese insert

Un rollback antes del commit revierte el primer cambio pendiente.

### Intento 3 · 2026-12-02T02:14:08.927Z

entrevista · Sin pista · 10/10

> Bueno, sí el autocommit está desactivado. Lo que pasaría es lo siguiente: si yo ejecuto commit, se va a guardar el equipo que se guardó, del equipo A se guardó. Y si ejecuto un rollback primero, como dio error, no se hizo la inserción del equipo B. Y entonces al hacer un rollback el equipo A desaparece porque no tiene autocommit Sí.

Consigna de la variante: En la misma conexión JDBC, con autocommit desactivado, INSERT A funciona e INSERT B falla con ORA-00001. ¿Qué pasa con A y qué queda guardado con COMMIT o ROLLBACK?

Exactitud 4/4 · Razonamiento 3/3 · Aplicación 3/3

Predijiste correctamente ambos caminos. El INSERT de B falla y A queda pendiente en la misma transacción. COMMIT confirma A. ROLLBACK antes de confirmar revierte A. En ambos caminos B queda fuera.

## BD-05 · Compará PK, UNIQUE y FK de EQUIPO con un ejemplo. ¿Qué ocurre al intentar modificar una clave referenciada?

entrevista · Aplicado sin ayuda


### Intento 1 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> ID funciona como primary key, es decir, la que se va a usar para relacionarse con otras tablas, en cambio codigo es un dato que vamos a usar y no queremos que se duplique ni relacionarlo porque puede cambiar, en cambio ID por más actualizaciones que se le haga a la fila va a seguir teniendo el mismo valor.

Identificaste la clave estable y el código de negocio. Una PK puede cambiar si las restricciones lo permiten.

### Intento 2 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> La restriccion de la fk dice que tiene que ser un valor existente en la otra tabla para poder relacionarlos y si no existe dicho id no puede crear la relacion.

La FK exige que el equipo referenciado exista.

### Intento 3 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> No, se puede modificar. Pero me surge una duda. Que pasa con las relaciones a ese primary key?

Con la FK inmediata del proyecto, una referencia existente impide dejar una fila hija huérfana.

### Intento 4 · 2026-12-02T02:18:59.924Z

entrevista · Sin pista · 8/10

> Bueno, en la llave primaria que de equipo, que es el ID, es un ID que se genera automáticamente. Entonces se podría forzar el cambio del ID y si no tuviera ninguna relación, yo pienso que se podría hacer el cambio, porque no hay ninguna relación con ese ID. En el momento que ya existen relaciones es donde entra la llave foránea. Como ya existe una relación hacia ese ID, no se puede hacer ese cambio al menos de que pueda existir un trigger que actualice primero todas las tablas que están relacionadas a él y ya luego por último actualizar el ID de ese equipo. ¿Verdad? Bueno, habría que hacer algo. ¿Se duplica y se cambia el código para que no esté duplicado por la protección del unique del código? Entonces habría que hacer como que cambiar el código del proyecto del equipo a project 01 test. Luego crear un duplicado de este con el código original que diga project 01 70 y después hacer las relaciones. Y bueno, sería muy complejo, ¿verdad? Entonces se podría hacer, pero lleva proceso

Consigna de la variante: EQUIPO tiene id = 7 y codigo = PROY-01. Una reserva referencia ese ID. Se intenta cambiarlo a 70, que está libre, dejando intacta la reserva. ¿Qué pasaría y qué protege cada restricción?

Exactitud 3/4 · Razonamiento 2/3 · Aplicación 3/3

Predijiste correctamente que la clave foránea frena el UPDATE e identificaste que UNIQUE protege el código. La clave primaria identifica cada equipo con un ID único y no nulo. La generación automática es una propiedad adicional de la columna. Cambiar primero la reserva a 70 también violaría la clave foránea mientras no exista ese equipo.

## BD-06 · Dado un UNIQUE hipotético sobre (equipo_id, inicio), explicá por qué permite algunos solapamientos y qué haría ReservaService con ellos.

entrevista · Aplicado sin ayuda


### Intento 1 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> Segun la tabla choca con A porque tienen el mismo equipo y la misma hora de inicio y unique dice que esos dos valores no se pueden repetir.

La combinación completa determina el duplicado en ese supuesto.

### Intento 2 · Fecha sin registrar

antecedente · Ayuda sin registrar · Sin nota

> Este unique no garantiza que hayan reservas cruzadas porque valida que no sean IGUALES, por ejemplo; en el caso de que exista una reserva del equipo 1 de 10 a 12, y alguien intenta reservar el equipo 1 de 11 a 13 ahí existe solapamiento y la restriccion de unique no aplica porque la hora de inicio es distinta

El ejemplo distingue duplicidad de solapamiento. El script tables.sql contiene un índice ordinario sobre el horario.

### Intento 3 · 2026-11-30

antecedente · Ayuda sin registrar · Sin nota

> Bueno, bueno, esto pasa porque la validación dice que las horas de inicio tienen que ser distintas. Y en efecto, son distintas. Una es a las 10 y la otra a las 10 y media. Entonces, aunque esté en medio del intervalo, es esa validación hace que se pueda crear directamente desde la base de datos, ¿verdad? O que no se valide ese choque.

Un UNIQUE hipotético permitiría inicios distintos. En el servicio, la consulta compara el inicio y el fin.

### Intento 4 · 2026-12-02T02:22:16.614Z

entrevista · Sin pista · 9/10

> Que si tuviéramos esa restricción de ese Unix de equipo ID inicio y tenemos esa reserva de 10 a 11 e intentamos otra solicitud de ese mismo equipo pero de diez y media a once y media. Si lo intentamos agregar desde la base de datos, ¿sería posible agregar esa nueva reservación? Ya que el unique lo que hace es combinar el equipo ID con la hora de inicio. Y en este caso equipo ID sería del, no sé, sería project 01. Y la hora sería 10, el que ya está guardado. Y el que se va a guardar nuevo sería project01 con diez y media. Entonces son diferentes. Sí se podría guardar esa segunda fila o ese segundo intento. La diferencia con utilizar la aplicación y que pase por reserva service es que reserva service lo que hace es hacer esta validación de rangos. Obtiene si hay un equipo que esté dentro de ese rango. Entonces le dice, no, usted no puede agregarse porque ya hay una reserva dentro de ese tiempo y habría solapamiento. Entonces el service lo que evita es eso, que exista ese solapamiento

Consigna de la variante: Con UNIQUE hipotético (equipo_id, inicio), el proyector 7 tiene una reserva activa de 10:00 a 11:00 y recibe otra solicitud de 10:30 a 11:30. ¿Qué decide la restricción, qué decide el servicio y qué recibe el cliente?

Exactitud 3/4 · Razonamiento 3/3 · Aplicación 3/3

Comparaste bien las claves y los rangos. Los pares (7, 10:00) y (7, 10:30) son distintos. El identificador de la clave foránea es 7, mientras PROY-01 es el código del equipo. El servicio detecta una reserva activa solapada, se detiene antes de save y el cliente recibe HTTP 409 con CONFLICTO_RESERVA.

## BD-07 · Elegí entre JDBC y Spring Data JPA para dos operaciones de CampusReserva. Explicá qué escribiste vos y cómo se arma el DTO del reporte.

entrevista · Aplicado sin ayuda


### Intento 1 · 2026-11-30

antecedente · Ayuda sin registrar · Sin nota

> Y en la dos lo que sucede aquí es que en Spring Data JPA lo que él utiliza es una estructura ya existente de Spring Boot para consultas repetitivas o consultas muy comunes, como lo puede ser crear una reserva, obtener todas las reservas. Esto lo puede hacer con esta data. Pero ¿cuándo debemos de usar JDBC? Bueno, cuando son consultas complejas, como la de reportes, porque es algo donde le estamos dando un intervalo y que traiga ciertos datos, no toda la tabla, sino ciertos datos. Entonces esa es la diferencia

JPA también admite consultas complejas. JDBC te da control explícito del SQL, los parámetros y el mapeo.

### Intento 2 · 2026-12-02T02:28:46.435Z

entrevista · Sin pista · 8/10

> Bueno, la, la diferencia es bastante notable. Cuando se usa Spring Data JPA, el repository extiende de JPA Repository y obtiene muchas de las funcionalidades que tiene este framework, que es para poder hacer saves, buscar todos los datos o obtener todos los datos, eliminar. Es menos el código que hay que hacer el desarrollador porque ya existen muchos métodos. En cambio, cuando hay que usar JDBC es para casos específicos de tal vez tablas que no existen en la base de datos, pero queremos retornar ciertos datos uniendo esas tablas o haciendo que esa tabla devuelva cierta información. Como por ejemplo el de uso equipo response es un dato nuevo, ¿verdad? Eso es casi como crear una tabla nueva, por decirlo así. No vamos a crear una tabla nueva solo para generar un reporte. Entonces este record lo que hace es devolver el ID del equipo, el nombre del equipo y el total de reservas que están relacionadas a ese equipo. Y entonces en la parte del código no necesitamos crear un service, sino crear un tipo de repository distinto, ya más personalizado, en el cual tenemos que agregar el script de SQL para saber qué es lo que queremos. Y ahí mismo crear un método que recibe las variables que estamos comparando, ¿verdad? En este caso son las fechas de cuándo inicia hasta cuándo termina el reporte o lo que se quiere ver, a ver si hay equipos ahí. Y con esto ejecutar un query específico que obtiene datos o columnas específicas. Y de ahí poder mostrar la información con este record. Entonces, resumiendo, JPA ayuda a resumir mucho el trabajo del desarrollador porque tiene muchas funcionalidades ya existentes que reducen mucho el trabajo de un CRUD. Y JDBC es algo más específico que esté buscando el desarrollador obtener en la base de datos

Consigna de la variante: ¿Qué usa CampusReserva para crear una reserva y para generar el reporte por equipo? Explicá qué escribe el desarrollador y cómo una fila termina en UsoEquipoResponse.

Exactitud 3/4 · Razonamiento 2/3 · Aplicación 3/3

Reconociste el CRUD de JpaRepository y describiste el SQL parametrizado y los tres campos del reporte. Crear una reserva usa ReservaRepository.save. ReporteJdbcDao vincula las fechas en un PreparedStatement y convierte cada fila del ResultSet en un UsoEquipoResponse. El record representa una fila del resultado. Tanto JDBC como JPA admiten consultas personalizadas, y la decisión de usar un servicio depende de las responsabilidades del caso de uso.

