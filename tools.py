#!/usr/bin/env python3
"""Ferramentas do projeto Neo Geo Player.

  python tools.py roms         -> gera roms/roms.json a partir dos .zip da pasta roms/
  python tools.py emulatorjs   -> baixa o EmulatorJS (núcleo FBNeo) para emulatorjs/data/ (offline total)
"""
import json, os, sys, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.abspath(__file__))
CDN = "https://cdn.emulatorjs.org/stable/data/"
FILES = [
    "loader.js", "emulator.min.js", "emulator.min.css", "version.json",
    "localization/pt-BR.json", "localization/en.json",
    "compression/extract7z.js", "compression/extractzip.js",
    "compression/libunrar.js", "compression/libunrar.wasm",
    "cores/fbneo-wasm.data", "cores/fbneo-legacy-wasm.data",
    "cores/fbneo-thread-wasm.data", "cores/reports/fbneo.json",
]

def roms():
    d = os.path.join(ROOT, "roms")
    out = []
    for f in sorted(os.listdir(d)):
        if f.lower().endswith((".zip", ".7z")) and f.lower() != "neogeo.zip":
            title = os.path.splitext(f)[0].replace("_", " ").replace("-", " ")
            out.append({"file": f, "title": title})
    json.dump(out, open(os.path.join(d, "roms.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"roms.json: {len(out)} jogo(s). Edite os títulos se quiser.")

def emulatorjs():
    ok = 0
    for rel in FILES:
        dest = os.path.join(ROOT, "emulatorjs", "data", rel)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        try:
            urllib.request.urlretrieve(CDN + rel, dest)
            print("ok  ", rel); ok += 1
        except (urllib.error.URLError, OSError) as e:
            print("FALHA", rel, "-", e)
    print(f"{ok}/{len(FILES)} arquivos. Arquivos que falharam serão baixados do CDN e guardados em cache no primeiro uso.")

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    {"roms": roms, "emulatorjs": emulatorjs}.get(cmd, lambda: print(__doc__))()
