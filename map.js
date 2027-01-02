// Vanha Uusimaa: one map for the whole province. Most layers are loaded live from their owners' open map services;
// only the maps we have fitted ourselves are bundled as tiles.
const $=i=>document.getElementById(i),V='19',RM=20037508.342789244;
const REG={src:SRC.uusimaa,title:{fi:'Vanha Uusimaa',sv:'Gamla Nyland',en:'Old Uusimaa'},note:{parish:'n_parish',kings:'n_king2',p1749:'n_p1749'}};
const URLS={pai:'https://paituli.csc.fi/geoserver/paituli/wms',hel:'https://kartta.hel.fi/ws/geoserver/avoindata/wms',esp:'https://kartat.espoo.fi/teklaogcweb/wms.ashx',van:'https://gis.vantaa.fi/geoserver/wms',mus:'https://geoserver.museovirasto.fi/geoserver/wms'};
// 256 colours look the same on these (compared side by side) and the files are about a third of the size. Not on peruskartta_25k: its greens turn grey.
const P8=new Set(['Opaskartta_PKS','Senaatinkartta_1870','mml_topo_50k_2005-2020','mml_yleiskartta_500k_2000']);
const PRE={pai:'paituli:',hel:'avoindata:',van:'historia:',esp:'',mus:'lidar:'};
// The 1996 edition of the 1:500 000 map is about 20 km off at the source, the 2000 edition is right.
// source: [service, layer, {opt}] ; opt.k black = no data, opt.w white = no data, opt.g refresh colours, opt.min first zoom, opt.c coverage key (default layer name), opt.m draw only in covered cells, opt.far only when zoomed out (below 11), opt.u [key,from zoom] of maps above that hide this one completely: not loaded there
const pai=(l,c,min=11,u)=>['pai','mml_'+l,{c:c||'mml_'+l,min,u}],hel=(l,o={})=>['hel',l,o],van=(l,o={})=>['van',l,o],esp=(l,o={})=>['esp',l,o],K={k:1};
const UK=[['f_senK',8],['f_senE',8],['f_inkoo_sen',8]],fit=(n,z)=>['tiles',n,{z,c:'b_'+n}],fu=n=>[['f_'+n,8]];   // fit: our own fitted version, drawn on top; fu: then the source's version is not needed there
const E=(k,y,kind,st,src,o={})=>({k,y0:y,st,src,sheets:o.sheets,get d(){return t(kind)},get y(){return o.sheets?sheetYears(o.sheets)||y:y}});
const ERAS=[
E('p1749','1749','parish',['parish1749'],[hel('Pitajakuvauskartta_1749',{w:1})]),
E('parish','1750','parish',['parish1750'],[['tiles','parish',{z:13,c:'b_parish'}]]),
E('kings','1776–1805','king',['king'],[van('kuninkaankartta',{k:1,w:1,g:1}),hel('Rekognosointikartta_1780_1782',{k:1,w:1,g:1}),['tiles','kings',{z:14,c:'b_kings'}]]),
E('h1820','1820','plan',['h1820'],[hel('Asemakaavakartta_1820')]),
E('h1838','1838','plan',['h1838'],[hel('Asemakaavakartta_1838')]),
E('yl','1863–79','general',['general'],[pai('yleiskartta_400k_1863-1879',0,8,fu('general')),fit('general',10)]),
E('h1878','1878','plan',['h1878'],[hel('Asemakaavakartta_1878')]),
E('senate','1870–1907','senate',['senate'],[['tiles','senate13',{z:13,c:'b_sen13',u:UK}],hel('Senaatinkartta_1870',{k:1,w:1,u:UK}),['karbole/tiles','senate',{z:14,c:'b_senK',u:[['f_senE',8]]}],['tiles','senate',{z:14,c:'b_senE'}],fit('inkoo_sen',14)]),
E('r42','1870–1944','russian',['r42'],[pai('ven_topo_42k_1870_1944','r42',11,fu('inkoo_r42')),fit('inkoo_r42',13)],{sheets:'r42'}),
E('h1900','1900','city',['h1900'],[hel('Plan_af_Helsingfors_1900')]),
E('h1909','1909','city',['h1909'],[hel('Kartta_Helsingin_kaupungista_ja_sen_alueista_1909')]),
E('pit','1912–68','landpar',['pit2'],[pai('pitajakartta_20k_1912-1968','pit',11,fu('inkoo_pit')),fit('inkoo_pit',14)],{sheets:'pit'}),
E('a1932','1932','aerial',['airM',1932],[hel('Ortoilmakuva_1932',K)]),
E('top','1924–48','topo',['top2'],[pai('topo_20k_1924-1948','top')],{sheets:'top'}),
E('tal','1911–70','econ',['tal2'],[['pai','mml_taloudellinen_100k_1911-1970',{min:8,u:fu('tal'),m:1}],fit('tal',12)],{sheets:'tal'}),
E('h1940','1940','guide',['h1940'],[hel('Helsinki_1940')]),
E('a1943','1943','aerial',['airM',1943],[hel('Ortoilmakuva_1943',K)]),
E('a1950','1950','aerial',['airM',1950],[esp('Ortokartta_1950',K),hel('Ortoilmakuva_1950',K)]),
E('h1952','1952','guide',['h1952'],[hel('Helsingin_matkailijakartta_1952')]),
E('a1954','1954','aerial',['airM',1954],[van('orto_1954',K),hel('Ortoilmakuva_1954',K)]),
E('p50','1947–59','basic',['per2'],[pai('topo_20k_1947-1959','p50')],{sheets:'p50'}),
E('m1958','1958','espoo',['espoo58'],[esp('Kartta_1958')]),
E('a1964','1964','aerial',['airM',1964],[hel('Ortoilmakuva_1964',K)]),
E('m1965','1965','guide',['guide65'],[hel('Opaskartta_1965')]),
E('p60','1960–69','basic',['per2'],[pai('topo_20k_1960-1969','p60')],{sheets:'p60'}),
E('a1969','1969','aerial',['airM',1969],[esp('Ortokartta_1969',K),hel('Ortoilmakuva_1969',K)]),
E('a1976','1976','aerial',['airM',1976],[van('orto_1976',K),esp('Ortokartta_1976',K),hel('Ortoilmakuva_1976',K)]),
E('m1976','1976','guide',['guide76'],[esp('Opaskartta_1976')]),
E('p70','1970–79','basic',['per2'],[pai('topo_20k_1970-1979','p70')],{sheets:'p70'}),
E('a1988','1988','aerial',['airM',1988],[hel('Ortoilmakuva_1988',K)]),
E('p80','1980–97','basic',['per2'],[pai('topo_20k_1980-1997','p80')],{sheets:'p80'})];
const BASES={today:[['pai','mml_yleiskartta_500k_2000',{c:'-',min:8,far:1}],pai('yleiskartta_500k_2000','-',11,[['f_50',11],['f_opas',11]]),pai('topo_50k_2005-2020','-',11,[['f_25',15],['f_opas',11]]),pai('peruskartta_25k_2018-2020','p25',14.5,[['f_opas',11]]),hel('Opaskartta_PKS',{min:11})],
 aerial:[van('orto_2023',K),esp('Ortokartta_2024'),hel('Ortoilmakuva_2024_30cm',K)],lidar:[['mus','Lidar',{c:'-',min:11}]]};
// where layers have a map: z15 cells
const CC_={};function cov(k){if(CC_[k])return CC_[k];const r=COV[k];if(!r)return CC_[k]={n:1};const[x,y,w,s]=r,b=[];let v=0;for(const q of s.split(',')){for(let i=parseInt(q,36);i>0;i--)b.push(v);v^=1}return CC_[k]={x,y,w,h:Math.ceil(b.length/w),b}}
const key=s=>s[2].c||s[1];
function has(k,x,y){if(k==='-')return true;const c=cov(k);if(c.n)return false;x-=c.x;y-=c.y;return x>=0&&y>=0&&x<c.w&&y<c.h&&c.b[y*c.w+x]===1}
function hasBox(k,x0,y0,x1,y1){if(k==='-')return true;const c=cov(k);if(c.n)return false;for(let y=Math.max(c.y,Math.floor(y0));y<Math.min(c.y+c.h,y1);y++)for(let x=Math.max(c.x,Math.floor(x0));x<Math.min(c.x+c.w,x1);x++)if(c.b[(y-c.y)*c.w+x-c.x])return true;return false}
// is anything of this layer visible in the box (z15 cells) at zoom z, or is it empty or hidden all over?
function seen(k,u,z,x0,y0,x1,y1){if(!hasBox(k,x0,y0,x1,y1))return false;const us=(u||[]).filter(q=>z>=q[1]);if(!us.length)return true;for(let y=Math.floor(y0);y<y1;y++)for(let x=Math.floor(x0);x<x1;x++)if(has(k,x,y)&&!us.some(q=>has(q[0],x,y)))return true;return false}
const cell=ll=>map.project(ll,15).divideBy(256);
function covered(k,ll=map.getCenter()){const e=ERAS.find(e=>e.k===k),p=cell(ll);return e.src.some(s=>has(key(s),Math.floor(p.x),Math.floor(p.y)))}
// years of the sheets we show ourselves
const FITY={r42:[['b_inkoo_r42','1915']],pit:[['b_inkoo_pit','1946–49']],tal:[['tal20','1920'],['b_tal','1947–49']]};
function sheetYears(k){const p=cell(map.getCenter());for(const[c,y]of FITY[k]||[])if(has(c,Math.floor(p.x),Math.floor(p.y)))return y;let a=9999,b=0;for(const s of SHEETS[k]||[])if(p.x>=s[0]&&p.x<s[2]&&p.y>=s[1]&&p.y<s[3]){a=Math.min(a,s[4]);b=Math.max(b,s[5])}return b?(a===b?''+a:a+'–'+(Math.floor(a/100)===Math.floor(b/100)?(''+b).slice(2):b)):''}
const map=L.map('map',{minZoom:8,maxZoom:18,maxBounds:[[59.4,22.0],[61.3,27.6]],zoomControl:false,zoomSnap:.5,attributionControl:false,preferCanvas:true}).setView([60.21,24.85],11);
for(const[n,z]of[['o1',300],['o2',310],['area',420],['dots',430]])map.createPane(n).style.zIndex=z;
// live map service tiles, 512 px, cleaned of "no data" and skipped where the source has no map
const Live=L.GridLayer.extend({options:{tileSize:512,maxNativeZoom:17,maxZoom:18,updateWhenZooming:false,keepBuffer:1},initialize(s,p){this.s=s;L.setOptions(this,{pane:p,minZoom:s[2].min||11,...(s[2].far?{maxZoom:10.99}:{})})},
 // As in Leaflet 1.9.4, except that the limits look at the real zoom. Leaflet looks at the rounded one (10.5 -> 11) and then fetches tiles it does not show.
 _setView(c,z,noPrune,noUpdate){const o=this.options,n=z<o.minZoom||z>o.maxZoom?undefined:this._clampZoom(Math.round(z));if(!noUpdate||o.updateWhenZooming&&n!==this._tileZoom){this._tileZoom=n;if(this._abortLoading)this._abortLoading();this._updateLevels();this._resetGrid();if(n!==undefined)this._update(c);if(!noPrune)this._pruneTiles();this._noPrune=!!noPrune}this._setZoomTransforms(c,z)},
 createTile(c,done){const T=document.createElement('canvas'),[sv,l,o]=this.s,n=2**(c.z-1),m=2*RM/n,f=2**15/n;
  if(!seen(o.c||l,o.u,c.z,c.x*f,c.y*f,(c.x+1)*f,(c.y+1)*f)){setTimeout(()=>done(null,T),0);return T}
  const W=devicePixelRatio>1.2||c.z<=Math.ceil(o.min||11)?1024:512,b=[-RM+c.x*m,RM-(c.y+1)*m,-RM+(c.x+1)*m,RM-c.y*m],im=new Image;im.crossOrigin='anonymous';
  const u=`${URLS[sv]}?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=${PRE[sv]+l}&STYLES=&SRS=EPSG:3857&BBOX=${b}&WIDTH=${W}&HEIGHT=${W}&FORMAT=${sv==='esp'?'image/png':P8.has(l)?'image/vnd.jpeg-png8':'image/vnd.jpeg-png'}&TRANSPARENT=TRUE`;let tries=0;
  im.onload=()=>{T.width=T.height=W;const x=T.getContext('2d',{willReadFrequently:!!(o.k||o.w||o.g)});x.drawImage(im,0,0);
   if(sv==='esp'||o.m)maskCells(x,W,o.c||l,c,f);if(o.k||o.w||o.g)try{clean(x,W,o)}catch(e){}done(null,T)};
  im.onerror=()=>{if(tries++<1)setTimeout(()=>im.src=u+'&r=1',900);else done(new Error('x'),T)};im.src=u;return T}});
function maskCells(x,W,k,c,f){const s=W/f;if(s<2)return;for(let j=0;j<f;j++)for(let i=0;i<f;i++)if(!has(k,Math.floor(c.x*f+i),Math.floor(c.y*f+j)))x.clearRect(i*s,j*s,s+1,s+1)}
function clean(x,W,o){const d=x.getImageData(0,0,W,W),p=d.data,B=8,n=W/B;
 if(o.k||o.w){const z=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let bl=o.k,wh=o.w;for(let v=0;v<B&&(bl||wh);v+=2)for(let u=0;u<B;u+=2){const q=((j*B+v)*W+i*B+u)*4,mx=Math.max(p[q],p[q+1],p[q+2]),mn=Math.min(p[q],p[q+1],p[q+2]);if(mx>6)bl=0;if(mn<251)wh=0}z[j*n+i]=bl||wh?1:0}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!z[j*n+i])continue;let c=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const J=j+b,I=i+a;c+=J<0||I<0||J>=n||I>=n||z[J*n+I]?1:0}if(c<7)continue;
   for(let v=-B;v<2*B;v++)for(let u=-B;u<2*B;u++){const Y=j*B+v,X=i*B+u;if(X>=0&&Y>=0&&X<W&&Y<W)p[(Y*W+X)*4+3]=0}}}
 if(o.g)for(let q=0;q<p.length;q+=4){const l=(p[q]+p[q+1]+p[q+2])/3,h=(v,m)=>Math.pow(Math.min(1,Math.max(0,((v-l)*1.22+l-22)/200)),.92)*m;p[q]=h(p[q],255);p[q+1]=h(p[q+1],253);p[q+2]=h(p[q+2],246)}
 x.putImageData(d,0,0)}
const NIX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const Tiles=L.TileLayer.extend({createTile(c,done){const f=2**(15-c.z);if(!seen(this.options.ck,this.options.u,c.z,c.x*f,c.y*f,(c.x+1)*f,(c.y+1)*f)){const i=document.createElement('img');i.alt='';i.src=NIX;setTimeout(()=>done(null,i),0);return i}return L.TileLayer.prototype.createTile.call(this,c,done)}});
// Zoom has half steps and Leaflet rounds them up when it picks tiles (12.5 -> 13), so every range starts half a step early; otherwise nothing shows at 12.5.
function make(s,p){if(URLS[s[0]])return[new Live(s,p)];const z=s[2].z,o={pane:p,ck:key(s),u:s[2].u,errorTileUrl:NIX};const far=(n,a,b)=>new Tiles(`${s[0]}/${s[1]}/${n}/{x}/{y}.webp?v=${V}`,{...o,minZoom:a-.5,maxZoom:b+.49,minNativeZoom:n,maxNativeZoom:n});const lv=[9,10,11].filter(n=>n<z);return[...lv.map(n=>far(n,n===9?8:n+1,n+1)),far(z,lv[lv.length-1]+2,18)]}
const group=(src,p)=>{const g=L.layerGroup();src.forEach((s,i)=>make(s,p).forEach(l=>{l.setZIndex(i+1);g.addLayer(l)}));return g};
const S={a:null,b:null,t:0,g:1,base:'today'},lay={o1:null,o2:null},cache={};
function put(p,k){if(lay[p]===k)return;if(lay[p])map.removeLayer(cache[p+lay[p]]);lay[p]=k;if(k)(cache[p+k]=cache[p+k]||group(ERAS.find(e=>e.k===k).src,p)).addTo(map)}
function render(){put('o1',S.a);put('o2',S.b);const p1=map.getPane('o1'),p2=map.getPane('o2'),g=S.g,u=S.t;p2.style.opacity=g*u;p1.style.opacity=S.b?g*(1-u)/Math.max(1e-6,1-g*u):g*(1-u);
 const mul=S.base==='lidar'&&g<1;p1.style.mixBlendMode=mul?'multiply':'';p2.style.mixBlendMode=mul&&u>.99?'multiply':''}
const bases={};function setBase(k){if(bases[S.base])map.removeLayer(bases[S.base]);if(k==='aerial'){(bases.today=bases.today||group(BASES.today,'tilePane')).addTo(map)}else if(bases.today&&k!=='today')map.removeLayer(bases.today);S.base=k;(bases[k]=bases[k]||group(k==='aerial'?BASES.aerial:BASES[k],'tilePane')).addTo(map);if(k==='aerial')bases[k].eachLayer(l=>l.setZIndex(20));
 map.getPane('tilePane').style.filter=k==='lidar'?'brightness(1.45) contrast(1.35)':'';for(const b of document.querySelectorAll('[data-base]'))b.setAttribute('aria-pressed',b.dataset.base===k);render()}
let mt;function say(x,ms=5000){$('msg').textContent=x;$('msg').hidden=false;clearTimeout(mt);mt=setTimeout(()=>$('msg').hidden=true,ms)}
const minZ=e=>Math.min(...e.src.map(s=>URLS[s[0]]?s[2].min||11:8));
function checkCover(k){const n=$('nomap'),e=ERAS.find(e=>e.k===k);if(covered(k)){n.hidden=map.getZoom()>=minZ(e);if(!n.hidden)n.textContent=t('zoomin');return}
 const at=ERAS.indexOf(e),ok=ERAS.map((x,i)=>[Math.abs(i-at),x,i]).filter(q=>covered(q[1].k)).sort((a,b)=>a[0]-b[0]).slice(0,3).sort((a,b)=>a[2]-b[2]).map(q=>q[1].y);n.textContent=ok.length?t('nocover',e.d,e.y,[...new Set(ok)].join(', ')):t('outside');n.hidden=false}
const note=k=>REG.note[k]&&t(REG.note[k]);
// registered sites
const REM=SITES.p.map(([k,x,y,n,a,b,u])=>({k,x,y,n,t:SITES.t[a],d:SITES.t[b],u})),KEY=['#b3341e','#2f4a63','#d39a16','#5f7a4d'];
const col=p=>KEY[/kautinen/.test(p.d)?2:/puolustus/.test(p.t)?1:/asuin/.test(p.t)?0:3],el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const cvs=L.canvas({pane:'dots',tolerance:8,padding:.2}),G=L.layerGroup(),AR=L.layerGroup(),mk=new Map;let sel,openP;
const rad=()=>map.getZoom()<11?2.5:map.getZoom()<13?4:8,wt=()=>map.getZoom()<13?1:2;
function dots(){if(!map.hasLayer(G))return;const b=map.getBounds().pad(.3),r=rad(),w=wt();for(const p of REM){const on=b.contains([p.y,p.x]);let m=mk.get(p);if(on){if(!m){m=L.circleMarker([p.y,p.x],{renderer:cvs,pane:'dots',radius:r,color:'#fff',weight:w,fillColor:col(p),fillOpacity:1}).on('click',e=>{L.DomEvent.stop(e);openSite(p)});mk.set(p,m)}if(m!==sel){m.setRadius(r);m.setStyle({weight:w})}if(!G.hasLayer(m))G.addLayer(m)}else if(m&&m!==sel&&G.hasLayer(m))G.removeLayer(m)}areas()}
let at_='';async function areas(){if(!map.hasLayer(G)||map.getZoom()<14){AR.clearLayers();at_='';return}const b=map.getBounds().pad(.4),k=[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()].map(v=>v.toFixed(3)).join();if(at_&&at_.split(',').map(Number).every((v,i)=>{const c=map.getBounds();return i<2?v<=[c.getSouth(),c.getWest()][i]:v>=[c.getNorth(),c.getEast()][i-2]}))return;at_=k;
 try{const j=await(await fetch(`https://geoserver.museovirasto.fi/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&srsName=EPSG:4326&typeNames=rajapinta_suojellut:muinaisjaannos_alue&bbox=${k},urn:ogc:def:crs:EPSG::4326`)).json();if(at_!==k)return;AR.clearLayers();for(const f of j.features)L.geoJSON(f.geometry,{pane:'area',interactive:false,style:{color:'#b3341e',weight:1.5,fillOpacity:.12}}).addTo(AR)}catch(e){at_=''}}
const KV={};async function desc(u){const c=(+u.split('.')[1]||0)%100;try{KV[c]=KV[c]||await(await fetch(`kv/${c}.json?v=${V}`)).json()}catch(e){KV[c]={}}return KV[c][u]}
async function fillSite(p){openP=p;const b=$('siteBody');b.replaceChildren();b.append(el('h2','',p.n));const what=p.k===2?t('building'):p.t?cap(term(p.t)):t('heritage');b.append(el('p','meta',[what,p.d&&term(p.d)].filter(Boolean).join(', ')));
 const s=el('p','src',t('descby'));if(p.u){const a=el('a','',t('open'));a.href='https://www.kyppi.fi/to.aspx?id='+p.u;a.target='_blank';a.rel='noopener';s.append(a)}b.append(s);
 const k=await desc(p.u);if(openP!==p||b.contains(b.querySelector('.kuvaus')))return;const d=el('div','kuvaus');if(k&&k.n)s.before(el('p','meta',t('also')+k.n));if(k&&k.k&&t('fionly'))s.before(el('p','fionly',t('fionly')));if(k&&k.k)d.lang='fi';for(const x of(k&&k.k||t(k?'nodesc':'notyet')).split(/\n+/))d.append(el('p','',x));s.before(d)}
function openSite(p){$('lay').hidden=true;$('maps').hidden=true;unsel();sel=mk.get(p);if(sel){sel.setRadius(12);sel.setStyle({color:'#16181a',weight:3});sel.bringToFront()}fillSite(p);$('site').hidden=false;$('site').scrollTop=0;if(innerWidth<760){const c=map.latLngToContainerPoint([p.y,p.x]);if(c.y>innerHeight*.34||c.y<60||c.x<30||c.x>innerWidth-80)map.panBy([c.x-innerWidth/2,c.y-innerHeight*.2])}}
function unsel(){if(sel){sel.setRadius(rad());sel.setStyle({color:'#fff',weight:wt()});sel=null}}
let mapsNow=0,mapsPick=null;
function fillMaps(){const e=ERAS[mapsNow],b=$('mapsBody');b.replaceChildren(el('h2','',e.y+' '+e.d));for(const x of [story(e),note(e.k)])if(x)b.append(el('p','',x));
 const s=el('p','src',t('readmore'));STORY[e.st[0]].u.forEach(([n,u],i)=>{if(i)s.append(', ');const a=el('a','',n);a.href=u;a.target='_blank';a.rel='noopener';s.append(a)});b.append(s,el('h2','',t('mapshere')));
 const l=el('div','mlist');ERAS.forEach((x,i)=>{if(!covered(x.k)&&i!==mapsNow)return;const c=el('button');c.append(el('strong','',x.y),el('span','',x.d));c.setAttribute('aria-current',i===mapsNow);c.onclick=()=>{mapsPick(i);mapsNow=i;fillMaps();$('maps').scrollTop=0};l.append(c)});b.append(l)}
function openMaps(i){closeSite();$('lay').hidden=true;mapsNow=i;fillMaps();$('maps').hidden=false;$('maps').scrollTop=0}
function closeSite(){$('maps').hidden=true;$('site').hidden=true;openP=null;unsel()}
function setRemains(on){if(on){G.addTo(map);AR.addTo(map);dots()}else{closeSite();map.removeLayer(G);map.removeLayer(AR)}for(const b of document.querySelectorAll('[data-remains]'))b.setAttribute('aria-pressed',on)}
map.on('moveend',dots);
let dot,ring,gps=false,first;function setGps(on){gps=on;for(const b of document.querySelectorAll('[data-gps]'))b.setAttribute('aria-pressed',on);if(on){first=true;say(t('locating'));map.locate({watch:true,enableHighAccuracy:true,maximumAge:3000})}else{map.stopLocate();dot&&dot.remove();ring&&ring.remove();dot=ring=null}}
const AREA=L.latLngBounds([59.75,22.8],[60.95,26.7]);
map.on('locationfound',e=>{if(!gps)return;if(!dot){ring=L.circle(e.latlng,{radius:e.accuracy,color:'#1467b3',weight:1,fillOpacity:.1,interactive:false,pane:'dots'}).addTo(map);dot=L.circleMarker(e.latlng,{radius:9,color:'#fff',weight:3,fillColor:'#1467b3',fillOpacity:1,interactive:false,pane:'dots'}).addTo(map)}
 dot.setLatLng(e.latlng);ring.setLatLng(e.latlng).setRadius(e.accuracy);if(first){first=false;if(AREA.contains(e.latlng)){map.setView(e.latlng,16);say(t('here',Math.round(e.accuracy)))}else say(t('far',Math.round(map.distance(e.latlng,AREA.getCenter())/1000).toLocaleString(LANG)))}});
map.on('locationerror',()=>{if(gps)setGps(false);say(t('noloc'))});
const I={camera:'<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.2"/>',layers:'<path d="M12 3 2.5 8.2 12 13.4l9.5-5.2zM2.5 12.4 12 17.6l9.5-5.2M2.5 16.4 12 21.6l9.5-5.2"/>',gps:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',house:'<path d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10.5 19v-5h3v5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
function shell(){for(const n of document.querySelectorAll('[data-i]'))n.insertAdjacentHTML('afterbegin',icon(n.dataset.i));
 document.body.insertAdjacentHTML('beforeend',`<button id="cred" data-ta="sources">${icon('info')}</button><div id="langs" role="group" data-ta="language">${LANGS.map(l=>`<button data-lang="${l}" lang="${l}" aria-label="${{fi:'Suomeksi',sv:'På svenska',en:'In English'}[l]}">${l.toUpperCase()}</button>`).join('')}</div><div id="msg" role="status" hidden></div><div id="nomap" role="status" hidden></div>
 <aside id="site" class="sheet" hidden data-ta="about"><button class="x" id="siteX" data-ta="close">${icon('close')}</button><div id="siteBody"></div></aside><aside id="maps" class="sheet" hidden data-ta="aboutmap"><button class="x" id="mapsX" data-ta="close">${icon('close')}</button><div id="mapsBody"></div></aside>
 <aside id="lay" class="sheet" hidden data-ta="layers"><button class="x" id="layX" data-ta="close">${icon('close')}</button><h2 data-t="under"></h2><div class="bases"><button data-base="today"><i></i><span data-t="map"></span></button><button data-base="aerial"><i></i><span data-t="aerial"></span></button><button data-base="lidar"><i></i><span data-t="ground"></span></button></div>
 <h2 data-t="ontop"></h2><button class="wide" data-remains aria-pressed="false">${icon('house')}<span data-t="remains"></span></button><p class="key">${KEY.map((c,i)=>`<span><i style="background:${c}"></i><span data-t="k${i}"></span></span>`).join('')}</p><button class="wide" data-photos aria-pressed="false">${icon('camera')}<span data-t="photos"></span></button><details><summary data-t="srcver"></summary><p id="srcs"></p></details></aside>`);
 for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>setLang(b.dataset.lang);applyLang();$('siteX').onclick=$('mapsX').onclick=closeSite;$('layX').onclick=()=>$('lay').hidden=true;
 for(const b of document.querySelectorAll('[data-layers]'))b.onclick=()=>{closeSite();$('lay').hidden=!$('lay').hidden;baseThumbs()};
 $('cred').onclick=()=>{closeSite();$('lay').hidden=false;baseThumbs();const d=$('lay').querySelector('details');d.open=true;d.scrollIntoView()};
 for(const b of document.querySelectorAll('[data-base]'))b.onclick=()=>setBase(b.dataset.base);for(const b of document.querySelectorAll('[data-remains]'))b.onclick=()=>setRemains(!map.hasLayer(G));
 for(const b of document.querySelectorAll('[data-gps]'))b.onclick=()=>setGps(!gps);for(const b of document.querySelectorAll('[data-zoom]'))b.onclick=()=>map.setZoom(map.getZoom()+ +b.dataset.zoom);map.on('click',()=>{closeSite();$('lay').hidden=true})}
function baseThumbs(){if($('lay').hidden)return;const c=L.CRS.EPSG3857.project(map.getCenter()),w=520,h=w*.68,p=cell(map.getCenter());for(const b of document.querySelectorAll('.bases button')){const k=b.dataset.base,L_=BASES[k].filter(s=>has(key(s),Math.floor(p.x),Math.floor(p.y))),s=L_[L_.length-1];b.firstChild.style.background=s?`#e6e8e4 center/cover url("${URLS[s[0]]}?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=${PRE[s[0]]+s[1]}&STYLES=&SRS=EPSG:3857&BBOX=${c.x-w},${c.y-h},${c.x+w},${c.y+h}&WIDTH=260&HEIGHT=177&FORMAT=image/jpeg")`:'#e6e8e4'}}
const Q=new URLSearchParams(location.hash.slice(1));
function start(){const a=(Q.get('at')||'').split(',').map(Number);if(a.length===3&&a.every(isFinite))map.setView([a[0],a[1]],a[2]);setBase({a2024:'aerial',a2026:'aerial'}[Q.get('base')]||(BASES[Q.get('base')]?Q.get('base'):'today'));if(Q.get('remains'))setRemains(true);
 if(Q.get('open')){const p=REM.find(p=>p.u.endsWith(Q.get('open')));if(p){map.setView([p.y,p.x],Math.max(15,map.getZoom()));setRemains(true);openSite(p)}}if(Q.get('lay')){$('lay').hidden=false;baseThumbs()}}
const era0=()=>{const k={r1780:'kings'}[Q.get('era')]||Q.get('era'),i=ERAS.findIndex(e=>e.k===k);return i<0?ERAS.findIndex(e=>e.k==='senate'):i};
