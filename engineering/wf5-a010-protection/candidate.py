"""A0.10 B02 latching protection candidate. Generic IC envelopes, not vendor models."""
from pathlib import Path
import sys, csv, re

from sim_model import *
D=Path(__file__).resolve().parent
# Candidate circuit: 2 x precision difference amplifiers, 2 x open collector
# comparators, discrete SCR-like fault latch, level-shifted transistor shunt.
# IC models use finite gain/bandwidth, output limits and comparator lag only.
PROT="""* A0.10 protection candidate B02
* U1A/U1B OPA2197 candidate, gain 10 via matched resistor network.
R21 OUT UA_N 10k
R22 UA_N SA 100k
* Ratio-matched networks required (not validated).
R23 EOU UA_P 10k
R24 UA_P 0 100k
XU1A UA_P UA_N SA VP VN OPA_ENV
R25 EOD UB_N 10k
R26 UB_N SB 100k
R27 OUT UB_P 10k
R28 UB_P 0 100k
XU1B UB_P UB_N SB VP VN OPA_ENV
* U2 LM393B candidate. LM4040-2.5 candidate and divider.
* Generic avalanche approximation to the precision shunt reference.
R46 VP REF25 9.1k
D10 0 REF25 DREF
.model DREF D(IS=1e-12 N=1 BV=2.5 IBV=1m RS=1)
R29 REF25 REF 180k
R30 REF 0 10k
* U1 outputs clamp at U2 input for negative excursion and excessive voltage.
R31 SA CA 2.2k
R32 SB CB 2.2k
D5 0 CA DSCH
D6 0 CB DSCH
D7 0 CA DZ5
D8 0 CB DZ5
* Open collector outputs wire-AND, release only if both current drops high.
XU2A CA REF TRIP VP 0 COMP_ENV
XU2B CB REF TRIP VP 0 COMP_ENV
R33 VP TRIP 4.7k
* SCR-like discrete latch. Latch high after overcurrent, reset by power cycle.
D9 TRIP SET DCL
R34 SET BN 10k
R35 BN 0 47k
Q11 LC BN 0 N3904
R36 VP BP 47k
R37 LC BP 10k
Q12 LATCH BP VP P3906
R38 LATCH BN 22k
R39 LATCH 0 10k
* Level shifted shunt. Q13 pulls down the Q14 base; Q14 supplies MOSFET gate current.
R40 LATCH BD 22k
R41 BD 0 47k
Q13 PD BD 0 N3904
R42 PD HP 4.7k
R43 VP HP 47k
R44 VP HE 10k
Q14 HB HP HE P3906
R45 HB VAS 100k
M15 BU HB VAS VAS NMOS_SW
C6 VP 0 100n
C7 VN 0 100n
C8 VP 0 100n
DZ VAS HB DZ5
.model NMOS_SW NMOS(VTO=1.5 KP=.12 LAMBDA=.02 CGSO=15p CGDO=5p CBD=5p CBS=5p RD=.5 RS=.5)
.model DZ5 D(IS=1e-12 N=1.5 BV=5.1 IBV=1m RS=2 CJO=30p)
* Passive fast clamp across BU–VAS (generic 4 junctions, candidate 1N4148 family).
D1 BU DC1 DGUARD
D2 DC1 DC2 DGUARD
D3 DC2 DC3 DGUARD
D4 DC3 VAS DGUARD
.model DGUARD D(IS=0.8n N=1.73 RS=0.568 CJO=4p TT=4n)
.model DCL D(IS=2n N=1 RS=1 CJO=4p TT=4n)
.model DSCH D(IS=1u N=1.05 RS=1 CJO=10p)
.model N3904 NPN(IS=7e-15 BF=150 VAF=75 IKF=.1 CJE=8p CJC=4p TF=.35n TR=50n)
.model P3906 PNP(IS=1e-14 BF=120 VAF=50 IKF=.08 CJE=12p CJC=5p TF=.5n TR=50n)
* Generic precision op amp: dominant-pole 100k open-loop, 10 MHz GBW,
* rail clip, finite slew via transconductance limit; output resistance 20 ohm.
.subckt OPA_ENV IP IM OUT VP VN
BGM 0 NDOM I=max(-.000318,min(.000318,0.001*(V(IP)-V(IM))))
RDOM NDOM 0 100meg
CDOM NDOM 0 15.915p
BOUT NOUT 0 V=max(V(VN)+.1,min(V(VP)-.1,V(NDOM)))
RO NOUT OUT 20
.ends OPA_ENV
* Approximate comparator: 1 us pole and open-collector sink switch.
.subckt COMP_ENV IP IM OC VP G
BCT NRAW 0 V=0.5*(1+tanh((V(IM)-V(IP))/.001))
RCT NRAW NCTL 1k
CCT NCTL 0 1n
SCT OC G NCTL 0 CSW
.model CSW SW(Ron=15 Roff=1e10 Vt=.5 Vh=.05)
.ends COMP_ENV
"""
def candidate(fault="normal",tout=27,tsense=27,trim=40,amp=.35,lead=None,when=.002,lag=1e-6,rail=12):
    n=net(False,fault,tout,tsense,trim=trim,amp=amp,rail=rail)
    n=n.replace(".end",".ic v(latch)=0 v(bn)=0 v(bp)=12 v(lc)=12\n"+PROT.replace("CCT NCTL 0 1n",f"CCT NCTL 0 {lag/1000}")+".end")
    if lead:
        pad={"C":"BU","B":"BX","E":"VAS"}[lead]
        n=n.replace(f"RCABLE_{lead} {pad} QB_{lead} 0.1",f"SFAULT {pad} QB_{lead} CTL 0 LEAD\nVCTL CTL 0 PWL(0 1 {when} 1 {when+1e-6} 0 6m 0)\n.model LEAD SW(Ron=0.1 Roff=1e9 Vt=.5 Vh=.1)")
    return n
def get_dc(n):
    solve(n,"op"); out,u,l,m=sense()
    return [float(x[0]) for x in [out,u*1000,l*1000,m*1000,v("bu")-v("vas"),v("sa"),v("sb"),v("trip"),v("latch")]]
def get_tr(n,when=0):
    solve(n,"tran .2u 6m 0 .2u")
    t=v("time")
    if t[-1]<.00599: raise RuntimeError("incomplete transient")
    o,u,l,m=sense(); k=t>=when
    y=np.interp(.004+np.arange(2048)*.002/2048,t,o); h=np.abs(np.fft.rfft(y))*2/len(y)
    return [float(np.max(m[k])*1000),float(m[-1]*1000),float(np.max(abs(o[k]))),float(v("latch")[-1]),float(np.var(y)/8),float(np.linalg.norm(h[4:21:2])/h[2]*100) if h[2]>1e-6 else 0]
if __name__=="__main__":
    for f in ["normal","open_C","open_B","open_E","short_BE","trim_short"]:
        try: print("DC",f,get_dc(candidate(f)),flush=True)
        except Exception as e: print("DC ERROR",f,e,flush=True)
    for f in [None,"C","B","E"]:
        try: print("TR",f,get_tr(candidate(lead=f),.002 if f else 0),flush=True)
        except Exception as e: print("TR ERROR",f,e,flush=True)
    (D/"a010-candidate.cir").write_text(candidate().replace("\n.end\n", "\n.tran .2u 6m 0 .2u\n.end\n"))




