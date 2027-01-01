"""120 x 100 mm placement-only study of B07. No routing or electrical changes.
Run with KiCad 10 Python from this directory. Original B07 remains immutable.
"""
from pathlib import Path
import csv, json, re, sys, shutil
import pcbnew as p
D=Path(__file__).resolve().parent
SRC=D.parent/'wf5-a010-b07'
DEST=D/'WF5-Junior-B07-Placement-120x100.kicad_pcb'
# Copy original illustrative 3D models into the separate study. The sensor
# representation is shifted 13 mm up the unchanged heatsink, between Q9/Q10.
shutil.copytree(SRC/'models',D/'models',dirs_exist_ok=True)
sensor=D/'models/q4-remote-sensor.wrl'
sensor.write_text(re.sub(r'(translation\s+[-\d.]+\s+)([-\d.]+)',lambda m:m[1]+f'{float(m[2])+13/2.54:.5f}',sensor.read_text()),encoding='utf-8')
source=SRC/'WF5-Junior-B07-Review.kicad_pcb'
sys.path.insert(0,str(SRC))
from symbol_helpers import blocks
original=source.read_text(encoding='utf-8')
baseline=p.LoadBoard(str(source))
u=p.FromMM
xy=lambda x,y:p.VECTOR2I(u(x),u(y))
pos=lambda x,y:xy(x+10,y+10)
def nets(board):
    return sorted((f.GetReference(),pad.GetNumber(),pad.GetNetname()) for f in board.GetFootprints() for pad in f.Pads())
original_nets=nets(baseline)
# Strip objects from the native S-expression before loading, avoiding pcbnew
# SWIG ownership issues on removal. Keep original board edge and aardvark.
cuts=[]
for a,z,t in blocks(original,r'^\t\((?:segment|via|arc|zone|gr_[a-z_]+)\b'):
    if '(layer "Edge.Cuts")' in t:continue
    if '(layer "F.SilkS")' in t and re.match(r'\s*\(gr_(?:curve|line)\b',t):
        coords=re.findall(r'\((?:start|end|xy) ([\d.]+) ([\d.]+)\)',t)
        if coords and all(74<=float(x)<=91 and 10.2<=float(y)<=19 for x,y in coords):continue
    cuts.append((a,z))
s=original
for a,z in reversed(cuts):s=s[:a]+s[z:]
(D/'placement-base.kicad_pcb').write_text(s,encoding='utf-8')
b=p.LoadBoard(str(D/'placement-base.kicad_pcb'))
for g in list(b.GetDrawings()):
    if g.GetLayer()==p.Edge_Cuts:
        g.SetStart(pos(0,0));g.SetEnd(pos(120,100))
    elif g.GetLayer()==p.F_SilkS and g.GetClass()=='PCB_SHAPE' and 74<=p.ToMM(g.GetStart().x)<=91 and 11<=p.ToMM(g.GetStart().y)<=18.5 and 74<=p.ToMM(g.GetEnd().x)<=91 and 11<=p.ToMM(g.GetEnd().y)<=18.5:
        g.Move(xy(-10,0)) # native aardvark preserved
    elif g.GetLayer()==p.F_SilkS:g.Move(xy(-10,0))
# Coordinates in mm from the top-left of the smaller board.
P={
'H1':(5,5),'H2':(115,5),'H3':(5,95),'H4':(115,95),
'J1':(7,17),'R1':(23,16),'Q1':(11,27),'Q2':(24,27),'JP2':(30,36),'R2':(8,35),'R3':(18,41),
'TPG1':(5,46),'TP1':(12,46),'TP2':(20,46),'TP2A':(28,46),
'TP8':(39,16),'JP1':(48,16),'TP8B':(59,16),'Q5':(38,24),'Q6':(46,24),'R4':(54,23),'R5':(54,28),
'C1':(38,40),'Q3':(43,41),'R8':(36,50),'JP3':(45,54),'TP3':(38,57),
'R6':(51,36),'R7':(51,43),'J4':(49.5,49),'RV1':(61,64),'TPG2':(62,51),'TP9':(55,70),
'Q7':(75,20),'TP4U':(72,29),'Q8':(75,44),'TP4D':(72,53),
'R9':(81,20),'Q9':(114.6,20),'R10':(81,44),'Q10':(114.6,44),
'TP5U':(83,56),'TP5D':(93,56),'TP6':(103,56),'TPG3':(114,56),'J3':(113,68),
'R12':(70,65),'R11':(84,65),'TP7':(67,72),
'C4':(7,57),'C2':(17,60),'C3':(23,60),'C5':(28,57),'TPP':(7,65),'TP0':(16,65),'TPN':(27,65),'J2':(7,74),
'F1':(10.5,85),'F2':(10.5,93.7),
'D1':(38.5,85),'D2':(51,85),'D3':(38.5,93),'D4':(51,93),
'Q11':(65,84),'R14':(75,84),'R15':(87,84),'D5':(100,84),
'Q12':(65,93),'R16':(75,93),'R17':(87,93),'D6':(100,93)
}
F={f.GetReference():f for f in b.GetFootprints()}
assert set(F)==set(P),(set(F)-set(P),set(P)-set(F))
for ref,f in F.items():
    x,y=P[ref];f.SetPosition(pos(x,y))
    f.Reference().SetVisible(False);f.Value().SetVisible(False)
# Layout silk is rebuilt from actual reference names, component values and net labels.
def label(s,x,y,sz=.78,layer=p.F_SilkS,ang=0):
    sz=max(.8,sz)
    t=p.PCB_TEXT(b);t.SetText(s);t.SetLayer(layer);t.SetPosition(pos(x,y));t.SetTextSize(xy(sz,sz));t.SetTextThickness(u(.13));t.SetTextAngle(p.EDA_ANGLE(ang,p.DEGREES_T))
    if layer==p.B_SilkS:t.SetMirrored(True)
    b.Add(t)
def line(x,y,a,z,layer=p.F_SilkS):
    t=p.PCB_SHAPE();t.SetShape(p.SHAPE_T_SEGMENT);t.SetStart(pos(x,y));t.SetEnd(pos(a,z));t.SetWidth(u(.15));t.SetLayer(layer);b.Add(t)
# Panel boundaries deliberately interrupted where connector/hole clearances require.
for L in [(2,9,118,9),(2,9,2,79),(34,9,34,79),(64,9,64,60),(79,9,79,60),(118,9,118,60),(2,50,34,50),(34,31,64,31),(48,31,48,74),(64,60,118,60),(64,60,64,76),(101,60,101,76),(34,74,64,74),(2,79,34,79),(34,76,118,76),(34,79,34,97),(36,76,36,97),(62,76,62,97),(62,88.5,111,88.5),(9,97,111,97),(2,79,2,90),(118,76,118,88.5),(111,88.5,111,97),(111,88.5,118,88.5)]:line(*L)
# Header and 11 named blocks.
for item in [
('ASTRAL ENGINEERING',28,3.2,1.35),('WF5 JUNIOR / STUDENT BOARD',28,6.4,.85),('JB 2027',87,4.2,1.1),('120 x 100 / B07 COMPACT STUDY',98,7,.74),
('01 INPUT / DIFF PAIR',18,10.6,.85),('02 CURRENT SOURCE',49,10.6,.83),
('03 VAS',40.7,32.6,.83),('04 BIAS / Q4',56,32.6,.83),('05 DRIVERS',71.6,10.6,.8),('06 OUTPUT STAGE',98.5,10.6,.9),
('07 FEEDBACK',82.5,61.5,.85),('08 POWER SUPPLY',18,51.4,.85),
('09 FUSES',28,79.9,.82),('10 BIAS CLAMP',49.5,77.6,.8),('11 OUTPUT CURRENT LIMIT',86,77.6,.82),
('PLACEMENT ONLY / NO COPPER / NOT FOR FABRICATION',60,98.7,.82)]:
    label(*item)
# Small resistors and diodes: compact combined reference/value silk.
vals={'R1':'10k','R2':'3k3','R3':'3k3','R4':'62R','R5':'24k','R6':'2k7','R7':'1k','R8':'120R','R11':'24k','R12':'1k','R14':'22R','R15':'1k','R16':'22R','R17':'1k'}
for ref,val in vals.items():
    x,y=P[ref];label(ref+' '+val,x+3.8,y-2.3,.72)
for ref in ('D1','D2','D3','D4','D5','D6'):
    x,y=P[ref];label(ref+' K A',x+3.8,y-2.3,.8)
for ref in ('R9','R10'):
    x,y=P[ref];label(ref+' 0.22R / 5W',x+14,y-5.8,.85)
# Align transistor references above device, original pinout text retained where possible.
for ref in ('Q1','Q2','Q3','Q5','Q6','Q11','Q12'):
    x,y=P[ref];label(ref,16.8 if ref=='Q1' else x+1.25,26 if ref=='Q1' else y-3.5,.8)
    label('E B C' if ref in ('Q11','Q12') else 'C B E',x+1.25,y+3.2,.65)
for ref in ('Q7','Q8'):
    x,y=P[ref];label(ref+' E C B',x-2.3,y+3.05,.71)
for ref in ('Q9','Q10'):
    x,y=P[ref];label(ref,x,y-5,.77)
# TP label positions: net and ref combined; keep visible body clearance.
tpnames={'TP1':'IN','TP2':'C1','TP2A':'C2','TP3':'VAS','TP4U':'','TP4D':'','TP5U':'EOU','TP5D':'EOD','TP6':'OUT','TP7':'FB','TP8':'CS','TP8B':'BU','TP9':'BX','TP0':'0V','TPP':'+12','TPN':'-12','TPG1':'0V','TPG2':'','TPG3':'0V'}
for ref,net in tpnames.items():
    x,y=P[ref];label((ref+' '+net).strip(),60.6 if ref=='TPG2' else x,y+2.8,.8)
for ref in ('JP1','JP2','JP3'):
    x,y=P[ref];label(ref,x,y-2.65,.72)
# Some component references have body-specific placement.
for text,x,y,sz in [
('J1 IN / 0V',9.5,23.6,.8),('J2',27,72,.85),('+12 0 -12',27,75,.8),('J3 0V / OUT',109.7,61.6,.8),
('C1 150p',38,41.6,.65),('C2 100n',17,61.9,.65),('C3 100n',23,61.9,.65),('C4 470u',8.7,62,.7),('C5 470u',29.7,62,.7),
('J4 Q4 C B E',54,46.8,.8),('RV1 250R',59.2,68.1,.8),
('F1 RAW+ > VP',20.5,81.4,.8),('F2 RAW- > VN',20.5,90.1,.8),
('HEATSINK >',106,13,.8),('Q4 SENSOR',111,33,.8),('BU - VAS',49,95.8,.8),('+',113,82,.95),('-',108.5,91,.95)]:
    label(text,x,y,sz)
# Rear identifiers and warning; no old rear artwork or copper.
label('WF5 JUNIOR',97,30,1.6,p.B_SilkS)
label('B07 120 x 100 PLACEMENT STUDY',97,33.5,1.0,p.B_SilkS)
label('NO FAB / NO POWER-UP',97,37,1.1,p.B_SilkS)
assert len(b.GetTracks())==0 and len(b.Zones())==0
assert nets(b)==original_nets
p.SaveBoard(str(DEST),b)
with (D/'placement.csv').open('w',newline='',encoding='utf-8') as s:
    w=csv.writer(s);w.writerow(['reference','x_mm','y_mm','orientation_deg','value','footprint'])
    for ref,f in sorted(F.items()):
        w.writerow([ref,*P[ref],f.GetOrientationDegrees(),f.GetValue(),str(f.GetFPID().GetLibItemName())])
# A mechanical fit report on body bounding boxes (native DRC also checks courtyards).
boxes={}
for ref,f in F.items():
    a=f.GetBoundingBox(False,False)
    boxes[ref]=[p.ToMM(a.GetX())-10,p.ToMM(a.GetY())-10,p.ToMM(a.GetRight())-10,p.ToMM(a.GetBottom())-10]
overlap=[]
for i,(r,a) in enumerate(boxes.items()):
    for q,c in list(boxes.items())[i+1:]:
        dx=min(a[2],c[2])-max(a[0],c[0])
        dy=min(a[3],c[3])-max(a[1],c[1])
        if dx>0 and dy>0:overlap.append([r,q,round(dx,3),round(dy,3)])
out=[r for r,a in boxes.items() if a[0]<0 or a[1]<0 or a[2]>120 or a[3]>100]
report={'board_mm':[120,100],'footprints':len(F),'testpoints':sum(r.startswith('TP') for r in F),'measurement_links':sum(r.startswith('JP') for r in F),'pad_net_assignments':len(original_nets),'net_assignments_unchanged':nets(b)==original_nets,'tracks':len(b.GetTracks()),'zones':len(b.Zones()),'bounding_box_overlaps':overlap,'out_of_outline':out}
(D/'placement-check.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))

