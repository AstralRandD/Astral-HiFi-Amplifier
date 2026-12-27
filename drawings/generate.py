"""Regenerate the five W&F 35 print sheets and both PDF sizes. Run from repo root with Inkscape and PyMuPDF."""
from pathlib import Path
import subprocess, re, fitz
out=Path('drawings')
out.mkdir(exist_ok=True)
raw=Path('wf35-component-build.svg').read_text()
# Print-only label spacing. Leave the electrical geometry in the original SVG.
def position(match):
 x,y,attrs,label=match.groups()
 if label.startswith(('GENERIC ','0.22 Ω values','transistor parts','VAS resistors','behavioural control')) or (x,y)==('716','628') or x=='1240':
  return ''
 if 'class="model"' in attrs:
  x=str(int(x)+13)
  attrs+=' style="font-size:12px"'
 if label in ("BDOWN","BUP"): attrs+=' style="font-size:16px"'
 if label=="FB": y=str(int(y)-34)
 if label=="V−": y="864"; x="225"; attrs+=' style="font-size:16px"'
 if label=="−30 V": y="886"; attrs+=' style="font-size:18px"'
 if label.startswith('BOUT'):
  attrs+=' style="font-size:16px;paint-order:stroke;stroke:white;stroke-width:3px"'
  y=str(int(y)-34 if x=='1729' or y=='600' else 30+int(y))
 x,y={
 'PNP LONG-TAILED PAIR':(436,420),'RCVAS':(1015,378),'3 kΩ':(1015,406),
 'CCOMP':(1025,455),'150 pF':(990,520),'VAS':(1120,466),
 'V(VAS) + 1.30 V':(1340,382),'V(VAS) − 1.30 V':(1340,657),
 'RVE':(1060,804),'270 Ω':(1060,834),'1 Vpk · 1 kHz':(63,701),
 'test input only':(63,726),'RLOAD · 8 Ω':(2180,560)
 }.get(label,(x,y))
 return f'<text x="{x}" y="{y}"{attrs}>{label}</text>'
raw=re.sub(r'<text x="(\d+)" y="(\d+)"([^>]*)>([^<]*)</text>',position,raw)
raw=raw.replace('<path d="M692 603h24l18 17-18 17h-24z" class="tag"/>',"")
defs=raw[raw.index('<defs>'):raw.index('</defs>')+7]
defs=re.sub('#[0-9a-fA-F]{6}',lambda m: '#fff' if m[0] in ['#fffdf8','#edf5ef','#fffaf0'] else '#000',defs)
defs=defs.replace('</style>', '.known{stroke-width:8}</style>')
titles=['Output pair and load','Drivers and bias sources','Voltage amplifier','Differential pair and feedback','Complete circuit']
for i,start in enumerate(['Output pair','Behavioural ideal','VAS','Differential pair','Supply rails']):
 left=[1640,1160,935,405,0][i]
 bottom=[1040,1040,1040,1300,1530][i]
 end=['<!-- Feedback','<!-- Unfinished','</svg>'][max(0,i-2)]
 body=raw[raw.index('<!-- '+start):raw.index(end)]
 if i<4:body+=f'<path d="M{left} 320H1950M{left} 980H1950" class="rail"/>'
 body=body.replace('#162b43','#000').replace('#873d52','#000').replace('Values shown in amber are starting references, not final build choices.','Values are provisional except where marked with a heavy outline.')
 scale=min(2280/(2300-left),1360/(bottom-245))
 x=1160-(2300+left)/2*scale
 y=695-(bottom+245)/2*scale
 name='WF35-01-A-'+('complete' if i==4 else 'stage-'+str(i+1))
 svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="2320" height="1570" viewBox="0 0 2320 1570">
{defs}
<rect x="2" y="2" width="2316" height="1566" fill="white" stroke="black" stroke-width="3"/>
<g transform="translate({x} {y}) scale({scale})">{body}</g>
<path d="M2 1390H2318M1160 1390V1568M1920 1390V1568" fill="none" stroke="black" stroke-width="3"/>
<g font-family="Arial, sans-serif" font-size="30">
<text x="34" y="1444" font-size="36" font-weight="bold">{titles[i]} · {i+1}/5</text>
<text x="34" y="1494">Heavy outline = known value · Dashed = ideal or unfinished</text>
<text x="34" y="1538">Other values provisional · 35 W into 8 Ω · ±30 V model rails</text>
<text x="1190" y="1444" font-size="36" font-weight="bold">Astral College · W&amp;F 35</text>
<text x="1190" y="1494">One channel · SPICE v0.1</text>
<text x="1190" y="1538">Concept only · Unverified for construction</text>
<text x="1950" y="1444" font-weight="bold">WF35-01 · Rev A</text>
<text x="1950" y="1494">27 Dec 2026</text>
<text x="1950" y="1538">Sheet 1 of 1</text></g></svg>'''
 path=out/(name+'.svg')
 path.write_text(svg)
 data=subprocess.check_output(['inkscape',str(path),'--export-type=pdf','--export-filename=-'])
 src=fitz.open('pdf',data)
 for paper,w,h in [('A4',297,210),('A3',420,297)]:
  doc=fitz.open()
  mm=72/25.4
  page=doc.new_page(width=w*mm,height=h*mm)
  page.show_pdf_page(fitz.Rect(10*mm,10*mm,(w-10)*mm,(h-10)*mm),src,0)
  doc.set_metadata({'title':name+' '+paper,'author':'Astral College'})
  pdf=out/(name+'-'+paper+'.pdf')
  doc.save(pdf,deflate=True,garbage=4)
  check=fitz.open(pdf)
  assert len(check)==1 and not check[0].get_images() and len(check[0].get_drawings())>10
  print(pdf,len(check[0].get_drawings()),pdf.stat().st_size)
  if paper=='A4':check[0].get_pixmap().save('/tmp/wf'+str(i)+'.png')
