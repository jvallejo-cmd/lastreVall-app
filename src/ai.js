// Asistente: imita la función "sample" que usaba la app en Claude, pero llama a Gemini
// a través de /api/chat (la clave de Gemini se queda en el servidor).
// Las herramientas (cambiar menú, guardar receta…) se ejecutan aquí, en el navegador,
// con los permisos del propio usuario.

const err = (code, message, text) => Object.assign(new Error(message), { code, message, text });

// Gemini acepta un subconjunto de JSON Schema: limpiamos lo que no entiende.
function limpiaSchema(s) {
  if (!s || typeof s !== "object") return s;
  const out = {};
  for (const k of ["type", "description", "enum", "items", "properties", "required", "minimum", "maximum", "minItems", "maxItems"]) {
    if (s[k] === undefined) continue;
    if (k === "properties") out.properties = Object.fromEntries(Object.entries(s.properties).map(([n, v]) => [n, limpiaSchema(v)]));
    else if (k === "items") out.items = limpiaSchema(s.items);
    else out[k] = s[k];
  }
  if (out.type === "object" && (!out.properties || !Object.keys(out.properties).length)) { out.type = "string"; out.description = (out.description || "") + " (JSON)"; delete out.properties; delete out.required; }
  return out;
}

// Une turnos seguidos del mismo rol (Gemini los quiere alternos).
function aContenidos(input) {
  const turns = typeof input === "string" ? [{ role: "user", content: input }] : input;
  const out = [];
  for (const t of turns) {
    const role = t.role === "assistant" ? "model" : "user";
    const last = out[out.length - 1];
    if (last && last.role === role) last.parts[0].text += "\n\n" + t.content;
    else out.push({ role, parts: [{ text: String(t.content) }] });
  }
  return out;
}

export function createSample(getToken) {
  async function llamar(contents, tools, signal) {
    const token = await getToken();
    if (!token) throw err("session_expired", "Sin sesión");
    let r;
    try {
      r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ contents, tools }),
        signal,
      });
    } catch (e) {
      if (signal && signal.aborted) throw err("cancelled", "Cancelado");
      throw err("upstream_error", "Sin conexión");
    }
    if (r.status === 401) throw err("session_expired", "Sesión caducada");
    if (r.status === 429) throw err("rate_limited", "Demasiadas peticiones");
    if (!r.ok) throw err("upstream_error", "Error " + r.status);
    return r.json();
  }

  async function sample(input, opts = {}) {
    const contents = aContenidos(input);
    const tools = Array.isArray(opts.tools) ? opts.tools : [];
    const decl = tools.map((t) => ({ name: t.name, description: t.description, parameters: limpiaSchema(t.inputSchema || { type: "object", properties: {} }) }));
    let texto = "";
    for (let ronda = 0; ronda < 10; ronda++) {
      const res = await llamar(contents, decl.length ? decl : undefined, opts.signal);
      const cand = res.candidates && res.candidates[0];
      if (!cand || !cand.content) {
        if (res.promptFeedback && res.promptFeedback.blockReason) throw err("refused", "Bloqueado");
        throw err("empty_completion", "Sin respuesta", texto || undefined);
      }
      const parts = cand.content.parts || [];
      const t = parts.filter((p) => p.text && !p.thought).map((p) => p.text).join("");
      if (t) { texto = texto ? texto + "\n\n" + t : t; if (opts.onText) opts.onText({ text: texto, delta: t }); }
      const llamadas = parts.filter((p) => p.functionCall);
      if (!llamadas.length) break;
      contents.push(cand.content);
      const respuestas = [];
      for (const p of llamadas) {
        const tool = tools.find((x) => x.name === p.functionCall.name);
        let result;
        try { result = tool ? await tool.execute(p.functionCall.args || {}, { signal: opts.signal }) : "Error: herramienta desconocida"; }
        catch (e) { result = "Error: " + (e && e.message ? e.message : String(e)); }
        respuestas.push({ functionResponse: { name: p.functionCall.name, response: { result } } });
      }
      contents.push({ role: "user", parts: respuestas });
      if (opts.signal && opts.signal.aborted) throw err("cancelled", "Cancelado", texto || undefined);
    }
    if (!texto) throw err("empty_completion", "Sin respuesta");
    return { text: texto, truncated: false, modelTierApplied: "default" };
  }
  sample.limits = async () => ({ maxPromptBytes: 262144, tools: { maxCount: 20 } });
  return sample;
}
