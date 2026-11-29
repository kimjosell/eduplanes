import React, {useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {loadRecord, saveRecord, reviewSuggestion, approveRecord} from "./record.ts";
import {requestSuggestions} from "./ai.ts";
import {exportBackup, importBackup, createDocx} from "./export.ts";
type Entry = {text:string; origin:string};
type Suggestion = {id:string; kind:string; review:string; originalText:string; text:string};
type RecordData = {answers: Record<string, Entry>; sections: Record<string, Entry>; suggestions: Suggestion[]; approval:string};
function App() {
 const root=useRef<HTMLElement>(null); const record=useRef<RecordData | null>(null);
 const [restoreVersion,setRestoreVersion]=useState(0); const [status,setStatus]=useState(""); const [revision,setRevision]=useState(0); const [busy,setBusy]=useState(false);
 const refresh=()=>setRevision(x=>x+1);
 function fill(){ if(!record.current || !root.current)return; for(const [k,v] of Object.entries({...record.current.answers,...record.current.sections})){const field=root.current.querySelector<HTMLTextAreaElement>(`#${k}`); if(field)field.value=v.text;} }
 useEffect(()=>{try{record.current=loadRecord(localStorage);fill();refresh()}catch{setStatus("No se pudo abrir el borrador guardado. Restaura una copia de respaldo para continuar."); root.current?.querySelectorAll<HTMLButtonElement | HTMLTextAreaElement>("form textarea, form button").forEach(e=>e.disabled=true)} if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});},[]);
 function persist(){try{saveRecord(localStorage,record.current);setStatus("Borrador guardado en este navegador.")}catch{setStatus("No se pudo guardar. Copia tu texto antes de cerrar esta página.")} refresh()}
 function saveForm(){if(!record.current || !root.current)return; for(const [k,v] of Object.entries({...record.current.answers,...record.current.sections})){const field=root.current.querySelector<HTMLTextAreaElement>(`#${k}`);if(field)v.text=field.value} record.current.approval="needs-approval";persist()}
 async function request(){const r=record.current;if(!r)return;const approvedContext=r.approval==="approved"?r.sections.context.text:"";const answers=Object.fromEntries(Object.entries(r.answers).map(([k,v])=>[k,v.text]));if(!window.confirm(`Esto se enviará a la IA:\n${JSON.stringify({answers,approvedContext})}\n\nConfirma que no contiene nombres ni datos que identifiquen a una niña o niño.`))return;setBusy(true);setStatus("Generando sugerencias…");try{const message=await requestSuggestions(r,fetch,approvedContext);if(message)setStatus(message);else persist()}catch{setStatus("No se pudieron generar sugerencias. Inténtalo de nuevo.")}finally{setBusy(false)}}
 function approve(){if(!record.current)return;saveForm();try{approveRecord(record.current);persist()}catch(e){setStatus((e as Error).message)}}
 function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function backup(){try{if(record.current)download(new Blob([exportBackup(record.current)],{type:"application/json"}),"eduplanes-record-v1.json")}catch{setStatus("No se pudo descargar el respaldo.")}}
 async function restore(e:React.ChangeEvent<HTMLInputElement>){const input=e.currentTarget;const file=input.files?.[0];if(!file)return;try{const restored=importBackup(await file.text());if(!window.confirm("Al restaurar, se reemplazará el registro actual. ¿Deseas continuar?"))return;saveRecord(localStorage,restored);record.current=restored;root.current?.querySelectorAll<HTMLButtonElement | HTMLTextAreaElement>("form textarea, form button").forEach(e=>e.disabled=false);fill();setRestoreVersion(v=>v+1);refresh();setStatus("Respaldo restaurado.")}catch(err){setStatus(`No se restauró el respaldo: ${(err as Error).message}`)}finally{input.value=""}}
 async function docx(){try{if(record.current)download(await createDocx(record.current),"lectura-de-la-realidad.docx")}catch{setStatus("No se pudo crear el documento.")}}
 const approval=record.current?.approval==="approved"?"Registro aprobado por la docente.":"Registro pendiente de aprobación de la docente.";
 const suggestions=record.current?.suggestions.map(s=><article className="suggestion" key={s.id}><p>Sugerencia de IA · {s.kind==="question"?"Pregunta":"Posibilidad"} · {({pending:"Pendiente",accepted:"Aceptada",edited:"Editada por la docente",rejected:"Rechazada"} as Record<string,string>)[s.review]}</p><p>Texto original de IA: {s.originalText}</p><label htmlFor={`edit-${s.id}`}>Revisar texto de IA</label><textarea key={`${restoreVersion}-${s.id}-${s.text}`} id={`edit-${s.id}`} defaultValue={s.text}/>{([["accepted","Aceptar"],["edited","Guardar edición"],["rejected","Rechazar"]] as const).map(([action,caption])=><button type="button" key={action} onClick={()=>{const edit=root.current?.querySelector<HTMLTextAreaElement>(`#edit-${s.id}`);try{reviewSuggestion(record.current,s.id,action,edit?.value);persist()}catch(e){setStatus((e as Error).message);edit?.focus()}}}>{caption}</button>)}</article>);
 return (<main ref={root}>
  <h1>Lectura de la realidad</h1>
  <p>Registro individual · 3° de preescolar</p>
  <p className="notice">Describe al grupo; no escribas nombres ni datos que permitan identificar a una niña o niño.</p>
  <p className="notice">Este borrador se guarda solo en este navegador. Si borras los datos del navegador o cambias de dispositivo, puedes perderlo. Descarga una copia de respaldo con frecuencia.</p>
  <p id="status" role="status" aria-live="polite">{status}</p>
  <form id="record" onInput={e => {if (!(e.target as HTMLElement).closest("#suggestions")) saveForm();}} onSubmit={e => { e.preventDefault(); saveForm(); }}>
    <fieldset><legend>Observaciones del grupo</legend>
      <label htmlFor="learning">¿Qué aprendizajes o avances has observado en el grupo recientemente? (obligatoria)</label><textarea id="learning" required />
      <label htmlFor="difficulties">¿En qué actividades o situaciones has notado dificultades que se repiten en el grupo? ¿Qué viste o escuchaste? (obligatoria)</label><textarea id="difficulties" required />
      <label htmlFor="interests">¿Qué intereses, preguntas o formas de participar has observado en las niñas y los niños?</label><textarea id="interests" />
    </fieldset>
    <fieldset><legend>Familias y comunidad</legend>
      <p className="hint">Si no tienes información, puedes escribir “No lo sé todavía”.</p>
      <label htmlFor="families">¿Qué características de las familias o la comunidad ayudan a comprender la vida cotidiana del grupo?</label><textarea id="families" />
      <label htmlFor="community">¿Hay alguna situación de la comunidad que esté influyendo en la asistencia, participación o aprendizaje del grupo? ¿Cómo lo has notado?</label><textarea id="community" />
    </fieldset>
    <fieldset><legend>Recursos y barreras</legend>
      <label htmlFor="resources">¿Con qué espacios, materiales o apoyos cuenta la escuela para trabajar con este grupo? (obligatoria)</label><textarea id="resources" required />
      <label htmlFor="barriers">¿Qué limitaciones de tiempo, espacio, materiales o apoyo afectan el trabajo con el grupo?</label><textarea id="barriers" />
      <label htmlFor="strengths">¿Qué fortalezas tuyas o de otras personas de la escuela podrían ayudar a atender una de estas situaciones?</label><textarea id="strengths" />
    </fieldset>
    <fieldset><legend>Registro de Lectura de la realidad</legend>
      <p className="hint">Escribe observaciones y tus explicaciones en espacios separados. Tus respuestas anteriores permanecen disponibles arriba.</p>
      <label htmlFor="context">Contexto del grupo y la escuela · interpretación de la docente</label><textarea id="context" />
      <label htmlFor="observations">Observaciones de la docente · lo que viste o escuchaste</label><textarea id="observations" />
      <label htmlFor="interpretations">Interpretaciones de la docente · lo que crees que puede significar</label><textarea id="interpretations" />
      <label htmlFor="resourcesAndBarriers">Recursos y barreras · interpretación de la docente</label><textarea id="resourcesAndBarriers" />
      <label htmlFor="challenges">Situaciones o desafíos relevantes · interpretación de la docente</label><textarea id="challenges" />
      <h2>Preguntas y posibilidades de IA</h2>
      <p className="hint">La IA necesita conexión. Revisa el contexto antes de enviarlo; las sugerencias no son observaciones ni diagnósticos del grupo.</p>
      <button type="button" id="samples" onClick={request} disabled={busy || !record.current}>Pedir sugerencias de IA</button>
      <div id="suggestions">{suggestions}</div>
      <label htmlFor="conclusions">Conclusiones de la docente</label><textarea id="conclusions" />
    </fieldset>
    <button type="submit">Guardar borrador</button>
    <button type="button" id="approve" onClick={approve}>Aprobar registro</button>
    <p id="approval" role="status" aria-live="polite">{approval}</p>
  </form>
  <section aria-label="Respaldo y exportación">
    <h2>Respaldo y documento</h2>
    <button id="backup" onClick={backup} type="button">Descargar respaldo editable (.json)</button>
    <label htmlFor="restore">Restaurar respaldo (.json)</label><input id="restore" onChange={restore} type="file" accept=".json,application/json" />
    <button id="docx" onClick={docx} type="button">Descargar documento (.docx)</button>
  </section>
</main>);
}
createRoot(document.getElementById("root")!).render(<App/>);
