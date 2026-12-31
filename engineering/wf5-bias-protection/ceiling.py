"""Supplemental fast diode-string clamp study; generic diode model only."""
import csv
from simulate import *
DIODE="""* Four generic silicon junctions, local fast passive ceiling.
DGA BU DGA1 DGUARD
DGB DGA1 DGA2 DGUARD
DGC DGA2 DGA3 DGUARD
DGD DGA3 VAS DGUARD
.model DGUARD D(IS=0.8n N=1.73 RS=0.568 CJO=4p TT=4n)
"""
def both(protect=True,ceiling=True,box=27,**kwargs):
    n=net(protect,**kwargs)
    if ceiling:
        n=n.replace(".end",DIODE.replace("DGUARD\n",f"DGUARD TEMP={box}\n")+".end")
    return n

if __name__=="__main__":
    rows=[]
    for t,s,box in [(27,27,27),(85,27,27),(85,85,27),(85,27,55),(27,27,0)]:
        for fault in ["normal","open_C","open_B","open_E","short_CB","short_CE","short_BE","trim_open","trim_short"]:
            for prot in [False,True]:
                r=dc(both(prot,box=box,tout=t,tsense=s,trim=40,fault=fault),prot)
                rows.append([t,s,box,fault,prot,*r])
    with (D/"ceiling-dc-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","diode_C","fault","active_guard","offset_V","upper_mA","lower_mA","simultaneous_mA","bias_V","guard_mA"]);w.writerows(rows)
    rows=[]
    for t,s,box in [(27,27,27),(85,27,27),(85,27,55),(27,27,0)]:
        for lag in [1e-6,1e-5,1e-4]:
            for amp in [0,.35]:
                try:
                    rr=trans(both(True,box=box,tout=t,tsense=s,trim=40,amp=amp,lag=lag,dynamic=True),True,True)
                    rows.append([t,s,box,lag,amp,*rr])
                except RuntimeError as e: print("fault error",t,s,box,lag,amp,e,flush=True)
    with (D/"ceiling-transient-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","diode_C","lag_s","input_peak_V","post_fault_power_W","post_fault_THD_pct","peak_simultaneous_mA","peak_upper_mA","peak_lower_mA","peak_guard_mA"]);w.writerows(rows)
    rows=[]
    for t,s,box in [(27,27,27),(85,27,27),(85,85,27),(85,27,55),(27,27,0)]:
        for amp in [.04,.35]:
            rr=trans(both(True,box=box,tout=t,tsense=s,trim=40,amp=amp),True)
            rows.append([t,s,box,amp,*rr])
    with (D/"ceiling-ac-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","diode_C","input_peak_V","power_W","THD_pct_h2_to_h10","max_simultaneous_mA","max_upper_mA","max_lower_mA","max_guard_mA"]);w.writerows(rows)
    (D/"dual-guard-concept.cir").write_text(both(trim=40).replace(".end",".op\n.tran 0.2u 8m 0 0.2u\n.end"))
    print("Dual protection sweeps complete",flush=True)
