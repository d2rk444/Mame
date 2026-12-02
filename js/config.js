// ===== CONFIGURAÇÃO =====
window.NG = {
  ROM_DIR:    'roms/',               // pasta com as ROMs (.zip) no repositório
  MANIFEST:   'roms/roms.json',      // lista de jogos (gerada por: python tools.py roms)
  BIOS:       'roms/neogeo.zip',     // BIOS Neo Geo (opcional, se a ROM precisar)
  DATA_LOCAL: 'emulatorjs/data/',    // EmulatorJS hospedado no repositório (python tools.py emulatorjs)
  DATA_CDN:   'https://cdn.emulatorjs.org/stable/data/', // usado se a pasta local não existir
  LANG:       'pt-BR',
  AUTOSTART:  false                  // true = se houver só 1 jogo, inicia sozinho
};
