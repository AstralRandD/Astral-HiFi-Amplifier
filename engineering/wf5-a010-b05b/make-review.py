from pathlib import Path
import csv,html,zipfile,io
import numpy as np
D=Path(__file__).parent
names=['phase','corners','audio','tuning','parasitic','trim','adjusted']
data={name:list(csv.DictReader((D/(name+'-results.csv')).open(encoding='utf-8-sig'))) for name in names}
allrows=sum(data.values(),[])
def row(name,group='phase'):return next((r for r in data[group] if r['case']==name),{})
def val(r,k,fmt='.3f'):
 try:return format(float(r[k]),fmt)
 except:return '—'
def esc(x):return html.escape(str(x))
def table(rs,cols):
 return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+esc(label)+'</th>' for k,label,f in cols)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+ (val(r,k,f) if f else esc(r.get(k,'')))+'</td>' for k,label,f in cols)+'</tr>' for r in rs)+'</tbody></table></div>'
cols=[('case','Case',None),('status','Solver',None),('primary_trip_ms','Primary trip ms','.6f'),('backup_trip_ms','Backup trip ms','.6f'),('peak_ic_upper_A','Upper IC A','.3f'),('peak_ic_lower_A','Lower IC A','.3f'),('peak_p_upper_W','Upper peak W','.2f'),('peak_p_lower_W','Lower peak W','.2f'),('MJE_screen_ratio_85C','85°C screen ratio','.3f'),('last_2ms_load_peak_V','Final load peak V','.4f')]
audio_cols=[('case','Case',None),('status','Solver',None),('load_power_W','Load power W','.4f'),('THD_h2_h10_pct','THD h2–10 %','.4f'),('primary_trip_ms','Primary trip ms','.6f'),('backup_trip_ms','Backup trip ms','.6f'),('final_PEN','Primary permit','.3f')]
tr={p.stem.removesuffix('-trace'):np.genfromtxt(p,delimiter=',',names=True) for p in D.glob('*-trace.csv') if any(r['case']+'-trace.csv'==p.name and r['status']=='ok' for r in allrows)}
def curves_time():
 if not all(k in tr for k in ['compare_base','compare_direct','compare_fold_driver']):return ''
 lo,hi=9.23,9.35; x=lambda t:65+(t-lo)/(hi-lo)*645; y=lambda a:220-a/12*195
 s='<figure><figcaption><b>Positive-peak short: collector current directly measured in SPICE</b></figcaption><svg viewBox="0 0 740 285" role="img" aria-label="Collector current before and after clamp improvement" style="width:100%;height:auto;background:#f9f6ed;border:1px solid #d8cfb7">'
 for i in range(7):
  t=lo+(hi-lo)*i/6; xx=x(t);s+=f'<path d="M{xx} 25V220" stroke="#d6d4c8"/><text x="{xx}" y="239" font-size="11" text-anchor="middle">{t:.2f}</text>'
 for i in range(7):
  a=i*2;yy=y(a);s+=f'<path d="M65 {yy}H710" stroke="#d6d4c8"/><text x="57" y="{yy+4}" font-size="11" text-anchor="end">{a}</text>'
 for j,(name,label,color) in enumerate([('compare_base','B05','#ad4638'),('compare_direct','Direct base clamp','#92602d'),('compare_fold_driver','Foldback at driver','#215b49')]):
  a=tr[name];t=a['time']*1000;i=a['ic_upper'];m=(t>=lo)&(t<=hi);t=t[m];i=i[m]
  if len(t)>1200:
   inds=[]
   for g in np.array_split(np.arange(len(t)),550):inds.extend(sorted(set([g[np.argmin(i[g])],g[np.argmax(i[g])]])))
   t=t[inds];i=i[inds]
  pts=' '.join(f'{x(tt):.2f},{y(max(0,min(12,ii))):.2f}' for tt,ii in zip(t,i));s+=f'<polyline fill="none" stroke="{color}" stroke-width="1.7" points="{pts}"/><path d="M{70+j*215} 270h22" stroke="{color}" stroke-width="2"/><text x="{100+j*215}" y="274" font-size="12">{label}</text>'
 return s+'<text x="390" y="254" font-size="12" text-anchor="middle">Time (ms)</text><text x="15" y="125" transform="rotate(-90 15 125)" font-size="12" text-anchor="middle">Collector current (A)</text></svg><figcaption>Same nominal positive-peak fault in the three generic models. The narrow peak matters; graph decimation preserves local extremes.</figcaption></figure>'
def soa_plot():
 if not all(k in tr for k in ['compare_base','compare_fold_driver']):return ''
 x=lambda v:65+np.log10(v/.5)/np.log10(60)*645
 y=lambda i:220-np.log10(i/.02)/np.log10(1000)*195
 s='<figure><figcaption><b>Forward current–voltage trajectories and deliberately reduced screening envelopes</b></figcaption><svg viewBox="0 0 740 285" role="img" aria-label="Collector current versus collector emitter voltage with conservative SOA screening lines" style="width:100%;height:auto;background:#f9f6ed;border:1px solid #d8cfb7">'
 for v in [.5,1,2,5,10,20,30]:
  xx=x(v);s+=f'<path d="M{xx} 25V220" stroke="#d6d4c8"/><text x="{xx}" y="239" font-size="11" text-anchor="middle">{v:g}</text>'
 for i in [.02,.05,.1,.2,.5,1,2,5,10,20]:
  yy=y(i);s+=f'<path d="M65 {yy}H710" stroke="#d6d4c8"/><text x="57" y="{yy+4}" font-size="11" text-anchor="end">{i:g}</text>'
 for factor,label,color,j in [(1,'25°C 5 ms screen','#40536b',0),(.52,'85°C reduced screen','#92602d',1)]:
  vs=[.5,2,5,10,15,20,25,30];is_=[8,8,8,8,8,6.5,5,4];pts=' '.join(f'{x(v):.1f},{y(i*factor):.1f}' for v,i in zip(vs,is_))
  s+=f'<polyline fill="none" stroke="{color}" stroke-width="2" stroke-dasharray="5 3" points="{pts}"/><path d="M{70+j*185} 270h18" stroke="{color}" stroke-width="2" stroke-dasharray="5 3"/><text x="{94+j*185}" y="274" font-size="10">{label}</text>'
 for j,(name,color,label) in enumerate([('compare_base','#ad4638','B05'),('compare_fold_driver','#215b49','Foldback')]):
  a=tr[name];v=a['vce_upper'];i=a['ic_upper'];t=a['time'];m=(t>=.00925)&(t<=.00935)&(v>=.5)&(v<=30)&(i>=.02)&(i<=20);v=v[m];i=i[m]
  inds=np.unique(np.r_[np.arange(0,len(v),max(1,len(v)//350)),np.argmax(i)]) if len(v) else []
  for ix in inds:s+=f'<circle cx="{x(v[ix]):.2f}" cy="{y(i[ix]):.2f}" r="1.4" fill="{color}" opacity=".7"/>'
  s+=f'<circle cx="{465+j*110}" cy="270" r="4" fill="{color}"/><text x="{475+j*110}" y="274" font-size="12">{label}</text>'
 return s+'<text x="390" y="254" font-size="12" text-anchor="middle">Positive VCE (V), logarithmic</text><text x="15" y="125" transform="rotate(-90 15 125)" font-size="12" text-anchor="middle">IC (A), logarithmic</text></svg><figcaption>Illustrative MJE15030/31 comparison only. Not a manufacturer-guaranteed curve, not TIP41C/TIP42C SOA, and not a qualified hardware result. Points outside plotting limits are retained in CSV metrics.</figcaption></figure>'
with zipfile.ZipFile(D/'trace-samples.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name,a in tr.items():
  # retain broad trace points and zoom, and current / power extrema
  t=a['time']; idx=np.unique(np.r_[np.arange(0,len(t),max(1,len(t)//400)),np.argmax(a['ic_upper']),np.argmax(a['ic_lower']),np.argmax(a['p_upper']),np.argmax(a['p_lower'])])
  buf=io.StringIO();np.savetxt(buf,np.column_stack([a[k][idx] for k in a.dtype.names]),fmt='%.7g',delimiter=',',header=','.join(a.dtype.names),comments='');z.writestr(name+'.csv',buf.getvalue())
base=row('compare_base');driver=row('compare_fold_driver');direct=row('compare_direct');normal=row('fold_driver_1000Hz','audio');fine=row('fine_9.75','tuning')
cnt=len(allrows);ok=sum(r['status']=='ok' for r in allrows)
screen=[r for r in allrows if r['status']=='ok' and float(r['MJE_screen_ratio_85C'])>=1]
screen_text=', '.join(r['case'] for r in screen) or 'none'
page=f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WF5 Junior · B05B fast limiter and SOA</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f5efdf;color:#26364b;font:17px/1.55 Georgia,serif}}header{{background:#26364b;color:#fff;padding:30px max(5vw,20px)}}header a{{color:#e9ddb0}}main{{max-width:1160px;background:#fffdf7;margin:auto;padding:30px}}h1,h2{{line-height:1.2}}a{{color:#215b49}}.hold{{background:#fff0dc;border-left:5px solid #a34d28;padding:14px}}.note{{background:#e7eee6;padding:14px;border-left:4px solid #215b49}}table{{border-collapse:collapse;width:100%;font:13px/1.5 system-ui}}th,td{{border:1px solid #d7cfba;padding:6px;text-align:left}}th{{background:#26364b;color:white}}tr:nth-child(even){{background:#f4f0e6}}.scroll{{overflow:auto}}figure{{margin:1.4rem 0}}figcaption{{font-size:.9rem;color:#48566a}}footer{{margin-top:30px;border-top:1px solid #bfb49b;padding-top:12px}}@media(max-width:600px){{main{{padding:14px}}}}</style>
<header><a href="../../wf5-junior.html">WF5 Junior</a> · <a href="../wf5-a010-b05/index.html">Previous B05 review</a><h1>A0.10 B05B · Fast current limiting and safe operating area</h1>1 January 2027 · Generic circuit and datasheet investigation</header><main>
<p class="hold"><b>MANUFACTURING HOLD — NO FABRICATION OR POWER-UP.</b> The improved circuit materially reduces peak current and shutdown time in the generic amplifier model. It is not yet an approved hardware design: device-specific SPICE, SOA, startup tolerance, protection component failure and layout/thermal review remain outstanding.</p>
<h2>The engineering problem</h2><p>B05 found that a short at the crest of the output waveform can create severe sub-microsecond current peaks before a rail MOSFET limiter has time to act. This investigation measures each output transistor's actual SPICE collector branch current and collector-emitter voltage with zero-volt sensing sources. Rail current, emitter current, output power and instantaneous transistor dissipation are different quantities.</p>
<p><b>Nominal requirement:</b> 5 W into 8 Ω implies 0.791 A RMS, 1.118 A peak and 8.944 V peak. Normal audio current is not allowed to trigger the limiter. The model supply remains ±12 V; no increased rail-voltage authority.</p>
<h2>Candidate circuits</h2><p>B05B compares the existing rail-only protection, a local base clamp, a voltage-dependent clamp at the output base, one at the driver base, and both together. The preferred <em>investigation candidate</em> is the moderate driver-base foldback clamp with a faster existing backup overcurrent qualification RC (4.7 kΩ × 1 nF, nominal); neither these values nor the topology are released. The driver intervention acts upstream of output-transistor base charge. A rail-to-sense resistor helps make the limiting threshold lower when the transistor is supporting greater voltage, but it also changes bias and signal loading.</p>
<p>The generic device model includes a declared 0.5 ns forward transit-time parameter in the baseline comparison, with separate 5 ns corner experiments; it is not the manufacturer's TIP or MJE model. Shunt sense, driver current, reverse voltage, pulse duration and time-window power averages are recorded in the full data. The clamp-current field is sense-resistor current, not clamp collector current. The faster detector timing runs only in the foldback variants.</p>
<div class="note"><b>Nominal positive peak (0.1 Ω short):</b> peak output collector current {val(base,'peak_ic_upper_A','.2f')} A in B05, {val(direct,'peak_ic_upper_A','.2f')} A with direct clamp, and {val(driver,'peak_ic_upper_A','.2f')} A with driver-foldback. Peak output dissipation changes from {val(base,'peak_p_upper_W','.2f')} W to {val(driver,'peak_p_upper_W','.2f')} W. The output collector current above 2 A lasts {val(base,'event_duration_above_2A_us','.2f')} µs vs {val(driver,'event_duration_above_2A_us','.2f')} µs. This is modeled evidence of improvement, not device survival evidence.</div>
{curves_time()}
{table([r for r in data['phase'] if r['case'].startswith('compare_')],cols)}
<h2>Actual output transistor candidates and datasheet evidence</h2><p>The existing WF5 Junior BOM proposes ST TIP41C/TIP42C in TO-220 (not released). ST DS4945 revision 3, October 2025, lists 100 V VCEO, 6 A collector current, 10 A peak, 65 W total at case temperature 25°C, 150°C maximum junction, and 1.92°C/W junction-to-case. Its available graphs cover gain, saturation, switching and capacitance but I found no published forward SOA boundary in this revision. Those headline limits do not qualify the short-circuit pulse. At 3 A and 4 V, gain bins span 15–75. Use the actual selected part and manufacturer's information, not another manufacturer’s TIP curve.</p>
<p>An alternative TO-220 pair for investigation is onsemi MJE15030G/MJE15031G: 150 V VCEO, 8 A continuous, 16 A peak, 50 W at 25°C case and 2.5°C/W maximum junction-to-case in the table. The datasheet includes forward SOA (Figure 3, 100 µs, 5 ms, DC at 25°C) and reverse SOA (Figure 4). It is a candidate, not a change of BOM: gain, compensation, drive, noise, bias adjustment, thermal interface and current availability require evaluation.</p>
<p><a href="https://www.st.com/resource/en/datasheet/tip41c.pdf">ST TIP41C/TIP42C datasheet, DS4945 Rev. 3, pp. 2–6</a> · <a href="https://www.onsemi.com/download/data-sheet/pdf/mje15028-d.pdf">onsemi MJE15028–31 datasheet, Rev. 8, pp. 1–3</a>. The onsemi Figure 2 inset gives a thermal-resistance value different from the maximum-rating table; no transient junction-temperature calculation is claimed here.</p>
<h2>How the SOA screen works</h2><p>We use a deliberately rounded-down, conservative comparison of the generic circuit trajectory against approximate points read from the MJE family Fig. 3. Voltage points (V) 2, 5, 10, 15, 20, 25, 30; DC screening current (A) 8, 8, 4.5, 2.7, 1.6, 1.1, 0.8; 5 ms current (A) 8, 8, 8, 8, 6.5, 5, 4. Log interpolation; below 2 V capped, above 30 V conservatively assigned 0.8 A. For short-circuit cases use the pulse curve only in the first 5 ms after the command, DC before/after; other cases use DC. The ratio is maximum sample collector current divided by the screening current at the simultaneous forward VCE.</p>
<p>For an illustrative 85°C case temperature, the entire comparison envelope is multiplied by (150−85)/(150−25)=0.52. This is an engineering screening assumption, not an onsemi second-breakdown derating rule. Ratio at or above 1 means the screen is exceeded; below 1 means only that this comparison is below the chosen screen, not a guarantee of SOA, reverse-bias robustness or survival. Device temperature in SPICE is not the same as case temperature. Reverse transients are recorded separately; repetition, nonrectangular pulse thermal modeling, MOSFET linear-mode SOA and actual junction thermal response remain unvalidated.</p>
{soa_plot()}
<p><b>Cases at or above the illustrative 85°C screen:</b> {esc(screen_text)}. A value near 1 provides little screening margin.</p>
<h2>Phase and temperature sweep</h2><p>Eight phase angles, three clamp temperatures; 0° is a zero crossing and 90°/270° approach positive/negative crest. The simulator applies the same nominal resistive short, while timing and device state differ. Each row uses peak collector current and power metrics; full CSV gives simultaneous operating points at peak current and power.</p>
{table([r for r in data['phase'] if r['case'].startswith('phase_')],cols)}
<h2>Corner cases and tuning</h2><p>Fast command edges (100 ns), small short resistance (10 mΩ), increased private capacitance (1 µF), combined generic gain, transit time, emitter resistance, foldback resistor, clamp temperature, sensor faults and startup ordering are investigated. A fault applied after the protection has already tripped is not an energized short-circuit trial. In particular high-gain/low-shunt cold corner and hot-output/cold-sensor conditions trip before the nominal event. These cases must be resolved through bias and actual device validation.</p>
{table(data['corners'],cols)}
<p>Foldback resistor variation shows why the setting cannot simply be made more aggressive: the 680 Ω hot normal case does not deliver normal audio despite active permit signals. The moderate 1 kΩ choice is retained as a review candidate, not a production selection. The 820 Ω case needs distortion/operating-point review and 1.2 kΩ gives weaker negative-peak limiting. Finer-step peak results are also recorded; discretization sensitivity is not hardware tolerance.</p>{table(data['tuning'],cols)}
<h2>Supply and lead parasitics</h2><p>Illustrative source series 0.1 Ω, 0.2 µH and raw reservoir ESR 0.1 Ω; short leads 0.1/1 µH plus 0.05 Ω damping. These are assumptions, not measured bench PSU/wiring impedances. The supply remains an ideal voltage source behind the impedance, not an independently qualified current-limited bench supply. Inductive/reactive loudspeaker loads and relay/disconnect transient energy remain further work.</p>{table(data['parasitic'],cols)}
<h2>Normal audio and bias adjustment</h2><p>The 1 kHz normal foldback model produces {val(normal,'load_power_W','.3f')} W into 8 Ω, THD h2–10 {val(normal,'THD_h2_h10_pct','.4f')}%. Comparison from 20 Hz to 20 kHz uses four integer cycles and no short. This does not establish stability into capacitive/reactive loads or real-device distortion.</p>
{table(data['audio'],audio_cols)}
<p>Separate silent-model trim sweep checks whether altering the bias-spreader resistance brings startup into range. The numbers are diagnostic comparisons, not directions to set a physical trimmer or apply power. Actual individual quiescent bias and tolerances will be part of the hardware engineering plan.</p>{table(data['trim'],cols)}<p>At 250 Ω in this silent simulation the two previously tripped corners remain enabled, with markedly different standing currents. This suggests a bias-range/startup issue rather than evidence of an acceptable uniform quiescent setting. A separate combined-corner test at that diagnostic trim value checks energized audio and both short phases; inspect whether either latch was already set before the command.</p>{table(data['adjusted'],cols)}
<h2>Decision and next step</h2><p>Retain the moderate driver-foldback variant as the working candidate. The results justify moving to detailed component selection, physical circuit engineering and a B06 design review, not releasing a board for manufacture. First resolve the bias-startup corner, confirm a suitable actual output pair and model, real supervisor/ancillary components, qualified limiting and fault propagation; review actual semiconductor forward/reverse SOA, stored energy and loop stability. Then update KiCad, PCB and BOM together, regenerate books, and only after review plan controlled prototype measurements.</p>
<h2>Reproducible evidence</h2><p>{cnt} simulation runs across seven groups, {ok} completed and {cnt-ok} solver errors recorded. Solver completion is not a safety pass. All are generic-model simulation results, not physical tests. Source independently regenerates full waveforms using KiCad 10 Python/ngspice and NumPy.</p><ul>'''
for name in names:
 src={'phase':'sweep.py','corners':'sweep.py','audio':'audio.py','tuning':'tuning.py','parasitic':'parasitics.py','trim':'trim.py','adjusted':'adjusted.py'}[name]
 page+=f'<li><a href="{name}-results.csv">{name.title()} result CSV</a> · <a href="{src}">Source</a></li>'
page+='''<li><a href="b05b.py">B05B circuit model</a> · <a href="b05.py">B05 dependency</a> · <a href="b04.py">B04 dependency</a> · <a href="b03.py">B03 dependency</a> · <a href="sim_model.py">Runner</a> · <a href="baseline.cir">Baseline deck</a></li><li><a href="compare_base.cir">B05 comparison deck</a> · <a href="compare_direct.cir">Direct-clamp deck</a> · <a href="compare_fold_driver.cir">Foldback candidate deck</a> · <a href="compare_fold_both.cir">Combined clamp deck</a> · <a href="trace-samples.zip">Condensed SPICE traces ZIP</a></li></ul><footer>Astral Engineering Library · B05B investigation only · Manufacturing hold.</footer></main></html>'''
(D/'index.html').write_text(page,encoding='utf-8')
print(cnt,ok,len(tr),len(page),screen_text)

