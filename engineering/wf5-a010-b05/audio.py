from b05 import *
import csv
# Comparative normal-audio runs only; harmonic estimation over four complete cycles.
with (D/'audio-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['model','frequency_Hz','input_peak_V','status','load_power_W','load_fundamental_rms_V','THD_h2_h10_pct','primary_trip','backup_trip','peak_rail_A'])
 for freq in [20,100,1000,10000,20000]:
  for label,fn in [('B04',b04),('B05',b05)]:
   try:
    stop=max(.016,.008+4/freq)
    n=fn(amp=.35,stop=stop)
    n=n.replace('SINE(0 0.35 1k)',f'SINE(0 0.35 {freq})')
    step=min(2e-6,1/(freq*200))
    solve(n,f'tran {step} {stop} 0 {step}')
    t=v('time')
    assert t[-1]>=stop*.999
    y=np.interp(stop-4/freq+np.arange(8192)*(4/freq)/8192,t,v('load'))
    h=np.abs(np.fft.rfft(y))*2/len(y)
    thd=100*np.linalg.norm(h[8:41:4])/h[4] if h[4]>1e-6 else None
    w.writerow([label,freq,.35,'ok',np.var(y)/8,h[4]/np.sqrt(2),thd,max(v('lplat'))>.8,max(v('lblat'))>.8,max(np.max(abs(v('vp')-v('vpr'))),np.max(abs(v('vnr')-v('vn'))))/.05])
    print(label,freq,thd,flush=True)
   except Exception as e:w.writerow([label,freq,.35,str(e)]);print(label,freq,'ERROR',e,flush=True)
   f.flush()
