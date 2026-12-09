import React, {useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {loadRecord, saveRecord, reviewSuggestion, approveRecord, requiredAnswers} from "./record.ts";
import {requestSuggestions} from "./ai.ts";
import {exportBackup, importBackup, createDocx} from "./export.ts";
type Entry = {text:string; origin:string};
type Suggestion = {id:string; kind:string; review:string; originalText:string; text:string};
type RecordData = {answers: Record<string, Entry>; sections: Record<string, Entry>; suggestions: Suggestion[]; approval:string};
type FieldDef = [id:string, label:string, short:string, required?:boolean];

const GROUPS: {title:string; hint?:string; fields:FieldDef[]}[] = [
  {title: "Observaciones del grupo", fields: [
    ["learning", "¿Qué aprendizajes o avances has observado en el grupo recientemente?", "Aprendizajes", true],
    ["difficulties", "¿En qué actividades o situaciones has notado dificultades que se repiten en el grupo? ¿Qué viste o escuchaste?", "Dificultades", true],
    ["interests", "¿Qué intereses, preguntas o formas de participar has observado en las niñas y los niños?", "Intereses"],
  ]},
  {title: "Familias y comunidad", hint: "Si no tienes información, puedes escribir “No lo sé todavía”.", fields: [
    ["families", "¿Qué características de las familias o la comunidad ayudan a comprender la vida cotidiana del grupo?", "Familias"],
    ["community", "¿Hay alguna situación de la comunidad que esté influyendo en la asistencia, participación o aprendizaje del grupo? ¿Cómo lo has notado?", "Comunidad"],
  ]},
  {title: "Recursos y barreras", fields: [
    ["resources", "¿Con qué espacios, materiales o apoyos cuenta la escuela para trabajar con este grupo?", "Recursos", true],
    ["barriers", "¿Qué limitaciones de tiempo, espacio, materiales o apoyo afectan el trabajo con el grupo?", "Barreras"],
    ["strengths", "¿Qué fortalezas tuyas o de otras personas de la escuela podrían ayudar a atender una de estas situaciones?", "Fortalezas"],
  ]},
];
const RECORD: FieldDef[] = [
  ["context", "Contexto del grupo y la escuela · interpretación de la docente", "Contexto"],
  ["observations", "Observaciones de la docente · lo que viste o escuchaste", "Observaciones"],
  ["interpretations", "Interpretaciones de la docente · lo que crees que puede significar", "Interpretaciones"],
  ["resourcesAndBarriers", "Recursos y barreras · interpretación de la docente", "Recursos y barreras"],
  ["challenges", "Situaciones o desafíos relevantes · interpretación de la docente", "Desafíos"],
];
const CONCLUSIONS: FieldDef = ["conclusions", "Conclusiones de la docente", "Conclusiones"];
const INTAKE = GROUPS.flatMap(g => g.fields);
const SHORT: Record<string, string> = Object.fromEntries(INTAKE.map(f => [f[0], f[2]]));
const EXAMPLES: Record<string, string> = {
  learning: "La mayoría ya reconoce su nombre escrito y cuenta hasta diez objetos.",
  difficulties: "En los juegos por equipos les cuesta esperar turnos; varios dicen “yo primero”.",
  interests: "Preguntan por los animales del huerto y juegan a vender como en el mercado.",
  families: "Muchas familias trabajan en el comercio y recogen a sus hijos por la tarde.",
  community: "En temporada de lluvias faltan más niñas y niños porque se inunda la calle.",
  resources: "Patio techado, un huerto pequeño y biblioteca de aula.",
  barriers: "Solo hay un patio para tres grupos y se usa por turnos.",
  strengths: "La maestra de 2° sabe música y podría apoyar con canciones para esperar turnos.",
  context: "Escuela urbana cerca del mercado; grupo de 25 con mucha participación oral.",
  observations: "En los juegos por equipos, la mitad del grupo deja la actividad cuando no le toca.",
  interpretations: "Tal vez aún no tienen estrategias para esperar sin perder el interés.",
  resourcesAndBarriers: "El huerto permite trabajar en equipos pequeños, pero el patio se comparte.",
  challenges: "Aprender a esperar turnos y colaborar en juegos por equipos.",
  conclusions: "Dar prioridad a actividades en equipos pequeños usando el huerto.",
};
const TITLES = ["Grupo", "Familias", "Recursos", "Registro", "IA", "Aprobar"];
const LAST = TITLES.length - 1;
const SAVE_DELAY = 800;
const REMIND_MS = 20 * 60 * 1000;
const REVIEW: Record<string, string> = {pending: "Por revisar", accepted: "✓ Usada", edited: "✓ Editada por ti", rejected: "✕ Descartada"};

// The Word library is ~1 MB: fetch it on the first export, not on page load. The service worker keeps it for offline use.
let docxLib: Promise<void> | undefined;
const loadDocx = () => (globalThis as any).docx?.Packer ? Promise.resolve() : docxLib ??= new Promise<void>((ok, fail) => {
  const script = document.createElement("script");
  script.src = "./vendor/docx-9.6.1.iife.js";
  script.onload = () => ok();
  script.onerror = () => { docxLib = undefined; fail(); };
  document.head.append(script);
});
function download(blob:Blob, name:string) { const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }

function Field({def: [id, label, , required], value, showErrors}: {def:FieldDef; value:string; showErrors:boolean}) {
  const [empty, setEmpty] = useState(!value.trim());
  const error = showErrors && required && empty;
  return <div className="field">
    <label htmlFor={id}>{label}{required && <span className="req"> (obligatoria)</span>}</label>
    <textarea id={id} defaultValue={value} required={required} aria-invalid={error || undefined}
      aria-describedby={[error && `${id}-error`, EXAMPLES[id] && `${id}-ej`].filter(Boolean).join(" ") || undefined}
      onInput={e => setEmpty(!e.currentTarget.value.trim())} />
    {error && <p className="error" id={`${id}-error`}>⚠ Esta pregunta es obligatoria.</p>}
    {EXAMPLES[id] && <p className="example" id={`${id}-ej`}>Ej.: {EXAMPLES[id]}</p>}
  </div>;
}

function SuggestionCard({s, onReview}: {s:Suggestion; onReview:(id:string, action:string, text?:string) => string}) {
  const [editing, setEditing] = useState(false);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState("");
  const edit = useRef<HTMLTextAreaElement>(null);
  const decide = (action:string) => { const message = onReview(s.id, action, edit.current?.value); setError(message); if (!message) { setEditing(false); setChanging(false); } };
  return <article className="suggestion" data-review={s.review}>
    <header><span>Sugerencia de IA · {s.kind === "question" ? "Pregunta" : "Posibilidad"}</span><span className="chip" data-review={s.review}>{REVIEW[s.review]}</span></header>
    {editing ? <>
      <label htmlFor={`edit-${s.id}`}>Edita el texto a tu manera</label>
      <textarea id={`edit-${s.id}`} ref={edit} defaultValue={s.text} autoFocus aria-describedby={error ? `edit-${s.id}-error` : undefined} />
      {error && <p className="error" id={`edit-${s.id}-error`}>⚠ {error}</p>}
      <p className="example">Texto original de la IA: {s.originalText}</p>
      <div className="row"><button type="button" className="btn primary" onClick={() => decide("edited")}>Guardar</button><button type="button" className="btn ghost" onClick={() => { setError(""); setEditing(false); }}>Cancelar</button></div>
    </> : <>
      <p className="suggestion-text">{s.text}</p>
      {s.review === "edited" && <p className="example">Texto original de la IA: {s.originalText}</p>}
      {s.review === "pending" || changing
        ? <div className="row"><button type="button" className="btn primary" onClick={() => decide("accepted")}>Usar</button><button type="button" className="btn" onClick={() => setEditing(true)}>Editar</button><button type="button" className="btn ghost" onClick={() => decide("rejected")}>Descartar</button></div>
        : <button type="button" className="link" onClick={() => setChanging(true)}>Cambiar decisión</button>}
    </>}
  </article>;
}

function Saved({saving, savedAt}: {saving:boolean; savedAt:number}) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 15000); return () => clearInterval(t); }, []);
  const min = Math.floor((Date.now() - savedAt) / 60000);
  return <span className="saved">{saving ? "Guardando…" : !savedAt ? "✓ Guardado en este navegador" : `✓ Guardado · ${min < 1 ? "hace un momento" : min < 60 ? `hace ${min} min` : "hace más de una hora"}`}</span>;
}

function BackupReminder({backupAt, savedAt, onBackup, onSnooze}: {backupAt:number; savedAt:number; onBackup:() => void; onSnooze:() => void}) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setTimeout(() => tick(x => x + 1), Math.max(0, backupAt + REMIND_MS - Date.now()) + 50); return () => clearTimeout(t); }, [backupAt]);
  const show = Date.now() - backupAt >= REMIND_MS && savedAt > backupAt;
  return <div className="reminder" role="status">{show && <>
    <span>Llevas un rato trabajando. ¿Guardas una copia de seguridad?</span>
    <span className="row"><button type="button" className="btn primary" onClick={onBackup}>Guardar copia</button><button type="button" className="btn ghost" onClick={onSnooze}>Ahora no</button></span>
  </>}</div>;
}

function App() {
  const [initial] = useState(() => { try { return loadRecord(localStorage) as RecordData; } catch { return null; } });
  const record = useRef<RecordData | null>(initial);
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [, setRevision] = useState(0);
  const [version, setVersion] = useState(0); // remounts fields after a backup is opened
  const [status, setStatus] = useState(initial ? "" : "No se pudo abrir el borrador guardado. Abre una copia de seguridad para continuar.");
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(0);
  const [backupAt, setBackupAt] = useState(Date.now);
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const refresh = () => setRevision(x => x + 1);

  function persist(message = "") {
    try { saveRecord(localStorage, record.current); setSavedAt(Date.now()); setStatus(s => message || (s.startsWith("No se pudo guardar") ? "" : s)); }
    catch { setStatus("No se pudo guardar. Copia tu texto antes de cerrar esta página."); }
    setSaving(false); refresh();
  }
  // Copies the text boxes into the record; runs after a pause in typing and before every action that reads the record.
  function flush() {
    clearTimeout(timer.current); timer.current = undefined;
    const r = record.current; if (!r || !form.current) return;
    let changed = false;
    for (const [key, entry] of Object.entries({...r.answers, ...r.sections})) {
      const field = form.current.querySelector<HTMLTextAreaElement>(`#${key}`);
      if (field && field.value !== entry.text) { entry.text = field.value; changed = true; }
    }
    if (changed) { r.approval = "needs-approval"; persist(); } else setSaving(false);
  }
  const flushRef = useRef(flush); flushRef.current = flush;
  useEffect(() => {
    const save = () => flushRef.current();
    const hidden = () => { if (document.hidden) save(); };
    addEventListener("pagehide", save); document.addEventListener("visibilitychange", hidden);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    return () => { removeEventListener("pagehide", save); document.removeEventListener("visibilitychange", hidden); };
  }, []);
  useEffect(() => { if (step === LAST) setShowErrors(true); }, [step]);

  function go(n:number, focus = "paso-actual") { flush(); setStep(n); scrollTo(0, 0); requestAnimationFrame(() => document.getElementById(focus)?.focus()); }
  function openSend() { flush(); setConfirmed(false); dialog.current?.showModal(); }
  async function send() {
    dialog.current?.close();
    const r = record.current; if (!r) return;
    const approvedContext = r.approval === "approved" ? r.sections.context.text : "";
    setBusy(true); setStatus("Generando sugerencias…");
    try { const message = await requestSuggestions(r, fetch, approvedContext); if (message) setStatus(message); else persist("Hay sugerencias nuevas para revisar."); }
    catch { setStatus("No se pudieron generar sugerencias. Inténtalo de nuevo."); }
    finally { setBusy(false); }
  }
  function review(id:string, action:string, text?:string) {
    try { reviewSuggestion(record.current, id, action, text); persist("Decisión guardada."); return ""; }
    catch (e) { setStatus((e as Error).message); return (e as Error).message; }
  }
  function approve() {
    flush(); setShowErrors(true);
    try { approveRecord(record.current); persist("Registro aprobado."); } catch (e) { setStatus((e as Error).message); refresh(); }
  }
  function backup() {
    flush();
    try { download(new Blob([exportBackup(record.current)], {type: "application/json"}), "eduplanes-copia-de-seguridad.json"); setBackupAt(Date.now()); setStatus("Copia de seguridad descargada."); }
    catch { setStatus("No se pudo descargar la copia de seguridad."); }
  }
  async function restore(e:React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget; const file = input.files?.[0]; if (!file) return;
    try {
      const restored = importBackup(await file.text());
      if (!window.confirm("Al abrir esta copia, se reemplazará el registro actual. ¿Deseas continuar?")) return;
      saveRecord(localStorage, restored);
      clearTimeout(timer.current); timer.current = undefined;
      record.current = restored; setSaving(false); setBackupAt(Date.now()); setVersion(v => v + 1);
      setStatus("Copia de seguridad abierta.");
    } catch (err) { setStatus(`No se abrió la copia de seguridad: ${(err as Error).message}`); }
    finally { input.value = ""; }
  }
  async function docx() {
    flush(); setPreparing(true);
    try { await loadDocx(); download(await createDocx(record.current), "lectura-de-la-realidad.docx"); }
    catch { setStatus("No se pudo crear el documento."); }
    finally { setPreparing(false); }
  }

  const statusLine = <p className="status" id="status" role="status" aria-live="polite">{status}</p>;
  const openBackup = <><input id="restore" className="sr-only" type="file" accept=".json,application/json" onChange={restore} /><label htmlFor="restore" className="btn">Abrir copia de seguridad</label></>;
  const header = <header><h1>Lectura de la realidad<small>Registro individual · 3° de preescolar</small></h1>{record.current && <Saved saving={saving} savedAt={savedAt} />}</header>;
  const r = record.current;
  if (!r) return <main>{header}<div className="callout">{statusLine}</div>{openBackup}</main>;

  const value = (id:string) => (r.answers[id] ?? r.sections[id]).text;
  const field = (def:FieldDef) => <Field key={`${version}-${def[0]}`} def={def} value={value(def[0])} showErrors={showErrors} />;
  const approved = r.approval === "approved";
  const pending = r.suggestions.filter(s => s.review === "pending").length;
  const missing = requiredAnswers.filter(id => !value(id).trim());
  const done = [
    ...GROUPS.map(g => g.fields.some(([id]) => value(id).trim()) && g.fields.every(([id, , , req]) => !req || value(id).trim())),
    RECORD.some(([id]) => value(id).trim()),
    r.suggestions.length > 0 && pending === 0,
    approved,
  ];
  const blockers = [
    ...missing.map(id => <li key={id}>Falta responder <strong>{SHORT[id]}</strong> · <button type="button" className="link" onClick={() => go(GROUPS.findIndex(g => g.fields.some(f => f[0] === id)), id)}>Ir a la pregunta</button></li>),
    ...(pending ? [<li key="ia">Falta revisar {pending} {pending === 1 ? "sugerencia" : "sugerencias"} de IA · <button type="button" className="link" onClick={() => go(4)}>Ir a las sugerencias</button></li>] : []),
  ];

  return <main>
    {header}
    <ol className="steps" aria-label="Pasos">{TITLES.map((t, i) => <li key={t}><button type="button" aria-current={i === step ? "step" : undefined} data-done={done[i] || undefined} onClick={() => go(i)}><span>{done[i] && "✓ "}{t}</span></button></li>)}</ol>
    <BackupReminder backupAt={backupAt} savedAt={savedAt} onBackup={backup} onSnooze={() => setBackupAt(Date.now())} />
    <p className="eyebrow" id="paso-actual" tabIndex={-1}>Paso {step + 1} de {TITLES.length}</p>
    <form id="record" ref={form} onSubmit={e => { e.preventDefault(); flush(); }}
      onInput={e => { if ((e.target as HTMLElement).closest(".suggestion, dialog, .exports")) return; setSaving(true); clearTimeout(timer.current); timer.current = window.setTimeout(flush, SAVE_DELAY); }}
      onBlur={() => { if (timer.current) flush(); }}>
      {GROUPS.map((g, i) => <section className="step" key={g.title} hidden={step !== i}>
        <h2>{g.title}</h2>
        {g.hint && <p className="hint">{g.hint}</p>}
        {i === 0 && <div className="callout"><strong>Describe al grupo; no escribas nombres ni datos que permitan identificar a una niña o niño.</strong><span>Este borrador se guarda solo en este navegador. Si borras los datos del navegador o cambias de computadora, puedes perderlo. Guarda una copia de seguridad con frecuencia.</span></div>}
        {g.fields.map(field)}
      </section>)}
      <section className="step" hidden={step !== 3}>
        <h2>Registro de Lectura de la realidad</h2>
        <p className="hint">Escribe lo que viste y lo que crees que significa en espacios separados. Tus respuestas siguen disponibles en los pasos anteriores.</p>
        {RECORD.map(field)}
      </section>
      <section className="step" hidden={step !== 4}>
        <h2>Preguntas y posibilidades de IA</h2>
        <p className="hint">La IA necesita conexión a internet. Antes de enviar, verás exactamente qué texto se enviará. Las sugerencias no son observaciones ni diagnósticos del grupo.</p>
        <button type="button" className="btn" id="samples" onClick={openSend} disabled={busy}>{busy ? "Generando…" : "Pedir sugerencias de IA"}</button>
        <dialog ref={dialog} className="send" aria-labelledby="send-title">
          <h2 id="send-title">Revisa lo que se enviará a la IA</h2>
          <p>Se envían tus respuestas de Grupo, Familias y Recursos{approved ? ", y el contexto del registro aprobado" : ""}:</p>
          <dl>
            {INTAKE.map(([id, , short]) => <React.Fragment key={id}><dt>{short}</dt><dd>{value(id).trim() || <em>Sin respuesta</em>}</dd></React.Fragment>)}
            {approved && <><dt>Contexto aprobado</dt><dd>{r.sections.context.text.trim() || <em>Sin respuesta</em>}</dd></>}
          </dl>
          <div className="send-actions">
          <label className="check"><input type="checkbox" id="send-confirm" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />Confirmo que no incluye nombres ni datos que identifiquen a una niña o niño.</label>
          <div className="row">
            <button type="button" className="btn primary" id="send" disabled={!confirmed} onClick={send}>Enviar a la IA</button>
            <button type="button" className="btn ghost" onClick={() => dialog.current?.close()}>Cancelar</button>
          </div>
          </div>
        </dialog>
        <div id="suggestions">{r.suggestions.map(s => <SuggestionCard key={`${version}-${s.id}`} s={s} onReview={review} />)}</div>
        {field(CONCLUSIONS)}
      </section>
      <section className="step" hidden={step !== LAST}>
        <h2>Revisar, aprobar y descargar</h2>
        <p className="badge" data-ok={approved || undefined} id="approval" role="status">{approved ? "✓ Registro aprobado por la docente." : "Registro pendiente de aprobación de la docente."}</p>
        {!approved && <>
          {blockers.length
            ? <div id="blockers"><p>Antes de aprobar, falta:</p><ul className="checks">{blockers}</ul></div>
            : <p className="ready" id="blockers">✓ Todo listo para aprobar.</p>}
          <button type="button" className="btn primary" id="approve" aria-describedby="blockers" onClick={approve}>Aprobar registro</button>
        </>}
        <h3>Descargar</h3>
        <div className="exports">
          <button type="button" className="btn" id="docx" onClick={docx} disabled={preparing}>{preparing ? "Preparando documento…" : "Descargar documento de Word"}</button>
          <button type="button" className="btn" id="backup" onClick={backup}>Guardar copia de seguridad</button>
          <p className="example">La copia de seguridad te permite seguir trabajando en otra computadora.</p>
          {openBackup}
        </div>
      </section>
    </form>
    {statusLine}
    <nav className="nav" aria-label="Cambiar de paso">
      <button type="button" className="btn ghost" disabled={step === 0} onClick={() => go(step - 1)}>Atrás</button>
      {step < LAST && <button type="button" className="btn primary" onClick={() => go(step + 1)}>Siguiente: {TITLES[step + 1]}</button>}
    </nav>
  </main>;
}
createRoot(document.getElementById("root")!).render(<App/>);
