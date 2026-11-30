// Llamada a la API de Gemini (Google AI Studio). La clave vive solo en el servidor.
export const MODELO = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export async function gemini(body) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw Object.assign(new Error("Falta GEMINI_API_KEY"), { status: 500 });
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODELO + ":generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((data.error && data.error.message) || "Error de Gemini"), { status: r.status });
  return data;
}

// Pide a Gemini una respuesta en JSON y la devuelve ya convertida.
// alUsar(data) recibe la respuesta completa, para registrar los tokens gastados.
export async function geminiJson(prompt, alUsar) {
  const data = await gemini({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.5 },
  });
  if (alUsar) await alUsar(data);
  const text = (data.candidates?.[0]?.content?.parts || []).filter((p) => p.text && !p.thought).map((p) => p.text).join("");
  return JSON.parse(text);
}
