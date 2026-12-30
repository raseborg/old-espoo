// Main page: the map wheel, the strength slider and the place search.
shell();let n=era0(),lastK,raf,W=[],hold=0,settle;
const wh=$('wheel'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function done(){cancelAnimationFrame(raf);clearTimeout(done.t);S.a=ERAS[n].k;S.b=null;S.t=0;render()}
function show(i){if(i===n)return;done();const from=ERAS[n].k;n=i;S.a=from;S.b=ERAS[n].k;info();const T0=performance.now();(function f(now){const u=Math.max(0,Math.min(1,(now-T0)/350));S.t=u*(2-u);render();if(u<1)raf=requestAnimationFrame(f);else done()})(T0);done.t=setTimeout(done,450)}
function info(){const e=ERAS[n];if(!$('maps').hidden){mapsNow=n;fillMaps()}checkCover(e.k);if(e.k!==lastK&&note(e.k))say(note(e.k));lastK=e.k}
// the wheel holds only the maps that exist for this spot (plus the chosen one)
const iw=()=>wh.firstChild?wh.firstChild.getBoundingClientRect&&wh.firstChild.offsetWidth:74,pos=()=>wh.scrollLeft/iw();
function build(){const w=ERAS.map((e,i)=>i).filter(i=>i===n||covered(ERAS[i].k)).sort((a,b)=>parseInt(ERAS[a].y)-parseInt(ERAS[b].y)||a-b),sig=w.map(i=>i+ERAS[i].y+ERAS[i].d).join();if(build.s===sig)return;build.s=sig;W=w;
 wh.replaceChildren(...w.map((i,j)=>{const b=el('button'),e=ERAS[i];b.tabIndex=-1;b.setAttribute('role','option');b.append(el('strong','',e.y),el('small','',e.d));b.onclick=()=>{if(!wh.moved)spin(j)};return b}));put_(W.indexOf(n));}
function put_(j){hold=performance.now()+250;wh.style.scrollBehavior='auto';wh.scrollLeft=j*iw();bend()}
function spin(j){j=Math.max(0,Math.min(W.length-1,j));const a=wh.scrollLeft,b=j*iw(),T=performance.now(),D=calm?1:Math.min(520,180+Math.abs(b-a)*.6);cancelAnimationFrame(spin.r);clearTimeout(spin.t);wh.classList.add('drag');(function f(){const u=Math.min(1,(performance.now()-T)/D);wh.scrollLeft=a+(b-a)*(1-(1-u)**3);if(u<1)spin.r=requestAnimationFrame(f)})();spin.t=setTimeout(()=>{cancelAnimationFrame(spin.r);wh.scrollLeft=b;wh.classList.remove('drag')},D+40)}
function bend(){const p=pos(),c=Math.round(p);[...wh.children].forEach((b,j)=>{const d=j-p,a=Math.min(4,Math.abs(d));b.style.opacity=Math.max(.12,1-a*.24);b.style.transform=calm?'':`rotateY(${Math.max(-60,Math.min(60,d*-17))}deg) scale(${1.22-Math.min(1,a)*.22-Math.max(0,a-1)*.05})`;b.classList.toggle('cur',j===c);b.setAttribute('aria-selected',j===c)})}
wh.addEventListener('scroll',()=>{bend();clearTimeout(settle);if(performance.now()<hold)return;settle=setTimeout(()=>{if(dx!==null&&wh.moved)return;const j=Math.max(0,Math.min(W.length-1,Math.round(pos())));show(W[j])},130)},{passive:true});
// mouse: drag and roll
let dx=null,sl;wh.onpointerdown=e=>{cancelAnimationFrame(spin.r);clearTimeout(spin.t);wh.classList.remove('drag');wh.moved=false;if(e.pointerType==='mouse'){dx=e.clientX;sl=wh.scrollLeft}};addEventListener('pointermove',e=>{if(dx===null)return;if(Math.abs(e.clientX-dx)>4){wh.moved=true;wh.classList.add('drag')}if(wh.moved)wh.scrollLeft=sl-(e.clientX-dx)});
addEventListener('pointerup',()=>{if(dx===null)return;dx=null;if(wh.moved){const j=Math.round(pos());spin(j);setTimeout(()=>wh.moved=false,30)}});
let roll=0;wh.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();const now=performance.now();if(now-roll<110)return;roll=now;spin(Math.round(pos())+Math.sign(e.deltaY))},{passive:false});
wh.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,PageDown:-3,PageUp:3}[e.key];if(d){spin(Math.round(pos())+d);e.preventDefault()}};
function go(i){show(i);build.s='';build()}
mapsPick=go;$('nm').onclick=()=>$('maps').hidden?openMaps(n):closeSite();
$('g').oninput=()=>{const v=$('g').value;S.g=v/100;$('g').style.setProperty('--p',v+'%');render()};
map.on('moveend',()=>{build();info()});document.addEventListener('lang',()=>{build();info()});addEventListener('resize',()=>put_(W.indexOf(n)));
// place search: names are in the page; addresses are asked from OpenStreetMap only when you choose to
let PL,pin,ask=0;const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
async function names(){if(!PL){const J=await(await fetch('places.json?v='+V)).json();PL=J.p.map(a=>({fi:a[0],sv:a[1],la:a[2],lo:a[3],w:a[4],m:J.m[a[5]],k:[fold(a[0]),fold(a[1])]}))}return PL}
const near=p=>p.m?(LANG==='sv'&&p.m[1]||p.m[0]):'';
function openFind(){closeSite();$('lay').hidden=true;$('find').hidden=false;$('fq').value='';$('res').replaceChildren();$('fq').focus();names().catch(()=>{})}
function closeFind(){$('find').hidden=true;$('fq').blur()}
function jump(la,lo,z,name){closeFind();if(pin)pin.remove();pin=L.circleMarker([la,lo],{pane:'dots',radius:11,color:'#16181a',weight:3,fill:false,interactive:false}).addTo(map);map.setView([la,lo],z,{animate:false});if(name)say(name,2500);setTimeout(()=>{if(pin)pin.remove();pin=null},9000)}
function row(a,b,f){const x=el('button','',a);x.type='button';if(b)x.append(el('small','',b));x.onclick=f;return x}
async function suggest(){const q=$('fq').value.trim(),f=fold(q),id=++ask,r=$('res');if(!f){r.replaceChildren();return}await names();if(id!==ask)return;
 const c=map.getCenter(),hit=PL.map(p=>{const s=Math.min(...p.k.map(k=>!k?9:k===f?0:k.startsWith(f)?1:k.split(/[\s-]/).some(w=>w.startsWith(f))?2:f.length>2&&k.includes(f)?3:9));return s<9?[s*100+p.w*8+Math.min(7,Math.hypot((p.la-c.lat)*2,p.lo-c.lng)*8),p]:null}).filter(Boolean).sort((a,b)=>a[0]-b[0]).slice(0,7).map(x=>x[1]);
 r.replaceChildren(...hit.map(p=>{const sv=LANG==='sv'&&p.sv,a=sv||p.fi,o=sv?p.fi:p.sv;return row(o?`${a} (${o})`:a,p.w>1?near(p):'',()=>jump(p.la,p.lo,p.w<2?13:p.w<5?14.5:15.5,a))}));if(q.length>2)r.append(row(t('addr',q),'',()=>address(q)))}
async function address(q){const id=++ask,r=$('res');r.replaceChildren(el('p','',t('searching')));try{const j=await(await fetch('https://nominatim.openstreetmap.org/search?'+new URLSearchParams({q,format:'jsonv2',limit:6,viewbox:'22.8,60.95,26.7,59.7',bounded:1,'accept-language':LANG+',fi'}))).json();if(id!==ask)return;
 r.replaceChildren(...(j.length?[...new Map(j.map(x=>{const p=x.display_name.split(', '),h=p.findIndex((v,i)=>i<2&&/^\d{1,4}\s?[a-zA-Z]?$/.test(v)),a=h>=0&&p[h+1]?p[h+1]+' '+p[h]:p[0],rest=p.slice(h>=0?h+2:1).filter(v=>!/^\d{5}$|seutukunta|Uusimaa|Nyland|Manner-|Fasta|Mainland|Suomi|Finland|ekonomiska/.test(v)).slice(0,3).join(', ');return[a+rest,[a,rest,x]]})).values()].map(([a,b,x])=>row(a,b,()=>jump(+x.lat,+x.lon,16,a))):[el('p','',t('nores'))]))}catch(e){if(id===ask)r.replaceChildren(el('p','',t('serr')))}}
$('fb').onclick=openFind;$('fx').onclick=closeFind;$('fq').oninput=suggest;$('find').querySelector('form').onsubmit=e=>{e.preventDefault();const b=$('res').querySelector('button');if(b)b.click()};$('find').onkeydown=e=>{if(e.key==='Escape')closeFind()};map.on('click',closeFind);
start();done();build();info();const g0=Q.get('ghost')?60:+(Q.get('strength')||100);$('g').value=g0;$('g').oninput();
