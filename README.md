# Neo Geo Player (PWA offline)

Emulador Neo Geo (FBNeo via EmulatorJS) para navegador: computador, iOS (Safari) e Android (Chrome).
Botões digitais na tela, suporte a controle (Gamepad API) e funcionamento offline.

## Estrutura

```
index.html            página (lista de jogos, botão de adicionar ROM, tela do emulador)
manifest.webmanifest  instalação como app (Android/desktop)
sw.js                 service worker (cache offline)
css/style.css         estilos
js/config.js          caminhos e opções
js/storage.js         ROMs do usuário no IndexedDB
js/library.js         descoberta dos jogos (roms.json, API do GitHub, índice do servidor)
js/app.js             interface e inicialização do emulador
roms/                 coloque aqui os .zip e a BIOS neogeo.zip
emulatorjs/data/      EmulatorJS local (opcional; gerado por tools.py)
icons/                ícones do app
tools.py              utilitários (roms.json e download do EmulatorJS)
```

## Deploy (GitHub Pages)

1. Coloque os `.zip` dos jogos em `roms/` (nome do romset FBNeo, ex.: `kof98.zip`) e, se precisar, a BIOS `roms/neogeo.zip`.
2. (Opcional) `python tools.py roms` para gerar `roms/roms.json` com os títulos. Em `*.github.io` a lista também é obtida automaticamente pela API do GitHub.
3. (Recomendado para offline total) `python tools.py emulatorjs` para guardar o EmulatorJS no repositório.
4. Suba tudo na raiz do repositório. Settings → Pages → branch `main` / root.
5. Abra o site **uma vez com internet** e inicie um jogo: o que foi baixado fica em cache e passa a abrir offline.

## iOS / Android

- iOS: Safari → Compartilhar → **Adicionar à Tela de Início**. Abra de vez em quando, pois o Safari pode limpar dados de sites pouco usados.
- Android: menu do Chrome → **Instalar app**.
- Sem ROM no repositório? Use **＋ Adicionar ROM / BIOS** no menu; os arquivos ficam salvos no aparelho.

## Observações

- Se a ROM exigir BIOS e ela não carregar separada, coloque os arquivos da BIOS dentro do zip da ROM.
- O limite do GitHub é de 100 MB por arquivo; ROMs de Neo Geo costumam ficar abaixo disso, mas algumas passam de 50 MB (o GitHub avisa).
- Não há cabeçalhos COOP/COEP no GitHub Pages, então o emulador roda sem threads (suficiente para Neo Geo).
- Use apenas ROMs que você possui legalmente.
