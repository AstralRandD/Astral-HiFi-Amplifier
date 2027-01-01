"""WF5 bias guard feasibility, ideal behavioral model; not a physical design.
Run using KiCad 10 Python + ngspice.dll on Windows; numpy required.
"""
import ctypes as c, os, re, csv, sys
from pathlib import Path
import numpy as np
D = Path(__file__).resolve().parent
BIN = Path(os.environ.get("KICAD_BIN",r"C:\Program Files\KiCad\10.0\bin"))
os.add_dll_directory(str(BIN))
lib = c.CDLL(str(BIN / "ngspice.dll"))
errors=[]
@c.CFUNCTYPE(c.c_int,c.c_char_p,c.c_int,c.c_void_p)
def log(s,*a):
    s=s.decode(errors="replace")
    if any(x in s.lower() for x in ("error","abort","timestep too small","failed")): errors.append(s)
    return 0
lib.ngSpice_Init(log,None,None,None,None,None,None)
class Vec(c.Structure):
    _fields_=[("name",c.c_char_p),("type",c.c_int),("flags",c.c_short),("data",c.POINTER(c.c_double)),("imag",c.c_void_p),("n",c.c_int)]
lib.ngGet_Vec_Info.restype=c.POINTER(Vec)
def v(n):
    p=lib.ngGet_Vec_Info(n.encode())
    if not p or p.contents.n<1: raise RuntimeError("Missing vector "+n+" "+str(errors))
    a=p.contents
    return np.ctypeslib.as_array(a.data,(a.n,)).copy()
def cmd(s):
    if lib.ngSpice_Command(s.encode()): raise RuntimeError(s)
def solve(net,action):
    cmd("destroy all"); errors.clear()
    lines=net.splitlines()
    if lib.ngSpice_Circ((c.c_char_p*(len(lines)+1))(*[l.encode() for l in lines],None)): raise RuntimeError("netlist")
    cmd(action)
    if errors: raise RuntimeError(str(errors))
base=(D/"baseline.cir").read_text()
base=re.sub(r"^\.(op|tran|four)\b.*\n","",base,flags=re.M)
base=base.replace(".end","")
guard="""* Independent protection concept: sense both existing 0.22 ohm resistors.
* 60 mA simultaneous conduction threshold; 5 A/V behavioral gain.
* 30 mA shunt capacity; 1 us assumed detector lag, NOT measured.
BSENSE RAW 0 V=min(v(EOU,OUT),v(OUT,EOD))
RDELAY RAW DET 1k
CDELAY DET 0 1n
BPROT BU PROT I=min(0.03,max(0,5*(v(DET)-0.0132)))
VPROT PROT VAS 0
"""
def net(protect=True,fault="normal",tout=27,tsense=27,tdrv=None,trim=70,bf=100,amp=.35,lag=1e-6,rail=12,dynamic=False):
    if tdrv is None: tdrv=27+.25*(tout-27)
    n=base.replace("SINE(0 0.35 1k)",f"SINE(0 {amp} 1k)").replace("RTRIM W VAS 70",f"RTRIM W VAS {max(trim,0.001)}")
    n=n.replace("VPLUS VP 0 12",f"VPLUS VP 0 {rail}").replace("VMINUS VN 0 -12",f"VMINUS VN 0 -{rail}")
    n=n.replace(".model SENSE NPN(IS=1e-13 BF=100",f".model SENSE NPN(IS=1e-13 BF={bf}")
    for pat,t in [("QOUT[UD]",tout),("QD[UD]",tdrv),("QBIAS",tsense)]:
        n=re.sub(r"^"+pat+r" .* TEMP=27$",lambda m:m[0].replace("TEMP=27",f"TEMP={t}"),n,flags=re.M)
    if fault.startswith("open_"):
        x=fault[-1]; n=re.sub(r"^(RCABLE_"+x+r" .*?)0.1$",r"\g<1>1e9",n,flags=re.M)
    if fault.startswith("short_"):
        a,b=fault.split("_")[1]; n+=f"\nRFAULT QB_{a} QB_{b} 0.01\n"
    if fault=="trim_open": n=re.sub(r"^RTRIM W VAS .*","RTRIM W VAS 1e9",n,flags=re.M)
    if fault=="trim_short": n=re.sub(r"^RTRIM W VAS .*","RTRIM W VAS 0.001",n,flags=re.M)
    if dynamic:
        n=n.replace("RCABLE_C BU QB_C 0.1","SFAULT BU QB_C CTL 0 LEAD\nVCTL CTL 0 PWL(0 1 2m 1 2.001m 0 8m 0)\n.model LEAD SW(Ron=0.1 Roff=1e9 Vt=0.5 Vh=0.1)")
    n+="\n"+(guard.replace("CDELAY DET 0 1n",f"CDELAY DET 0 {lag/1000}") if protect else "")+"\n.end"
    return n
def sense():
    out=v("out"); upper=(v("eou")-out)/.22; lower=(out-v("eod"))/.22
    return out,upper,lower,np.minimum(upper,lower)
def dc(n,protected):
    solve(n,"op"); out,u,l,m=sense()
    return [float(x[0]) for x in [out,u*1000,l*1000,m*1000,v("bu")-v("vas")]]+[float(v("vprot#branch")[0]*1000) if protected else 0.]
def trans(n,protected,dynamic=False):
    solve(n,"tran 0.2u 8m 0 0.2u")
    t=v("time"); out,u,l,m=sense()
    if t[-1]<.007999: raise RuntimeError("incomplete transient")
    j=(t>=.004)
    y=np.interp(.004+np.arange(4096)*.004/4096,t,out)
    h=np.abs(np.fft.rfft(y))*2/len(y)
    tmask=t>=.002 if dynamic else j
    return [float(np.var(y)/8),float(100*np.linalg.norm(h[8:41:4])/h[4]) if h[4]>1e-9 else 0,float(np.max(m[tmask])*1000),float(np.max(u[tmask])*1000),float(np.max(l[tmask])*1000),float(np.max(v("vprot#branch")[tmask])*1000) if protected else 0]
def main():
    rows=[]
    for t,s in [(27,27),(70,27),(85,27),(85,85)]:
        for fault in ["normal","open_C","open_B","open_E","short_CB","short_CE","short_BE","trim_open","trim_short"]:
            for prot in [False,True]:
                r=dc(net(prot,fault,t,s),prot)
                rows.append([t,s,100,12,fault,prot,*r])
    for t,s,bf,rail in [(27,27,40,12),(27,27,160,12),(85,27,40,12),(27,27,100,10),(27,27,100,13)]:
        for fault in ["normal","open_C"]:
            for prot in [False,True]:
                rows.append([t,s,bf,rail,fault,prot,*dc(net(prot,fault,t,s,bf=bf,rail=rail),prot)])
    with (D/"dc-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","sensor_BF","rail_V","fault","guard","offset_V","upper_mA","lower_mA","simultaneous_mA","bias_V","guard_mA"]);w.writerows(rows)
    out=[]
    for t,s in [(27,27),(85,27),(85,85)]:
        for amp in [.04,.35,.4]:
            for prot in [False,True]:
                try: rr=trans(net(prot,tout=t,tsense=s,amp=amp),prot)
                except RuntimeError as e: print("AC error",t,s,amp,prot,e);continue
                out.append([t,s,amp,prot,*rr])
    with (D/"ac-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","input_peak_V","guard","power_W","THD_pct_h2_to_h10","max_simultaneous_mA","max_upper_mA","max_lower_mA","max_guard_mA"]);w.writerows(out)
    out=[]
    for t,s in [(27,27),(85,27)]:
        for lag in [1e-7,1e-6,1e-5,1e-4]:
            for amp in [0,.35]:
                try:
                    rr=trans(net(True,tout=t,tsense=s,amp=amp,lag=lag,dynamic=True),True,True)
                    out.append([t,s,lag,amp,*rr])
                except RuntimeError as e: print("fault error",t,s,lag,amp,e)
    with (D/"transient-fault-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","lag_s","input_peak_V","post_fault_power_W","post_fault_THD_pct","peak_simultaneous_mA","peak_upper_mA","peak_lower_mA","peak_guard_mA"]);w.writerows(out)
    (D/"guard-concept.cir").write_text(net(True).replace(".end",".op\n.tran 0.2u 8m 0 0.2u\n.end"))
    print("DC cases",len(rows),"transient cases",len(out))
if __name__=="__main__": main()
