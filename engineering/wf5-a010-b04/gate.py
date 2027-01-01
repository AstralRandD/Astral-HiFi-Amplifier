"""Isolated gate-driver fixture; generic MOSFETs, not switch or SOA qualification."""
from b04 import *
import csv
def fixture(fail):
 a="PWL(0 0 1m 0 1.001m 5 4m 5 4.001m 0 7m 0)" if fail!="primary_stuck_on" else "PWL(0 0 1m 0 1.001m 5 7m 5)"
 b="PWL(0 0 1m 0 1.001m 5 5m 5 5.001m 0 7m 0)" if fail!="backup_stuck_on" else "PWL(0 0 1m 0 1.001m 5 7m 5)"
 return f"""B04 separate veto gate fixture
VP VP 0 12
VN VN 0 -12
VA A 0 {a}
VB B 0 {b}
BNA NA 0 V=-V(A)
BNB NB 0 V=-V(B)
RPA A PAB 4.7k
RPB B PBB 4.7k
QPA PGD PAB PMID N3904
QPB PMID PBB 0 N3904
RPG PG PGD 100
RPGS PG PS 1k
DPG PG PS DZ12
MP1 VP PG PS PS PM
MP2 VPD PG PS PS PM
CP1 PG PS 8n
CP2 PG PS 8n
RNA NA NAB 4.7k
RNB NB NBB 4.7k
QNA NGD NAB NMID P3906
QNB NMID NBB 0 P3906
RNG NG NGD 100
RNGS NG NS 1k
DNG NS NG DZ12
MN1 VN NG NS NS NM
MN2 VND NG NS NS NM
CN1 NG NS 3n
CN2 NG NS 3n
RLOADP VPD 0 10
RLOADN VND 0 10
CP VPD 0 10n
CN VND 0 10n
.model DZ12 D(IS=1e-12 N=1 BV=12 IBV=1m)
.model PM PMOS(VTO=-3 KP=7 RD=.012 RS=.012 LAMBDA=.001 CBD=300p CBS=300p)
.model NM NMOS(VTO=2 KP=7 RD=.016 RS=.016 LAMBDA=.001 CBD=300p CBS=300p)
{MODELS}
.end
"""
with open(D/'gate-results.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['fault','positive_on_V','negative_on_V','positive_off_us','negative_off_us','peak_abs_P_Vgs','peak_abs_N_Vgs','final_positive_V','final_negative_V'])
 for fail in ['none','primary_stuck_on','backup_stuck_on']:
  n=fixture(fail); (D/f'gate-{fail}.cir').write_text(n);solve(n,'tran .2u .007 0 .2u')
  t=v('time');p=v('vpd');m=v('vnd');ev=.005 if fail=='primary_stuck_on' else .004
  def off(x):
   ids=np.flatnonzero((t>=ev)&(abs(x)<.1));return (t[ids[0]]-ev)*1e6 if len(ids) else None
  w.writerow([fail,np.interp(.003,t,p),np.interp(.003,t,m),off(p),off(m),max(abs(v('pg')-v('ps'))),max(abs(v('ng')-v('ns'))),p[-1],m[-1]])
  print(fail,off(p),off(m),flush=True)
