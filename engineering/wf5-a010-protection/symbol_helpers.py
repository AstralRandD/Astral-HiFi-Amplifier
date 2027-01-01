import re
from pathlib import Path
lib=Path(r'C:/Program Files/KiCad/10.0/share/kicad/symbols')
def blocks(s,pat):
 for m in re.finditer(pat,s,re.M):
  level=0;inq=False;esc=False
  for i in range(m.start(),len(s)):
   ch=s[i]
   if inq:
    if esc:esc=False
    elif ch=='\\':esc=True
    elif ch=='"':inq=False
   elif ch=='"':inq=True
   elif ch=='(':level+=1
   elif ch==')':
    level-=1
    if level==0:yield m.start(),i+1,s[m.start():i+1];break
def sym(l,n):
 s=(lib/(l+'.kicad_sym')).read_text(encoding='utf-8')
 return next(f for a,z,f in blocks(s,r'^\t\(symbol "'+re.escape(n)+r'"'))
def pins(s):
 return [(re.search(r'\(number "([^"]*)"',p)[1],re.search(r'\(at ([^)]*)\)',p)[1],re.search(r'\(name "([^"]*)"',p)[1]) for _,_,p in blocks(s,r'\(pin (?:passive|input|output|power_in|power_out|bidirectional|open_collector|open_emitter|unspecified|no_connect|tri_state|free) ')]
if __name__=='__main__':
 for l,n in [('Transistor_BJT','Q_NPN_CBE'),('Transistor_BJT','Q_PNP_CBE'),('Transistor_BJT','Q_NPN_BCE'),('Transistor_BJT','Q_PNP_BCE'),('Device','R'),('Device','C'),('Device','C_Polarized'),('Device','R_Potentiometer'),('Connector_Generic','Conn_01x02'),('Connector_Generic','Conn_01x03'),('Connector','TestPoint'),('Jumper','Jumper_2_Bridged'),('Mechanical','MountingHole')]:
  try:print(l,n,pins(sym(l,n)))
  except Exception as e:print(l,n,e)
