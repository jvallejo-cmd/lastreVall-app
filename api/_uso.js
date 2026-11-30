// Registro del uso de la IA por usuario (tabla uso_ia) y límite diario de la fase de prueba.
import { createClient } from "@supabase/supabase-js";

export const sbAdmin = () => createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

// Tokens de una respuesta de Gemini. El "pensamiento" del modelo se cobra como salida.
export function tokens(data) {
  const u = (data && data.usageMetadata) || {};
  return { entrada: u.promptTokenCount || 0, salida: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) };
}

export async function registrarUso(uid, origen, data) {
  if (!uid || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const t = tokens(data);
  const { error } = await sbAdmin().rpc("sumar_uso_ia", { p_user: uid, p_origen: origen, p_in: t.entrada, p_out: t.salida });
  if (error) console.error("uso_ia:", error.message);
}

// Llamadas al chat que lleva hoy el usuario (hora de Madrid).
export async function llamadasHoy(uid) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return 0;
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const { data } = await sbAdmin().from("uso_ia").select("llamadas").eq("user_id", uid).eq("dia", hoy).eq("origen", "chat").maybeSingle();
  return (data && data.llamadas) || 0;
}

// Precio aproximado en dólares por millón de tokens (cámbialo en Vercel si Google lo cambia).
export const PRECIO_ENTRADA = Number(process.env.PRECIO_ENTRADA_M || 0.3);
export const PRECIO_SALIDA = Number(process.env.PRECIO_SALIDA_M || 2.5);
export const coste = (tin, tout) => (tin * PRECIO_ENTRADA + tout * PRECIO_SALIDA) / 1e6;
