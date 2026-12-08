from pathlib import Path
from decimal import Decimal
from openpyxl import load_workbook
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

root=Path(__file__).resolve().parents[1]
source=root/'Pareto conso annuelles 2025 - base economique 2026-2027.xlsx'
sheet=load_workbook(source,read_only=True,data_only=True).active
rows=list(sheet.values)
data=[]
for col in (0,4,8,12):
    line=None
    for r in rows:
        label=r[col]
        if isinstance(label,str) and label.startswith(('EMAG','PCI','WEISSER','HESSAPP')):line=label
        if label=='Z000 513 527':
            cost=Decimal(str(r[col+1])).quantize(Decimal('.01'))
            q=cost/Decimal('9.56')
            assert q==q.to_integral_value(),(line,q)
            data.append((line,int(q),cost))
data.sort(key=lambda x:x[2],reverse=True)
qsum=sum(r[1] for r in data);old=sum(r[2] for r in data);new=qsum*Decimal('8.90');saving=old-new
assert len(data)==10 and qsum==12660 and old==Decimal('121029.60') and saving==Decimal('8355.60')
def eur(v):return f'{v:,.2f}'.replace(',',' ').replace('.',',')+' €'
def num(v):return f'{v:,}'.replace(',',' ')
pdfmetrics.registerFont(TTFont('Arial',r'C:\Windows\Fonts\arial.ttf'))
pdfmetrics.registerFont(TTFont('ArialBold',r'C:\Windows\Fonts\arialbd.ttf'))
out=root/'RECAP_ECONOMIES_FINITION_BASE_2025.pdf'
c=canvas.Canvas(str(out),pagesize=A4)
c.setTitle('Sept Fons — Économie finition sur les volumes 2025')
c.setAuthor('Benjamin Rouquette')
def text(x,y,s,size=10,bold=False,color='#333333',right=False):
    c.setFont('ArialBold' if bold else 'Arial',size);c.setFillColor(HexColor(color))
    (c.drawRightString if right else c.drawString)(x,y,s)
c.setStrokeColor(HexColor('#006AB3'));c.setLineWidth(2);c.line(40,796,100,796)
text(40,773,'STELLANTIS SEPT FONS',10,color='#777777')
text(40,741,'Économies sur la finition',24,True)
text(40,718,'Projection à consommation 2025 identique',13)
text(40,691,'Kennametal DWG 1743941R01 KY3500 — article Z000 513 527',10,True)
text(40,673,'Remplacement : SNGN 090408 Z050, wiper 0,5 mm — prix vendu 8,90 €',10)
text(40,653,'Prix de comparaison Kennametal : 9,56 € / plaquette. Écart : 0,66 € (−6,90 %).',10)

heads=['Ligne','Qté 2025','Kenna 2025','À 8,90 €','Économie']
xs=[48,251,355,454,546]
y=618
c.setFillColor(HexColor('#006AB3'));c.rect(40,y-10,515,28,fill=1,stroke=0)
for i,h in enumerate(heads):text(xs[i],y,h,10,True,'#FFFFFF',i>0)
for n,(line,q,cost) in enumerate(data):
    yy=y-29*(n+1)
    if n%2==0:c.setFillColor(HexColor('#F4F4F4'));c.rect(40,yy-9,515,28,fill=1,stroke=0)
    vals=[line,num(q),eur(cost),eur(q*Decimal('8.90')),eur(q*Decimal('.66'))]
    for i,val in enumerate(vals):text(xs[i],yy,val,9,right=i>0)
yy=y-29*(len(data)+1)
for i,val in enumerate(['TOTAL',num(qsum),eur(old),eur(new),eur(saving)]):text(xs[i],yy,val,9,True,right=i>0)
c.setFillColor(HexColor('#EFF6FB'));c.rect(40,187,515,67,fill=1,stroke=0)
text(54,232,'ÉCONOMIE ANNUELLE POTENTIELLE',10,True,'#006AB3')
text(54,204,eur(saving),24,True,'#006AB3')
text(321,214,'12 660 plaquettes / an',12,True)
text(321,196,'À consommation identique',10)
text(40,164,'Périmètre : cette référence de finition, toutes les lignes du Pareto 2025.',9,True)
text(40,148,'Projection de prix ; tenue et nombre de plaquettes consommées supposés identiques.',9)
text(40,133,'La commande de 3 500 plaquettes représente 2 310 € d’économie ; elle ne s’ajoute',9)
text(40,119,'pas à cette projection annuelle. Aucun gain de cycle, d’arrêt ou de rebut inclus.',9)
text(40,94,'Source : Pareto conso annuelles 2025 — base économique 2026-2027, Feuil1.',8)
text(40,81,'Extraction des 4 blocs lignes uniquement, sans recompter les tableaux récapitulatifs.',8)
c.setStrokeColor(HexColor('#DDDDDD'));c.setLineWidth(.5);c.line(40,64,555,64)
text(40,46,'Benjamin Rouquette — 07/12/2026',9,color='#777777')
text(555,46,'1 / 1',9,right=True)
c.save()
print(out)
print('Contrôles :',len(data),'lignes ;',qsum,'plaquettes ;',old,'EUR ; gain',saving,'EUR')
