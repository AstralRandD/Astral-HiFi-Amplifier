"""Run from repository root with Python, NumPy and libngspice.so.0. Refresh only the model and data in bias-study.js."""
from pathlib import Path
import ctypes as c, numpy as np, re
lib=c.CDLL('libngspice.so.0')
@c.CFUNCTYPE(c.c_int,c.c_char_p,c.c_int,c.c_void_p)
def log(s,*a):
 if b'error' in s.lower() or b'warning' in s.lower() or b'abort' in s.lower(): print(s)
 return 0
lib.ngSpice_Init(log,None,None,None,None,None,None)
class Vec(c.Structure):
 _fields_=[('name',c.c_char_p),('type',c.c_int),('flags',c.c_short),('data',c.POINTER(c.c_double)),('imag',c.c_void_p),('n',c.c_int)]
lib.ngGet_Vec_Info.restype=c.POINTER(Vec)
def v(n):
 a=lib.ngGet_Vec_Info(n.encode()).contents
 return np.ctypeslib.as_array(a.data,(a.n,)).copy()
def cmd(s):
 assert lib.ngSpice_Command(s.encode())==0, s
def solve(net,action='op'):
 cmd('destroy all')
 lines=net.splitlines()
 lib.ngSpice_Circ((c.c_char_p*(len(lines)+1))(*[l.encode() for l in lines],None))
 cmd(action)
base=open('wf-v01.cir').read().split('.tran')[0]
net=base[:base.index('RCVAS')]+'''RCVAS VP BU 3k
CCOMP VAS C1 150p
QBIAS BU BX VAS NMINI
RCB BU BX 2700
RFIX BX W 1k
RTRIM W VAS {trim}
* VAS is now the lower driver base (formerly BD)
'''+base[base.index('QDU VP'):].replace('VN BD','VN VAS')
net='W&F 35 Experiment 02C - Revision B study only, unverified\n* Generic devices, no protection or thermal feedback\n'+net[net.index('VPLUS VP'):]
def case(r,t=27,s=27,amp=.04):
 n=net.replace('{trim}',str(r)).replace('SINE(0 1 ',f'SINE(0 {amp} ')
 for part in ['QOUTU','QOUTD','QDU','QDD','QBIAS']:
  n=re.sub('^'+part+'.*',lambda m:m[0]+' TEMP='+str(s if part=='QBIAS' else t),n,flags=re.M)
 return n+'.end'

import json
def measure(n):
 solve(n)
 out,bu,lo,eu,ed,bx=[v(k)[0] for k in ['out','bu','vas','eou','eod','bx']]
 return [round(float(x),5) for x in [(eu-ed)/.44*1000,bu-lo,out*1000,(30-bu)/3,bu,lo,bx-lo,(eu-out)/.22*1000,(out-ed)/.22*1000]]
def wave(n,step=1):
 solve(n,f'tran {step}u 6m 3m {step}u')
 t=v('time')
 assert t[-1]>.005999
 y=np.interp(.004+np.arange(2048)*.002/2048,t,v('out'))
 f=np.fft.rfft(y)/1024
 h=np.abs(f)
 u=np.arange(256)*np.pi/128
 error=1000*(y[::4][:256]-f[0].real/2-np.real(f[2]*np.exp(1j*u)))
 return [round(float(x),7) for x in [100*np.linalg.norm(h[4:21:2])/h[2],np.var(y)/8,min(y),max(y),h[2]]]+[np.round(error,4).tolist()]
if __name__=='__main__':
 data=[]
 for r in range(0,251,10):
  r=max(r,.001)
  data.append(dict(dc=measure(case(r)),hot=[[measure(case(r,t,27+(t-27)*k))[0] for t in range(27,88,5)] for k in (0,.5,1)],small=wave(case(r),.25),large=wave(case(r,amp=1),.25)))
 print(data[7]['dc'],data[7]['hot'],data[7]['small'][:5],data[7]['large'][:5])
 print('ref',wave(base+'.end',.25)[:5])
 print('repeat',wave(case(70),.125)[:5],wave(case(70,amp=1),.125)[:5])

 path=Path('bias-study.js')
 logic=path.read_text().split('const $=id=>',1)[1]
 path.write_text("'use strict';\nconst template="+json.dumps(net)+";\nconst results="+json.dumps(data,separators=(',',':'))+';\nconst $=id=>'+logic)
