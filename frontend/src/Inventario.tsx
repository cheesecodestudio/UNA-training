import { useEffect, useRef, useState } from "react";
import type { Equipo } from "./App";
import EquipoForm from "./EquipoForm";
import Paginacion from "./Paginacion";
import { mensajeError } from "./api";

type PaginaEquipos = { equipos: Equipo[]; totalPages: number; totalElements: number };

export default function Inventario({ onCambio }: { onCambio: () => void }) {
  const [pagina, setPagina] = useState(0);
  const [revision, setRevision] = useState(0);
  const [datos, setDatos] = useState<PaginaEquipos | null>(null);
  const [errorLista, setErrorLista] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [aviso, setAviso] = useState("");
  const [borrando, setBorrando] = useState<number | null>(null);
  // undefined: formulario cerrado; null: alta; Equipo: edición.
  const [edicion, setEdicion] = useState<Equipo | null>();
  const agregar = useRef<HTMLButtonElement>(null);
  const origen = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function cargar() {
      try {
        const r = await fetch(`/api/equipos?page=${pagina}&size=10`, { signal: controller.signal });
        if (!r.ok) throw new Error(await mensajeError(r, "No se pudo cargar el inventario"));
        const resultado: PaginaEquipos = await r.json();
        if (controller.signal.aborted) return;
        const ultima = Math.max(0, resultado.totalPages - 1);
        if (pagina > ultima) setPagina(ultima);
        else setDatos(resultado);
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorLista(err instanceof Error ? err.message : "No se pudo cargar el inventario.");
        }
      }
    }
    void cargar();
    return () => controller.abort();
  }, [pagina, revision]);

  function recargar() {
    setErrorLista("");
    setDatos(null);
    setRevision(v => v + 1);
  }

  function cerrar() {
    setEdicion(undefined);
    requestAnimationFrame(() => {
      const destino = origen.current?.isConnected ? origen.current : agregar.current;
      destino?.focus();
    });
  }

  async function eliminar(equipo: Equipo) {
    if (borrando !== null || !window.confirm(`¿Eliminar ${equipo.nombre} (${equipo.codigo}) del inventario?`)) return;
    setBorrando(equipo.id);
    setErrorAccion("");
    setAviso("");
    try {
      const r = await fetch(`/api/equipos/${equipo.id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await mensajeError(r, "No se pudo eliminar el equipo"));
      onCambio();
      setAviso(`Se eliminó ${equipo.nombre} (${equipo.codigo}).`);
      requestAnimationFrame(() => agregar.current?.focus());
      recargar();
    } catch (err) {
      setErrorAccion(err instanceof Error ? err.message : "No se pudo eliminar el equipo.");
    } finally {
      setBorrando(null);
    }
  }

  return (
    <>
      <header className="section-head">
        <h1>Inventario de equipos</h1>
        <button className="primary" ref={agregar} type="button" aria-expanded={edicion === null}
          disabled={edicion !== undefined || borrando !== null}
          onClick={() => {
            origen.current = agregar.current;
            setEdicion(null);
            setAviso("");
            setErrorAccion("");
          }}>Agregar equipo</button>
      </header>
      <p role="status" className="notice">{aviso}</p>
      {edicion !== undefined && (
        <EquipoForm key={edicion?.id ?? "nuevo"} equipo={edicion} onDescartar={cerrar}
          onGuardado={equipo => {
            onCambio();
            setAviso(`${edicion ? "Cambios guardados" : "Equipo creado"}: ${equipo.nombre} (${equipo.codigo}).`);
            cerrar();
            recargar();
          }} />
      )}
      {errorAccion && <p role="alert">{errorAccion}</p>}
      {errorLista ? <div><p role="alert">{errorLista}</p><button onClick={recargar}>Reintentar</button></div>
        : !datos ? <p role="status">Cargando inventario…</p>
        : datos.equipos.length === 0 ? <p className="empty">Todavía no hay equipos. Usá «Agregar equipo» para registrar el primero.</p>
        : <>
          <p className="list-count">{datos.totalElements} {datos.totalElements === 1 ? "equipo registrado" : "equipos registrados"}</p>
          <ul className="inventory-list">
            {datos.equipos.map(e => (
              <li key={e.id}>
                <div className="inventory-name"><strong>{e.nombre}</strong><small>{e.codigo}</small></div>
                <span className="status-tag">{e.activo ? "Activo" : "Inactivo"}</span>
                <div className="row-actions">
                  <button type="button" disabled={borrando !== null || edicion !== undefined} aria-label={`Editar ${e.nombre} (${e.codigo})`}
                    onClick={event => {
                      origen.current = event.currentTarget;
                      setEdicion(e);
                      setAviso("");
                      setErrorAccion("");
                    }}>Editar</button>
                  <button type="button" className="danger" disabled={borrando !== null || edicion !== undefined}
                    aria-label={`Eliminar ${e.nombre} (${e.codigo})`} onClick={() => void eliminar(e)}>
                    {borrando === e.id ? "Eliminando…" : "Eliminar"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Paginacion pagina={pagina} totalPaginas={datos.totalPages} nombre="equipos"
            onCambiar={p => { setDatos(null); setPagina(p); }} />
        </>}
    </>
  );
}
