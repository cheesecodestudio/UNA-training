import {resumen,nota,ultima,rondas,rondaActual,formato,estado} from "./modelo.mjs";
const root=document.querySelector("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let historialAbierto="", temas=[], modo="todos", filtro="todas", timer;
const vistasConAyuda=new Set();
function avisar(s){const a=document.querySelector("#aviso");a.textContent=s;clearTimeout(timer);timer=setTimeout(()=>a.textContent="",5000)}
async function api(url,body){
  const r=await fetch(url,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{});
  const data=await r.json();if(!r.ok)throw new Error(data.error||"No se pudo guardar.");return data;
}
function enlace(t,q){return "#"+t.slug+(q?"/"+q.id:"")}
function bajo(n){return n!==null && n<=6}
function notas(t){return '<div class="grades">'+["escrito","entrevista"].map(m=>{
  const s=resumen(t,m);return '<div><small>'+ (m==="escrito"?"Escrito":"Entrevista")+'</small><strong>'+formato(s.nota)+(s.nota===null?"":"/10")+'</strong><small>'+s.calificadas+' de '+s.total+' calificadas</small></div>';
}).join("")+'</div>'}
function portada(){
  const qs=temas.flatMap(t=>t.preguntas), evaluadas=qs.filter(ultima).length;
  root.innerHTML='<section class="hero"><h1>Cuaderno de práctica</h1><p>Conocimiento y progreso en CampusReserva</p><div class="meta"><span><strong>'+temas.length+'</strong>temas</span><span><strong>'+evaluadas+' / '+qs.length+'</strong>preguntas calificadas</span></div></section><div class="topicgrid">'+temas.map(t=>'<article class="topic"><h2>'+esc(t.name)+'</h2><p class="muted">'+esc(t.desc)+'</p>'+notas(t)+'<a class="btn sub" href="'+enlace(t)+'">Practicar '+esc(t.name)+'</a></article>').join("")+'</div>';
}
function visual(t,q){
  const v=t.visuales[q.visual];
  return '<div class="callout"><h3>'+esc(v.titulo)+'</h3><div class="scroll"><table><thead><tr>'+v.columnas.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+v.filas.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div></div>';
}
function tema(t){
  const qs=t.preguntas.filter(q=>(modo==="todos"||q.modo===modo) && (filtro==="todas" || (filtro==="pendientes"&&!ultima(q)) || (filtro==="refuerzo"&&bajo(nota(ultima(q)||{}))) || (filtro==="pista"&&q.intentos.some(i=>i.ayuda)) || (filtro==="evaluar"&&q.intentos.some(i=>i.tipo==="entrevista"&&!i.evaluacion))));
  root.innerHTML='<a class="back" href="#">← Todos los temas</a><h1>'+esc(t.name)+'</h1><p class="muted">'+esc(t.desc)+'</p>'+notas(t)+'<div class="bar panel"><div class="row modes">'+[["todos","Todas"],["escrito","Escrito"],["entrevista","Entrevista"]].map(([k,v])=>'<button class="sub" data-modo="'+k+'" aria-pressed="'+(modo===k)+'">'+v+'</button>').join("")+'</div><label>Mostrar <select id="filtro">'+[["todas","Todo"],["pendientes","Sin calificación"],["evaluar","Por evaluar"],["pista","Con pista"],["refuerzo","Nota ≤ 6"]].map(([k,v])=>'<option value="'+k+'" '+(filtro===k?"selected":"")+'>'+v+'</option>').join("")+'</select></label></div><div class="stack">'+(qs.map(q=>'<a class="entry" href="'+enlace(t,q)+'"><span><small>'+esc(q.id)+' · '+esc(q.modo)+'</small><br>'+esc(q.enunciado)+'</span><span class="pill">'+esc(estado(q))+' · '+formato(nota(ultima(q)||{}))+'</span></a>').join("")||'<p>No hay preguntas con este filtro.</p>')+'</div><div class="panel"><h2>Rondas escritas</h2>'+(rondas(t).map(r=>'<p>Ronda '+r.numero+' · '+r.aciertos+' aciertos de '+r.respondidas+' respuestas · '+formato(r.nota)+'/10</p>').join("")||'<p>La primera ronda empieza con tu primera respuesta escrita.</p>')+'<a href="/apuntes/'+t.slug+'.md" target="_blank" rel="noopener">Abrir apuntes Markdown</a></div>';
  const siguiente=qs.find(q=>bajo(nota(ultima(q)||{}))) || qs.find(q=>q.id==="BD-02"&&!q.intentos.length) || qs.find(q=>!q.intentos.length) || qs[0];
  if(siguiente){const link=document.createElement("a");link.className="btn";link.href=enlace(t,siguiente);link.textContent="Practicar ahora · "+siguiente.id;root.querySelector(".stack").before(link)}
  root.querySelectorAll("[data-modo]").forEach(b=>b.onclick=()=>{modo=b.dataset.modo;tema(t)});
  root.querySelector("#filtro").onchange=e=>{filtro=e.target.value;tema(t)};
}
function evaluador(i){
  return '<details><summary>Registrar devolución del maestro</summary><form class="evaluar" data-id="'+esc(i.id)+'"><div class="row rubric">'+[["exactitud",4],["razonamiento",3],["aplicacion",3]].map(([n,max])=>'<label>'+n+' / '+max+'<input required type="number" min="0" max="'+max+'" name="'+n+'"></label>').join("")+'</div><label>Devolución basada en la respuesta<textarea name="comentario" required maxlength="12000"></textarea></label><label>Variante de comprobación (obligatoria con nota ≤ 6)<textarea name="variante" maxlength="12000"></textarea></label><button>Guardar evaluación</button><p role="alert" class="err"></p></form></details>';
}
function historial(t,q){
  if(!q.intentos.length)return '<p>Todavía no hay intentos registrados.</p>';
  return q.intentos.slice().reverse().map((i,pos)=>{
    const n=nota(i), titulo=i.tipo==="antecedente"?"Antecedente":i.tipo==="escrito"?"Ronda "+i.ronda:"Entrevista";
    const fecha=i.fecha?(i.fecha.length===10?i.fecha:new Date(i.fecha).toLocaleString("es-CR")):"Fecha sin registrar";
    return '<article class="history"><h3>'+titulo+' · '+esc(fecha)+'</h3><small>'+ (n===null?"Sin nota":formato(n)+"/10")+' · '+(i.ayuda==null?"Ayuda sin registrar":i.ayuda?"Con pista":"Sin pista")+'</small>'+(i.consigna?'<p>'+esc(i.consigna)+'</p>':'')+'<blockquote>'+esc(i.respuesta)+'</blockquote>'+(i.evaluacion?'<p>Exactitud '+i.evaluacion.exactitud+'/4 · Razonamiento '+i.evaluacion.razonamiento+'/3 · Aplicación '+i.evaluacion.aplicacion+'/3</p>':'')+(i.comentario?'<p>'+esc(i.comentario)+'</p>':'')+(bajo(n)?'<details '+(pos===0?"open":"")+'><summary>Refuerzo visual</summary>'+visual(t,q)+'</details>':'')+(i.variante?'<p><b>Para comprobarlo:</b> '+esc(i.variante)+'</p>':'')+(i.tipo==="entrevista"&&!i.evaluacion?evaluador(i):'')+'</article>';
  }).join("");
}
function pregunta(t,q){
  const ronda=rondaActual(t), escrito=q.modo==="escrito", respondida=escrito && q.intentos.some(i=>i.ronda===ronda);
  const ns=q.intentos.map(nota).filter(n=>n!==null),delta=ns.length>1?ns.at(-1)-ns[0]:null;
  const refuerzo=bajo(resumen(t,q.modo).nota)||bajo(ns.at(-1)??null);
  const clave=crypto.randomUUID(), k=t.slug+"/"+q.id;
  let asistido=vistasConAyuda.has(k);
  root.innerHTML='<a class="back" href="'+enlace(t)+'">← '+esc(t.name)+'</a><div class="panel"><small>'+esc(q.id)+' · '+(escrito?'Escrito · Ronda '+ronda:'Entrevista')+'</small><h2>'+esc(q.enunciado)+'</h2><p class="muted">Nota vigente '+formato(ns.at(-1))+(delta===null?"":" · Cambio desde el primer intento "+(delta>0?"+":"")+formato(delta))+'</p>'+
  (respondida?'<p>Respuesta registrada en esta ronda.</p>':'<form id="respuesta">'+(escrito?'<fieldset><legend>Marcá una opción</legend>'+q.opciones.map((op,j)=>'<label class="opt"><input required type="radio" name="opcion" value="'+j+'">'+String.fromCharCode(65+j)+'. '+esc(op)+'</label>').join("")+'</fieldset>':'<label>Tu respuesta y ejemplo de CampusReserva<textarea name="respuesta" required maxlength="12000"></textarea></label>')+
  '<details id="pista" '+(refuerzo?'open':'')+'><summary>'+(refuerzo?"Ver refuerzo visual del tema":"Ver pista")+'</summary><p>'+esc(q.pista)+'</p>'+visual(t,q)+'</details><button>'+(escrito?"Comprobar respuesta":"Guardar respuesta para evaluar")+'</button><p role="alert" class="err"></p></form>')+
  '</div><details class="panel" '+(respondida||historialAbierto===k?'open':'')+'><summary>Historial · '+q.intentos.length+'</summary>'+historial(t,q)+'</details>';
  const pista=root.querySelector("#pista");
  if(pista?.open){asistido=true;vistasConAyuda.add(k)}
  if(pista)pista.ontoggle=()=>{if(pista.open){asistido=true;vistasConAyuda.add(k)}};
  async function guardar(form,url,d){
    const boton=form.querySelector("button");boton.disabled=true;
    try {const actualizado=await api(url,{tema:t.slug,pregunta:q.id,...d});
      temas=temas.map(old=>old.slug===t.slug?actualizado:old);vistasConAyuda.delete(k);historialAbierto=k;render();avisar("Guardado en el historial");}
    catch(e){boton.disabled=false;form.querySelector(".err").textContent=e.message}
  }
  const form=root.querySelector("#respuesta");if(form)form.onsubmit=e=>{
    e.preventDefault();const data=new FormData(form);
    guardar(form,"/api/intentos",{clave,ronda,ayuda:asistido||Boolean(pista?.open),...(escrito?{opcion:Number(data.get("opcion"))}:{respuesta:data.get("respuesta")})});
  };
  root.querySelectorAll(".evaluar").forEach(form=>form.onsubmit=e=>{
    e.preventDefault();const d=Object.fromEntries(new FormData(form));for(const name of ["exactitud","razonamiento","aplicacion"])d[name]=Number(d[name]);
    guardar(form,"/api/evaluar",{intento:form.dataset.id,...d});
  });
}
function render(){const [slug,id]=location.hash.slice(1).split("/");const t=temas.find(x=>x.slug===slug);
  if(!t){portada();return}const q=t.preguntas.find(x=>x.id===id);if(q)pregunta(t,q);else tema(t);
}
try{temas=await api("/api/temas");render();window.addEventListener("hashchange",()=>{historialAbierto="";render();window.scrollTo(0,0)})}
catch(e){root.textContent="No se pudieron cargar los datos. Abrí el tablero desde el servidor local. "+e.message}
