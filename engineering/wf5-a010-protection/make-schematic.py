"""Generate review-only native KiCad protection sheet and complementary BOM."""
from pathlib import Path
import sys,re,uuid,json,csv,math

from symbol_helpers import sym,pins,blocks
D=Path(__file__).resolve().parent
NAME="WF5-Junior-A010-Protection-Review"
u=lambda:str(uuid.uuid4())
root=u(); libs={}; objs=[]; bom={}; pinmap={}
def q(s):return json.dumps(str(s),ensure_ascii=False)
def at(x,y):return f"{x:.3f} {y:.3f}"
def txt(t,x,y,sz=1.4):
    objs.append(f'(text {q(t)} (at {at(x,y)} 0) (effects (font (size {sz} {sz})) (justify left)) (uuid "{u()}"))')
def wire(a,b):
    if a!=b:objs.append(f'(wire (pts (xy {at(*a)}) (xy {at(*b)})) (stroke (width 0) (type default)) (uuid "{u()}"))')
def label(n,x,y,a):
    objs.append(f'(global_label {q(n)} (shape passive) (at {at(x,y)} {a}) (effects (font (size 1 1)) (justify left)) (uuid "{u()}") (property "Intersheetrefs" "${{INTERSHEET_REFS}}" (at {at(x,y)} 0) (effects (font (size 1 1)) (hide yes))))')
def zone(t,x,y,w,h):
    objs.append(f'(rectangle (start {at(x,y)}) (end {at(x+w,y+h)}) (stroke (width .2) (type dash)) (fill (type none)) (uuid "{u()}"))')
    txt(t,x+3,y+3,1.7)
def prop(k,v,x,y,hide=False):
    return f'(property {q(k)} {q(v)} (at {at(x,y)} 0) (effects (font (size 1 1))'+(' (hide yes)' if hide else '')+'))'
def part(ref,value,l,n,fp,ns,x,y,unit=1,angle=0):
    x=round(x/1.27)*1.27; y=round(y/1.27)*1.27; lid=l+":"+n; raw=sym(l,n)
    libs[lid]=raw.replace(f'(symbol "{n}"',f'(symbol "{lid}"',1)
    # Select only unit-specific pins for multi-unit symbols.
    ps=[]
    for _,_,sub in blocks(raw,r'\(symbol "'+re.escape(n)+r'_[0-9]+_[0-9]+"'):
        match=re.search(r'_(\d+)_(\d+)"',sub)
        if int(match[1]) in (0,unit) and int(match[2]) in (0,1):ps+=pins(sub)
    if not ps:ps=pins(raw)
    ident=u(); o=f'(symbol (lib_id {q(lid)}) (at {at(x,y)} {angle}) (unit {unit}) (exclude_from_sim no) (in_bom yes) (on_board yes) (dnp no) (uuid "{ident}")'
    # put reference/value in free area, not over pin labels
    o+=prop("Reference",ref,x+5,y-5)+prop("Value",value,x+5,y-3)+prop("Footprint",fp,x,y,True)
    for pn,coords,pname in ps:
        if pn not in ns:raise ValueError((ref,unit,pn,ns))
        o+=f'(pin "{pn}" (uuid "{u()}"))'
        dx,dy,pa=map(float,coords.split());th=math.radians(angle)
        px=x+dx*math.cos(th)-dy*math.sin(th);py=y-dx*math.sin(th)-dy*math.cos(th)
        # Direction from pin body to outside.
        t=math.radians(pa+angle); vx=-round(math.cos(t));vy=round(math.sin(t))
        if ns[pn]=="NC":
            objs.append(f'(no_connect (at {at(px,py)}) (uuid "{u()}"))')
        else:
            e=(px+vx*2.54,py+vy*2.54);wire((px,py),e)
            if vx:label(ns[pn],*e,0 if vx>0 else 180)
            else:
                # top pins route left; bottom pins route right for readability
                s=-1 if vy<0 else 1;ee=(e[0]+s*2.54,e[1]);wire(e,ee);label(ns[pn],*ee,0 if s>0 else 180)
            pinmap[(ref,pn)]=ns[pn]
    o+=f'(instances (project "{NAME}" (path "/{root}" (reference "{ref}") (unit {unit})))))'
    if ref=="J5" or ref.startswith("#FLG"): o=o.replace("(in_bom yes) (on_board yes)","(in_bom no) (on_board no)")
    else: bom[ref]=(value,fp)
    objs.append(o)
RFP="Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P7.62mm_Horizontal"
DFP="Diode_THT:D_DO-35_SOD27_P7.62mm_Horizontal"
SO8="Package_SO:SOIC-8_3.9x4.9mm_P1.27mm"
SOT="Package_TO_SOT_SMD:SOT-23"
CFP="Capacitor_THT:C_Disc_D5.0mm_W2.5mm_P2.50mm"
def r(i,val,a,b,x,y):part("R"+str(i),val,"Device","R",RFP,{"1":a,"2":b},x,y)
def d(i,val,a,b,x,y,kind="D"):
    part("D"+str(i),val,"Device",kind,DFP,{"1":b,"2":a},x,y)
def bj(i,val,c,b,e,x,y,p=False):
    part("Q"+str(i),val,"Transistor_BJT","Q_"+("PNP" if p else "NPN")+"_BEC",SOT,{"1":b,"2":e,"3":c},x,y)
txt("WF5 JUNIOR    |    A0.10 B02 PROTECTION CANDIDATE",16,17,2.5)
txt("Independent simultaneous-current detector, latching shunt and passive voltage ceiling. REVIEW ONLY - not for manufacture or power-up.",16,23,1.35)
zone("01  KELVIN CURRENT SENSING (gain 10)",12,28,202,79)
r(21,"10k", "OUT","UA_N",27,43);r(22,"100k","UA_N","SA",65,43);r(23,"10k","EOU","UA_P",103,43);r(24,"100k","UA_P","GND",141,43)
part("U1","OPA2197 candidate","Amplifier_Operational","LM2904",SO8,{"1":"SA","2":"UA_N","3":"UA_P"},185,43,unit=1)
r(25,"10k","EOD","UB_N",27,70);r(26,"100k","UB_N","SB",65,70);r(27,"10k","OUT","UB_P",103,70);r(28,"100k","UB_P","GND",141,70)
part("U1","OPA2197 candidate","Amplifier_Operational","LM2904",SO8,{"5":"UB_P","6":"UB_N","7":"SB"},185,70,unit=2)
part("U1","OPA2197 candidate","Amplifier_Operational","LM2904",SO8,{"4":"VN","8":"VP"},185,94,unit=3)
txt("R21-R28: ratio-matched; SA/SB = ten times emitter-resistor drop.",18,96,1.25)
zone("02  DUAL THRESHOLD / REFERENCE",219,28,187,79)
r(29,"180k","REF25","REF",234,43);r(30,"10k","REF","GND",271,43);r(46,"9.1k","VP","REF25",308,43)
part("D10","LM4040-2.5 candidate","Reference_Voltage","LM4040DBZ-2.0",SOT,{"1":"REF25","2":"GND","3":"NC"},355,43)
r(31,"2.2k","SA","CA",234,70);r(32,"2.2k","SB","CB",271,70)
part("U2","LM393B candidate","Comparator","LM2903",SO8,{"1":"TRIP","2":"REF","3":"CA"},319,69,unit=1)
part("U2","LM393B candidate","Comparator","LM2903",SO8,{"5":"CB","6":"REF","7":"TRIP"},377,69,unit=2)
part("U2","LM393B candidate","Comparator","LM2903",SO8,{"4":"GND","8":"VP"},377,94,unit=3)
txt("REF nominal 131.6 mV; tied open-collector outputs implement AND.",224,96,1.15)
zone("03  INPUT CLAMPS / DECOUPLING",12,112,202,59)
d(5,"BAT85 cand.","GND","CA",31,131,"D_Schottky");d(6,"BAT85 cand.","GND","CB",80,131,"D_Schottky");d(7,"5.1 V Z","GND","CA",130,131,"D_Zener");d(8,"5.1 V Z","GND","CB",180,131,"D_Zener")
for i,a,x in [(6,"VP",31),(7,"VN",80),(8,"VP",130)]:
    part("C"+str(i),"100n","Device","C",CFP,{"1":a,"2":"GND"},x,153)
zone("04  LATCH - startup/arming unresolved",219,112,187,59)
r(33,"4.7k","VP","TRIP",234,131);d(9,"1N4148","TRIP","SET",277,131);r(34,"10k","SET","BN",319,131);r(35,"47k","BN","GND",363,131)
bj(11,"MMBT3904", "LC","BN","GND",234,153);bj(12,"MMBT3906","LATCH","BP","VP",278,153,True)
r(36,"47k","VP","BP",315,153);r(37,"10k","LC","BP",350,153);r(38,"22k","LATCH","BN",382,153)
zone("05  LEVEL-SHIFTED MOSFET SHUNT",12,176,202,74)
r(39,"10k","LATCH","GND",27,194);r(40,"22k","LATCH","BD",65,194);r(41,"47k","BD","GND",103,194);bj(13,"MMBT3904","PD","BD","GND",143,194)
r(42,"4.7k","PD","HP",179,194);r(43,"47k","VP","HP",27,222);r(44,"10k","VP","HE",65,222);bj(14,"MMBT3906","HB","HP","HE",103,222,True);r(45,"100k","HB","VAS",143,222)
part("Q15","BSS138 candidate","Transistor_FET","Q_NMOS_GSD",SOT,{"1":"HB","2":"VAS","3":"BU"},179,222)
d(11,"5.1 V Z","VAS","HB",179,241,"D_Zener")
zone("06  PASSIVE CEILING / MEASUREMENT",219,176,187,74)
for i,a,b,x in [(1,"BU","DC1",239),(2,"DC1","DC2",282),(3,"DC2","DC3",325),(4,"DC3","VAS",368)]:d(i,"1N4148 cand.",a,b,x,194)
for i,a,x,y in [(20,"SA",239,218),(21,"SB",282,218),(22,"REF",325,218),(23,"TRIP",368,218),(24,"LATCH",239,238),(25,"HB",282,238),(26,"GND",325,238),(27,"VAS",368,238)]:
    part("TP"+str(i),a,"Connector","TestPoint","TestPoint:TestPoint_THTPad_D2.0mm_Drill1.0mm",{"1":a},x,y)
txt("All components provisional; no approved population. TP25 gate must be evaluated relative to TP27 VAS; no physical fault injection procedure approved.",16,255,1.25)
part("J5","Virtual cross-sheet link","Connector_Generic","Conn_01x08","",{str(i+1):n for i,n in enumerate(["EOU","EOD","OUT","BU","VAS","VP","VN","GND"])},70,270)
for i,n,x in [(1,"VP",135),(2,"VN",178),(3,"GND",220)]: part("#FLG0"+str(i), "External rails", "power","PWR_FLAG","",{"1":n},x,270)
txt("Virtual interface; no separate connector populated.",92,282,1.2)
out=f'(kicad_sch (version 20250114) (generator "eeschema") (uuid "{root}") (paper "A3") (title_block (title "WF5 Junior A0.10 protection candidate") (date "2027-01-01") (rev "B02 REVIEW") (company "Astral Engineering") (comment 1 "NOT FOR FABRICATION OR POWER-UP")) (lib_symbols\n'+"\n".join(libs.values())+")\n"+"\n".join(objs)+"\n)"
(D/(NAME+".kicad_sch")).write_text(out,encoding="utf-8")
with (D/"provisional-bom.csv").open("w",newline="",encoding="utf-8") as f:
    w=csv.writer(f);w.writerow(["Reference","Candidate value","Footprint candidate","Status"]);w.writerows([[k,v[0],v[1],"DNP - engineering review only"] for k,v in bom.items()])
with (D/"protection-pin-map.csv").open("w",newline="") as f:
    w=csv.writer(f);w.writerow(["Ref","Pin","Net"]);w.writerows([[a,b,c] for (a,b),c in pinmap.items()])
print(len(bom),"components; ",len(pinmap),"pins")


