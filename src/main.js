import "./style.css";
import { createClient } from "@supabase/supabase-js";
import { createDb } from "./db.js";
import { createSample } from "./ai.js";
import { createDictation, createTts } from "./voice.js";
import { startApp } from "./app.js";

const $ = (id) => document.getElementById(id);
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!URL_ || !ANON) {
  $("loading").textContent = "Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.";
} else {
  const supabase = createClient(URL_, ANON);
  let arrancada = false;

  // Fotos de progreso en Supabase Storage (carpeta privada por usuario).
  function createAssets(uid) {
    const urls = new Map();
    return {
      async upload(file) {
        const id = crypto.randomUUID().replace(/-/g, "");
        const { error } = await supabase.storage.from("fotos").upload(uid + "/" + id, file, { contentType: file.type || "image/jpeg" });
        if (error) throw error;
        return { id };
      },
      async url(id) {
        if (urls.has(id)) return urls.get(id);
        const { data, error } = await supabase.storage.from("fotos").createSignedUrl(uid + "/" + id, 60 * 60 * 12);
        if (error) return null;
        urls.set(id, data.signedUrl);
        return data.signedUrl;
      },
    };
  }

  async function arrancar(session) {
    if (arrancada) return;
    arrancada = true;
    $("auth").hidden = true; $("loading").hidden = false;
    const uid = session.user.id;
    let db;
    try { db = await createDb(supabase, uid); }
    catch (e) { $("loading").textContent = "No se pudo cargar tu cuenta. Recarga la página."; arrancada = false; return; }
    const perfil = db.peek("perfil/inicio") || {};
    const getToken = async () => (await supabase.auth.getSession()).data.session?.access_token;
    const caps = { db, sample: createSample(getToken), dictation: createDictation(), tts: createTts(), assets: createAssets(uid) };
    $("loading").hidden = true; $("app").hidden = false;
    startApp({
      use: async (name) => caps[name] || null,
      inicio: perfil.inicio,
      onSignOut: async () => { await supabase.auth.signOut(); location.reload(); },
    });
  }

  function mostrarLogin() {
    $("loading").hidden = true; $("auth").hidden = false;
    const st = $("a-status");
    const datos = () => ({ email: $("a-email").value.trim(), password: $("a-pass").value });
    $("a-login").onclick = async () => {
      st.className = "status"; st.textContent = "Entrando…";
      const { data, error } = await supabase.auth.signInWithPassword(datos());
      if (error) { st.textContent = "Email o contraseña incorrectos."; return; }
      arrancar(data.session);
    };
    $("a-signup").onclick = async () => {
      const d = datos();
      if (!d.email || d.password.length < 8) { st.textContent = "Pon tu email y una contraseña de 8 caracteres o más."; return; }
      st.className = "status"; st.textContent = "Creando la cuenta…";
      const { data, error } = await supabase.auth.signUp(d);
      if (error) { st.textContent = "No se pudo crear la cuenta: " + error.message; return; }
      if (data.session) arrancar(data.session);
      else { st.className = "status ok"; st.textContent = "Cuenta creada. Revisa tu email para confirmarla y después pulsa Entrar."; }
    };
    $("a-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") $("a-login").click(); });
  }

  supabase.auth.getSession().then(({ data }) => (data.session ? arrancar(data.session) : mostrarLogin()));
}
