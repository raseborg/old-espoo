// Shared map engine. The page files (a.html, b.html, c.html) only decide how it looks and is controlled.
const $=i=>document.getElementById(i),V='8';
const REG=window.REGION||{bounds:[[60.13,24.53],[60.27,24.875]],at:[60.2185,24.803,15],era:'senate',aerial:['a2024','2024'],src:SRC.espoo,title:{fi:'Vanha Espoo',sv:'Gamla Esbo',en:'Old Espoo'},
 eras:[['parish','1750','parish',13,['parish1750']],['kings','1780–82','king',14,['king']],['senate','1870–1907','senate',14,['senate']],['pit','1919–56','landpar',14,['pit','1919–56']],['top','1932–45','topo',14,['top','1932–45']],['tal','1936','econ',13,['tal']],['a1950','1950','aerial',14,['airE',1950]],['m1958','1958','espoo',14,['espoo58']],['p60','1960–67','basic',14,['per','1960–67']],['a1969','1969','aerial',14,['airE',1969]],['a1976','1976','aerial',14,['airE',1976]],['m1976','1976','guide',14,['guide76']],['p80','1981–91','basic',14,['per','1981–91']]],note:{parish:'n_parish',kings:'n_kings'}};
const B=L.latLngBounds(REG.bounds),ERAS=REG.eras.map(([k,y,kind,z,st])=>({k,y,z,st,get d(){return t(kind)}})),note=k=>REG.note[k]&&t(REG.note[k]);
const map=L.map('map',{minZoom:11,maxZoom:18,maxBounds:B.pad(.25),zoomControl:false,zoomSnap:.5,attributionControl:false}).setView(REG.at.slice(0,2),REG.at[2]);
for(const[n,z]of[['o1',300],['o2',310],['area',420]])map.createPane(n).style.zIndex=z;
const tile=(k,p,z)=>L.tileLayer(`tiles/${k}/${z}/{x}/{y}.webp?v=${V}`,{pane:p,minNativeZoom:z,maxNativeZoom:z,maxZoom:18,bounds:B.pad(.05),errorTileUrl:'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='});
const ZB=k=>k==='lidar'?15:REG.az||14;
const base={today:tile('today','tilePane',14),[REG.aerial[0]]:tile(REG.aerial[0],'tilePane',ZB(REG.aerial[0])),lidar:tile('lidar','tilePane',15)};
const S={a:null,b:null,t:0,g:1,mode:'full',cx:.5,r:.36,base:'today'},lay={o1:null,o2:null},cache={};
function put(p,k){if(lay[p]===k)return;if(lay[p])map.removeLayer(cache[p+lay[p]]);lay[p]=k;if(k)(cache[p+k]=cache[p+k]||tile(k,p,ERAS.find(e=>e.k===k).z)).addTo(map)}
function render(){put('o1',S.a);put('o2',S.b);const p1=map.getPane('o1'),p2=map.getPane('o2'),g=S.g,t=S.t;
 p2.style.opacity=g*t;p1.style.opacity=g*(1-t)/Math.max(1e-6,1-(S.b?g*t:0));if(!S.b)p1.style.opacity=g*(1-t);
 const mul=S.base==='lidar'&&S.mode==='full'&&g<1;p1.style.mixBlendMode=mul?'multiply':'';p2.style.mixBlendMode=mul&&t>.99?'multiply':'';
 const s=map.getSize();let c='none';if(S.mode==='curtain'){const a=map.containerPointToLayerPoint([-400,-400]),b=map.containerPointToLayerPoint([s.x*S.cx,s.y+400]);c=`polygon(${a.x}px ${a.y}px,${b.x}px ${a.y}px,${b.x}px ${b.y}px,${a.x}px ${b.y}px)`}
 if(S.mode==='lens'){const o=map.containerPointToLayerPoint(lensAt());c=`circle(${lensR()}px at ${o.x}px ${o.y}px)`}
 p1.style.clipPath=p2.style.clipPath=c;document.dispatchEvent(new Event('render'))}
const lensR=()=>Math.min(map.getSize().x,map.getSize().y)*S.r,lensAt=()=>map.getSize().divideBy(2);
map.on('move zoom zoomend moveend resize viewreset',render);
function setBase(k){S.base=k;for(const n in base)n===k?base[n].addTo(map):map.removeLayer(base[n]);map.getPane('tilePane').style.filter=k==='lidar'?'brightness(1.45) contrast(1.35)':'';for(const b of document.querySelectorAll('[data-base]'))b.setAttribute('aria-pressed',b.dataset.base===k);render()}
function covered(k,ll=map.getCenter()){const c=COVER[k];if(!c)return false;const p=map.project(ll,c.z).divideBy(256),x=Math.floor(p.x),y=Math.floor(p.y),t=c.t[x+'/'+y];return !!t&&(t==='1'||t[Math.floor((p.y-y)*8)*8+Math.floor((p.x-x)*8)]==='1')}
function thumb(el,k,z,w,m=600){ // crop of this very spot, m metres wide
 const c=map.getCenter(),p=map.project(c,z).divideBy(256),x=Math.floor(p.x),y=Math.floor(p.y),s=w*(40075016*Math.cos(c.lat*Math.PI/180)/2**z)/m,h=el.clientHeight||w,cl=(v,q)=>Math.min(0,Math.max(q-s,q/2-v*s));
 el.style.backgroundImage=`url("tiles/${k}/${z}/${x}/${y}.webp?v=${V}")`;el.style.backgroundSize=s+'px';el.style.backgroundPosition=`${cl(p.x-x,w)}px ${cl(p.y-y,h)}px`}
let mt;function say(t,ms=5000){$('msg').textContent=t;$('msg').hidden=false;clearTimeout(mt);mt=setTimeout(()=>$('msg').hidden=true,ms)}
function checkCover(k){const n=$('nomap');if(!k||covered(k)){n.hidden=true;return}const e=ERAS.find(e=>e.k===k),at=ERAS.indexOf(e),ok=ERAS.map((x,i)=>[Math.abs(i-at),x,i]).filter(q=>covered(q[1].k)).sort((a,b)=>a[0]-b[0]).slice(0,3).sort((a,b)=>a[2]-b[2]).map(q=>q[1].y); /* nearest in time */n.textContent=ok.length?t('nocover',e.d,e.y,[...new Set(ok)].slice(0,3).join(', ')):t('outside');n.hidden=false}
// remains
const KEY=['#b3341e','#2f4a63','#d39a16','#5f7a4d'];
const col=p=>KEY[/kautinen/.test(p.d)?2:/puolustus/.test(p.t)?1:/asuin/.test(p.t)?0:3];
const G=L.layerGroup();let sel;for(const a of REMAINS.areas)L.geoJSON(a.g,{pane:'area',interactive:false,style:{color:'#b3341e',weight:1.5,fillOpacity:.12}}).addTo(G);
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const mk=new Map;for(const p of REMAINS.points)mk.set(p,L.circleMarker([p.y,p.x],{radius:8,color:'#fff',weight:2,fillColor:col(p),fillOpacity:1}).on('click',e=>{L.DomEvent.stop(e);openSite(p,e.target)}).addTo(G));
let openP;
function fillSite(p){openP=p;const k=KUVAUS[(p.u||'').split('id=').pop()]||{},b=$('siteBody');b.replaceChildren();b.append(el('h2','',p.n));
 const what=p.k==='building'?t('building'):p.t?cap(term(p.t)):t('heritage');b.append(el('p','meta',[what,p.d&&term(p.d)].filter(Boolean).join(', ')));
 if(k.n)b.append(el('p','meta',t('also')+k.n));if(k.k&&t('fionly'))b.append(el('p','fionly',t('fionly')));
 const d=el('div','kuvaus');if(k.k)d.lang='fi';for(const x of(k.k||t('nodesc')).split(/\n+/))d.append(el('p','',x));b.append(d);
 const s=el('p','src',t('descby'));if(/^https:\/\/www\.kyppi\.fi\//.test(p.u)){const a=el('a','',t('open'));a.href=p.u;a.target='_blank';a.rel='noopener';s.append(a)}b.append(s)}
function openSite(p,m=mk.get(p)){$('lay').hidden=true;$('maps').hidden=true;if(sel){sel.setRadius(8);sel.setStyle({color:'#fff',weight:2})}sel=m;if(m){m.setRadius(12);m.setStyle({color:'#16181a',weight:3})}fillSite(p);
 $('site').hidden=false;$('site').scrollTop=0;if(innerWidth<760){const c=map.latLngToContainerPoint([p.y,p.x]);if(c.y>innerHeight*.34||c.y<60||c.x<30||c.x>innerWidth-80)map.panBy([c.x-innerWidth/2,c.y-innerHeight*.2])}}
let mapsNow=0,mapsPick=null; // the page sets mapsPick(i)
function fillMaps(){const e=ERAS[mapsNow],b=$('mapsBody');b.replaceChildren(el('h2','',e.y+' '+e.d));for(const x of [story(e),note(e.k)])if(x)b.append(el('p','',x));
 const s=el('p','src',t('readmore'));STORY[e.st[0]].u.forEach(([n,u],i)=>{if(i)s.append(', ');const a=el('a','',n);a.href=u;a.target='_blank';a.rel='noopener';s.append(a)});b.append(s,el('h2','',t('allmaps')));
 const l=el('div','mlist');ERAS.forEach((x,i)=>{const c=el('button'),ok=covered(x.k);c.append(el('strong','',x.y),el('span','',ok?x.d:x.d+' ('+t('nothere').toLowerCase()+')'));c.classList.toggle('off',!ok);c.setAttribute('aria-current',i===mapsNow);c.onclick=()=>{mapsPick(i);mapsNow=i;fillMaps();$('maps').scrollTop=0};l.append(c)});b.append(l)}
function openMaps(i){closeSite();$('lay').hidden=true;mapsNow=i;fillMaps();$('maps').hidden=false;$('maps').scrollTop=0}
function closeSite(){$('maps').hidden=true;$('site').hidden=true;if(sel){sel.setRadius(8);sel.setStyle({color:'#fff',weight:2});sel=null}}
function setRemains(on){on?G.addTo(map):map.removeLayer(G);if(!on)closeSite();for(const b of document.querySelectorAll('[data-remains]'))b.setAttribute('aria-pressed',on)}
// position
let dot,ring,gps=false,first;function setGps(on){gps=on;for(const b of document.querySelectorAll('[data-gps]'))b.setAttribute('aria-pressed',on);if(on){first=true;say(t('locating'));map.locate({watch:true,enableHighAccuracy:true,maximumAge:3000})}else{map.stopLocate();dot&&dot.remove();ring&&ring.remove();dot=ring=null}}
map.on('locationfound',e=>{if(!gps)return;if(!dot){ring=L.circle(e.latlng,{radius:e.accuracy,color:'#1467b3',weight:1,fillOpacity:.1,interactive:false}).addTo(map);dot=L.circleMarker(e.latlng,{radius:9,color:'#fff',weight:3,fillColor:'#1467b3',fillOpacity:1,interactive:false}).addTo(map)}
 dot.setLatLng(e.latlng);ring.setLatLng(e.latlng).setRadius(e.accuracy);if(first){first=false;if(B.contains(e.latlng)){map.setView(e.latlng,16.5);say(t('here',Math.round(e.accuracy)))}else say(t('far',(map.distance(e.latlng,B.getCenter())/1000).toLocaleString(LANG,{maximumFractionDigits:1})))}});
map.on('locationerror',()=>{if(gps)setGps(false);say(t('noloc'))});
// shared parts of the page
const I={info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.2"/>',layers:'<path d="M12 3 2.5 8.2 12 13.4l9.5-5.2zM2.5 12.4 12 17.6l9.5-5.2M2.5 16.4 12 21.6l9.5-5.2"/>',gps:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',house:'<path d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10.5 19v-5h3v5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
function shell(){for(const n of document.querySelectorAll('[data-i]'))n.insertAdjacentHTML('afterbegin',icon(n.dataset.i));
 document.body.insertAdjacentHTML('beforeend',`<button id="cred" data-ta="sources">${icon('info')}</button><div id="langs" role="group" data-ta="language">${LANGS.map(l=>`<button data-lang="${l}" lang="${l}" aria-label="${{fi:'Suomeksi',sv:'På svenska',en:'In English'}[l]}">${l.toUpperCase()}</button>`).join('')}</div><div id="msg" role="status" hidden></div><div id="nomap" role="status" hidden></div>
 <aside id="site" class="sheet" hidden data-ta="about"><button class="x" id="siteX" data-ta="close">${icon('close')}</button><div id="siteBody"></div></aside>
 <aside id="maps" class="sheet" hidden data-ta="aboutmap"><button class="x" id="mapsX" data-ta="close">${icon('close')}</button><div id="mapsBody"></div></aside>
 <aside id="lay" class="sheet" hidden data-ta="layers"><button class="x" id="layX" data-ta="close">${icon('close')}</button><h2 data-t="under"></h2><div class="bases"><button data-base="today"><i></i><span data-t="map"></span></button><button data-base="${REG.aerial[0]}"><i></i><span data-t="aerial" data-x=" ${REG.aerial[1]}"></span></button><button data-base="lidar"><i></i><span data-t="ground"></span></button></div>
 <h2 data-t="ontop"></h2><button class="wide" data-remains aria-pressed="false">${icon('house')}<span data-t="remains"></span></button><p class="key">${KEY.map((c,i)=>`<span><i style="background:${c}"></i><span data-t="k${i}"></span></span>`).join('')}</p>
 <details><summary data-t="srcver"></summary><p id="srcs"></p></details></aside>`);
 for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>setLang(b.dataset.lang);applyLang();
 $('siteX').onclick=$('mapsX').onclick=closeSite;$('layX').onclick=()=>$('lay').hidden=true;
 for(const b of document.querySelectorAll('[data-layers]'))b.onclick=()=>{closeSite();$('lay').hidden=!$('lay').hidden;baseThumbs()};
 $('cred').onclick=()=>{closeSite();$('lay').hidden=false;baseThumbs();const d=$('lay').querySelector('details');d.open=true;d.scrollIntoView()};
 for(const b of document.querySelectorAll('[data-base]'))b.onclick=()=>setBase(b.dataset.base);
 for(const b of document.querySelectorAll('[data-remains]'))b.onclick=()=>setRemains(!map.hasLayer(G));
 for(const b of document.querySelectorAll('[data-gps]'))b.onclick=()=>setGps(!gps);
 for(const b of document.querySelectorAll('[data-zoom]'))b.onclick=()=>map.setZoom(map.getZoom()+ +b.dataset.zoom);
 map.on('click',()=>{closeSite();$('lay').hidden=true})}
const baseThumbs=()=>{if(!$('lay').hidden)for(const b of document.querySelectorAll('.bases button')){const i=b.firstChild;thumb(i,b.dataset.base,b.dataset.base==='today'?14:ZB(b.dataset.base),i.clientWidth,500)}};
const Q=new URLSearchParams(location.hash.slice(1));
function start(){const a=(Q.get('at')||'').split(',').map(Number);if(a.length===3&&a.every(isFinite))map.setView([a[0],a[1]],a[2]);setBase(base[Q.get('base')]?Q.get('base'):'today');if(Q.get('remains'))setRemains(true);
 if(Q.get('open')){const p=REMAINS.points.find(p=>(p.u||'').endsWith(Q.get('open')));if(p)openSite(p)}if(Q.get('lay')){$('lay').hidden=false;baseThumbs()}}
const era0=()=>Math.max(0,ERAS.findIndex(e=>e.k===(Q.get('era')||REG.era)));
