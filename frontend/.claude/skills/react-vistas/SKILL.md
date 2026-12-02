---
name: react-vistas
description: Usar al crear vistas React + TypeScript con Vite, listados paginados, formularios de alta y edición o navegación por hash. También para configurar pnpm, el proxy de desarrollo y replicar los patrones de vistas de CampusReserva en otro frontend.
---

# Construir una vista conectada a la API

Partí del `package.json` del proyecto. Para un entorno nuevo seguí `docs/GUIDE.md`; para instalar lo que fija el lockfile y comprobar el proxy, `docs/SETUP.md`. En CampusReserva las referencias son `src/App.tsx`, `src/Inventario.tsx` y `src/EquipoForm.tsx`. En otro proyecto sustituí el recurso y los campos por el contrato real.

1. **Acordá los datos antes de dibujar.** Anotá endpoint, clave de la colección, campos del DTO, estados HTTP y base del índice de página. Ejemplo: `GET /api/equipos?page=0&size=10` devuelve `equipos`, `totalElements` y `totalPages` además de `page` y `size`. Modelá los datos consumidos con tipos de TypeScript.
2. **Conectá la sección.** Agregá la clave y el título a `secciones`, resolvé su hash en `seccionActual` y renderizá el componente en `App.tsx`. Conservá la navegación con historial, el enlace «Saltar al contenido», el título de página y el foco de `<main>` al cambiar de sección.
3. **Dejá que el listado controle la página.** Usá estado local y `fetch` con rutas relativas `/api/...`. En el efecto que depende de página/filtros/revisión, creá un `AbortController`, pasá su `signal` y abortá en la limpieza. Ignorá respuestas canceladas. Renderizá carga, fallo con reintento, vacío con una acción y lista con claves estables. Reutilizá `Paginacion` si aplica; tras borrar el último elemento de una página, retrocedé a la última válida.
4. **Separá el formulario de la lista.** Recibí el registro o `null` y callbacks de guardado y cierre. Usá un `label` por control y validá longitudes y campos obligatorios según el DTO. Enviá JSON con `Content-Type: application/json`, POST para crear o PUT por ID para editar. Deshabilitá un segundo envío mientras se guarda y conservá los valores si falla. Pedí confirmación antes de descartar cambios o borrar un registro.
5. **Propagá el resultado.** Comprobá `response.ok` y usá `mensajeError(response, alternativa)` para los errores JSON y sin JSON. No intentes parsear un DELETE exitoso sin cuerpo. Tras una escritura correcta, avisá con `role="status"`, devolvé el foco y refrescá solo los datos afectados. Para una lista dependiente en otra sección, `App.tsx` muestra el contador `revisionEquipos`.
6. **Comprobá el comportamiento.** Usá las clases existentes en `src/styles.css`. Probá la URL directa, Atrás/Adelante, carga/vacío/error, alta/edición y teclado. Corré lint, el test de `api.ts` y build como en SETUP. Para decisiones visuales o una revisión de accesibilidad, consultá las skills locales `impeccable` y `ui-ux-pro-max`.
