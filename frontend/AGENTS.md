# CampusReserva · frontend

Trabajá desde la carpeta que contiene `package.json`. Para correr esta aplicación, seguí [SETUP](docs/SETUP.md); para armar otra con el mismo patrón, seguí [GUIDE](docs/GUIDE.md).

## Dónde hacer un cambio

- React + TypeScript + Vite, con pnpm y CSS en `src/styles.css`. Consultá `package.json` y conservá `pnpm-lock.yaml` al instalar.
- [App.tsx](src/App.tsx) relaciona hash, sección y navegación. Para agregar una vista, usá [react-vistas](.claude/skills/react-vistas/SKILL.md). El par [Inventario.tsx](src/Inventario.tsx) / [EquipoForm.tsx](src/EquipoForm.tsx) muestra el flujo completo de lista y edición.
- Consumí rutas relativas `/api/...`. `vite.config.ts` configura el proxy de desarrollo. Reutilizá `src/api.ts` para interpretar errores y `src/Paginacion.tsx` para avanzar entre páginas.
- Conservá navegación con teclado, foco al cerrar formularios y estados de carga, vacío, error y éxito. Para revisar o pulir una vista usá [impeccable](.claude/skills/impeccable/SKILL.md); para consultar pautas concretas de diseño, accesibilidad o React, [ui-ux-pro-max](.claude/skills/ui-ux-pro-max/SKILL.md).
- Cerrá con `pnpm lint`, `node --test tests/api.test.mjs` y `pnpm build`. Si cambiaste una vista, abrila por su hash y probá la interacción afectada con teclado y con el backend conectado.

## Orquestación

1. **Claude Opus planifica.** Entrega al implementador el flujo de usuario, contrato de la API, archivos afectados, estados de la vista, orden de implementación y criterios de aceptación verificables.
2. **OpenCode con GPT‑6.2 Sol implementa** (`openai/gpt-6.2-sol`). Recibe ese plan, aplica los cambios y devuelve archivos modificados, pruebas ejecutadas, resultados y bloqueos.
3. **Si OpenCode con modelos GPT no está disponible**, asigná a **Claude Haiku** tareas sencillas y repetitivas (p. ej., etiquetas o campos ya definidos) y a **Claude Sonnet** tareas más complejas (p. ej., sincronizar vistas o resolver interacciones asíncronas). Usan el mismo plan y los mismos criterios.
