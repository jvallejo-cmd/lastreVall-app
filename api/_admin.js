// Quién es administrador: los emails de ADMIN_EMAILS (separados por comas) en Vercel.
export const ADMINS = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
export const esAdmin = (email) => Boolean(email) && ADMINS.includes(String(email).toLowerCase());
