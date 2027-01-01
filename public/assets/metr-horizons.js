/* Data adapted from METR, https://metr.org/time-horizons/ (CC BY 4.0).
   Source snapshot: 8 September 2026. Units in the embedded data are minutes. */
(() => {
if (customElements.get('metr-horizons')) return;
const data = [{"id":"gpt2","model":"GPT-2","date":"2019-02-14","suite":"v1.0","p50_min":0.053778,"p50_low_min":0.009994,"p50_high_min":0.141825,"p80_min":0.0128,"p80_low_min":0.001589,"p80_high_min":0.068612},{"id":"davinci_002","model":"GPT-3","date":"2020-05-28","suite":"v1.0","p50_min":0.144057,"p50_low_min":0.093319,"p50_high_min":0.221209,"p80_min":0.056238,"p80_low_min":0.034813,"p80_high_min":0.105813},{"id":"gpt_3_5_turbo_instruct","model":"GPT-3.5","date":"2022-03-15","suite":"v1.0","p50_min":0.599247,"p50_low_min":0.255148,"p50_high_min":1.115905,"p80_min":0.25538,"p80_low_min":0.141649,"p80_high_min":0.492933},{"id":"gpt_4","model":"GPT-4","date":"2023-03-14","suite":"v1.1","p50_min":3.987428,"p50_low_min":1.93292,"p50_high_min":7.995283,"p80_min":0.889561,"p80_low_min":0.342984,"p80_high_min":2.523746},{"id":"gpt_4_1106_inspect","model":"GPT-4 Nov '23","date":"2023-11-06","suite":"v1.1","p50_min":4.044959,"p50_low_min":1.866859,"p50_high_min":8.443226,"p80_min":0.783032,"p80_low_min":0.276599,"p80_high_min":2.358414},{"id":"claude_3_opus_inspect","model":"Claude 3 Opus","date":"2024-03-04","suite":"v1.1","p50_min":3.952262,"p50_low_min":1.706313,"p50_high_min":8.76484,"p80_min":0.638973,"p80_low_min":0.190491,"p80_high_min":2.118276},{"id":"gpt_4_turbo_inspect","model":"GPT-4 Turbo","date":"2024-04-09","suite":"v1.1","p50_min":3.732787,"p50_low_min":1.980046,"p50_high_min":6.736613,"p80_min":0.927933,"p80_low_min":0.428277,"p80_high_min":2.196806},{"id":"gpt_4o_inspect","model":"GPT-4o","date":"2024-05-13","suite":"v1.1","p50_min":6.991195,"p50_low_min":4.001482,"p50_high_min":12.905741,"p80_min":1.267009,"p80_low_min":0.562997,"p80_high_min":3.01517},{"id":"claude_3_5_sonnet_20240620_inspect","model":"Claude 3.5 Sonnet (June)","date":"2024-06-20","suite":"v1.1","p50_min":11.395377,"p50_low_min":5.489734,"p50_high_min":22.384214,"p80_min":1.671757,"p80_low_min":0.57927,"p80_high_min":4.573519},{"id":"o1_preview","model":"o1-preview","date":"2024-09-12","suite":"v1.1","p50_min":20.326586,"p50_low_min":11.716193,"p50_high_min":33.379877,"p80_min":4.420545,"p80_low_min":2.012646,"p80_high_min":8.912444},{"id":"claude_3_5_sonnet_20241022_inspect","model":"Claude 3.5 Sonnet (Oct)","date":"2024-10-22","suite":"v1.1","p50_min":20.522872,"p50_low_min":10.144026,"p50_high_min":40.82028,"p80_min":2.595677,"p80_low_min":0.89379,"p80_high_min":7.363864},{"id":"o1_inspect","model":"o1","date":"2024-12-05","suite":"v1.1","p50_min":38.831588,"p50_low_min":21.164512,"p50_high_min":64.95249,"p80_min":7.090121,"p80_low_min":3.036033,"p80_high_min":16.640636},{"id":"claude_3_7_sonnet_inspect","model":"Claude 3.7 Sonnet","date":"2025-02-24","suite":"v1.1","p50_min":60.388937,"p50_low_min":33.006168,"p50_high_min":104.226017,"p80_min":12.09179,"p80_low_min":4.575608,"p80_high_min":28.889879},{"id":"o3_inspect","model":"o3","date":"2025-04-16","suite":"v1.1","p50_min":119.732634,"p50_low_min":74.615398,"p50_high_min":190.943818,"p80_min":29.981603,"p80_low_min":15.127348,"p80_high_min":57.823511},{"id":"claude_4_opus_inspect","model":"Claude Opus 4","date":"2025-05-22","suite":"v1.1","p50_min":100.366123,"p50_low_min":59.994073,"p50_high_min":163.454074,"p80_min":20.429752,"p80_low_min":8.483125,"p80_high_min":41.937268},{"id":"claude_4_1_opus_inspect","model":"Claude Opus 4.1","date":"2025-08-05","suite":"v1.1","p50_min":100.472004,"p50_low_min":59.272391,"p50_high_min":159.451918,"p80_min":23.455761,"p80_low_min":10.538456,"p80_high_min":47.785951},{"id":"gpt_5_2025_08_07_inspect","model":"GPT-5","date":"2025-08-07","suite":"v1.1","p50_min":203.012577,"p50_low_min":112.641357,"p50_high_min":405.551565,"p80_min":38.312431,"p80_low_min":19.184874,"p80_high_min":70.093125},{"id":"gemini_3_pro","model":"Gemini 3 Pro","date":"2025-11-18","suite":"v1.1","p50_min":224.325884,"p50_low_min":139.565157,"p50_high_min":379.235434,"p80_min":54.142849,"p80_low_min":25.650451,"p80_high_min":103.295501},{"id":"gpt_5_1_codex_max_inspect","model":"GPT-5.1-Codex-Max","date":"2025-11-19","suite":"v1.1","p50_min":223.714694,"p50_low_min":134.31077,"p50_high_min":396.206723,"p80_min":50.632499,"p80_low_min":27.30204,"p80_high_min":88.365435},{"id":"claude_opus_4_5_inspect","model":"Claude Opus 4.5","date":"2025-11-24","suite":"v1.1","p50_min":292.994594,"p50_low_min":161.717714,"p50_high_min":623.704698,"p80_min":49.430584,"p80_low_min":20.660485,"p80_high_min":104.641318},{"id":"gpt_5_2","model":"GPT-5.2 (high)","date":"2025-12-11","suite":"v1.1","p50_min":352.249302,"p50_low_min":198.067494,"p50_high_min":815.177445,"p80_min":66.002649,"p80_low_min":31.665111,"p80_high_min":131.730719},{"id":"claude_opus_4_6_inspect","model":"Claude Opus 4.6","date":"2026-02-05","suite":"v1.1","p50_min":718.80683,"p50_low_min":316.685725,"p50_high_min":3633.786163,"p80_min":69.874587,"p80_low_min":27.026521,"p80_high_min":170.437873},{"id":"gpt_5_3_codex","model":"GPT-5.3-Codex (high)","date":"2026-02-05","suite":"v1.1","p50_min":349.530732,"p50_low_min":194.913134,"p50_high_min":816.351994,"p80_min":54.739407,"p80_low_min":22.361504,"p80_high_min":122.058963},{"id":"gemini_3_1_pro","model":"Gemini 3.1 Pro","date":"2026-02-19","suite":"v1.1","p50_min":384.147435,"p50_low_min":233.50073,"p50_high_min":694.750898,"p80_min":89.801503,"p80_low_min":52.025934,"p80_high_min":158.618017},{"id":"gpt_5_4","model":"GPT-5.4 (xhigh)","date":"2026-03-05","suite":"v1.1","p50_min":341.735276,"p50_low_min":186.581591,"p50_high_min":768.779526,"p80_min":53.877851,"p80_low_min":23.957027,"p80_high_min":108.679232},{"id":"claude_mythos_preview_early_inspect","model":"Claude Mythos Preview (early)","date":"2026-04-07","suite":"v1.1","p50_min":1044.780145,"p50_low_min":508.876789,"p50_high_min":3304.261235,"p80_min":185.911829,"p80_low_min":97.30292,"p80_high_min":398.514614}];
const time = d => Date.parse(d.date);
const labelDate = d => new Date(time(d)).toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"});
function duration(m) {
  if(m<1) return +(m*60).toFixed(1)+' sec';
  if(m<10) return +m.toFixed(1)+' min';
  if(m<59.5) return Math.round(m)+' min';
  const t=Math.round(m), minutes=t%60;
  return Math.floor(t/60)+' hr'+(minutes?' '+minutes+' min':'');
}
const template = `
<style>
:host{display:block;--c-ink:var(--ink,#1a1815);--c-muted:var(--muted,#56524b);--c-grid:var(--hairline,#ddd8cf);--c-axis:var(--faint,#8d8779);--c-paper:var(--paper,#fbfaf8);--red:var(--maroon,#800000);color:var(--c-ink);font:300 15px/1.5 var(--sans,Roboto,sans-serif);background:transparent;container-type:inline-size}
*{box-sizing:border-box}figure,p{margin:0}a{color:inherit;text-underline-offset:3px}
header,.controls,.bottom,.legend,.group,.reading{display:flex;align-items:center;flex-wrap:wrap}
header,.bottom,.reading{justify-content:space-between;gap:12px}
h3{font:500 clamp(24px,2.2cqw,30px)/1.15 var(--sans,Roboto,sans-serif);letter-spacing:-.01em;margin:0}
.controls{gap:14px}.group{gap:0;border:1px solid var(--c-axis)}
button,select{border:0;border-radius:0;background:transparent;color:var(--ink,#1a1815);cursor:pointer;font:inherit;font-size:15px;padding:8px 13px;min-height:36px}
button:hover,select:hover{background:var(--fog,#f0f0ec)}
button[aria-pressed=true]{background:var(--maroon-fill,#800000);border-color:var(--maroon-fill,#800000);color:white}
select{border:1px solid var(--c-axis);max-width:100%;padding:5px 8px}
:focus-visible{outline:2px solid var(--red);outline-offset:3px}
.intro{margin:10px 0 19px;max-width:72ch;color:var(--c-muted);font-size:clamp(17px,1.55cqw,20px)}
.legend{gap:8px 21px;font-size:16px;color:var(--c-ink)}
.plot{position:relative;max-width:100%}.tip{position:absolute;background:var(--c-paper);color:var(--c-ink);border:1px solid var(--c-grid);border-top:3px solid var(--red);padding:13px 15px;width:min(325px,98%);pointer-events:none;font-size:15px;box-shadow:0 5px 14px #3014000c}
.tip strong{font-size:18px}.date{font-size:14px;color:var(--muted);margin-top:2px}
.value{font:500 22px var(--sans,Roboto,sans-serif);color:var(--ink,#1a1815);white-space:nowrap}
.lens{width:110px;height:59px;background:transparent;flex-shrink:0}
.warning{color:var(--red);font-size:13px;margin-top:5px}
.bottom{margin-top:8px;border-bottom:1px solid var(--c-grid);padding-bottom:15px}
.hint{font-size:15px;color:var(--c-muted)}
figcaption{margin-top:12px;color:var(--c-muted);font-size:15px;line-height:1.5}
details{margin-top:8px}summary{cursor:pointer;text-decoration:underline;text-underline-offset:3px;width:fit-content}
.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;text-align:left;font-variant-numeric:tabular-nums}
th,td{padding:7px 12px 7px 0;border-bottom:1px solid var(--c-grid);white-space:nowrap}
.sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
@container(max-width:640px){.controls{gap:8px}button{padding:7px 10px}.legend{font-size:12px;gap:12px}.intro{margin-bottom:12px}.bottom{gap:8px}.bottom select{width:100%}.tip{padding:9px 11px}.tip strong{font-size:15px}.reading{margin:4px 0}.value{font-size:20px}.lens{height:45px;width:92px}.hint{font-size:13px}}
</style>
<figure aria-label="METR task-completion time horizons">
<header><h3>How long can AI work independently?</h3>
<div class="controls">
<div class="group" role="group" aria-label="Predicted success rate">
<button data-p="50" aria-pressed="true">50% success</button><button data-p="80" aria-pressed="false">80%</button></div>
<select id="scale" aria-label="Vertical scale"><option value="linear">Linear scale</option><option value="log" selected>Log scale</option></select>
</div></header>
<p class="intro">Each dot is a model. The vertical axis shows the duration of tasks, measured by how long an expert human would take, that the model is estimated to complete successfully <b id="rate">50%</b> of the time.</p>
<div class="bottom" style="border:0;padding:0">
<div class="legend"><span><i class="line"></i>Record at release</span><span><i class="dot"></i>Other models</span></div>
<select id="range" aria-label="Zoom to release period"><option value="2019">All years</option><option value="2023">2023 onwards</option><option value="2025">2025 onwards</option><option value="2026">2026 only</option></select></div>
<div class="plot" tabindex="0" role="group" aria-label="Time horizon by release date. Use left and right arrows to inspect models, Enter to pin and Escape to clear.">
<svg id="graph" role="img" aria-label="Human expert task duration by model release date"></svg>
<div class="tip" hidden></div>
</div>
<div class="bottom"><p class="hint">Hover to magnify. Click or tap to pin. Use ← → to compare models.</p>
<select id="pick" aria-label="Inspect a model"></select></div>
<div class="sr" role="status" aria-live="polite"></div>
<figcaption>
Adapted from <a href="https://metr.org/time-horizons/" target="_blank" rel="noopener">METR Time Horizons</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>), updated September 8, 2026. Estimates above 16 hours are unreliable. The line connects successive records among measured models.
<details><summary>Data and methodology</summary>
<p>METR fits success rates to human expert task times. These times measure task difficulty, not how long the AI ran. The first three models use TH 1.0 and the rest use TH 1.1. Each column shows the estimate and its 95% confidence interval. Values are rounded. The record line uses the selected success rate and the full history, even when zoomed.</p>
<div class="scroll" tabindex="0"><table><thead><tr><th>Model</th><th>Released</th><th>50% success</th><th>80% success</th><th>Suite</th></tr></thead><tbody></tbody></table></div>
<a href="https://metr.org/assets/benchmark_results_1_1.yaml">METR source data</a></details>
</figcaption></figure>`;
class MetrHorizons extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'}).innerHTML=template}
 connectedCallback(){
  if(this.observer){this.observer.observe(this);return}
  const $=s=>this.shadowRoot.querySelector(s);
  const graph=$('#graph'),plot=$('.plot'),tip=$('.tip'),pick=$('#pick'),range=$('#range'),scale=$('#scale');
  let rate=50, dots=[], pinned=false, active=null, W,H, x,y, bottom,left,right,top;
  const key=()=> 'p'+rate, val=d=>d[key()+'_min'];
  const ci=(d,k)=>duration(d[k+'_low_min'])+' – '+duration(d[k+'_high_min']);
  const red='var(--red)',gray='var(--c-ink)';
  const line=(x1,y1,x2,y2,stroke,dash='')=>`<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" style="stroke:${stroke}" stroke-dasharray="${dash||'none'}"/>`;
  const text=(x,y,t,a='start',c=gray,size=15,weight)=>`<text x="${x}" y="${y}" text-anchor="${a}" style="fill:${c}${weight?`;font-weight:${weight}`:''}" font-size="${size}">${t}</text>`;
  $('tbody').innerHTML=data.map(d=>`<tr><td>${d.model}</td><td>${labelDate(d)}</td>${['p50','p80'].map(k=>`<td>${duration(d[k+'_min'])} (${ci(d,k)})</td>`).join('')}<td>${d.suite}</td></tr>`).join('');
  function draw(){
   W=Math.round(plot.clientWidth); if(W<100)return;
   const small=W<610,log=scale.value==='log',start=+range.value;
   H=small?412:Math.max(365,Math.min(495,Math.round(W*.38)));
   top=26;bottom=H-61;left=small?56:74;right=W-(small?17:34);
   const t0=Date.UTC(start,0,1),t1=Date.UTC(2026,3,25);
   const shown=data.filter(d=>time(d)>=t0);
   const low=log?Math.min(...shown.map(val))*.64:0;
   const high=rate===50?(log?(start===2019?3150:1600):1200):(log?300:210);
   const f=log?Math.log:v=>v;
   x=t=>left+(t-t0)/(t1-t0)*(right-left);
   y=v=>bottom-(f(v)-f(low))/(f(high)-f(low))*(bottom-top);
   let record=0;
   dots=data.map(d=>{
    const best=val(d)>record; record=Math.max(record,val(d));
    return {d,x:x(time(d)),y:y(val(d)),best};
   }).filter(p=>time(p.d)>=t0);
   graph.setAttribute('width',W);graph.setAttribute('height',H);
   let s='';
   if(rate===50){
    const b=y(960);
    s+=`<rect x="${left}" y="${top}" width="${right-left}" height="${b-top}" fill="none"/>`;
    s+=text(left+5,Math.max(17,b-8),'Unreliable above 16 hr','start',red,14,400);
   }
   const yt=log?[1/60,5/60,.5,1,2,5,10,20,30,60,90,120,180,240,480,720,960]:
       rate===50?[0,240,480,720,960,1200]:[0,30,60,90,120,150,180,210];
   let prev=-100;
   for(const v of yt.slice().reverse()){
    if(v<low||v>high||y(v)-prev<33)continue;
    const yy=y(v);prev=yy;
    s+=line(left,yy,right,yy,v===960?'var(--red)':'var(--c-grid)',v===960?'4 4':'');
    s+=text(left-10,yy+4,v===0?'0':duration(v).replace(/(\d+) hr 30 min/,'$1.5 hr'),'end',gray,small?13:15);
   }
   s+=line(left,top,left,bottom,'var(--c-axis)')+line(left,bottom,right,bottom,'var(--c-axis)');
   const ticks=[];
   if(start===2026||start===2025){
    for(let m=0;m<=(2026-start)*12+3;m+=start===2026?1:small?6:3){
     const t=Date.UTC(start,m,1);ticks.push([t,new Date(t).toLocaleDateString('en-US',{month:'short',year:start===2026?undefined:'2-digit',timeZone:'UTC'})]);
    }
   }else for(let yr=2026;yr>=start;yr-=small&&start===2019?2:1)ticks.push([Date.UTC(yr,0,1),yr]);
   for(const [t,l] of ticks)s+=line(x(t),bottom,x(t),bottom+5,gray)+text(x(t),bottom+22,l,'middle',gray,small?13:15);
   s+=text((left+right)/2,H-8,start===2026?'Model release date · 2026':'Model release date','middle','var(--c-muted)',15);
   s+=`<polyline points="${dots.filter(p=>p.best).map(p=>p.x+','+p.y).join(' ')}" fill="none" style="stroke:${red}" stroke-width="2" stroke-linejoin="round"/>`;
   for(const p of dots){
    s+=`<circle data-id="${p.d.id}" cx="${p.x}" cy="${p.y}" r="${small?4.1:5.2}" style="fill:${p.best?red:'var(--c-paper)'};stroke:${p.best?'var(--c-paper)':red}" stroke-width="1.6"/>`;
   }
   if(!small&&log&&start===2019){
    for(const [id,name] of [['gpt2','GPT-2'],['gpt_3_5_turbo_instruct','GPT-3.5'],['gpt_4','GPT-4'],['o3_inspect','o3'],['claude_mythos_preview_early_inspect','Mythos Preview (early)']]){
     const p=dots.find(z=>z.d.id===id);
     const last=p===dots.at(-1);if(last&&rate===80&&W<825)continue;
     s+=text(last?p.x-12:p.x-4,last?p.y-9:p.y-15,name,last?'end':id==='gpt2'?'start':'end','var(--c-ink)',15);
    }
   }
   graph.innerHTML=s+'<g class="focus" pointer-events="none"></g>';
   pick.innerHTML='<option value="">Inspect a model</option>'+dots.map(p=>`<option value="${p.d.id}">${p.d.model}</option>`).join('');
   const keep=dots.find(p=>p.d.id===active);
   if(keep)show(keep);else clear();
  }
  function clear(){
   active=null;pinned=false;tip.hidden=true;pick.value='';$('.focus').innerHTML='';$('.sr').textContent='';
  }
  function show(p){
   const d=p.d;active=d.id;pick.value=pinned?active:'';
   const v=val(d),k=key();
   const warn=v>960?'Unreliable above 16 hr':d[k+'_high_min']>960?'Interval extends beyond 16 hr':'';
   const lo=Math.min(bottom,y(d[k+'_low_min'])),hi=Math.max(top,y(d[k+'_high_min']));
   $('.focus').innerHTML=line(left,p.y,p.x,p.y,'var(--c-axis)','3 4')+line(p.x,p.y,p.x,bottom,'var(--c-axis)','3 4')+
    line(p.x,lo,p.x,hi,red)+line(p.x-4,lo,p.x+4,lo,red)+line(p.x-4,hi,p.x+4,hi,red)+
    `<circle cx="${p.x}" cy="${p.y}" r="14" fill="none"/><circle cx="${p.x}" cy="${p.y}" r="8" style="fill:${red};stroke:var(--c-paper)" stroke-width="2"/>`;
   const z=3, xx=q=>55+z*(q.x-p.x), yy=q=>30+z*(q.y-p.y);
   const lens=`<svg class="lens" viewBox="0 0 110 60" aria-hidden="true">${line(55,0,55,60,'var(--c-grid)')+line(0,30,110,30,'var(--c-grid)')}
    <polyline points="${dots.filter(q=>q.best).map(q=>xx(q)+','+yy(q)).join(' ')}" fill="none" style="stroke:var(--c-axis)" stroke-width="1.4"/>
    ${dots.filter(q=>q!==p).map(q=>`<circle cx="${xx(q)}" cy="${yy(q)}" r="3.6" style="fill:${q.best?red:'var(--c-paper)'};stroke:${red}"/>`).join('')}
    <circle cx="55" cy="30" r="6" style="fill:${red};stroke:var(--c-paper)" stroke-width="1.5"/>${text(5,13,'3×','start',red,11)}</svg>`;
   tip.innerHTML=`<strong>${d.model}</strong><div class="date">${labelDate(d)} · TH ${d.suite}${pinned?' · Pinned':''}</div>
    <div class="reading"><div><div class="value">${duration(v)}</div>${rate}% success</div>${lens}</div>
    95% CI &nbsp; ${ci(d,k)}${warn?'<div class="warning">'+warn+'</div>':''}`;
   tip.hidden=false;
   tip.style.left=(W<740?(W-tip.offsetWidth)/2:p.x>W/2?left:right-tip.offsetWidth-6)+'px';
   tip.style.top=((W>=740?p.x<=W/2:p.y<(bottom+top)/2)?bottom-tip.offsetHeight+6:(W>=740&&rate===50?y(960)+5:top-4))+'px';
   $('.sr').textContent=[d.model,labelDate(d),rate+'% success',duration(v),'95% confidence interval '+ci(d,k),warn].join(', ');
  }
  function nearest(e){
   const box=graph.getBoundingClientRect(),dists=dots.map(p=>Math.hypot(p.x-e.clientX+box.left,p.y-e.clientY+box.top));
   const dist=Math.min(...dists);
   return dist<=(e.pointerType==='touch'?36:30)?dots[dists.indexOf(dist)]:null;
  }
  graph.onpointermove=e=>{
   if(pinned||e.pointerType==='touch')return;
   const p=nearest(e);if(!p){if(active)clear()}else if(active!==p.d.id)show(p);
  };
  graph.onpointerleave=()=>{if(!pinned)clear()};
  graph.onclick=e=>{
   const p=nearest(e);if(!p||pinned&&active===p.d.id){clear();return}
   pinned=true;show(p);plot.focus({preventScroll:true});
  };
  plot.onkeydown=e=>{
   let i=dots.findIndex(p=>p.d.id===active);
   if(e.key==='ArrowRight')i=Math.min(dots.length-1,i+1);
   else if(e.key==='ArrowLeft')i=i<0?dots.length-1:Math.max(0,i-1);
   else if(e.key==='Home')i=0;
   else if(e.key==='End')i=dots.length-1;
   else if(e.key==='Enter'||e.key===' '){if(pinned){clear();e.preventDefault();return}if(i<0)i=0}
   else return;
   e.preventDefault();pinned=true;show(dots[i]);
  };
  this.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
  pick.onchange=()=>{if(!pick.value){clear();return}pinned=true;show(dots.find(p=>p.d.id===pick.value));plot.focus({preventScroll:true})};
  for(const b of this.shadowRoot.querySelectorAll('[data-p]'))b.onclick=()=>{
   rate=+b.dataset.p;$('#rate').textContent=rate+'%';
   for(const item of this.shadowRoot.querySelectorAll('[data-p]'))item.setAttribute('aria-pressed',item===b);
   draw();
  };
  range.onchange=scale.onchange=draw;
  draw();this.observer=new ResizeObserver(()=>{if(W!==Math.round(plot.clientWidth))draw()});this.observer.observe(this);
 }
 disconnectedCallback(){this.observer?.disconnect()}
}
customElements.define('metr-horizons',MetrHorizons);
})();
