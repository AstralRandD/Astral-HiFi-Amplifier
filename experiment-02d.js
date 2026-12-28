'use strict';
(()=>{
const {powers,curves,loads,base}=experiment;
const el=id=>document.getElementById(id), put=(id,s)=>el(id).textContent=s;
const names=['B · Resistor','Ideal source','C · Two PNPs'], colors=['#ff996d','#ffe181','#63e1c1'];
const f=(x,d=2)=>x.toFixed(d), pct=x=>f(x,x<.001?6:4)+'%';
let mode=0;
const label=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-family="Arial,sans-serif" font-size="15" fill="#e2f0f1">${t}</text>`;
const line=(x,y,u,v,color='#375362')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${color}"/>`;
const trace=(pts,color,dash='none',width=2.6)=>`<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linejoin="round"/>`;
const zoom=()=>el('expand').checked;
const X=p=>70+422*(zoom()?(p-28)/14:Math.log10(p/.01)/Math.log10(4200));
function powerGraph(k){
 const Y=t=>247-210*(Math.log10(t)+4)/5;
 let s=label(70,22,'THD (%)','start')+label(282,286,'Output power (W)');
 for(const p of zoom()?[28,30,32,34,36,38,40,42]:[.01,.1,1,10,42])s+=line(X(p),37,X(p),247)+label(X(p),267,p);
 for(const t of [.0001,.001,.01,.1,1,10])s+=line(70,Y(t),492,Y(t))+label(61,Y(t)+5,t,'end');
 s+=line(X(powers[k]),37,X(powers[k]),247,'#afc4d0');
 for(const j of [0,2,1]){
  const pts=curves[j].map((d,i)=>[X(powers[i]),Y(d.thd)]).filter(p=>p[0]>=70);
  s+=trace(pts,colors[j],j===1?'6 5':'none',j===2?4:2.5);
 }
 const y=Y(curves[mode][k].thd);
 s+=`<circle cx="${X(powers[k])}" cy="${y}" r="6" stroke="white" stroke-width="2" fill="${colors[mode]}"/>`;
 el('powerGraph').innerHTML=s;
}
function scope(d){
 const key=el('trace').value, data=d[key];
 const lim=key==='y'?30:key==='i'?20:Math.max(...data.map(Math.abs))*1.15;
 const min=key==='i'?0:-lim, Y=y=>247-210*(y-min)/(lim-min);
 const X=i=>70+422*i/128;
 let s=label(70,22,{y:'Output (V)',e:'Residual (mV)',i:'Current into BU (mA)'}[key],'start')+label(282,286,'Time (ms)');
 for(let i=0;i<=128;i+=16){
  s+=line(X(i),37,X(i),247);
  if(i%32===0)s+=label(X(i),267,i/128);
 }
 for(let j=0;j<=4;j++){
  const v=min+(lim-min)*j/4;
  s+=line(70,Y(v),492,Y(v),j===2?'#638599':'#375362')+label(61,Y(v)+5,+v.toPrecision(3),'end');
 }
 const plot=arr=>arr.map((y,i)=>[X(i),Y(y)]);
 s+=trace(plot(data),colors[mode]);
 if(key==='y')s+=trace(plot(d.y.map((y,i)=>y-d.e[i]/1000)),'#edf3f3','5 6',1.6);
 el('scope').innerHTML=s;
 put('scopeText',{y:'The dashed trace is the fitted fundamental plus DC. Try 42 W to reveal clipping, or magnify the difference below.',e:'DC and the fitted 1 kHz sine have been removed. This scale automatically changes with the size of the error.',i:'All three circuits share a 0–20 mA scale. Use the table to see small variations.'}[key]);
}
function download(id,name,body){
 const a=el(id);
 if(a.hasAttribute('href'))URL.revokeObjectURL(a.href);
 a.href=URL.createObjectURL(new Blob([body],{type:name.endsWith('.csv')?'text/csv':'text/plain'}));
 a.download=name;
}
function files(k){
 const power=powers[k];
 for(let j=0;j<3;j++){
  const d=curves[j][k];
  const text=base.replace('{load}',loads[j]).replace('SINE(0 1 ','SINE(0 '+d.a+' ')+
  `* ${['Revision B','Ideal source','Revision C'][j]} / nominal ${power} W AC, ngspice drive
* VTEST is a zero-volt current probe. Positive current flows into BU.
.temp 27
.options plotwinsize=0
.tran 0 6m 3m 0.25u
.four 1k 10 2 V(out)
.meas tran VDC AVG V(out) FROM=4m TO=6m
.meas tran VTOTAL RMS V(out) FROM=4m TO=6m
.meas tran PLOAD PARAM (VTOTAL*VTOTAL-VDC*VDC)/8
.meas tran ILOW MIN I(VTEST) FROM=4m TO=6m
.meas tran IHIGH MAX I(VTEST) FROM=4m TO=6m
.meas tran HEADROOM MIN V(vas,evas) FROM=4m TO=6m
.end
`;
  download('file'+j,'WF35-02D-'+['B','ideal','C'][j]+'-'+power+'W.cir',text);
  if(mode===j)put('deck',text);
 }
 put('exportInfo','All three files are set for approximately '+power+' W into 8 Ω at 1 kHz. Select another power on the bench above to change the downloads.');
}
const row=(cells,active=false)=>'<tr'+(active?' class="chosen"':'')+'><th scope="row">'+cells[0]+'</th>'+cells.slice(1).map(t=>'<td>'+t+'</td>').join('')+'</tr>';
function harmonicSpectrum(d,p){
 if(!el('spectrum'))return;
 const n=d.y.length-1,rms=Array.from({length:10},(_,j)=>{const h=j+1;let re=0,im=0;for(let i=0;i<n;i++){const a=2*Math.PI*h*i/n;re+=d.y[i]*Math.cos(a);im-=d.y[i]*Math.sin(a)}return Math.SQRT2*Math.hypot(re,im)/n}),fund=rms[0],res=Math.hypot(...rms.slice(1)),rp=rms.map(x=>100*x/fund),calc=100*res/fund;
 put('spectrumCondition',names[mode]+' · '+p+' W');put('fundRms',fund.toFixed(4)+' V');put('distRms',(res*1000).toFixed(4)+' mV');put('specThd',pct(calc));put('specReference',pct(d.thd));
 el('harmonicRows').innerHTML=rms.slice(1).map((v,i)=>row(['H'+(i+2),(1000*v).toFixed(6),rp[i+1].toFixed(7)+'%'])).join('');
 const Y=q=>295-246*(Math.log10(Math.max(1e-6,q))+6)/7;
 let s=label(73,20,'% of H1 · log scale','start')+label(282,341,'Harmonic number (1 kHz × n)');
 for(let i=-6;i<=1;i++){const q=10**i;s+=line(73,Y(q),497,Y(q))+label(64,Y(q)+5,i<0?q.toFixed(-i):q,'end')}
 for(let i=1;i<10;i++){const x=73+(i-.5)*424/9,y=Y(rp[i]);s+='<rect x="'+(x-12)+'" y="'+y+'" width="24" height="'+Math.max(0,295-y)+'" rx="2" fill="'+colors[mode]+'"/>'+label(x,316,i+1)}
 el('spectrum').innerHTML=s;
}
function render(){
 const k=+el('level').value,p=powers[k],d=curves[mode][k],c=curves[2][k];
 if(p<28)el('expand').checked=false;
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.mode===mode)));
 put('watts',p+' W');el('level').setAttribute('aria-valuetext',p+' watts');
 put('thd',pct(d.thd));put('vin',f(d.a,4)+' V');put('low',f(d.lo,3)+' V');put('high',f(d.hi,3)+' V');
 powerGraph(k);scope(d);harmonicSpectrum(d,p);
 const tip=d.vce<.2?'The negative peak is flattening. Increase the power one step and compare the two peaks.':p<5?'The remaining error is hard to see on the full voltage scale. Switch to magnified distortion.':'Compare this reading with the other loads at the same power. Watch what happens to the minimum QVAS voltage.';
 put('finding',names[mode]+' at '+p+' W · QVAS has '+f(d.vce,3)+' V left at its closest approach to saturation. '+(p===42?'This is overload. Reduce the power to see the negative peak recover.':tip));
 el('compare').innerHTML=curves.map((arr,j)=>{
  const b=arr[k];
  return row([names[j],f(b.p,4),pct(b.thd),j===1?f(b.imin,4):f(b.imin,3)+'–'+f(b.imax,3),f(b.vce,3)+' V'],j===mode);
 }).join('');
 put('stress','Revision C at '+p+' W · QCS sees up to '+f(c.stress,1)+' V emitter to collector. Its average collector dissipation is about '+f(c.loss,0)+' mW and the instantaneous peak is '+f(c.peak,0)+' mW. The generic PNP model does not establish a safe choice of device.');
 files(k);
}
el('level').oninput=render;el('trace').onchange=render;
el('expand').onchange=()=>{if(zoom()&&powers[+el('level').value]<28)el('level').value=powers.indexOf(35);render()};
el('powerGraph').onclick=e=>{
 const svg=el('powerGraph'),pt=svg.createSVGPoint();
 pt.x=e.clientX;pt.y=e.clientY;
 const x=pt.matrixTransform(svg.getScreenCTM().inverse()).x;
 let best=zoom()?powers.indexOf(28):0;
 powers.forEach((p,i)=>{if(X(p)>=70&&Math.abs(X(p)-x)<Math.abs(X(powers[best])-x))best=i});
 el('level').value=best;render();
};
document.querySelectorAll('[data-power]').forEach(b=>b.onclick=()=>{el('level').value=powers.indexOf(+b.dataset.power);render()});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;render()});
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>put('result',[
 'Preset feel tells us nothing about voltage headroom. Look at the QVAS readings.',
 'Yes. At 35 W, QVAS gains about 1.17 V of minimum headroom and THD falls sharply while the standing current changes very little.',
 'Count the volts instead. Which circuit gives QVAS more room at the negative peak?'
][+b.dataset.answer]));
el('bu').oninput=()=>{
 const u=+el('bu').value;
 put('buV',f(u,1)+' V');put('ohm','Voltage across RCVAS = '+f(30-u,1)+' V. Current = '+f(30-u,1)+' V ÷ 3 kΩ = '+f((30-u)/3)+' mA.');
};
el('bu').oninput();
el('targets').innerHTML=[[1,.01],[30,.05],[35,.1]].map(([p,t])=>{
 const k=powers.indexOf(p);
 return row([p+' W','&lt; '+t+'%',...curves.map(a=>pct(a[k].thd)),curves[2][k].thd<t?'Meets':'Misses']);
}).join('');
const rows=['load,target_W,actual_AC_W,input_peak_V,THD_percent,out_min_V,out_max_V,feed_min_mA,feed_max_mA,min_QVAS_Vce_V'];
curves.forEach((a,j)=>a.forEach((b,k)=>rows.push([['B','ideal','C'][j],powers[k],b.p,b.a,b.thd,b.lo,b.hi,b.imin,b.imax,b.vce].join(','))));
download('csv','WF35-02D-sweep.csv',rows.join('\r\n'));
render();
})();
