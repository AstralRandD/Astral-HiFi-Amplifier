"""Run from repo root with NumPy and libngspice.so.0. Reuses 02C circuit and ngspice binding."""
import runpy, json
from pathlib import Path
lab=runpy.run_path('simulation/rebuild-02c.py')
solve,v,np=map(lab.get,('solve','v','np'))
base=lab['net'].replace('270ohm emitter and 3k collector resistor','270ohm emitter and selected VAS load').replace('{trim}','70').replace('02C - Revision B','02D - VAS load').replace('RCVAS VP BU 3k','{load}\nVTEST CS BU 0')
loads=['RCVAS VP CS 3k','IVAS VP CS 9.58539m','RS VP ES 62\nQREG NB ES VP PMINI\nQCS CS NB ES PMINI\nRSET NB 0 24k']
def measure(m,a,step=.25,full=True):
 n=base.replace('{load}',loads[m]).replace('SINE(0 1 ',f'SINE(0 {a} ')
 solve(n+'.temp 27\n.end',f'tran {step}u 6m 3m {step}u')
 t=v('time')
 assert t[-1]>.005999
 def read(key):return np.interp(.004+np.arange(2048)*.002/2048,t,v(key))
 y=read('out')
 p=np.var(y)/8
 if not full:return p
 f=np.fft.rfft(y)/1024
 h=np.abs(f)
 err=1000*(y-f[0].real/2-np.real(f[2]*np.exp(1j*np.arange(2048)*np.pi/512)))
 i=read('vtest#branch')*1000
 head=read('vas')-read('evas')
 def wave(x):return x[:1025:8].round(6).tolist()
 d=dict(a=a,p=p,thd=100*np.linalg.norm(h[4:21:2])/h[2],lo=y.min(),hi=y.max(),imin=i.min(),imax=i.max(),vce=head.min(),y=wave(y),i=wave(i),e=wave(err))
 if m==2:
  drop=read('es')-read('bu')
  d.update(stress=drop.max(),loss=np.mean(drop*i),peak=max(drop*i))
 return d
def sweep(m,target,a):
 for _ in range(8):
  p=measure(m,a,.5,False)
  if abs(p/target-1)<.0001:break
  a*=(target/p)**(.75 if p>34 else .5)
 d=measure(m,round(a,8))
 assert abs(d['p']/target-1)<.001,(m,d['p'],target)
 return d
if __name__=='__main__':
 powers=[.01,.025,.05,.1,.25,.5,1,2,3,5,7.5,10,15,20,25,28,30,32,33,34,35,36,37,38,39,40,42]
 curves=[]
 for m in range(3):
  rows=[];gain=[23.74,24.93,24.93][m]
  for p in powers:
   d=sweep(m,p,np.sqrt(16*p)/gain)
   gain=np.sqrt(16*p)/d['a']
   rows.append(d)
   print(m,p,*[round(float(x),6) for k,x in d.items() if k not in ['y','i','e']],flush=True)
  curves.append(rows)
 Path('vas-results.js').write_text('const experiment='+json.dumps(dict(base=base,loads=loads,powers=powers,curves=curves),separators=(',',':'))+';\n')
