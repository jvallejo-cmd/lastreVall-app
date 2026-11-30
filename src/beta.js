// Fase de prueba con amigos:
//  · Bienvenida para quien aún no ha rellenado su ficha.
//  · Botón de opinión para todos.
//  · Panel del administrador: invitaciones, uso y coste de la IA por persona, opiniones.
//  · A quien no es administrador se le ocultan la Ruta y los agentes de tu proyecto de creador.

const $ = (id) => document.getElementById(id);
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) { if (k === "class") n.className = attrs[k]; else if (k === "text") n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
  for (const c of kids) if (c != null) n.append(c);
  return n;
}
const euros = (usd) => (usd * 0.93).toLocaleString("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fechaCorta = (iso) => (iso ? new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" }).format(new Date(iso)) : "—");

export async function startBeta({ supabase, getToken, tienePerfil }) {
  const box = $("beta");
  if (!tienePerfil) bienvenida();
  box.append(opinion(supabase));

  const token = await getToken();
  let r;
  try { r = await fetch("/api/admin", { headers: { Authorization: "Bearer " + token } }); } catch { r = null; }
  if (!r || r.status === 403 || !r.ok) { ocultarProyectoCreador(); return; }
  box.prepend(panelAdmin(await r.json(), getToken));
}

function bienvenida() {
  const hoy = $("v-hoy");
  if (!hoy) return;
  const empezar = el("button", { class: "btn", type: "button", text: "Crear mi plan" });
  empezar.addEventListener("click", () => { if (window.lastreEmpezarEntrevista) window.lastreEmpezarEntrevista(); else location.hash = "chat"; });
  const c = el("section", { class: "card", style: "border-color:var(--accent)", "data-bienvenida": "1" },
    el("div", null, el("p", { class: "label", text: "Fase de prueba" }), el("h2", { text: "Bienvenido a Lastre" })),
    el("p", { text: "Antes de empezar, el asistente te hace unas preguntas: tu objetivo, tu salud, tu experiencia, qué días puedes entrenar, dónde entrenas y qué te gusta comer. Con eso te crea tu plan de entreno y tu menú. Son unos 10 minutos." }),
    el("p", { class: "note", text: "Lo que ves debajo es un plan de ejemplo; se cambia por el tuyo al terminar la entrevista. Lastre es una herramienta que te acompaña, no un entrenador ni un nutricionista: si tienes dolor, una lesión o alguna condición médica, consulta a un profesional." }),
    el("div", { class: "actions-row", style: "justify-content:flex-start" }, empezar));
  hoy.prepend(c);
}

function opinion(supabase) {
  const st = el("p", { class: "status", role: "status" });
  const ta = el("textarea", { id: "fb-texto", rows: "3", maxlength: "2000", placeholder: "Qué te ha gustado, qué no entiendes, qué echas de menos…", style: "width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:9px 11px" });
  const btn = el("button", { class: "btn", type: "button", text: "Enviar opinión" });
  btn.addEventListener("click", async () => {
    const texto = ta.value.trim();
    if (texto.length < 3) { st.textContent = "Escribe algo antes de enviar."; return; }
    btn.disabled = true; st.className = "status"; st.textContent = "Enviando…";
    const { error } = await supabase.from("feedback").insert({ texto });
    btn.disabled = false;
    if (error) { st.textContent = "No se pudo enviar. Prueba otra vez."; return; }
    ta.value = ""; st.className = "status ok"; st.textContent = "¡Gracias! Lo leo todo.";
  });
  return el("section", { class: "card", "aria-labelledby": "fb-h" },
    el("div", null, el("p", { class: "label", text: "Fase de prueba" }), el("h3", { id: "fb-h", text: "¿Qué mejorarías?" })),
    ta, el("div", { class: "actions-row" }, btn), st);
}

function ocultarProyectoCreador() {
  const tab = $("tab-ruta"); if (tab) tab.hidden = true;
  if (location.hash === "#ruta") location.hash = "hoy";
  document.querySelectorAll("#v-equipo .member").forEach((m) => {
    if (/Productor de contenido|Analista de negocio/.test(m.textContent)) m.hidden = true;
  });
}

function panelAdmin(datos, getToken) {
  const sec = el("section", { class: "card", "aria-labelledby": "adm-h", style: "border-color:var(--accent)" });
  sec.append(el("div", null, el("p", { class: "label", text: "Solo lo ves tú · últimos 30 días" }), el("h2", { id: "adm-h", text: "Fase de prueba" })));

  // Resumen
  const t = datos.total;
  sec.append(el("div", { class: "metrics" },
    el("div", { class: "field" }, el("label", { text: "Probadores" }), el("b", { class: "num", style: "font-size:1.6rem", text: String(t.usuarios) })),
    el("div", { class: "field" }, el("label", { text: "Mensajes al chat" }), el("b", { class: "num", style: "font-size:1.6rem", text: String(t.mensajesChat) })),
    el("div", { class: "field" }, el("label", { text: "Coste IA aprox." }), el("b", { class: "num", style: "font-size:1.6rem", text: euros(t.costeUsd) }))));

  // Tabla por persona
  const tabla = el("table", { style: "width:100%;border-collapse:collapse;font-size:.85rem" },
    el("thead", null, el("tr", null, ...["Persona", "Alta", "Plan", "Días con registro", "Mensajes", "Agentes", "Coste IA"].map((h) => el("th", { style: "text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);color:var(--muted);font-weight:600", text: h })))),
    el("tbody", null, ...datos.usuarios.map((u) => el("tr", null,
      el("td", { style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: u.email }),
      el("td", { class: "num", style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: fechaCorta(u.alta) }),
      el("td", { style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: u.entrevistaHecha ? "Hecho" : "Pendiente" }),
      el("td", { class: "num", style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: u.diasConRegistro + " de 30" }),
      el("td", { class: "num", style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: String(u.mensajesChat) }),
      el("td", { class: "num", style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: String(u.llamadasAgentes) }),
      el("td", { class: "num", style: "padding:6px 8px;border-bottom:1px solid var(--line)", text: euros(u.costeUsd) })))));
  sec.append(el("div", { style: "overflow-x:auto" }, tabla));
  sec.append(el("p", { class: "note", text: "El coste es una estimación con el precio de Gemini por millón de tokens (cámbialo con PRECIO_ENTRADA_M y PRECIO_SALIDA_M en Vercel). Con más de 10 días con registro al mes, esa persona usa la app de verdad." }));

  // Invitaciones
  const nota = el("input", { type: "text", id: "inv-nota", placeholder: "Para quién (por ejemplo: Iker)" });
  const cant = el("input", { type: "number", id: "inv-cant", min: "1", max: "20", value: "1" });
  const crear = el("button", { class: "btn", type: "button", text: "Crear invitación" });
  const salida = el("div", { style: "display:flex;flex-direction:column;gap:8px" });
  crear.addEventListener("click", async () => {
    crear.disabled = true;
    try {
      const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await getToken()) }, body: JSON.stringify({ cantidad: Number(cant.value) || 1, nota: nota.value.trim() }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      salida.textContent = "";
      j.codigos.forEach((c) => salida.append(tarjetaInvitacion(c)));
    } catch (e) { salida.textContent = "No se pudo crear: " + (e.message || "error"); }
    crear.disabled = false;
  });
  sec.append(el("h3", { text: "Invitar a un amigo" }),
    el("div", { class: "row" }, el("div", { class: "field", style: "flex:1;min-width:160px" }, el("label", { for: "inv-nota", text: "Para quién" }), nota), el("div", { class: "field", style: "width:90px" }, el("label", { for: "inv-cant", text: "Cuántas" }), cant), crear),
    salida);

  const usadas = datos.invitaciones.filter((i) => i.usos > 0).length;
  sec.append(el("p", { class: "note", text: datos.invitaciones.length + " invitaciones creadas · " + usadas + " usadas" }));

  // Opiniones
  sec.append(el("h3", { text: "Opiniones" }));
  if (!datos.opiniones.length) sec.append(el("p", { class: "note", text: "Todavía no ha llegado ninguna." }));
  datos.opiniones.forEach((o) => sec.append(el("div", { style: "border-left:2px solid var(--accent);padding:4px 10px" },
    el("p", { class: "label", text: o.email + " · " + fechaCorta(o.creado) }), el("p", { style: "white-space:pre-wrap", text: o.texto }))));
  return sec;
}

function tarjetaInvitacion(codigo) {
  const url = location.origin;
  const mensaje = "¡Ey! Estoy probando Lastre, una app para entrenar con lastre y organizar la comida. ¿Me ayudas a probarla?\n\n1. Entra en " + url + "\n2. Pulsa «Crear cuenta» con tu email y este código: " + codigo + "\n3. Añádela a la pantalla de inicio del móvil.\n\nY cuéntame qué mejorarías desde la pestaña Yo 🙏";
  const pre = el("p", { style: "white-space:pre-wrap;font-size:.85rem;border:1px solid var(--line);border-radius:8px;padding:10px;background:var(--bg);user-select:all", text: mensaje });
  const st = el("span", { class: "status" });
  const copiar = el("button", { class: "btn-ghost", type: "button", text: "Copiar mensaje" });
  copiar.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(mensaje); st.className = "status ok"; st.textContent = "Copiado"; }
    catch { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); st.textContent = "Selecciónalo y cópialo"; }
  });
  return el("div", { style: "display:flex;flex-direction:column;gap:6px" }, el("b", { class: "num", text: codigo }), pre, el("div", { class: "actions-row" }, st, copiar));
}
