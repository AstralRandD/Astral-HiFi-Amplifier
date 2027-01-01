from b03 import *
cases=[]
for fail in ["positive_cut_stuck_on","negative_cut_stuck_on","both_cuts_stuck_on","base_clamps_fail_open","input_mute_fail","load_switch_stuck_on","detector_fail_low","shared_latch_stuck_low","both_detectors_fail_low"]:
    n=b03("together","normal","C",27,27,.35)
    if "positive_cut" in fail or fail=="both_cuts_stuck_on": n=n.replace("tanh(V(VPR,VPD)/.0375)*V(EN)","tanh(V(VPR,VPD)/.0375)")
    if "negative_cut" in fail or fail=="both_cuts_stuck_on": n=n.replace("tanh(V(VNR,VND)/.0375)*V(EN)","tanh(V(VNR,VND)/.0375)")
    if fail=="base_clamps_fail_open": n=n.replace("DIS 0 CLAMP","0 0 CLAMP")
    if fail=="input_mute_fail": n=n.replace("V(SIG)*V(LO)","V(SIG)")
    if fail=="load_switch_stuck_on": n=n.replace("SLOAD OUT LOAD LO 0 LSW","SLOAD OUT LOAD LMAX 0 LSW")
    if fail=="detector_fail_low": n=n.replace("BRAW RAW 0 V=min(V(EOU,OUT),V(OUT,EOD))","BRAW RAW 0 V=0")
    if fail=="shared_latch_stuck_low": n=n.replace("CLATCH LATCH 0 1n","CLATCH LATCH 0 1n\nVFAIL LATCH 0 0")
    if fail=="both_detectors_fail_low": n=n.replace("BRAW RAW 0 V=min(V(EOU,OUT),V(OUT,EOD))","BRAW RAW 0 V=0").replace("BBAK BAK 0 V=0.5*(1+tanh((min(abs(I(VMP)),abs(I(VMN)))-.18)/.01))","BBAK BAK 0 V=0").replace("BOV OVR 0 V=0.5*(1+tanh((max(abs(I(VMP)),abs(I(VMN)))-1.3)/.03))","BOV OVR 0 V=0")
    cases.append((fail,n))
for amp in [.035,.35]:
    n=b03("together","normal",None,27,27,amp)
    n=n.replace("RLOAD LOAD 0 8","RLOAD LOAD 0 8\nSSHORT LOAD 0 SH 0 SHORTSW\nVSH SH 0 PWL(0 0 9m 0 9.001m 1 16m 1)\n.model SHORTSW SW(Ron=.1 Roff=1e10 Vt=.5 Vh=.05)")
    cases.append((f"load_short_{amp}",n))
rows=[]
for case,n in cases:
    try:
        rr=result(n);t=v("time");post=t>.014; _,u,l,m=sense()
        rows.append([case,*rr,float(np.max(abs(u[post]))*1000),float(np.max(abs(l[post]))*1000)])
        print(case,rr[2],rr[3],rr[5],rr[10],rr[11],rows[-1][-2:],flush=True)
    except Exception as e: print("ERROR",case,e,flush=True)
with (D/"b03-guard-fault-results.csv").open("w",newline="") as f:
    w=csv.writer(f);w.writerow(["case"]+HEADER+["last_2ms_upper_abs_mA","last_2ms_lower_abs_mA"]);w.writerows(rows)
