import { useEffect, useRef, useState } from "react";
import Inventario from "./Inventario";
import ReporteUsoEquipo from "./ReporteUsoEquipo";
import ReservaList from "./ReservaList";

export type Equipo = { id: number; codigo: string; nombre: string; activo: boolean };

const secciones = { reservas: "Reservas", equipos: "Equipos", reportes: "Reportes" };

function seccionActual(): keyof typeof secciones {
  switch (window.location.hash) {
    case "#equipos": return "equipos";
    case "#reportes": return "reportes";
    default: return "reservas";
  }
}

export default function App() {
  const [seccion, setSeccion] = useState(seccionActual);
  const [revisionEquipos, setRevisionEquipos] = useState(0);
  const contenido = useRef<HTMLElement>(null);
  const anterior = useRef(seccion);

  useEffect(() => {
    const navegar = () => setSeccion(seccionActual());
    window.addEventListener("hashchange", navegar);
    return () => window.removeEventListener("hashchange", navegar);
  }, []);

  useEffect(() => {
    document.title = `${secciones[seccion]} · CampusReserva`;
    if (anterior.current !== seccion) {
      contenido.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      anterior.current = seccion;
    }
  }, [seccion]);

  return (
    <div className="workspace">
      <a className="skip-link" href="#contenido" onClick={event => {
        event.preventDefault();
        contenido.current?.focus();
      }}>Saltar al contenido</a>
      <header className="sidebar">
        <a className="brand" href="#reservas">
          <span className="monogram" aria-hidden="true">CR</span> CampusReserva
        </a>
        <nav aria-label="Secciones">
          {Object.entries(secciones).map(([id, nombre]) => (
            <a key={id} href={`#${id}`} aria-current={seccion === id ? "page" : undefined}>
              {nombre}
            </a>
          ))}
        </nav>
      </header>
      <main id="contenido" ref={contenido} tabIndex={-1}>
        {seccion === "reservas" && <ReservaList revisionEquipos={revisionEquipos} />}
        {seccion === "equipos" && <Inventario onCambio={() => setRevisionEquipos(v => v + 1)} />}
        {seccion === "reportes" && <ReporteUsoEquipo />}
      </main>
    </div>
  );
}
