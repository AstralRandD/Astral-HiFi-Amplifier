"""WF5 A0.10 B03 architecture model; switches/supervision are behavioral,
not component selections or a qualified hardware schematic."""
from sim_model import *
from pathlib import Path
D=Path(__file__).resolve().parent
ARCH="""* B03 conceptual: raw rails feed front end/bulk caps; disconnect driver and output collectors.
* Stored rail capacitor energy remains on raw side of disconnect.
* Always-on rail and fault supervisor, generic timing envelopes ONLY.
BGOOD GOOD 0 V=0.5*(1+tanh((min(V(VP),-V(VN))-10.8)/.1))
RARM GOOD ARM 1k
CARM ARM 0 1u
* Arm when both raw rails valid, after continuous qualification delay.
BVALID VALID 0 V=max(0,min(1,(V(GOOD)-.5)*20))
* Model latch is persistent while this simulation runs; reset requires full power cycle.
* Independent dual current detector (actual B02 analog circuit not carried over).
BRAW RAW 0 V=min(V(EOU,OUT),V(OUT,EOD))
RDET RAW DET 1k
CDET DET 0 1n
BSET 0 LATCH I=(max(0,min(.01,(V(DET)-.01316)*10))*max(0,min(1,V(ARM)*2))+.001*0.5*(1+tanh((V(LATCH)-.25)/.02))+.001*0.5*(1+tanh((max(V(BK),V(OV))-.8)/.025))+.001*(1-V(VALID))*0.5*(1+tanh((V(ARM)-.8)/.02)))*0.5*(1+tanh((max(V(VP),-V(VN))-1)/.1))
* Separate collector-rail current monitors; independent sensing, shared latch/actuator.
BBAK BAK 0 V=0.5*(1+tanh((min(abs(I(VMP)),abs(I(VMN)))-.18)/.01))
RBK BAK BK 1k
CBK BK 0 10n
BOV OVR 0 V=0.5*(1+tanh((max(abs(I(VMP)),abs(I(VMN)))-1.3)/.03))
ROV OVR OV 1k
COV OV 0 50n
CLATCH LATCH 0 1n
RLATCH LATCH 0 100k
DLATCH LATCH LMAX DCLAMP
VLMAX LMAX 0 1
.model DCLAMP D(IS=1e-15 N=1)
* Latch overrides both rail switches and drive enable; delayed turn-on only.
BEN EN 0 V=0.5*(1+tanh((V(ARM)-.8)/.02))*V(VALID)*0.5*(1+tanh((.25-V(LATCH))/.025))
* Passive bias-spread ceiling retained from B02; generic diodes, not guaranteed.
D1 BU DC1 DGUARD
D2 DC1 DC2 DGUARD
D3 DC2 DC3 DGUARD
D4 DC3 VAS DGUARD
.model DGUARD D(IS=0.8n N=1.73 RS=0.568 CJO=4p TT=4n)
* Driver/output supply cuts and base clamps.
VMP VP VPR 0
BPLUS VPR VPD I=1.5*tanh(V(VPR,VPD)/.0375)*V(EN)
VMN VN VNR 0
BMINUS VNR VND I=1.5*tanh(V(VNR,VND)/.0375)*V(EN)
RPD VPD 0 10k
RND VND 0 10k
.model PWR SW(Ron=.025 Roff=1e9 Vt=.5 Vh=.05)
SDU BU DBU EN 0 DRIVE
SDD VAS DBD EN 0 DRIVE
BDIS DIS 0 V=1-V(EN)
SCU DBU BOUTU DIS 0 CLAMP
SCD DBD BOUTD DIS 0 CLAMP
SOU BOUTU EOU DIS 0 CLAMP
SOD BOUTD EOD DIS 0 CLAMP
.model DRIVE SW(Ron=.1 Roff=1e10 Vt=.5 Vh=.05)
.model CLAMP SW(Ron=1 Roff=1e10 Vt=.5 Vh=.05)
* Provisional load enable: delay after stage enable, fast release control.
* Load relay/switch has not been engineered; switching dynamics are a placeholder.
BQUAL QUAL 0 V=V(EN)*0.5*(1+tanh((.15-abs(V(OUT)))/.015))
RLOADON QUAL LQ 1k
CLOADON LQ 0 1u
* latch closure independent of audio amplitude after qualification
BREADY 0 READY I=(max(0,(V(LQ)-.8))*.01+.001*0.5*(1+tanh((V(READY)-.25)/.02)))*V(EN)-(1-V(EN))*V(READY)*.1
CREADY READY 0 10n
RREADY READY 0 100k
DREADY READY LMAX DCLAMP
BLO LO 0 V=V(EN)*0.5*(1+tanh((V(READY)-.25)/.025))
SLOAD OUT LOAD LO 0 LSW
.model LSW SW(Ron=.015 Roff=1e9 Vt=.5 Vh=.05)
RKEEP OUT 0 100k
* Mute generator at startup/disconnect; direct behavioral buffer approximation.
BINPUT IN 0 V=V(SIG)*V(LO)
* Small private rail parasitics assumed; real switch paths and turn-off energy TBD.
CPD VPD 0 10n
CND VND 0 10n
"""
def b03(order="together",fault="normal",lead=None,tout=27,tsense=27,amp=.35,event=.009,lag=1e-6,stop=.016):
    n=net(False,fault,tout,tsense,trim=40,amp=amp)
    n=n.replace("VIN IN 0","VIN SIG 0").replace("QDU VP BU BOUTU","QDU VPD DBU BOUTU").replace("QDD VN VAS BOUTD","QDD VND DBD BOUTD").replace("QOUTU VP BOUTU","QOUTU VPD BOUTU").replace("QOUTD VN BOUTD","QOUTD VND BOUTD").replace("RLOAD OUT 0 8","RLOAD LOAD 0 8")
    def ramp(start,rail):
        return f"PWL(0 0 {start} 0 {start+.001} {rail} {stop} {rail})" if start else f"PWL(0 0 .001 {rail} {stop} {rail})"
    pstart=.001 if order=="negative_first" else 0
    nstart=.001 if order=="positive_first" else 0
    rp=ramp(pstart,12); rn=ramp(nstart,-12)
    if order=="positive_loss": rp=f"PWL(0 0 .001 12 {event} 12 {event+.0001} 0 {stop} 0)"
    if order=="negative_loss": rn=f"PWL(0 0 .001 -12 {event} -12 {event+.0001} 0 {stop} 0)"
    if order=="positive_recover": rp=f"PWL(0 0 .001 12 {event} 12 {event+.0001} 0 {event+.002} 0 {event+.0021} 12 {stop} 12)"
    if order=="negative_recover": rn=f"PWL(0 0 .001 -12 {event} -12 {event+.0001} 0 {event+.002} 0 {event+.0021} -12 {stop} -12)"
    n=n.replace("VPLUS VP 0 12","VPLUS VP 0 "+rp).replace("VMINUS VN 0 -12","VMINUS VN 0 "+rn)
    if lead:
        pad={"C":"BU","B":"BX","E":"VAS"}[lead]
        n=n.replace(f"RCABLE_{lead} {pad} QB_{lead} 0.1",f"SFAULT {pad} QB_{lead} CTL 0 LEAD\nVCTL CTL 0 PWL(0 1 {event} 1 {event+1e-6} 0 {stop} 0)\n.model LEAD SW(Ron=.1 Roff=1e9 Vt=.5 Vh=.1)")
    return n.replace(".end",ARCH.replace("CDET DET 0 1n",f"CDET DET 0 {lag/1000}")+"\n.end")
def result(n,event=.009,stop=.016):
    solve(n,f"tran 0.5u {stop} 0 0.5u")
    t=v("time"); assert t[-1]>=stop*.999
    o,u,l,m=sense(); load=v("load"); lat=v("latch"); en=v("en"); lo=v("lo")
    p=np.maximum(0,(v("vpd")-v("eou"))*u); q=np.maximum(0,(v("eod")-v("vnd"))*l)
    k=t>=event; post=t>=stop-.002; startup=t<event
    def first(mask): return float(t[np.flatnonzero(mask)[0]]*1e3) if np.any(mask) else None
    y=np.interp(stop-.004+np.arange(4096)*.004/4096,t,load)
    h=np.abs(np.fft.rfft(y))*2/len(y)
    return [first(en>.5),first(lo>.5),first(lat>.25),float(np.max(m)*1e3),float(np.max(m[k])*1e3),float(np.max(m[post])*1e3),float(np.max(abs(load[startup]))),float(np.max(abs(load[k]))),float(np.max(abs(load[post]))),float(lat[-1]),float(en[-1]),float(lo[-1]),float(np.max(p)),float(np.max(q)),float(np.trapezoid(p[k],t[k])*1e3),float(np.trapezoid(q[k],t[k])*1e3),float(np.var(y)/8),float(100*np.linalg.norm(h[8:41:4])/h[4]) if h[4]>1e-6 else None]
HEADER=["stage_enable_ms","load_connect_ms","latch_ms","all_peak_simultaneous_mA","event_peak_simultaneous_mA","last_2ms_simultaneous_mA","pre_event_peak_load_V","event_peak_load_V","last_2ms_peak_load_V","final_latch_V","final_stage_enable","final_load_enable","peak_upper_W","peak_lower_W","event_upper_energy_mJ","event_lower_energy_mJ","final_load_power_W","final_THD_h2_h10_pct"]
if __name__=="__main__":
    for case in [("together","normal",None,27,27,.35),("positive_first","normal",None,27,27,0),("negative_first","normal",None,27,27,0),("together","normal","C",27,27,.35),("together","open_C",None,27,27,0)]:
        try: print(case,result(b03(*case)),flush=True)
        except Exception as e: print("ERROR",case,e,flush=True)
