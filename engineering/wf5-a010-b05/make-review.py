from pathlib import Path
import csv,html,zipfile
import numpy as np
D=Path(__file__).parent
def rows(name): return list(csv.DictReader((D/name).open(encoding='utf-8-sig')))
r=rows('results.csv'); phase=rows('short-phase-results.csv'); audio=rows('audio-results.csv'); fast=rows('fast-clamp-results.csv')
def get(name,rs=r):return next((x for x in rs if x.get('case')==name),{})
def num(row,k,fmt='.3f'):
 try:return format(float(row[k]),fmt)
 except:return '—'
def esc(x):return html.escape(str(x))
def table(rs,columns):
 h='<div class="scroll"><table><thead><tr>'+''.join('<th>'+esc(label)+'</th>' for _,label,_ in columns)+'</tr></thead><tbody>'
 for row in rs:
  h+='<tr>'+''.join('<td>'+ (num(row,key,fmt) if fmt else esc(row.get(key,'')))+'</td>' for key,label,fmt in columns)+'</tr>'
 return h+'</tbody></table></div>'
cols=[('case','Case',None),('status','Solver',None),('primary_trip_ms','Primary trip (ms)','.6f'),('backup_trip_ms','Backup trip (ms)','.6f'),('event_peak_positive_rail_A','Positive peak A','.3f'),('event_peak_negative_rail_A','Negative peak A','.3f'),('last_2ms_positive_private_rail_V','Final window + rail |V|','.4f'),('last_2ms_negative_private_rail_V','Final window − rail |V|','.4f'),('last_2ms_peak_load_V','Final window load peak V','.4f')]
shortcols=[('case','Case',None),('status','Solver',None),('event_peak_positive_rail_A','Positive peak A','.3f'),('event_peak_negative_rail_A','Negative peak A','.3f'),('peak_upper_W','Upper output peak W*','.2f'),('peak_lower_W','Lower output peak W*','.2f'),('event_upper_energy_mJ','Upper event mJ*','.3f'),('event_lower_energy_mJ','Lower event mJ*','.3f'),('last_2ms_peak_load_V','Final load peak V','.4f')]
audiocols=[('model','Model',None),('frequency_Hz','Frequency (Hz)',None),('status','Solver',None),('load_power_W','Load power W','.4f'),('THD_h2_h10_pct','THD h2–10 %','.4f'),('primary_trip','Primary trip',None),('backup_trip','Backup trip',None)]
traces={}
# Only read completed raw traces. Publish concise numerical samples as well as charts.
for path in sorted(D.glob('*-trace.csv')):
 if not any(x['case']+'-trace.csv'==path.name and x['status']=='ok' for x in r):continue
 try:
  traces[path.stem.removesuffix('-trace')]=np.genfromtxt(path,delimiter=',',names=True)
 except Exception as e:print(path.name,e)
def signal(a,k):
 if k=='ip':return (a['vp']-a['vpr'])/.05
 if k=='in':return (a['vnr']-a['vn'])/.05
 return a[k]
def plot(title,axis,lo,hi,ymin,ymax,curves):
 if not all(case in traces for case,_,_,_ in curves):return ''
 w,h=740,285;x0,y0,x1,y1=65,25,715,220
 def x(t):return x0+(t-lo)/(hi-lo)*(x1-x0)
 def y(v):return y1-(v-ymin)/(ymax-ymin)*(y1-y0)
 s=f'<figure><figcaption><b>{esc(title)}</b></figcaption><svg viewBox="0 0 {w} {h}" role="img" aria-label="{esc(title)}" style="width:100%;height:auto;background:#f9f6ed;border:1px solid #d8cfb7">'
 for i in range(6):
  xv=lo+(hi-lo)*i/5; xx=x(xv);s+=f'<path d="M{xx:.2f} {y0}V{y1}" stroke="#d6d4c8"/><text x="{xx:.2f}" y="239" font-size="11" text-anchor="middle">{xv:.2f}</text>'
 for i in range(5):
  yv=ymin+(ymax-ymin)*i/4;yy=y(yv);s+=f'<path d="M{x0} {yy:.2f}H{x1}" stroke="#d6d4c8"/><text x="57" y="{yy+4:.2f}" font-size="11" text-anchor="end">{yv:.2f}</text>'
 s+=f'<text x="390" y="254" font-size="12" text-anchor="middle">Time (ms)</text><text x="15" y="125" transform="rotate(-90 15 125)" font-size="12" text-anchor="middle">{esc(axis)}</text>'
 for n,(case,k,label,color) in enumerate(curves):
  a=traces[case]; t=a['time']*1000; m=(t>=lo)&(t<=hi); t=t[m]; v=signal(a,k)[m]
  if len(t)>1800:
   # retain min/max in each bucket, preserving peaks and order.
   inds=[]
   for group in np.array_split(np.arange(len(t)),850):
    inds.extend(sorted(set([group[np.argmin(v[group])],group[np.argmax(v[group])]])))
   t=t[inds];v=v[inds]
  d=' '.join(f'{x(a):.2f},{y(max(ymin,min(ymax,b))):.2f}' for a,b in zip(t,v))
  s+=f'<polyline fill="none" stroke="{color}" stroke-width="1.7" points="{d}"/><path d="M{80+n*220} 270h20" stroke="{color}" stroke-width="2"/><text x="{106+n*220}" y="274" font-size="12">{esc(label)}</text>'
 return s+'</svg><figcaption>Recorded generic-model waveform, not bench measurement. Axis bounds shown; full-resolution peak metrics are in the tables.</figcaption></figure>'
with zipfile.ZipFile(D/'trace-samples.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name,a in traces.items():
  t=a['time']; broad=np.arange(0,len(t),max(1,len(t)//150)); zoom=np.flatnonzero((t>=.00898)&(t<=.0092)); zoom=zoom[::max(1,len(zoom)//250)]; idx=np.unique(np.r_[broad,zoom]); keys=['time','vpd','vnd','pen','benb','lplat','lblat','en','lo','load','eou','eod','out']
  arr=np.column_stack([a[k][idx] for k in keys]+[signal(a,'ip')[idx],signal(a,'in')[idx]])
  import io
  buf=io.StringIO();np.savetxt(buf,arr,delimiter=',',fmt='%.7g',header=','.join(keys+['ip','in']),comments='');z.writestr(name+'.csv',buf.getvalue())
normal=get('run_27_27_0.35_None')
shared=get('guard_common_enable_stuck_high')
short=get('load_short');unlim=get('load_short_limiter_disabled')
ph=get('short_9.25ms_27C_0.33ohm',phase);fc=get('fast_9.25ms_27C',fast)
count=sum(len(x) for x in [r,phase,audio,fast]);good=sum(sum(x['status']=='ok' for x in y) for y in [r,phase,audio,fast])
page=f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WF5 Junior · B05 integrated protection investigation</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f5efdf;color:#26364b;font:17px/1.55 Georgia,serif}}header{{background:#26364b;color:#fff;padding:30px max(5vw,20px)}}header a{{color:#e9ddb0}}main{{max-width:1140px;background:#fffdf7;margin:auto;padding:30px}}h1,h2{{line-height:1.2}}a{{color:#215b49}}.hold{{background:#fff0dc;border-left:5px solid #a34d28;padding:14px}}.note{{background:#e7eee6;padding:14px;border-left:4px solid #215b49}}table{{border-collapse:collapse;width:100%;font:13px/1.5 system-ui}}th,td{{border:1px solid #d7cfba;padding:6px;text-align:left}}th{{background:#26364b;color:white}}tr:nth-child(even){{background:#f4f0e6}}.scroll{{overflow:auto}}.flow{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.flow div{{border:1px solid #bfb49b;padding:14px;background:#f6f2e8}}figure{{margin:1.4rem 0}}figcaption{{font-size:.9rem;color:#48566a}}footer{{margin-top:30px;border-top:1px solid #bfb49b;padding-top:12px}}@media(max-width:600px){{main{{padding:14px}}.flow{{grid-template-columns:1fr}}}}</style><header><a href="../../wf5-junior.html">WF5 Junior</a> · <a href="../wf5-a010-b04/index.html">Previous B04 review</a><h1>A0.10 B05 · Independent power switching and current limiting</h1>1 January 2027 · Integrated generic circuit investigation</header><main>
<p class="hold"><b>MANUFACTURING HOLD — NO FABRICATION OR POWER-UP.</b> The common B04 power-enable path has been removed from the integrated model, but peak-phase output shorts expose significant current and power stress. The circuit is not a released design. No hardware measurements or validated safe operating area (SOA) assessment exist.</p>
<h2>What has changed since B04?</h2><p>The primary and backup detectors retain their distinct shunts and regenerative latches. Each channel now controls its own MOSFET bank on both rails. Each bank has two source-to-source MOSFETs, each rail has two banks in series, and each bank has its own gate return and BJT gate driver. The two permit signals are not combined into a single rail-power command. Two diode paths cross-trip the latches so that either should open both banks. Separate startup and rail supervision envelopes are modeled, not physically realized.</p>
<div class="flow"><div><b>Primary</b><p>Emitter currents → primary detector and latch → PEN → primary rail banks, drive veto and load veto.</p></div><div><b>Backup</b><p>Collector rail currents → backup detector and latch → BENB → backup rail banks, drive veto and load veto.</p></div></div>
<svg viewBox="0 0 760 228" style="width:100%;height:auto;background:#f7f3e8;border:1px solid #c9bea3" role="img" aria-label="Both supply rails with two independently controlled MOSFET isolation banks in series"><g fill="#26364b" font-family="system-ui" font-size="13"><text x="18" y="40">+12 V</text><text x="18" y="162">−12 V</text><text x="640" y="40">+ driver/output</text><text x="640" y="162">− driver/output</text><g fill="#fffdf7" stroke="#26364b"><rect x="84" y="18" width="106" height="36"/><rect x="228" y="18" width="130" height="36"/><rect x="396" y="18" width="130" height="36"/><rect x="84" y="140" width="106" height="36"/><rect x="228" y="140" width="130" height="36"/><rect x="396" y="140" width="130" height="36"/></g><g text-anchor="middle"><text x="137" y="40">Current sense</text><text x="293" y="40">Primary P pair</text><text x="461" y="40">Backup P pair</text><text x="137" y="162">Current sense</text><text x="293" y="162">Primary N pair</text><text x="461" y="162">Backup N pair</text><text x="293" y="99" fill="#215b49">PEN</text><text x="461" y="99" fill="#8d4d36">BENB</text></g><g stroke="#26364b" stroke-width="2" fill="none"><path d="M62 36H84M190 36H228M358 36H396M526 36H632M62 158H84M190 158H228M358 158H396M526 158H632"/></g><g stroke-width="2" stroke-dasharray="4 3"><path d="M293 83V54M293 105V140" stroke="#215b49"/><path d="M461 83V54M461 105V140" stroke="#8d4d36"/></g><text x="380" y="208" text-anchor="middle">Both banks must permit conduction. Diagram is an architecture view, not wiring guidance.</text></g></svg>
<p>Local limiting: 0.33 Ω in each collector supply and a discrete BJT feeding back to the primary bank gate. This is a Vbe-dependent analog limiter, not an ideal current cap. The shared input mute/load qualification signal remains as a convenience but independent veto switches now override it. The load switches, drive clamps, regulator supplies, gate-command logic and supervisor envelopes remain simplified in SPICE.</p>
<h2>Normal audio performance</h2><p>At 1 kHz, 0.35 V peak input, 8 Ω, 27 °C, model load power is {num(normal,'final_load_power_W','.3f')} W and THD h2–10 is {num(normal,'final_THD_h2_h10_pct','.4f')}%. The extra model series load-switch resistance slightly reduces power relative to B04. Separate frequency tests sample four whole cycles; differences are not claimed as physical performance.</p>
{table(audio,audiocols)}
{plot('Normal load waveform, 1 kHz','Load voltage (V)',14,16,-10,10,[('run_27_27_0.35_None','load','B05 load','#215b49')])}
<h2>Fault response and independent vetoes</h2><p>All sensor-lead faults at ordinary temperature, and rail loss/recovery, are investigated below. A hot output/cold sensor condition can already trip at startup; in such a case the later sensor-open event is not evidence of a dynamic fault response. Solver completion is not a safety pass.</p>
<p class="note"><b>Shared enable stuck high:</b> after a modeled collector lead open, the independent bank vetoes can still remove the stage supply and disconnect the load. In the last 2 ms, maximum private rail magnitudes were {num(shared,'last_2ms_positive_private_rail_V','.5f')} V / {num(shared,'last_2ms_negative_private_rail_V','.5f')} V and load peak was {num(shared,'last_2ms_peak_load_V','.6f')} V. The original EN/LO indicators may remain high; they no longer determine actual conduction.</p>
{plot('Collector-lead open: actual private rail voltage','Private rail (V)',8.98,9.15,-13,13,[('run_27_27_0.35_C','vpd','Positive rail','#215b49'),('run_27_27_0.35_C','vnd','Negative rail','#8d4d36')])}
{table(r,cols)}
<p>Single latch stuck-low, detector stuck-low, permit stuck-on and complete bank short faults were individually tested with a collector lead open. The surviving path cut off the modeled rails. Both latches stuck low is a deliberately injected double fault; it leaves the amplifier energized, with about 335 mA simultaneous standing current persisting. No claim of complete single-component coverage is made.</p><h2>Short circuit — why phase matters</h2><p>At the nominal zero-crossing fault, supply peak is {num(short,'event_peak_positive_rail_A','.2f')} A with the gate limiter and {num(unlim,'event_peak_positive_rail_A','.2f')} A with the limiter disabled. The 9.25 ms event is near the positive waveform peak and 9.75 ms is near the negative peak; the gate limiter cannot prevent the initial surge due to finite gate response. It must not be treated as a hard current bound.</p>
{plot('Load short at zero crossing: positive rail current','Rail current (A)',8.98,9.15,-.2,12,[('load_short','ip','Gate limiter','#215b49'),('load_short_limiter_disabled','ip','Limiter disabled','#8d4d36')])}
{table(phase,shortcols)}
<h2>Additional experiment: direct emitter-current clamp</h2><p>A separate variant adds two local transistors that pull the output BJT base towards the output node when the emitter resistor develops enough voltage. It is not included in the main B05 sweep. At 9.25 ms and 27 °C, the positive supply peak is {num(ph,'event_peak_positive_rail_A','.2f')} A without and {num(fc,'event_peak_positive_rail_A','.2f')} A with the clamp. Lower peak current does not necessarily decrease instantaneous dissipation; inspect both power and energy proxies. In that same peak-phase case the upper output power proxy increases from {num(ph,'peak_upper_W','.2f')} W to {num(fc,'peak_upper_W','.2f')} W. The approach requires further design and vendor-model SOA analysis.</p>
{table(fast,shortcols)}
<p>* Output-transistor dissipation proxy uses the modeled collector-emitter voltage and emitter current (not a measurement of device junction temperature). The rail shunt currents include gate drivers/sensing currents and are not identical to output collector current. Ideal rail sources and fixed private-rail capacitances do not represent all bench PSU/cable/PCB transients. The generic MOS model lacks validated nonlinear gate charge, avalanche, thermal and linear-mode SOA dynamics.</p>
<h2>Engineering decision</h2><p>Independent shutdown now exists in the circuit model, not just as a logic AND. It is not yet a release-worthy protection design: the worst instantaneous short stress, fault propagation through actual components, real current-sense accuracy, rail-supervisor and mute/load implementation, regulator isolation, protective fuse/current-source coordination and thermal/loop stability must be resolved.</p><ol><li>Further develop fast, bounded output-current limiting and review transistor and MOSFET SOA using actual parts and realistic PSU/wiring parasitics.</li><li>Choose real supervisor, reference and ancillary protection circuits; analyze a single component short/open including cross-trip diodes and gate drives. Confirm safe power cycling and independent veto behavior.</li><li>Only then progress to B06 schematic/PCB review, B07 synchronized books and BOM, and reviewed B08 hardware tests. No Gerbers or power-up instructions are authorized.</li></ol>
<h2>Evidence and reproducibility</h2><p>{count} modeled runs in four sets; {good} completed, {count-good} solver errors recorded. The simulator sources generate the actual SPICE netlists; the traces are condensed display samples and the results are computed from the full simulation. Run using KiCad 10 Python/ngspice and NumPy.</p><ul><li><a href="results.csv">Main sweep CSV</a> · <a href="short-phase-results.csv">Phase and limiter-temperature CSV</a> · <a href="audio-results.csv">Audio comparison CSV</a> · <a href="fast-clamp-results.csv">Additional clamp CSV</a></li><li><a href="b05.py">Integrated circuit source</a> · <a href="sweep.py">Sweep</a> · <a href="short-phase.py">Phase tests</a> · <a href="audio.py">Audio tests</a> · <a href="fast-clamp.py">Clamp experiment</a> · <a href="trace-samples.zip">Trace samples (ZIP)</a></li><li><a href="run_27_27_0.35_None.cir">Normal deck</a> · <a href="run_27_27_0.35_C.cir">Sensor open deck</a> · <a href="guard_common_enable_stuck_high.cir">Common enable fault deck</a> · <a href="load_short.cir">Short deck</a> · <a href="fast-clamp-example.cir">Fast clamp example</a></li><li><a href="b04.py">B04 dependency</a> · <a href="b03.py">B03 dependency</a> · <a href="sim_model.py">Runner</a> · <a href="baseline.cir">Baseline</a></li><li>Candidate datasheets (not selected or approved): <a href="https://www.onsemi.com/pdf/datasheet/fqp47p06-d.pdf">FQP47P06</a> · <a href="https://www.onsemi.com/pdf/datasheet/fqp30n06l-d.pdf">FQP30N06L</a> · <a href="https://www.ti.com/product/OPA2197">OPA2197</a> · <a href="https://www.ti.com/lit/ds/symlink/lm393.pdf">LM393 family</a></li></ul><footer>Astral Engineering Library · B05 integrated generic-model investigation · hardware release withheld.</footer></main></html>'''
(D/'index.html').write_text(page,encoding='utf-8')
print(count,good,len(traces),len(page))

