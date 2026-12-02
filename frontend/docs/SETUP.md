# Arrancar y comprobar el frontend

Usá **Node 24 LTS actualizado** y **pnpm**. Abrí la terminal en `frontend/`. Para navegar con datos necesitás una API en `http://127.0.0.1:8080`; para lint, test y build no hace falta.

1. **Instalá lo que fija el lockfile** y comprobá el proyecto:

   ```sh
   node --version
   pnpm --version
   pnpm install --frozen-lockfile
   pnpm lint
   node --test tests/api.test.mjs
   pnpm build
   ```

   Se espera lint sin errores, la prueba del manejo de errores aprobada y la compilación en `dist/`. La prueba usa el runner de Node e importa TypeScript directamente.

2. **Arrancá Vite:** `pnpm dev`. Abrí `http://localhost:5174/#equipos` (si el puerto está ocupado, usá la URL que imprime Vite). Deberías ver el inventario o su estado vacío.
3. **Comprobá el proxy:** abrí `http://localhost:5174/api/equipos?page=0&size=1`. Debe devolver JSON con `equipos` y `totalElements`. Si falla, probá la misma ruta en `http://127.0.0.1:8080`: si también falla, revisá el backend; si solo falla en Vite, revisá `server.proxy` en `vite.config.ts` y el puerto elegido. `Ctrl+C` detiene Vite.

## Instalar las skills en otro frontend

En este proyecto ya están instaladas. Para llevarlas a otro, copiá las **carpetas completas** de `.claude/skills/` a `.claude/skills/` del destino, junto a su `package.json`:

| Carpeta | Cuándo usarla | Requisito adicional |
|---|---|---|
| `react-vistas/` | Crear una sección con listado, formulario y API | Ninguno |
| [`impeccable/`](https://github.com/pbakaus/impeccable) | Diseñar o revisar una interfaz existente | El lanzador descarga el motor en el primer uso si no está instalado. |
| [`ui-ux-pro-max/`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Consultar pautas de UX, accesibilidad y stacks | Python 3 para consultar los datos incluidos. |

Abrí Claude Code u OpenCode **desde la raíz del frontend de destino** y pedile, por ejemplo: «Usá `react-vistas` para agregar una vista paginada de salas». Para comprobar las dos herramientas de diseño desde esa misma carpeta, en Windows:

```powershell
.\.claude\skills\impeccable\scripts\impeccable.cmd engine-probe
python -B .claude/skills/ui-ux-pro-max/scripts/search.py "keyboard focus" --domain ux --max-results 1
```

La primera imprime la versión del motor; la segunda, una pauta del catálogo. En macOS/Linux usá `sh .claude/skills/impeccable/scripts/impeccable engine-probe` y `python3`. Si un ejemplo de Impeccable dice `.agents/skills/impeccable/`, usá `.claude/skills/impeccable/` en esta instalación. No hay que agregar las skills a las dependencias de la app.
