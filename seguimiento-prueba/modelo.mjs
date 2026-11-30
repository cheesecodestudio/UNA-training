export function nota(i) {
  if (i.tipo === "escrito") return i.acierto ? 10 : 1;
  if (!i.evaluacion) return null;
  const { exactitud, razonamiento, aplicacion } = i.evaluacion;
  return Math.max(1, exactitud + razonamiento + aplicacion);
}

export function ultima(q) {
  return q.intentos.filter(i => nota(i) !== null).at(-1);
}

export function resumen(tema, modo) {
  const preguntas = tema.preguntas.filter(q => q.modo === modo);
  const actuales = preguntas.map(ultima).filter(Boolean);
  const puntos = actuales.map(i => modo === "escrito" ? Number(i.acierto) * 10 : nota(i));
  return {
    total: preguntas.length, calificadas: actuales.length,
    nota: puntos.length ? Math.max(1, puntos.reduce((a,b) => a+b,0) / puntos.length) : null
  };
}

export function rondas(tema) {
  const grupos = new Map();
  for (const q of tema.preguntas) {
    for (const i of q.intentos.filter(i => i.tipo === "escrito")) {
      const grupo = grupos.get(i.ronda) || [];
      grupo.push(i);
      grupos.set(i.ronda, grupo);
    }
  }
  return [...grupos].sort((a,b) => a[0]-b[0]).map(([numero, grupo]) => {
    const aciertos = grupo.filter(i => i.acierto).length;
    return {numero, respondidas: grupo.length, aciertos, nota: Math.max(1, 10 * aciertos / grupo.length)};
  });
}

export function rondaActual(t) {
  const ultimaRonda = rondas(t).at(-1);
  if (!ultimaRonda) return 1;
  return ultimaRonda.numero + Number(ultimaRonda.respondidas === t.preguntas.filter(q=>q.modo==="escrito").length);
}

export function estado(q) {
  const i = q.intentos.at(-1);
  if (!i) return "Pendiente";
  if (i.tipo === "antecedente") return "Antecedente";
  if (nota(i) === null) return "Por evaluar";
  if (nota(i) <= 6 || i.ayuda) return "En práctica";
  if (q.modo === "escrito") return "Acierto sin pista";
  return i.evaluacion.aplicacion === 3 ? "Aplicado sin ayuda" : "Explicado sin ayuda";
}
export const formato = n => n == null ? "—" : n.toLocaleString("es-CR", { maximumFractionDigits: 1 });
