import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { mensajeError } from "./api";

type Opcion = { id: number; nombre: string };

type Borrador = {
  usuarioId: string;
  equipoId: string;
  inicioDate: string;
  inicioTime: string;
  finDate: string;
  finTime: string;
};

const borradorVacio: Borrador = {
  usuarioId: "",
  equipoId: "",
  inicioDate: "",
  inicioTime: "",
  finDate: "",
  finTime: "",
};

type Props = {
  visible: boolean;
  usuarios: Opcion[] | null;
  equipos: Opcion[] | null;
  formatearFechaHora: (fecha: string) => string;
  onCerrar: () => void;
  onCreado: (id: number | null, mensaje: string) => void;
};

export default function ReservaForm({
  visible,
  usuarios,
  equipos,
  formatearFechaHora,
  onCerrar,
  onCreado,
}: Props) {
  const [reserva, setReserva] = useState<Borrador>(borradorVacio);
  const [revisando, setRevisando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const resumen = useRef<HTMLHeadingElement>(null);
  const finTime = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (visible) titulo.current?.focus();
  }, [visible]);

  useEffect(() => {
    if (revisando && visible) resumen.current?.focus();
  }, [revisando, visible]);

  const cambiar = (campo: keyof Borrador, valor: string) => {
    setReserva((anterior) => ({ ...anterior, [campo]: valor }));
    setRevisando(false);
    setError(null);
  };

  const inicio = `${reserva.inicioDate}T${reserva.inicioTime}`;
  const fin = `${reserva.finDate}T${reserva.finTime}`;
  const nombreUsuario =
    usuarios?.find((usuario) => String(usuario.id) === reserva.usuarioId)?.nombre ||
    `Usuario #${reserva.usuarioId}`;
  const nombreEquipo =
    equipos?.find((equipo) => String(equipo.id) === reserva.equipoId)?.nombre ||
    `Equipo #${reserva.equipoId}`;

  const revisar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (fin <= inicio) {
      setError("La fecha y hora de finalización deben ser posteriores al inicio.");
      finTime.current?.focus();
      return;
    }
    setError(null);
    setRevisando(true);
  };

  const confirmar = async () => {
    if (guardando) return;
    setGuardando(true);
    setError(null);
    try {
      const respuesta = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId: Number(reserva.usuarioId),
          equipoId: Number(reserva.equipoId),
          inicio,
          fin,
        }),
      });
      if (!respuesta.ok) {
        throw new Error(await mensajeError(respuesta, "No se pudo crear la reserva"));
      }
      const creada = await respuesta.json().catch(() => null);
      const identificador = creada?.id != null ? ` #${creada.id}` : "";
      onCreado(
        typeof creada?.id === "number" ? creada.id : null,
        `Reserva${identificador} creada: ${nombreUsuario}, ${nombreEquipo}, ` +
          `${formatearFechaHora(inicio)} – ${formatearFechaHora(fin)}.`,
      );
      setReserva(borradorVacio);
      setRevisando(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la reserva. Intentá de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <h2 ref={titulo} tabIndex={-1}>Nueva reserva</h2>
      <p>Todos los campos son obligatorios.</p>
      {(!usuarios || !equipos) && (
        <p>Para crear una reserva, cargá los catálogos de usuarios y equipos.</p>
      )}
      {error && <p id="reserva-error" className="notice" role="alert">{error}</p>}
      <form onSubmit={revisar}>
        <fieldset className="form-grid" disabled={guardando || !usuarios || !equipos}>
          <div>
            <label htmlFor="reserva-usuario">Usuario *</label>
            <select id="reserva-usuario" required value={reserva.usuarioId}
              onChange={(event) => cambiar("usuarioId", event.target.value)}>
              <option value="">Seleccioná un usuario</option>
              {usuarios?.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nombre || `Usuario #${usuario.id}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="reserva-equipo">Equipo *</label>
            <select id="reserva-equipo" required value={reserva.equipoId}
              onChange={(event) => cambiar("equipoId", event.target.value)}>
              <option value="">Seleccioná un equipo</option>
              {equipos?.map((equipo) => (
                <option key={equipo.id} value={equipo.id}>
                  {equipo.nombre || `Equipo #${equipo.id}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="reserva-inicio-fecha">Fecha de inicio *</label>
            <input id="reserva-inicio-fecha" type="date" required value={reserva.inicioDate}
              onChange={(event) => cambiar("inicioDate", event.target.value)} />
          </div>
          <div>
            <label htmlFor="reserva-inicio-hora">Hora de inicio *</label>
            <input id="reserva-inicio-hora" type="time" required value={reserva.inicioTime}
              onChange={(event) => cambiar("inicioTime", event.target.value)} />
          </div>
          <div>
            <label htmlFor="reserva-fin-fecha">Fecha de finalización *</label>
            <input id="reserva-fin-fecha" type="date" required value={reserva.finDate}
              onChange={(event) => cambiar("finDate", event.target.value)} />
          </div>
          <div>
            <label htmlFor="reserva-fin-hora">Hora de finalización *</label>
            <input ref={finTime} id="reserva-fin-hora" type="time" required value={reserva.finTime}
              aria-invalid={error?.includes("posteriores") || undefined}
              aria-describedby={error?.includes("posteriores") ? "reserva-error" : undefined}
              onChange={(event) => cambiar("finTime", event.target.value)} />
          </div>
        </fieldset>
        {revisando && (
          <section aria-labelledby="reserva-resumen">
            <h3 id="reserva-resumen" ref={resumen} tabIndex={-1}>Revisá la reserva</h3>
            <p>Usuario: {nombreUsuario}</p>
            <p>Equipo: {nombreEquipo}</p>
            <p>Inicio: {formatearFechaHora(inicio)}</p>
            <p>Finalización: {formatearFechaHora(fin)}</p>
          </section>
        )}
        <div className="form-actions">
          {revisando ? (
            <button className="primary" type="button" disabled={guardando} onClick={confirmar}>
              {guardando ? "Guardando reserva..." : "Confirmar reserva"}
            </button>
          ) : (
            <button className="primary" type="submit" disabled={guardando || !usuarios || !equipos}>
              Revisar reserva
            </button>
          )}
          <button className="secondary" type="button" disabled={guardando} onClick={onCerrar}>
            Cerrar formulario
          </button>
        </div>
      </form>
    </>
  );
}
