from candidate import *
def results(n, event=0, stop=.006):
    solve(n, f"tran .2u {stop} 0 .2u")
    t=v("time"); assert t[-1]>=stop*.999
    o,u,l,m=sense(); k=t>=event
    lat=v("latch"); gate=v("hb")-v("vas")
    pu=np.maximum(0,(v("vp")-v("eou"))*u); pl=np.maximum(0,(v("eod")-v("vn"))*l)
    mask=t>=max(stop-.002,event)
    return [float(np.max(m[k])*1e3),float(np.max(m[mask])*1e3),float(np.max(abs(o[k]))),float(lat[-1]),float(np.max(gate[k])),float(np.max(pu[k])),float(np.max(pl[k]))]
rows=[]
for t,s in [(27,27),(85,27),(85,85)]:
    for amp in [0,.035,.35]:
        for f in [None,"C","B","E"]:
            try:
                n=candidate(tout=t,tsense=s,amp=amp,lead=f)
                rows.append([t,s,amp,f or "none",*results(n,.002 if f else 0)])
            except Exception as e: print("ERROR",t,s,amp,f,e,flush=True)
with (D/"candidate-results.csv").open("w",newline="") as f:
    w=csv.writer(f);w.writerow(["output_C","sensor_C","input_peak_V","open_lead","peak_simultaneous_mA","last_2ms_peak_simultaneous_mA","peak_abs_output_V","final_latch_V","peak_gate_V","peak_upper_W","peak_lower_W"]);w.writerows(rows)
print("Fault and temperature cases",len(rows),flush=True)
rows=[]
for order in ["together","positive_first","negative_first"]:
    for fault in ["normal","open_C","open_B","open_E","short_BE"]:
        n=candidate(fault,amp=0)
        n=re.sub(r"^\.ic .*\n","",n,flags=re.M)
        pstart=0 if order!="negative_first" else .001; nstart=0 if order!="positive_first" else .001
        # Avoid duplicate PWL points at time zero.
        def ramp(start,end):
            return f"PWL(0 0 {start} 0 {start+.001} {end} 6m {end})" if start else f"PWL(0 0 .001 {end} 6m {end})"
        n=n.replace("VPLUS VP 0 12","VPLUS VP 0 "+ramp(pstart,12)).replace("VMINUS VN 0 -12","VMINUS VN 0 "+ramp(nstart,-12))
        try: rows.append([order,fault,*results(n)])
        except Exception as e: print("STARTUP ERROR",order,fault,e,flush=True)
with (D/"startup-results.csv").open("w",newline="") as f:
    w=csv.writer(f);w.writerow(["rail_order","fault","peak_simultaneous_mA","last_2ms_peak_simultaneous_mA","peak_abs_output_V","final_latch_V","peak_gate_V","peak_upper_W","peak_lower_W"]);w.writerows(rows)
print("Startup cases",len(rows),flush=True)
