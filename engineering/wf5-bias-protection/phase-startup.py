"""Additional fault-phase and rail sequencing study (generic models)."""
from ceiling import *
def run(n,window):
    solve(n,"tran 0.2u 6m 0 0.2u")
    t=v("time")
    if t[-1]<.005999: raise RuntimeError("incomplete transient")
    out,u,l,m=sense(); k=t>=window
    # Peak instantaneous transistor dissipation estimate, excluding base current.
    pu=np.maximum(0, (v("vp")-v("eou"))*u)
    pl=np.maximum(0, (v("eod")-v("vn"))*l)
    return [float(np.max(x[k])) for x in [m*1000,u*1000,l*1000,pu,pl,np.abs(out),v("vprot#branch")*1000]]
def switch(n,lead,when):
    # Replace normal cable resistor with switched connection, opening in 1 us.
    pad={"C":"BU","B":"BX","E":"VAS"}[lead]
    return n.replace(f"RCABLE_{lead} {pad} QB_{lead} 0.1",f"SFAULT {pad} QB_{lead} CTL 0 LEAD\nVCTL CTL 0 PWL(0 1 {when} 1 {when+1e-6} 0 6m 0)\n.model LEAD SW(Ron=0.1 Roff=1e9 Vt=0.5 Vh=0.1)")
if __name__=="__main__":
    rows=[]
    for t,s,box in [(27,27,27),(85,27,27)]:
        for lead in "CBE":
            for when in [.00225,.00275]:
                n=switch(both(True,box=box,tout=t,tsense=s,trim=40),lead,when)
                try: rows.append([t,s,box,lead,when,*run(n,when)])
                except RuntimeError as e: print("FAULT ERROR",t,lead,when,e,flush=True)
    with (D/"phase-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["output_C","sensor_C","diode_C","open_lead","event_s","peak_simultaneous_mA","peak_upper_mA","peak_lower_mA","peak_upper_W","peak_lower_W","peak_abs_output_V","peak_guard_mA"]);w.writerows(rows)
    rows=[]
    for order in ["together","positive_first","negative_first"]:
        pstart=0 if order!="negative_first" else .001
        nstart=0 if order!="positive_first" else .001
        for fault in ["normal","open_C","open_B","open_E","short_BE"]:
            n=both(True,box=27,tout=27,tsense=27,trim=40,fault=fault,amp=0)
            n=n.replace("VPLUS VP 0 12",f"VPLUS VP 0 PWL(0 0 {pstart} 0 {pstart+.001} 12 6m 12)").replace("VMINUS VN 0 -12",f"VMINUS VN 0 PWL(0 0 {nstart} 0 {nstart+.001} -12 6m -12)")
            try: rows.append([order,fault,*run(n,0)])
            except RuntimeError as e: print("STARTUP ERROR",order,fault,e,flush=True)
    with (D/"startup-results.csv").open("w",newline="") as f:
        w=csv.writer(f);w.writerow(["rail_sequence","fault","peak_simultaneous_mA","peak_upper_mA","peak_lower_mA","peak_upper_W","peak_lower_W","peak_abs_output_V","peak_guard_mA"]);w.writerows(rows)
    print("Additional sweeps complete",flush=True)
