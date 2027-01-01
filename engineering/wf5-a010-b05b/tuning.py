from b05b import *
import csv
cases=[]
for rb in [680,820,1000,1200]:
 for event in [.00925,.00975]:
  cases.append((f'fold_{rb}_{event*1000:.2f}',dict(rbias=rb,event=event,edge=.1e-6)))
 for temp in [0,85]:
  cases.append((f'normal_{rb}_{temp}C',dict(rbias=rb,short=False,tclamp=temp)))
for mode in ['fold_driver','fold_both']:
 for event in [.00925,.00975]:
  cases.append((f'combined_{mode}_{event*1000:.2f}',dict(mode=mode,event=event,rbias=1000,edge=.1e-6,res=.01,cap=1e-6,tclamp=0,beta=100,reohm=.209,tf=5e-9)))
# finer max step for nominal peaks; ngspice is adaptive but confirm numerical sensitivity.
for event in [.00925,.00975]:
 cases.append((f'fine_{event*1000:.2f}',dict(event=event,edge=.1e-6)))
with (D/'tuning-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEAD)
 for name,kw in cases:
  try:
   n=b05b(**kw)
   r=metrics_b(n,kw.get('event',.00925),step=.1e-6 if name.startswith('fine') else .5e-6)
   w.writerow([name,str(kw),'ok']+r);print(name,'ok',flush=True)
  except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
  f.flush()
