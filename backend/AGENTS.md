# CampusReserva · backend

Trabajá desde la carpeta que contiene `pom.xml`. Para levantar esta API, seguí [SETUP](docs/SETUP.md); para construir otra con el mismo patrón, seguí [GUIDE](docs/GUIDE.md).

## Dónde hacer un cambio

- Java 21, Spring Boot MVC, Maven Wrapper y Oracle. El [POM](pom.xml) fija las dependencias; [application.properties](src/main/resources/application.properties) importa `.env` desde el directorio de trabajo. Usá valores ficticios en documentación y ejemplos.
- Bajo `src/main/java/cr/ac/practica/campusreserva/` cada recurso tiene su paquete: `equipo/`, `usuario/`, `reserva/`. Entidad, repositorio, servicio y controlador viven juntos; los contratos JSON son records en `dto/`. Para agregar o cambiar un recurso, usá la skill [spring-mvc-crud](.claude/skills/spring-mvc-crud/SKILL.md).
- Tomá `equipo/` como ejemplo de CRUD y `reserva/ReservaService.java` como ejemplo de operación transaccional entre entidades. `reporte/ReporteJdbcDao.java` resuelve informes con SQL; no hace falta un DAO adicional para un CRUD JPA.
- El controlador traduce HTTP, el servicio decide las reglas y arma los DTOs. Conservá nombres, tipos, paginación y estados HTTP usados por los clientes. Traducí errores en `error/ApiExceptionHandler.java`.
- Cerrá con `.\mvnw.cmd test` contra un esquema de desarrollo y una consulta a la ruta afectada. El test existente carga el contexto; un cambio de reglas requiere comprobar también el caso válido y el rechazo esperado.

## Orquestación

1. **Claude Opus planifica.** Entrega al implementador el objetivo, contrato HTTP, cambios de esquema si corresponden, archivos afectados, orden de implementación y criterios de aceptación verificables.
2. **OpenCode con GPT‑6.2 Sol implementa** (`openai/gpt-6.2-sol`). Recibe ese plan, aplica los cambios y devuelve archivos modificados, pruebas ejecutadas, resultados y bloqueos.
3. **Si OpenCode con modelos GPT no está disponible**, asigná a **Claude Haiku** tareas sencillas y repetitivas (p. ej., replicar DTOs ya definidos) y a **Claude Sonnet** tareas más complejas (p. ej., relaciones, transacciones o cambios de contrato). Usan el mismo plan y los mismos criterios.
