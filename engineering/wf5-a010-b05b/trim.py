from b05b import *
import csv
with (D/'trim-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEAD)
 for kind,kw in [('high_gain',dict(tclamp=0,beta=100,rbias=1100,reohm=.209,tf=5e-9)),('hot_mismatch',dict(tout=85,tsense=27)),('nominal',{})]:
  for trim in [40,80,120,250]:
   try:
    n=b05b(short=False,amp=0,**kw).replace('RTRIM W VAS 40',f'RTRIM W VAS {trim}')
    r=metrics_b(n,step=.5e-6)
    w.writerow([f'{kind}_{trim}ohm',str(kw|{'trim':trim,'amp':0}),'ok']+r);print(kind,trim,'ok',flush=True)
   except Exception as e:w.writerow([f'{kind}_{trim}ohm',str(kw),str(e)]);print(kind,trim,'ERROR',e,flush=True)
   f.flush()
