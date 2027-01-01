import pcbnew as p
from pathlib import Path
src=Path(r"C:\workspace\wf5-connectors\WF5-Junior-RevA09\WF5-Junior-RevA09.kicad_pcb")
out=Path(__file__).resolve().parent/"WF5-Junior-A010-Reserve-Review.kicad_pcb"
b=p.LoadBoard(str(src)); edges=[d for d in b.GetDrawings() if d.GetLayer()==p.Edge_Cuts]
assert len(edges)==1 and edges[0].GetShapeStr()=="Rect"
rect=edges[0]; assert p.ToMM(rect.GetEnd().y)==110
# Keep A0.9 board/prior pads/tracks unchanged. Mechanical study extends connector edge.
rect.SetEnd(p.VECTOR2I(p.FromMM(160),p.FromMM(145)))
def pt(x,y):return p.VECTOR2I(p.FromMM(x),p.FromMM(y))
def note(s,x,y,size):
    t=p.PCB_TEXT(b);t.SetText(s);t.SetPosition(pt(x,y));t.SetTextSize(pt(size,size));t.SetTextThickness(p.FromMM(.15));t.SetLayer(p.F_SilkS);b.Add(t)
def line(a,c):
    s=p.PCB_SHAPE(b);s.SetShape(p.SHAPE_T_SEGMENT);s.SetStart(pt(*a));s.SetEnd(pt(*c));s.SetWidth(p.FromMM(.2));s.SetLayer(p.F_SilkS);b.Add(s)
line((12,111),(158,111));note("A0.10 - OPTIONAL PROTECTION REGION (RESERVED ONLY)",85,115,1.2)
note("NO GUARD COMPONENTS OR ROUTES IN THIS STUDY",85,122,1.2)
note("NOT FOR FABRICATION",85,130,2.0)
note("150 x 135 mm concept - connector access / mounting TBD",85,138,1.0)
p.SaveBoard(str(out),b)
print(out)
