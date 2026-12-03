/* ---------- GPX, Klim-detectie & Categorisatie (FIETS-index + Tour Cat) ---------- */
const hav=(a,b)=>{const R=6371000,r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r;const x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};

function detectClimbs(pts){
 if(!pts||pts.length<4)return[];
 const sm=pts.map((p,i)=>{
  const w=[pts[i-1]?.[2],p[2],pts[i+1]?.[2]].filter(v=>v!=null&&isFinite(v));
  return w.reduce((a,b)=>a+b,0)/w.length;
 });

 const raw=[];
 let start=0,peak=0,flatDist=0;
 for(let i=1;i<pts.length;i++){
  const dKm=(pts[i][3]-pts[i-1][3]);
  const dz=sm[i]-sm[i-1];
  if(dz>=0){
   if(sm[i]>sm[peak]){peak=i;flatDist=0;}
   else flatDist+=dKm;
  }else{
   flatDist+=dKm;
   if(flatDist>0.35||sm[peak]-sm[i]>25){
    if(peak>start)raw.push([start,peak]);
    start=i;peak=i;flatDist=0;
   }
  }
 }
 if(peak>start)raw.push([start,peak]);

 const climbs=[];
 for(let [s,e] of raw){
  while(s<e-1){
   const dM=(pts[s+1][3]-pts[s][3])*1000;
   const g=dM>0?((sm[s+1]-sm[s])/dM)*100:0;
   if(g<2.5)s++;else break;
  }
  while(e>s+1){
   const dM=(pts[e][3]-pts[e-1][3])*1000;
   const g=dM>0?((sm[e]-sm[e-1])/dM)*100:0;
   if(g<2.0)e--;else break;
  }
  const lenKm=pts[e][3]-pts[s][3];
  const gain=Math.round(sm[e]-sm[s]);
  if(lenKm<0.4||gain<30)continue;

  const avgGrade=(gain/(lenKm*1000))*100;
  if(avgGrade<2.5)continue;

  let maxGrade=avgGrade;
  for(let k=s;k<e;k++){
   let m=k+1;
   while(m<e&&(pts[m][3]-pts[k][3])<0.15)m++;
   const dM=(pts[m][3]-pts[k][3])*1000;
   if(dM>=40){
    const g=((sm[m]-sm[k])/dM)*100;
    if(g>maxGrade&&g<35)maxGrade=g;
   }
  }

  const topM=Math.round(sm[e]);
  const fiets=+( (gain*gain)/(10*(lenKm*1000)) + (topM>1000?(topM-1000)/1000:0) ).toFixed(1);

  const score=(lenKm*1000)*avgGrade;
  let cat='4',catBg='bg-emerald-600 text-white';
  if(score>=80000||fiets>=7.5){cat='HC';catBg='bg-slate-900 text-white';}
  else if(score>=45000||fiets>=4.5){cat='1';catBg='bg-rose-600 text-white';}
  else if(score>=22000||fiets>=2.5){cat='2';catBg='bg-orange-500 text-white';}
  else if(score>=9000||fiets>=1.2){cat='3';catBg='bg-amber-500 text-white';}

  climbs.push({
   startIdx:s,endIdx:e,
   startKm:+pts[s][3].toFixed(1),
   endKm:+pts[e][3].toFixed(1),
   lenKm:+lenKm.toFixed(1),
   gain,
   avgGrade:+avgGrade.toFixed(1),
   maxGrade:+maxGrade.toFixed(1),
   topM,
   topLat:pts[e][0],
   topLon:pts[e][1],
   fiets,
   cat,
   catBg
  });
 }
 return climbs;
}

function stats(pts){
 let d=0,g=0,mn=1e9,mx=-1e9;
 const enriched=pts.map((p,i)=>{
  const ele=isFinite(p[2])?+p[2]:0;
  mn=Math.min(mn,ele);mx=Math.max(mx,ele);
  if(i){
   const seg=hav(pts[i-1],p);
   d+=seg;
   const dz=ele-(isFinite(pts[i-1][2])?+pts[i-1][2]:0);
   if(dz>0)g+=dz;
  }
  return[+p[0],+p[1],ele,d/1000];
 });
 const k=Math.ceil(enriched.length/240);
 const sampled=k>1?enriched.filter((_,i)=>i%k===0||i===enriched.length-1):enriched;
 const climbs=detectClimbs(sampled);
 return{pts:sampled,dist:d/1000,gain:Math.round(g),min:Math.round(mn),max:Math.round(mx),climbs};
}

function parseGPX(txt){
 const x=new DOMParser().parseFromString(txt,'application/xml');
 let n=[...x.getElementsByTagName('trkpt')];
 if(!n.length)n=[...x.getElementsByTagName('rtept')];
 const pts=n.map(e=>{
  const el=e.getElementsByTagName('ele')[0];
  return[+e.getAttribute('lat'),+e.getAttribute('lon'),el?+el.textContent:0];
 }).filter(p=>isFinite(p[0])&&isFinite(p[1]));
 if(pts.length<2)throw new Error('GPX error');
 return stats(pts);
}

const up=[[45.2917,6.8667,1400],[45.2870,6.8760,1480],[45.2830,6.8870,1620],[45.2800,6.8940,1750],[45.2740,6.8990,1850],[45.2690,6.9060,1950],[45.2640,6.9130,2010],[45.2580,6.9100,2060],[45.2506,6.9086,2081],[45.2500,6.9200,2070],[45.2440,6.9300,2060]];
const demoRoute=stats(up.concat(up.slice(0,-1).reverse().map(p=>[p[0]+.002,p[1]-.002,p[2]])));

/* ---------- GPX export ---------- */
function toGPX(g,title){return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="SquadPlan" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>'+esc(title)+'</name><trkseg>'+g.pts.map(p=>'<trkpt lat="'+p[0].toFixed(6)+'" lon="'+p[1].toFixed(6)+'"><ele>'+p[2].toFixed(1)+'</ele></trkpt>').join('')+'</trkseg></trk></gpx>'}
const gpxName=t=>((t||'route').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'route')+'.gpx';
async function shareGPX(){const e=S.ev;if(!e.gpx)return;
 try{const f=new File([toGPX(e.gpx,e.title)],gpxName(e.title),{type:'application/gpx+xml'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:e.title});return}}
 catch(x){if(x&&x.name==='AbortError')return}
 dlGPX()}
function dlGPX(){const e=S.ev;if(!e.gpx)return;const xml=toGPX(e.gpx,e.title),name=gpxName(e.title);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([xml],{type:'application/gpx+xml'}));a.download=name;a.click();toast('GPX ✅')}

/* ---------- Live Weer via Open-Meteo (incl. Geocoding & Uur-model) ---------- */
const wxCache={};

async function geocodeLoc(loc){
 const raw=String(loc||'').trim();
 if(!raw||raw==='—'||raw.toLowerCase()==='nog te bepalen')return null;

 // Bouw slimme zoekvarianten: volledige tekst zonder haakjes, stuk vóór komma, en laatste deel na komma (vaak stadsnaam)
 const noParens=raw.split('(')[0].trim();
 const candidates=[...new Set([
  noParens,
  noParens.split(',')[0].trim(),
  noParens.includes(',')?noParens.split(',').pop().trim():''
 ].filter(s=>s.length>=2))];

 // 1. Probeer Open-Meteo Geocoding
 for(const cand of candidates){
  try{
   const res=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cand)}&count=1&language=${curLang}&format=json`);
   const d=await res.json();
   if(d.results&&d.results.length)return{lat:d.results[0].latitude,lon:d.results[0].longitude};
  }catch(x){}
 }

 // 2. Fallback: OpenStreetMap Nominatim (kent ook adressen, parkings, cols en gehuchten)
 try{
  const res=await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(noParens)}&format=json&limit=1`,{
   headers:{'Accept-Language':curLang}
  });
  const d=await res.json();
  if(Array.isArray(d)&&d.length)return{lat:+d[0].lat,lon:+d[0].lon};
 }catch(x){}

 return null;
}

async function fetchWeather(e){
 if(!e||e.date<today())return null;
 if((e.lat==null||e.lon==null)&&e.loc){
  const g=await geocodeLoc(e.loc);
  if(g){e.lat=g.lat;e.lon=g.lon;saveEvent(e);}
 }
 if(e.lat==null||e.lon==null)return null;

 const key=`${e.id}_${e.date}_${e.time||'09:00'}`;
 if(wxCache[key])return wxCache[key];

 try{
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${e.lat}&longitude=${e.lon}&hourly=temperature_2m,apparent_temperature,precipitation_probability,windspeed_10m,windgusts_10m,weathercode&models=best_match&timezone=auto&start_date=${e.date}&end_date=${e.date}`;
  const res=await fetch(url);
  if(!res.ok)return null;
  const d=await res.json();
  if(!d.hourly||!d.hourly.time||!d.hourly.time.length)return null;

  const targetHour=parseInt((e.time||'09:00').split(':')[0],10)||9;
  const idx=Math.min(targetHour,d.hourly.time.length-1);

  const code=d.hourly.weathercode[idx];
  let icon='sun';
  if(code>=71)icon='snowflake';
  else if(code>=51)icon='cloud-rain';
  else if(code>=2)icon='cloud-sun';

  const out={
   icon,
   temp:Math.round(d.hourly.temperature_2m[idx]),
   feels:Math.round(d.hourly.apparent_temperature[idx]),
   wind:Math.round(d.hourly.windspeed_10m[idx]),
   gusts:Math.round(d.hourly.windgusts_10m[idx]),
   rain:d.hourly.precipitation_probability[idx]??0,
   hour:d.hourly.time[idx].slice(11,16),
   live:true
  };
  wxCache[key]=out;
  try{localStorage.setItem('sp_wx_'+key,JSON.stringify(out))}catch(x){}
  return out;
 }catch(x){
  try{return JSON.parse(localStorage.getItem('sp_wx_'+key))||null}catch(y){return null}
 }
}


/* ---------- Map, Interactief Hoogteprofiel & Climbfinder-analyse ---------- */

async function ensureLeaflet(){
 if(window.L && typeof window.L.map === 'function') return true;
 const urls=[
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'
 ];
 for(const u of urls){
  try{
   await new Promise((res,rej)=>{
    const s=document.createElement('script');
    s.src=u;
    s.onload=()=>res();
    s.onerror=()=>rej();
    document.head.appendChild(s);
   });
   if(window.L && typeof window.L.map === 'function') return true;
  }catch(x){}
 }
 return false;
}

async function drawMap(id,g){
 const el=document.getElementById(id);
 if(!el||!g||!g.pts||g.pts.length<2)return;
 const ok=await ensureLeaflet();
 if(!ok||typeof L?.map!=='function'){
  toast('Kaartbibliotheek (Leaflet) kon niet geladen worden');
  return;
 }
 const m=L.map(el,{scrollWheelZoom:false});
 maps.push(m);
 activeMap=m;

 const esriTopo=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{
  maxZoom:18,
  attribution:'Tiles &copy; Esri'
 }).addTo(m);

 const esriSat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
  maxZoom:18,
  attribution:'Tiles &copy; Esri'
 });

 L.control.layers({'Topografisch':esriTopo,'Satelliet':esriSat}).addTo(m);

 const ll=g.pts.map(p=>[p[0],p[1]]);
 const line=L.polyline(ll,{color:'#f97316',weight:5,opacity:.95}).addTo(m);
 L.circleMarker(ll[0],{radius:7,color:'#fff',weight:3,fillColor:'#16a34a',fillOpacity:1}).addTo(m);
 L.circleMarker(ll[ll.length-1],{radius:7,color:'#fff',weight:3,fillColor:'#dc2626',fillOpacity:1}).addTo(m);

 const activeType=(draft&&draft.type)||(S.ev&&S.ev.type);
 if(activeType==='wielrennen')(g.climbs||[]).forEach((c)=>{
  const icon=L.divIcon({
   className:'',
   html:`<div style="background:#0f172a;color:#fff;font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);white-space:nowrap;transform:translate(-50%,-120%)">⛰️ Cat ${c.cat}</div>`
  });
  L.marker([c.topLat,c.topLon],{icon}).addTo(m);
 });

 hoverMarker=L.circleMarker(ll[0],{radius:7,color:'#ffffff',weight:3,fillColor:'#0f172a',fillOpacity:1});

 m.fitBounds(line.getBounds(),{padding:[24,24]});
 setTimeout(()=>m.invalidateSize(),250);
}

function elevSvg(g){
 const p=g.pts,w=320,h=76,r=Math.max(1,g.max-g.min);
 const xy=p.map((q,i)=>[i/(p.length-1)*w, h-8-(q[2]-g.min)/r*(h-16)]);
 const l=xy.map(a=>a.join(',')).join(' ');

 const activeType=(draft&&draft.type)||(S.ev&&S.ev.type);
 const climbZones=(activeType==='wielrennen'?(g.climbs||[]):[]).map((c)=>{
  const x1=(c.startIdx/(p.length-1))*w;
  const x2=(c.endIdx/(p.length-1))*w;
  const subPts=xy.slice(c.startIdx,c.endIdx+1).map(a=>a.join(',')).join(' ');
  return`<polygon points="${x1},${h} ${subPts} ${x2},${h}" fill="#f97316" fill-opacity="0.28"/>`;
 }).join('');

 return`
  <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 select-none">
   <div class="flex items-center justify-between text-[11px] mb-1.5 min-h-[20px]">
    <span class="font-bold text-slate-500 uppercase tracking-wide">${esc(L('elev_title'))}</span>
    <span id="elev-readout" class="font-bold text-slate-700">${esc(L('elev_hint'))}</span>
   </div>
   <div id="elev-box" class="relative cursor-crosshair touch-none">
    <svg viewBox="0 0 ${w} ${h}" class="w-full h-20 block overflow-visible" preserveAspectRatio="none">
     <defs>
      <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
       <stop offset="0%" stop-color="#f97316" stop-opacity="0.30"/>
       <stop offset="100%" stop-color="#fed7aa" stop-opacity="0.08"/>
      </linearGradient>
     </defs>
     <polygon points="0,${h} ${l} ${w},${h}" fill="url(#elevGrad)"/>
     ${climbZones}
     <polyline points="${l}" fill="none" stroke="#f97316" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
     <line id="elev-line" x1="0" y1="0" x2="0" y2="${h}" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3,2" vector-effect="non-scaling-stroke" style="display:none"/>
    </svg>
    <div id="elev-dot" class="w-3 h-3 rounded-full bg-slate-900 border-2 border-white shadow absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none hidden"></div>
   </div>
   <div class="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
    <span>0 km (${g.min} m min)</span>
    <span>Top ${g.max} m</span>
    <span>${g.dist.toFixed(1)} km</span>
   </div>
  </div>`;
}

function climbsHtml(g,type){
 if(type!=='wielrennen')return'';
 const climbs=g.climbs||[];
 if(!climbs.length)return'';
 return`
  <div class="mt-3">
   <div class="flex items-center justify-between mb-2">
    <span class="text-xs font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">${ic('mountain','w-3.5 h-3.5 text-orange-500')}${esc(L('climbs_title'))} (${climbs.length})</span>
    <span class="text-[10px] text-slate-400">${esc(L('climbs_tap'))}</span>
   </div>
   <div class="space-y-2">
    ${climbs.map((c,idx)=>{
     return`
     <div data-act="zoomclimb" data-idx="${idx}" class="cursor-pointer bg-slate-50 hover:bg-orange-50/70 border border-slate-200/80 rounded-xl p-2.5 transition">
      <div class="flex items-center justify-between gap-2">
       <div class="flex items-center gap-2 min-w-0">
        <span class="px-2 py-0.5 rounded-md text-[11px] font-black shrink-0 ${c.catBg}">${c.cat==='HC'?'HC':'Cat '+c.cat}</span>
        <span class="font-extrabold text-sm truncate">${esc(L('climb_word'))} ${idx+1} <span class="font-normal text-xs text-slate-500">(km ${c.startKm} → ${c.endKm})</span></span>
       </div>
       <span class="text-[11px] font-bold bg-white border border-slate-200 px-2 py-0.5 rounded-full text-slate-700 shrink-0">FIETS ${c.fiets}</span>
      </div>
      <div class="grid grid-cols-4 gap-1.5 mt-2 text-center bg-white rounded-lg p-1.5 border border-slate-100 text-xs">
       <div><div class="font-extrabold">${c.lenKm} km</div><div class="text-[10px] text-slate-400">${esc(L('c_len'))}</div></div>
       <div><div class="font-extrabold text-orange-600">${c.avgGrade}%</div><div class="text-[10px] text-slate-400">${esc(L('c_avg'))}</div></div>
       <div><div class="font-extrabold text-rose-600">${c.maxGrade}%</div><div class="text-[10px] text-slate-400">${esc(L('c_max'))}</div></div>
       <div><div class="font-extrabold">+${c.gain} m</div><div class="text-[10px] text-slate-400">Top ${c.topM}m</div></div>
      </div>
     </div>`;
    }).join('')}
   </div>
  </div>`;
}

function bindElevProfile(g){
 const box=$('#elev-box'),readout=$('#elev-readout'),line=$('#elev-line'),dot=$('#elev-dot');
 if(!box||!g||!g.pts||g.pts.length<2)return;
 const p=g.pts,w=320,h=76,r=Math.max(1,g.max-g.min);

 const update=clientX=>{
  const rect=box.getBoundingClientRect();
  const ratio=Math.max(0,Math.min(1,(clientX-rect.left)/rect.width));
  const idx=Math.round(ratio*(p.length-1));
  const pt=p[idx];
  const distKm=pt[3]!=null?pt[3]:(ratio*g.dist);
  const eleM=Math.round(pt[2]);

  const i1=Math.max(0,idx-2),i2=Math.min(p.length-1,idx+2);
  const dDistM=((p[i2][3]??(i2/(p.length-1)*g.dist))-(p[i1][3]??(i1/(p.length-1)*g.dist)))*1000;
  const dEleM=p[i2][2]-p[i1][2];
  const grade=dDistM>5?Math.round((dEleM/dDistM)*1000)/10:0;

  const gradeColor=grade>=8?'text-rose-600':grade>=4?'text-orange-600':grade<=-4?'text-sky-600':'text-emerald-600';
  readout.innerHTML=`<span>📍 <b>${distKm.toFixed(1)} km</b></span> · <span>⛰️ <b>${eleM} m</b></span> · <span class="${gradeColor}"><b>${grade>0?'+':''}${grade.toFixed(1)}%</b></span>`;

  const svgX=(idx/(p.length-1))*w;
  const pctX=(idx/(p.length-1))*100;
  const pctY=((h-8-(pt[2]-g.min)/r*(h-16))/h)*100;

  if(line){line.setAttribute('x1',svgX);line.setAttribute('x2',svgX);line.style.display='block';}
  if(dot){dot.style.left=pctX+'%';dot.style.top=pctY+'%';dot.classList.remove('hidden');}

  if(activeMap&&hoverMarker){
   hoverMarker.setLatLng([pt[0],pt[1]]);
   if(!activeMap.hasLayer(hoverMarker))hoverMarker.addTo(activeMap);
  }
 };

 const hide=()=>{
  if(line)line.style.display='none';
  if(dot)dot.classList.add('hidden');
  if(readout)readout.textContent=L('elev_hint');
  if(activeMap&&hoverMarker&&activeMap.hasLayer(hoverMarker))activeMap.removeLayer(hoverMarker);
 };

 box.addEventListener('pointermove',ev=>update(ev.clientX));
 box.addEventListener('pointerdown',ev=>{box.setPointerCapture(ev.pointerId);update(ev.clientX)});
 box.addEventListener('pointerleave',hide);
}

const statBox=g=>`<div class="grid grid-cols-3 gap-2 text-center">
 ${[['route',g.dist.toFixed(1)+' km',L('stat_dist')],['trending-up','+'+g.gain+' m',L('stat_gain')],['mountain',g.max+' m',L('stat_max')]].map(([i,v,l])=>`<div class="bg-orange-50 border border-orange-100 rounded-xl py-2"><div class="flex justify-center text-orange-500">${ic(i,'w-5 h-5')}</div><div class="font-extrabold">${v}</div><div class="text-[11px] text-slate-500">${esc(l)}</div></div>`).join('')}</div>`;

