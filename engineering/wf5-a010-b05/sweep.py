from b05 import *
import csv
cases=[]
def add(name,**kw):cases.append((name,kw))
for to,ts in [(27,27),(85,85),(85,27)]:
 for a in [0,.35]:
  for lead in [None,'C','B','E']:
   add(f"run_{to}_{ts}_{a}_{lead}",tout=to,tsense=ts,amp=a,lead=lead)
for order in ['together','positive_first','negative_first']:
 for fault in ['normal','open_C','short_BE','trim_open','trim_short']:
  add('start_'+order+'_'+fault,order=order,fault=fault,amp=0)
for gf in ['primary_latch_stuck_low','backup_latch_stuck_low','both_latches_stuck_low','primary_detector_stuck_low','backup_detector_stuck_low','common_enable_stuck_high','primary_permit_stuck_on','backup_permit_stuck_on','primary_bank_short','backup_bank_short']:
 add('guard_'+gf,lead='C',guard_fault=gf)
for order in ['positive_loss','negative_loss','positive_recover','negative_recover']:
 add(order,order=order)
for er in [-.005,.005]:
 for lead in [None,'C']:
  add(f'ratio_{er}_{lead}',ratio_error=er,lead=lead)
for gr in ['load_short','load_short_limiter_disabled']:
 add(gr,guard_fault=gr)
for lr in [.297,.363]:
 add('short_limit_R_'+str(lr),guard_fault='load_short',limit_r=lr)
# Save actual generated netlists for key cases. CSV traces decimated later.
traces={'run_27_27_0.35_None','run_27_27_0.35_C','guard_common_enable_stuck_high','guard_primary_latch_stuck_low','load_short','load_short_limiter_disabled'}
with (D/'results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEADER5)
 for name,kw in cases:
  try:
   n=b05(**kw)
   if name in traces:(D/(name+'.cir')).write_text(n)
   r=metrics5(n,trace=name+'-trace.csv' if name in traces else None)
   w.writerow([name,str(kw),'ok']+r);print(name,'ok',flush=True)
  except Exception as ex:w.writerow([name,str(kw),str(ex)]);print(name,'ERROR',ex,flush=True)
  f.flush()
