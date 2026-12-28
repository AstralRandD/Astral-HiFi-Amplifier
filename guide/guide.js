'use strict';
(()=>{
const $=id=>document.getElementById(id), prefix='wf35.study.1.', all=stages.map((d,i)=>i+1);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const state={};let last=1,active=1,failed=false;
function warning(){failed=true;$('save').className='error';$('save').textContent='Storage unavailable. Keep this tab open and save your notebook before you leave.'}
function save(key,val){try{localStorage.setItem(prefix+key,JSON.stringify(val))}catch{warning()}}
function load(key,otherwise){try{return JSON.parse(localStorage.getItem(prefix+key))??otherwise}catch{warning();return otherwise}}
for(const n of all)state[n]=load(n,{});
last=load('last',1);if(!all.includes(last))last=1;
const done=n=>[0,1,2,3].filter(i=>state[n]['t'+i]).length;
const go=n=>'#stage-'+n;
const number=n=>String(n).padStart(2,'0');
const paths=[[4],[3],[3],[3],[2],[2],[1],[1],[0],[0,4],[0,1,2,3],[0,1,2,3,4],[4]];
function progress(){
 const completed=all.filter(n=>done(n)===4).length,count=all.reduce((t,n)=>t+done(n),0);
 $('count').textContent=completed+' of 13 stages complete · '+count+' of 52 checks';
 $('meter').value=count;
 $('map').innerHTML=all.map(n=>`<a href="${go(n)}" ${active===n?'aria-current="step"':''}>${number(n)} · ${esc(stages[n-1].title)} <span>${done(n)===4?'✓':done(n)+'/4'}</span></a>`).join('');
 $('resume').textContent='Continue where I left off · '+last;
}
function stage(n){
 const d=stages[n-1],v=state[n],rev=d.rev;
 const tick=(i,t)=>`<label class="task"><input type="checkbox" data-key="t${i}" ${v['t'+i]?'checked':''}><span>${esc(t)}</span></label>`;
 const field=(key,label,rows)=>`<textarea data-key="${key}" aria-label="${esc(label)}" rows="${rows}">${esc(v[key]||'')}</textarea><div class="paper value">${esc(v[key]||'')}</div>`;
 const link='architecture.html#revision-'+rev.toLowerCase();
 if(n===1){
 const metrics=[['RMS voltage','V'],['Peak voltage','V'],['Peak current','A'],['Rail headroom','V']];
 const calc='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-03.html#requirements';
 return `<section class="stage1"><div class="badge">W&amp;F 35 · Stage 01 / 13 · Edition 2.1</div>
 <h2>Start with the loudspeaker</h2><p class="question">${esc(d.q)}</p>
 <p>${esc(d.intro)}</p>
 <h3>1. Where are we in the amplifier?</h3>
 <p>The <strong>amplifier map</strong> is a block diagram of the whole amplifier. The arrows show the direction of the audio signal, not the order in which we design the stages. The highlighted block is the load: the loudspeaker. We start there and work backwards.</p>
 <div class="path" aria-label="Simplified amplifier map, load highlighted"><span>Signal input</span> → <span>Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span>Output pair</span> → <span class="on">Load: 8 Ω</span></div>
 <p class="mapcaption"><strong>Figure 1.</strong> Simplified W&amp;F 35 amplifier map. The power supply, bias and feedback circuits are omitted here for clarity. <a href="architecture.html#load">Open the complete interactive amplifier map at Load →</a></p>
 <h3>2. Predict the requirements by hand</h3>
 <p>Our design target is 35 W into 8 Ω, with equal positive and negative 30 V supply rails. RMS (root mean square) voltage is the equivalent heating voltage of the sine wave. Peak voltage is its largest instantaneous magnitude.</p>
 <div class="formula-grid"><div><b>RMS voltage</b><br>V<sub>RMS</sub> = √(P × R)</div><div><b>Peak voltage</b><br>V<sub>pk</sub> = √2 × V<sub>RMS</sub></div><div><b>Peak current</b><br>I<sub>pk</sub> = V<sub>pk</sub> ÷ R</div><div><b>Rail headroom</b><br>V<sub>headroom</sub> = 30 − V<sub>pk</sub></div></div>
 <p>Substitute P = 35 W and R = 8 Ω. Use a calculator, retain unrounded intermediate values, then round your answers to two decimal places. Fill the prediction column before looking at Figure 2.</p>
 ${tick(0,d.tasks[0])}
 <table class="stage1-measurements"><thead><tr><th>Quantity / unit</th><th>My prediction</th><th>Calculator reading (boxes 5–8)</th></tr></thead><tbody>${metrics.map(([m,u],i)=>'<tr><th scope="row">'+m+' ('+u+')</th><td>'+field('pred'+i,m+' prediction',1)+'</td><td>'+field('read'+i,m+' calculator reading',1)+'</td></tr>').join('')}</tbody></table>
 <div class="stage1-page2">
 <h3>3. Find and use the Output Requirements Calculator</h3>
 <p>Open <a href="${calc}">Experiment 03 · Output Requirements Calculator</a>. Look for the heading <strong>How hard must the output stage work?</strong> You can also use the calculator link from the Load panel of the amplifier map.</p>
 <p class="stage1-url">${calc}</p>
 <figure class="calculator-figure"><img src="guide/stage01-calculator.svg" alt="Actual calculator screenshot showing 30 V per rail, 8 ohms and 35 W output with numbered controls and result boxes."><figcaption><strong>Figure 2.</strong> Output Requirements Calculator at the design settings. The numbered markers correspond to the controls and readings below.</figcaption></figure>
 <ol class="callout-key"><li>Each rail: 30 V per rail (±30 V relative to ground)</li><li>Load magnitude: 8 Ω</li><li>Resistive output: 35 W</li><li>Restore design — sets 1–3</li><li>RMS voltage</li><li>Peak voltage</li><li>Peak current</li><li>Rail headroom</li></ol>
 <p>Click <strong>Restore design</strong>, not Find maximum heating. Confirm the three settings before reading the values in the four boxes. Ignore the heating graph for now; we will return to it in Stage 04.</p>
 ${tick(1,d.tasks[1])}
 <h3>4. Compare and explain</h3><p>Return to your table. Copy each calculator reading into the corresponding right-hand column and compare it with your hand-calculated prediction. They should agree to the shown precision. This is a check of the mathematical model, not a measurement of a real amplifier.</p>
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',3)}${tick(3,'I can explain this result in my own words.')}</div>
 ${Object.keys(v).some(k=>/^m[0-2][0-2]$/.test(k)&&v[k])?'<details><summary>Previous Stage 01 entries (Edition 1.0)</summary><p>Original table entries are retained:</p><pre>'+esc([0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('\\n'))+'</pre></details>':''}
 </div><div class="stage1-page2 stage1-extension">
 <h3>5. Rail headroom and musical headroom</h3>
 <p>At our design target of 35 W into an ideal 8 Ω resistor, the RMS output is 16.73 V and the peak is 23.66 V. The nominal positive and negative rails are ±30 V, leaving 6.34 V between the output peak and each rail.</p>
 <figure class="calculator-figure stage1-context-figure"><img src="guide/stage01-headroom.svg" alt="Nominal rails and rated sine wave with 6.34 volts rail margin"><figcaption><b>Figure 3.</b> The 6.34 V is rail voltage margin at the stated operating point. It is not all spare output voltage.</figcaption></figure>
 <p>Some of that margin is needed for the output transistors, drivers, emitter resistors and the voltage lost through supply sag and ripple. We cannot assume that the output can swing to the rails. The purpose of this margin is to make it possible to achieve the rated output without clipping.</p>
 <div class="stage1-context-note"><b>Musical headroom is different.</b> Music often has momentary peaks much higher than its average level. The useful margin for those peaks is the difference between the chosen listening level and the actual measured unclipped output under the relevant load and conditions.</div>
 <p>For perspective, an ideal amplifier delivering a 35 W sine wave into 8 Ω reaches 70 W instantaneous load power at the crest. If music has a peak-to-average power ratio of 10 (10 dB) and reaches that same peak voltage, its average power into the same resistor is only 7 W. Real music, loudspeakers, supply sag and limiting behaviour are more complicated.</p>
 <p>Even the theoretical rail-to-rail sine limit, calculated by pretending the output can reach ±30 V, would be 30²/(2 × 8) = 56.25 W. This is a mathematical upper bound, not a promised output rating.</p>
 <p><b>Consider:</b> Explain why the full 6.34 V cannot be regarded as spare voltage specifically for musical peaks. What must be measured before claiming musical headroom?</p>
 ${field('headroomContext','Rail versus musical headroom explanation',4)}
 </div>
 <div class="stage1-page2 stage1-extension"><h3>6. Why begin with a resistor, not an actual loudspeaker?</h3>
 <p>An 8 Ω ohmic test load is a constant resistor: voltage and current are in phase, and Ohm's law and the sine-wave power equation are straightforward. It gives us a reproducible reference, not proof of operation into a real loudspeaker.</p>
 <figure class="calculator-figure stage1-context-figure"><img src="guide/stage01-impedance.svg" alt="Illustrative loudspeaker impedance curve changing with frequency with 8 ohm resistive reference"><figcaption><b>Figure 4.</b> Conceptual impedance magnitude of a loudspeaker. This is not a measured curve; real loudspeakers vary with design and frequency.</figcaption></figure>
 <p>A loudspeaker's voice-coil resistance and inductance, electrical crossover, acoustical and mechanical resonances and the voltage generated by coil motion all affect its impedance. Its nominal 8 Ω label does not guarantee an 8 Ω minimum.</p>
 <p>Assume the amplifier maintains 23.66 V peak. Calculate the peak current into the following resistive loads (or impedances of the same magnitude at a single frequency). These are requirements, not authorised operating conditions.</p>
 <table class="stage1-measurements context-table"><thead><tr><th>Load magnitude</th><th>Peak current prediction (A)</th><th>Calculated reference (A)</th></tr></thead><tbody><tr><th>8 Ω</th><td>${field('load8','8 ohm peak current',1)}</td><td>2.96</td></tr><tr><th>6 Ω</th><td>${field('load6','6 ohm peak current',1)}</td><td>3.94</td></tr><tr><th>4 Ω</th><td>${field('load4','4 ohm peak current',1)}</td><td>5.92</td></tr><tr><th>3 Ω</th><td>${field('load3','3 ohm peak current',1)}</td><td>7.89</td></tr></tbody></table>
 <p><b>Consider:</b> If the amplifier is designed only for 2.96 A peak, what might happen at a lower impedance? Why cannot the resulting current be assumed safe?</p>${field('loadRisk','Risk of lower impedance',3)}
 </div>
 <div class="stage1-page2 stage1-extension"><h3>7. Reactive loads and the Peter Walker approach</h3>
 <figure class="calculator-figure stage1-context-figure stage1-phase"><img src="guide/stage01-phase.svg" alt="Voltage and current waveforms in phase for a resistor and current lagging voltage by 45 degrees for a reactive load"><figcaption><b>Figure 5.</b> Reactive loads move the current peak away from the voltage peak. Current can flow when the output voltage is zero.</figcaption></figure>
 <p>At the same 23.66 V peak and 2.96 A peak, an ideal Class B model with ±30 V rails gives these approximate values. Phase lag changes the real power delivered to the load and the dissipation of the output devices.</p>
 <table class="context-table"><thead><tr><th>Current phase lag</th><th>Mean real load power</th><th>Average heat per output transistor</th></tr></thead><tbody><tr><td>0° (resistor)</td><td>35.0 W</td><td>10.7 W</td></tr><tr><td>45°</td><td>24.7 W</td><td>15.9 W</td></tr></tbody></table>
 <p>For the curious: P<sub>load</sub> = V<sub>pk</sub>I<sub>pk</sub>cos φ/2; ideal heat per device = 30I<sub>pk</sub>/π − P<sub>load</sub>/2. A reactive load can return stored energy and stress the transistors even when less real power reaches the load. It may also affect feedback stability. Device SOA and temperature still need checking.</p>
 <div class="stage1-context-note"><b>Historical case study · Peter Walker and Quad.</b> The Quad 303 manual distinguished normal music use from sustained sine-wave and reactive-load operation. The original 405 was followed by the 405-2 (1983), whose documented load-sensitive, time-dependent current limiter allowed 8.5 A momentary current, reducing progressively under demanding loads; the specified steady short-circuit limit was 3.1 A. These are Quad specifications, not W&amp;F 35 targets or test instructions. Quad published separate peak and continuous power curves; its design history shows why a resistive rating is not the whole story.</div>
 <p>We will return to these questions in <a href="experiment-03.html#soa-analysis">Experiment 03 · Safe operating area</a> (Stage 04), Stage 10 (feedback and stability), Stage 11 (supply and protection) and Stage 13 (acceptance planning).</p>
 <p><b>Consider:</b> Why would a designer distinguish short musical peaks from sustained overload? What evidence would you want before connecting a real loudspeaker?</p>${field('walkerContext','Peter Walker approach and evidence',3)}
 <p class="stage1-context-source"><b>Historical sources:</b> <a href="https://www.quad-hifi.info/public/manual33-303quad%5B2748%5D.pdf#page=23">Quad 303 specification</a>; <a href="https://gerritspeek.nl/audio/quad/docu/quad_405-2_instruction-book.pdf#page=5">Quad 405-2 instruction book</a>; <a href="https://www.meridian-audio.info/public/hfe_quad_405-2_flyer%5B1%5D%5B1709%5D.pdf#page=5">Quad 405-2 specifications and performance curves</a>.</p>
 </div><div class="bar"><button onclick="window.print()">Print revised Stage 01</button><a href="book.html#chapter-1">Read Chapter 1</a><a href="#progress">All stages</a></div></section>`;
 }
 if(n===2){
 const lab='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-01.html#signal-generator';
 const phases=['90° · positive peak','270° · negative peak'];
 const widths=['2 V peak','5 V peak'];
 return `<section class="stage2"><div class="badge">W&amp;F 35 · Stage 02 / 13 · Revised trial 1.2</div>
 <h2>The complementary output pair</h2><p class="question">${esc(d.q)}</p>
 <p>${esc(d.intro)}</p>
 <div class="path" aria-label="Simplified amplifier map, output pair highlighted"><span>Signal input</span> → <span>Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span class="on">Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption"><strong>Figure 1.</strong> The output pair is between the driver stage and the loudspeaker. <a href="architecture.html#output">View the full amplifier map</a>. The laboratory is an isolated, idealised Class B pair; the complete amplifier will use Class AB.</p>
 <h3>1. Open the correct laboratory</h3>
 <p><a href="${lab}">Experiment 01 · Complementary emitter follower — signal generator and oscilloscope</a>. It is Experiment <b>01</b>, even though we are studying workbook Stage <b>02</b>.</p><p class="stage1-url">${lab}</p>
 <figure class="calculator-figure stage2-peak"><img src="guide/stage02-peak.svg" alt="Actual complementary emitter follower at 2 V peak, 1 kHz, 8 ohms and 90 degrees. Q1 is conducting, Q2 is off. Numbered controls 1 to 7."><figcaption><strong>Figure 2.</strong> The real laboratory at the positive peak. Blue trace = input voltage; orange = output voltage; white vertical line = the cursor marking the selected instant.</figcaption></figure>
 <ol class="callout-key stage2-key"><li>2 V input-peak preset</li><li>Frequency: 1000 Hz (1 kHz)</li><li>Load: 8 Ω</li><li>Jump to 90° or 270°</li><li>IN, OUT and I readings</li><li>Which transistor is on</li><li>Zoom crossing</li></ol>
 <h3>2. Which transistor conducts?</h3>
 <p>Click <strong>Reset</strong>, select <strong>8 Ω</strong>, then click <strong>2 V</strong> under Try. Leave frequency at 1000 Hz. Click <strong>90°</strong> under Jump to, below the oscilloscope, and record OUT, I and the status badge. Repeat at <strong>270°</strong>. The I value is signed load current (positive towards ground through the load); the conducting transistor carries its magnitude in this model, the other carries zero. Do not look for separate current meters.</p>
 <table class="stage2-table peak-table"><thead><tr><th>Phase</th><th>OUT (V)</th><th>I load (A,<br>signed)</th><th>Q1 current (A,<br>magnitude)</th><th>Q2 current (A,<br>magnitude)</th></tr></thead><tbody>${phases.map((p,i)=>'<tr><th scope="row">'+p+'</th>'+['OUT','load current','Q1 current','Q2 current'].map((m,j)=>'<td>'+field('peak'+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')}</tbody></table>
 ${tick(0,d.tasks[0])}
 <div class="stage2-page2"><h3>3. Investigate the handover</h3>
 <p>Keep 2 V peak and click <strong>Zoom crossing</strong> (7). The scope centres on 180°, where the sine wave becomes zero. Drag the white cursor left and right across the shaded section, or use Cycle position above the scope. Watch the badge change from Q1 on to Both off to Q2 on. Look directly below the scope for the transfer graph and its conduction-time readout.</p>
 <figure class="calculator-figure stage2-cross"><img src="guide/stage02-cross.svg" alt="Actual zoom crossing at 180 degrees. Both transistors are off. The shaded interval, transfer graph, and conduction-time readout are marked."><figcaption><strong>Figure 3.</strong> The zero-voltage crossing at 180°. Shading marks the interval when neither device conducts. The transfer graph (11) plots output voltage against input voltage, not time.</figcaption></figure>
 <ol class="callout-key stage2-key" start="8"><li>Shaded both-off interval</li><li>Both off status badge</li><li>Conduction angles and time per crossing</li><li>Flat transfer region: −0.7 V to +0.7 V</li></ol>
 <p>Read the line underneath the handover explanation (10). Record the percentage of the cycle during which both transistors are off, and the time in microseconds (µs) <em>per crossing</em>. Click 180° under Jump to again, then record OUT from reading 5 in the table below.</p>
 ${tick(1,d.tasks[1])}
 <h3>4. Increase the input to 5 V peak</h3>
 <p>Click the <strong>5 V</strong> preset (this returns the scope to Two cycles), keep 8 Ω and 1 kHz, then click Zoom crossing again. Record the same readings. Use the measured percentages rather than the apparent width on the magnified graph, which auto-rescales. The threshold band stays 1.4 V wide in input voltage, but the larger signal passes through it more quickly.</p>
 <table class="stage2-table"><thead><tr><th>Setting</th><th>Both off<br>(% of cycle)</th><th>Time per crossing<br>(µs)</th><th>OUT at 180°<br>(V)</th></tr></thead><tbody>${widths.map((p,i)=>'<tr><th scope="row">'+p+'</th>'+['off percentage','time per crossing','OUT at 180'].map((m,j)=>'<td>'+field('cross'+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')}</tbody></table>
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',3)}${tick(3,'I can explain this result in my own words.')}</div>
 ${Object.keys(v).some(k=>/^m[0-2][0-2]$/.test(k)&&v[k])?'<details><summary>Previous Stage 02 entries (Edition 1.0)</summary><p>Original table entries are retained:</p><pre>'+esc([0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('\\n'))+'</pre></details>':''}
 <div class="bar"><button onclick="window.print()">Print revised Stage 02</button><a href="book.html#chapter-2">Read Chapter 2</a><a href="experiment-01.html#spice">Optional LTspice practical</a><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===3){
 const lab='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-02.html#setup';
 const presets=['Class B · no bias (0.00 V)','Under-biased (1.20 V)','Class AB · nominal (1.40 V)','Too much bias (1.60 V)'];
 const readings=['NPN / PNP at 0° (mA)','Idle device current (mA each)','Idle power · pair (W)','Illustrative harmonics (%)','Central trace shape'];
 return `<section class="stage3"><div class="badge">W&amp;F 35 · Stage 03 / 13 · Revised trial 1.3</div>
 <h2>Crossover and Class AB</h2><p class="question">${esc(d.q)}</p>
 <p>${esc(d.intro)}</p>
 <div class="path" aria-label="Simplified amplifier map, output pair highlighted"><span>Signal input</span> → <span>Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span class="on">Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption"><strong>Figure 1.</strong> We are still investigating the output pair. <a href="architecture.html#output">View the full amplifier map</a>. The bias circuit itself will be investigated later.</p>
 <h3>1. Set up the Class AB experiment</h3>
 <p>Open <a href="${lab}">Experiment 02 · The Class AB Output Stage</a>. This is workbook Stage 03, not Experiment 03. Find <strong>1 · Set up the experiment</strong> and click <strong>Class B · no bias</strong> (1), not Reset controls.</p>
 <p class="stage1-url">${lab}</p>
 <figure class="calculator-figure stage3-setup"><img src="guide/stage03-setup.svg" alt="Actual Class AB experiment setup showing Class B preset with zero base bias, 2 V peak, 25 degrees, 0.22 ohm resistors, 8 ohm load and tracking off."><figcaption><strong>Figure 2.</strong> Start here. These are the settings for the Class B baseline.</figcaption></figure>
 <ol class="callout-key"><li>Four bias presets to compare</li><li>Base-to-base bias (changes with preset)</li><li>Driver-centre signal: 2 V peak</li><li>Junction temperature: 25 °C</li><li>Emitter resistor: 0.22 Ω each</li><li>Resistive load: 8 Ω</li><li>Temperature tracking: unchecked</li></ol>
 <p>Leave settings 3–7 unchanged throughout. The preset buttons set them automatically. The 2 V peak signal is applied to the model driver centre, not the input of the complete 35 W amplifier.</p>
 <div class="stage3-page2"><h3>2. Find the crossover and current readings</h3>
 <p>In <a href="experiment-02.html#transistor-currents">2 · Follow the transistor currents</a>, pause animation if running and move the phase slider to <b>0°</b> (8). Observe the NPN/PNP status (9) and read the two currents (10). In <a href="experiment-02.html#crossover">4 · Magnifying the crossover region</a>, the orange line is actual output versus instantaneous drive; the dashed line is ideal. Examine the centre (11), where drive is zero.</p>
 <figure class="calculator-figure stage3-result"><img src="guide/stage03-classb.svg" alt="Class B at zero degrees with both transistors off, orange transfer curve flat through zero and idle current zero."><figcaption><strong>Figure 3.</strong> Class B: both devices off at zero. The flat section of the orange line is the dead band.</figcaption></figure>
 <figure class="calculator-figure stage3-result"><img src="guide/stage03-classab.svg" alt="Nominal Class AB at zero degrees; both devices conducting and the orange transfer curve is nearly straight."><figcaption><strong>Figure 4.</strong> Nominal Class AB: both devices conducting at zero; the transfer curve is nearly straight. Figures 3–4 show selected panels from the same simulator.</figcaption></figure>
 <ol class="callout-key" start="8"><li>Phase slider: 0°</li><li>NPN / PNP conduction status</li><li>Instantaneous current in each device</li><li>Transfer curve near zero (orange)</li><li>Idle device current (each)</li><li>Idle power · transistor pair</li><li>Illustrative harmonics 2–9</li></ol></div>
 <div class="stage3-page3"><h3>3. Make a controlled comparison</h3>
 <p>Read boxes 12–14 in <a href="experiment-02.html#model-measurements">5 · Measurements from the model</a>. These show the standing current, the heat dissipated by the two transistors at idle, and a model harmonic percentage. Do not confuse idle power with average heating while a signal is applied.</p>
 <p><b>Class B:</b> Return to the first preset and record row 1. <b>Under-biased:</b> click the second preset and record row 2. <b>Class AB · nominal:</b> click the third preset and record row 3. Check the phase is 0° each time. Does the flat part shrink? At nominal bias, briefly move the cursor to 90° and 270° to examine which device supplies the greater current; return to 0°.</p>
 ${tick(0,d.tasks[0])}
 ${tick(1,d.tasks[1])}
 <p><b>Too much bias:</b> click the fourth preset and record row 4. Keep the same settings. Compare idle power and harmonic percentage with nominal Class AB. Does improving the trace justify the extra heat?</p>
 ${tick(2,d.tasks[2])}
 <table class="stage3-table"><thead><tr><th>Preset / base bias</th><th>NPN / PNP at 0° (mA)</th><th>Idle device current (mA each)</th><th>Idle pair power (W)</th><th>Model harmonics (%)</th><th>Central trace shape</th></tr></thead><tbody>${presets.map((p,i)=>'<tr><th scope="row">'+p+'</th>'+readings.map((m,j)=>'<td>'+field('bias'+i+j,p+' '+m,2)+'</td>').join('')+'</tr>').join('')}</tbody></table>
 <p class="mapcaption">Use words such as flat, narrower flat section or nearly straight for the trace shape. Model harmonics are illustrative, not measured THD, and are not directly comparable with the finished amplifier’s distortion target.</p>
 <div class="review"><h3>My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',4)}${tick(3,'I can explain the trade-off between crossover distortion and standing current.')}</div>
 <p><b>Important:</b> These are idealised browser experiments, not actual hardware bias settings. The real bias voltage, safe quiescent current and thermal stability remain to be designed and verified. Stage 04 will investigate output transistor selection and Stage 06 will return to thermal bias control.</p>
 ${Object.keys(v).some(k=>/^m[0-2][0-2]$/.test(k)&&v[k])?'<details><summary>Previous Stage 03 entries (Edition 1.0)</summary><p>Original table entries are retained:</p><pre>'+esc([0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('\\n'))+'</pre></details>':''}
 <div class="bar"><button onclick="window.print()">Print revised Stage 03</button><a href="book.html#chapter-2">Read Chapter 2</a><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===4){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-03.html';
 const table=(key,labels,cols)=>'<table class="stage4-table"><thead><tr><th>Condition</th>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 return `<section class="stage4"><div class="badge">W&amp;F 35 · Stage 04 / 13 · Revised trial 1.4</div>
 <h2>Choosing output transistors</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Simplified amplifier map, output pair highlighted"><span>Signal input</span> → <span>Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span class="on">Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption"><strong>Figure 1.</strong> We are choosing the devices in the output pair. <a href="architecture.html#output">View the full amplifier map</a>.</p>
 <h3>1. Does maximum heating occur at 35 W?</h3>
 <p>Open <a href="${base}#requirements">Experiment 03 · Output Requirements Calculator</a>, heading <strong>How hard must the output stage work?</strong> This is Stage 04 of the workbook, not Experiment 04. Ctrl+click the laboratory link to open it in a separate tab. Keep that tab open, and scroll to the numbered sections within it to preserve settings. The section links are locators; if you reopen the laboratory, check and reapply the specified settings.</p><p class="stage1-url">${base}#requirements</p>
 <p>Click <b>Restore design</b> (1): confirm 30 V per rail, 8 Ω, 35 W. Predict whether reducing the output power increases or decreases the transistor heat. Record the three readings in the first row. Now click <b>Find maximum heating</b> (2). Record the second row and compare the two.</p>
 <figure class="calculator-figure stage4-figure"><img src="guide/stage04-heat.svg" alt="Actual calculator at 30 V per rail, 8 ohms and maximum heating of 11.40 W at 22.80 W output."><figcaption><strong>Figure 2.</strong> The calculator at maximum heating, with the gold and white markers coincident.</figcaption></figure>
 <ol class="callout-key"><li>Restore design (resets sliders)</li><li>Find maximum heating</li><li>Gold point: maximum average heat</li><li>Off-state VCE (volts)</li><li>Heat per device (watts)</li><li>Peak load current (amps)</li></ol>
 ${table('heat',['Full design output','Maximum resistive heating'],['Resistive output (W)','Peak current (A)','Off-state VCE (V)','Heat per device (W)'])}
 <p>Explain the result: low output means little current; near the rail, the conducting transistor drops less voltage. The largest average dissipation lies between them. The model omits idle bias heat and real circuit voltage drops.</p>
 ${tick(0,d.tasks[0])}
 <div class="stage4-page"><h3>2. Read the candidate transistors' ratings</h3>
 <p>Click <b>Restore design</b> again before leaving section 1. Open <a href="${base}#sheets">02 · The parts drawer — Compare five complementary pairs</a>. For a controlled comparison use <b>TIP41C / TIP42C</b> and <b>NJW0281G / NJW0302G</b>. These are investigation candidates, not approved components. Click each pair's green button (7), then use its data-sheet link (12).</p>
 <figure class="calculator-figure stage4-figure"><img src="guide/stage04-parts.svg" alt="Actual device comparison table with five candidate complementary pairs and NJW pair selected."><figcaption><strong>Figure 3.</strong> The parts drawer, showing five candidates and their model ratings.</figcaption></figure>
 <ol class="callout-key" start="7"><li>Click a candidate pair to select it</li><li>VCEO: collector-emitter voltage rating</li><li>IC: collector current rating</li><li>Power rating at case temperature 25 °C</li><li>θJC: junction-to-case thermal resistance (°C/W)</li><li>Manufacturer data-sheet links</li></ol>
 ${table('part',['TIP41C / TIP42C','NJW0281G / NJW0302G'],['VCEO (V)','IC (A)','Rated power (W)','θJC (°C/W)'])}
 <p>Compare the VCEO and IC magnitudes with the full-output readings from investigation 1. Check both polarities in the manufacturer's data sheet; ratings may depend on case temperature and test conditions. A 150 W transistor is not automatically suitable for a 35 W amplifier. The limiting voltage, current and power ratings cannot simply be combined.</p>
 <div class="review"><h3>Ratings evidence</h3><p>Record the data-sheet names or revisions you checked, any differences between the two polarities, and the conditions for the power rating. If you cannot verify a rating, write what is missing.</p>${field('ratingEvidence','Manufacturer ratings evidence',3)}</div>
 </div><div class="stage4-page"><h3>3. Explore simultaneous voltage and current</h3>
 <p>With 35 W resistive setting, ±30 V and 8 Ω unchanged, select the NJW pair in section 2. Open <a href="${base}#soa-analysis">03 · Safe operating area — What changes with a loudspeaker?</a>. A real loudspeaker can store and return energy, so its current need not be in phase with voltage. SOA (safe operating area) describes allowed combinations of transistor voltage and current.</p>
 <figure class="calculator-figure stage4-figure"><img src="guide/stage04-soa.svg" alt="Actual SOA model for the NJW pair with 45 degrees lag, 90 degree probe, 25 degree case, green trajectory and gold thermal ceiling."><figcaption><strong>Figure 4.</strong> The NJW pair at 45° lag. Its green trajectory is not a manufacturer's SOA boundary.</figcaption></figure>
 <ol class="callout-key" start="13"><li>Resistor / 45° lag buttons</li><li>Current-phase probe</li><li>SOA case temperature (not ambient)</li><li>Green conducting-device trajectory</li><li>Gold model thermal ceiling</li><li>Real load power</li><li>Average per device</li><li>Peak instantaneous transistor power</li></ol>
 <p>Click <b>Resistor</b> (13), set the current phase (14) to 135°, and keep case temperature at 25 °C. Read the probe's voltage and current below the buttons plus boxes 18–20. Record row 1. Click <b>45° lag</b>, keep the probe at 135°, and record row 2. The voltage swing is unchanged: real load power falls but transistor heating rises.</p>
 ${table('soa',['Resistor · 0° lag','45° lag'],['Probe VCE (V)','Probe IC (A)','Real load (W)','Average each (W)','Peak instantaneous (W)'])}
 <p><b>The gold ceiling is only a simplified heat limit, not a verified SOA.</b> At the NJW data sheet link in section 2, find the SOA graph. Note its temperature, DC or pulse condition, and whether your 135° voltage/current point lies within the applicable curve. If the evidence is unsuitable or incomplete, record “unverified.” Check the entire trajectory and both polarities before a real design. Do not use a single pulse rating to prove continuous operation.</p>
 <p>Optional: open <b>Overlay a manufacturer's SOA curve</b> and enter positive voltage/current points read from one clearly identified curve. Do not invent points or extrapolate. A curve at 25 °C is not proof of safe operation at a hotter case.</p>
 ${field('soaEvidence','SOA source, curve conditions, finding and limitations',3)}
 ${tick(1,d.tasks[1])}
 </div><div class="stage4-page"><h3>4. Estimate a shared heatsink requirement</h3>
 <p>Keep the 35 W voltage swing and 45° lag. With the NJW pair selected, open <a href="${base}#cooling">04 · Thermal design — One heatsink, two heat sources</a>. Set Ambient to 35 °C, Sink to air to 2 °C/W and Case to sink to 0.5 °C/W. These are assumptions for one channel and two transistor heat sources. Our exercise junction temperature target is 110 °C (not a manufacturer absolute rating).</p>
 <figure class="calculator-figure stage4-figure"><img src="guide/stage04-cool.svg" alt="Actual thermal design panel for NJW pair, 35 degree ambient, 2 degrees per watt heatsink and 0.5 degree interface, junction temperature 119.6 degrees."><figcaption><strong>Figure 5.</strong> Initial thermal conditions at 45° lag, before improving the heatsink.</figcaption></figure>
 <ol class="callout-key" start="21"><li>Ambient temperature (°C)</li><li>Sink-to-air resistance (°C/W)</li><li>Case-to-sink resistance (°C/W)</li><li>Sink temperature</li><li>Case temperature</li><li>Junction temperature</li><li>Model limit for sink-to-air resistance</li><li>Use this case temperature in the SOA plot</li></ol>
 <p>Record the first row. Reduce Sink to air to 1.5 °C/W (a lower value is better cooling) and record row 2. Switch to TIP41C / TIP42C in the parts drawer without resetting other controls; record row 3. Compare both junction temperatures with 110 °C. Restore the NJW pair, click the case-temperature button (28) and observe the changed gold SOA ceiling. This does not temperature-correct the manufacturer curve.</p>
 ${table('cool',['NJW · 2 °C/W sink','NJW · 1.5 °C/W sink','TIP41C · 1.5 °C/W sink'],['Sink (°C)','Case (°C)','Junction (°C)','Model max sink (°C/W)'])}
 <p>The exercise does not include Class AB idle heat, unequal devices, other heat sources or real enclosure airflow. It is not a final heatsink specification.</p>
 ${tick(2,d.tasks[2])}
 </div><div class="stage4-page"><h3>5. My engineering recommendation</h3>
 <p>Refer to your measurements and the data-sheet evidence. The aim is to nominate a candidate pair for further investigation, not to declare a production device safe. Stage 05 will examine the driver requirements; Stage 06 will investigate bias and thermal tracking.</p>
 <div class="review"><h3>My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Engineering recommendation and remaining checks',8)}${tick(3,'I can explain why a transistor power rating alone is insufficient.')}</div>
 <p><b>Before practical construction:</b> verify both polarities, gain near peak current, repetitive SOA at actual case temperature, thermal mounting, supply tolerance, protection and actual measurements. This workbook is a browser study; it does not authorise a powered hardware trial.</p>
 ${Object.keys(v).some(k=>/^m[0-2][0-2]$/.test(k)&&v[k])?'<details><summary>Previous Stage 04 entries (Edition 1.0)</summary><p>Original table entries are retained:</p><pre>'+esc([0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('\\n'))+'</pre></details>':''}
 <div class="bar"><button onclick="window.print()">Print revised Stage 04</button><a href="book.html#chapter-10">Read Chapter 10</a><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===5){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-03.html';
 const table=(key,labels,cols)=>'<table class="stage5-table"><thead><tr><th>Condition</th>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 return `<section class="stage5"><div class="badge">W&amp;F 35 · Stage 05 / 13 · Revised trial 1.5</div>
 <h2>Driving the output bases</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Simplified amplifier map, drivers and output pair highlighted"><span>Signal input</span> → <span>Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span class="on">Drivers</span> → <span class="on">Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption"><strong>Figure 1.</strong> We are working backwards from the output pair to its drivers. <a href="architecture.html">View the full amplifier map.</a></p>
 <h3>1. Predict the current demand</h3>
 <p>Stage 01 established that 35 W into 8 Ω needs about 2.96 A peak. For this exercise assume the output transistor's collector current is approximately the load current. The current gain hFE (also called β) is the ratio of collector current to base current. It is not the voltage gain.</p>
 <div class="formula-grid"><div><b>Output transistor base current</b><br>I<sub>B</sub> ≈ I<sub>pk</sub> ÷ h<sub>FE</sub></div><div><b>Convert amperes to milliamperes</b><br>I<sub>B</sub> (mA) ≈ 1000 × 2.96 ÷ h<sub>FE</sub></div></div>
 <p>Use your calculator to fill the prediction column at assumed gains 60, 30 and 15. Leave the last two columns blank until you use the laboratory. The output peak current is held constant at full design output.</p>
 ${table('gain',['60','30','15'],['My prediction (mA)','Model required (mA)','100 mA available: margin or shortfall (mA)'])}
 ${tick(0,d.tasks[0])}
 <h3>2. Open the correct laboratory</h3>
 <p>Ctrl+click <a href="${base}#requirements">Experiment 03 · Output Requirements Calculator</a> to open a separate lab tab. Click <b>Restore design</b> and confirm each rail 30 V, load 8 Ω, resistive output 35 W. Scroll in the same lab tab to section <b>02 · The parts drawer</b> and select TIP41C / TIP42C. Then scroll to <a href="${base}#drivers">05 · Driver stage — Can the driver supply the base current?</a>. Keep the tab open; the section links are locators. If you reopen the laboratory, reapply the conditions.</p>
 <p class="stage1-url">${base}#drivers</p>
 <figure class="calculator-figure stage5-figure"><img src="guide/stage05-gain30.svg" alt="Actual driver calculator at gain 30 and 100 mA available, with 98.6 mA required and 1.4 mA remaining."><figcaption><strong>Figure 2.</strong> The driver calculator at gain 30. The available 100 mA is an illustrative budget, not a measurement of our real driver.</figcaption></figure>
 <ol class="callout-key"><li>Assumed current gain (hFE)</li><li>Available peak base current (mA)</li><li>Try the selected data-sheet gain</li><li>Required peak current and margin/shortfall</li></ol>
 <div class="stage5-page"><h3>3. Compare different gains and candidates</h3>
 <p>Keep Available peak base current (2) at 100 mA. Move the Assumed current gain slider (1) to 60, 30 and 15 in turn (use arrow keys for fine adjustment). At each setting read the required mA and remaining current or shortfall in box 4. Complete the last two columns on page 1. Slight differences from your hand calculations arise from using rounded 2.96 A.</p>
 <figure class="calculator-figure stage5-figure"><img src="guide/stage05-gain15.svg" alt="Actual driver calculator at gain 15 with 100 mA available; 197.2 mA required, 97.2 mA shortfall."><figcaption><strong>Figure 3.</strong> At gain 15 the model reports a large shortfall. We have not changed the loudspeaker, output level or supply rails.</figcaption></figure>
 <p>Now compare the two investigation candidates used in Stage 04. In <a href="${base}#sheets">02 · The parts drawer</a>, select TIP41C / TIP42C. Return to section 05 and click <b>Try the selected data-sheet gain</b> (3). Read the gain, its specified collector current and VCE test point, and the estimated base current. Repeat with NJW0281G / NJW0302G. Keep all other settings unchanged.</p>
 ${table('device',['TIP41C / TIP42C','NJW0281G / NJW0302G'],['Min. gain used','Test IC (A)','Test VCE (V)','Model required base (mA)'])}
 <p>Use the data-sheet links in the parts drawer to verify the information for both polarities. The simulator uses one specified test point per pair; it does not establish gain at every current, voltage or temperature. A low assumed gain is a useful stress test but is not a guaranteed minimum in all conditions.</p>
 <div class="review"><h3>My comparison</h3><p>Which gains fit inside the 100 mA model budget? Why is a small remaining current not a comfortable design margin? Record any data-sheet conditions or mismatches you found.</p>${field('compareEvidence','Comparison and data-sheet evidence',3)}</div>
 ${tick(1,d.tasks[1])}
 </div><div class="stage5-page"><h3>4. Follow the actual driver circuit</h3>
 <p>Open <a href="architecture.html#revision-c">WF35-01 · Experimental Revision C</a>. The crop below shows both emitter-follower drivers and the output transistors. The supply, bias and feedback wiring continues beyond the cropped area; use the full drawing to locate it.</p>
 <figure class="calculator-figure stage5-circuit"><img src="guide/stage05-circuit.svg" alt="Cropped actual Revision C schematic showing QDU and QOUTU NPN on upper side, QDD and QOUTD PNP lower side, BOUTU and BOUTD signals, REU and RED and 8 ohm loudspeaker."><figcaption><strong>Figure 4.</strong> Actual experimental Revision C, cropped around the driver/output section. Generic components; simulation only.</figcaption></figure>
 <ol class="callout-key" start="5"><li>QDU: upper NPN driver</li><li>QOUTU: upper NPN output transistor</li><li>QDD: lower PNP driver</li><li>QOUTD: lower PNP output transistor</li><li>BOUTU: upper driver's emitter to output base</li><li>BOUTD: lower driver's emitter to output base</li><li>Output and 8 Ω load</li></ol>
 <p>Trace from QDU base, through its base-emitter junction and then QOUTU base-emitter junction, to REU and OUT. Trace the equivalent lower path through QDD, QOUTD, RED and OUT. Which output transistor supplies positive load current? Which sinks negative current? Count the base-emitter junctions in each path and in total between the two driver bases.</p>
 ${table('path',['Upper (NPN)','Lower (PNP)'],['Driver reference','Output reference','Junction count per path'])}
 <p>Total junction count between driver bases:</p>${field('junctions','Total junction count',1)}
 <p>Because a driver is an emitter follower, its emitter can supply a much larger current than its base requires. If the output transistor needs 98.6 mA of base current, assume the driver emitter current is approximately 98.6 mA. For a driver gain β<sub>D</sub>, its base current is approximately I<sub>E</sub> ÷ (β<sub>D</sub> + 1).</p>
 ${table('driver',['Driver gain 50','Driver gain 25'],['Estimated driver base current (mA)'])}
 <p>These are first-order estimates. A real driver must also withstand voltage and dissipation, and the VAS and bias network must supply or sink the necessary current. We have not selected physical driver transistors.</p>
 </div><div class="stage5-page"><h3>5. Why does the bias circuit need to change?</h3>
 <p>In Stage 03 the isolated Class AB pair had two base-emitter junctions. The actual driver/output arrangement shown in Figure 4 has two junctions in each half. Calculate the illustrative base-to-base voltage for four <b>0.65 V</b> junctions and a standing output current of <b>50 mA</b> through two <b>0.22 Ω</b> emitter resistors.</p>
 <div class="formula-grid"><div><b>Illustrative bias spread</b><br>V<sub>bias</sub> ≈ 4 × V<sub>BE</sub> + 2 × I<sub>Q</sub> × R<sub>E</sub></div><div><b>Use amps</b><br>50 mA = 0.050 A</div></div>
 <p>My calculated base-to-base voltage (V):</p>${field('biasEstimate','Illustrative base-to-base voltage',1)}
 <p>This is an educational calculation, not a setting for real hardware. VBE varies with device current, temperature and component spread. Stage 06 will investigate the VBE multiplier and thermal tracking.</p>
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Engineering explanation and remaining checks',6)}${tick(3,'I can explain why the output pair needs drivers and how the drivers affect bias.')}</div>
 <h3>Optional extension — LTspice</h3><p><a href="${base}#spice">Experiment 03 · LTspice bench — Measure the gain of a real device model</a> provides a separate simulated test at |VCE| = 5 V using manufacturer's models. If LTspice and the models are available, compare collector-to-base current gain at 1 A and approximately 2.96 A, at 25 °C and 75 °C, for both polarities. Record model identification and limits. This is not a complete amplifier or a hardware test, and it is not required to finish Stage 05.</p>
 ${Object.keys(v).some(k=>/^m[0-2][0-2]$/.test(k)&&v[k])?'<details><summary>Previous Stage 05 entries (Edition 1.0)</summary><p>Original table entries are retained:</p><pre>'+esc([0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('\\n'))+'</pre></details>':''}
 <div class="bar"><button onclick="window.print()">Print revised Stage 05</button><a href="book.html#chapter-3">Read Chapter 3</a><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===6){
 const b='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-02b.html',c='https://astralrandd.github.io/Astral-HiFi-Amplifier/experiment-02c.html';
 const table=(key,labels,cols)=>'<table class="stage6-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(name,caption,alt,extra='')=>'<figure class="calculator-figure stage6-figure '+extra+'"><img src="guide/stage06-'+name+'.svg" alt="'+esc(alt)+'"><figcaption>'+caption+'</figcaption></figure>';
 return `<section class="stage6"><div class="badge">W&amp;F 35 · Stage 06 / 13 · Revised trial 1.6</div>
 <h2>Bias and thermal tracking</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Amplifier signal path, drivers and output pair highlighted"><span>Signal input</span> → <span>Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span class="on">Drivers</span> → <span class="on">Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption">The bias network sets the voltage between the driver bases; it is not a separate series block in the signal path. <a href="architecture.html">Open the complete amplifier map.</a></p>
 <h3>1. Investigate an isolated VBE multiplier</h3>
 <p>From Stage 05, four junctions at 0.65 V each plus two 0.22 Ω emitter resistors carrying 50 mA suggest 2.622 V. For two junctions, predict the spread in the same way. The isolated multiplier approximates V<sub>spread</sub> = V<sub>BE</sub> × (1 + R<sub>upper</sub>/R<sub>lower</sub>), ignoring base current.</p>
 <p>Ctrl+click <a href="${b}#bench-controls">Experiment 02B · Bench controls</a> to open a lab tab. At the top select <b>8 · W&amp;F 35</b>. Check VBE multiplier, Drivers + output pair, 0 V input, 25 °C, tracking checked and 8 °C/W. Set Upper trim to 34 Ω using the slider or arrow keys.</p><p class="stage1-url">${b}#bench-controls</p>
 ${fig('isolated','<b>Figure 1.</b> Actual 02B bench at the four-junction trial setting.','Bench controls at 34 ohms, zero input and 25 degrees, showing 2.622 V spread and 50.0 mA standing current.')}
 <p class="callout-key"><span>1 · Bias source and output stage</span><span>2 · Upper trim</span><span>3 · Input peak</span><span>4 · Temperature and tracking</span><span>5 · Spread and idle current</span><span>6 · Idle pair power</span><span>7 · One emitter resistor drop</span></p>
 <div class="stage6-page"><h3>2. Compare two and four junctions</h3>
 <p>Keep Upper trim at 34 Ω; select Single pair, record the readings, then Drivers + output pair and record again. Leave the latter selected for the warm-up exercise. The model adjusts the fixed upper resistor for the selected topology.</p>
 ${table('spread',['Single pair (2 junctions)','Drivers + output pair (4 junctions)'],['Predicted spread (V)','Spread (V)','Idle current (mA)','Idle pair (W)','One resistor (mV)'])}
 <p>Check the measured resistor voltage using I = V / 0.22 Ω. At idle, approximately 11 mV across one resistor indicates 50 mA in that branch; do not add the two branch currents. With zero input, the dash for THD means no measurement, not zero distortion.</p>
 ${tick(0,d.tasks[0])}
 <h3>3. Find the bias network in Revision B</h3>
 ${fig('circuit','<b>Figure 2.</b> Extract from the actual experimental Revision B schematic. The later Revision C retains the multiplier but changes the VAS feed.','Revision B schematic detail: RCB, QBIAS, RFIX and RV1 between BU and VAS.','stage6-circuit')}
 <p class="callout-key"><span>7 · BU, upper driver base</span><span>8 · RCB (2.7 kΩ)</span><span>9 · QBIAS transistor</span><span>10 · RFIX (1 kΩ)</span><span>11 · RV1 (0–250 Ω)</span><span>12 · VAS, lower driver base</span><span>13 · RCVAS feed</span></p>
 <p>In 02B the trim is in the <b>upper</b> leg; increasing it increases spread. In Revision B RV1 is in the <b>lower</b> leg, so increasing RV1 reduces spread: V<sub>spread</sub> ≈ V<sub>BE</sub> × (1 + 2700/(1000 + RV1)). Real base currents and loading change this estimate.</p>
 </div>
 <div class="stage6-page"><h3>4. Set the standing current in the loaded amplifier</h3>
 <p>Ctrl+click <a href="${c}#bench">Experiment 02C · Set the standing current</a>. Click <b>Reset bench</b>. This is the loaded Revision B simulation, not the final amplifier. All devices begin at 27 °C; the four meters show DC without a signal.</p><p class="stage1-url">${c}#bench</p>
 ${fig('loaded','<b>Figure 3.</b> Actual 02C at 70 Ω, intact wiper.','Loaded bench with RV1 at 70 ohms and readings of 2.559 V spread, 50.9 mA, minus 33 mV offset and 9.585 mA feed.')}
 <p class="callout-key"><span>15 · RV1 presets and reset</span><span>16 · Lift the wiper contact</span><span>17 · BU to VAS spread</span><span>18 · Mean idle current</span><span>19 · OUT offset</span><span>20 · RCVAS current</span></p>
 <p>Click <b>250 Ω · Less bias</b>. Record the four meters below. Click <b>70 Ω · Trial</b> and repeat. At 70 Ω check <b>Lift the wiper contact</b>, record the result, then uncheck it and verify the 70 Ω setting returns. If the track and end connections remain intact, loss of wiper contact inserts the full track. Other failures can behave differently.</p>
 ${table('loaded',['250 Ω, intact','70 Ω, intact','70 Ω, wiper lifted'],['BU–VAS (V)','Mean idle (mA)','OUT offset (mV)','RCVAS (mA)'])}
 <p>The idle meter averages the two branch currents; the DC offset explains why they differ. The displayed first estimate neglects loading and need not equal BU–VAS.</p>
 <p>Predict what happens to the bias spread if the wiper loses contact; explain why this is not proof that every failure is safe.</p>${field('trace','Wiper prediction and explanation',3)}
 </div>
 <div class="stage6-page"><h3>5. Look for crossover distortion</h3>
 <p>Keep the wiper intact. Scroll within the same 02C tab to <a href="${c}#crossover-error">2 · Look for crossover distortion</a>. Under Input at 1 kHz choose <b>40 mV peak · near crossover</b>. Compare 250 Ω and 70 Ω using the presets above; return to this graph after each adjustment.</p>
 ${fig('error','<b>Figure 4.</b> Actual 02C at 70 Ω. The left plot is the residual after removing the fundamental and DC offset, not the entire output waveform.','Residual waveform and THD against standing current, showing 0.0067 percent at 70 ohms.')}
 <p class="callout-key"><span>21 · Input amplitude selector</span><span>22 · Output error (check vertical scale)</span><span>23 · THD H2–H10</span></p>
 ${table('thd',['250 Ω','70 Ω'],['THD H2–H10 (%)','Largest residual deviation (mV)','Describe the residual near handover'])}
 <p>Compare the numbers rather than the apparent waveform height: the error graph rescales automatically. Which setting reduces the crossover error? Is it necessarily the best bias if the amplifier heats up?</p>${field('distortion','Distortion versus idle current explanation',3)}
 ${tick(1,d.tasks[1])}
 </div>
 <div class="stage6-page"><h3>6. What if the junctions get hot?</h3>
 <p>In the same 02C tab scroll to <a href="${c}#heat">3 · What if the heatsink gets hot?</a>. Click <b>Repeat the 77 °C trial at 70 Ω</b>. It selects 70 Ω, four junctions at 77 °C and a cold QBIAS. First set Four transistor junctions to 27 °C; record the baseline. Then set 77 °C and select each QBIAS temperature option in turn. Record the notice's mean idle current and rough output-pair dissipation.</p>
 ${fig('heat','<b>Figure 5.</b> The cold-sensor trial at 77 °C. White ring shows the selected point.','Temperature controls and current plot for cold sensor, half tracking and full tracking.')}
 <p class="callout-key"><span>24 · Four transistor junctions</span><span>25 · QBIAS temperature</span><span>26 · Current and estimated pair heat</span><span>27 · Repeat 77 °C trial</span><span>28 · Three tracking curves</span></p>
 ${table('thermal',['27 °C, room-temperature sensor','77 °C, stays at room temp','77 °C, follows half rise','77 °C, follows full rise'],['QBIAS (°C)','Mean idle (mA)','Estimated pair heat (W)'])}
 <p>At constant spread, warmer junctions generally need less VBE at a given current, so the current rises. QBIAS tracking reduces the spread as it warms. Even full tracking is imperfect in this loaded model. These are imposed DC temperatures, not a time simulation; the input pair and VAS stay at 27 °C.</p>
 </div>
 <div class="stage6-page"><h3>7. See whether cooling catches up over time</h3>
 <p>Return to 02B at <a href="${b}#bench-controls">Bench controls</a>. Restore the four-junction trial: multiplier, drivers + output pair, upper trim 34 Ω, input 0 V, 25 °C, tracking checked, Thermal resistance 8 °C/W. Scroll to <a href="${b}#warm-up">Ten minutes with the input shorted</a>. Both curves start at 25 °C; the checkbox selects the highlighted result, not whether the other curve is calculated. Read both end conditions. Change Thermal resistance to 2 °C/W and repeat; no need to wait ten minutes.</p>
 ${fig('warm','<b>Figure 6.</b> 02B time-dependent educational model at 8 °C/W. Mint = coupled; gold dashed = uncoupled.','Time plot with coupled current near 50 mA and uncoupled current rising until a model cutoff.')}
 <p class="callout-key"><span>29 · Current against time</span><span>30 · Coupled result</span><span>31 · Uncoupled result</span></p>
 ${table('warm',['8 °C/W coupled','8 °C/W uncoupled','2 °C/W coupled','2 °C/W uncoupled'],['Final current (mA)','Final temp (°C)','Time (s)','Model limit reached?'])}
 <p>Higher current produces heat; warmer output junctions can then draw still more current. This positive feedback can cause thermal runaway. The model uses a single 24 J/K thermal mass, an 18 s sensor lag, and stops at 100 °C or 500 mA. Those are model cutoffs, not hardware safety limits.</p>
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>8. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',5)}${tick(3,'I can explain this result in my own words.')}</div>
 <p><b>Optional LTspice:</b> use <a href="${c}#spice">02C · SPICE exports</a> for room-temperature DC and transient comparisons. The hot curves are not exported by that control. These are simulation exercises; no live amplifier adjustment is specified.</p>
 <details><summary>Previous Edition 1.0 recorded entries (retained)</summary><table><thead><tr>${d.columns.map(t=>'<th>'+esc(t)+'</th>').join('')}</tr></thead><tbody>${[0,1,2].map(r=>'<tr>'+d.columns.map((t,j)=>'<td>'+field('m'+r+j,t+' row '+(r+1),2)+'</td>').join('')+'</tr>').join('')}</tbody></table></details>
 <div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===10){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',bench=base+'experiment-02d.html#bench',lab=base+'feedback-stability.html';
 const table=(key,labels,cols)=>'<table class="stage10-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(name,cap,alt,extra='')=>'<figure class="calculator-figure stage10-figure '+extra+'"><img src="guide/stage10-'+name+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage10"><div class="badge">W&amp;F 35 · Stage 10 / 13 · Revised trial 1.7</div>
 <h2>Feedback and stability</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Amplifier map with feedback path from output to differential input"><span>Signal input</span> → <span>Input pair</span> → <span>VAS</span> → <span>Drivers</span> → <span>Output pair</span> → <span>Load: 8 Ω</span></div>
 <div class="stage10-return">← Feedback: OUT → RF / RG → FB → QFB (input pair)</div>
 <p class="mapcaption">The return path samples OUT, not VAS. <a href="architecture.html#fb">Open the interactive amplifier map at Feedback.</a></p>
 <h3>1. Find the actual feedback components</h3>
 ${fig('divider','<b>Figure 1.</b> Two extracts from the actual Revision C drawing. Matching FB labels are connected even though the long wire is not drawn.','QFB input transistor and RF 24 kilohm, RG 1 kilohm divider at the output.','stage10-divider')}
 <p class="callout-key"><span>1 · FB at QFB</span><span>2 · RF, 24 kΩ from OUT to FB</span><span>3 · RG, 1 kΩ from FB to ground</span><span>4 · OUT, the load connection</span></p>
 <p>When OUT rises, FB rises. The error IN − FB falls, so the forward path is commanded to reduce the correction. With sufficiently large forward gain and appropriate phase the closed-loop gain tends to 1/β, where β is the returned fraction: RG/(RF + RG).</p>
 <h3>2. Calculate the predicted gain</h3><div class="formula-grid"><div><b>Feedback fraction and nominal gain</b><br>β = RG/(RF + RG)<br>G ≈ 1 + RF/RG</div><div><b>Input and gain in dB</b><br>V<sub>IN,pk</sub> ≈ V<sub>OUT,pk</sub>/G<br>G<sub>dB</sub> = 20 log<sub>10</sub>(G)</div></div>
 ${table('calc',['RF 24 kΩ, RG 1 kΩ','RF 16 kΩ, RG 1 kΩ (hypothetical)'],['β (fraction)','Gain (V/V)','Gain (dB)','Input at 23.66 V peak (V)'])}
 <p>Do not change the actual amplifier resistor values. This is a calculation only. The lower gain changes loop bandwidth and may change stability.</p>
 <div class="stage10-page"><h3>3. Open 02D and compare with Revision C</h3>
 <p>Ctrl+click <a href="${bench}">Experiment 02D · Where does the trouble start?</a> to open a separate tab. Select <b>C · Two PNPs</b> and <b>1 W</b>. Confirm the display is Output and fitted sine. Record the Input · peak and the two output peaks. Repeat at <b>35 W</b>. The bench adjusts the input for the requested power; do not use the 42 W overload setting.</p>
 <p class="stage1-url">${bench}</p>
 ${fig('bench','<b>Figure 2.</b> Actual 02D ngspice result for C at 35 W. The two output peaks are not exactly symmetric because of offset and distortion.','Revision C at 35 W, input peak 0.9495 V and output peaks -23.676 V and 23.624 V.')}
 <p class="callout-key"><span>1 · Select Revision C</span><span>2 · Power presets</span><span>3 · Input peak (V)</span><span>4 · Negative output peak (V)</span><span>5 · Positive output peak (V)</span><span>6 · Output waveform (1 kHz)</span></p>
 <p>Calculate the output amplitude from (positive peak − negative peak)/2. Divide by input peak to estimate gain; divide by 25 for the ideal feedback peak, ignoring base current and divider loading. This is an amplitude estimate, not a direct measurement of FB or open-loop gain.</p>
 ${table('measure',['1 W','35 W'],['Input peak (V)','Negative peak (V)','Positive peak (V)','Output amplitude (V)','Estimated gain (V/V)','Estimated FB peak (V)'])}
 <p>Compare with your 24 kΩ result. Why is the calculated gain close to, but not necessarily exactly, 25? Do not infer open-loop gain from these large-signal peaks.</p>${field('gainExplain','Explain measured versus nominal gain',3)}
 ${tick(0,d.tasks[0])}</div>
 <div class="stage10-page"><h3>4. Locate the compensation capacitor</h3>
 <p>Open <a href="architecture.html#revision-c">Revision C on the amplifier architecture page</a>. Find CCOMP between the base and collector of QVAS. Read <a href="book.html#chapter-8">Chapter 8 · Frequency response, compensation and stability</a>, especially 8.2 and 8.3.</p>
 ${fig('comp','<b>Figure 3.</b> Actual Revision C VAS detail. CCOMP is the provisional 150 pF collector-to-base capacitor, not a capacitor in the feedback divider.','VAS transistor QVAS with CCOMP 150 pF from C1 to VAS.','stage10-comp')}
 <p class="callout-key"><span>1 · C1, QVAS base node</span><span>2 · CCOMP · 150 pF</span><span>3 · VAS collector node</span><span>4 · QVAS transistor</span></p>
 <p>Through the Miller effect an inverting voltage amplifier can make this small capacitor appear much larger at its input. For an illustrative stage gain of −11, C<sub>effective</sub> ≈ CCOMP × (1 − A<sub>v</sub>). Calculate the effective capacitance in pF and nF.</p>${field('miller','Illustrative effective capacitance',2)}
 <h3>5. Why the sign of feedback depends on frequency</h3>
 <p>Transistor and circuit capacitances introduce poles: as frequency rises, forward gain falls and phase lags. Define the loop gain T = Aβ (negative feedback sign counted separately). At the frequency where |T| = 1 (0 dB), phase margin = 180° + phase of T.</p>
 ${table('predict',['Phase −120°','Phase −135°','Phase −175°'],['Predicted phase margin (°)','Which has more/less margin?'])}
 <p>180° of lag at unity can turn the intended correction into reinforcement. A flat closed-loop gain plot or a neat 1 kHz sine alone is not enough. The provisional 150 pF must be tested; its value does not establish any specific phase margin.</p>
 </div>
 <div class="stage10-page"><h3>6. Explore loop gain and phase margin</h3>
 <p>Ctrl+click <a href="${lab}#loop">Feedback and stability laboratory · Where does the loop cross unity?</a> to open the new teaching model. It holds A(0) = 600, β = 1/25 and the second pole at 20 kHz. Change the first pole using the three buttons. <b>This is a two-pole mathematical example, not a simulation of Revision C.</b> No particular pole setting represents 150 pF.</p>
 <p class="stage1-url">${lab}#loop</p>
 ${fig('loop','<b>Figure 4.</b> Actual teaching model at the middle pole setting. The gold ring on the magnitude graph locates 0 dB. At the same frequency on the phase graph it measures the remaining angle to −180°.','Two-pole model at 1 kHz first pole showing 17.87 kHz crossover, 51.4 degrees margin, 24 V/V DC closed-loop gain, 18.8 percent overshoot.')}
 <p class="callout-key"><span>1 · First pole presets</span><span>2 · Unity crossing frequency</span><span>3 · Phase margin</span><span>4 · DC closed-loop gain</span><span>5 · Step overshoot</span><span>6 · Loop magnitude graph</span><span>7 · Loop phase graph</span></p>
 <p>Click 250 Hz · lower pole; record the meters. Repeat at 1 kHz · middle pole and 4 kHz · higher pole. Read the phase at the ring on the phase graph, or work it out as phase margin − 180°.</p>
 ${table('loop',['250 Hz','1 kHz','4 kHz'],['Unity crossing (kHz)','Phase at crossing (°)','Phase margin (°)','DC closed-loop gain (V/V)'])}
 <p>Why does lowering the first pole affect the unity crossing and phase margin even though all three DC closed-loop gains agree?</p>${field('poleExplain','Effect of first-pole frequency',3)}
 ${tick(1,d.tasks[1])}</div>
 <div class="stage10-page"><h3>7. Observe the step response</h3>
 <p>Scroll down within the same teaching lab to <a href="${lab}#step">What happens after a small step?</a>. Compare the three first-pole settings. The time plot has a fixed horizontal scale, and the final value is always 100%. The gold marker identifies the first peak. It is an ideal linear small-step response, not 35 W operation.</p>
 ${fig('step','<b>Figure 5.</b> Step response of the same two-pole model for the middle pole setting.','Normalised step response with approximately 18.8 percent overshoot.')}
 <p class="callout-key"><span>1 · Normalised step trace and first peak</span><span>2 · Numerical overshoot result</span></p>
 ${table('step',['250 Hz','1 kHz','4 kHz'],['Peak (% of final)','Overshoot (%)','Describe ringing and settling'])}
 <p>Compare the phase margins on page 4 with the amount of overshoot and ringing. All three examples are stable; lower phase margin generally means poorer damping here, not a claim that a real amplifier with that margin is necessarily safe.</p>
 <h3>8. What tests do we still need?</h3>
 <p>Read Chapter 8.3–8.5. Specify what each of the following measures and what it <em>cannot</em> prove.</p>
 ${table('tests',['Closed-loop AC sweep','Loop gain / phase margin','Small-signal square-wave test'],['What to plot or measure','What is still unknown?'])}
 <p>For true loop gain, use a validated injection method that preserves DC bias and loading. Simply removing RF can saturate the amplifier. No phase-margin result for actual Revision C has yet been established.</p>
 </div>
 <div class="stage10-page"><h3>9. Optional circuit-level LTspice practical</h3>
 <p>These two study decks use the actual 02D Revision C generic transistor circuit with the intact feedback path, 8 Ω resistive load and provisional 150 pF capacitor. They are adapted from the existing 02D netlist; they have not yet been run or validated in LTspice.</p>
 <p><a href="guide/WF35-Stage10-RevC-AC.cir" download>Download Revision C · closed-loop AC sweep (.cir)</a><br><a href="guide/WF35-Stage10-RevC-Step.cir" download>Download Revision C · small-signal square wave (.cir)</a></p>
 <p>Open the AC file in LTspice, run it and plot <b>V(OUT)/V(IN)</b> (Bode magnitude and phase). Record gain at 20 Hz, 1 kHz and 20 kHz; find the upper −3 dB point relative to the midband gain if it appears within the sweep. AC analysis linearises about the operating point, so AC 1 is not a 1 V peak power test.</p>
 ${table('ac',['20 Hz','1 kHz','20 kHz','Upper −3 dB point'],['Magnitude (dB)','Phase (°)','Notes'])}
 <p>Open the step file and plot V(IN) and V(OUT). The input is ±20 mV with 1 µs rise/fall edges at 10 kHz. Inspect output corners for overshoot, ringing or sustained oscillation. If a suspicious waveform appears, repeat with a finer maximum time step. Keep the 8 Ω load unchanged for this exercise. Never open the loop or begin full-power reactive-load tests on physical hardware.</p>${field('spiceNotes','Optional LTspice results, including time step and observations',4)}
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>10. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',5)}${tick(3,'I can explain this result in my own words.')}</div>
 <details><summary>Previous Edition 1.0 recorded entries (retained)</summary><table><thead><tr>${d.columns.map(t=>'<th>'+esc(t)+'</th>').join('')}</tr></thead><tbody>${[0,1,2].map(r=>'<tr>'+d.columns.map((t,j)=>'<td>'+field('m'+r+j,t+' row '+(r+1),2)+'</td>').join('')+'</tr>').join('')}</tbody></table></details>
 <div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===7){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',lab=base+'experiment-02d.html';
 const table=(key,labels,cols)=>'<table class="stage7-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(n,cap,alt,extra='')=>'<figure class="calculator-figure stage7-figure '+extra+'"><img src="guide/stage07-'+n+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage7"><div class="badge">W&amp;F 35 · Stage 07 / 13 · Revised trial 1.8</div>
 <h2>The voltage amplifier</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Amplifier map highlighting voltage amplifier stage"><span>Signal input</span> → <span>Input pair</span> → <span class="on">Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span>Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption">We need voltage swing from the VAS and current gain from the drivers/output pair. <a href="architecture.html#vas">Open the complete amplifier map at VAS.</a></p>
 <h3>1. Understand the isolated VAS</h3>
 <p>Read <a href="book.html#chapter-3">Chapter 3.4 · Our first voltage amplifier</a>. An NPN common-emitter transistor increases collector current when its base voltage rises. The increased voltage drop across RC makes the collector voltage fall: the voltage gain is negative (inverting).</p>
 ${fig('isolated','<b>Figure 1.</b> Isolated SPICE 10 circuit reconstructed from Chapter 3.4 for this calculation. It has no bias spreader or driver load.','Common-emitter NPN VAS with 3 kΩ RC, 270 Ω RVE, ±30 V, input -26.7 V DC plus 0.2 V peak.','stage7-isolated')}
 <p class="callout-key"><span>1 · BASE</span><span>2 · Collector (VAS)</span><span>3 · Emitter (EVAS)</span></p>
 <div class="formula-grid"><div><b>DC approximation</b><br>V<sub>E</sub> ≈ V<sub>B</sub> − 0.65 V<br>I<sub>E</sub> ≈ (V<sub>E</sub> + 30 V)/270 Ω<br>V<sub>C</sub> ≈ 30 V − I<sub>E</sub> × 3000 Ω</div><div><b>Small-signal approximation</b><br>A<sub>v</sub> ≈ −3000/(270 + 2.6)<br>V<sub>out,pk</sub> ≈ |A<sub>v</sub>| × 0.2 V</div></div>
 ${table('isolated',['DC emitter voltage (V)','DC emitter current (mA)','DC collector voltage (V)','AC voltage gain (V/V, signed)','AC collector peak swing (V)'],['My prediction','Optional SPICE reading'])}
 <p>For DC assume VBE = 0.65 V and I<sub>C</sub> ≈ I<sub>E</sub>. For AC the 2.6 Ω is the approximate intrinsic emitter resistance at 10 mA. The simplified gain ignores loading and finite transistor current gain.</p>
 
 <div class="stage7-page"><h3>2. Trace the loaded Revision B current path</h3>
 <p>Open <a href="architecture.html#revision-b">the experimental Revision B drawing</a>. Find QVAS. In the complete amplifier, RCVAS feeds BU; the bias spreader sits between BU and VAS. Unlike the isolated circuit, VAS is no longer directly connected to RCVAS. The drivers take current from these nodes too.</p>
 ${fig('b','<b>Figure 2.</b> Actual Revision B schematic extract. The upper and lower driver base connections leave the drawing to the right.','Revision B collector feed, bias multiplier, QVAS, emitter resistor and compensation capacitor.','stage7-b')}
 <p class="callout-key"><span>1 · Positive rail (+30 V)</span><span>2 · RCVAS (3 kΩ)</span><span>3 · BU, upper driver base</span><span>4 · VAS, QVAS collector / lower driver base</span><span>5 · QVAS (NPN)</span><span>6 · RVE (270 Ω)</span><span>7 · C1, base signal from input pair</span><span>8 · Negative rail (−30 V)</span></p>
 <p>With no signal, trace the feed from +30 V to BU, through the bias network towards VAS, then QVAS and RVE to −30 V. Currents also branch into the drivers; the RCVAS current is not all QVAS collector current.</p>
 <p>Explain how QVAS produces an inverted voltage swing.</p>${field('trace','Explain how QVAS produces an inverted voltage swing',3)}
 <p><b>Optional simulation:</b> <a href="guide/WF35-Stage07-Isolated-VAS.cir" download>Download isolated VAS study netlist (.cir)</a> (adapted from Chapter 3.4; not yet run in LTspice). Plot V(BASE), V(VAS) and V(EVAS) in separate panes; subtract DC values when comparing AC amplitude and inversion. The <a href="https://astralcollege.org.uk/spice/lesson-10/">original SPICE 10 lesson</a> is an additional reference.</p>
 ${tick(0,d.tasks[0])}</div>
 <div class="stage7-page"><h3>3. Predict the feed current at three voltages</h3>
 <p>For Revision B, the voltage across RCVAS is 30 V − BU and the current is that voltage divided by 3 kΩ. Use a calculator. At rest BU is approximately +1.24 V; the other two values represent excursions near the extremes of the swing.</p>
 ${table('feed',['BU +1.24 V (idle)','BU +26 V','BU −22 V'],['Across RCVAS (V)','Predicted current (mA)','Model slider reading (mA)'])}
 <p>Ctrl+click <a href="${lab}#diagnosis">Experiment 02D · What is RCVAS doing?</a>. Under <b>Try the two half cycles</b> set BU voltage to +26 V, then −22 V using the slider. Record the calculator results above. The slider moves in 0.5 V steps, so use the idle value from the text instead of trying to set 1.24 V exactly.</p>
 <p class="stage1-url">${lab}#diagnosis</p>
 ${fig('diagnosis','<b>Figure 3.</b> Actual RCVAS calculator at +26 V. This is a separate Ohm’s law exercise, not the full amplifier transient simulation.','BU slider at 26 V showing 4 V across RCVAS and 1.33 mA.')}
 <p class="callout-key"><span>1 · BU voltage slider</span><span>2 · Calculated resistor voltage/current</span></p>
 <h3>4. Why does QVAS lose headroom?</h3>
 <p>V<sub>EVAS</sub> = −30 V + I<sub>E</sub> × 270 Ω. If QVAS sinks more current, its emitter moves upwards, while its collector can be moving towards the negative rail. V<sub>CE</sub> = VAS − EVAS then shrinks. For illustration only, hold VAS at −24 V and calculate the emitter voltage and VCE at two assumed emitter currents. These are <em>not</em> the measured transient operating points.</p>
 ${table('head',['IE 10 mA','IE 17 mA'],['RVE drop (V)','EVAS (V)','VCE with VAS at −24 V (V)'])}
 <p>What happens to the voltage across QVAS when current increases? Why is a low VCE close to saturation a problem for a linear voltage amplifier?</p>${field('headExplain','Headroom explanation',3)}
 </div>
 <div class="stage7-page"><h3>5. Observe the complete Revision B amplifier</h3>
 <p>In the same 02D lab tab scroll up to <a href="${lab}#bench">01 · Where does the trouble start?</a>. Select <b>B · 3 kΩ resistor</b> and <b>1 W</b>. Set Display to <b>Current into BU</b> under the right-hand oscilloscope. Find the comparison table below the graphs. Read Feed current · mA (a range) and Min QVAS VCE from the B row, then repeat at <b>35 W</b>. The bench automatically adjusts input amplitude to obtain the requested output power.</p>
 <p class="stage1-url">${lab}#bench</p>
 ${fig('b35','<b>Figure 4.</b> Actual 02D Revision B at 35 W. The right trace measures current entering BU on a fixed 0–20 mA scale.','Revision B feed current varies strongly over a cycle and QVAS minimum VCE is 0.154 V.')}
 <p class="callout-key"><span>1 · Revision B mode</span><span>2 · Output power presets</span><span>3 · Display selector</span><span>4 · Current into BU trace</span><span>5 · QVAS headroom notice</span></p>
 ${table('loaded',['Revision B · 1 W','Revision B · 35 W'],['Feed min (mA)','Feed max (mA)','Min QVAS VCE (V)','Negative output peak (V)'])}
 <p>Note how the range of feed current and minimum VCE change. In this model QVAS is close to saturation at 35 W. The input amplitude is not held constant across power settings. Stage 08 will investigate the distortion in greater depth.</p>
 ${tick(1,d.tasks[1])}</div>
 <div class="stage7-page"><h3>6. Follow the Revision C constant-current source</h3>
 <p>Open <a href="${lab}#source">02D · How do we keep the current steady?</a>. View the diagram and read the three explanations. Revision C replaces the RCVAS resistor with a two-PNP circuit, retaining the bias multiplier and QVAS. An ideal current source is used as a comparison, not a physical component.</p>
 ${fig('c','<b>Figure 5.</b> Actual Revision C schematic extract of the new current-source load. BU goes to the existing bias multiplier and the upper driver.','Two-PNP current source with 62 ohm sensing resistor, 24 kilohm set resistor, QREG, QCS.','stage7-c')}
 <p class="callout-key"><span>1 · +30 V rail</span><span>2 · RS (62 Ω)</span><span>3 · QREG, sensing transistor</span><span>4 · QCS, source transistor</span><span>5 · RSET (24 kΩ)</span><span>6 · Feed towards BU</span></p>
 <p>RSET pulls NB down to start QCS conducting. RS develops a voltage as current flows; if the current rises, QREG increases conduction and pulls NB towards +30 V, reducing QCS drive. If current falls the opposite correction occurs. This is local negative feedback. The current source still needs voltage across it to operate.</p>
 <p>Use the laboratory's simulated 0.599 V across RS. Calculate I<sub>RS</sub> = 0.599/62 A. Then estimate an RS value for 9.585 mA using 0.60 V. Compare with 62 Ω. The sensed current is not precisely QCS collector current because of base currents.</p>
 ${table('source',['Current with 0.599 V / 62 Ω (mA)','Resistance for 0.60 V / 9.585 mA (Ω)'],['My calculation','Compare with lab description'])}
 <p>Why does RSET pull down on NB for a PNP device? In your own words describe how the pair corrects an increase in source current.</p>${field('sourceExplain','Local current regulation explanation',3)}
 </div>
 <div class="stage7-page"><h3>7. Compare all three loads at the same 35 W</h3>
 <p>Return to the same <a href="${lab}#bench">02D test bench</a>. Keep power at <b>35 W</b> and Display at <b>Current into BU</b>. Click Ideal current source and C · Two PNPs in turn. Compare the waveform with Figure 4 and read the three comparison rows. For the ideal source the table gives a single constant current, so enter the same value as minimum and maximum.</p>
 ${fig('c35','<b>Figure 6.</b> Actual 02D with Revision C selected. The feed trace is now almost flat; the table reveals the small variation and the headroom difference.','Revision C at 35 W shows almost constant current with feed and VCE comparison rows for B, ideal and C.')}
 <p class="callout-key"><span>1 · Current trace (same scale as B)</span><span>2 · QVAS headroom notice</span><span>3 · Feed current column</span><span>4 · Min QVAS VCE column</span></p>
 ${table('compare',['B · Resistor','Ideal source','C · Two PNPs'],['Feed min (mA)','Feed max (mA)','Min QVAS VCE (V)','THD H2–H10 (%)'])}
 <p>Which real circuit is closer to the ideal source? The standing current is matched closely enough to compare the feed rather than just adding more current. C gives QVAS more room near the negative peak. The results are generic-transistor ngspice runs at 27 °C, not hardware measurements; source compliance, stress, thermal behaviour and stability still need validation.</p>
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>8. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',4)}${tick(3,'I can explain this result in my own words.')}</div>
 <details><summary>Previous Edition 1.0 recorded entries (retained)</summary><table><thead><tr>${d.columns.map(t=>'<th>'+esc(t)+'</th>').join('')}</tr></thead><tbody>${[0,1,2].map(r=>'<tr>'+d.columns.map((t,j)=>'<td>'+field('m'+r+j,t+' row '+(r+1),2)+'</td>').join('')+'</tr>').join('')}</tbody></table></details>
 <div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
 if(n===13){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',lab=base+'design-review.html';
 const table=(key,labels,cols)=>'<table class="stage13-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(name,cap,alt,extra='')=>'<figure class="calculator-figure stage13-figure '+extra+'"><img src="guide/stage13-'+name+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage13"><div class="badge">W&amp;F 35 · Stage 13 / 13 · Edition 2.0</div>
 <h2>From design to test plan</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <p class="stage13-warning"><b>Final educational review, not construction approval.</b> No physical fault tests, exposed mains work or prototype commissioning are part of this workbook. Real hardware, protection, safety procedures and component ratings require independent competent review.</p>
 <h3>1. Audit the evidence, not just the waveform</h3>
 <p>Ctrl+click <a href="${lab}#evidence">Engineering design review · 1 · Review the present evidence</a>. Look at the numerical results for Revision C and compare with the later study goals. Check the original <a href="experiment-02d.html#decision">02D decision</a> and Chapter 14, section 14.4.</p><p class="stage1-url">${lab}#evidence</p>
 ${fig('evidence','<b>Figure 1.</b> The evidence register separates recorded model results from open hardware evidence. A model pass does not qualify a real amplifier.','Evidence register with model pass, fail and open items.')}
 <p class="callout-key"><span>1 · Study requirement</span><span>2 · Proposed goal</span><span>3 · Recorded model evidence</span><span>4 · Study result (not hardware approval)</span></p>
 <p>Chapter 14 originally proposed an initial &lt;50 mV offset target and &lt;0.05% preliminary distortion at undefined conditions. The later 02D study proposes ±20 mV and power-specific THD limits. Use the later goals for this review; neither is a frozen hardware specification.</p>
 ${table('target',['1 W · THD < 0.01%','30 W · THD < 0.05%','35 W · THD < 0.10%','35 W into 8 Ω','Offset within ±20 mV'],['Recorded model evidence','Meets / misses / open','Next evidence needed'])}
 <div class="stage13-page"><h3>2. Review the conceptual single-channel board</h3>
 <p>Read <a href="book.html#chapter-11">Chapter 11 · Designing the amplifier PCB</a>. The diagram comes from the original textbook concept, not a dimensioned or released board. The 99 × 99 mm outline is a historical target; verify the current PCB project before any design decision.</p>
 ${fig('floor','<b>Figure 2.</b> Original textbook floor plan with study markers. This is a functional placement concept, not footprint artwork or approved component placement.','Conceptual module showing heatsink edge, quiet input, decoupling, load return and access.')}
 <p class="callout-key"><span>1 · Heatsink / device edge</span><span>2 · Quiet input and FB area</span><span>3 · Local rail decoupling</span><span>4 · Load return / test access</span><span>5 · Proposed mounting point</span></p>
 <p>On a printed copy mark a possible test point for OUT and one for the emitter-resistor voltage drop, then identify two return paths: high-current load return and quiet input/feedback reference. These marks are planning notes, not authorised routing or probing instructions.</p>
 ${table('layout',['Supply and output current loop','Input / feedback reference','VAS and CCOMP','Heatsink and mounting','Test points and connector access','ERC / DRC and fabrication'],['What to review?','Drawing, check or evidence needed'])}
 <p>Why is a schematic connectivity check not enough to approve a PCB? Give an example involving either heat or reference voltage.</p>${field('layoutExplain','Layout review notes',3)}
 </div><div class="stage13-page"><h3>3. Review the stereo concept</h3>
 <p>Read <a href="book.html#chapter-13">Chapter 13 · Planning the stereo amplifier</a>. A second mono module adds shared-supply and return-path interactions. These are proposed requirements rather than established measured performance.</p>
 ${fig('stereo','<b>Figure 3.</b> Original textbook stereo architecture; the 99 × 99 mm module dimensions are conceptual. Protection and power supply remain open design work.','Conceptual independent left and right channels with shared power supply and protection to design.')}
 <p class="callout-key"><span>1 · Quiet input reference</span><span>2 · One channel module</span><span>3 · Shared ±30 V supply concept</span><span>4 · Independent speaker output</span><span>5 · Unfinished protection</span></p>
 <p>Stage 11 estimated approximately 1.88 A average per rail for two ideal Class B channels each delivering 35 W into 8 Ω. Why is that insufficient to determine actual transformer, connector or protection ratings?</p>${field('shared','Shared supply explanation',3)}
 <p>Chapter 13 gives an illustrative crosstalk example: one output is 10 V RMS, while the other contains 1 mV RMS of the same frequency. Calculate the ratio and crosstalk in dB using 20 log<sub>10</sub>(V<sub>unwanted</sub>/V<sub>driven</sub>).</p>
 ${table('stereo',['Illustrative crosstalk'],['Voltage ratio','Result (dB)'])}
 ${table('stereoplan',['One channel driven / other idle','Both channels driven','Hum and crosstalk','Heatsinking and mechanical fit'],['What to compare?','Evidence needed before release'])}
 ${tick(0,d.tasks[0])}
 </div>
 <div class="stage13-page"><h3>4. Diagnose evidence rather than guess at faults</h3>
 <p>Open <a href="${lab}#faults">3 · Diagnose hypothetical evidence</a>. Look at the first case from the saved 02D comparison, then each hypothetical scenario. Predict an explanation before consulting the suggestion. Write a second possibility and the evidence that could distinguish it. Do not reproduce a fault on real equipment.</p><p class="stage1-url">${lab}#faults</p>
 ${fig('faults','<b>Figure 4.</b> Design-review scenario selector. The first observation is a recorded model comparison; the other cases are hypothetical.','Fault scenario selector with observation, possible explanations, evidence to request and next decision.')}
 <p class="callout-key"><span>1 · Scenario selector</span><span>2 · Observation</span><span>3 · Possible explanations</span><span>4 · Evidence to request</span><span>5 · Next decision</span></p>
 ${table('fault',['Asymmetric clipping','Persistent output offset','Temperature-dependent standing current','Ringing','Hum / crosstalk'],['Possible explanations','Evidence to distinguish them','Next investigation'])}
 <p>Why would modifying several components at once make fault-finding less reliable?</p>${field('changeExplain','Controlled investigation explanation',3)}
 ${tick(1,d.tasks[1])}</div>
 <div class="stage13-page"><h3>5. Prepare a test plan and acceptance record</h3>
 <p>Open <a href="${lab}#gate">4 · Prepare a design-review plan</a> and <a href="dashboard.html#tests">the project laboratory notebook</a>. Read Chapter 14 sections 14.1–14.5. Record the tests you would specify, the conditions and the evidence required. Proposed acceptance limits must be reviewed and frozen before testing a real prototype; do not invent them.</p>
 ${table('plan',['DC balance and bias','AC power and distortion','Frequency response / stability','Device ratings / thermal','Supply and protection','PCB and assembly review','Stereo and independent safety review'],['Conditions / method to specify','Proposed criterion or unresolved','Evidence needed'])}
 <p>For each simulation, record circuit revision, models, rails, load, input amplitude and frequency, temperature, time window, simulator version and result. A future hardware record must separately identify the reviewed test setup, instruments and approved limits.</p>
 <p>Choose the most important next investigation and justify why it precedes the others.</p>${field('priority','Next investigation and rationale',4)}
 <p>Use the design-review lab to save a text copy of your plan if working online. The page does not approve hardware even when every planning item has been entered.</p>
 </div>
 <div class="stage13-page"><h3>6. The release decision</h3>
 <p>Complete this evidence checklist. Use “model evidence”, “open” or “requires independent review” rather than a hardware pass when there is no measured hardware result. Do not treat the original v0.1 waveform as an acceptance certificate.</p>
 ${table('release',['Schematic and real parts','Bias / thermal tracking','Gain, distortion and stability','Protection and supply','PCB and mechanics','Single-channel tests','Stereo, enclosure and safety'],['Present evidence / status','Who or what must review?'])}
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>7. Final engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Final engineering notebook',6)}${tick(3,'I can explain this result in my own words.')}</div>
 <p><b>End of the student workbook.</b> The teaching journey is complete; the engineering journey continues. A model that fails a target is useful evidence, not a failure of the student. Return to the laboratory and use that evidence to improve the next revision.</p>
 <details><summary>Previous Edition 1.0 entries (retained)</summary>${[0,1,2].map(i=>'<p>Row '+(i+1)+' '+[0,1,2].map(j=>field('m'+i+j,'Previous row '+(i+1)+' column '+(j+1),1)).join('')+'</p>').join('')}</details><div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">Review all stages</a></div></div></section>`;
 }

if(n===12){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',lab=base+'whole-amplifier.html';
 const table=(key,labels,cols)=>'<table class="stage12-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(name,cap,alt,extra='')=>'<figure class="calculator-figure stage12-figure '+extra+'"><img src="guide/stage12-'+name+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage12"><div class="badge">W&amp;F 35 · Stage 12 / 13 · Revised trial 1.12</div>
 <h2>Bringing the stages together</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <h3>1. Follow the complete circuit</h3>
 <p>Ctrl+click <a href="${lab}#trace">Whole-amplifier laboratory · 1 · Trace Revision C, node by node</a>. Click the schematic to enlarge it, then select the numbered node buttons below the drawing. Read Chapter 6, sections 6.1–6.3, for the original v0.1 topology and listing.</p><p class="stage1-url">${lab}#trace</p>
 ${fig('circuit','<b>Figure 1.</b> The actual experimental Revision C schematic with numbered study markers. Matching FB and C1 labels indicate connected nodes; the 02D measurement deck also inserts a zero-volt probe VTEST in the feed.','Full Revision C schematic with marked input, VAS, output, feedback and supply current feed.','stage12-circuit')}
 <p class="callout-key"><span>1 · IN / QIN base</span><span>2 · C1, input collector</span><span>3 · QVAS, NPN voltage amplifier</span><span>4 · QDU and QDD drivers</span><span>5 · Output pair, REU and RED</span><span>6 · OUT / RLOAD</span><span>7 · RF / RG feedback network</span><span>8 · QCS / QREG current feed</span><span>9 · QBIAS multiplier</span></p>
 <p>Start at IN. Trace C1 to QVAS, then BU / VAS to the drivers, BOUTU / BOUTD to the output transistors and OUT back to FB. Which stage provides most of the voltage gain? Which stages deliver current?</p>${field('pathExplain','Forward path and feedback',3)}
 <div class="stage12-page"><h3>2. Compare the three revisions</h3>
 <p>Open <a href="${lab}#revisions">2 · What changed from A to C?</a>. Use the revision links below the comparison. Revision A is the original v0.1 reference in the <a href="architecture.html#build-map">circuit build-up</a>, not the ideal-current-source reference of 02D. Locate BUP and BDOWN, then compare B and C.</p>
 ${fig('revisions-v3','<b>Figure 2.</b> A is redrawn from the original netlist for clarity; B and C are extracts from their actual study drawings at different magnifications. A uses ideal sources; B replaces the ideal bias, and C replaces the resistor feed.','Original ideal sources and VAS resistor; loaded multiplier and resistor feed; two-PNP feed; C retains B’s multiplier.')}
 ${table('revisions',['A · original v0.1','B · loaded multiplier','C · two-PNP feed'],['Driver-base bias / components','VAS feed / components','Limitation or reason for change'])}
 <p>In A, BUP and BDOWN create a fixed 2.60 V difference, without asking VAS to supply their driver base current. In B/C, VAS is the lower driver base; the multiplier sits between BU and VAS. Explain why the ideal bias reference is useful but not evidence of a practical loaded circuit.</p>${field('revExplain','Explain revision changes',3)}
 ${tick(0,d.tasks[0])}</div>
 <div class="stage12-page"><h3>3. Compare whole-channel results at equal output</h3>
 <p>Open <a href="${lab}#bench">3 · Compare the recorded whole-channel results</a>. The lab uses the original 02D saved generic-transistor ngspice results (1 kHz, 8 Ω, ideal ±30 V, 27 °C). Select <b>C · Two PNPs</b>, 1 W, 30 W, 35 W and 42 W, then B at 35 W. Keep Scope view at <b>Output + fitted sine</b>. Read the meters rather than inferring clean power from the voltage crests.</p><p class="stage1-url">${lab}#bench</p>
 ${fig('bench','<b>Figure 3.</b> Actual whole-channel bench for Revision C at nominal 35 W. The original recorded results are distinguished from quantities reconstructed using saved samples.','Bench displaying revision selector, nominal power, waveform and recorded results.')}
 <p class="callout-key"><span>1 · Select B or C</span><span>2 · Nominal AC output power</span><span>3 · Scope view</span><span>4 · Waveform</span><span>5 · Recorded power and peaks</span><span>6 · THD and min QVAS VCE</span></p>
 ${table('bench',['C · 1 W','C · 30 W','C · 35 W','C · 42 W','B · 35 W'],['Recorded AC W','Input peak (V)','Negative peak (V)','Positive peak (V)','THD (%)','Min QVAS VCE (V)'])}
 <p>Which revision has more VAS headroom at 35 W? Why is comparing at equal power more useful than comparing at equal input amplitude? 42 W is deliberate overload, not the design target.</p>${field('compareExplain','Equal power comparison',3)}
 </div>
 <div class="stage12-page"><h3>4. Reconstruct power and distinguish DC from AC</h3>
 <p>Select C at 35 W then scroll to <a href="${lab}#accounting">4 · Reconstruct power and average output voltage</a>. Compare the reconstructed AC RMS, mean voltage and AC power with the original recorded result. Repeat at 42 W and then B at 35 W.</p><p class="stage1-url">${lab}#accounting</p>
 ${fig('accounting','<b>Figure 4.</b> Derived quantities from 128 uniformly spaced points of the saved cycle (the duplicate endpoint is excluded). This mean voltage is not a separate DC operating-point measurement.','Power reconstruction meters for mean voltage, AC RMS, watts, gain and peak load current.')}
 <p class="callout-key"><span>1 · Driven cycle mean</span><span>2 · Total RMS</span><span>3 · AC RMS</span><span>4 · AC watts</span><span>5 · Total load watts and DC watts</span><span>6 · Fundamental gain and peak current</span></p>
 <div class="formula-grid"><div>V<sub>AC RMS</sub> = √(V<sub>total RMS</sub>² − V<sub>mean</sub>²)</div><div>P<sub>AC</sub> = V<sub>AC RMS</sub>² / 8 Ω</div></div>
 ${table('account',['C · 35 W','C · 42 W','B · 35 W'],['Cycle mean (mV)','AC RMS (V)','Derived AC W','Logged AC W','Fund. gain (V/V)'])}
 <p>Calculate AC watts yourself from AC RMS for C at 35 W. Explain why a non-sinusoidal waveform can have the same peaks but different RMS power, and why the driven cycle average is not a zero-input operating point.</p>${field('powerExplain','Explain power and mean',3)}
 </div>
 <div class="stage12-page"><h3>5. Learn to choose the right internal observation</h3>
 <p>Return to the bench. At 35 W, compare B and C using <b>Feed current into BU</b> and <b>Magnified residual</b> in the Scope view selector. Use the recorded feed current range and minimum QVAS VCE, not just trace height. Select <b>Estimated FB voltage</b>: this is OUT/25, ignoring QFB base current. It is not an actual saved feedback waveform.</p>
 ${table('feeds',['B · 35 W','C · 35 W'],['Feed min (mA)','Feed max (mA)','Min QVAS VCE (V)','THD (%)'])}
 <p>Return to <a href="${lab}#trace">Trace Revision C</a>; use node buttons to find what evidence is available and what must be obtained in an independent simulation.</p>
 ${table('probe',['Input pair / C1','QVAS / EVAS','BU / VAS (bias)','Drivers / BOUTU, BOUTD','OUT / FB','EOU / EOD (emitter drops)'],['Quantity to inspect','Saved, derived or needs simulation?','What would this tell you?'])}
 <p>Give two possible observations that would help distinguish VAS saturation from an output-stage handover problem. Do not assume a distorted waveform alone identifies the faulty part.</p>${field('diagnosis','Choose internal observations',3)}
 ${tick(1,d.tasks[1])}
 </div>
 <div class="stage12-page"><h3>6. Optional independent LTspice checks</h3>
 <p>Read <a href="book.html#chapter-7">Chapter 7 · Measuring performance</a>. In <a href="${lab}#spice">5 · Repeat in LTspice</a>, select C, 35 W and download the DC and transient decks. The DC file has zero input and .op; the transient file uses the measured study input amplitude. Run independent copies if LTspice is available. No hardware tests are authorised.</p>
 <p>In DC, record the actual operating-point results. Inspect V(OUT), V(EOU,OUT), V(OUT,EOD), V(VAS,EVAS), V(BU,VAS). As in Chapter 7, current in an emitter resistor is its voltage drop divided by 0.22 Ω. Convert mV to volts. Record signed values; allow for load and feedback DC currents.</p>
 ${table('dc',['OUT offset (mV)','Upper emitter drop (mV)','Lower emitter drop (mV)','Upper emitter current (mA)','Lower emitter current (mA)','QVAS VCE (V)','Multiplier voltage BU − VAS (V)'],['Independent DC reading or missing','Observation'])}
 <p>In the transient run inspect V(IN), V(OUT), V(FB), V(VAS,EVAS) and I(VTEST). Record the actual error-log and Fourier results. The measurement window is 4–6 ms (two 1 kHz cycles). Compare with the saved ngspice run; the simulators and tolerances may differ.</p>
 ${table('spice',['C · 35 W','B · 35 W (optional)'],['AC W','H2–H10 THD (%)','Min QVAS VCE (V)','Simulator/version or missing'])}
 <p>If LTspice is unavailable, examine the netlist and record the missing evidence rather than inventing results.</p>
 ${tick(2,d.tasks[2])}
 </div>
 <div class="stage12-page"><h3>7. Write a complete-channel design decision</h3>
 <p>Compare the proposed 1 W, 30 W and 35 W targets in <a href="experiment-02d.html#decision">Experiment 02D · Has Revision C earned its place?</a>. Identify which targets pass and fail. The −33 mV simulated offset requires investigation; the drive-cycle average you reconstructed is separate from a zero-input .op measurement.</p>
 ${table('design',['1 W · THD < 0.01%','30 W · THD < 0.05%','35 W · THD < 0.10%','DC offset · ±20 mV proposed','Frequency / stability','Real parts and hardware'],['Evidence observed or missing','Pass / fail / open','Next step'])}
 <div class="review"><h3>8. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Engineering notebook',5)}${tick(3,'I can explain this result in my own words.')}</div>
 <p><b>Next:</b> Stage 13 turns these findings into a test plan. The design remains experimental; a passing model is not an approved prototype.</p><details><summary>Previous Edition 1.0 entries (retained)</summary>${[0,1,2].map(i=>'<p>Row '+(i+1)+' '+[0,1,2].map(j=>field('m'+i+j,'Previous row '+(i+1)+' column '+(j+1),1)).join('')+'</p>').join('')}</details><div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
if(n===11){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',lab=base+'power-supply.html';
 const table=(key,labels,cols)=>'<table class="stage11-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(name,cap,alt,extra='')=>'<figure class="calculator-figure stage11-figure '+extra+'"><img src="guide/stage11-'+name+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage11"><div class="badge">W&amp;F 35 · Stage 11 / 13 · Revised trial 1.11</div>
 <h2>Power supply and protection</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <h3>1. Find the supply in the amplifier</h3>
 ${fig('supply','<b>Figure 1.</b> Functional stereo supply plan: two channels share the positive and negative rails. Protection functions remain requirements, not implemented circuits. This is not a wiring diagram.','Conceptual stereo supply with positive and negative rails and protection functions.')}
 <p class="callout-key"><span>1 · Isolated supply concept</span><span>2 · VP nominal +30 V</span><span>3 · VN nominal −30 V</span><span>4 · Two amplifier channels</span><span>5 · Protection functions to design</span></p>
 <p>Open <a href="architecture.html#supply">Power supply on the amplifier map</a>. Locate VP and VN on the Revision C drawing; note that the simulation assumes ideal rail sources. Read <a href="book.html#chapter-12">Chapter 12 · The ±30 V power supply</a> and <a href="book.html#chapter-10">Chapter 10 · Real components and protection</a>.</p>
 <p class="stage11-warning"><b>Simulation and paper work only.</b> Do not connect a mains supply, discharge real capacitors, short an amplifier or induce real faults. Hardware and protection require independent competent review. <a href="https://www.hse.gov.uk/Electricity/withequip.htm">HSE guidance on electrical equipment</a>.</p>
 <h3>2. Predict the 35 W demand</h3>
 <div class="formula-grid"><div>V<sub>RMS</sub> = √(P×R)</div><div>V<sub>peak</sub> = √2 × V<sub>RMS</sub></div><div>I<sub>peak</sub> = V<sub>peak</sub>/R</div><div>I<sub>rail avg</sub> = I<sub>peak</sub>/π (one channel, each rail)</div><div>P<sub>DC</sub> ≈ 2 × 30 × I<sub>rail avg</sub></div><div>P<sub>pair</sub> ≈ P<sub>DC</sub> − P<sub>load</sub> (one channel)</div></div>
 <p>Calculate the requested load voltage and current for one channel driving 8 Ω. The supply current is a half sine on each rail, so its average over a whole cycle is not the speaker peak current.</p>
 ${table('predict',['Load RMS voltage (V)','Load peak voltage (V)','Load peak current (A)','Load RMS current (A)'],['Prediction','Model reading'])}
 <div class="stage11-page"><h3>3. Measure ideal supply demand</h3>
 <p>Ctrl+click <a href="${lab}#demand">Power supply laboratory · 2 · Calculate ideal Class B supply demand</a>. Click <b>Reset bench</b>, select <b>One channel</b> and set 35 W. Fill the previous table, then repeat the readings below for two channels. Finally select 22.8 W and compare the output-pair heat per channel.</p><p class="stage1-url">${lab}#demand</p>
 ${fig('demand','<b>Figure 2.</b> Demand bench at 35 W per channel, two channels. These are ideal Class B estimates using nominal 30 V rail magnitudes.','Supply demand bench with power and channel selectors, speaker and rail current meters.')}
 <p class="callout-key"><span>1 · Output power selector</span><span>2 · Channel count</span><span>3 · Speaker voltage and current</span><span>4 · Average current in each rail</span><span>5 · Nominal DC input power</span><span>6 · Heat per output pair</span></p>
 ${table('demand',['1 ch · 35 W','2 ch · 35 W/ch','2 ch · 22.8 W/ch'],['Average each rail (A)','Total DC power (W)','Total load W','Pair heat / ch (W)'])}
 <p>What changes when moving from one to two channels? Does the peak current in either loudspeaker change? Why is the average rail current not enough to select a transformer, rectifier or fuse?</p>${field('railExplain','Explain demand and rating limits',3)}
 ${tick(0,d.tasks[0])}</div>
 <div class="stage11-page"><h3>4. Predict and measure reservoir ripple</h3>
 <p>Return to two channels at 35 W each. Scroll to <a href="${lab}#ripple">3 · Reservoir ripple and output headroom</a>. A full-wave 50 Hz supply has 100 Hz ripple. Set crest sag = 0 V and illustrative headroom = 3 V. Predict ripple for each capacitance using the rail current from section 3, then record the model reading and rail trough.</p>
 <p class="stage1-url">${lab}#ripple</p><div class="formula-grid"><div>ΔV ≈ I<sub>rail avg</sub>/(100C)</div><div>Rail trough = crest magnitude − ΔV</div></div>
 ${fig('ripple','<b>Figure 3.</b> Ripple bench at 10,000 µF per rail, 35 W per channel. The descending line is an idealised discharge over 10 ms, not a measured or simulated rectifier waveform.','Ripple and headroom bench with capacitor, crest sag and margin controls, fixed-demand meters.')}
 <p class="callout-key"><span>1 · Reservoir capacitance per rail</span><span>2 · Rail crest sag</span><span>3 · Illustrative allowance</span><span>4 · Rail and output swing graph</span><span>5 · Ripple and trough readouts</span><span>6 · Margin / power bound</span></p>
 ${table('ripple',['4,700 µF','10,000 µF','15,000 µF'],['Predicted ripple p-p (V)','Model ripple p-p (V)','Rail trough magnitude (V)'])}
 <p>These are hypothetical values, not proposed parts. The simplified calculation excludes ESR, charging pulses and transformer regulation. Explain why doubling capacitance approximately halves ripple at the same current.</p>
 ${field('rippleExplain','Explain capacitance and ripple',3)}
 </div>
 <div class="stage11-page"><h3>5. See why rail troughs matter</h3>
 <p>With 35 W per channel, two channels and headroom allowance 3 V, compare the following combinations. A negative remaining margin means the requested peak does not fit the conservative trough limit. Scroll to <a href="${lab}#wave">4 · See a simple clipping limit</a> and note whether clipping occurs at the illustrated signal phase.</p>
 ${table('head',['10,000 µF · 0 V sag','4,700 µF · 0 V sag','10,000 µF · 2 V sag','15,000 µF · 2 V sag'],['Trough (V)','Remaining margin (V)','Power bound/ch (W)','Clip shown?'])}
 ${fig('wave','<b>Figure 4.</b> Example of the hard-limit plot at 35 W/ch, 4,700 µF and 2 V crest sag. Yellow limits close in as the reservoirs discharge; the green waveform diverges from the dashed request.','Requested and limited output over one recharge interval.','stage11-wave')}<p>At 35 W the target speaker peak is around 23.66 V. Explain why a negative margin does not always imply clipping on every sine crest. Why is this hard limiter not a prediction of Revision C distortion?</p>${field('clipExplain','Explain trough and clipping',3)}
 <h3>6. Calculate stored energy</h3>
 <p>At nominal 30 V, the model displays energy in one capacitor and both reservoirs. Calculate these before comparing the meter. Stored energy is a hazard even when an energy source is disconnected; this is arithmetic only.</p>
 <div class="formula-grid"><div>E = ½ C V²</div><div>Two identical reservoirs = 2E</div></div>
 ${table('energy',['4,700 µF','10,000 µF','15,000 µF'],['Predicted J per capacitor','Model J per capacitor','Model J in two'])}
 <p>Why is a larger reservoir a trade-off rather than an automatic improvement? Consider charging pulses, inrush, ripple ratings and stored energy.</p>${field('energyExplain','Explain reservoir tradeoffs',3)}
 ${tick(1,d.tasks[1])}</div>
 <div class="stage11-page"><h3>7. Investigate protection requirements (no hardware)</h3>
 <p>Open <a href="${lab}#protection">5 · Diagnose protection requirements</a>. Select each hypothetical observation and read the interpretation. First make your own diagnosis; then compare with the suggestion in the lab. These are not tests on real hardware and do not establish trip thresholds.</p><p class="stage1-url">${lab}#protection</p>
 ${fig('protection','<b>Figure 5.</b> Protection case selector. Each example separates evidence, interpretation, protection requirements and the next review.','Protection case selector showing a normal sine and DC offset example.')}
 <p class="callout-key"><span>1 · Select observation</span><span>2 · Observable evidence</span><span>3 · What it means</span><span>4 · Protection requirement</span><span>5 · Evidence still needed</span></p>
 ${table('fault',['Persistent DC at OUT','Rising heatsink temperature','Reduced load impedance','Start/stop transient'],['Observable symptom','Protection function','Evidence still needed'])}
 <p>For the 4 Ω example, calculate 23.66/4. Compare with the 8 Ω target peak current. Explain why neither this calculation nor a fuse establishes transistor safe operating area.</p>${field('faultExplain','Explain overcurrent and SOA',3)}
 </div>
 <div class="stage11-page"><h3>8. Prepare the engineering design review</h3>
 <p>Read the roadmap in Chapter 12, section 12.4. The present reference is not a reviewed mains design. Complete the table using proposed evidence only. Do not perform the tests. A competent reviewer must assess the actual hardware, protection and safety requirements before any prototype commissioning.</p>
 ${table('review',['Rail regulation and ripple','Component ratings and heating','Inrush and stored energy','Fault response and speaker protection','Stereo interaction and grounding','Electrical safety and enclosure'],['What must be established?','Evidence or review needed'])}
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>9. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Engineering notebook',5)}${tick(3,'I can explain this result in my own words.')}</div>
 <details><summary>Previous Edition 1.0 entries (retained)</summary>${[0,1,2].map(i=>'<p>Row '+(i+1)+' '+[0,1,2].map(j=>field('m'+i+j,'Previous row '+(i+1)+' column '+(j+1),1)).join('')+'</p>').join('')}</details><div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
if(n===9){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',lab=base+'input-pair.html';
 const table=(key,labels,cols)=>'<table class="stage9-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(name,cap,alt,extra='')=>'<figure class="calculator-figure stage9-figure '+extra+'"><img src="guide/stage09-'+name+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage9"><div class="badge">W&amp;F 35 · Stage 09 / 13 · Revised trial 1.10</div>
 <h2>The differential input pair</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Amplifier map with highlighted input pair"><span>Signal input</span> → <span class="on">Input pair</span> → <span>Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span>Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption">The input pair compares IN and FB. <a href="architecture.html#diff">Open the interactive amplifier map at Input pair.</a></p>
 <h3>1. Recognise the actual input circuit</h3>
 ${fig('circuit','<b>Figure 1.</b> Simplified extraction of the actual Revision C input-pair topology. Both QIN and QFB are PNP devices. C1 also connects to the NPN VAS base and CCOMP in the full circuit.','Input pair with shared RTAIL, two collector resistors, input and feedback bases and C1 connection.','stage9-circuit')}
 <p class="callout-key"><span>1 · RTAIL, 15 kΩ</span><span>2 · QIN base (IN)</span><span>3 · QFB base (FB)</span><span>4 · C1, to QVAS base</span><span>5 · C2, second collector</span></p>
 <p>Read <a href="book.html#chapter-4">Chapter 4 · sections 4.1 and 4.2</a>. With both bases at 0 V, the PNP emitters sit about 0.65 V above them. Ignore base currents and assume a matched pair with unloaded collectors.</p>
 <div class="formula-grid"><div><b>Tail current</b><br>I<sub>tail</sub> ≈ (30 − 0.65) / 15 kΩ</div><div><b>Balanced collector voltage</b><br>V<sub>C</sub> ≈ −30 + (I<sub>tail</sub>/2) × 3.3 kΩ</div></div>
 <p>Before opening the bench, calculate the following. Remember to convert mA to A when multiplying by ohms.</p>
 ${table('balance',['Tail current (mA)','QIN current (mA)','QFB current (mA)','C1 voltage (V)','C2 voltage (V)'],['Prediction','Model reading'])}
 <div class="stage9-page"><h3>2. Find the input pair bench and check balance</h3>
 <p>Ctrl+click <a href="${lab}#steering">Input pair laboratory · 2 · Steer the tail current</a>. Click <b>Reset bench</b>. The settings are 0 mV input error, 15 kΩ, 0 V common mode. Record the five readings in the previous table.</p><p class="stage1-url">${lab}#steering</p>
 ${fig('steering','<b>Figure 2.</b> Labelled reference diagram of the browser bench at balance. The two collector-current curves cross at zero differential input; the dashed white cursor shows the selected error.','Steering bench showing balanced currents and collector voltages.')}
 <p class="callout-key"><span>1 · Input error slider and presets</span><span>2 · Tail resistor</span><span>3 · Common-mode voltage</span><span>4 · Collector-current graph</span><span>5 · Tail / QIN / QFB current meters</span><span>6 · C1 / C2 voltage meters</span></p>
 <p>The bench uses matched devices at room temperature, a fixed 0.65 V emitter-base approximation and no collector loading. It is an analytical demonstration, not a complete circuit simulation.</p>
 ${tick(0,d.tasks[0])}
 <h3>3. Predict the effect of a positive error</h3>
 <p>With IN more positive than FB, what happens to the current in QIN? What happens to C1? Explain your prediction using PNP operation.</p>
 ${field('polarity','Current steering prediction',3)}
 </div>
 <div class="stage9-page"><h3>4. Steer the current between the two PNPs</h3>
 <p>Keep RTAIL at 15 kΩ and common-mode voltage at 0 V. Set the input error to each value in the table using the presets or the slider. Positive current magnitudes are shown. Record both currents and both collector voltages.</p>
 ${table('steer',['−60 mV','−10 mV','0 mV','+10 mV','+60 mV'],['QIN (mA)','QFB (mA)','QIN + QFB (mA)','C1 (V)','C2 (V)'])}
 <p>Check the sum of the two branch currents. Does it stay approximately constant in this model? Which transistor takes almost all the tail current for +60 mV?</p>${field('sum','Current sum and steering explanation',3)}
 <h3>5. Follow a positive error through the complete amplifier</h3>
 <p>In the real amplifier C1 drives QVAS, an NPN common-emitter stage which inverts the C1 signal. Drivers and output followers do not invert it. Use <a href="architecture.html#revision-c">the Revision C drawing</a> and complete the direction table. Treat this as a local change with feedback initially held fixed, not a prediction of actual final output voltage.</p>
 ${table('direction',['IN rises, FB held','FB rises, IN held'],['QIN current ↑ or ↓','C1 ↑ or ↓','VAS collector ↑ or ↓','OUT ↑ or ↓'])}
 <p>Explain why feeding a fraction of OUT back to QFB creates corrective (negative) feedback when polarity and phase are suitable.</p>${field('negative','Explanation of negative feedback sign',3)}
 </div>
 <div class="stage9-page"><h3>6. Watch the collector waveforms become nonlinear</h3>
 <p>Reset the bench. Scroll to <a href="${lab}#waveforms">3 · Turn the error into a waveform</a>. Choose <b>5 mV</b>, <b>10 mV</b>, <b>50 mV</b> and <b>100 mV</b> in turn. The AC traces have the −26 V-class DC level removed; the vertical axis stays fixed. The AC input is a differential sine centred on zero, independent of the DC slider.</p><p class="stage1-url">${lab}#waveforms</p>
 ${fig('waveforms','<b>Figure 3.</b> Labelled reference diagram of the model at 10 mV peak, 1 kHz. C1 and C2 move in opposite directions. The displayed ratio is the AC peak excursion divided by input peak.','Waveform bench showing opposing collector voltages and peak excursion, peak ratio and local slope.')}
 <p class="callout-key"><span>1 · Error peak selector</span><span>2 · AC collector waveforms</span><span>3 · DC balance voltage</span><span>4 · C1 peak excursion</span><span>5 · Peak ratio (V/V)</span><span>6 · Local slope magnitude</span></p>
 ${table('wave',['5 mV','10 mV','50 mV','100 mV'],['C1 peak (V)','Peak ratio (V/V)','Local slope (V/V)','Waveform description'])}
 <p>Why is the peak ratio close to the local slope for 5 mV but not for 100 mV? What makes the waveform flatten?</p>${field('nonlinear','Explain the nonlinear current steering',3)}
 ${tick(1,d.tasks[1])}
 </div>
 <div class="stage9-page"><h3>7. Investigate the tail resistor and common-mode voltage</h3>
 <p>Return to the steering section and set the input error to 0 mV. Common-mode voltage is the average of the two base voltages. Set both bases to −1 V, 0 V and +1 V using the Common-mode voltage slider; keep the differential input zero. Then change the tail resistor to 20 kΩ and return common mode to zero.</p>
 ${table('common',['15 kΩ · −1 V','15 kΩ · 0 V','15 kΩ · +1 V','20 kΩ · 0 V'],['Tail current (mA)','QIN current (mA)','C1 (V)','C2 (V)'])}
 <p>Does raising both bases together steer current between the two transistors? Does it change their total current? Why might a constant-current tail improve common-mode behaviour?</p>${field('commonExplain','Common-mode explanation',3)}
 </div><div class="stage9-page"><h3>8. Optional LTspice investigation</h3>
 <p>Open <a href="${lab}#spice">4 · Check the isolated pair in LTspice</a>. Download the provided <a href="input-pair-stage09.cir" download>input-pair-stage09.cir</a> netlist. Run the transient test and plot V(C1) and V(C2). Repeat with VIN amplitude 5m and 50m. Record AC peak excursions measured from the DC level, not absolute peak voltage. For a DC check replace the transient directive with .op. Compare collector current magnitudes; PNP currents may be negative in the SPICE sign convention.</p>
 ${table('spice',['5 mV peak','10 mV peak','50 mV peak'],['C1 peak excursion (V)','C2 peak excursion (V)','Observation / difference'])}
 <p>The SPICE model holds FB at zero; common mode changes with the sine, unlike the analytical bench. Generic transistor models, finite gain and loading mean results need not match exactly. If LTspice is not available, inspect the netlist and record what you would test.</p>${tick(2,d.tasks[2])}
 <div class="review"><h3>9. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Engineering notebook',5)}${tick(3,'I can explain this result in my own words.')}</div>
 <details><summary>Previous Edition 1.0 entries (retained)</summary>${[0,1,2].map(i=>'<p>Row '+(i+1)+' '+[0,1,2].map(j=>field('m'+i+j,'Previous row '+(i+1)+' column '+(j+1),1)).join('')+'</p>').join('')}</details><div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
if(n===8){
 const base='https://astralrandd.github.io/Astral-HiFi-Amplifier/',b=base+'experiment-02c.html',lab=base+'experiment-02d.html';
 const table=(key,labels,cols)=>'<table class="stage8-table"><thead><tr><th>Condition</th>'+cols.map(m=>'<th>'+esc(m)+'</th>').join('')+'</tr></thead><tbody>'+labels.map((p,i)=>'<tr><th scope="row">'+esc(p)+'</th>'+cols.map((m,j)=>'<td>'+field(key+i+j,p+' '+m,1)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fig=(n,cap,alt,extra='')=>'<figure class="calculator-figure stage8-figure '+extra+'"><img src="guide/stage08-'+n+'.svg" alt="'+esc(alt)+'"><figcaption>'+cap+'</figcaption></figure>';
 return `<section class="stage8"><div class="badge">W&amp;F 35 · Stage 08 / 13 · Revised trial 1.9</div>
 <h2>Why is it distorting?</h2><p class="question">${esc(d.q)}</p><p>${esc(d.intro)}</p>
 <div class="path" aria-label="Amplifier signal path highlighting the VAS and output pair"><span>Signal input</span> → <span>Input pair</span> → <span class="on">Voltage amplifier (VAS)</span> → <span>Drivers</span> → <span class="on">Output pair</span> → <span>Load: 8 Ω</span></div>
 <p class="mapcaption">Study the handover in the output pair, then compare the effect of the VAS load. <a href="architecture.html">Open the complete amplifier map.</a></p>
 <h3>1. Find the two different distortion mechanisms</h3>
 ${fig('output','<b>Figure 1.</b> Actual Revision C output-pair schematic extract. The drivers connect at the bases; the load and feedback sample are connected at OUT.','QOUTU and QOUTD with their emitter resistors joined at OUT.','stage8-output')}
 <p class="callout-key"><span>1 · QOUTU, NPN output device</span><span>2 · QOUTD, PNP output device</span><span>3 · REU, 0.22 Ω</span><span>4 · RED, 0.22 Ω</span><span>5 · OUT to load and feedback</span></p>
 <p><b>Crossover:</b> Around the zero-voltage crossing the upper and lower devices exchange current. Too little bias leaves a dead band or abrupt handover. Stage 03 showed the notch, and Stage 06 showed that changing standing current reduces the error, but increases heat.</p>
 <p><b>Clipping:</b> At a large signal the internal amplifier may run out of voltage or current headroom. A waveform crest can flatten, sometimes on only one half-cycle. Stage 07 showed that the resistor-fed VAS runs close to saturation on the negative swing. Increasing bias alone cannot restore missing headroom.</p>
 <p>In <a href="book.html#chapter-9">Chapter 9 · Distortion and its measurement</a>, read Sections 9.1 and 9.3. In the following exercises compare distortions at both low and high output; do not compare trace height without reading the axis.</p>
 <p>Write a one-sentence prediction of where on the sine wave you would look for each mechanism.</p>${field('prediction','Prediction for crossover and clipping',3)}
 <div class="stage8-page"><h3>2. Inspect low-level crossover distortion</h3>
 <p>Ctrl+click <a href="${b}#bench">Experiment 02C · Set the standing current</a>. Click <b>Reset bench</b>, then <b>250 Ω · Less bias</b>. Keep the wiper intact. Record Mean idle current. Scroll in the same tab to <a href="${b}#crossover-error">2 · Look for crossover distortion</a>; select <b>40 mV peak · near crossover</b>. Record the THD, largest remaining deviation and AC load power. Repeat at <b>70 Ω · Trial</b> using the control above.</p>
 <p class="stage1-url">${b}#crossover-error</p>
 ${fig('crossover','<b>Figure 2.</b> Actual loaded Revision B bias experiment at 250 Ω and 40 mV input. The plotted residual is what remains after subtracting DC and the fitted fundamental, not the complete output waveform.','02C low-bias residual showing 0.1547 percent THD at 40 mV drive.')}
 <p class="callout-key"><span>1 · Input amplitude selector</span><span>2 · Output-error plot (mV)</span><span>3 · Largest remaining deviation</span><span>4 · THD H2–H10</span><span>5 · THD against standing current</span></p>
 ${table('cross',['250 Ω · less bias','70 Ω · trial'],['Mean idle current (mA)','THD (%)','Largest deviation (mV)','AC load power (W)'])}
 <p>The input is held constant here; the actual output power may differ slightly. The plots automatically rescale. Which numerical reading provides stronger evidence of improvement than the apparent height of the residual?</p>${field('crossExplain','Crossover comparison explanation',3)}
 <p>Return to 70 Ω with the wiper intact when finished. These are generic-transistor simulations at 27 °C, not actual amplifier adjustments.</p>
 </div>
 <div class="stage8-page"><h3>3. Identify clipping at increasing output power</h3>
 <p>Ctrl+click <a href="${lab}#bench">Experiment 02D · Where does the trouble start?</a>. Select <b>B · 3 kΩ resistor</b>. Set the scope Display to <b>Output and fitted sine</b>. Select 1 W, then 35 W, then 42 W, recording the four meters. Repeat at 35 W and 42 W with C · Two PNPs. The dashed curve is the fitted sine plus DC; the coloured trace is the actual output. 42 W deliberately demonstrates overload in simulation, not a new design target.</p>
 <p class="stage1-url">${lab}#bench</p>
 ${fig('clip','<b>Figure 3.</b> Actual Revision B at 42 W. The negative crest has flattened severely, even though input drive increased.','02D at 42 W showing clipped output, input peak 1.1640 V and unequal positive and negative peaks.')}
 <p class="callout-key"><span>1 · VAS load selectors</span><span>2 · Power presets</span><span>3 · Input peak</span><span>4 · Negative output peak</span><span>5 · Positive output peak</span><span>6 · Output vs fitted sine</span><span>7 · Display selector</span></p>
 ${table('clip',['B · 1 W','B · 35 W','B · 42 W','C · 35 W','C · 42 W'],['Input peak (V)','Negative peak (V)','Positive peak (V)','THD (%)'])}
 <p>At 35 W a pure sine into 8 Ω would require 23.66 V peak. At 42 W the real AC watts include energy in distortion, so do not interpret the overload wattage as clean sine power. Which peak barely changes as B is pushed from 35 W to 42 W?</p>
 ${tick(0,d.tasks[0])}</div>
 <div class="stage8-page"><h3>4. Measure THD from the harmonics</h3>
 <p>A perfect 1 kHz sine has only the fundamental H1. Nonlinearity generates integer multiples (H2 = 2 kHz, H3 = 3 kHz, and so on). THD is the root sum of squared harmonic RMS amplitudes relative to the RMS fundamental. The bench uses H2–H10; it excludes noise, DC and higher harmonics.</p>
 <div class="formula-grid"><div><b>THD (%)</b><br>100 × √(V₂² + V₃² + … + V₁₀²)/V₁</div><div><b>Combine ratios, not percentages by simple addition</b><br>Convert mV to V before dividing by fundamental volts.</div></div>
 <p>Try this Chapter 9 arithmetic example: H1 = 1.000 V RMS, H2 = 0.3 mV RMS and H3 = 0.4 mV RMS; assume all higher harmonics are zero. Calculate the combined harmonic RMS in mV and THD in %.</p>
 ${table('arithmetic',['Textbook example'],['Combined harmonic RMS (mV)','THD (%)'])}
 <p>In the same 02D lab tab scroll to <a href="${lab}#harmonics">What frequencies make up the error?</a>. Click <b>C · Two PNPs</b> and <b>35 W</b> (the controls also change the bench). Read the fundamental RMS, H2 and H3 RMS in the table, combined H2–H10 RMS and both THD meters. Repeat for B at 35 W.</p>
 <p class="stage1-url">${lab}#harmonics</p>
 ${fig('spectrum','<b>Figure 4.</b> New 02D harmonic-spectrum viewer at C, 35 W. H3 is the largest harmonic at this setting. The graph uses a logarithmic percentage axis.','Spectrum with RMS fundamental 16.7337 V, combined harmonics 10.9016 mV and reconstructed THD 0.0651 percent.')}
 <p class="callout-key"><span>1 · Select load</span><span>2 · Select power</span><span>3 · H1 RMS (V)</span><span>4 · H2–H10 combined RMS (mV)</span><span>5 · Reconstructed THD</span><span>6 · Original bench THD</span><span>7 · Log spectrum</span><span>8 · Harmonic table</span></p>
 </div>
 <div class="stage8-page"><h3>5. Compare the spectra and magnify the remaining error</h3>
 ${table('spectrum',['B · 35 W','C · 35 W'],['H1 (V RMS)','H2 (mV RMS)','H3 (mV RMS)','Combined H2–H10 (mV RMS)','Reconstructed THD (%)','Bench THD (%)'])}
 <p>Calculate THD yourself from the combined harmonic RMS and H1. Convert the combined mV reading to volts. Compare with the two displayed percentages. The reconstructed spectrum uses 128 points over one saved cycle; the original bench THD uses the higher-resolution two-cycle ngspice analysis. Small differences are expected.</p>${field('thdWork','My calculation and comparison',2)}
 <p>Return to the same lab's <a href="${lab}#bench">test bench</a>. Keep 35 W selected. Choose <b>Magnified distortion</b> from the Display menu. Switch between B and C. The residual includes all waveform error remaining after subtracting DC and the fundamental, whereas the meter counts only H2–H10.</p>
 <div class="stage8-residuals">${fig('res-b','<b>Figure 5a.</b> B · 35 W, residual (mV).','Revision B residual with full scale approximately ±939 mV.')}${fig('res-c','<b>Figure 5b.</b> C · 35 W, residual (mV).','Revision C residual with full scale approximately ±21.3 mV.')}</div>
 <p>Notice the very different vertical scales; the similar-looking trace heights do not mean equal error. Read the upper axis limit and estimate the largest absolute residual from the plot. Locate the largest disturbance in the cycle.</p>
 ${table('residual',['B · 35 W','C · 35 W'],['Upper scale limit (mV)','Approx. largest deviation (mV)','Position in cycle (ms)'])}
 <p>At 35 W, read Min QVAS VCE in the comparison table for B, ideal and C. The VAS load changed, while the bias trim remained 70 Ω; the current supply changed as well as available forward gain. That supports the VAS diagnosis, but does not isolate every mechanism.</p>
 ${table('headroom',['B','Ideal source','C'],['Min QVAS VCE at 35 W (V)','THD at 35 W (%)'])}
 ${tick(1,d.tasks[1])}</div>
 <div class="stage8-page"><h3>6. Has Revision C earned its place?</h3>
 <p>In 02D, select the 35 W preset and tick <b>Expand 28–42 W on a linear power axis</b> below the left graph. Follow the three curves around 30 W and 35 W; the ideal and C curves almost coincide. Uncheck the expansion to restore the full power range. Scroll to <a href="${lab}#decision">Has Revision C earned its place?</a>. The table gives proposed 1 kHz limits — not yet a production specification.</p>
 ${fig('targets','<b>Figure 6.</b> Actual 02D design decision table. Record the test results before drawing your own conclusion.','Target table showing Revision C meets 1 W and 35 W goals but misses 30 W.')}
 <p class="callout-key"><span>1 · Proposed target</span><span>2 · B result</span><span>3 · Ideal source result</span><span>4 · C result</span><span>5 · C meets or misses</span></p>
 ${table('target',['1 W · target below 0.01%','30 W · target below 0.05%','35 W · target below 0.10%'],['B THD (%)','Ideal THD (%)','C THD (%)','C meets / misses'])}
 <p>Calculate the improvement factor at 35 W: THD(B)/THD(C). At 30 W calculate the excess of C’s THD over the 0.05% target in percentage points. A circuit may improve considerably and still miss a target.</p>${field('decision','Improvement factor, excess and design conclusion',3)}
 <p>Read the design decision note and press the correct answer to <b>Check your diagnosis</b>. Also check Revision C's simulated DC offset against the proposed ±20 mV limit. Both the offset and 30 W THD require further investigation. The 1 kHz result does not confirm other frequencies, real transistor performance or stability (Stage 10).</p>
 </div>
 <div class="stage8-page"><h3>7. Optional LTspice confirmation at equal output power</h3>
 <p>In 02D return to the bench, click <b>35 W</b>, then scroll to <a href="${lab}#spice">05 · Repeat the test yourself</a>. Check the export message says 35 W and download the three .cir files (Revision B, Ideal source and Revision C). The files use different calibrated input amplitudes to target the same output. The selected netlist can also be expanded for inspection, without LTspice.</p>
 <p class="stage1-url">${lab}#spice</p>
 <p>For each circuit:</p><ol><li>Open the .cir in LTspice and run it; plot V(OUT) and V(IN) in separate panes. Inspect both output crests.</li><li>Read the SPICE Error Log for Fourier analysis and the measured AC load power. Compare harmonics 2–10 on the same basis; if a reported total uses another harmonic range, compute the H2–H10 value from those components.</li><li>Plot V(VAS,EVAS) and I(VTEST) to relate the distortion to minimum QVAS headroom. Check actual load watts before comparing THD. Use a finer maximum step if the result has not converged.</li></ol>
 ${table('spice',['B · 35 W export','Ideal · 35 W export','C · 35 W export'],['Actual AC watts','THD H2–H10 (%)','Min QVAS VCE (V)','Observation / netlist difference'])}
 <p>If LTspice is unavailable, inspect the three selected netlists. Locate the VAS feed components, RVE, QBIAS and RF/RG; identify the changed part of the circuit. Record solver or export limitations rather than treating the browser result as a fresh LTspice verification.</p>
 ${field('spiceNotes','Fourier window, time step or netlist observations',3)}
 ${tick(2,d.tasks[2])}
 <div class="review"><h3>8. My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',5)}${tick(3,'I can explain this result in my own words.')}</div>
 <p><b>Remember:</b> these are simulation exercises. A real distortion test needs a proven test system, resistive dummy load and suitable attenuation/protection. Never connect amplifier output directly to a computer audio input.</p>
 <details><summary>Previous Edition 1.0 recorded entries (retained)</summary><table><thead><tr>${d.columns.map(t=>'<th>'+esc(t)+'</th>').join('')}</tr></thead><tbody>${[0,1,2].map(r=>'<tr>'+d.columns.map((t,j)=>'<td>'+field('m'+r+j,t+' row '+(r+1),2)+'</td>').join('')+'</tr>').join('')}</tbody></table></details>
 <div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></div></section>`;
 }
 return `<section><div class="badge">W&amp;F 35 · Stage ${number(n)} / 13 · ${d.area}</div>
 <h2>${esc(d.title)}</h2><p class="question">${esc(d.q)}</p>
 <div class="path" aria-label="Signal direction">${['Input','VAS','Drivers','Outputs','Load'].map((p,i)=>'<span class="'+(paths[n-1].includes(i)?'on':'')+'">'+p+'</span>').join(' → ')}</div>
 <div class="intro"><div><p>${esc(d.intro)}</p><h3>Reading and activities</h3>
 <div class="bar">${d.links.map(([t,h],j)=>`<a class="btn ${j?'':'primary'}" href="${h}">${esc(t)}</a>`).join('')}</div>
 <p class="paper">${d.links.map(([t,h])=>'<a href="'+h+'">'+esc(t)+'</a>').join(' · ')}</p>
 <a href="${link}">Full drawing · Revision ${rev} →</a></div>
 <figure><a href="${link}" aria-label="Open Revision ${rev}"><svg viewBox="${d.box.join(' ')}" role="img" aria-label="${esc(d.caption)}" preserveAspectRatio="xMidYMid meet"><svg x="${d.box[0]}" y="${d.box[1]}" width="${d.box[2]}" height="${d.box[3]}" viewBox="${d.box.join(' ')}" overflow="hidden"><image href="drawings/WF35-01-${rev}-study.svg" width="1800" height="${rev==='C'?1430:1170}"/>${[2,4,5,13].includes(n)?'<rect x="1410" y="410" width="360" height="227" fill="white"/>':''}</svg></svg></a>
 <figcaption>${esc(d.caption)}</figcaption></figure></div>
 <h3>${[11,13].includes(n)?'Design review':'At the bench'}</h3>${d.tasks.map((t,i)=>tick(i,t)).join('')}
 <h3>Record your findings</h3><table><thead><tr>${d.columns.map(t=>'<th>'+esc(t)+'</th>').join('')}</tr></thead>
 <tbody>${[0,1,2].map(r=>'<tr>'+d.columns.map((t,j)=>'<td>'+field('m'+r+j,t+' row '+(r+1),2)+'</td>').join('')+'</tr>').join('')}</tbody></table>
 <div class="review"><h3>My engineering notebook</h3><p>${esc(d.review)}</p>${field('notes','Answer and personal notes',4)}${tick(3,'I can explain this result in my own words.')}</div>
 <div class="bar"><button onclick="window.print()">Print this stage</button><a href="#progress">All stages</a></div></section>`;
}
function show(){
 const h=location.hash,n=Number(h.replace('#stage-',''));
 active=all.includes(n)?n:last;
 if(all.includes(n)){last=n;save('last',last)}
 $('current').innerHTML=stage(active);$('jump').value=active;
 $('move').innerHTML=(active>1?'<a class="btn" href="'+go(active-1)+'">← Previous</a>':'')+(active<13?'<a class="btn primary" href="'+go(active+1)+'">Next · '+esc(stages[active].title)+' →</a>':'<a class="btn primary" href="#progress">Review my progress</a>');
 progress();$('overview').open=h==='#progress';
 if(h)$(h==='#progress'?'overview':'current').scrollIntoView();
}
$('jump').innerHTML=all.map(n=>'<option value="'+n+'">'+number(n)+' · '+esc(stages[n-1].title)+'</option>').join('');
$('jump').onchange=()=>location.hash=go(+$('jump').value);
$('resume').onclick=()=>location.hash===go(last)?$('current').scrollIntoView():location.hash=go(last);
$('progress').onclick=()=>{$('overview').open=true;$('overview').scrollIntoView()};
$('current').oninput=e=>{
 const input=e.target,key=input.dataset.key;if(!key)return;
 const checkbox=input.type==='checkbox';
 state[active][key]=checkbox?input.checked:input.value;
 if(!checkbox)input.nextElementSibling.textContent=input.value;
 save(active,state[active]);if(checkbox)progress();
 if(!failed)$('save').textContent='Saved in this browser on this device.';
};
$('printStage').onclick=()=>window.print();
function showCompleteWorkbook(){
 document.body.classList.add('complete-workbook');
 document.title='Complete student workbook · W&F 35';
 $('current').innerHTML=all.map(n=>stage(n)).join('');
 $('current').querySelectorAll('textarea').forEach(el=>el.readOnly=true);
 $('current').querySelectorAll('input').forEach(el=>el.disabled=true);
 const btn=$('fullPrint'), status=$('fullPrintStatus');
 const images=[...$('current').querySelectorAll('img')];
 Promise.all(images.map(async img=>{try{await img.decode();return true}catch{return false}})).then(results=>{
  const missing=results.filter(ok=>!ok).length;
  status.textContent=missing?missing+' illustration(s) failed to load. Reload before printing.':all.length+' stages and '+images.length+' illustrations loaded. Ready to print or save as PDF.';
  btn.disabled=missing>0;
 });
 btn.onclick=()=>window.print();
}
$('export').onclick=()=>{
 const text=all.map(n=>{
 const d=stages[n-1],v=state[n];
 if(n===1)return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),'Quantity | Prediction | Calculator reading',...['RMS voltage (V)','Peak voltage (V)','Peak current (A)','Rail headroom (V)'].map((m,i)=>[m,v['pred'+i]||'',v['read'+i]||''].join(' | ')),d.review,v.notes||'','Rail versus musical headroom: '+(v.headroomContext||''),'Load current predictions (8/6/4/3 Ω): '+[8,6,4,3].map(o=>v['load'+o]||'').join(' | '),'Risk of lower impedance: '+(v.loadRisk||''),'Walker and evidence: '+(v.walkerContext||''), 'Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');
 if(n===2)return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),'Phase | OUT V | signed load A | Q1 A magnitude | Q2 A magnitude',...['90°','270°'].map((p,i)=>[p,...[0,1,2,3].map(j=>v['peak'+i+j]||'')].join(' | ')),'Input peak | Both off % | µs per crossing | OUT V at 180°',...['2 V','5 V'].map((p,i)=>[p,...[0,1,2].map(j=>v['cross'+i+j]||'')].join(' | ')),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');
 if(n===3)return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),'Preset / base bias | NPN/PNP at 0° mA | idle mA each | idle pair W | model harmonics % | central trace',...['Class B 0.00 V','Under-biased 1.20 V','Class AB 1.40 V','Too much bias 1.60 V'].map((p,i)=>[p,...[0,1,2,3,4].map(j=>v['bias'+i+j]||'')].join(' | ')),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');
 if(n===4){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('heat',['Full design output','Maximum resistive heating'],'Condition | output W | peak A | off-state VCE V | heat per device W'),...rows('part',['TIP41C/TIP42C','NJW0281G/NJW0302G'],'Pair | VCEO V | IC A | rated W | theta JC C/W'),'Ratings evidence: '+(v.ratingEvidence||''),...rows('soa',['Resistor','45° lag'],'Condition | probe VCE V | probe IC A | real load W | average each W | peak instantaneous W'),'SOA evidence: '+(v.soaEvidence||''),...rows('cool',['NJW 2 C/W','NJW 1.5 C/W','TIP 1.5 C/W'],'Condition | sink C | case C | junction C | max sink C/W'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===5){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('gain',['60','30','15'],'Gain | predicted mA | model mA | remaining or shortfall mA'),...rows('device',['TIP41C/TIP42C','NJW0281G/NJW0302G'],'Pair | min gain | test IC A | test VCE V | model mA'),'Comparison evidence: '+(v.compareEvidence||''),...rows('path',['Upper NPN','Lower PNP'],'Path | driver reference | output reference | junction count'),'Total junction count: '+(v.junctions||''),...rows('driver',['Gain 50','Gain 25'],'Condition | driver base mA'),'Illustrative bias voltage V: '+(v.biasEstimate||''),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===6){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('spread',['Single pair','Drivers + output pair'],'Condition | predicted V | spread V | idle mA | pair W | one resistor mV'),...rows('loaded',['250 Ω intact','70 Ω intact','70 Ω wiper lifted'],'Condition | spread V | idle mA | offset mV | RCVAS mA'),'Wiper explanation: '+(v.trace||''),...rows('thd',['250 Ω','70 Ω'],'Condition | THD % | residual mV | description'),'Distortion explanation: '+(v.distortion||''),...rows('thermal',['27 °C baseline','77 °C cold','77 °C half','77 °C full'],'Condition | QBIAS °C | idle mA | pair W'),...rows('warm',['8 °C/W coupled','8 °C/W uncoupled','2 °C/W coupled','2 °C/W uncoupled'],'Condition | final mA | final °C | time s | limit'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===10){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('calc',['24k/1k','16k/1k'],'Condition | beta | gain | dB | input peak V'),...rows('measure',['1 W','35 W'],'Condition | input peak V | negative peak V | positive peak V | amplitude V | estimated gain | estimated FB peak V'),'Gain explanation: '+(v.gainExplain||''),'Miller estimate: '+(v.miller||''),...rows('predict',['-120°','-135°','-175°'],'Phase | margin | comparison'),...rows('loop',['250 Hz','1 kHz','4 kHz'],'First pole | crossing kHz | phase ° | margin ° | DC gain'),'Pole explanation: '+(v.poleExplain||''),...rows('step',['250 Hz','1 kHz','4 kHz'],'First pole | peak % | overshoot % | description'),...rows('tests',['AC sweep','Loop gain','Square wave'],'Test | measurement | limitations'),...rows('ac',['20 Hz','1 kHz','20 kHz','Upper -3 dB'],'Frequency | magnitude dB | phase ° | notes'),'SPICE notes: '+(v.spiceNotes||''),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===7){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('isolated',['DC emitter voltage V','DC emitter current mA','DC collector voltage V','AC signed gain','AC collector peak swing V'],'Quantity | prediction | optional SPICE reading'),'Trace: '+(v.trace||''),...rows('feed',['+1.24 V','+26 V','-22 V'],'BU | resistor V | predicted mA | model mA'),...rows('head',['10 mA','17 mA'],'Emitter current | RVE V | EVAS V | VCE V'),'Headroom: '+(v.headExplain||''),...rows('loaded',['1 W','35 W'],'B power | feed min mA | feed max mA | min VCE V | negative peak V'),...rows('source',['Current with 0.599 V / 62 Ω (mA)','Resistance for 0.60 V / 9.585 mA (Ω)'],'Quantity | calculation | comment'),'Local regulation: '+(v.sourceExplain||''),...rows('compare',['B','Ideal','C'],'Load | feed min mA | feed max mA | min VCE V | THD %'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===8){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),'Prediction: '+(v.prediction||''),...rows('cross',['250 Ω','70 Ω'],'Condition | idle mA | THD % | max residual mV | AC W'),'Crossover explanation: '+(v.crossExplain||''),...rows('clip',['B 1 W','B 35 W','B 42 W','C 35 W','C 42 W'],'Condition | input peak V | negative peak V | positive peak V | THD %'),...rows('arithmetic',['Example'],'Condition | combined harmonic mV | THD %'),...rows('spectrum',['B 35 W','C 35 W'],'Condition | H1 V RMS | H2 mV RMS | H3 mV RMS | combined mV RMS | reconstructed THD % | bench THD %'),'THD calculation: '+(v.thdWork||''),...rows('residual',['B 35 W','C 35 W'],'Condition | upper scale mV | largest deviation mV | position ms'),...rows('headroom',['B','Ideal','C'],'Condition | min VCE V | THD %'),...rows('target',['1 W','30 W','35 W'],'Power | B THD % | ideal THD % | C THD % | C passes?'),'Decision: '+(v.decision||''),...rows('spice',['B','Ideal','C'],'Condition | actual W | THD % | min VCE V | observation'),'Spice notes: '+(v.spiceNotes||''),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===9){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('balance',['Tail current (mA)','QIN current (mA)','QFB current (mA)','C1 voltage (V)','C2 voltage (V)'],'Quantity | prediction | model reading'),'Polarity: '+(v.polarity||''),...rows('steer',['−60 mV','−10 mV','0 mV','+10 mV','+60 mV'],'Error | QIN mA | QFB mA | sum mA | C1 V | C2 V'),'Current sum: '+(v.sum||''),...rows('direction',['IN rises','FB rises'],'Condition | QIN current | C1 | VAS | OUT'),'Negative feedback: '+(v.negative||''),...rows('wave',['5 mV','10 mV','50 mV','100 mV'],'Error peak | C1 peak V | peak ratio V/V | local slope V/V | description'),'Nonlinearity: '+(v.nonlinear||''),...rows('common',['15 kΩ −1 V','15 kΩ 0 V','15 kΩ +1 V','20 kΩ 0 V'],'Condition | tail mA | QIN mA | C1 V | C2 V'),'Common-mode explanation: '+(v.commonExplain||''),...rows('spice',['5 mV','10 mV','50 mV'],'Error peak | C1 excursion V | C2 excursion V | observation'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===11){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('predict',['Load RMS voltage','Load peak voltage','Load peak current','Load RMS current'],'Quantity | prediction | model reading'),...rows('demand',['1 ch 35 W','2 ch 35 W/ch','2 ch 22.8 W/ch'],'Condition | avg each rail A | DC W | load W | pair heat W'),'Demand: '+(v.railExplain||''),...rows('ripple',['4700 µF','10000 µF','15000 µF'],'Condition | predicted ripple V | model ripple V | trough V'),'Ripple: '+(v.rippleExplain||''),...rows('head',['10000 µF 0 V sag','4700 µF 0 V sag','10000 µF 2 V sag','15000 µF 2 V sag'],'Condition | trough V | remaining margin V | power bound W | clip shown'),'Clipping: '+(v.clipExplain||''),...rows('energy',['4700 µF','10000 µF','15000 µF'],'Condition | predicted J per cap | model J per cap | model J in two'),'Energy: '+(v.energyExplain||''),...rows('fault',['DC','Temperature','Load impedance','Start/stop'],'Condition | symptom | function | evidence'),'SOA: '+(v.faultExplain||''),...rows('review',['Rail regulation','Ratings and heat','Inrush / stored energy','Fault response','Stereo and grounding','Electrical safety'],'Review item | requirement | evidence'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===12){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),'Signal path: '+(v.pathExplain||''),...rows('revisions',['A','B','C'],'Revision | bias | feed | limitation'),'Revision changes: '+(v.revExplain||''),...rows('bench',['C 1 W','C 30 W','C 35 W','C 42 W','B 35 W'],'Condition | AC W | input peak V | neg peak V | pos peak V | THD % | min VCE V'),'Equal-power comparison: '+(v.compareExplain||''),...rows('account',['C 35 W','C 42 W','B 35 W'],'Condition | cycle mean mV | AC RMS V | derived W | logged W | gain V/V'),'Power explanation: '+(v.powerExplain||''),...rows('feeds',['B 35 W','C 35 W'],'Condition | min feed mA | max feed mA | min VCE V | THD %'),...rows('probe',['C1','VAS','BU-VAS','Drivers','OUT / FB','Emitter drops'],'Node | quantity | evidence status | purpose'),'Diagnosis: '+(v.diagnosis||''),...rows('dc',['OUT offset mV','Upper drop mV','Lower drop mV','Upper current mA','Lower current mA','VAS VCE V','Multiplier voltage V'],'Quantity | reading or missing | observation'),...rows('spice',['C 35 W','B 35 W'],'Condition | AC W | H2-H10 THD % | min VCE V | simulator or missing'),...rows('design',['1 W THD','30 W THD','35 W THD','DC offset','Frequency / stability','Real hardware'],'Condition | evidence | status | next step'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
 if(n===13){const rows=(key,labels,cols)=>[cols,...labels.map((p,i)=>[p,...Array.from({length:cols.split(' | ').length-1},(_,j)=>v[key+i+j]||'')].join(' | '))];return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),...rows('target',['1 W THD','30 W THD','35 W THD','Output power','Offset'],'Condition | evidence | status | next evidence'),...rows('layout',['Current loop','Quiet reference','VAS/CCOMP','Heatsink','Test access','ERC/DRC'],'Condition | review | evidence'),'Layout: '+(v.layoutExplain||''),'Shared supply: '+(v.shared||''),...rows('stereo',['Crosstalk'],'Condition | ratio | dB'),...rows('stereoplan',['One driven','Both driven','Hum/crosstalk','Mechanical'],'Condition | compare | evidence'),...rows('fault',['Clipping','Offset','Bias drift','Ringing','Hum'],'Condition | explanation | evidence | next investigation'),'Controlled investigation: '+(v.changeExplain||''),...rows('plan',['DC','AC','Frequency/stability','Thermal','Supply','PCB','Stereo/safety'],'Condition | method | criterion | evidence'),'Priority: '+(v.priority||''),...rows('release',['Schematic','Bias','AC','Supply','PCB','Single channel','Stereo'],'Condition | status | review'),d.review,v.notes||'','Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');}
  return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),d.columns.join(' | '),...[0,1,2].map(r=>d.columns.map((_,j)=>v['m'+r+j]||'').join(' | ')),d.review,v.notes||''].join('\n');
 }).join('\n\n');
 const a=document.createElement('a');a.download='WF35-my-notebook.txt';a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
if(new URLSearchParams(location.search).get('print')==='all'){showCompleteWorkbook()}else{window.addEventListener('hashchange',show);show()}
})();
