/* ---------- Meldingen ---------- */
let NOTIFS=[];
const notifKey=()=>'sp_notifs_'+(currentActorId()||'local');
function loadNotifs(){try{NOTIFS=JSON.parse(localStorage.getItem(notifKey()))||[]}catch(x){NOTIFS=[]}}
function saveNotifs(){try{localStorage.setItem(notifKey(),JSON.stringify(NOTIFS.slice(0,50)))}catch(x){}}
const unreadCount=()=>NOTIFS.filter(n=>!n.read).length;

function isFollowingEvent(e){
 if(!e)return false;
 if(mine(e))return true;
 const r=inv(e);
 return !!(r&&(r.s==='ja'||r.s==='misschien'));
}

function addNotif(evId,evTitle,kind,text){
 loadNotifs();
 const item={id:uid(),evId,evTitle,kind,text,t:Date.now(),read:false};
 NOTIFS.unshift(item);
 saveNotifs();
 updateBellBadges();
 toast('🔔 '+evTitle+': '+text, 3500);
}

function updateBellBadges(){
 const n=unreadCount();
 document.querySelectorAll('[data-bell-badge]').forEach(el=>{
  el.textContent=n>9?'9+':n;
  el.classList.toggle('hidden',n===0);
 });
}

function openNotifsModal(){
 loadNotifs();
 const m=$('#modal');m.classList.remove('hidden');m.classList.add('flex');
 const fmtAgo=ts=>{
  const s=Math.max(1,Math.floor((Date.now()-ts)/1000));
  if(s<60)return'1m';
  if(s<3600)return Math.floor(s/60)+'m';
  if(s<86400)return Math.floor(s/3600)+'h';
  return new Date(ts).toLocaleDateString(curLocale(),{day:'numeric',month:'short'});
 };
 m.innerHTML=`<div class="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl relative max-h-[85vh] flex flex-col border border-slate-200/60">
  <div class="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
   <h3 class="font-extrabold text-lg flex items-center gap-2">${ic('bell','w-5 h-5 text-orange-500')}${esc(L('notifs_title'))} ${unreadCount()?`<span class="text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">${unreadCount()} ${esc(L('notifs_new'))}</span>`:''}</h3>
   <div class="flex items-center gap-2">
    ${NOTIFS.length?`<button data-act="readallnotifs" class="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1">${esc(L('notifs_read_all'))}</button>`:''}
    <button data-act="closemodal" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">${ic('x','w-4 h-4')}</button>
   </div>
  </div>
  <div class="overflow-y-auto space-y-2 flex-1 pr-0.5">
   ${NOTIFS.length?NOTIFS.map(n=>`
    <button data-act="opennotif" data-nid="${n.id}" data-evid="${n.evId}" class="w-full text-left p-3 rounded-2xl border transition flex items-start gap-2.5 ${n.read?'bg-slate-50 border-slate-200/70 opacity-75':'bg-orange-50/70 border-orange-200 shadow-xs'}">
     <div class="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${n.kind==='chat'?'bg-orange-500 text-white':'bg-emerald-600 text-white'}">${ic(n.kind==='chat'?'message-circle':'sparkles','w-4 h-4')}</div>
     <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between gap-2">
       <span class="font-extrabold text-xs text-slate-900 truncate">${esc(n.evTitle)}</span>
       <span class="text-[10px] text-slate-400 shrink-0">${fmtAgo(n.t)}</span>
      </div>
      <div class="text-xs text-slate-700 mt-0.5 leading-snug">${esc(n.text)}</div>
     </div>
     ${n.read?'':'<span class="w-2 h-2 rounded-full bg-orange-500 shrink-0 mt-1.5"></span>'}
    </button>
   `).join(''):`<div class="text-center py-10 text-slate-400 text-sm">${esc(L('notifs_empty'))}<br><span class="text-xs">${esc(L('notifs_empty_sub'))}</span></div>`}
  </div>
  ${NOTIFS.length?`<button data-act="clearnotifs" class="mt-2 pt-2 border-t border-slate-100 text-xs font-bold text-slate-400 hover:text-rose-600 text-center w-full">${esc(L('notifs_clear'))}</button>`:''}
  <div class="mt-3 pt-3 border-t border-slate-200">
   <div class="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-2 flex items-center gap-1.5">${ic('users','w-3.5 h-3.5 text-orange-500')}<span>${esc(L('following_lbl'))} (${FOLLOWING.length})</span></div>
   ${FOLLOWING.length?`<div class="flex flex-wrap gap-1.5">${FOLLOWING.map(f=>`<span class="inline-flex items-center gap-1.5 bg-slate-100 text-slate-800 pl-1.5 pr-2.5 py-1 rounded-full text-xs font-bold">${avatarBadge(f.name,f.avatar,'w-5 h-5 text-[9px]')}<span>${esc(f.name)}</span><button data-act="unfollow" data-uid="${esc(f.uid||'')}" data-name="${esc(f.name)}" title="${esc(L('unfollow_btn'))}" class="hover:text-rose-600 ml-0.5">×</button></span>`).join('')}</div>`:`<p class="text-[11px] text-slate-400">${esc(L('following_empty'))}</p>`}
  </div>
 </div>`;
 lucide.createIcons();
}

/* ---------- Profiel, Avatars & Initialen ---------- */

// Verklein geüploade bannerfoto liggend/breed (max 960px breed) naar JPEG zodat hij vlot laadt & opslaat
function compressBannerPhoto(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=ev=>{
   const img=new Image();
   img.onload=()=>{
    const maxW=960, maxH=540;
    let w=img.width, h=img.height;
    const ratio=Math.min(maxW/w, maxH/h, 1);
    w=Math.max(1,Math.round(w*ratio));
    h=Math.max(1,Math.round(h*ratio));
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(img,0,0,w,h);
    resolve(canvas.toDataURL('image/jpeg',0.80));
   };
   img.onerror=reject;
   img.src=ev.target.result;
  };
  reader.onerror=reject;
  reader.readAsDataURL(file);
 });
}

function getInitials(name){
 const parts=String(name||'').trim().split(/\s+/).filter(Boolean);
 if(!parts.length)return'?';
 if(parts.length===1)return parts[0].slice(0,2).toUpperCase();
 return(parts[0][0]+parts[parts.length-1][0]).toUpperCase();
}

function getUserAvatar(){
 if(user&&user.user_metadata&&user.user_metadata.avatar_url)return user.user_metadata.avatar_url;
 try{return localStorage.getItem('sp_avatar_'+(currentActorId()||'local'))||''}catch(x){return''}
}

function avatarBadge(name,avatarUrl,sizeCls='w-7 h-7 text-[11px]'){
 if(avatarUrl){
  return`<img src="${esc(avatarUrl)}" alt="${esc(name)}" class="${sizeCls} rounded-full object-cover border border-white/60 shrink-0">`;
 }
 return`<span class="${sizeCls} rounded-full bg-slate-900 text-white font-black inline-flex items-center justify-center shrink-0 uppercase tracking-tighter">${esc(getInitials(name))}</span>`;
}

function compressAvatar(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=ev=>{
   const img=new Image();
   img.onload=()=>{
    const size=160;
    const canvas=document.createElement('canvas');
    canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext('2d');
    const minSide=Math.min(img.width,img.height);
    const sx=(img.width-minSide)/2,sy=(img.height-minSide)/2;
    ctx.drawImage(img,sx,sy,minSide,minSide,0,0,size,size);
    resolve(canvas.toDataURL('image/jpeg',0.82));
   };
   img.onerror=reject;
   img.src=ev.target.result;
  };
  reader.onerror=reject;
  reader.readAsDataURL(file);
 });
}

function getUserBio(){
 if(user&&user.user_metadata&&user.user_metadata.bio)return user.user_metadata.bio;
 try{return localStorage.getItem('sp_bio_'+(currentActorId()||'local'))||''}catch(x){return''}
}
function getUserFavSport(){
 if(user&&user.user_metadata&&user.user_metadata.fav_sport)return user.user_metadata.fav_sport;
 try{return localStorage.getItem('sp_sport_'+(currentActorId()||'local'))||''}catch(x){return''}
}

function openMemberCard(name, avatar, bio, favSport, statusLabel, uid=''){
 const m=$('#modal');m.classList.remove('hidden');m.classList.add('flex');
 const sp=favSport&&T[favSport]?T[favSport]:null;
 const isSelf=(uid&&uid===currentActorId())||(!uid&&name.toLowerCase()===currentActorName().toLowerCase());
 const following=isFollowingPerson(uid,name);
 const counts=getSocialCounts(uid,name);
 m.innerHTML=`<div class="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl relative border border-slate-200/60">
  <button data-act="closemodal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">${ic('x','w-4 h-4')}</button>
  <div class="border-b border-slate-200 pb-3 mb-4 pr-8">
   <span class="px-3 py-1 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 inline-flex items-center gap-1.5">${ic('user','w-3.5 h-3.5')}${esc(L('profile'))}</span>
  </div>
  <div class="flex flex-col items-center text-center">
   ${avatar
     ?`<img src="${esc(avatar)}" alt="${esc(name)}" class="w-20 h-20 rounded-full object-cover border-4 border-orange-100 shadow">`
     :`<div class="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-white font-black text-2xl flex items-center justify-center border-4 border-orange-100 shadow">${esc(getInitials(name))}</div>`
   }
   <h3 class="font-black text-xl text-slate-900 mt-3">${esc(name)}</h3>
   ${statusLabel?`<span class="mt-1 inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">${esc(statusLabel)}</span>`:''}
   ${sp?`<div class="mt-2 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200/70">${sp.emoji} ${esc(sportLabel(favSport))}</div>`:''}
   <div class="grid grid-cols-2 gap-2 w-full my-3.5 bg-slate-50 rounded-2xl p-2.5 border border-slate-200/70">
    <div><div class="font-black text-base text-slate-900">${counts.followers}</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('followers_lbl'))}</div></div>
    <div><div class="font-black text-base text-orange-500">${counts.following}</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('following_count_lbl'))}</div></div>
   </div>
   <div class="w-full bg-slate-50 rounded-2xl p-3 border border-slate-200/70 text-xs text-slate-600 leading-relaxed">
    ${bio?esc(bio):'<span class="italic text-slate-400">—</span>'}
   </div>
   <div class="mt-3.5 w-full flex gap-2">
    <button data-act="openfullprofile" data-uid="${esc(uid)}" data-name="${esc(name)}" class="flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center gap-1.5 transition">
     ${ic('external-link','w-3.5 h-3.5')}
     <span>${esc(L('open_full_profile'))}</span>
    </button>
    ${!isSelf?`
     <button data-act="togglefollow" data-uid="${esc(uid)}" data-name="${esc(name)}" data-avatar="${esc(avatar||'')}" data-bio="${esc(bio||'')}" data-sport="${esc(favSport||'')}" class="flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${following?'bg-slate-900 text-white hover:bg-rose-600':'bg-orange-500 text-white hover:bg-orange-600 shadow-xs'}">
      ${ic(following?'user-check':'user-plus','w-4 h-4')}
      <span>${esc(following?L('following_btn'):L('follow_btn'))}</span>
     </button>
    `:''}
   </div>
  </div>
 </div>`;
 lucide.createIcons();
}

/* ---------- Taal- & Weergave-modal (ook toegankelijk zonder account) ---------- */
function openLangModal(){
 const m=$('#modal');m.classList.remove('hidden');m.classList.add('flex');
 m.innerHTML=`<div class="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl relative border border-slate-200/60">
  <button data-act="closemodal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">${ic('x','w-4 h-4')}</button>
  <h3 class="font-extrabold text-lg flex items-center gap-2 mb-3">${ic('globe','w-5 h-5 text-orange-500')}${esc(L('lang_lbl'))}</h3>
  <div class="grid grid-cols-2 gap-2">
   ${Object.values(LANGS).map(lg=>`
    <button data-act="setlang" data-code="${lg.code}" class="py-2.5 px-3 rounded-xl border-2 text-sm font-bold flex items-center gap-2 transition ${curLang===lg.code?'border-orange-500 bg-orange-50 text-orange-700':'border-slate-200 hover:bg-slate-50'}">
     <span class="text-base">${lg.flag}</span><span>${lg.name}</span>
    </button>
   `).join('')}
  </div>
 </div>`;
 lucide.createIcons();
}

/* ---------- Auth Modal & Profiel ---------- */

function openMySocialListModal(mode='followers'){
 loadFollowing();
 const m=$('#modal');m.classList.remove('hidden');m.classList.add('flex');
 const isFollowers=mode==='followers';
 const items=isFollowers?FOLLOWERS:FOLLOWING;
 const title=isFollowers?L('followers_lbl'):L('following_count_lbl');
 const emptyTxt=isFollowers?L('followers_empty'):L('following_empty');

 m.innerHTML=`<div class="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl relative max-h-[85vh] flex flex-col border border-slate-200/60">
  <button data-act="closemodal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">${ic('x','w-4 h-4')}</button>
  <div class="flex items-center justify-between border-b border-slate-200 pb-3 mb-3 pr-8">
   <h3 class="font-extrabold text-lg flex items-center gap-2">${ic('users','w-5 h-5 text-orange-500')}<span>${esc(title)} (${items.length})</span></h3>
   <button data-act="auth" class="text-xs font-bold text-slate-500 hover:text-slate-900 underline">${esc(L('back'))}</button>
  </div>
  <div class="overflow-y-auto space-y-2 flex-1 pr-0.5">
   ${items.length?items.map(person=>{
    const nm=person.name||'—';
    const pUid=person.uid||'';
    const av=person.avatar||(getPublicProfile(pUid,nm).avatar||'');
    return`<div class="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200/70">
     <button data-act="openpersonprofile" data-uid="${esc(pUid)}" data-name="${esc(nm)}" class="flex items-center gap-2.5 text-left flex-1 min-w-0">
      ${avatarBadge(nm,av,'w-9 h-9 text-xs')}
      <span class="font-bold text-sm text-slate-900 truncate">${esc(nm)}</span>
     </button>
     ${!isFollowers?`<button data-act="unfollow_from_list" data-uid="${esc(pUid)}" data-name="${esc(nm)}" class="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 shrink-0">${esc(L('unfollow_btn'))}</button>`:''}
    </div>`;
   }).join(''):`<div class="text-center py-8 text-slate-400 text-xs">${esc(emptyTxt)}</div>`}
  </div>
 </div>`;
 lucide.createIcons();
}

function openAuthModal(tab='login', bannerMsg='', prefillEmail=''){
 const m=$('#modal');m.classList.remove('hidden');m.classList.add('flex');
 const isConfigured=!!sb;

 if(isConfigured&&user){
  const name=currentActorName();
  const av=getUserAvatar();
  const meta=user.user_metadata||{};
  const bio=meta.bio||'';
  const favSport=meta.fav_sport||'wielrennen';
  const organizedCount=EV.filter(e=>e.owner===user.id).length;
  const joinedCount=EV.filter(e=>(e.rsvp||[]).some(r=>r.uid===user.id&&r.s==='ja')).length;
  const totalKm=Math.round(EV.filter(e=>e.gpx&&(e.owner===user.id||(e.rsvp||[]).some(r=>r.uid===user.id&&r.s==='ja'))).reduce((a,e)=>a+(e.gpx.dist||0),0));

  m.innerHTML=`<div class="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-slate-200/60">
   <button data-act="closemodal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">${ic('x','w-4 h-4')}</button>
   <div class="border-b border-slate-200 pb-3 mb-4 pr-8">
    <span class="px-3 py-1 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 inline-flex items-center gap-1.5">${ic('user','w-3.5 h-3.5')}${esc(L('my_profile'))}</span>
   </div>

   <div class="flex flex-col items-center text-center">
    <div class="relative group">
     ${av
       ?`<img id="prof-preview" src="${esc(av)}" class="w-20 h-20 rounded-full object-cover border-4 border-orange-100 shadow">`
       :`<div id="prof-preview" class="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-white font-black text-2xl flex items-center justify-center border-4 border-orange-100 shadow">${esc(getInitials(name))}</div>`
     }
     <label class="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shadow cursor-pointer hover:bg-orange-500 transition">
      ${ic('camera','w-4 h-4')}
      <input id="prof-avatar-file" type="file" accept="image/*" class="hidden">
     </label>
    </div>
    <div class="text-[11px] text-slate-400 mt-2">${esc(user.email)}</div>
    ${av?`<button data-act="removeavatar" class="text-[11px] font-bold text-rose-500 hover:underline mt-0.5">× (${esc(getInitials(name))})</button>`:''}
   </div>

   <div class="grid grid-cols-3 gap-2 text-center my-4 bg-slate-50 rounded-2xl p-2.5 border border-slate-200/70">
    <div class="p-1"><div class="font-black text-base">${organizedCount}</div><div class="text-[10px] text-slate-500 font-semibold">${esc(L('tag_org').replace('👑 ',''))}</div></div>
    <button data-act="myfollowers" class="p-1 rounded-xl hover:bg-white active:scale-95 transition cursor-pointer"><div class="font-black text-base text-emerald-600">${FOLLOWERS.length}</div><div class="text-[10px] text-slate-600 font-bold underline decoration-dotted underline-offset-2">${esc(L('followers_lbl'))}</div></button>
    <button data-act="myfollowing" class="p-1 rounded-xl hover:bg-white active:scale-95 transition cursor-pointer"><div class="font-black text-base text-orange-500">${FOLLOWING.length}</div><div class="text-[10px] text-slate-600 font-bold underline decoration-dotted underline-offset-2">${esc(L('following_count_lbl'))}</div></button>
   </div>

   <label class="block text-xs font-bold mb-1">${esc(L('f_owner'))}</label>
   <input id="prof-name" value="${esc(name)}" class="w-full border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2 text-sm mb-2.5">

   <label class="block text-xs font-bold mb-1">${esc(L('lbl_sport'))}</label>
   <select id="prof-sport" class="w-full border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2 text-sm mb-2.5 bg-white">
    ${Object.entries(T).map(([k,v])=>`<option value="${k}" ${favSport===k?'selected':''}>${v.emoji} ${esc(sportLabel(k))}</option>`).join('')}
   </select>

   <label class="block text-xs font-bold mb-1">Bio</label>
   <input id="prof-bio" value="${esc(bio)}" placeholder="FTP / Niveau / City…" class="w-full border-2 border-slate-200 focus:border-orange-400 outline-none rounded-xl px-3 py-2 text-sm mb-3">

   <div class="mb-3">
    <label class="block text-xs font-bold mb-1">${esc(L('lang_lbl'))}</label>
    <select id="prof-lang" class="w-full border-2 border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold bg-white">
     ${Object.values(LANGS).map(lg=>`<option value="${lg.code}" ${curLang===lg.code?'selected':''}>${lg.flag} ${lg.name}</option>`).join('')}
    </select>
   </div>

   <button data-act="saveprofile" class="w-full bg-orange-500 text-white font-extrabold py-3 rounded-xl text-sm shadow active:scale-95">${esc(L('btn_save'))}</button>
   ${deferredInstallPrompt?`<button data-act="installpwa" class="w-full mt-2 bg-slate-900 text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5">${ic('smartphone','w-4 h-4')}Install App</button>`:''}
   <button data-act="logout" class="w-full mt-2 bg-rose-50 text-rose-600 font-bold py-2.5 rounded-xl text-sm">Logout</button>
  </div>`;
  lucide.createIcons();
  return;
 }

 m.innerHTML=`<div class="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl relative border border-slate-200/60">
  <button data-act="closemodal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">${ic('x','w-4 h-4')}</button>
  ${isConfigured?`
   <div class="flex gap-2 border-b border-slate-200 pb-3 mb-4 pr-8">
    <button data-act="modaltab" data-tab="login" class="px-3.5 py-1.5 rounded-xl text-sm font-bold ${tab==='login'?'bg-orange-500 text-white':'text-slate-600'}">${esc(L('login'))}</button>
    <button data-act="modaltab" data-tab="signup" class="px-3.5 py-1.5 rounded-xl text-sm font-bold ${tab==='signup'?'bg-orange-500 text-white':'text-slate-600'}">Sign up</button>
   </div>
  `:`
   <div class="border-b border-slate-200 pb-3 mb-4 pr-8">
    <span class="px-3 py-1.5 rounded-xl text-sm font-bold bg-slate-900 text-white inline-block">⚙️ Supabase</span>
   </div>
  `}
  ${bannerMsg?`<div class="bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl p-3 text-xs font-medium mb-3 flex items-start gap-2"><span class="text-base leading-none">📧</span><div>${esc(bannerMsg)}</div></div>`:''}
  ${!isConfigured?`
   <label class="block text-xs font-bold mb-1">Supabase URL</label>
   <input id="sb-url" value="${esc(localStorage.getItem('sp_sb_url')||'')}" placeholder="https://xyz.supabase.co" class="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm mb-2">
   <label class="block text-xs font-bold mb-1">Supabase Anon Key</label>
   <input id="sb-key" value="${esc(localStorage.getItem('sp_sb_key')||'')}" placeholder="eyJhbGciOi..." class="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm mb-3">
   <button data-act="savesb" class="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm">${esc(L('btn_save'))}</button>
  `:`
   ${tab==='signup'?`<label class="block text-xs font-bold mb-1">Name</label><input id="auth-name" placeholder="Carlo Verhamme" class="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm mb-2">`:''}
   <label class="block text-xs font-bold mb-1">Email</label>
   <input id="auth-email" type="email" value="${esc(prefillEmail)}" placeholder="name@example.com" class="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm mb-2">
   <label class="block text-xs font-bold mb-1">Password</label>
   <input id="auth-pass" type="password" placeholder="••••••" class="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm mb-3">
   <button data-act="${tab==='login'?'dologin':'dosignup'}" class="w-full bg-orange-500 text-white font-extrabold py-3 rounded-xl text-sm shadow">${tab==='login'?esc(L('login')):'Sign up'}</button>
  `}
 </div>`;
 lucide.createIcons();
}
function closeModal(){const m=$('#modal');m.classList.add('hidden');m.classList.remove('flex')}

function confirmDeleteModal(e){
 const m=$('#modal');m.classList.remove('hidden');m.classList.add('flex');
 m.innerHTML=`<div class="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl relative border border-slate-200/60">
  <div class="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">${ic('trash-2','w-6 h-6')}</div>
  <h3 class="font-extrabold text-lg">${esc(L('del_event_btn'))}?</h3>
  <p class="text-sm text-slate-500 mt-1"><b>${esc(e.title)}</b></p>
  <div class="flex gap-2 mt-5">
   <button data-act="closemodal" class="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-700">Cancel</button>
   <button data-act="confirmdelete" class="flex-1 py-2.5 rounded-xl font-bold text-sm bg-rose-600 text-white shadow">${esc(L('del'))}</button>
  </div>
 </div>`;
 lucide.createIcons();
}

/* ---------- Chat ---------- */
const chatHtml=()=>msgs.length?msgs.map(m=>{
 const isMe=(m.uid&&m.uid===currentActorId())||(m.name||'').toLowerCase()===currentActorName().toLowerCase();
 const pub=getPublicProfile(m.uid,m.name);
 const av=isMe?(getUserAvatar()||pub.avatar):(pub.avatar||'');
 const linkCls=isMe?'text-white':'text-orange-700';
 const trigger=`<button type="button" data-act="chatprofile" data-uid="${esc(m.uid||pub.uid||'')}" data-name="${esc(m.name||'')}" class="inline-flex items-center gap-1.5 text-left hover:opacity-85 active:scale-95 transition cursor-pointer">${avatarBadge(m.name,av,'w-5 h-5 text-[9px]')}<span class="text-[11px] font-bold underline decoration-dotted underline-offset-2">${esc(m.name)}</span></button>`;
 return`<div class="flex items-end gap-1.5 ${isMe?'justify-end flex-row-reverse':''}">
  <button type="button" data-act="chatprofile" data-uid="${esc(m.uid||pub.uid||'')}" data-name="${esc(m.name||'')}" class="shrink-0 mb-0.5 hover:opacity-90 active:scale-95 transition cursor-pointer" title="${esc(m.name)}">${avatarBadge(m.name,av,'w-7 h-7 text-[10px]')}</button>
  <div class="max-w-[80%] rounded-2xl px-3 py-1.5 text-sm ${isMe?'bg-orange-500 text-white':'bg-slate-100'} ${linkCls}">
   <div class="opacity-85 mb-0.5">${trigger}</div>
   <div class="whitespace-pre-line">${linkifySafe(m.text)}</div>
  </div>
 </div>`;
}).join(''):`<p class="text-sm text-slate-400">${esc(L('no_msgs'))}</p>`;
function paintChat(){const c=$('#chat');if(c){c.innerHTML=chatHtml();c.scrollTop=c.scrollHeight}}
async function startChat(){
 const e=S.ev;if(!e)return;
 const cKey='sp_chat_'+e.id;
 if(sb&&navigator.onLine){
  try{
   const {data}=await sb.from('messages').select('*').eq('event_id',e.id).order('created_at',{ascending:true});
   if(data){msgs=data;try{localStorage.setItem(cKey,JSON.stringify(msgs))}catch(x){}paintChat();return;}
  }catch(x){}
 }
 try{const cached=JSON.parse(localStorage.getItem(cKey));if(Array.isArray(cached)){msgs=cached;paintChat();return}}catch(x){}
 msgs=e.chat||[];paintChat();
}
let lastMsgSentAt=0;
async function sendMsg(text){
 const e=S.ev;if(!e)return;
 const now=Date.now();
 if(now-lastMsgSentAt<800)return toast('Rustig aan 😉',1500);
 const cleanText=String(text??'').trim().slice(0,1000);
 if(!cleanText)return;
 lastMsgSentAt=now;
 const senderName=(currentActorName()||S.me.trim()||'Gast').slice(0,60);
 const senderUid=String(currentActorId()||guestId||'anon').slice(0,80);
 const m={id:uid(),event_id:e.id,uid:senderUid,name:senderName,text:cleanText,created_at:new Date().toISOString()};
 if(sb){
  const tempId='temp_'+uid();
  msgs.push({...m,id:tempId,_pending:true});paintChat();
  let res=await sb.from('messages').insert({event_id:e.id,uid:m.uid,name:m.name,text:m.text}).select().single();
  if(res.error&&/column.*uid|uuid|invalid input syntax/i.test(res.error.message||'')){
   res=await sb.from('messages').insert({event_id:e.id,name:m.name,text:m.text}).select().single();
  }
  const {data,error}=res;
  if(error){
   msgs=msgs.filter(x=>x.id!==tempId);paintChat();
   (e.chat=e.chat||[]).push(m);msgs.push(m);saveLocal();paintChat();
   toast('Chat sync fout: '+error.message+' (lokaal bewaard)',4000);
  }else if(data){
   const alreadyViaRt=msgs.some(x=>x.id===data.id);
   msgs=alreadyViaRt?msgs.filter(x=>x.id!==tempId):msgs.map(x=>x.id===tempId?data:x);
   try{localStorage.setItem('sp_chat_'+e.id,JSON.stringify(msgs))}catch(x){}
   paintChat();
  }
 }else{(e.chat=e.chat||[]).push(m);msgs=e.chat;saveLocal();paintChat()}
}