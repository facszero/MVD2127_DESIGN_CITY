"""Reunir los cinco archivos grandes del Modelo Centro. Solo requiere Python 3."""
import json, os, tempfile
from pathlib import Path
from hashlib import sha256

root = Path(__file__).resolve().parent
folder = root / "MODELO_CENTRO"

def check(condition, path):
    if not condition:
        raise SystemExit("Falló la verificación de " + str(path))

def digest(path):
    h = sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()

def local(name):
    path = (root / name).resolve()
    check(root in path.parents, name)
    return path

def main():
    manifest = folder / "MANIFIESTO.json"
    check(digest(manifest) == "808e61a2ebbe4f7aabf3db912a4c49f18ab6d35c14de33b1b37a38d7ff0b5b82", manifest)
    rows = json.loads(manifest.read_text(encoding="utf8"))
    parts = json.loads((root / "partes/indice.json").read_text(encoding="utf8"))
    for row in rows:
        name = row["ruta"]
        path = local("MODELO_CENTRO/" + name)
        if path.is_file():
            check(digest(path) == row["sha256"], name)
            continue
        check(name in parts, name)
        print("Armando", name)
        path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
            tmp = Path(out.name)
        try:
            with tmp.open("wb") as out:
                for piece in parts[name]:
                    out.write(local(piece).read_bytes())
            check(digest(tmp) == row["sha256"], name)
            check(not path.exists(), path)
            os.replace(tmp, path)
        finally:
            if tmp.exists():
                tmp.unlink()
    print("MODELO CENTRO 1.0 completo. Se verificaron los 187 archivos.")

if __name__ == "__main__":
    main()
