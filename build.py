#!/usr/bin/env python3
"""Genera index.html a partir de template.html + data.json."""
import json, pathlib, sys

root = pathlib.Path(__file__).resolve().parent
data = json.loads((root / "data.json").read_text(encoding="utf-8"))

ids = {b["id"] for b in data["bands"]}
for c in data["concerts"] + data["festivals"]:
    for b in c["bands"]:
        if b not in ids:
            sys.exit(f"Grupo desconocido en {c.get('title') or c.get('name')}: {b}")

payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
html = (root / "template.html").read_text(encoding="utf-8").replace("__DATA__", payload)
(root / "index.html").write_text(html, encoding="utf-8")
print(f"index.html OK · {len(data['concerts'])} conciertos · {len(data['festivals'])} festivales")
