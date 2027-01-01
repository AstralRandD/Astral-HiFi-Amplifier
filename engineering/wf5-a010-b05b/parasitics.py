from b05b import *
import csv
def parasitics(n,lc,rs=.1,ls=.2e-6,esr=.1):
 n=n.replace('VPLUS VP 0','VPLUS VPS 0').replace('VMINUS VN 0','VMINUS VNS 0')
 n=n.replace('CPLUS VP 0 470u',f'RPS VPS VPI {rs}\nLPS VPI VP {ls}\nRPES VP VPC {esr}\nCPLUS VPC 0 470u')
 n=n.replace('CMINUS 0 VN 470u',f'RNS VNS VNI {rs}\nLNS VNI VN {ls}\nRNES VN VNC {esr}\nCMINUS 0 VNC 470u')
 n=n.replace('SSHORT LOAD 0 SH 0 SHORTSW',f'LSHORT LOAD LSH {lc}\nRSHORTDAMP LSH SHN .05\nSSHORT SHN 0 SH 0 SHORTSW') if 'SSHORT LOAD' in n else n
 return n
with (D/'parasitic-results.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEAD)
 for lc in [.1e-6,1e-6]:
  for event in [.00925,.00975]:
   kw=dict(event=event,edge=.1e-6)
   name=f'lead_{lc}_{event*1000:.2f}ms'
   try:
    n=parasitics(b05b(**kw),lc)
    r=metrics_b(n,event,step=.2e-6)
    w.writerow([name,str(kw|{'lead_H':lc}),'ok']+r);print(name,'ok',flush=True)
   except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
   f.flush()
 for freq in [1000,20000]:
  try:
   n=parasitics(b05b(short=False),.1e-6).replace('SINE(0 0.35 1k)',f'SINE(0 0.35 {freq})')
   r=metrics_b(n,freq=freq,step=.2e-6);w.writerow([f'normal_{freq}Hz','R=.1 L=.2u ESR=.1','ok']+r);print(freq,'ok',flush=True)
  except Exception as e:w.writerow([f'normal_{freq}Hz','',str(e)]);print(freq,'ERROR',e,flush=True)
  f.flush()
