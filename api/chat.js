// POST /api/chat — pasarela entre el asistente de la app y Gemini.
// Solo responde a usuarios con sesión válida de Supabase, para que nadie más gaste tu clave.
import { gemini } from "./_gemini.js";
import { llamadasHoy, registrarUso } from "./_uso.js";

// Límite de mensajes al chat por persona y día (fase de prueba). Se cambia en Vercel.
const LIMITE_DIARIO = Number(process.env.LIMITE_CHAT_DIARIO || 60);

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const ANON = process.env.VITE_SUPABASE_ANON_KEY;

// Límite sencillo por usuario: 40 peticiones cada 10 minutos (en memoria de la función).
const usos = new Map();
function permitido(uid) {
  const ahora = Date.now(), v = (usos.get(uid) || []).filter((t) => ahora - t < 600000);
  v.push(ahora); usos.set(uid, v);
  return v.length <= 40;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Solo POST" });
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!token) return res.status(401).json({ error: "Sin sesión" });
  const u = await fetch(SUPABASE_URL + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + token } });
  if (!u.ok) return res.status(401).json({ error: "Sesión no válida" });
  const user = await u.json();
  if (!permitido(user.id)) return res.status(429).json({ error: "Demasiadas peticiones" });
  if ((await llamadasHoy(user.id)) >= LIMITE_DIARIO) return res.status(429).json({ error: "Has llegado al límite de mensajes de hoy. Mañana más." });

  const { contents, tools } = req.body || {};
  if (!Array.isArray(contents) || !contents.length || JSON.stringify(contents).length > 300000) return res.status(400).json({ error: "Petición no válida" });
  try {
    const data = await gemini({
      contents,
      ...(Array.isArray(tools) && tools.length ? { tools: [{ functionDeclarations: tools }] } : {}),
      generationConfig: { temperature: 0.6 },
    });
    await registrarUso(user.id, "chat", data);
    res.status(200).json(data);
  } catch (e) {
    res.status(e.status === 429 ? 429 : 502).json({ error: e.message });
  }
}
