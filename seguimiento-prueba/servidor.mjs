import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {randomUUID} from "node:crypto";
import {resumen, nota, formato, estado, rondaActual, rondas} from "./modelo.mjs";

const raiz = path.dirname(fileURLToPath(import.meta.url));
const ruta = (...partes) => path.join(raiz,...partes);
const leer = archivo => JSON.parse(fs.readFileSync(archivo,"utf8"));
const indice = leer(ruta("datos","temas.json"));
const temaDe = slug => leer(ruta("datos",slug+".json"));
function exigir(ok, mensaje, status=400) {
  if (!ok) throw Object.assign(new Error(mensaje),{status});
}
function escribir(archivo, contenido) {
  const tmp = archivo+"."+randomUUID()+".tmp";
  try {
    fs.writeFileSync(tmp,contenido,{encoding:"utf8",flag:"wx"});
    fs.renameSync(tmp,archivo);
  } finally { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); }
}
function markdown(t) {
  const lineas=["# "+t.name,"",t.desc,"","**Código del proyecto** · "+t.refs,""];
  for (const modo of ["escrito","entrevista"]) {
    const s=resumen(t,modo);
    lineas.push("**"+modo+"** · "+formato(s.nota)+"/10 · "+s.calificadas+"/"+s.total+" preguntas calificadas","");
  }
  for (const r of rondas(t)) lineas.push("Ronda "+r.numero+" · "+r.aciertos+"/"+r.respondidas+" aciertos · "+formato(r.nota)+"/10","");
  for (const q of t.preguntas) {
    lineas.push("## "+q.id+" · "+q.enunciado,"",q.modo+" · "+estado(q),"");
    if(q.opciones) q.opciones.forEach((op,k)=>lineas.push("- "+String.fromCharCode(65+k)+". "+op));
    lineas.push("");
    for(const [k,i] of q.intentos.entries()) {
      lineas.push("### Intento "+(k+1)+" · "+(i.fecha??"Fecha sin registrar"),"",
        i.tipo+" · "+(i.ayuda==null?"Ayuda sin registrar":i.ayuda?"Con pista":"Sin pista")+" · "+(nota(i)==null?"Sin nota":nota(i)+"/10"),"",
        ...i.respuesta.split(/\r?\n/).map(l=>"> "+l),"");
      if(i.consigna) lineas.push("Consigna de la variante: "+i.consigna,"");
      if(i.evaluacion) lineas.push("Exactitud "+i.evaluacion.exactitud+"/4 · Razonamiento "+i.evaluacion.razonamiento+"/3 · Aplicación "+i.evaluacion.aplicacion+"/3","");
      if(i.tipo==="escrito") lineas.push("Ronda "+i.ronda+" · "+(i.acierto?"Acierto":"Error")+" · Correcta: "+q.opciones[q.correcta],"");
      if(i.comentario) lineas.push(i.comentario,"");
      if(nota(i)!==null && nota(i)<=6) {
        const v=t.visuales[q.visual];
        lineas.push("**"+v.titulo+"**","","| "+v.columnas.join(" | ")+" |","| "+v.columnas.map(()=>"---").join(" | ")+" |",...v.filas.map(f=>"| "+f.join(" | ")+" |"),"");
      }
      if(i.variante) lineas.push("Para practicar: "+i.variante,"");
    }
  }
  escribir(ruta("apuntes",t.slug+".md"),lineas.join("\n")+"\n");
}
function exportar() {
  fs.mkdirSync(ruta("apuntes"),{recursive:true});
  for(const t of indice) markdown(temaDe(t.slug));
}
function guardar(t) {
  escribir(ruta("datos",t.slug+".json"),JSON.stringify(t,null,2)+"\n");
  markdown(t);
}
function publico(t) {
  return {...t,preguntas:t.preguntas.map(({correcta,explicacion,porOpcion,variante,...q})=>q)};
}
const texto = (x,max=12000) => typeof x==="string" && x.trim().length>0 && x.length<=max;

function modificar(d,operacion) {
  exigir(indice.some(t=>t.slug===d.tema),"Tema desconocido.");
  const t=temaDe(d.tema), q=t.preguntas.find(p=>p.id===d.pregunta);
  exigir(q,"Pregunta desconocida.");
  if(operacion==="evaluar") {
    const i=q.intentos.find(x=>x.id===d.intento);
    exigir(i?.tipo==="entrevista","Seleccioná un intento de entrevista.");
    exigir(!i.evaluacion,"Esta devolución ya está registrada.",409);
    for(const [key,max] of Object.entries({exactitud:4,razonamiento:3,aplicacion:3})) {
      exigir(Number.isInteger(d[key]) && d[key]>=0 && d[key]<=max,"Puntuación inválida en "+key+".");
    }
    exigir(texto(d.comentario),"Escribí una devolución basada en la respuesta.");
    const evaluacion={exactitud:d.exactitud,razonamiento:d.razonamiento,aplicacion:d.aplicacion};
    if(nota({evaluacion})<=6) exigir(texto(d.variante),"Incluí una variante para comprobar el refuerzo.");
    Object.assign(i,{evaluacion,comentario:d.comentario,fechaEvaluacion:new Date().toISOString()});
    if(texto(d.variante)) i.variante=d.variante;
  } else {
    exigir(typeof d.ayuda==="boolean","Indicá si hubo pista.");
    exigir(typeof d.clave==="string" && /^[a-zA-Z0-9-]{8,80}$/.test(d.clave),"Identificador de envío inválido.");
    if(q.intentos.some(i=>i.id===d.clave)) return publico(t);
    const i={id:d.clave,tipo:q.modo,fecha:new Date().toISOString(),ayuda:d.ayuda};
    if(q.modo==="escrito") {
      exigir(Number.isInteger(d.opcion) && d.opcion>=0 && d.opcion<4,"Marcá una opción.");
      exigir(d.ronda===rondaActual(t),"Esta ronda ya terminó. Actualizá el tablero.",409);
      exigir(!q.intentos.some(x=>x.ronda===d.ronda),"Ya respondiste esta pregunta en la ronda.",409);
      Object.assign(i,{ronda:d.ronda,opcion:d.opcion,respuesta:q.opciones[d.opcion],
        acierto:d.opcion===q.correcta,comentario:[q.porOpcion?.[d.opcion],"Correcta: "+q.opciones[q.correcta]+". "+q.explicacion].filter(Boolean).join(" ")});
      if(!i.acierto) i.variante=q.variante;
    } else {
      exigir(texto(d.respuesta),"Escribí tu respuesta (máximo 12 000 caracteres).");
      Object.assign(i,{respuesta:d.respuesta});
      if(d.consigna!==undefined){exigir(texto(d.consigna),"Consigna inválida.");i.consigna=d.consigna;}
    }
    q.intentos.push(i);
  }
  guardar(t); return publico(t);
}
const mime={".html":"text/html",".css":"text/css",".mjs":"text/javascript",".md":"text/plain"};
async function atender(req,res) {
  function enviar(status,tipo,body) {
    res.writeHead(status,{"Content-Type":tipo+"; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(body);
  }
  try {
    const puerto=req.socket.localPort, hosts=["127.0.0.1:"+puerto,"localhost:"+puerto];
    exigir(hosts.includes(req.headers.host),"Host inválido.",403);
    const url=new URL(req.url,"http://"+req.headers.host);
    if (req.method==="POST") {
      exigir(["/api/intentos","/api/evaluar"].includes(url.pathname),"Ruta desconocida.",404);
      exigir(!req.headers.origin || req.headers.origin==="http://"+req.headers.host,"Origen inválido.",403);
      exigir(req.headers["content-type"]?.split(";")[0]==="application/json","Se requiere JSON.",415);
      let bytes=0;const partes=[];
      for await (const p of req) {bytes+=p.length;exigir(bytes<=96000,"Solicitud demasiado grande.",413);partes.push(p);}
      let d;try{d=JSON.parse(Buffer.concat(partes).toString())}catch{exigir(false,"JSON inválido.")}
      exigir(d && typeof d==="object","Solicitud inválida.");
      const t=modificar(d,url.pathname.split("/").at(-1));
      enviar(200,"application/json",JSON.stringify(t));return;
    }
    exigir(req.method==="GET","Método inválido.",405);
    if(url.pathname==="/api/temas"){
      enviar(200,"application/json",JSON.stringify(indice.map(t=>publico(temaDe(t.slug)))));return;
    }
    const nombre=url.pathname==="/"?"index.html":url.pathname.slice(1);
    exigir(["index.html","app.mjs","modelo.mjs","styles.css",...indice.map(t=>"apuntes/"+t.slug+".md")].includes(nombre),"Ruta desconocida.",404);
    enviar(200,mime[path.extname(nombre)],fs.readFileSync(ruta(nombre)));
  } catch(e) {
    if(!e.status) console.error(e.message);
    enviar(e.status||500,"application/json",JSON.stringify({error:e.status?e.message:"Error al acceder a los archivos. Revisá la terminal."}));
  }
}
const port=Number(process.env.PORT||4178);
if (process.argv.includes("--apuntes")) {exportar();console.log("Apuntes actualizados.");}
else {
  const server=http.createServer(atender);
  server.on("error",e=>{console.error(e.message);process.exitCode=1});
  server.listen(port,"127.0.0.1",()=>{exportar();console.log("CampusReserva · http://127.0.0.1:"+server.address().port)});
}
