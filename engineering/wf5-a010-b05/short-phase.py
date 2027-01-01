from b05 import *
import csv
cases=[]
for event in [.009,.00925,.00975]:
 for temp in [0,27,85]:
  cases.append((event,temp,.33))
for r in [.297,.363]:cases.append((.00975,85,r))
with (D/'short-phase-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEADER5)
 for event,temp,r in cases:
  name=f'short_{event*1000:.2f}ms_{temp}C_{r}ohm'
  kw=dict(guard_fault='load_short',limit_r=r,event=event)
  try:
   n=b05(**kw)
   n=n.replace('9m 0 9.001m 1',f'{event} 0 {event+.000001} 1')
   n=n.replace('QLIMP PAG PLIMB VPR P3906','QLIMP PAG PLIMB VPR P3906 TEMP='+str(temp)).replace('QLIMN NAG NLIMB VNR N3904','QLIMN NAG NLIMB VNR N3904 TEMP='+str(temp))
   result=metrics5(n,event);w.writerow([name,str(kw|{'limiter_temp':temp}),'ok']+result);print(name,'ok',flush=True)
  except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
  f.flush()
