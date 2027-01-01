"""B05 integrated generic semiconductor circuit; not qualified hardware."""
from b04 import *
D=Path(__file__).resolve().parent
# Each channel has its own source-to-source MOS pair on EACH rail.
# Gate return defaults to off; separate drivers and no shared rail-enable node.
def bank(tag,pos,raw,out,permit):
 typ='PM05' if pos else 'NM05'
 tr='N3904' if pos else 'P3906'
 s=1 if pos else -1
 d=f'D{tag}Z {tag}G {tag}S DZ12' if pos else f'D{tag}Z {tag}S {tag}G DZ12'
 cap='8n' if pos else '3n'
 return f"""M{tag}A {raw} {tag}G {tag}S {tag}S {typ}
M{tag}B {out} {tag}G {tag}S {tag}S {typ}
C{tag}A {tag}G {tag}S {cap}
C{tag}B {tag}G {tag}S {cap}
R{tag}RET {tag}G {tag}S 1k
{d}
B{tag}CMD {tag}CMD 0 V={s}*5*V({permit})
R{tag}B {tag}CMD {tag}B 4.7k
Q{tag}D {tag}D {tag}B 0 {tr}
R{tag}D {tag}G {tag}D 180
"""
def endadd(n,s): return n[:n.rfind('.end')]+s+n[n.rfind('.end')+4:]
def b05(order="together",fault="normal",lead=None,tout=27,tsense=27,amp=.35,event=.009,stop=.016,ratio_error=0,guard_fault=None,limit_r=.33):
 # B04 latch/detector faults retained; common enable affects only ancillary circuits now.
 b04fault=guard_fault if guard_fault in ['primary_latch_stuck_low','backup_latch_stuck_low','both_latches_stuck_low','primary_detector_stuck_low','backup_detector_stuck_low','common_enable_stuck_high','load_short'] else None
 n=b04(order,fault,lead,tout,tsense,amp,event,stop,ratio_error,b04fault)
 # Split power-good and arming envelopes; separate rail-loss latch set and inhibition.
 n=n.replace("BGINH ARM_INHIBIT 0 V=5*0.5*(1+tanh((.75-V(ARM))/.02))","""* Independent supervisor envelopes; not vendor circuits.
BGOODB GOODB 0 V=0.5*(1+tanh((min(V(VP),-V(VN))-10.8)/.1))
RARMB GOODB ARMB 1k
CARMB ARMB 0 1u
BVALIDB VALIDB 0 V=max(0,min(1,(V(GOODB)-.5)*20))
BGINH ARM_INHIBIT 0 V=5*0.5*(1+tanh((.75-V(ARM))/.02))
BGINHB ARM_INHIBITB 0 V=5*0.5*(1+tanh((.75-V(ARMB))/.02))
BRTRB RAILTRIPB 0 V=5*(1-V(VALIDB))*0.5*(1+tanh((V(ARMB)-.8)/.02))""")
 n=n.replace("RLB GND","RLB GND").replace("RLBG ARM_INHIBIT","RLBG ARM_INHIBITB").replace("DLBR RAILTRIP","DLBR RAILTRIPB")
 n=n.replace("BPRI PEN 0 V=","BPRI PEN 0 V=V(VALID)*0.5*(1+tanh((V(ARM)-.8)/.02))*").replace("BBKP BENB 0 V=","BBKP BENB 0 V=V(VALIDB)*0.5*(1+tanh((V(ARMB)-.8)/.02))*")
 if guard_fault=='primary_permit_stuck_on':
  n=re.sub(r'^BPRI PEN 0 V=.*$', 'VPFAIL PEN 0 1', n,flags=re.M)
 if guard_fault=='backup_permit_stuck_on':
  n=re.sub(r'^BBKP BENB 0 V=.*$', 'VBFAIL BENB 0 1', n,flags=re.M)
 # Local current limiter directly acts on primary-bank gate. This is not a hard
 # current cap: BJT Vbe, gain, saturation/temperature/gate slew define behavior.
 sw=f"""* Series current-limiting shunts and discrete gate feedback.
RLIMP VPR PLIM {limit_r}
RLIMN NLIM VNR {limit_r}
RLPB PLIM PLIMB 22
QLIMP PAG PLIMB VPR P3906
RLNB NLIM NLIMB 22
QLIMN NAG NLIMB VNR N3904
DLIMPR PLIMB VPR DCL
DLIMNR VNR NLIMB DCL
"""
 sw+=bank("PA",True,"PLIM","PMID","PEN")+bank("PB",True,"PMID","VPD","BENB")
 sw+=bank("NA",False,"NLIM","NMID","PEN")+bank("NB",False,"NMID","VND","BENB")
 sw+="""RMP PMID 0 100k
RMN NMID 0 100k
.model DZ12 D(IS=1e-12 N=1 BV=12 IBV=1m)
.model PM05 PMOS(VTO=-3 KP=7 RD=.012 RS=.012 LAMBDA=.001 CBD=300p CBS=300p)
.model NM05 NMOS(VTO=2 KP=7 RD=.016 RS=.016 LAMBDA=.001 CBD=300p CBS=300p)
"""
 n=re.sub(r'^BPLUS VPR VPD.*$',sw,n,flags=re.M)
 n=re.sub(r'^BMINUS VNR VND.*$','* negative switch is above',n,flags=re.M)
 # Cross-trip by separate diode paths so one detected fault opens both banks.
 # A failed low latch does not clamp the other latch through these diodes.
 n=endadd(n,"""DPLX LPLAT LPX DCL
RPLX LPX LBBN 10k
DBLX LBLAT LBX DCL
RBLX LBX LPBN 10k
.end""")
 # Ancillary drive switches and clamps also have redundant vetoes.
 n=n.replace("SDU BU DBU EN 0 DRIVE","SDUP BU DUMID PEN 0 DRIVE\nSDUB DUMID DBU BENB 0 DRIVE")
 n=n.replace("SDD VAS DBD EN 0 DRIVE","SDDP VAS DDMID PEN 0 DRIVE\nSDDB DDMID DBD BENB 0 DRIVE")
 n=n.replace("BDIS DIS 0 V=1-V(EN)","BDISP DISP 0 V=1-V(PEN)\nBDISB DISB 0 V=1-V(BENB)")
 for key,ends in [('SCU','DBU BOUTU'),('SCD','DBD BOUTD'),('SOU','BOUTU EOU'),('SOD','BOUTD EOD')]:
  n=n.replace(f"{key} {ends} DIS 0 CLAMP",f"{key}P {ends} DISP 0 CLAMP\n{key}B {ends} DISB 0 CLAMP")
 # Shared load qualification retained, but two series independent vetoes precede it.
 n=n.replace("SLOAD OUT LOAD LO 0 LSW","SLOADP OUT LPMID PEN 0 LSW\nSLOADB LPMID LBMID BENB 0 LSW\nSLOAD LBMID LOAD LO 0 LSW")
 n=n.replace("BINPUT IN 0 V=V(SIG)*V(LO)","BINPUT IN 0 V=V(SIG)*V(LO)*V(PEN)*V(BENB)")
 # Independent cut-bank faults: force both MOS devices in one bank short.
 if guard_fault=='primary_bank_short':
  n=endadd(n,'RSHORTPA PLIM PMID .001\nRSHORTNA NLIM NMID .001\n.end')
 if guard_fault=='backup_bank_short':
  n=endadd(n,'RSHORTPB PMID VPD .001\nRSHORTNB NMID VND .001\n.end')
 if guard_fault=='limiter_disabled':
  n=re.sub(r'^QLIM[PN].*$', '* limiter transistor opened',n,flags=re.M)
 if guard_fault in ['load_short','load_short_limiter_disabled']:
  if guard_fault=='load_short_limiter_disabled':
   n=re.sub(r'^QLIM[PN].*$', '* limiter transistor opened',n,flags=re.M)
   n=n.replace('RLOAD LOAD 0 8','RLOAD LOAD 0 8\nSSHORT LOAD 0 SH 0 SHORTSW\nVSH SH 0 PWL(0 0 9m 0 9.001m 1 16m 1)\n.model SHORTSW SW(Ron=.1 Roff=1e10 Vt=.5 Vh=.05)')
 return n
def metrics5(n,event=.009,stop=.016,trace=None):
 r=metrics(n,event,stop);t=v("time"); p=v("vpr");q=v("vnr");vp=v("vp");vn=v("vn")
 ip=(vp-p)/.05; inn=(q-vn)/.05
 def peak(x):return float(np.max(np.abs(x)))
 post=t>=stop-.002; ev=t>=event
 # Gate voltage and private rails, individual currents. SOA proxies only.
 g=[v(x+"g")-v(x+"s") for x in ['pa','pb','na','nb']]
 if trace:
  names=['time','vp','vn','vpd','vnd','pen','benb','lplat','lblat','en','lo','out','load','eou','eod','vpr','vnr','pag','pas','pbg','pbs','nag','nas','nbg','nbs']
  np.savetxt(D/trace,np.column_stack([v(x) for x in names]),delimiter=',',header=','.join(names),comments='')
 return r+[peak(ip),peak(inn),peak(ip[ev]),peak(inn[ev]),peak(ip[post]),peak(inn[post]),peak(v('vpd')[post]),peak(v('vnd')[post])]+[peak(x) for x in g]
HEADER5=BHEADER+['peak_positive_rail_A','peak_negative_rail_A','event_peak_positive_rail_A','event_peak_negative_rail_A','last_2ms_positive_rail_A','last_2ms_negative_rail_A','last_2ms_positive_private_rail_V','last_2ms_negative_private_rail_V','peak_abs_Vgs_PA','peak_abs_Vgs_PB','peak_abs_Vgs_NA','peak_abs_Vgs_NB']
if __name__=='__main__':
 for name,kw in [('normal',{}),('open',dict(lead='C')),('primary_permit',dict(lead='C',guard_fault='primary_permit_stuck_on')),('shared_enable',dict(lead='C',guard_fault='common_enable_stuck_high')),('short',dict(guard_fault='load_short')),('short_unlimited',dict(guard_fault='load_short_limiter_disabled'))]:
  try:
   n=b05(**kw);r=metrics5(n);print(name,dict(zip(HEADER5,r)),flush=True)
  except Exception as ex: print(name,'ERROR',ex,flush=True)


