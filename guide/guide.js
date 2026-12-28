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
 return `<section class="stage1"><div class="badge">W&amp;F 35 · Stage 01 / 13 · Revised trial 1.1</div>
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
 <div class="bar"><button onclick="window.print()">Print revised Stage 01</button><a href="book.html#chapter-1">Read Chapter 1</a><a href="#progress">All stages</a></div></div></section>`;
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
let printing=false;
function restore(){if(printing){$('current').innerHTML=stage(active);printing=false}}
window.addEventListener('afterprint',restore);
$('printAll').onclick=()=>{printing=true;$('current').innerHTML=all.map(stage).join('');try{window.print()}finally{restore()}};
$('export').onclick=()=>{
 const text=all.map(n=>{
 const d=stages[n-1],v=state[n];
 if(n===1)return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),'Quantity | Prediction | Calculator reading',...['RMS voltage (V)','Peak voltage (V)','Peak current (A)','Rail headroom (V)'].map((m,i)=>[m,v['pred'+i]||'',v['read'+i]||''].join(' | ')),d.review,v.notes||'', 'Previous Edition 1.0 entries: '+[0,1,2].map(r=>[0,1,2].map(j=>v['m'+r+j]||'').join(' | ')).join('; ')].join('\n');
  return [n+'. '+d.title,...d.tasks.concat('Review').map((s,i)=>(v['t'+i]?'[x] ':'[ ] ')+s),d.columns.join(' | '),...[0,1,2].map(r=>d.columns.map((_,j)=>v['m'+r+j]||'').join(' | ')),d.review,v.notes||''].join('\n');
 }).join('\n\n');
 const a=document.createElement('a');a.download='WF35-my-notebook.txt';a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
window.addEventListener('hashchange',show);show();
})();
