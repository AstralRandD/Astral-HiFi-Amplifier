from b05b import *
import csv,sys
group=sys.argv[1]
cases=[]
def add(name,**kw):cases.append((name,kw))
if group=='phase':
 for mode in ['base','direct','fold_output','fold_driver','fold_both']:
  add('compare_'+mode,mode=mode,event=.00925)
  add('normal_'+mode,mode=mode,short=False)
 for c in [0,27,85]:
  for phase in [0,45,90,135,180,225,270,315]:
   add(f'phase_{phase}_{c}C',event=.009+phase/360*.001,tclamp=c)
elif group=='corners':
 for name,kw in [
 ('nominal_edge_100ns',dict(edge=.1e-6)),('negative_edge_100ns',dict(edge=.1e-6,event=.00975)),('hard_short_10mohm',dict(res=.01)),('negative_hard_short_10mohm',dict(res=.01,event=.00975)),
 ('positive_cap_1u',dict(cap=1e-6)),('negative_cap_1u',dict(cap=1e-6,event=.00975)),
 ('cold_high_gain_low_Rsense',dict(tclamp=0,beta=100,rbias=1100,reohm=.209,tf=5e-9)),('hot_low_gain_high_Rsense',dict(tclamp=85,beta=15,rbias=900,reohm=.231,tf=5e-9)),
 ('negative_cold_high_gain_low_Rsense',dict(event=.00975,tclamp=0,beta=100,rbias=1100,reohm=.209,tf=5e-9)),('negative_hot_low_gain_high_Rsense',dict(event=.00975,tclamp=85,beta=15,rbias=900,reohm=.231,tf=5e-9)),
 ('normal_cold',dict(short=False,tclamp=0)),('normal_hot',dict(short=False,tclamp=85)),('normal_cold_corner',dict(short=False,tclamp=0,beta=100,rbias=1100,reohm=.209,tf=5e-9)),('normal_hot_corner',dict(short=False,tclamp=85,beta=15,rbias=900,reohm=.231,tf=5e-9)),
 ('normal_hot_output_cold_sensor',dict(short=False,tout=85,tsense=27)),('normal_matched_hot',dict(short=False,tout=85,tsense=85,tclamp=85)),
 ('sensor_C_open',dict(short=False,lead='C')),('sensor_B_open',dict(short=False,lead='B')),('sensor_E_open',dict(short=False,lead='E')),
 ('primary_latch_stuck_low',dict(short=False,lead='C',guard_fault='primary_latch_stuck_low')),('backup_latch_stuck_low',dict(short=False,lead='C',guard_fault='backup_latch_stuck_low')),
 ('positive_first',dict(short=False,order='positive_first',amp=0)),('negative_first',dict(short=False,order='negative_first',amp=0))]:
  add(name,**kw)
else: raise ValueError(group)
with (D/(group+'-results.csv')).open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['case','parameters','status']+HEAD)
 for name,kw in cases:
  try:
   n=b05b(**kw)
   keep=name in ['compare_base','compare_direct','compare_fold_driver','compare_fold_both','phase_270_27C','nominal_edge_100ns','negative_edge_100ns','positive_cap_1u','negative_cap_1u']
   if keep:(D/(name+'.cir')).write_text(n)
   rr=metrics_b(n,kw.get('event',.00925),step=.5e-6,trace=name+'-trace.csv' if keep else None)
   w.writerow([name,str(kw),'ok']+rr);print(name,'ok',flush=True)
  except Exception as e:w.writerow([name,str(kw),str(e)]);print(name,'ERROR',e,flush=True)
  f.flush()
