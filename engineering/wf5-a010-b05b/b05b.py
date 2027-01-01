"""B05B: generic folded current and driver clamp investigation. No hardware authority."""
from b05 import *
D=Path(__file__).resolve().parent
def b05b(mode='fold_driver',event=.00925,short=True,amp=.35,tout=27,tsense=27,tclamp=27,rbias=1000,reohm=.22,trip_r=4700,cap=10e-9,edge=1e-6,res=.1,guard_fault=None,beta=60,tf=0.5e-9,order='together',fault='normal',lead=None):
 n=b05(order=order,fault=fault,lead=lead,tout=tout,tsense=tsense,amp=amp,event=event,guard_fault='load_short' if short else guard_fault)
 if short:
  n=n.replace('9m 0 9.001m 1',f'{event:.12g} 0 {event+edge:.12g} 1').replace('SW(Ron=.1 Roff=1e10 Vt=.5 Vh=.05)',f'SW(Ron={res} Roff=1e10 Vt=.5 Vh=.05)')
 # individual collector-current meters; no effect on electrical topology.
 n=n.replace("QOUTU VPD BOUTU","VCU VPD PCU 0\nQOUTU PCU BOUTU").replace("QOUTD VND BOUTD","VCD NCD VND 0\nQOUTD NCD BOUTD")
 n=n.replace('QDU VPD DBU','VDU VPD PDU 0\nQDU PDU DBU').replace('QDD VND DBD','VDD NDD VND 0\nQDD NDD DBD')
 n=n.replace('REU EOU OUT 0.22',f'REU EOU OUT {reohm}').replace('RED EOD OUT 0.22',f'RED EOD OUT {reohm}')
 # B05 private rail capacitance; test increased stored energy explicitly.
 n=n.replace('CPD VPD 0 10n',f'CPD VPD 0 {cap}').replace('CND VND 0 10n',f'CND VND 0 {cap}')
 # Broad generic model variations, not fits to commercial output transistor SPICE.
 n=re.sub(r'(?m)^(.model [NP]POWER .*?BF=)60',lambda m:m[1]+str(beta),n)
 n=re.sub(r'(?m)^(.model [NP]POWER .*?)\)$',lambda m:m[1]+f' TF={tf})',n)
 if mode!='base':
  # Direct emitter resistor measurement. Foldback via rail-to-base resistor.
  # clamps at output base or driver base; R=22 limits clamp base injection.
  comp=''
  if mode in ['direct','fold_output','fold_both']:
   comp+=f"""RUPF EOU UPFB 22
QUPF BOUTU UPFB OUT N3904 TEMP={tclamp}
RDNF EOD DNFB 22
QDNF BOUTD DNFB OUT P3906 TEMP={tclamp}
DUPF OUT UPFB DCL
DDNF DNFB OUT DCL
"""
   if mode!='direct':comp+=f'RUPBI VPD UPFB {rbias}\nRDNBI VND DNFB {rbias}\n'
  if mode in ['fold_driver','fold_both']:
   comp+=f"""RUPD EOU UPDB 22
QUPD DBU UPDB OUT N3904 TEMP={tclamp}
RDND EOD DNDB 22
QDND DBD DNDB OUT P3906 TEMP={tclamp}
DUPD OUT UPDB DCL
DDND DNDB OUT DCL
RUPBD VPD UPDB {rbias}
RDNBD VND DNDB {rbias}
"""
  n=endadd(n,comp+'.end')
  if mode!='direct':n=n.replace('RBKD BLOW BKDELAY 22k','RBKD BLOW BKDELAY 10k').replace('RBOV BHI OVDELAY 110k',f'RBOV BHI OVDELAY {trip_r}')
 return n

HEAD=['primary_trip_ms','backup_trip_ms','peak_ic_upper_A','peak_ic_lower_A','peak_vce_upper_V','peak_vce_lower_V','peak_p_upper_W','peak_p_lower_W','event_energy_upper_mJ','event_energy_lower_mJ','peak_rail_positive_A','peak_rail_negative_A','last_2ms_load_peak_V','final_PEN','final_BENB','load_power_W','THD_h2_h10_pct','peak_abs_clamp_current_proxy_mA','event_duration_above_1A_us','event_duration_above_2A_us','event_duration_above_6A_us','max_forward_pair_V_at_peak_I','max_forward_pair_A_at_peak_P','max_forward_pair_V_at_peak_P','peak_power_100us_window_W','peak_power_5ms_window_W','MJE_screen_ratio_25C','MJE_screen_ratio_85C','peak_reverse_ic_A','peak_reverse_vce_V','peak_driver_current_A','peak_driver_power_W']
def metrics_b(n,event=.00925,stop=.016,freq=1000,step=.2e-6,trace=None):
 solve(n,f'tran {step} {stop} 0 {step}');t=v('time');assert t[-1]>=stop*.999
 pu=v('vpd');pl=v('vnd');eu=v('eou');el=v('eod')
 icu=v('vcu#branch');icl=v('vcd#branch')
 vu=pu-eu;vl=el-pl
 p=np.maximum(0,vu*icu);q=np.maximum(0,vl*icl)
 ip=(v('vp')-v('vpr'))/.05;inn=(v('vnr')-v('vn'))/.05
 k=t>=event;post=t>=stop-.002
 def first(x):
  ix=np.flatnonzero(x>.8);return float(t[ix[0]]*1000) if len(ix) else None
 def pk(x):return float(np.max(np.abs(x[k])))
 def dur(i):return float(np.trapezoid((np.maximum(abs(icu[k]),abs(icl[k]))>i).astype(float),t[k])*1e6)
 # PAIR: collector current and Vce taken simultaneously at peak |Ic|, peak instantaneous dissipation.
 ii=np.r_[abs(icu[k]),abs(icl[k])];vv=np.r_[abs(vu[k]),abs(vl[k])];pp=np.r_[p[k],q[k]]
 im=int(np.argmax(ii));pm=int(np.argmax(pp))
 # Conservative moving window average from trapezoidal integral and interpolation.
 def window_max(a,dt):
  integ=np.r_[0,np.cumsum((a[1:]+a[:-1])/2*np.diff(t))]
  ix=(t>=event)&(t>=dt)
  return float(np.max((integ[ix]-np.interp(t[ix]-dt,t,integ))/dt))
 y=np.interp(stop-4/freq+np.arange(8192)*4/freq/8192,t,v('load'))
 h=np.abs(np.fft.rfft(y))*2/len(y)
 # Clamp currents are measured separately only if sense resistors exist.
 cl=[]
 for name,node in [('upfb','eou'),('dnfb','eod'),('updb','eou'),('dndb','eod')]:
  if re.search(r'(?m)^R\w+ '+node+' '+name+r' ',n,re.I):cl.append(pk((v(node)-v(name))/22)*1000)
 # Deliberately conservative candidate screen, NOT a guaranteed SOA boundary.
 # Rounded-down approximate Fig.3 points, cropped to 2..30 V, capped at
 # continuous current rating; use 5ms pulse only in first 5ms after short.
 xs=np.array([2,5,10,15,20,25,30])
 dc=np.array([8,8,4.5,2.7,1.6,1.1,.8])
 pulse=np.array([8,8,8,8,6.5,5,4])
 def bound(vv,arr):
  return np.exp(np.interp(np.log(np.maximum(2,vv)),np.log(xs),np.log(arr),right=np.log(.8)))
 active=((t>=event)&(t<=event+.005)) if 'SSHORT ' in n else np.zeros(len(t),dtype=bool)
 def ratio(i,vv):
  lim=np.where(active,bound(vv,pulse),bound(vv,dc))
  return float(np.max(np.where((i>=0)&(vv>=0),i/lim,0)))
 sr=max(ratio(icu,vu),ratio(icl,vl))
 idu=v('vdu#branch');idd=v('vdd#branch')
 rev_i=max(0,-min(icu),-min(icl));rev_v=max(0,-min(vu),-min(vl))
 if trace:
  cols=[t,icu,icl,vu,vl,p,q,ip,inn,v('load'),v('pen'),v('benb')]
  take=np.unique(np.r_[np.arange(0,len(t),max(1,len(t)//300)),np.flatnonzero((t>=event-20e-6)&(t<=event+250e-6))])
  np.savetxt(D/trace,np.column_stack([x[take] for x in cols]),delimiter=',',fmt='%.8g',header='time,ic_upper,ic_lower,vce_upper,vce_lower,p_upper,p_lower,rail_upper,rail_lower,load,pen,benb',comments='')
 return [first(v('lplat')),first(v('lblat')),pk(icu),pk(icl),pk(vu),pk(vl),pk(p),pk(q),float(np.trapezoid(p[k],t[k])*1e3),float(np.trapezoid(q[k],t[k])*1e3),pk(ip),pk(inn),float(np.max(abs(v('load')[post]))),float(v('pen')[-1]),float(v('benb')[-1]),float(np.var(y)/8),float(100*np.linalg.norm(h[8:41:4])/h[4]) if h[4]>1e-6 else None,max(cl,default=0),dur(1),dur(2),dur(6),float(vv[im]),float(ii[pm]),float(vv[pm]),max(window_max(p,.0001),window_max(q,.0001)),max(window_max(p,.005),window_max(q,.005)),sr,sr/(65/125),float(rev_i),float(rev_v),max(pk(idu),pk(idd)),max(pk(np.maximum(0,(pu-v("boutu"))*idu)),pk(np.maximum(0,(v("boutd")-pl)*idd)))]
if __name__=='__main__':
 for mode in ['base','direct','fold_output','fold_driver','fold_both']:
  for short in [True,False]:
   try:
    n=b05b(mode,short=short);print(mode,short,dict(zip(HEAD,metrics_b(n))),flush=True)
   except Exception as e:print(mode,short,'ERROR',e,flush=True)


