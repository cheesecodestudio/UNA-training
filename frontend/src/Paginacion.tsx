type Props = {
  pagina: number;
  totalPaginas: number;
  onCambiar: (pagina: number) => void;
  nombre: string;
};

export default function Paginacion({ pagina, totalPaginas, onCambiar, nombre }: Props) {
  if (totalPaginas < 2) return null;
  return (
    <nav className="pagination" aria-label={`Paginación de ${nombre}`}>
      <button type="button" disabled={pagina <= 0} onClick={() => onCambiar(pagina - 1)}>
        Anterior
      </button>
      <span aria-current="page" aria-live="polite">Página {pagina + 1} de {totalPaginas}</span>
      <button type="button" disabled={pagina >= totalPaginas - 1} onClick={() => onCambiar(pagina + 1)}>
        Siguiente
      </button>
    </nav>
  );
}
