// /api/admin — panel de la fase de prueba (solo para los emails de ADMIN_EMAILS).
//  GET  → uso de la IA y actividad de cada probador en los últimos 30 días, invitaciones y opiniones.
//  POST {cantidad, nota, max_usos} → crea códigos de invitación.
import { randomBytes } from "node:crypto";
import { esAdmin } from "./_admin.js";
import { coste, sbAdmin } from "./_uso.js";

async function usuarioDe(req) {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!token) return null;
  const r = await fetch(process.env.VITE_SUPABASE_URL + "/auth/v1/user", { headers: { apikey: process.env.VITE_SUPABASE_ANON_KEY, Authorization: "Bearer " + token } });
  return r.ok ? r.json() : null;
}

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin letras que se confunden (I, O, 0, 1)
const nuevoCodigo = () => "LASTRE-" + [...randomBytes(6)].map((b) => ALFABETO[b % ALFABETO.length]).join("");

export default async function handler(req, res) {
  const user = await usuarioDe(req);
  if (!user) return res.status(401).json({ error: "Sin sesión" });
  if (!esAdmin(user.email)) return res.status(403).json({ error: "Solo para administradores" });
  const sb = sbAdmin();

  if (req.method === "POST") {
    const cantidad = Math.min(20, Math.max(1, Number(req.body?.cantidad) || 1));
    const max = Math.min(50, Math.max(1, Number(req.body?.max_usos) || 1));
    const nota = String(req.body?.nota || "").slice(0, 80) || null;
    const filas = Array.from({ length: cantidad }, () => ({ code: nuevoCodigo(), nota, max_usos: max }));
    const { error } = await sb.from("invites").insert(filas);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ codigos: filas.map((f) => f.code) });
  }
  if (req.method !== "GET") return res.status(405).json({ error: "Método no permitido" });

  const desde = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const [usuarios, uso, registros, invites, opiniones, fichas] = await Promise.all([
    sb.auth.admin.listUsers({ perPage: 200 }),
    sb.from("uso_ia").select("user_id,dia,origen,llamadas,tokens_in,tokens_out").gte("dia", desde),
    sb.from("docs").select("user_id,path").like("path", "log/%").gte("path", "log/" + desde),
    sb.from("invites").select("code,nota,max_usos,usos,activa,creada").order("creada", { ascending: false }).limit(100),
    sb.from("feedback").select("user_id,texto,creado").order("creado", { ascending: false }).limit(50),
    sb.from("docs").select("user_id,data").eq("path", "perfil/inicio"),
  ]);
  for (const r of [usuarios, uso, registros, invites, opiniones, fichas]) if (r.error) return res.status(500).json({ error: r.error.message });

  const conPlan = new Set(fichas.data.filter((f) => f.data && f.data.entrevistaHecha).map((f) => f.user_id));
  const email = Object.fromEntries(usuarios.data.users.map((u) => [u.id, u.email]));
  const filas = usuarios.data.users.map((u) => {
    const mio = uso.data.filter((x) => x.user_id === u.id);
    const chat = mio.filter((x) => x.origen === "chat");
    const tin = mio.reduce((s, x) => s + Number(x.tokens_in), 0), tout = mio.reduce((s, x) => s + Number(x.tokens_out), 0);
    return {
      email: u.email,
      alta: u.created_at,
      ultimoAcceso: u.last_sign_in_at,
      invitacion: u.user_metadata?.invite || null,
      entrevistaHecha: conPlan.has(u.id),
      diasConRegistro: registros.data.filter((x) => x.user_id === u.id).length,
      mensajesChat: chat.reduce((s, x) => s + x.llamadas, 0),
      llamadasAgentes: mio.filter((x) => x.origen !== "chat").reduce((s, x) => s + x.llamadas, 0),
      diasActivosChat: new Set(chat.map((x) => x.dia)).size,
      tokensEntrada: tin, tokensSalida: tout, costeUsd: coste(tin, tout),
    };
  }).sort((a, b) => b.costeUsd - a.costeUsd);

  res.status(200).json({
    desde, usuarios: filas,
    total: { usuarios: filas.length, costeUsd: filas.reduce((s, f) => s + f.costeUsd, 0), mensajesChat: filas.reduce((s, f) => s + f.mensajesChat, 0) },
    invitaciones: invites.data,
    opiniones: opiniones.data.map((o) => ({ email: email[o.user_id] || "—", texto: o.texto, creado: o.creado })),
  });
}
