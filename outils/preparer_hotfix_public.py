"""Préserver les fichiers publics annexes lors d'un hotfix sur une ancienne base.
Après build : python outils/preparer_hotfix_public.py SNAPSHOT VERSION
SNAPSHOT = copie vérifiée de chaque fichier public avant publication.
Le script ne modifie que dist/. Aucun téléchargement ni écriture de données.
"""
from pathlib import Path
import hashlib
import json
import shutil
import sys

repo = Path(__file__).resolve().parents[1]
snapshot = Path(sys.argv[1]).resolve()
version = sys.argv[2]
dist = repo / "dist"
assert snapshot.is_dir() and snapshot != dist
assert json.loads((dist / "version.json").read_text(encoding="utf-8"))["v"] == version
modifies = {"bilan_economique.html", "spk-shell.js", "service-worker.js", "version.json"}
publics = sorted(p.relative_to(snapshot).as_posix() for p in snapshot.rglob("*") if p.is_file())
assert set(modifies).issubset(publics)
assert "checkup.html" in publics and "microscope/index.html" in publics
for nom in publics:
    if nom in modifies:
        continue
    cible = dist / nom
    cible.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(snapshot / nom, cible)
# Une seule liste blanche, issue de l'inventaire public sauvegardé.
autorises = set(publics)
autorises.update(str(Path(n).parent).replace("\\", "/") for n in publics if str(Path(n).parent) != ".")
(dist / ".surgeignore").write_text("# Hotfix : inventaire public préservé, aucune donnée privée.\n*\n" + "".join("!" + n + "\n" for n in sorted(autorises)), encoding="utf-8")
manifest = []
for nom in publics:
    contenu = (dist / nom).read_bytes()
    if nom not in modifies:
        assert contenu == (snapshot / nom).read_bytes(), nom
    manifest.append({"path": nom, "size": len(contenu), "md5": hashlib.md5(contenu).hexdigest(), "modified": nom in modifies})
print(json.dumps({"version": version, "count": len(manifest), "files": manifest}, indent=2))
