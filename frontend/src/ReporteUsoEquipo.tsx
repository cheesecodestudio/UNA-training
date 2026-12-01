import React, { useState } from "react";
import { mensajeError } from "./api";

type Rango = { desdeDate: string; desdeTime: string; hastaDate: string; hastaTime: string };
type UsoEquipo = { idEquipo: number; nombreEquipo: string; totalReservas: number };

const inicial: Rango = { desdeDate: "", desdeTime: "", hastaDate: "", hastaTime: "" };
const ReporteUsoEquipo = () => {
  const [rango, setRango] = useState<Rango>(inicial);
  const [resultados, setResultados] = useState<UsoEquipo[] | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cambiarRango = (campo: keyof Rango, valor: string) => {
    setRango((anterior) => ({ ...anterior, [campo]: valor }));
    setResultados(null);
    setError(null);
  };

  const consultar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ocupado) return;
    const desde = `${rango.desdeDate}T${rango.desdeTime}`;
    const hasta = `${rango.hastaDate}T${rango.hastaTime}`;
    if (hasta <= desde) {
      setError("La fecha y hora de fin deben ser posteriores al inicio.");
      return;
    }
    setOcupado(true);
    setError(null);
    setResultados(null);
    try {
      const params = new URLSearchParams({ desde, hasta });
      const response = await fetch(`/api/reportes/uso-equipos?${params}`);
      if (!response.ok) throw new Error(await mensajeError(response, "No se pudo consultar el reporte"));
      setResultados(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error al consultar el reporte.");
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <header className="section-head">
        <h1>Reportes</h1>
        <p>Reporte de reservas por equipo</p>
      </header>
      <form className="form-panel" onSubmit={consultar}>
        <fieldset disabled={ocupado}>
          <div className="form-grid">
            <div>
              <label htmlFor="desdeDate">Desde — fecha</label>
              <input id="desdeDate" name="desdeDate" type="date" required value={rango.desdeDate} onChange={(e) => cambiarRango("desdeDate", e.target.value)} />
              <label htmlFor="desdeTime">Desde — hora</label>
              <input id="desdeTime" name="desdeTime" type="time" required value={rango.desdeTime} onChange={(e) => cambiarRango("desdeTime", e.target.value)} />
            </div>
            <div>
              <label htmlFor="hastaDate">Hasta — fecha</label>
              <input id="hastaDate" name="hastaDate" type="date" required value={rango.hastaDate} onChange={(e) => cambiarRango("hastaDate", e.target.value)} />
              <label htmlFor="hastaTime">Hasta — hora</label>
              <input id="hastaTime" name="hastaTime" type="time" required value={rango.hastaTime} onChange={(e) => cambiarRango("hastaTime", e.target.value)} />
            </div>
          </div>
        </fieldset>
        <div className="form-actions">
          <button className="primary" type="submit" disabled={ocupado}>{ocupado ? "Consultando…" : "Consultar"}</button>
        </div>
      </form>
      <section aria-labelledby="resultado-titulo">
        <h2 id="resultado-titulo">Resultado</h2>
        {error && <p className="notice" role="alert">{error}</p>}
        {ocupado && <p className="notice" role="status">Consulta pendiente…</p>}
        {!ocupado && !error && resultados === null && <p className="notice">Elegí un período para ver las reservas por equipo</p>}
        {!ocupado && resultados?.length === 0 && <p className="notice">No hay reservas para el intervalo consultado.</p>}
        {!ocupado && resultados && resultados.length > 0 && (
          <table aria-label="Reservas por equipo">
            <thead><tr><th scope="col">Equipo</th><th scope="col">Total de reservas</th></tr></thead>
            <tbody>{resultados.map((equipo) => <tr key={equipo.idEquipo}><th scope="row">{equipo.nombreEquipo}</th><td>{equipo.totalReservas}</td></tr>)}</tbody>
          </table>
        )}
      </section>
    </>
  );
};

export default ReporteUsoEquipo;
