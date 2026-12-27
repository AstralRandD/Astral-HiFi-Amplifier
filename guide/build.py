from pathlib import Path
import json,html,fitz,os
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from urllib.parse import urljoin
os.chdir(Path(__file__).resolve().parents[1])
url='https://astralrandd.github.io/Astral-HiFi-Amplifier/'
lines=Path('guide/stages.txt').read_text().splitlines()
rows=[]
for i in range(13):
 t,q,intro,links,*end=lines[i*9:i*9+9]
 title,area,ch,crop,caption=t.split('|')
 rev,*box=crop.split()
 a,b,d,e=links.split('|')
 links=[[a,b],[d,e],['Chapter '+ch,'book.html#chapter-'+ch]]
 if i==11:links.append(['Chapter 7','book.html#chapter-7'])
 if i==12:links.extend([['Chapter 11','book.html#chapter-11'],['Chapter 13','book.html#chapter-13']])
 if i in (5,6,7,9,11,12):links.append(['02D · Results','experiment-02d.html#decision' if i==12 else 'experiment-02d.html#bench'])
 if i==5:links[-1]=['02C · Heat','experiment-02c.html#heat']
 if i==6:links.pop()
 if i==7:links[-1]=['Revision B','architecture.html#revision-b']
 if i==11:links.extend([['Revision A','architecture.html#build-map'],['Revision B','architecture.html#revision-b']])
 rows.append(dict(title=title,area=area,ch=ch,rev=rev,box=list(map(int,box)),caption=caption,q=q,intro=intro,links=links,tasks=end[:3],columns=end[3].split('|'),review=end[4]))
for name,file in [('R','Sans-Regular'),('B','Sans-Bold'),('S','Serif-Bold')]:
 fm.registerFont(TTFont(name,'/usr/share/fonts/truetype/liberation/Liberation'+file+'.ttf'))
W,H=A4
ink='#153344';green='#00685F';copper='#9F471E';grey='#456272';linecolor='#A9BFBE'
c=canvas.Canvas('guide/temp.pdf',pagesize=A4)
c.setTitle('W&F 35 | Student Study Guide and Workbook · Edition 1.0')
c.setAuthor('Astral College')
def box(x,y,w,h,col):
 c.setFillColor(HexColor(col));c.rect(x,H-y-h,w,h,fill=1,stroke=0)
def line(x,y,X,Y,col=linecolor,lw=.6):
 c.setStrokeColor(HexColor(col));c.setLineWidth(lw);c.line(x,H-y,X,H-Y)
def text(x,y,s,size=11,font='R',col=ink,maxw=520):
 assert fm.stringWidth(s,font,size)<maxw+1,(s,fm.stringWidth(s,font,size),maxw)
 c.setFont(font,size);c.setFillColor(HexColor(col));c.drawString(x,H-y,s)
def para(x,y,s,w,size=11,font='R',col=ink,step=15):
 for l in simpleSplit(s,font,size,w):text(x,y,l,size,font,col,w);y+=step
 return y
def link(x,y,label,to,w=510,size=10):
 text(x,y,label,size,'B',green,w)
 rect=(x,H-y-3,x+fm.stringWidth(label,'B',size),H-y+size)
 if to.startswith('@'):c.linkRect('',to[1:],rect,relative=0,thickness=0)
 else:c.linkURL(urljoin(url,to),rect,relative=0,thickness=0)
def qr(x,y,to,z=75):
 q=QrCodeWidget(urljoin(url,to),barLevel='M',barWidth=z,barHeight=z)
 g=Drawing(z,z);g.add(q);renderPDF.draw(g,c,x,H-y-z)
def check(x,y):
 c.setStrokeColor(HexColor(grey));c.setLineWidth(.9);c.rect(x,H-y-10,10,10,stroke=1,fill=0)
def page(n,tag):
 c.bookmarkPage(str(n));c.addOutlineEntry(tag,str(n))
 text(40,37,'ASTRAL COLLEGE     /     W&F 35',10,'B',green)
 text(416,37,'STUDENT WORKBOOK',10,'B',grey)
 line(40,49,555,49,ink,1.1);line(40,796,555,796)
 link(40,815,'Contents','@2');link(115,815,'Progress','@3');link(196,815,'Online guide','study-guide.html')
 text(367,815,'1.0     /     27 DEC 2026',9,'B',grey);text(527,815,f'{n:02}',10,'B')
def blank(x,y,w):line(x,y,x+w,y,grey)
page(1,'Student study guide')
text(40,100,'AUDIO ENGINEERING     /     DEVELOPMENT EDITION 1.0',11,'B',copper)
text(40,190,'W&F 35',81,'S')
text(40,239,'Student study guide',40,'S')
text(42,273,'Design a Class AB amplifier from the loudspeaker backwards.',15,'R',green)
line(40,298,555,298);line(40,602,555,602)
text(40,632,'Name',11,'B');blank(85,635,293);text(40,675,'Started',11,'B');blank(93,678,285)
qr(453,613,'study-guide.html',96)
link(452,727,'Open the guide','study-guide.html')
para(40,726,'13 stages   /   35 W into 8 Ω   /   ±30 V model rails',390,12,'B')
text(40,764,'For study and simulation. Hardware design and commissioning are still under review.',11,'R',grey)
c.showPage()
page(2,'Contents')
text(40,98,'From load to input',32,'S')
para(40,130,'Follow the green titles in order. The numbers on the experiments identify the laboratories. You will visit some of them more than once, each time with a different question.',505,12,step=17)
for i,d in enumerate(rows):
 y=204+35*i
 text(40,y,f'{i+1:02}',11,'B',copper);link(73,y,d['title'],'@'+str(i+4),290,11)
 text(371,y,('Planning' if i in (10,12) else d['links'][0][0].split(' · ')[0]),10,'R',grey,130)
 text(525,y,str(i+4),11,'B');line(40,y+10,555,y+10)
text(40,678,'Before you start',17,'S')
para(40,703,'You will use Ohm’s law, series circuits and RMS values. Start with Chapter 1 if any of those are unfamiliar. A calculator and browser are enough for the first pass. Use LTspice to reproduce the circuit tests when available.',505,11)
para(40,761,'Read the signal path from input to speaker. Design it in reverse so that each stage answers a need you have already identified.',500,11,'B',green)
c.showPage()
page(3,'Personal progress record')
text(40,97,'My progress record',31,'S')
para(40,130,'Tick a stage when you can explain the result in your own words. Keep a question here for the next session. On screen, progress belongs to the browser you use.',500,12,step=17)
for x,h in [(40,'Done'),(85,'Stage'),(324,'Date'),(395,'Question to revisit')]:text(x,196,h,10,'B',green)
for i,d in enumerate(rows):
 y=227+i*33;check(46,y-10);text(85,y,str(i+1)+'. '+d['title'],10,'R',ink,231)
 blank(323,y+2,56);blank(394,y+2,160)
text(40,677,'What changed between the drawings?',17,'S')
for i,s in enumerate(['A    Two ideal sources drive the transistor bases in the v0.1 model.','B    QBIAS and its divider replace the two ideal sources.','C    QREG and QCS replace the VAS load resistor. QBIAS stays in place.']):
 text(40,707+i*24,s,11,'R',grey)
c.showPage()
clips=[(0,'C',[380,85,550,436],[92,304,503,594])]
for i,d in enumerate(rows):
 page(i+4,str(i+1)+' · '+d['title'])
 text(40,73,f"STAGE   {i+1:02}   /   13      ·      "+d['area'].upper(),10,'B',copper)
 text(40,107,d['title'],26,'S')
 y=para(40,131,d['q'],514,12,'B',green,15)
 assert para(40,y+4,d['intro'],514,11,step=14)<201
 line(40,193,555,193);line(40,344,555,344)
 clips.append((i+3,d['rev'],d['box'],[41,199,273,337]))
 text(287,215,'DRAWING '+d['rev']+'   /   CHAPTER '+d['ch'],9,'B',copper)
 assert para(287,236,d['caption'],266,10.5,step=13)<289
 a,b=d['links'][:2]
 link(287,304,*a,268,11);link(287,325,*b,268,11)
 text(40,370,'At the bench' if i not in (10,12) else 'Design review',17,'S')
 y=393
 for s in d['tasks']:
  check(42,y-9);y=para(63,y,s,490,11,step=14)+9
 assert y<=511,(i,y)
 text(40,518,'Record your findings',16,'S')
 box(40,529,515,23,'#E7F2EF')
 for j,t in enumerate(d['columns']):text(47+j*171,545,t,10,'B',green,159)
 for j in range(4):line(40+j*515/3,529,40+j*515/3,622)
 for j in range(4):line(40,552+j*23.33,555,552+j*23.33)
 text(40,648,'Explain in your own words',16,'S')
 para(40,669,d['review'],407,11,'B',ink,14)
 for j in range(3):line(40,707+24*j,448,707+24*j)
 qr(459,653,a[1],94);text(465,755,'Scan for activity',10,'B',green)
 link(40,781,'Stage '+str(i+1)+' online','study-guide.html#stage-'+str(i+1))
 link(169,781,'Read Chapter '+d['ch'],d['links'][2][1])
 link(321,781,'Full drawing '+d['rev'],'architecture.html#revision-'+d['rev'].lower())
 if i<12:link(488,781,'Next stage','@'+str(i+5))
 c.showPage()
c.save()
doc=fitz.open('guide/temp.pdf')
originals={a:fitz.open('drawings/WF35-01-'+a+'-study-A4.pdf') for a in 'BC'}
for pg,rev,rect,to in clips:
 src=originals[rev];r=src[0].rect;h=1430 if rev=='C' else 1170
 sc=min((r.width-20*72/25.4)/1800,(r.height-20*72/25.4)/h)
 x,y,w,b=rect;X=(r.width-1800*sc)/2+x*sc;Y=(r.height-h*sc)/2+y*sc
 doc[pg].show_pdf_page(fitz.Rect(to),src,0,clip=fitz.Rect(X,Y,X+w*sc,Y+b*sc))
 if pg in (4,6,7,15):
  f=min((to[2]-to[0])/w,(to[3]-to[1])/b); xx=(to[0]+to[2]-w*f)/2; yy=(to[1]+to[3]-b*f)/2
  doc[pg].draw_rect(fitz.Rect(xx+(1410-x)*f,yy-.5,xx+w*f+.3,yy+(637-y)*f),fill=(1,1,1),color=None)
doc.save('WF35-Student-Workbook.pdf',garbage=4,deflate=True)
Path('guide/temp.pdf').unlink()
Path('guide/data.js').write_text('const stages='+json.dumps(rows,ensure_ascii=False,indent=1)+';\n')
