from b03 import *
import itertools
cases=[]
for tout,ts in [(27,27),(85,27),(85,85)]:
    for amp in [0,.35]:
        for lead in [None,"C","B","E"]:
            cases.append(("dynamic","together","normal",lead,tout,ts,amp,1e-6))
for order in ["together","positive_first","negative_first"]:
    for fault in ["normal","open_C","open_B","open_E","short_BE","trim_short","trim_open"]:
        cases.append(("startup",order,fault,None,27,27,0,1e-6))
for order in ["positive_loss","negative_loss","positive_recover","negative_recover"]:
    for amp in [0,.35]: cases.append(("rail",order,"normal",None,27,27,amp,1e-6))
for lag in [1e-7,1e-5,1e-4]:
    for lead in ["C","E"]: cases.append(("lag","together","normal",lead,27,27,.35,lag))
rows=[]; failures=[]
for group,order,fault,lead,tout,ts,amp,lag in cases:
    meta=[group,order,fault,lead or "none",tout,ts,amp,lag]
    try:
        rr=result(b03(order,fault,lead,tout,ts,amp,lag=lag))
        rows.append(meta+rr)
        print(group,order,fault,lead,tout,ts,amp,lag,"peak",round(rr[3],2),"latch",rr[2],"load",rr[1],"tail",round(rr[5],3),flush=True)
    except Exception as e:
        failures.append(meta+[repr(e)])
        print("ERROR",meta,e,flush=True)
with (D/"b03-results.csv").open("w",newline="") as f:
    w=csv.writer(f); w.writerow(["group","rail_order","fault_at_start","dynamic_open_lead","output_C","sensor_C","input_peak_V","detector_lag_s"]+HEADER); w.writerows(rows)
with (D/"b03-run-errors.csv").open("w",newline="") as f:
    w=csv.writer(f);w.writerow(["group","rail_order","fault_at_start","dynamic_open_lead","output_C","sensor_C","input_peak_V","detector_lag_s","error"]);w.writerows(failures)
for label,args in [("normal",( "together","normal",None,27,27,.35)),("positive-first",("positive_first","normal",None,27,27,0)),("collector-open",("together","normal","C",27,27,.35)),("rail-recover",("positive_recover","normal",None,27,27,.35))]:
    try:
        n=b03(*args)
        (D/f"b03-{label}.cir").write_text(n.replace("\n.end","\n.tran 0.5u 16m 0 0.5u\n.end"))
        result(n);t=v("time"); o,u,l,m=sense(); fields=[t,v("vp"),v("vn"),v("vpd"),v("vnd"),o,v("load"),m*1000,v("en"),v("lo"),v("latch")]
        times=np.unique(np.concatenate([np.linspace(0,.016,1601),np.linspace(.00898,.00910,601),np.linspace(.00249,.00255,301)]))
        data=np.column_stack([times]+[np.interp(times,t,x) for x in fields[1:]])
        np.savetxt(D/f"b03-{label}-trace.csv",data,delimiter=",",header="time_s,raw_plus_V,raw_minus_V,switched_plus_V,switched_minus_V,internal_out_V,load_V,simultaneous_mA,enable,load_enable,latch_V",comments="",fmt="%.7g")
    except Exception as e: print("TRACE ERROR",label,e,flush=True)
print("Completed",len(rows),"failed",len(failures),flush=True)
