# Crear otro frontend con el patrón de CampusReserva

Objetivo: una vista `#equipos` que consulte `/api/equipos` y permita editar desde un formulario. Cambiá esos dos nombres y el DTO para otro dominio.

1. **Prepará la base React + TypeScript.** En un directorio padre ejecutá `pnpm create vite mi-frontend --template react-ts` y entrá en `mi-frontend/`. Para reproducir las versiones de este proyecto usá sus [package.json](../package.json) y [pnpm-lock.yaml](../pnpm-lock.yaml) como par; podés cambiar el `name` al del nuevo proyecto. Conservá también `tsconfig*.json` y `eslint.config.js` de la referencia. Instalá con `pnpm install --frozen-lockfile`. React y React DOM son las dependencias de ejecución; Vite, su plugin de React, TypeScript, tipos y ESLint son de desarrollo.
2. **Apuntá al backend de desarrollo.** En `vite.config.ts`:

   ```ts
   import { defineConfig } from "vite";
   import react from "@vitejs/plugin-react";

   export default defineConfig({
     plugins: [react()],
     server: { proxy: { "/api": "http://127.0.0.1:8080" } },
   });
   ```

   El script `dev` de referencia es `vite --port 5174`. Usá `fetch("/api/equipos")` en los componentes; si movés la API, cambiá el destino del proxy. Al publicar `dist/`, el servidor que lo sirve debe enrutar `/api` al backend. El frontend no usa credenciales de Oracle.
3. **Armá la vista en `src/`.** Usá `main.tsx` para montar `App` e importar `styles.css`. No hace falta un router para estas secciones: en `App.tsx` asociá `#equipos` con `<Inventario />`, escuchá `hashchange` para los botones Atrás/Adelante y marcá la sección activa con `aria-current="page"`.
4. **Conectá lista y formulario.** El contrato de referencia devuelve `{ equipos, page, size, totalElements, totalPages }`. En `Inventario.tsx` pedí `?page=0&size=10`, mostrá carga/error/vacío/lista y pasá el índice a `Paginacion.tsx`. En `EquipoForm.tsx` enviá `{ codigo, nombre, activo }` por POST en alta o PUT en edición. Ante fallo, interpretá la respuesta con `mensajeError` de `api.ts`; ante éxito, cerrá el formulario, devolvé el foco y recargá la lista. La [skill de vistas](../.claude/skills/react-vistas/SKILL.md) detalla el flujo.
5. **Probá de extremo a extremo.** Si reutilizás `src/api.ts`, copiá también [`tests/api.test.mjs`](../tests/api.test.mjs). Ejecutá los comandos de [SETUP](SETUP.md) y abrí directamente `/#equipos`. En una API de desarrollo, creá un registro, editalo, recargá la página y comprobá el nuevo valor. Navegá con Tab; al cerrar el formulario, el foco debe volver al botón que lo abrió. Con la API detenida, verificá el error y el botón de reintento.

**Para llevarte el kit:** copiá `.claude/skills/`, `AGENTS.md`, `CLAUDE.md` y `docs/` a la raíz del nuevo frontend. Adaptá las referencias a las vistas y endpoints del destino. `node_modules/` y `dist/` se regeneran con pnpm.
