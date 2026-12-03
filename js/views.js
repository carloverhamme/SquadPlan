/* ---------- Lists & Navigation (incl. Dag/Nacht & Taal-knoppen) ---------- */
const langBtn=(plain=false)=>`<button data-act="openlang" title="${esc(L('lang_lbl'))}" class="h-8 px-2 rounded-full ${plain?'bg-slate-100 hover:bg-slate-200 text-slate-800':'bg-white/20 hover:bg-white/30 text-white'} text-[11px] font-black uppercase flex items-center gap-1 backdrop-blur"><span>${LANGS[curLang].flag}</span><span>${curLang.toUpperCase()}</span></button>`;
const bellBtn=(plain=false)=>{const n=unreadCount();return`<button data-act="notifs" title="${esc(L('notifs_title'))}" class="relative w-8 h-8 rounded-full ${plain?'bg-slate-100 hover:bg-slate-200 text-slate-800':'bg-white/20 hover:bg-white/30 text-white'} flex items-center justify-center backdrop-blur">${ic('bell','w-4 h-4')}<span data-bell-badge class="${n?'':'hidden'} absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow">${n>9?'9+':n}</span></button>`};

const userPill=(plain=false)=>{
 if(user){
  const nm=currentActorName();
  const av=getUserAvatar();
  return`<div class="flex items-center gap-1">${langBtn(plain)}${bellBtn(plain)}<button data-act="auth" title="${esc(nm)}" class="text-xs font-bold ${plain?'bg-slate-100 hover:bg-slate-200 text-slate-800':'bg-white/20 hover:bg-white/30 text-white'} pl-1 pr-2.5 py-1 rounded-full flex items-center gap-1.5 backdrop-blur">${avatarBadge(nm,av,'w-6 h-6 text-[10px]')}<span>${esc(L('profile'))}</span></button></div>`;
 }
 return`<div class="flex items-center gap-1">${langBtn(plain)}${bellBtn(plain)}<button data-act="auth" class="text-xs font-bold ${plain?'bg-slate-100 hover:bg-slate-200 text-slate-800':'bg-white/20 hover:bg-white/30 text-white'} px-2.5 py-1.5 rounded-full flex items-center gap-1 backdrop-blur">${ic('log-in','w-3.5 h-3.5')}<span>${esc(L('login'))}</span></button></div>`;
};

const fmtShort=d=>{try{return new Date(d+'T12:00').toLocaleDateString(curLocale(),{weekday:'short',day:'numeric',month:'short'})}catch(x){return d}};
const evCoords=e=>{
 if(e.lat!=null&&e.lon!=null)return[+e.lat,+e.lon];
 if(e.gpx&&e.gpx.pts&&e.gpx.pts.length)return[+e.gpx.pts[0][0],+e.gpx.pts[0][1]];
 return null;
};
const evDistKm=e=>{const c=evCoords(e);return geo&&c?hav([geo.lat,geo.lon],c)/1000:null};
const evRouteLen=e=>e.gpx&&isFinite(e.gpx.dist)?+e.gpx.dist:null;

const evCard=e=>{const t=T[e.type]||T.wielrennen,n=(e.rsvp||[]).filter(r=>r.s==='ja').length,mx=parseInt(e.maxSpots,10)||0,isFull=mx>0&&n>=mx,d=evDistKm(e),len=evRouteLen(e),r=inv(e),tag=mine(e)?L('tag_org'):r?({ja:L('tag_yes'),misschien:L('tag_maybe'),nee:L('tag_no'),wachtlijst:'⏳ '+L('waitlist_lbl')})[r.s]:'';
 return`<button data-act="open" data-id="${e.id}" class="w-full text-left bg-white rounded-2xl shadow-sm p-3 mt-3 flex gap-3 items-center active:scale-[.98] transition"><div class="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br ${t.bg} text-white flex items-center justify-center">${ic(t.icon,'w-6 h-6')}</div><div class="flex-1 min-w-0"><div class="font-extrabold truncate">${esc(e.title)}</div><div class="text-xs text-slate-500 truncate">${fmtShort(e.date)} · ${esc(e.time)} · ${esc(e.loc)}</div><div class="text-xs mt-1 flex flex-wrap gap-x-2 text-slate-700"><span class="${isFull?'text-rose-600 font-bold':''}">${mx>0?`${n}/${mx}`:n} ${esc(L('going_count'))}${isFull?' · 🔒':''}</span><span>${e.vis==='private'?L('vis_private'):L('vis_public')}</span>${len!=null?`<span>🛣️ ${len.toFixed(1)} km</span>`:''}${d!=null?`<span>📍 ${d<10?d.toFixed(1):d.toFixed(0)} km</span>`:''}${tag?`<b>${tag}</b>`:''}</div></div>${ic('chevron-right','w-5 h-5 text-slate-300')}</button>`};

function viewList(h){const td=today();let Lst,ti,sub,emp;
 loadFollowing();
 const isExplore=h==='explore';
 if(h==='aankomend'){Lst=EV.filter(e=>e.date>=td&&(mine(e)||(inv(e)&&inv(e).s!=='nee'))).sort((a,b)=>a.date.localeCompare(b.date));ti=L('nav_upcoming');sub=L('sub_upcoming');emp=L('empty_upcoming')}
 else if(h==='geschiedenis'){Lst=EV.filter(e=>e.date<td&&(mine(e)||inv(e))).sort((a,b)=>b.date.localeCompare(a.date));ti=L('nav_history');sub=L('sub_history');emp=L('empty_history')}
 else if(h==='foryou'){
  Lst=EV.filter(e=>{
   const isFuture=(e.date||'')>=td;
   const isPub=e.vis!=='private';
   const followed=isFollowingPerson(e.owner,e.ownerName);
   return isFuture&&isPub&&followed;
  }).sort((a,b)=>a.date.localeCompare(b.date));
  ti=L('for_you_tab');sub=L('for_you_sub');emp=L('for_you_empty');
 }
 else{
  Lst=EV.filter(e=>e.date>=td&&e.vis!=='private');
  ti=L('nav_explore');sub=L('sub_explore');emp=L('empty_explore');
 }

 if(isExplore&&filterSport!=='all')Lst=Lst.filter(e=>e.type===filterSport);
 if(filterGpx)Lst=Lst.filter(e=>!!e.gpx);
 if(filterCarpool)Lst=Lst.filter(e=>e.carpool!==false&&(e.cars||[]).reduce((a,c)=>a+Math.max(0,c.seats-c.riders.length),0)>0);

 const q=searchQ.trim().toLowerCase();
 if(q){
  Lst=Lst.filter(e=>
   (e.title||'').toLowerCase().includes(q)||
   (e.loc||'').toLowerCase().includes(q)||
   (e.desc||'').toLowerCase().includes(q)||
   (e.ownerName||'').toLowerCase().includes(q)
  );
 }

 if(isExplore){
  if(sortBy==='dist'&&geo){
   Lst.sort((a,b)=>{
    const da=evDistKm(a),db=evDistKm(b);
    if(da==null&&db==null)return a.date.localeCompare(b.date);
    if(da==null)return 1;if(db==null)return -1;
    return da-db;
   });
  }else if(sortBy==='length'){
   Lst.sort((a,b)=>{
    const la=evRouteLen(a),lb=evRouteLen(b);
    if(la==null&&lb==null)return a.date.localeCompare(b.date);
    if(la==null)return 1;if(lb==null)return -1;
    return lb-la;
   });
  }else{
   Lst.sort((a,b)=>a.date.localeCompare(b.date));
  }
 }

 const hasActiveFilters=q||(isExplore&&filterSport!=='all')||filterGpx||filterCarpool;
 if(hasActiveFilters&&!Lst.length)emp=L('empty_filter');
 else if(isExplore&&filterSport!=='all'&&!Lst.length)emp=L('empty_sport');

 const sportOpts=[['all','layers',L('opt_all')],...Object.keys(T).map(k=>[k,T[k].icon,sportLabel(k)])];
 const sortOpts=[['date','calendar',L('sort_date')],['dist','map-pin',L('sort_dist')],['length','route',L('sort_length')]];

 return`<header class="-mx-3 bg-gradient-to-br from-emerald-700 to-lime-500 text-white px-4 pt-5 pb-6 rounded-b-3xl shadow-md">
  <div class="flex items-center justify-between gap-2"><div class="font-black text-lg flex items-center gap-1.5 shrink-0">${ic('mountain-snow','w-5 h-5')}SquadPlan</div>${userPill()}</div>
  <h1 class="text-3xl font-black mt-3">${esc(ti)}</h1><p class="text-sm opacity-90">${esc(sub)}</p>

  <div class="mt-3 pt-3 border-t border-white/15 space-y-2">
   <div class="relative">
    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-white/75 pointer-events-none">${ic('search','w-4 h-4')}</span>
    <input id="list-search" value="${esc(searchQ)}" placeholder="${esc(L('search_ph'))}" autocomplete="off" class="w-full bg-white/20 focus:bg-white focus:text-slate-900 placeholder:text-white/75 focus:placeholder:text-slate-400 text-white text-sm font-medium rounded-xl pl-9 pr-9 py-2 outline-none transition">
    ${searchQ?`<button data-act="clearsearch" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-black/20 text-white flex items-center justify-center text-xs">×</button>`:''}
   </div>

   <div class="flex flex-wrap items-center gap-1.5">
    <button data-act="togglefilter" data-k="gpx" class="text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 transition ${filterGpx?'bg-white text-emerald-800 shadow':'bg-white/20 text-white hover:bg-white/30'}">${ic('map','w-3.5 h-3.5')}${esc(L('filter_gpx'))}</button>
    <button data-act="togglefilter" data-k="carpool" class="text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 transition ${filterCarpool?'bg-white text-emerald-800 shadow':'bg-white/20 text-white hover:bg-white/30'}">${ic('car','w-3.5 h-3.5')}${esc(L('filter_carpool'))}</button>
    ${hasActiveFilters?`<button data-act="resetfilters" class="text-xs font-bold px-2.5 py-1.5 rounded-full bg-rose-500/80 hover:bg-rose-500 text-white flex items-center gap-1 ml-auto">${ic('rotate-ccw','w-3 h-3')}${esc(L('filter_reset'))}</button>`:''}
   </div>

   ${isExplore?`
    <div class="flex flex-wrap items-center gap-1.5">
     <span class="text-[11px] font-bold uppercase tracking-wider text-white/75 mr-0.5">${esc(L('lbl_sport'))}</span>
     ${sportOpts.map(([k,i,l])=>`<button data-act="sportfilter" data-k="${k}" class="text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 transition ${filterSport===k?'bg-white text-emerald-800 shadow':'bg-white/20 text-white hover:bg-white/30'}">${ic(i,'w-3.5 h-3.5')}${esc(l)}</button>`).join('')}
    </div>
    <div class="flex flex-wrap items-center gap-1.5">
     <span class="text-[11px] font-bold uppercase tracking-wider text-white/75 mr-0.5">${esc(L('lbl_sort'))}</span>
     ${sortOpts.map(([k,i,l])=>`<button data-act="sort" data-k="${k}" class="text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 transition ${sortBy===k?'bg-slate-900 text-white shadow':'bg-black/20 text-white hover:bg-black/30'}">${ic(i,'w-3.5 h-3.5')}${esc(l)}</button>`).join('')}
    </div>
   `:''}
  </div>
 </header>
 ${offlineBanner()}
 ${sb?'':'<div class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3 flex items-center justify-between"><span>⚠️ Local mode</span><button data-act="modaltab_open" class="underline font-bold">Supabase</button></div>'}
 ${Lst.length?Lst.map(evCard).join(''):`<div class="text-center text-slate-500 py-10">${esc(emp)}${hasActiveFilters?`<br><button data-act="resetfilters" class="mt-3 bg-slate-900 text-white font-bold px-4 py-2 rounded-xl text-sm">${esc(L('clear_filters'))}</button>`:(!EV.length?'<br><button data-act="demo" class="mt-3 bg-orange-500 text-white font-bold px-4 py-2 rounded-xl">Demo</button>':'')}</div>`}`}

const tabbar=h=>`<nav class="fixed bottom-0 inset-x-0 z-[1500] bg-white border-t border-slate-200" style="padding-bottom:env(safe-area-inset-bottom,0px)"><div class="max-w-2xl mx-auto grid grid-cols-5">${[['explore','compass',L('nav_explore')],['foryou','sparkles',L('for_you_tab')],['aankomend','calendar-check',L('nav_upcoming')],['geschiedenis','history',L('nav_history')],['nieuw','circle-plus',L('nav_new')]].map(([k,i,l])=>`<button data-act="${k==='nieuw'?'new':'go'}" data-h="${k}" class="py-2 flex flex-col items-center gap-0.5 text-[11px] font-bold ${h===k?'text-orange-500':'text-slate-400'}">${ic(i,'w-5 h-5')}${esc(l)}</button>`).join('')}</div></nav>`;

function toast(m,dur=2800){const t=$('#toast');t.textContent=m;t.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.opacity=0,dur)}
const ic=(n,c='w-4 h-4')=>`<i data-lucide="${n}" class="${c}"></i>`;
const fmtDate=d=>{try{return new Date(d+'T12:00').toLocaleDateString(curLocale(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
const needName=()=>{if(!currentActorName()){toast('👆');const i=$('#me');if(i){i.focus();i.scrollIntoView({block:'center'})}return false}return true};


/* ---------- Event & Create Views ---------- */
const sw=(l,on,act,k)=>`<button data-act="${act}" data-k="${k}" class="flex-1 flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-bold ${on?'border-orange-500 bg-orange-50 text-orange-700':'border-slate-200 text-slate-400'}">${esc(l)}<span class="w-9 h-5 rounded-full p-0.5 flex ${on?'bg-orange-500 justify-end':'bg-slate-300 justify-start'}"><span class="w-4 h-4 rounded-full bg-white"></span></span></button>`;
const card=(t,i,body,extra='')=>`<section class="bg-white rounded-2xl shadow-sm border border-emerald-900/5 p-4 mt-3"><div class="flex items-center justify-between mb-3"><h2 class="font-extrabold text-lg flex items-center gap-2"><span class="text-orange-500">${ic(i,'w-5 h-5')}</span>${esc(t)}</h2>${extra}</div>${body}</section>`;


function eventHeaderHtml(e,t,innerHtml){
 const mode=e.bannerStyle||'sport';
 if(mode==='photo'&&e.bannerPhoto){
  return`<header class="-mx-3 relative overflow-hidden text-white px-4 pt-5 pb-8 rounded-b-3xl shadow-md bg-slate-900">
   <img src="${esc(e.bannerPhoto)}" alt="${esc(e.title)}" class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none">
   <div class="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/75 pointer-events-none"></div>
   <div class="relative z-10">${innerHtml}</div>
  </header>`;
 }
 if(mode==='none'){
  return`<header class="-mx-3 bg-white text-slate-900 border-b border-slate-200 px-4 pt-5 pb-8 rounded-b-3xl shadow-xs">
   ${innerHtml}
  </header>`;
 }
 return`<header class="-mx-3 bg-gradient-to-br ${t.bg} text-white px-4 pt-5 pb-8 rounded-b-3xl shadow-md">
  ${innerHtml}
 </header>`;
}

function viewEvent(){const e=S.ev,t=T[e.type]||T.wielrennen,past=e.date<today();
 const w=wxData;
 const cnt=s=>(e.rsvp||[]).filter(r=>r.s===s).length;
 const myr=inv(e);
 const maxSpots=parseInt(e.maxSpots,10)||0;
 const goingCnt=cnt('ja');
 const isFull=maxSpots>0&&goingCnt>=maxSpots;
 const spotsLeft=maxSpots>0?Math.max(0,maxSpots-goingCnt):null;
 const amGoing=myr&&myr.s==='ja';
 const amWait=myr&&myr.s==='wachtlijst';
 const btn=(s,l,cls,i,activeOverride=false)=>{const isAct=activeOverride||(myr&&myr.s===s);return`<button data-act="rsvp" data-s="${s}" class="flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 border-2 transition ${isAct?cls+' text-white border-transparent shadow':'bg-white border-slate-200 text-slate-700 active:scale-95'}">${ic(i)}${esc(l)}</button>`;};
 const grp=(s,l,c,numbered=false)=>{const l2=(e.rsvp||[]).filter(r=>r.s===s);return l2.length?`<div class="mt-3"><div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">${esc(l)} (${l2.length})</div><div class="flex flex-wrap gap-1.5">${l2.map((r,idx)=>{const isMe=r.uid===currentActorId()||r.name.toLowerCase()===currentActorName().toLowerCase();const av=r.avatar||(isMe?getUserAvatar():'');return`<span data-act="membercard" data-s="${s}" data-name="${esc(r.name)}" class="cursor-pointer hover:brightness-95 active:scale-95 transition pl-1.5 pr-2.5 py-1 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 ${c}">${numbered?`<span class="text-[10px] font-black opacity-75">#${idx+1}</span>`:''}${avatarBadge(r.name,av,'w-5 h-5 text-[9px]')}${esc(r.name)}${mine(e)?`<button data-act="kick" data-name="${esc(r.name)}" class="hover:bg-black/15 rounded-full w-4 h-4 inline-flex items-center justify-center text-xs leading-none">×</button>`:''}</span>`}).join('')}</div></div>`:''};
 const cars=(e.cars||[]).map(c=>{const free=c.seats-c.riders.length,im=c.riders.some(r=>(r.uid&&r.uid===currentActorId())||(r.name||r).toLowerCase()===currentActorName().toLowerCase());
  const isDriver=(c.driverUid&&c.driverUid===currentActorId())||c.driver.toLowerCase()===currentActorName().toLowerCase();
  return`<div class="border border-slate-200 rounded-xl p-3 mb-2"><div class="flex items-start justify-between gap-2"><div><div class="font-bold flex items-center gap-1.5">${ic('car')}${esc(c.driver)}</div><div class="text-xs text-slate-500 mt-0.5">${c.seats} ${esc(L('spots'))}${c.rack?' · 🚲 '+esc(L('rack')):''} · <b class="${free?'text-emerald-600':'text-red-500'}">${free?free+' '+esc(L('free')):esc(L('full'))}</b></div></div>
  ${im?`<button data-act="leave" data-id="${c.id}" class="text-sm font-bold px-3 py-1.5 rounded-lg bg-slate-100">${esc(L('leave_car'))}</button>`:`<button data-act="join" data-id="${c.id}" ${free?'':'disabled'} class="text-sm font-bold px-3 py-1.5 rounded-lg bg-emerald-600 text-white disabled:opacity-40">${esc(L('join_car'))}</button>`}</div>
  ${isDriver?`<button data-act="delcar" data-id="${c.id}" class="mt-2 text-xs font-bold text-rose-600 flex items-center gap-1">${ic('trash-2','w-3.5 h-3.5')}${esc(L('del_car'))}</button>`:''}<div class="flex flex-wrap gap-1.5 mt-2"><span class="px-2 py-0.5 rounded-full text-xs bg-slate-800 text-white">${esc(c.driver)} 🧑‍✈️</span>${c.riders.map(r=>`<span class="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-semibold">${esc(r.name||r)}</span>`).join('')}${Array(Math.max(free,0)).fill(`<span class="px-2 py-0.5 rounded-full text-xs border border-dashed border-slate-300 text-slate-400">${esc(L('free'))}</span>`).join('')}</div></div>`}).join('')||`<p class="text-sm text-slate-500">${esc(L('no_cars'))}</p>`;
 const gear=(e.gear||[]).map(g=>`<li class="flex items-center gap-2 py-2 border-b border-slate-100 last:border-0"><span class="flex-1 ${g.by?'text-slate-500':'font-semibold'}">${esc(g.text)}</span>
  ${g.by?`<button data-act="release" data-id="${g.id}" class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">${ic('check','w-3 h-3')}${esc(g.by)}</button>`:`<button data-act="claim" data-id="${g.id}" class="px-3 py-1 rounded-full text-xs font-bold bg-orange-500 text-white active:scale-95">${esc(L('i_bring'))}</button>`}</li>`).join('');
 const wxBox=w?`<div class="wx -mt-4 bg-white rounded-2xl shadow p-3 grid grid-cols-3 text-center relative">
   <div><div class="flex justify-center text-orange-500">${ic(w.icon,'w-6 h-6')}</div><div class="font-extrabold">${w.temp}°C</div><div class="text-[11px] text-slate-500">${w.feels!=null?`${esc(L('wx_feels'))} ${w.feels}°C`:esc(L('wx_temp'))}</div></div>
   <div><div class="flex justify-center text-sky-500">${ic('wind','w-6 h-6')}</div><div class="font-extrabold">${w.wind} km/u</div><div class="text-[11px] text-slate-500">${w.gusts!=null?`${esc(L('wx_gusts'))} ${w.gusts}`:esc(L('wx_wind'))}</div></div>
   <div><div class="flex justify-center text-blue-500">${ic('droplets','w-6 h-6')}</div><div class="font-extrabold">${w.rain}%</div><div class="text-[11px] text-slate-500">${esc(L('wx_rain'))}</div></div>
   <div class="absolute -top-2 right-3 text-[10px] bg-emerald-100 text-emerald-700 px-1.5 rounded font-semibold">live (${w.hour||e.time})</div></div>`
  :(past?'':`<div class="wx -mt-4 bg-white rounded-2xl shadow px-4 py-3 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">${ic('cloud-off','w-4 h-4 text-slate-400 shrink-0')}<span>${esc(L('wx_unavail'))}</span></div>`);

 const coords=evCoords(e);
 const navUrl=coords?`https://www.google.com/maps/dir/?api=1&destination=${coords[0]},${coords[1]}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.loc)}`;

 const isPlain=(e.bannerStyle||'sport')==='none';
 const topBtnCls=isPlain?'bg-slate-100 hover:bg-slate-200 text-slate-800':'bg-white/20 hover:bg-white/30 text-white';
 const navBtnCls=isPlain?'bg-orange-500 text-white hover:bg-orange-600':'bg-white text-slate-900 hover:bg-white/90';
 const headerInner=`
  <div class="flex items-center justify-between gap-2"><div class="font-black tracking-tight text-lg flex items-center gap-1.5 shrink-0">${ic('mountain-snow','w-5 h-5')}SquadPlan</div><div class="flex items-center gap-1.5">${userPill(isPlain)}<button data-act="go" data-h="explore" class="text-xs font-bold ${topBtnCls} px-2.5 py-1.5 rounded-full flex items-center gap-1">${ic('arrow-left')}<span>${esc(L('back'))}</span></button></div></div>
  <span class="inline-flex items-center gap-1.5 mt-5 ${isPlain?'bg-orange-100 text-orange-800':'bg-white/25 backdrop-blur text-white'} px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">${ic(t.icon)}${esc(sportLabel(e.type))}</span><span class="ml-1.5 inline-flex mt-5 ${isPlain?'bg-slate-100 text-slate-700':'bg-black/20 text-white'} px-3 py-1 rounded-full text-xs font-bold">${e.vis==='private'?L('vis_private'):L('vis_public')}</span>
  <h1 class="text-3xl font-black leading-tight mt-2">${esc(e.title)}</h1><div class="text-sm ${isPlain?'text-slate-500':'opacity-90'}">${esc(L('org_by'))} <button data-act="orgcard" data-uid="${esc(e.owner||'')}" data-name="${esc(e.ownerName||'')}" class="underline decoration-dotted underline-offset-2 font-bold hover:opacity-80">${esc(e.ownerName||'—')}</button></div>
  <div class="mt-3 space-y-1.5 text-sm font-semibold">
   <div class="flex gap-2 items-center capitalize">${ic('calendar')}${fmtDate(e.date)}</div>
   <div class="flex gap-2 items-center">${ic('clock')}${esc(e.time)}</div>
   <div class="flex gap-2 items-start justify-between gap-2">
    <div class="flex gap-2 items-start">${ic('map-pin','w-4 h-4 mt-0.5 shrink-0')}<span>${esc(e.loc)}</span></div>
    <a href="${navUrl}" target="_blank" rel="noopener" class="shrink-0 ${navBtnCls} text-xs font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-xs active:scale-95">${ic('navigation','w-3.5 h-3.5 '+(isPlain?'text-white':'text-orange-500'))}${esc(L('navigate'))}</a>
   </div>
  </div>`;
 const hdrHtml = eventHeaderHtml(e,t,headerInner);
 return`${hdrHtml}
  ${offlineBanner()}
  ${wxBox}
  ${e.desc?card(L('sec_info'),'info',`<p class="text-sm leading-relaxed text-slate-700 whitespace-pre-line text-orange-950">${linkifySafe(e.desc)}</p>`):''}
  ${e.gpx?card(L('sec_route'),'map',`<div id="map" class="h-64 rounded-xl overflow-hidden mb-3 z-0 relative"></div>${statBox(e.gpx)}<div class="mt-3">${elevSvg(e.gpx)}</div>${climbsHtml(e.gpx,e.type)}<div class="grid grid-cols-2 gap-2 mt-3"><button data-act="gpxshare" class="bg-slate-900 text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95">${ic('send')}${esc(L('share_nav'))}</button><button data-act="gpxdl" class="border-2 border-slate-200 font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-1.5 active:scale-95">${ic('download')}${esc(L('dl_gpx'))}</button></div>`):''}
  ${card(L('sec_who'),'users',`${maxSpots>0?`<div class="mb-2.5 px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between ${isFull?'bg-rose-50 text-rose-700 border border-rose-200':'bg-emerald-50 text-emerald-800 border border-emerald-200'}"><span>${isFull?'🔒 '+esc(L('event_full')):'🎟️ '+spotsLeft+' '+esc(L('spots_left'))}</span><span>${goingCnt} / ${maxSpots}</span></div>`:''}${past?'':`${user?`<div class="text-sm text-slate-500 mb-2">${esc(L('logged_in_as'))} <b class="text-slate-800">${esc(currentActorName())}</b></div>`:`<input id="me" value="${esc(S.me)}" placeholder="${esc(L('name_ph'))}" autocomplete="off" class="w-full border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2.5 mb-2">`}
   <div class="flex gap-2">${(!amGoing&&(isFull||amWait))?btn('ja',L('btn_waitlist'),'bg-violet-600','clock',amWait):btn('ja',L('btn_yes'),'bg-emerald-600','check')}${btn('misschien',L('btn_maybe'),'bg-amber-500','help-circle')}${btn('nee',L('btn_no'),'bg-rose-500','x')}</div>`}
   ${grp('ja',L('grp_yes'),'bg-emerald-100 text-emerald-800')}${grp('wachtlijst',L('waitlist_lbl'),'bg-violet-100 text-violet-800',true)}${grp('misschien',L('grp_maybe'),'bg-amber-100 text-amber-800')}${grp('nee',L('grp_no'),'bg-rose-100 text-rose-800 line-through')}`,`<span class="text-xs font-bold text-slate-500">${maxSpots>0?`${cnt('ja')}/${maxSpots}`:cnt('ja')} ✓${cnt('wachtlijst')?' · '+cnt('wachtlijst')+' ⏳':''} · ${cnt('misschien')} ?</span>`)}
  ${e.carpool===false?'':card(L('sec_carpool'),'car',`${cars}<div class="addcar bg-slate-50 rounded-xl p-3 mt-3"><div class="text-sm font-bold mb-2">${esc(L('i_drive'))}</div><div class="flex gap-2 items-center flex-wrap"><label class="text-sm">${esc(L('seats_lbl'))}</label><input id="seats" type="number" min="1" max="8" value="3" class="w-16 border-2 border-slate-200 rounded-lg px-2 py-1.5"><label class="flex items-center gap-1.5 text-sm"><input id="rack" type="checkbox" class="w-4 h-4 accent-orange-500">${esc(L('rack'))}</label><button data-act="addcar" class="ml-auto bg-slate-900 text-white font-bold text-sm px-4 py-2 rounded-lg">${esc(L('add_car'))}</button></div></div>`)}
  ${e.gearOn===false?'':card(L('sec_gear'),'backpack',`<ul>${gear}</ul><div class="gearadd flex gap-2 mt-3"><input id="newgear" placeholder="${esc(L('new_gear_ph'))}" class="flex-1 border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2"><button data-act="addgear" class="bg-orange-500 text-white font-bold px-4 rounded-xl">${ic('plus','w-5 h-5')}</button></div>`,`<span class="text-xs font-bold text-slate-500">${(e.gear||[]).filter(g=>g.by).length}/${(e.gear||[]).length} ${esc(L('claimed'))}</span>`)}
  ${past?'':card(L('sec_chat'),'message-circle',`<div id="chat" class="max-h-64 overflow-y-auto space-y-2 mb-3"></div><div class="flex gap-2"><input id="chatin" placeholder="${esc(L('chat_ph'))}" class="flex-1 border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2"><button data-act="send" class="bg-orange-500 text-white px-4 rounded-xl">${ic('send','w-5 h-5')}</button></div>`)}
  <button data-act="share" class="w-full mt-4 bg-[#25D366] text-white font-extrabold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95">${ic('share-2','w-5 h-5')}${esc(L('wa_share'))}</button>
  ${mine(e)?`<div class="mt-5 bg-white rounded-2xl p-3 shadow-sm"><div class="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">${esc(L('org_only'))}</div><div class="flex gap-2">${sw(L('sec_carpool'),e.carpool!==false,'etoggle','carpool')}${sw(L('sec_gear'),e.gearOn!==false,'etoggle','gearOn')}</div><div class="grid grid-cols-2 gap-2 mt-2"><button data-act="edit" class="border-2 border-slate-200 font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5">${ic('pencil')}${esc(L('edit'))}</button><button data-act="deleteev" class="border-2 border-rose-200 bg-rose-50 text-rose-600 font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5">${ic('trash-2')}${esc(L('del'))}</button></div></div>`:''}${e.date<today()?`<button data-act="replan" class="w-full mt-3 bg-slate-900 text-white font-extrabold py-3.5 rounded-2xl flex items-center justify-center gap-2">${ic('repeat','w-5 h-5')}${esc(L('replan'))}</button>`:''}
  `}

function viewNew(){const d=draft;
 const inp='w-full border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2.5 bg-white';
 const lbl=t=>`<label class="block text-sm font-bold mt-4 mb-1">${esc(t)}</label>`;
 return`<header class="-mx-3 bg-gradient-to-br from-emerald-700 to-lime-500 text-white px-4 pt-5 pb-6 rounded-b-3xl shadow-md"><div class="flex items-center justify-between"><div class="font-black text-lg flex items-center gap-1.5">${ic('mountain-snow','w-5 h-5')}SquadPlan</div><div class="flex items-center gap-1.5">${langBtn()}<button data-act="back" class="text-xs font-bold bg-white/20 px-3 py-1.5 rounded-full flex items-center gap-1">${ic('arrow-left')}${esc(L('back'))}</button></div></div><h1 class="text-3xl font-black mt-4">${esc(d.editId?L('edit_title'):L('new_title'))}</h1><p class="text-sm opacity-90">${user?esc(L('logged_in_as'))+' '+esc(currentActorName()):''}</p></header>
 <div class="bg-white rounded-2xl shadow-sm p-4 mt-3">
 ${!user?`${lbl(L('f_owner'))}<input id="f-owner" class="${inp}" value="${esc(S.me)}">`:''}
 ${lbl(L('f_type'))}<div class="grid grid-cols-2 gap-2">${Object.entries(T).map(([k,v])=>`<button data-act="type" data-k="${k}" class="py-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 ${d.type===k?'bg-orange-500 border-orange-500 text-white':'border-slate-200'}">${ic(v.icon)}${esc(sportLabel(k))}</button>`).join('')}</div>
 ${lbl(L('f_title'))}<input id="f-title" class="${inp}" value="${esc(d.title)}">
 <div class="grid grid-cols-2 gap-2">${[[L('f_date'),'date','date'],[L('f_time'),'time','time']].map(([l,i,t])=>`<div>${lbl(l)}<input id="f-${i}" type="${t}" class="${inp}" value="${esc(d[i])}"></div>`).join('')}</div>
 ${lbl(L('f_loc'))}<input id="f-loc" class="${inp}" value="${esc(d.loc)}">
 ${lbl(L('f_vis'))}<div class="grid grid-cols-2 gap-2">${[['public',L('vis_public'),L('f_vis_pub_sub')],['private',L('vis_private'),L('f_vis_priv_sub')]].map(([k,l,s])=>`<button data-act="vis" data-k="${k}" class="py-2.5 rounded-xl border-2 text-sm font-bold ${d.vis===k?'bg-slate-900 border-slate-900 text-white':'border-slate-200'}">${l}<div class="text-[10px] font-normal opacity-70">${esc(s)}</div></button>`).join('')}</div>
 ${lbl(L('f_banner'))}
 <div class="grid grid-cols-3 gap-2">
  ${[['sport','palette',L('banner_sport')],['photo','image',L('banner_photo')],['none','minus-circle',L('banner_none')]].map(([k,i,l])=>`<button data-act="bannermode" data-k="${k}" class="py-2.5 px-2 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition ${(d.bannerStyle||'sport')===k?'bg-slate-900 border-slate-900 text-white':'border-slate-200 text-slate-700'}">${ic(i,'w-3.5 h-3.5')}<span>${esc(l)}</span></button>`).join('')}
 </div>
 ${(d.bannerStyle||'sport')==='photo'?`
  <div class="mt-2.5 space-y-2">
   <label class="flex items-center justify-center gap-2 border-2 border-dashed border-orange-300 bg-orange-50 text-orange-600 font-bold text-xs rounded-xl py-3 cursor-pointer">${ic('image-plus','w-4 h-4')}<span>${esc(d.bannerPhoto?L('banner_change'):L('banner_upload'))}</span><input id="f-banner-photo" type="file" accept="image/*" class="hidden"></label>
   ${d.bannerPhoto?`
    <div class="relative h-28 rounded-xl overflow-hidden border border-slate-200">
     <img src="${esc(d.bannerPhoto)}" class="w-full h-full object-cover">
     <button data-act="clearbannerphoto" class="absolute top-2 right-2 bg-black/65 hover:bg-black/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">${esc(L('banner_remove'))}</button>
    </div>
   `:''}
  </div>
 `:''}
 ${lbl(L('f_max_spots'))}<input id="f-maxSpots" type="number" min="1" max="500" placeholder="${esc(L('f_max_ph'))}" class="${inp}" value="${esc(d.maxSpots||'')}">
 ${lbl(L('f_desc'))}<textarea id="f-desc" rows="3" class="${inp}">${esc(d.desc)}</textarea>
 ${lbl(L('f_gpx'))}<label class="flex items-center justify-center gap-2 border-2 border-dashed border-orange-300 bg-orange-50 text-orange-600 font-bold rounded-xl py-4 cursor-pointer">${ic('upload')}${esc(d.gpx?L('f_gpx_other'):L('f_gpx_up'))}<input id="f-gpx" type="file" accept=".gpx" class="hidden"></label>
 ${d.gpx?`<div class="mt-3"><div id="map" class="h-52 rounded-xl overflow-hidden mb-3 z-0 relative"></div>${statBox(d.gpx)}<div class="mt-3">${elevSvg(d.gpx)}</div>${climbsHtml(d.gpx,d.type)}</div>`:''}
 ${lbl(L('f_parts'))}<div class="flex gap-2">${sw(L('sec_carpool'),d.carpool,'dtoggle','carpool')}${sw(L('sec_gear'),d.gearOn,'dtoggle','gearOn')}</div>
 ${d.gearOn&&!d.editId?`
  <div class="flex items-center justify-between mt-4 mb-1">
   <label class="text-sm font-bold">${esc(L('f_gear_list'))}</label>
   <button data-act="resetgear" class="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1">${ic('sparkles','w-3 h-3')}${esc(L('tpl_btn'))} ${esc(sportLabel(d.type))}</button>
  </div>
  <textarea id="f-gear" rows="5" class="${inp}">${esc(d.gear)}</textarea>
 `:''}
 <button data-act="create" class="w-full mt-5 bg-orange-500 text-white font-extrabold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95">${ic('rocket','w-5 h-5')}${esc(d.editId?L('btn_save'):L('btn_create'))}</button>
 ${d.editId?`<button data-act="deleteev" class="w-full mt-2.5 border-2 border-rose-200 bg-rose-50 text-rose-600 font-bold py-3 rounded-2xl flex items-center justify-center gap-1.5">${ic('trash-2','w-4 h-4')}${esc(L('del_event_btn'))}</button>`:''}
 </div>`}


function viewProfilePage(hashStr){
 loadFollowing();
 const rawParam=decodeURIComponent(hashStr.slice('profile-'.length)||'').trim();
 // Zoek of rawParam overeenkomt met een uid of naam in EV, FOLLOWING of huidige gebruiker
 let targetUid='';
 let targetName=rawParam;
 const byUidEv=EV.find(item=>item.owner===rawParam);
 if(byUidEv){targetUid=byUidEv.owner;targetName=byUidEv.ownerName||rawParam;}
 else{
  const byNameEv=EV.find(item=>(item.ownerName||'').trim().toLowerCase()===rawParam.toLowerCase());
  if(byNameEv){targetUid=byNameEv.owner||'';targetName=byNameEv.ownerName||rawParam;}
 }
 const isSelf=(targetUid&&targetUid===currentActorId())||(!targetUid&&targetName.toLowerCase()===currentActorName().toLowerCase());
 const pub=getPublicProfile(targetUid,targetName);
 const displayName=isSelf?(currentActorName()||targetName||'Profiel'):(pub.name||targetName||'Profiel');
 const av=isSelf?(getUserAvatar()||pub.avatar):(pub.avatar||'');
 const bio=isSelf?(getUserBio()||pub.bio):(pub.bio||'');
 const favSport=isSelf?(getUserFavSport()||pub.favSport):(pub.favSport||'');
 const counts=getSocialCounts(targetUid||pub.uid,displayName);
 const following=isFollowingPerson(targetUid||pub.uid,displayName);

 const userEvents=EV.filter(item=>{
  const matchOwner=(targetUid&&item.owner===targetUid)||(!targetUid&&displayName&&(item.ownerName||'').trim().toLowerCase()===displayName.toLowerCase());
  if(!matchOwner)return false;
  if(!isSelf&&item.vis==='private')return false;
  return true;
 }).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 const userPastEvents=userEvents.filter(item=>item.date<today()).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const userFutureEvents=userEvents.filter(item=>item.date>=today()).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 console.log('Length of userEvents:', userEvents.length, 'userPastEvents:', userPastEvents.length, 'userFutureEvents:', userFutureEvents.length);

 const totalEvents=userEvents.length;
 const totalKm=Math.round(userEvents.reduce((acc,item)=>acc+(item.gpx&&isFinite(item.gpx.dist)?+item.gpx.dist:0),0));
 const totalGain=Math.round(userEvents.reduce((acc,item)=>acc+(item.gpx&&isFinite(item.gpx.gain)?+item.gpx.gain:0),0));

 return`<header class="-mx-3 bg-gradient-to-br from-emerald-700 to-lime-500 text-white px-4 pt-5 pb-8 rounded-b-3xl shadow-md">
  <div class="flex items-center justify-between gap-2">
   <div class="font-black text-lg flex items-center gap-1.5 shrink-0">${ic('mountain-snow','w-5 h-5')}SquadPlan</div>
   <div class="flex items-center gap-1.5">
    ${langBtn()}
    <button data-act="back" class="text-xs font-bold bg-white/20 hover:bg-white/30 px-2.5 py-1.5 rounded-full flex items-center gap-1">${ic('arrow-left')}<span>${esc(L('back'))}</span></button>
   </div>
  </div>
  <div class="flex flex-col items-center text-center mt-4">
   ${av
     ?`<img src="${esc(av)}" alt="${esc(displayName)}" class="w-20 h-20 rounded-full object-cover border-4 border-white/50 shadow-md">`
     :`<div class="w-20 h-20 rounded-full bg-slate-900 text-white font-black text-2xl flex items-center justify-center border-4 border-white/40 shadow-md">${esc(getInitials(displayName))}</div>`
   }
   <h1 class="text-2xl font-black mt-3">${esc(displayName)}</h1>
   ${favSport&&T[favSport]?`<span class="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-white/20 backdrop-blur">${T[favSport].emoji} ${esc(sportLabel(favSport))}</span>`:''}
   ${bio?`<p class="text-xs text-white/90 mt-2 max-w-md leading-relaxed">${esc(bio)}</p>`:''}
   ${!isSelf?`
    <button data-act="togglefollow" data-uid="${esc(targetUid||pub.uid||'')}" data-name="${esc(displayName)}" data-avatar="${esc(av||'')}" data-bio="${esc(bio||'')}" data-sport="${esc(favSport||'')}" class="mt-3.5 px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition ${following?'bg-slate-900 text-white hover:bg-rose-600':'bg-white text-emerald-900 hover:bg-white/90 shadow-xs'}">
     ${ic(following?'user-check':'user-plus','w-3.5 h-3.5')}
     <span>${esc(following?L('following_btn'):L('follow_btn'))}</span>
    </button>
   `:''}
  </div>
 </header>

 <section class="bg-white rounded-2xl shadow-sm border border-emerald-900/5 p-4 mt-3">
  <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
   <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70"><div class="font-black text-base text-slate-900">${totalEvents}</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('profile_stats_events'))}</div></div>
   <div class="bg-orange-50 rounded-xl p-2.5 border border-orange-100"><div class="font-black text-base text-orange-600">${totalKm} km</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('profile_stats_km'))}</div></div>
   <div class="bg-amber-50 rounded-xl p-2.5 border border-amber-100"><div class="font-black text-base text-amber-700">+${totalGain} m</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('profile_stats_gain'))}</div></div>
   <div class="bg-emerald-50 rounded-xl p-2.5 border border-emerald-100"><div class="font-black text-base text-emerald-700">${counts.followers}</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('followers_lbl'))}</div></div>
   <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 col-span-2 sm:col-span-1"><div class="font-black text-base text-slate-900">${counts.following}</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('following_count_lbl'))}</div></div>
  </div>
 </section>

 <section class="mt-4">
  <h2 class="font-extrabold text-base text-slate-800 px-1 flex items-center gap-1.5">${ic('calendar','w-4 h-4 text-orange-500')}<span>${esc(L('profile_events'))} (${userFutureEvents.length})</span></h2>
  ${userFutureEvents.length?userFutureEvents.map(evCard).join(''):`<div class="bg-white rounded-2xl shadow-sm p-6 mt-2 text-center text-xs text-slate-400">${esc(L('profile_no_events'))}</div>`}
 </section>
 <section class="mt-4">
  <h2 class="font-extrabold text-base text-slate-800 px-1 flex items-center gap-1.5">${ic('clock','w-4 h-4 text-slate-500')}<span>${esc(L('profile_past_events'))} (${userPastEvents.length})</span></h2>
  ${userPastEvents.length?userPastEvents.map(evCard).join(''):`<div class="bg-white rounded-2xl shadow-sm p-6 mt-2 text-center text-xs text-slate-400">${esc(L('profile_no_past_events'))}</div>`}
 </section>`;
}

async function render(){
 maps.forEach(m=>{try{m.remove()}catch(e){}});maps=[];activeMap=null;hoverMarker=null;climbHighlight=null;
 const h=location.hash.slice(1)||'explore',nw=h==='nieuw',ev=h.startsWith('event-');
 if(h==='foryou'&&sb&&navigator.onLine){await loadEvents();}
 if(nw&&!draft)draft={type:'wielrennen',title:'',date:'',time:'09:00',loc:'',desc:'',gpx:null,vis:'public',bannerStyle:'sport',bannerPhoto:'',maxSpots:'',carpool:true,gearOn:true,gear:getGearTemplate('wielrennen'),gearCustom:false};
 if(ev){
  const targetId=h.slice(6);
  S.ev=EV.find(e=>e.id===targetId)||null;
  if(!S.ev&&sb){
   const {data}=await sb.from('events').select('*').eq('id',targetId).single();
   if(data){S.ev={...data.data,id:data.id,owner:data.owner,ownerName:data.owner_name,vis:data.vis,date:data.date};EV.push(S.ev)}
  }
  if(S.ev){wxData=await fetchWeather(S.ev);subscribeRealtime(S.ev.id)}
 }else if(rtChannel){sb?.removeChannel(rtChannel);rtChannel=null}
 if(S.ev&&S.ev.gpx)S.ev.gpx=fixG(S.ev.gpx);
 const isProf=h.startsWith('profile-');
 $('#app').innerHTML=(nw?viewNew():ev?(S.ev?viewEvent():'<p class="text-center text-slate-500 py-20">Not found</p>'):isProf?viewProfilePage(h):viewList(h))+tabbar((ev||isProf)?'':h);
 lucide.createIcons();$('#app').classList.toggle('ro',!!(ev&&S.ev&&S.ev.date<today()));
 const g=nw?draft.gpx:(ev&&S.ev?S.ev.gpx:null);
 if(g){drawMap('map',g);bindElevProfile(g);}
 if(ev&&S.ev)startChat();
}

function readForm(){
 if(!draft)return;
 ['title','date','time','loc','desc','maxSpots'].forEach(k=>{const el=$('#f-'+k);if(el)draft[k]=el.value});
 const gEl=$('#f-gear');
 if(gEl){
  if(gEl.value!==draft.gear)draft.gearCustom=true;
  draft.gear=gEl.value;
 }
 const ow=$('#f-owner');if(ow&&ow.value.trim()){S.me=ow.value.trim();localStorage.setItem('sp_me',S.me)}
}