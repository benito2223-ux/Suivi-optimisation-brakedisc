"""Extraction locale du dossier WZ-126, sans réencodage des médias."""
import io
import json
import posixpath
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

from openpyxl import load_workbook
from PIL import Image

root = Path(__file__).resolve().parent
out = root / "WZ-126"
media = out / "media"
media.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(next(root.glob("2020_09_Comparatif*.pptx"))) as z:
    def xml(path):
        return ET.fromstring(z.read(path))

    def relationships(path):
        folder, name = posixpath.split(path)
        rel = posixpath.join(folder, "_rels", name + ".rels")
        return {r.get("Id"): posixpath.normpath(posixpath.join(folder, r.get("Target")))
                for r in xml(rel)}

    def paragraphs(node):
        return ["".join(t.text or "" for t in p.findall(".//{*}t"))
                for p in node.findall(".//{*}p") if p.find(".//{*}t") is not None]

    slides = []
    pres = "ppt/presentation.xml"
    rels = relationships(pres)
    rid = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
    for s in xml(pres).findall("{*}sldIdLst/{*}sldId"):
        path = rels[s.get(rid)]
        tree = xml(path)
        targets = list(relationships(path).values())
        slides.append(dict(part=path, texte=paragraphs(tree), tableaux=[
            [[paragraphs(cell) for cell in row] for row in table.findall("{*}tr")]
            for table in tree.findall(".//{*}tbl")], liens=targets,
            notes=[paragraphs(xml(t)) for t in targets if "/notesSlides/" in t]))
    inventory = []
    workbooks = {}
    for path in z.namelist():
        if path.startswith("ppt/media/"):
            target = media / posixpath.basename(path)
            target.write_bytes(z.read(path))
            entry = dict(part=path, octets=target.stat().st_size)
            try:
                with Image.open(target) as img:
                    entry["pixels"] = img.size
            except OSError:
                pass
            inventory.append(entry)
        elif path.endswith(".xlsx"):
            book = load_workbook(io.BytesIO(z.read(path)), read_only=True)
            workbooks[path] = {sh.title: list(sh.values) for sh in book}
            book.close()
    charts = {p: dict(texte=paragraphs(xml(p)), donnees=[
        [v.text for v in ser.findall(".//{*}v")] for ser in xml(p).findall(".//{*}ser")],
        sources=list(relationships(p).values())) for p in z.namelist()
        if p.startswith("ppt/charts/chart") and p.endswith(".xml")}
    (out / "extraction.json").write_text(json.dumps(dict(diapositives=slides,
        medias=inventory, graphiques=charts, classeurs=workbooks), ensure_ascii=False,
        indent=1, default=str), encoding="utf-8")
