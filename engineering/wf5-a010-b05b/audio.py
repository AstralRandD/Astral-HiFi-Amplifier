from b05b import *
import csv
with (D/'audio-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEAD)
 for freq in [20,100,1000,10000,20000]:
  for mode in ['base','fold_driver']:
   kw=dict(mode=mode,short=False)
   name=f'{mode}_{freq}Hz'
   try:
    n=b05b(**kw).replace('SINE(0 0.35 1k)',f'SINE(0 0.35 {freq})')
    stop=max(.016,.008+4/freq)
    rr=metrics_b(n,stop=stop,freq=freq,step=min(2e-6,1/(freq*200)))
    w.writerow([name,str(kw|{'freq':freq}),'ok']+rr);print(name,'ok',flush=True)
   except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
   f.flush()
