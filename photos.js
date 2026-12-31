// Old photographs as dots: filled = the photographer's own spot, ring = placed by address. Pictures come from Wikimedia Commons.
{const COL='#7b2a86',TH='https://upload.wikimedia.org/wikipedia/commons/thumb/',url=(r,w)=>{const i=r[5].lastIndexOf('/'),n=encodeURIComponent(r[5].slice(i+1));return `${TH}${r[5].slice(0,i)}/${n}/${w}px-${n}`};
const LIC=[['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'],null,['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/']];
map.createPane('photos').style.zIndex=440;const cv=L.canvas({pane:'photos',tolerance:10,padding:.2}),P=L.layerGroup(),M=new Map;let D,cur,on=false,me;
document.body.insertAdjacentHTML('beforeend',`<aside id="photo" class="sheet" hidden data-ta="photo1"><button class="x" data-ta="close">${icon('close')}</button><div id="photoBody"></div></aside><div id="full" hidden><button data-ta="close">${icon('close')}</button><img alt=""></div>`);applyLang();
const R=()=>map.getZoom()<13?4:map.getZoom()<15?6:9,sty=(r,s)=>({radius:R()+(s?5:0),color:s?'#16181a':r[2]?COL:'#fff',weight:s?3.5:r[2]?3:2,fillColor:r[2]?'#fff':COL,fillOpacity:1});
const paint=(r,s)=>{const m=M.get(r);m.setStyle(sty(r,s));m.setRadius(sty(r,s).radius);if(s)m.bringToFront()};
async function toggle(v){on=v;for(const b of document.querySelectorAll('[data-photos]'))b.setAttribute('aria-pressed',v);if(!v){hide();map.removeLayer(P);return}
 try{if(!D){D=await(await fetch('photos.json?v='+V)).json();for(const r of D){const m=L.circleMarker([r[0],r[1]],{renderer:cv,pane:'photos',...sty(r)}).on('click',e=>{L.DomEvent.stop(e);open_(r)});M.set(r,m);P.addLayer(m)}}}catch(e){D=null;toggle(false);say(t('perr'));return}
 if(!on)return;P.addTo(map);const b=map.getBounds(),n=D.filter(r=>b.contains([r[0],r[1]])).length;say(n?t('pinfo',n)+' '+t('pdots'):t('ponly',D.length),7000)}
const km=(a,b)=>map.distance([a[0],a[1]],b),nice=d=>d<950?Math.round(d/10)*10+' m':(d/1000).toLocaleString(LANG,{maximumFractionDigits:1})+' km';
function fill(r){const b=$('photoBody');b.replaceChildren();const g=el('button','big'),i=el('img');i.src=url(r,960);i.alt=r[3];i.style.aspectRatio=r[7];g.append(i);g.setAttribute('aria-label',t('pfull'));g.onclick=()=>full(r);b.append(g,el('h2','',r[3]));b.lastChild.lang='fi';
 b.append(el('p','meta',[r[4]||'',me?t('pdist',nice(km(r,me))):''].filter(Boolean).join('. ')));if(r[8]){const d=el('p','',r[8]);d.lang='fi';b.append(d)}b.append(el('p','src',t(r[2]?'papprox':'pexact')));
 const s=el('p','src',t('pcred')+', '),li=LIC[r[6]];if(li){const a=el('a','',li[0]);a.href=li[1];a.target='_blank';a.rel='noopener';s.append(a)}else s.append(t('pd'));s.append('. ');const c=el('a','','Wikimedia Commons');c.href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(r[5].slice(5));c.target='_blank';c.rel='noopener';s.append(c);b.append(s);
 b.append(el('h3','',t('pnear')));const n=el('div');n.id='near';for(const q of D.filter(q=>q!==r).map(q=>[km(q,[r[0],r[1]]),q]).sort((a,b)=>a[0]-b[0]).slice(0,10).map(q=>q[1])){const k=el('button'),m=el('img');m.loading='lazy';m.src=url(q,330);m.alt='';k.append(m,el('span','',(q[4]?q[4]+' ':'')+q[3]));k.onclick=()=>open_(q);n.append(k)}b.append(n)}
function open_(r){closeSite();$('lay').hidden=true;cur=r;paint(r,true);fill(r);$('photo').hidden=false;$('photo').scrollTop=0;const c=map.latLngToContainerPoint([r[0],r[1]]);if(innerWidth<760){if(c.y>innerHeight*.33||c.y<60||c.x<30||c.x>innerWidth-80)map.panBy([c.x-innerWidth/2,c.y-innerHeight*.2])}else if(c.x<440)map.panBy([c.x-innerWidth/2,0])}
function hide(){$('photo').hidden=true;if(cur){paint(cur,false);cur=null}}
function full(r){const f=$('full'),i=f.querySelector('img');f.classList.remove('zoom');i.src=url(r,1920);i.alt=r[3];f.hidden=false}
$('full').querySelector('button').onclick=()=>$('full').hidden=true;$('full').querySelector('img').onclick=()=>{const f=$('full');f.classList.toggle('zoom');if(f.classList.contains('zoom')){f.scrollLeft=(f.scrollWidth-f.clientWidth)/2;f.scrollTop=(f.scrollHeight-f.clientHeight)/2}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('full').hidden)$('full').hidden=true;else hide()}});
$('photo').querySelector('.x').onclick=hide;const c0=closeSite,o0=openSite;closeSite=function(){c0();hide()};openSite=function(...a){hide();o0(...a)};
for(const b of document.querySelectorAll('[data-photos]'))b.onclick=()=>{if(!on)$('lay').hidden=true;toggle(!on)};
map.on('zoomend',()=>{if(on&&D)for(const r of D)paint(r,r===cur)});map.on('locationfound',e=>me=e.latlng);document.addEventListener('lang',()=>{if(cur)fill(cur)});
if(Q.get('photos')||Q.get('photo'))toggle(true).then(()=>{const r=Q.get('photo')&&D&&D.find(r=>r[5].includes(Q.get('photo')));if(r){map.setView([r[0],r[1]],Math.max(16,map.getZoom()),{animate:false});open_(r)}})}
