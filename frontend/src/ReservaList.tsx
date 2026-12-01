import { useEffect, useRef, useState } from "react";
import { mensajeError } from "./api";
import Paginacion from "./Paginacion";
import ReservaForm from "./ReservaForm";

export type Reserva = {
  id: number;
  usuarioId: number;
  equipoId: number;
  inicio: string;
  fin: string;
  estado: string;
};

type Opcion = { id: number; nombre: string };
type Catalogos = { usuarios: Opcion[]; equipos: Opcion[] };
type PaginaReservas = {
  reservas: Reserva[];
  page: number;
  totalPages: number;
};
type Filtro = "TODAS" | "ACTIVA" | "CANCELADA";

const tamanoPagina = 5;
const tamanoLote = 100;
const formatoFechaHora = new Intl.DateTimeFormat("es-CR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});
const formatoHora = new Intl.DateTimeFormat("es-CR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

function formatearFechaHora(valor: string) {
  // El backend devuelve LocalDateTime sin zona: no desplazar el horario del equipo.
  const fecha = new Date(`${valor.slice(0, 16)}:00Z`);
  if (Number.isNaN(fecha.getTime())) return valor.replace("T", " ").slice(0, 16);
  return formatoFechaHora.format(fecha);
}

function formatearHorario(inicio: string, fin: string) {
  if (inicio.slice(0, 10) !== fin.slice(0, 10)) {
    return `${formatearFechaHora(inicio)} – ${formatearFechaHora(fin)}`;
  }
  const fechaFin = new Date(`${fin.slice(0, 16)}:00Z`);
  const horaFin = Number.isNaN(fechaFin.getTime()) ? fin.slice(11, 16) : formatoHora.format(fechaFin);
  return `${formatearFechaHora(inicio)} – ${horaFin}`;
}

function nombre(opciones: Opcion[] | undefined, id: number, tipo: string) {
  return opciones?.find((opcion) => opcion.id === id)?.nombre || `${tipo} #${id}`;
}

export default function ReservaList({ revisionEquipos }: { revisionEquipos: number }) {
  const [catalogos, setCatalogos] = useState<Catalogos | null>(null);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [errorCatalogos, setErrorCatalogos] = useState<string | null>(null);
  const [recargaCatalogos, setRecargaCatalogos] = useState(0);
  const [filtro, setFiltro] = useState<Filtro>("TODAS");
  const [pagina, setPagina] = useState(0);
  const [datos, setDatos] = useState<PaginaReservas | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [seleccionadaId, setSeleccionadaId] = useState<number | null | "primera">("primera");
  const [solicitudDetalle, setSolicitudDetalle] = useState(0);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cancelando, setCancelando] = useState<number | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const botonNuevo = useRef<HTMLButtonElement>(null);
  const avisoRef = useRef<HTMLParagraphElement>(null);
  const detalleRef = useRef<HTMLElement>(null);
  const creacionPendiente = useRef<{ id: number | null; buscarUltima: boolean } | null>(null);
  const paginaServidor = filtro === "TODAS" ? pagina : 0;

  useEffect(() => {
    const controller = new AbortController();
    const cargar = async () => {
      try {
        const obtener = async (ruta: string, alternativa: string): Promise<Opcion[]> => {
          const respuesta = await fetch(ruta, { signal: controller.signal });
          if (!respuesta.ok) throw new Error(await mensajeError(respuesta, alternativa));
          return respuesta.json();
        };
        const [usuarios, equipos] = await Promise.all([
          obtener("/api/usuarios/select", "No se pudieron cargar los usuarios"),
          obtener("/api/equipos/select", "No se pudieron cargar los equipos"),
        ]);
        if (!controller.signal.aborted) {
          setCatalogos({ usuarios, equipos });
          setErrorCatalogos(null);
          setCargandoCatalogos(false);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorCatalogos(err instanceof Error ? err.message : "No se pudieron cargar los catálogos.");
          setCargandoCatalogos(false);
        }
      }
    };
    void cargar();
    return () => controller.abort();
  }, [recargaCatalogos, revisionEquipos]);

  useEffect(() => {
    const controller = new AbortController();
    const obtenerPagina = async (numero: number, size: number): Promise<PaginaReservas> => {
      const respuesta = await fetch(
        `/api/reservas?page=${numero}&size=${size}&sort=id`,
        { signal: controller.signal },
      );
      if (!respuesta.ok) throw new Error(await mensajeError(respuesta, "No se pudieron cargar las reservas"));
      return respuesta.json();
    };
    const cargar = async () => {
      try {
        if (filtro === "TODAS") {
          const resultado = await obtenerPagina(paginaServidor, tamanoPagina);
          if (controller.signal.aborted) return;
          const pendiente = creacionPendiente.current;
          if (pendiente?.buscarUltima) {
            pendiente.buscarUltima = false;
            const ultimaPagina = Math.max(0, resultado.totalPages - 1);
            if (paginaServidor !== ultimaPagina) {
              setPagina(ultimaPagina);
              return;
            }
          }
          if (paginaServidor > 0 && paginaServidor >= resultado.totalPages) {
            setPagina(Math.max(0, resultado.totalPages - 1));
            return;
          }
          setDatos(resultado);
          if (pendiente) {
            setSeleccionadaId(pendiente.id);
            creacionPendiente.current = null;
          }
        } else {
          const primera = await obtenerPagina(0, tamanoLote);
          const reservas = [...primera.reservas];
          for (let numero = 1; numero < primera.totalPages; numero++) {
            const siguiente = await obtenerPagina(numero, tamanoLote);
            reservas.push(...siguiente.reservas);
          }
          if (controller.signal.aborted) return;
          const filtradas = reservas.filter((reserva) => reserva.estado === filtro);
          setDatos({
            reservas: filtradas,
            page: 0,
            totalPages: Math.ceil(filtradas.length / tamanoPagina),
          });
        }
        setErrorLista(null);
        setCargando(false);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorLista(err instanceof Error ? err.message : "No se pudieron cargar las reservas.");
        setCargando(false);
      }
    };
    void cargar();
    return () => controller.abort();
  }, [filtro, paginaServidor, recarga]);

  useEffect(() => {
    if (aviso) avisoRef.current?.focus();
  }, [aviso]);

  useEffect(() => {
    if (solicitudDetalle && window.matchMedia("(max-width: 44rem)").matches) {
      detalleRef.current?.focus();
    }
  }, [solicitudDetalle]);

  const actualizar = () => {
    setCargando(true);
    setErrorLista(null);
    setRecarga((valor) => valor + 1);
  };

  const cambiarFiltro = (nuevo: Filtro) => {
    if (nuevo === filtro) return;
    setCargando(true);
    setErrorLista(null);
    creacionPendiente.current = null;
    setSeleccionadaId("primera");
    setErrorAccion(null);
    setPagina(0);
    setFiltro(nuevo);
  };

  const totalPaginas = datos?.totalPages ?? 0;
  const paginaVisible = Math.min(pagina, Math.max(0, totalPaginas - 1));
  const reservas = filtro === "TODAS"
    ? datos?.reservas ?? []
    : (datos?.reservas ?? []).slice(paginaVisible * tamanoPagina, (paginaVisible + 1) * tamanoPagina);
  const seleccionada = seleccionadaId === "primera"
    ? reservas[0]
    : reservas.find((reserva) => reserva.id === seleccionadaId);

  const cancelar = async (reserva: Reserva) => {
    if (cancelando !== null) return;
    const usuario = nombre(catalogos?.usuarios, reserva.usuarioId, "Usuario");
    const equipo = nombre(catalogos?.equipos, reserva.equipoId, "Equipo");
    if (!window.confirm(
      `¿Cancelar la reserva #${reserva.id} de ${usuario} para ${equipo}?\n` +
      `Inicio: ${formatearFechaHora(reserva.inicio)}\n` +
      `Finalización: ${formatearFechaHora(reserva.fin)}`,
    )) return;
    setCancelando(reserva.id);
    setErrorAccion(null);
    setAviso("");
    try {
      const respuesta = await fetch(`/api/reservas/${reserva.id}/cancelacion`, { method: "PATCH" });
      if (!respuesta.ok) throw new Error(await mensajeError(respuesta, "No se pudo cancelar la reserva"));
      if (filtro === "ACTIVA") {
        setSeleccionadaId(actual => actual === reserva.id ? "primera" : actual);
      }
      setAviso(`Reserva #${reserva.id} de ${usuario} para ${equipo} cancelada.`);
      actualizar();
    } catch (err) {
      const detalle = err instanceof Error ? err.message : "No se pudo cancelar la reserva. Intentá de nuevo.";
      setErrorAccion(`Reserva #${reserva.id}: ${detalle}`);
    } finally {
      setCancelando(null);
    }
  };

  return (
    <section aria-labelledby="reservas-titulo">
      <header className="section-head">
        <div>
          <h1 id="reservas-titulo">Reservas</h1>
          <p>Consultá, creá o cancelá reservas de equipos.</p>
        </div>
        <button ref={botonNuevo} className="primary" type="button"
          aria-expanded={mostrarFormulario} aria-controls="nueva-reserva"
          onClick={() => setMostrarFormulario((visible) => !visible)}>
          {mostrarFormulario ? "Ocultar formulario" : "Nueva reserva"}
        </button>
      </header>

      {aviso && <p ref={avisoRef} tabIndex={-1} className="notice" role="status">{aviso}</p>}
      {errorAccion && <p className="notice" role="alert">{errorAccion}</p>}
      {cargandoCatalogos && <p role="status">Cargando catálogos de usuarios y equipos...</p>}
      {errorCatalogos && (
        <div className="notice" role="alert">
          <p>{errorCatalogos} Los nombres no disponibles se muestran por ID.</p>
          <button type="button" className="secondary" onClick={() => {
            setErrorCatalogos(null);
            setCargandoCatalogos(true);
            setRecargaCatalogos((valor) => valor + 1);
          }}>Reintentar catálogos</button>
        </div>
      )}

      <section id="nueva-reserva" className="form-panel" hidden={!mostrarFormulario}>
        <ReservaForm
          visible={mostrarFormulario}
          usuarios={catalogos?.usuarios ?? null}
          equipos={catalogos?.equipos ?? null}
          formatearFechaHora={formatearFechaHora}
          onCerrar={() => {
            setMostrarFormulario(false);
            botonNuevo.current?.focus();
          }}
          onCreado={(id, mensaje) => {
            setMostrarFormulario(false);
            setAviso(mensaje);
            setFiltro("TODAS");
            setPagina(0);
            creacionPendiente.current = { id, buscarUltima: true };
            actualizar();
          }}
        />
      </section>

      <div className="filters" role="group" aria-label="Filtrar reservas por estado">
        {([
          ["TODAS", "Todas"],
          ["ACTIVA", "Activas"],
          ["CANCELADA", "Canceladas"],
        ] as const).map(([valor, etiqueta]) => (
          <button key={valor} type="button" aria-pressed={filtro === valor}
            onClick={() => cambiarFiltro(valor)}>{etiqueta}</button>
        ))}
      </div>

      {cargando ? (
        <p role="status">Cargando reservas...</p>
      ) : errorLista ? (
        <div className="notice" role="alert">
          <p>{errorLista}</p>
          <button type="button" className="secondary" onClick={actualizar}>Reintentar reservas</button>
        </div>
      ) : reservas.length === 0 ? (
        <p>{filtro === "TODAS" ? "No hay reservas registradas." : "No hay reservas para este estado."}</p>
      ) : (
        <>
          <div className="master-detail">
            <ul className="record-list" aria-label="Lista de reservas">
              {reservas.map((reserva) => (
                <li key={reserva.id}>
                  <button type="button" className="record-row"
                    aria-pressed={seleccionada?.id === reserva.id}
                    onClick={() => {
                      setSeleccionadaId(reserva.id);
                      setErrorAccion(null);
                      setSolicitudDetalle((valor) => valor + 1);
                    }}>
                    <strong>{nombre(catalogos?.equipos, reserva.equipoId, "Equipo")}</strong>
                    <span>{nombre(catalogos?.usuarios, reserva.usuarioId, "Usuario")}</span>
                    <span>{formatearHorario(reserva.inicio, reserva.fin)}</span>
                    <span className="status-tag">{reserva.estado === "ACTIVA" ? "Activa" : reserva.estado === "CANCELADA" ? "Cancelada" : reserva.estado}</span>
                  </button>
                </li>
              ))}
            </ul>
            <aside ref={detalleRef} tabIndex={-1} className="detail-panel" aria-label="Detalle de la reserva">
              {seleccionada ? (
                <>
                  <h2>Reserva #{seleccionada.id}</h2>
                  <p>Usuario: {nombre(catalogos?.usuarios, seleccionada.usuarioId, "Usuario")}</p>
                  <p>Equipo: {nombre(catalogos?.equipos, seleccionada.equipoId, "Equipo")}</p>
                  <p>Inicio: {formatearFechaHora(seleccionada.inicio)}</p>
                  <p>Finalización: {formatearFechaHora(seleccionada.fin)}</p>
                  <p>Estado: <span className="status-tag">{seleccionada.estado === "ACTIVA" ? "Activa" : seleccionada.estado === "CANCELADA" ? "Cancelada" : seleccionada.estado}</span></p>
                  {seleccionada.estado === "ACTIVA" && (
                    <button type="button" className="danger" disabled={cancelando !== null}
                      aria-busy={cancelando === seleccionada.id}
                      aria-label={`${cancelando === seleccionada.id ? "Cancelando" : "Cancelar"} reserva de ${nombre(catalogos?.equipos, seleccionada.equipoId, "Equipo")}, ${formatearHorario(seleccionada.inicio, seleccionada.fin)}`}
                      onClick={() => void cancelar(seleccionada)}>
                      {cancelando === seleccionada.id ? "Cancelando..." : "Cancelar reserva"}
                    </button>
                  )}
                </>
              ) : (
                <p>Seleccioná una reserva para ver su detalle.</p>
              )}
            </aside>
          </div>
          <Paginacion pagina={paginaVisible} totalPaginas={totalPaginas} nombre="reservas"
            onCambiar={(numero) => {
              if (filtro === "TODAS") {
                setCargando(true);
                setErrorLista(null);
              }
              setSeleccionadaId("primera");
              setErrorAccion(null);
              setPagina(numero);
            }} />
        </>
      )}
    </section>
  );
}
