import { useState, type FormEvent } from "react";
import type { Equipo } from "./App";
import { mensajeError } from "./api";

export default function EquipoForm({
  equipo,
  onGuardado,
  onDescartar,
}: {
  equipo: Equipo | null;
  onGuardado: (equipo: Equipo) => void;
  onDescartar: () => void;
}) {
  const [codigo, setCodigo] = useState(equipo?.codigo ?? "");
  const [nombre, setNombre] = useState(equipo?.nombre ?? "");
  const [activo, setActivo] = useState(equipo?.activo ?? true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editando = equipo !== null;
  const cambios = codigo !== (equipo?.codigo ?? "") ||
    nombre !== (equipo?.nombre ?? "") || activo !== (equipo?.activo ?? true);

  async function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setError(null);
    try {
      const response = await fetch(editando ? `/api/equipos/${equipo.id}` : "/api/equipos", {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: codigo.trim(), nombre: nombre.trim(), activo }),
      });
      if (!response.ok) throw new Error(await mensajeError(response, editando ? "No se pudo actualizar el equipo" : "No se pudo crear el equipo"));
      onGuardado(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error al guardar el equipo.");
    } finally {
      setGuardando(false);
    }
  }

  function descartar() {
    if (cambios && !window.confirm("¿Descartar los cambios sin guardar?")) return;
    onDescartar();
  }

  return (
    <section className="form-panel">
      <h2>{editando ? `Editar ${equipo.codigo}` : "Nuevo equipo"}</h2>
      <form className="form-grid" onSubmit={guardar}>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div>
          <label htmlFor="equipo-codigo">Código</label>
          <input id="equipo-codigo" name="codigo" autoFocus required disabled={guardando} pattern=".*\S.*" maxLength={30}
            value={codigo} onChange={(event) => setCodigo(event.target.value)} />
        </div>
        <div>
          <label htmlFor="equipo-nombre">Nombre</label>
          <input id="equipo-nombre" name="nombre" autoComplete="off" required disabled={guardando} pattern=".*\S.*" maxLength={120}
            value={nombre} onChange={(event) => setNombre(event.target.value)} />
        </div>
        <div>
          <label htmlFor="equipo-activo">Activo</label>
          <input id="equipo-activo" name="activo" type="checkbox" disabled={guardando} checked={activo}
            onChange={(event) => setActivo(event.target.checked)} />
        </div>
        <div className="form-actions">
          <button className="primary" type="submit" disabled={guardando}>
            {guardando ? "Guardando…" : editando ? "Guardar cambios" : "Crear equipo"}
          </button>
          <button className="secondary" type="button" disabled={guardando} onClick={descartar}>
            {cambios ? "Descartar cambios" : "Cerrar"}
          </button>
        </div>
      </form>
    </section>
  );
}
