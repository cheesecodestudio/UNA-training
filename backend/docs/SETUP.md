# Arrancar y comprobar el backend

Necesitás **JDK 21**, una instancia Oracle accesible y un usuario con esquema de desarrollo. Abrí PowerShell en `backend/` (donde está `mvnw.cmd`). Maven se descarga con el wrapper si hace falta. En macOS/Linux, sustituí `.\mvnw.cmd` por `sh ./mvnw`.

1. **Comprobá Java.** `.\mvnw.cmd -v` debe mostrar Java 21. Si usa otro JDK, corregí `JAVA_HOME`.
2. **Prepará el esquema una vez.** En SQL Developer o SQLcl, conectate con el usuario de la aplicación y ejecutá [`db scripts/tables.sql`](../../db%20scripts/tables.sql) **en un esquema vacío**. Si ya existe, comprobá que contiene `USUARIO`, `EQUIPO` y `RESERVA`. Hibernate usa `ddl-auto=validate`: verifica las tablas, no las crea. No necesitás datos iniciales. `Paso 2.sql` es un ejercicio con IDs fijos y borrados; no es parte del arranque.
3. **Configurá `backend/.env`.** Si ya existe, conservá sus valores. Para una instalación nueva, creá el archivo junto al POM (sin comillas ni `export`) y sustituí los ejemplos por tus datos. `FREEPDB1` representa el nombre del servicio de tu instalación:

   ```properties
   DB_URL=jdbc:oracle:thin:@//localhost:1521/FREEPDB1
   DB_USER=usuario_de_desarrollo
   DB_PASSWORD=tu_clave_local
   ```

4. **Probá y arrancá.** Ejecutá en orden:

   ```powershell
   .\mvnw.cmd test
   .\mvnw.cmd spring-boot:run
   ```

   El primer comando debe terminar en `BUILD SUCCESS`; `contextLoads` necesita Oracle y el esquema. El segundo deja el servidor en primer plano.

5. **Comprobá HTTP y la lectura de Oracle.** En otra terminal:

   ```powershell
   curl.exe -i "http://127.0.0.1:8080/api/equipos?page=0&size=1"
   ```

   Esperá `200` y JSON con `equipos`, `page`, `size`, `totalElements` y `totalPages`. `equipos: []` es correcto en un esquema nuevo. En macOS/Linux usá `curl`. Para detener el servidor, `Ctrl+C`.

**Si falla:** un error de importación de `.env` apunta al archivo o al directorio de trabajo; `ORA-12541` indica que no hay un listener accesible en el host y puerto de `DB_URL`; `ORA-12514` apunta al nombre de servicio; `ORA-01017`, a las credenciales. Para `Schema-validation: missing table`, revisá el esquema seleccionado y su DDL.

Sin Oracle podés comprobar la compilación con `.\mvnw.cmd -DskipTests package`; la conexión y la API se verifican en los pasos 4 y 5. Para reproducir el backend en otro proyecto, seguí la [guía manual](GUIDE.md).
