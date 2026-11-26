// Almacén de documentos del usuario sobre Supabase.
// Imita la API que usaba la app dentro de Claude (doc/collection, get/set/delete, onSnapshot)
// para reaprovechar todo su código. Cada documento es una fila de la tabla "docs":
// (user_id, path, data). Las rutas tienen un número par de segmentos: "log/2026-11-30".

const parentOf = (path) => path.split("/").slice(0, -1).join("/");
const idOf = (path) => path.split("/").pop();
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

export async function createDb(supabase, uid) {
  const cache = new Map();
  const listeners = new Set();

  // Carga inicial de todos los documentos del usuario (son pocos: unos cientos al año).
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from("docs").select("path,data").eq("user_id", uid).range(from, from + 999);
    if (error) throw error;
    data.forEach((r) => cache.set(r.path, r.data));
    if (data.length < 1000) break;
  }

  const snapDoc = (path) => {
    const has = cache.has(path);
    const d = cache.get(path);
    return { id: idOf(path), exists: has, data: () => (has ? clone(d) : undefined), metadata: { fromCache: false, hasPendingWrites: false } };
  };
  const snapQuery = (coll, q) => {
    let paths = [...cache.keys()].filter((p) => parentOf(p) === coll).sort();
    if (q.orderBy) {
      const [f, dir] = q.orderBy;
      paths.sort((a, b) => {
        const va = cache.get(a)?.[f], vb = cache.get(b)?.[f];
        if (va === vb) return 0;
        if (va === undefined) return 1;
        if (vb === undefined) return -1;
        return (va < vb ? -1 : 1) * (dir === "desc" ? -1 : 1);
      });
    }
    if (q.limit) paths = paths.slice(0, q.limit);
    const docs = paths.map(snapDoc);
    return { docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } };
  };
  const notify = (path) => {
    for (const l of listeners) {
      if (l.kind === "doc" ? l.path === path : l.path === parentOf(path)) {
        try { l.fire(); } catch (e) { console.error(e); }
      }
    }
  };
  const listen = (l) => {
    listeners.add(l);
    queueMicrotask(() => listeners.has(l) && l.fire());
    return () => listeners.delete(l);
  };

  // Cambios hechos desde otro dispositivo o por los agentes automáticos.
  supabase
    .channel("docs-" + uid)
    .on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "user_id=eq." + uid }, (p) => {
      if (p.eventType === "DELETE") {
        const path = p.old && p.old.path;
        if (path && cache.has(path)) { cache.delete(path); notify(path); }
      } else if (p.new && p.new.path) {
        const prev = JSON.stringify(cache.get(p.new.path));
        if (prev !== JSON.stringify(p.new.data)) { cache.set(p.new.path, p.new.data); notify(p.new.path); }
      }
    })
    .subscribe();

  const fail = (error) => { const e = new Error(error.message || "Error de base de datos"); e.code = "unavailable"; throw e; };

  function doc(path) {
    return {
      id: idOf(path),
      path,
      get: async () => snapDoc(path),
      set: async (data) => {
        cache.set(path, clone(data)); notify(path);
        const { error } = await supabase.from("docs").upsert({ user_id: uid, path, data, updated_at: new Date().toISOString() });
        if (error) fail(error);
      },
      update: async (data) => {
        if (!cache.has(path)) { const e = new Error("No existe"); e.code = "invalid_argument"; throw e; }
        return doc(path).set({ ...cache.get(path), ...data });
      },
      delete: async () => {
        cache.delete(path); notify(path);
        const { error } = await supabase.from("docs").delete().eq("user_id", uid).eq("path", path);
        if (error) fail(error);
      },
      onSnapshot: (next) => listen({ kind: "doc", path, fire: () => next(snapDoc(path)) }),
      collection: (sub) => collection(path + "/" + sub),
    };
  }
  function query(coll, q) {
    return {
      where: () => { throw new Error("where no está implementado"); },
      orderBy: (f, dir = "asc") => query(coll, { ...q, orderBy: [f, dir] }),
      limit: (n) => query(coll, { ...q, limit: n }),
      get: async () => snapQuery(coll, q),
      onSnapshot: (next) => listen({ kind: "coll", path: coll, fire: () => next(snapQuery(coll, q)) }),
    };
  }
  function collection(coll) {
    return { ...query(coll, {}), path: coll, doc: (id) => doc(coll + "/" + (id || crypto.randomUUID())) };
  }

  return { doc, collection, peek: (path) => clone(cache.get(path)) };
}
