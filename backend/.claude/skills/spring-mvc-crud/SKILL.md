---
name: spring-mvc-crud
description: Usar para configurar una API Spring Boot con Oracle o implementar un CRUD REST por recurso con Spring MVC, entidades JPA, repositorios, servicios, validación, DTOs y paginación. También para replicar la estructura de CampusReserva en otro backend.
---

# De una tabla Oracle a un CRUD REST

Trabajá desde la carpeta con `pom.xml`. Si el proyecto está vacío, empezá por `docs/GUIDE.md`; si falta conexión o el contexto de Spring no arranca, seguí `docs/SETUP.md`. En CampusReserva el ejemplo completo está bajo `src/main/java/cr/ac/practica/campusreserva/equipo/`. En otro proyecto buscá el paquete de `@SpringBootApplication` y el recurso comparable.

1. **Fijá el contrato.** Anotá ruta plural, campos permitidos en alta/edición, campos públicos de respuesta, restricciones de la tabla y errores que espera el cliente. Para equipos, `codigo` tiene máximo 30 caracteres, `nombre` 120 y `activo` se expone como booleano aunque Oracle almacene 0/1.
2. **Creá `<paquete-base>/<recurso>/`.** Colocá ahí entidad, `Repository`, `Service`, `Controller` y el subpaquete `dto/`. Este backend usa Spring MVC para servir JSON; no requiere plantillas HTML ni carpetas globales por capa.
3. **Mapeá la tabla.** Usá `jakarta.persistence`: `@Entity`, `@Table`, constructor sin argumentos protegido, `@Id` y `@GeneratedValue(strategy = IDENTITY)` cuando la columna sea identity. Hacé coincidir nombres, tipos, nulabilidad y claves foráneas con el DDL. En `reserva/Reserva.java` hay un ejemplo de relaciones. Conservá `ddl-auto=validate`; una entidad nueva requiere su tabla en el esquema.
4. **Separá persistencia y contrato.** Extendé `JpaRepository<Entidad, Long>` si el ID es `Long`. En `dto/` definí records para request, response y, si hay listado, página. Validá texto con `@NotBlank` y `@Size`; si debés distinguir «ausente» de `false`, usá `@NotNull Boolean` en el request. No expongas la entidad JPA como respuesta.
5. **Escribí el servicio.** Inyectá el repositorio por constructor. Para detalle, edición y borrado, resolvé el ID o lanzá la excepción de recurso inexistente. Convertí entidad a DTO dentro del servicio. Usá `@Transactional` cuando una regla dependa de varias lecturas/escrituras; si hay concurrencia, mirá cómo `reserva/ReservaService.java` bloquea el equipo antes de comprobar solapamientos. Para listados usá `PageRequest`, página desde 0 y orden estable; en endpoints nuevos limitá `size` y los campos admitidos para ordenar.
6. **Conectá HTTP.** Un `@RestController` con `@RequestMapping("/api/<plural>")` delega en el servicio. Exponé `POST` y `GET` de colección, y `GET`, `PUT`, `DELETE` por `/{id}`. Aplicá `@Valid @RequestBody` a las entradas que deban validarse, también en edición. Conservá los estados y la forma del JSON si ya hay consumidores. Centralizá 404 y conflictos de integridad (409) en el advice; no devuelvas SQL ni trazas.
7. **Verificá por HTTP.** Para un recurso nuevo, ejecutá la secuencia alta → detalle → edición → borrado → 404 con el ID creado, más una entrada inválida. Para una ampliación, verificá el comportamiento nuevo y el del cliente existente. Un `contextLoads` verde solo comprueba que el contexto arranca.

**Ejemplo de resultado:** `GET /api/equipos?page=0&size=10` devuelve `{"equipos":[],"page":0,"size":10,"totalElements":0,"totalPages":0}` en un esquema vacío. Cambiá la clave `equipos` de común acuerdo con el cliente al portar el patrón.
