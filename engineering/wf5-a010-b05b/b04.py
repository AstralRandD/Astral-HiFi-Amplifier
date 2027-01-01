"""A0.10 B04: component-level sensing, dual latch and separate veto signals.
Generic IC envelopes, discrete BJT models; regulator/rail supervisor and power actuators remain behavioral.
No fabrication or power-up authority."""
from b03 import *
import re
D=Path(__file__).resolve().parent

MODELS="""* generic precision opamp envelope based on OPA2197 nominal class, NOT vendor model
.subckt OPA_ENV IP IM OUT VP VN
BGM 0 NDOM I=max(-.000318,min(.000318,.001*(V(IP)-V(IM))))
RDOM NDOM 0 100meg
CDOM NDOM 0 15.915p
BOUT NOUT 0 V=max(V(VN)+.1,min(V(VP)-.1,V(NDOM)))
RO NOUT OUT 20
.ends OPA_ENV
* LM393B class open collector envelope, 1 us pole, no actual startup certification.
.subckt COMP_ENV IP IM OC VP G
BCT NRAW 0 V=0.5*(1+tanh((V(IM)-V(IP))/.001))*0.5*(1+tanh((V(VP,G)-2)/.1))
RCT NRAW NCTL 1k
CCT NCTL 0 1n
SCT OC G NCTL 0 CSW
.model CSW SW(Ron=15 Roff=1e10 Vt=.5 Vh=.05)
.ends COMP_ENV
.model DREF D(IS=1e-12 N=1 BV=2.5 IBV=1m RS=1)
.model DCL D(IS=2n N=1 RS=1 CJO=4p TT=4n)
.model DSCH D(IS=1u N=1.05 RS=1 CJO=10p)
.model DMAX D(IS=1e-12 N=1 BV=2.7 IBV=1m RS=2)
.model N3904 NPN(IS=7e-15 BF=150 VAF=75 IKF=.1 CJE=8p CJC=4p TF=.35n TR=50n)
.model P3906 PNP(IS=1e-14 BF=120 VAF=50 IKF=.08 CJE=12p CJC=5p TF=.5n TR=50n)
"""
def diff(tag,plus,minus,out,ratio_error=0):
    return f"""R{tag}1 {minus} {tag}N 10k
R{tag}2 {tag}N {out} 100k
R{tag}3 {plus} {tag}P 10k
R{tag}4 {tag}P 0 {100000*(1+ratio_error)}
X{tag} {tag}P {tag}N {out} VP VN OPA_ENV
R{tag}5 {out} {out}C 2.2k
D{tag}1 0 {out}C DSCH
D{tag}2 0 {out}C DMAX
"""
def latch(tag,rail,trip1,trip2=None):
    n=f"""* {tag}: discrete independently powered SCR-like latch
D{tag}T {trip1} {tag}SET DCL
R{tag}S {tag}SET {tag}BN 10k
R{tag}N {tag}BN 0 47k
Q{tag}N {tag}LC {tag}BN 0 N3904
R{tag}P {rail} {tag}BP 47k
R{tag}C {tag}LC {tag}BP 10k
Q{tag}P {tag}LAT {tag}BP {rail} P3906
R{tag}F {tag}LAT {tag}BN 22k
R{tag}L {tag}LAT 0 10k
* Gate the SET input (not regenerative feedback) during startup.
R{tag}G ARM_INHIBIT {tag}GB 10k
Q{tag}G {tag}SET {tag}GB 0 N3904
* Rail loss set input bypasses startup inhibit, separately supplied.
D{tag}R RAILTRIP {tag}RS DCL
R{tag}R {tag}RS {tag}BN 10k
"""
    if trip2: n+=f"D{tag}U {trip2} {tag}SET DCL\n"
    return n

def b04(order="together",fault="normal",lead=None,tout=27,tsense=27,amp=.35,event=.009,stop=.016,ratio_error=0,guard_fault=None):
    n=b03(order,fault,lead,tout,tsense,amp,event,stop=stop)
    # Remove B03 ideal detector/latch and replace with separately sensed discrete latches.
    a=n.index("* Model latch is persistent")
    b=n.index("* Passive bias-spread ceiling")
    n=n[:a]+"""* B04 logic interface: distinct latch channels, distinct rail-derived supplies.
* Regulator and power-good logic are still envelope placeholders.
BREGP P5 0 V=max(0,min(5,V(VP)-1))
BREGB B5 0 V=max(0,min(5,-V(VN)-1))
BGINH ARM_INHIBIT 0 V=5*0.5*(1+tanh((.75-V(ARM))/.02))
BRTR RAILTRIP 0 V=5*(1-V(VALID))*0.5*(1+tanh((V(ARM)-.8)/.02))
* Separate primary and backup veto signals, common behavioral actuator envelope.
BPRI PEN 0 V=0.5*(1+tanh((.8-V(LPLAT))/.08))*0.5*(1+tanh((V(P5)-4)/.1))
BBKP BENB 0 V=0.5*(1+tanh((.8-V(LBLAT))/.08))*0.5*(1+tanh((V(B5)-4)/.1))
BEN EN 0 V=0.5*(1+tanh((V(ARM)-.8)/.02))*V(VALID)*V(PEN)*V(BENB)
BMERGE LATCH 0 V=max(V(LPLAT),V(LBLAT))
VLMAX LMAX 0 1
.model DCLAMP D(IS=1e-15 N=1)
"""+n[b:]
    n=n.replace("VMP VP VPR 0","RSH_P VP VPR .05").replace("VMN VN VNR 0","RSH_N VNR VN .05")
    # Primary emitter differential sense and open-collector AND.
    comp=diff("PA","EOU","OUT","SA",ratio_error)+diff("PB","OUT","EOD","SB",-ratio_error)
    comp+="""RPR P5 PREF25 2.2k
DPR 0 PREF25 DREF
RP1 PREF25 PREF 180k
RP2 PREF 0 10k
XPC1 SAC PREF PTRIP P5 0 COMP_ENV
XPC2 SBC PREF PTRIP P5 0 COMP_ENV
RPT P5 PTRIP 4.7k
"""
    comp+=latch("LP","P5","PTRIP")
    # Separate collector rail shunts, gain 10. Both > 180 mA OR either > 1.3 A.
    comp+=diff("BA","VP","VPR","RA",ratio_error)+diff("BB","VNR","VN","RB",-ratio_error)
    comp+="""RBR B5 BREF25 2.2k
DBR 0 BREF25 DREF
RB1 BREF25 BREFLO 267k
RB2 BREFLO 0 10k
RB3 BREF25 BREFHI 28.7k
RB4 BREFHI 0 10k
XBLC1 RAC BREFLO BLOW B5 0 COMP_ENV
XBLC2 RBC BREFLO BLOW B5 0 COMP_ENV
RBL B5 BLOW 4.7k
* Reverse comparator inputs: either input high pulls BHI_N down.
XBHC1 BREFHI RAC BHI_N B5 0 COMP_ENV
XBHC2 BREFHI RBC BHI_N B5 0 COMP_ENV
RBH B5 BHI_N 4.7k
RBINV BHI_N BINVB 10k
QBINV BHI BINVB 0 N3904
RBHI B5 BHI 4.7k
* RC qualification plus separate comparator thresholds ~ half supply.
RBKD BLOW BKDELAY 22k
CBKD BKDELAY 0 1n
RBOV BHI OVDELAY 110k
CBOV OVDELAY 0 1n
XBKD BKDELAY BREF25 BKT B5 0 COMP_ENV
XBOV OVDELAY BREF25 OVT B5 0 COMP_ENV
RBKT B5 BKT 4.7k
RBOT B5 OVT 4.7k
"""
    comp+=latch("LB","B5","BKT","OVT")+MODELS
    n=n.replace("\n.end","\n"+comp+"\n.end")
    # A latch output stuck low; intentional separate fault injection.
    if guard_fault=="primary_latch_stuck_low": n=n.replace("\n.end","\nVFAILP LPLAT 0 0\n.end")
    if guard_fault=="backup_latch_stuck_low": n=n.replace("\n.end","\nVFAILB LBLAT 0 0\n.end")
    if guard_fault=="both_latches_stuck_low": n=n.replace("\n.end","\nVFAILP LPLAT 0 0\nVFAILB LBLAT 0 0\n.end")
    if guard_fault=="primary_detector_stuck_low": n=n.replace("RPT P5 PTRIP 4.7k","RPT P5 PTRIP 4.7k\nVFAILP PTRIP 0 0")
    if guard_fault=="backup_detector_stuck_low": n=n.replace("RBKT B5 BKT 4.7k","RBKT B5 BKT 4.7k\nVFAILB BKT 0 0\nVFAILO OVT 0 0")
    if guard_fault=="load_short": n=n.replace("RLOAD LOAD 0 8","RLOAD LOAD 0 8\nSSHORT LOAD 0 SH 0 SHORTSW\nVSH SH 0 PWL(0 0 9m 0 9.001m 1 16m 1)\n.model SHORTSW SW(Ron=.1 Roff=1e10 Vt=.5 Vh=.05)")
    if guard_fault=="common_enable_stuck_high": n=n.replace("* Separate primary and backup veto signals, common behavioral actuator envelope.","* Common enable stuck high fault").replace("*V(PEN)*V(BENB)","")
    return n

def metrics(n,event=.009,stop=.016):
    rr=result(n,event,stop)
    t=v("time"); pl=v("lplat"); bl=v("lblat"); u,l=sense()[1:3]
    def first(x):return float(t[np.flatnonzero(x>.8)[0]]*1e3) if np.any(x>.8) else None
    post=t>=stop-.002
    return rr+[first(pl),first(bl),float(pl[-1]),float(bl[-1]),float(np.max(abs(u[post]))*1e3),float(np.max(abs(l[post]))*1e3)]
BHEADER=HEADER+["primary_trip_ms","backup_trip_ms","final_primary_latch_V","final_backup_latch_V","last_2ms_upper_abs_mA","last_2ms_lower_abs_mA"]

if __name__=="__main__":
    for desc,kw in [
        ("normal",{}),("positive_first",{"order":"positive_first","amp":0}),("negative_first",{"order":"negative_first","amp":0}),
        ("C open",{"lead":"C"}),("primary latch stuck",{"lead":"C","guard_fault":"primary_latch_stuck_low"}),("backup latch stuck",{"lead":"C","guard_fault":"backup_latch_stuck_low"}),("load short",{"guard_fault":"load_short"}),("rail recover",{"order":"positive_recover"})]:
        try: print(desc,metrics(b04(**kw)),flush=True)
        except Exception as e: print("ERROR",desc,e,flush=True)

