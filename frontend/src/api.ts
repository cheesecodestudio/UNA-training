export async function mensajeError(respuesta: Response, alternativa: string): Promise<string> {
  const problema = await respuesta.json().catch(() => null);
  for (const detalle of [problema?.detail, problema?.mensaje, problema?.message]) {
    if (typeof detalle === "string" && detalle.trim()) return detalle;
  }
  return `${alternativa} (${respuesta.status}).`;
}
