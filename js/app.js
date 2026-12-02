(() => {
  const NG = window.NG;
  const $ = s => document.querySelector(s);

  async function dataPath() {
    try {
      const r = await fetch(NG.DATA_LOCAL + 'loader.js');
      if (r.ok && !(r.headers.get('content-type') || '').includes('html')) return NG.DATA_LOCAL;
    } catch (e) {}
    return NG.DATA_CDN;
  }

  function render(items) {
    const box = $('#list');
    box.innerHTML = '';
    if (!items.length) {
      box.innerHTML = '<div class="empty">Nenhum jogo encontrado.<br>Coloque os .zip na pasta <b>roms/</b> do repositório (e rode <code>python tools.py roms</code>) ou toque em “Adicionar ROM” abaixo.</div>';
      return;
    }
    for (const it of items) {
      const b = document.createElement('button');
      b.className = 'game';
      b.innerHTML = '<span class="t"></span><span class="s"></span>';
      b.querySelector('.t').textContent = it.title;
      b.querySelector('.s').textContent = it.local ? 'Neste aparelho' : it.file;
      b.onclick = () => start(it);
      box.appendChild(b);
    }
  }

  async function biosStatus() {
    const el = $('#bios');
    if (await Library.exists(NG.BIOS)) { el.textContent = 'BIOS: ' + NG.BIOS + ' encontrada ✓'; el.className = 'net ok'; }
    else if ((await Store.names()).some(Library.isBios)) { el.textContent = 'BIOS: salva neste aparelho ✓'; el.className = 'net ok'; }
    else { el.textContent = 'BIOS (neogeo.zip) NÃO encontrada – jogos Neo Geo darão erro "missing files".'; el.className = 'net'; el.style.color = '#ff6b6b'; }
  }

  async function refresh() {
    const items = await Library.discover();
    render(items);
    biosStatus();
    return items;
  }

  async function start(it) {
    $('#menu').hidden = true;
    $('#stage').hidden = false;
    try { if (navigator.wakeLock) await navigator.wakeLock.request('screen'); } catch (e) {}

    const base = await dataPath();
    const game = it.local ? await Store.getFile(it.name) : new URL(it.url, location.href).href;
    let bios = null;
    if (await Library.exists(NG.BIOS)) bios = new URL(NG.BIOS, location.href).href;
    else { try { bios = await Store.getFile('neogeo.zip'); } catch (e) {} }

    Object.assign(window, {
      EJS_player: '#game',
      EJS_core: 'fbneo',
      EJS_pathtodata: base,
      EJS_gameUrl: game,
      EJS_gameName: it.title,
      EJS_startOnLoaded: true,
      EJS_color: '#e60012',
      EJS_language: NG.LANG,
      EJS_mouse: false
    });
    if (bios) window.EJS_biosUrl = bios;

    const s = document.createElement('script');
    s.src = base + 'loader.js';
    s.onerror = () => { alert('Emulador indisponível. Conecte-se à internet uma vez para baixá-lo.'); location.reload(); };
    document.body.appendChild(s);
  }

  $('#back').onclick = () => { location.href = location.pathname; };
  $('#file').onchange = async e => {
    for (const f of e.target.files) await Store.put(f);
    e.target.value = '';
    refresh();
  };
  $('#clear').onclick = async () => {
    if (confirm('Apagar as ROMs adicionadas neste aparelho?')) { await Store.clear(); refresh(); }
  };

  function net() {
    const el = $('#net');
    el.textContent = navigator.onLine ? 'Online' : 'Offline – usando arquivos em cache';
    el.className = 'net' + (navigator.onLine ? '' : ' ok');
  }
  addEventListener('online', net); addEventListener('offline', net); net();

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  refresh().then(items => { if (NG.AUTOSTART && items.length === 1) start(items[0]); });
})();
