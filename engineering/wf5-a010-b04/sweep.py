from b04 import *
import csv
cases=[]
def add(name,**kw): cases.append((name,kw))
for to,ts in [(27,27),(85,85),(85,27)]:
 for amp in [0,.35]:
  for lead in [None,'C','B','E']:
   add(f"run_{to}_{ts}_{amp}_{lead}",tout=to,tsense=ts,amp=amp,lead=lead)
for order in ['together','positive_first','negative_first']:
 for fault in ['normal','open_C','short_BE','trim_open','trim_short']:
  add(f"start_{order}_{fault}",order=order,fault=fault,amp=0)
for guard in ['primary_latch_stuck_low','backup_latch_stuck_low','both_latches_stuck_low','primary_detector_stuck_low','backup_detector_stuck_low','common_enable_stuck_high']:
 add('guard_'+guard,lead='C',guard_fault=guard)
for order in ['positive_loss','negative_loss','positive_recover','negative_recover']:
 add(order,order=order)
for e in [-.005,-.001,-.0001,.0001,.001,.005]:
 for lead in [None,'C']:
  add(f"ratio_{e}_{lead}",ratio_error=e,lead=lead)
add('short_load',guard_fault='load_short')
with open(D/'results.csv','w',newline='') as f:
 w=csv.writer(f); w.writerow(['case','parameters','status']+BHEADER)
 for name,kw in cases:
  try: r=metrics(b04(**kw)); w.writerow([name,str(kw),'ok']+r); print(name,'ok',flush=True)
  except Exception as e: w.writerow([name,str(kw),str(e)]); print(name,'ERROR',e,flush=True)
  f.flush()
