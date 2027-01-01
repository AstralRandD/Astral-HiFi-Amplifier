from b05b import *
import csv
with (D/'adjusted-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEAD)
 for event in [None,.00925,.00975]:
  for mode in ['fold_driver','fold_both']:
   kw=dict(mode=mode,cap=1e-6,tclamp=0,beta=100,reohm=.209,tf=5e-9,rbias=1100,edge=.1e-6,res=.01)
   if event is None:kw['short']=False
   else:kw['event']=event
   name=f'adjusted_{mode}_{event or "normal"}'
   try:
    n=b05b(**kw).replace('RTRIM W VAS 40','RTRIM W VAS 250')
    rr=metrics_b(n,event or .00925,step=.2e-6)
    w.writerow([name,str(kw|{'trim':250}),'ok']+rr);print(name,'ok',flush=True)
   except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
   f.flush()
