"""B05 optional fast emitter-current clamp investigation; not part of B05 main sweep."""
from b05 import *
import csv
def fast_clamp(n,temp=27):
 # Clamp output BJT base drive locally when emitter resistor voltage approaches Vbe.
 # Generic transistor model; physical Vbe, SOA, reverse behavior and distortion TBD.
 return endadd(n,f"""* Local output emitter current limiter candidate
RUPF EOU UPFB 22
QUPF BOUTU UPFB OUT N3904 TEMP={temp}
RDNF EOD DNFB 22
QDNF BOUTD DNFB OUT P3906 TEMP={temp}
DUPF OUT UPFB DCL
DDNF DNFB OUT DCL
.end""")
with (D/'fast-clamp-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEADER5)
 for event in [None,.009,.00925,.00975]:
  for temp in [0,27,85]:
   name=f"fast_{'normal' if event is None else str(event*1000)+'ms'}_{temp}C"
   kw=dict(guard_fault='load_short',event=event) if event is not None else {}
   try:
    n=fast_clamp(b05(**kw),temp)
    if event is not None:n=n.replace('9m 0 9.001m 1',f'{event} 0 {event+.000001} 1')
    if event==.00925 and temp==27:(D/'fast-clamp-example.cir').write_text(n)
    r=metrics5(n,event or .009)
    w.writerow([name,str(kw|{'clamp_temp':temp}),'ok']+r);print(name,'ok',flush=True)
   except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
   f.flush()
