# -*- coding: utf-8 -*-
"""Envoi de l'email récap 356 de la boîte perso Gmail vers la boîte pro.
Le mot de passe d'application arrive par l'environnement (GMAIL_APP_PASSWORD),
jamais imprimé. Pièces jointes : les 2 recaps Excel DV356.
Usage : python scripts/email_recap_envoi.py
"""
import os, smtplib, sys
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from email.header import Header
from email.utils import formatdate

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FROM = "benito2223@gmail.com"
TO = "b.rouquette@ceramtec.de"
OBJET = "Disque 356x26 : temps de coupe des deux lignes et piste sur l'écart de rebut EMAG 1 / EMAG 2"
PJ = [
    os.path.join(RACINE, "Programmes", "RECAP_TEMPS_COUPE_DV356_EMAG1.xlsx"),
    os.path.join(RACINE, "Programmes", "RECAP_TEMPS_COUPE_DV356_EMAG2.xlsx"),
]
SOURCE = os.path.join(RACINE, "EMAIL_MATIS_2026-12-01_comparaison_356_EMAG1_EMAG2.md")

PRELUDE = """\
(Relais boîte perso → boîte pro : transférer tel quel à matis.hernu@fr.stellantis.com
depuis la boîte pro. Les 2 recaps Excel sont déjà en pièces jointes.)

--------------------------------------------------------------------------------

"""

pwd = os.environ.get("GMAIL_APP_PASSWORD")
if not pwd:
    print("ERREUR : GMAIL_APP_PASSWORD absent de l'environnement — la carte secrète n'a pas encore été fournie.")
    sys.exit(2)

with open(SOURCE, encoding="utf-8") as f:
    lignes = f.read().splitlines()
# retire le titre markdown et la ligne Objet (l'objet part dans le header du mail)
corps_lines = [l for l in lignes if l.strip() and not l.startswith("# ") and not l.startswith("Objet :")]
corps = PRELUDE + "\n".join(corps_lines).strip() + "\n"

msg = MIMEMultipart()
msg["From"] = FROM
msg["To"] = TO
msg["Subject"] = Header(OBJET, "utf-8")
msg["Date"] = formatdate(localtime=True)
msg.attach(MIMEText(corps, "plain", "utf-8"))
for p in PJ:
    with open(p, "rb") as f:
        part = MIMEApplication(f.read(), _subtype="vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    part.add_header("Content-Disposition", "attachment", filename=os.path.basename(p))
    msg.attach(part)

with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=60) as s:
    s.login(FROM, pwd)
    s.sendmail(FROM, [TO], msg.as_string())
print("OK : email envoyé de", FROM, "vers", TO, "-", len(PJ), "pièces jointes")
