// ROMs adicionadas pelo usuário ficam no IndexedDB (funciona offline)
const Store = (() => {
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open('neogeo-player', 2);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('roms')) r.result.createObjectStore('roms'); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const run = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const q = fn(db.transaction('roms', mode).objectStore('roms'));
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej(q.error);
    });
  };
  return {
    async put(file) { const buf = await file.arrayBuffer(); return run('readwrite', s => s.put({ name: file.name, buf }, file.name)); },
    async names() { try { return await run('readonly', s => s.getAllKeys()); } catch (e) { return []; } },
    async getFile(name) {
      const v = await run('readonly', s => s.get(name));
      return v ? new File([v.buf], v.name) : null;
    },
    clear() { return run('readwrite', s => s.clear()); }
  };
})();
