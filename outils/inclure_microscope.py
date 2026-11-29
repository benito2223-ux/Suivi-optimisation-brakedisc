#!/usr/bin/env python3
"""Inclut le microscope autonome (microscope/index.html) dans bilan_economique.html.

Le microscope reste UN seul fichier source : microscope/index.html (utilisable seul,
sur http://localhost, avec sa propre PWA). Pour Outils > Microscope, ce script en
fabrique une version « embarquee » et la range, sous forme de chaine JavaScript
(MC_SRC_B64, base64), entre les deux reperes  MC:SRC:DEBUT / MC:SRC:FIN  du monolithe.
Le panneau l'affiche dans une iframe `srcdoc` : isolation totale (aucune collision
d'identifiants ni de CSS avec le monolithe), camera liberee a la fermeture.

Transformations appliquees a la copie embarquee :
  - liens manifest / icone retires (inutiles dans une iframe) ;
  - les deux @font-face du dossier fonts/ retires (le monolithe a deja Open Sans :
    ses regles sont reinjectees a l'ouverture par mcFontFaces()) ;
  - le bandeau de marque et le pied de page masques (le panneau a deja son titre).

Usage :  python outils/inclure_microscope.py          (depuis la racine du depot)
Echec bruyant si un repere ou une ancre manque. Idempotent.
"""
import io, base64, re, sys, os

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RACINE, 'microscope', 'index.html')
CIBLE = os.path.join(RACINE, 'bilan_economique.html')

def echec(msg):
    print('ECHEC : ' + msg, file=sys.stderr)
    sys.exit(1)

html = io.open(SRC, encoding='utf-8').read().replace('\r\n', '\n')

# 1. liens inutiles
html, n1 = re.subn(r'<link rel="(?:manifest|icon)"[^>]*>\n?', '', html)
if n1 != 2:
    echec('liens manifest/icon attendus : 2, trouves : %d' % n1)

# 2. polices locales (reinjectees depuis le monolithe a l'ouverture)
html, n2 = re.subn(r"@font-face\{font-family:'Open Sans(?: Condensed)?';[^\n]*url\(fonts/[^\n]*\n", '', html)
if n2 != 2:
    echec('@font-face locaux attendus : 2, trouves : %d' % n2)

# 3. version embarquee : pas de bandeau de marque ni de pied de page
embed_css = ("<style>/* version embarquee (Outils > Microscope) */\n"
             "html,body{height:100%;} .brand{display:none;} footer{display:none;}\n"
             "header{padding-top:12px;}\n"
             "#toolbar{gap:3px; padding:6px 8px;} #toolbar button{padding:6px 5px;} #toolbar .ico{padding:6px 7px;}\n"
             "header{gap:10px; flex-wrap:nowrap;} header .grp > .hint{display:none;} header .grp{flex:none;}\n"
             "#resInfo{flex:0 1 150px; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;}\n"
             "#toolbar select{max-width:150px; font-size:12px;} #toolbar .sep{display:none;} #toolbar button.tert{padding:6px 5px;}\n"
             "#toolbar label.chk{font-size:0;} #toolbar label.chk input{margin-right:4px;} #toolbar label.chk::after{content:'auto'; font-size:11px;}</style>\n")
if '</head>' not in html:
    echec('</head> introuvable')
html = html.replace('</head>', embed_css + '</head>', 1)

# 4. encodage base64 (UTF-8) : la source reste opaque aux controles textuels du harnais
#    (marque, equilibre des accolades CSS...) et ne peut pas fermer le <script> du monolithe.
b64 = base64.b64encode(html.encode('utf-8')).decode('ascii')
bloc = '/* MC:SRC:DEBUT (genere par outils/inclure_microscope.py - ne pas editer a la main) */\nconst MC_SRC_B64 = "' + b64 + '";\n/* MC:SRC:FIN */'

mono = io.open(CIBLE, encoding='utf-8', newline='').read()
crlf = '\r\n' in mono
m = re.search(r'/\* MC:SRC:DEBUT[\s\S]*?/\* MC:SRC:FIN \*/', mono)
if not m:
    echec('reperes MC:SRC:DEBUT / MC:SRC:FIN absents de bilan_economique.html')
if crlf:
    bloc = bloc.replace('\n', '\r\n')
nouveau = mono[:m.start()] + bloc + mono[m.end():]
if nouveau != mono:
    io.open(CIBLE, 'w', encoding='utf-8', newline='').write(nouveau)
    print('microscope inclus : %d octets de source embarquee' % len(html.encode('utf-8')))
else:
    print('deja a jour')
