// Descobre os jogos: roms.json -> API do GitHub -> índice do servidor -> cache local
const Library = (() => {
  const NG = window.NG;
  const isBios = n => /^neogeo\.zip$/i.test(n);
  const isRom = n => /\.(zip|7z)$/i.test(n) && !isBios(n);
  const title = f => f.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');

  async function exists(url) {
    try {
      const r = await fetch(url);
      return r.ok && !(r.headers.get('content-type') || '').includes('text/html');
    } catch (e) { return false; }
  }
  async function fromManifest() {
    const r = await fetch(NG.MANIFEST);
    if (!r.ok) throw 0;
    return (await r.json()).map(x => typeof x === 'string' ? { file: x } : x);
  }
  async function fromGitHub() {
    const h = location.hostname;
    if (!/\.github\.io$/.test(h)) throw 0;
    const user = h.split('.')[0];
    const repo = location.pathname.split('/')[1] || h;
    const r = await fetch(`https://api.github.com/repos/${user}/${repo}/contents/${NG.ROM_DIR.replace(/\/$/, '')}`);
    if (!r.ok) throw 0;
    return (await r.json()).filter(f => isRom(f.name)).map(f => ({ file: f.name }));
  }
  async function fromIndex() {
    const r = await fetch(NG.ROM_DIR);
    if (!r.ok) throw 0;
    const t = await r.text();
    const out = [...t.matchAll(/href="([^"]+\.(?:zip|7z))"/gi)].map(m => decodeURIComponent(m[1].split('/').pop()));
    if (!out.length) throw 0;
    return out.map(file => ({ file }));
  }

  async function discover() {
    let list = null;
    for (const f of [fromManifest, fromGitHub, fromIndex]) {
      try { list = await f(); if (list && list.length) break; list = null; } catch (e) {}
    }
    if (list) { try { localStorage.setItem('ng:list', JSON.stringify(list)); } catch (e) {} }
    else { try { list = JSON.parse(localStorage.getItem('ng:list') || '[]'); } catch (e) { list = []; } }
    const repo = list.filter(x => isRom(x.file)).map(x => ({
      title: x.title || title(x.file), file: x.file, url: NG.ROM_DIR + x.file
    }));
    const local = (await Store.names()).filter(isRom).map(n => ({ title: title(n), file: n, name: n, local: true }));
    return [...repo, ...local];
  }
  return { discover, exists, isBios, isRom };
})();
