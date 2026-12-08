"""Génère le récap PDF de la commande de finition confirmée par Benjamin."""
from pathlib import Path
from decimal import Decimal
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

root=Path(__file__).resolve().parents[1]
out=root/'RECAP_ECONOMIES_COMMANDE_FINITION_3500.pdf'
qty=3500
kenna=Decimal('9.56');spk=Decimal('8.90')
gain=(kenna-spk)*qty
assert gain==Decimal('2310.00')
def euro(v):return f'{v:,.2f}'.replace(',',' ').replace('.',',')+' €'
pdfmetrics.registerFont(TTFont('Arial',r'C:\Windows\Fonts\arial.ttf'))
pdfmetrics.registerFont(TTFont('ArialBold',r'C:\Windows\Fonts\arialbd.ttf'))
c=canvas.Canvas(str(out),pagesize=A4)
c.setTitle('Sept Fons — Économies sur la commande de 3 500 plaquettes de finition')
c.setAuthor('Benjamin Rouquette')
W,H=A4
def text(x,y,s,size=11,bold=False,color='#333333'):
    c.setFillColor(HexColor(color));c.setFont('ArialBold' if bold else 'Arial',size);c.drawString(x,y,s)
def right(x,y,s,size=11,bold=False):
    c.setFillColor(HexColor('#222222'));c.setFont('ArialBold' if bold else 'Arial',size);c.drawRightString(x,y,s)
c.setStrokeColor(HexColor('#006AB3'));c.setLineWidth(2);c.line(44,792,104,792)
text(44,765,'STELLANTIS SEPT FONS',10,color='#777777')
text(44,730,'Plaquettes de finition',24,True)
text(44,706,'Économie sur la commande de 3 500 plaquettes',13)
text(44,674,'SNGN 090408 Z050 — wiper 0,5 mm',12,True)
text(44,654,'Géométrie identique à la plaquette Kennametal actuelle,',10)
text(44,638,'selon la confirmation de Benjamin Rouquette.',10)

rows=[('Prix unitaire',euro(kenna),euro(spk)),('Quantité','3 500','3 500'),('Montant total',euro(kenna*qty),euro(spk*qty))]
y=590
c.setFillColor(HexColor('#006AB3'));c.rect(44,y-12,507,34,fill=1,stroke=0)
for x,s in [(56,'Comparaison'),(270,'Kennametal'),(442,'SPK')]:text(x,y,s,11,True,'#FFFFFF')
for i,(label,a,b) in enumerate(rows):
    yy=y-49*(i+1)
    if i%2==0:c.setFillColor(HexColor('#F4F4F4'));c.rect(44,yy-15,507,45,fill=1,stroke=0)
    text(56,yy,label,11,bold=i==2);right(382,yy,a,11,i==2);right(535,yy,b,11,i==2)

c.setFillColor(HexColor('#EFF6FB'));c.rect(44,309,507,96,fill=1,stroke=0)
text(60,379,'ÉCONOMIE SUR CETTE COMMANDE',10,True,'#006AB3')
text(60,338,'2 310,00 €',28,True,'#006AB3')
text(317,346,'Soit 6,90 % de réduction',13,True)
text(317,326,'0,66 € économisé par plaquette',10)

text(44,278,'Calcul : 3 500 × (9,56 € − 8,90 €) = 2 310,00 €',11,True)
text(44,247,'Périmètre du calcul',11,True)
for y,s in [(226,'Comparaison de prix à quantité identique. Ce montant porte sur la commande,'),
 (211,"sans hypothèse d'économie annuelle ni de gain de durée de vie."),
 (189,"Les gains éventuels sur l’usure, les arrêts ou les rebuts ne sont pas inclus."),
 (174,"Le coût par pièce usinée dépendra de la tenue constatée en production.")]:text(44,y,s,10)
text(44,137,'Bases de prix',10,True)
text(44,120,'Kennametal DWG 1743941R01 KY3500 : 9,56 €/plaquette,',9)
text(44,106,'prix de référence du dossier économique Sept Fons du 16/11/2026.',9)
text(44,90,'SPK : prix de vente de 8,90 €/plaquette confirmé par Benjamin le 07/12/2026.',9)
c.setStrokeColor(HexColor('#DDDDDD'));c.setLineWidth(.5);c.line(44,65,551,65)
text(44,47,'Benjamin Rouquette — 07/12/2026',9,color='#777777')
right(551,47,'1 / 1',9)
c.save()
print(out)
print('Contrôle calcul :',gain,'EUR ;',round((kenna-spk)/kenna*100,4),'%')
