// Voz con las APIs del propio navegador: dictado (SpeechRecognition) y lectura (speechSynthesis).
// Imitan las capacidades "dictation" y "tts" que usaba la app dentro de Claude.

export function createDictation() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null, state = "idle", stopping = false;
  const hp = new Set(), hf = new Set(), hs = new Set();
  const setState = (s, reason) => { state = s; hs.forEach((h) => h(reason ? { state: s, reason } : { state: s })); };
  const MAP = { "not-allowed": "not_granted", "service-not-allowed": "not_granted", "audio-capture": "upstream_error", network: "upstream_error", "language-not-supported": "unavailable" };
  return {
    start() {
      if (state !== "idle") return Promise.resolve();
      return new Promise((resolve, reject) => {
        rec = new SR();
        rec.lang = "es-ES"; rec.interimResults = true; rec.continuous = true;
        let error = null, primero = true;
        stopping = false;
        rec.onstart = () => { setState("listening"); resolve(); };
        rec.onresult = (e) => {
          let parcial = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) { const t = r[0].transcript.trim(); if (t) { hf.forEach((h) => h({ text: (primero ? "" : " ") + t })); primero = false; } }
            else parcial += r[0].transcript;
          }
          hp.forEach((h) => h({ text: parcial }));
        };
        rec.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") error = MAP[e.error] || "upstream_error"; };
        rec.onend = () => {
          hp.forEach((h) => h({ text: "" }));
          const reason = error || (stopping ? "stopped" : "viewer_stopped");
          rec = null; setState("idle", reason);
          if (error) reject({ code: error, message: error });
        };
        setState("starting");
        try { rec.start(); } catch (e) { setState("idle", "upstream_error"); reject({ code: "upstream_error", message: String(e) }); }
      });
    },
    stop() { if (!rec) return Promise.resolve(); stopping = true; setState("finishing"); rec.stop(); return Promise.resolve(); },
    active: () => state !== "idle",
    onPartial: (h) => { hp.add(h); return () => hp.delete(h); },
    onFinal: (h) => { hf.add(h); return () => hf.delete(h); },
    onState: (h) => { hs.add(h); return () => hs.delete(h); },
  };
}

export function createTts() {
  if (!("speechSynthesis" in window)) return null;
  const voz = () => speechSynthesis.getVoices().find((v) => /^es(-|_)ES/i.test(v.lang)) || speechSynthesis.getVoices().find((v) => /^es/i.test(v.lang));
  return {
    speak(text) {
      return new Promise((resolve, reject) => {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text).slice(0, 4000));
        u.lang = "es-ES"; const v = voz(); if (v) u.voice = v;
        u.onend = () => resolve();
        u.onerror = (e) => reject({ code: e.error === "not-allowed" ? "not_granted" : "upstream_error" });
        speechSynthesis.speak(u);
      });
    },
    stop() { speechSynthesis.cancel(); },
  };
}
