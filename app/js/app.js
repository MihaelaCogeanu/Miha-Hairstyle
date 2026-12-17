/* Miha Studio — home (board + calendar + cards) and Clients (list, full profile with photo, add/edit) */
(()=>{
const D=window.DEMO;
/* ================= helpers ================= */
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const tplain=m=>{const h=Math.floor(m/60),mi=m%60;return `${((h+11)%12)+1}:${pad(mi)} ${h>=12?'PM':'AM'}`};
const thm=m=>{const h=Math.floor(m/60),mi=m%60;return `${((h+11)%12)+1}:${pad(mi)}`};
const dfmt=m=>{const h=Math.floor(m/60),mi=m%60;return h?`${h} h${mi?' '+mi:''}`:`${mi} min`};
const money=n=>'$'+Math.round(n).toLocaleString('en-CA');
const initials=n=>String(n||'?').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const digits=p=>String(p||'').replace(/\D/g,'');
const phoneFmt=p=>{const d=digits(p).slice(-10);return d.length===10?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:p||''};
const today=new Date();today.setHours(0,0,0,0);const TODAY=iso(today);
const dOf=k=>new Date(k+'T00:00');
const ago=k=>{const n=Math.round((today-dOf(k))/864e5);if(n<=0)return 'today';if(n===1)return 'yesterday';if(n<14)return n+' days ago';if(n<60)return Math.round(n/7)+' wk ago';if(n<365)return Math.round(n/30)+' mo ago';return (n/365).toFixed(1).replace('.0','')+' yr ago'};
const shortD=k=>dOf(k).toLocaleDateString('en-CA',{month:'short',day:'numeric'});
const longD=k=>dOf(k).toLocaleDateString('en-CA',{weekday:'short',month:'long',day:'numeric',year:'numeric'});

/* ================= icons ================= */
const sv=(p,w=24,sw=1.6)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
  clients:sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>'),
  appts:sv('<rect x="3" y="4.5" width="18" height="16" rx="3.5"/><path d="M3 9.5h18M8 2.8v3.4M16 2.8v3.4"/><path d="M12 13v2.6l1.8 1.1"/>'),
  stock:sv('<path d="M9 2.8h6M10 2.8v3.4M14 2.8v3.4"/><path d="M8 6.2h8a2 2 0 0 1 2 2V19a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 19V8.2a2 2 0 0 1 2-2z"/><path d="M6 12h12"/>'),
  catalog:sv('<path d="M5 20.5 3.6 7.8a1.5 1.5 0 0 1 1.3-1.7l3.3-.4"/><rect x="8" y="3" width="6.5" height="17.5" rx="1.6"/><path d="M14.5 6.2l3.4.4a1.5 1.5 0 0 1 1.3 1.7L18 20.5"/><circle cx="11.25" cy="16.6" r="1"/>'),
  arrow:sv('<path d="M5 12h14M13 6l6 6-6 6"/>',14,2), prev:sv('<path d="M15 5l-7 7 7 7"/>',16,2), next:sv('<path d="M9 5l7 7-7 7"/>',16,2),
  close:sv('<path d="M6 6l12 12M18 6 6 18"/>',16,2), back:sv('<path d="M15 5l-7 7 7 7"/>',18,2),
  plus:sv('<path d="M12 5v14M5 12h14"/>',22,2.2), search:sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',18,1.8),
  print:sv('<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',18),
  receipt:sv('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',18),
  mail:sv('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',20),
  wa:sv('<path d="M4 20l1.2-4.1A8 8 0 1 1 8.3 19z"/><path d="M9 8.6c0 3.3 2.9 6.4 6.4 6.4l1.1-1.6-2-1-1 .9c-1-.4-2.3-1.6-2.8-2.8l.9-1-1-2z"/>',20),
  messenger:sv('<path d="M12 3c-5 0-9 3.7-9 8.4 0 2.6 1.3 5 3.3 6.5V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.7 9-8.4S17 3 12 3z"/><path d="m7.5 13.5 3-3.2 2.2 2 3.8-2-3 3.3-2.2-2z"/>',20),
  ig:sv('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',20),
  share:sv('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12v6.5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2V12"/>',20),
  cart:sv('<path d="M3 4h2.2l2 11h10.3l2-7.5H6.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>'),
  money:sv('<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
  waste:sv('<path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/><path d="M10 11l4 5M14 11l-4 5"/>',20),
  tube:sv('<path d="M8 3h8l-1 3H9z"/><path d="M9 6h6v12.5a3 3 0 0 1-6 0z"/><path d="M9 11h6"/>',20),
  drop:sv('<path d="M12 3.5c3.5 4.2 5.5 7.3 5.5 10a5.5 5.5 0 0 1-11 0c0-2.7 2-5.8 5.5-10z"/>',20),
  powder:sv('<path d="M6 9h12l-1.2 10.2A2 2 0 0 1 14.8 21H9.2a2 2 0 0 1-2-1.8z"/><path d="M5 9c0-2.5 3-4 7-4s7 1.5 7 4"/>',20),
  bottle:sv('<path d="M10 3h4v3.5l2 2.5v10.5A1.5 1.5 0 0 1 14.5 21h-5A1.5 1.5 0 0 1 8 19.5V9l2-2.5z"/><path d="M8 13h8"/>',20),
  pump:sv('<path d="M10 7h5v2.5l1.5 2V19.5A1.5 1.5 0 0 1 15 21H10a1.5 1.5 0 0 1-1.5-1.5v-8l1.5-2z"/><path d="M12.5 7V4h-4M12.5 4h2"/>',20),
  spray:sv('<rect x="7.5" y="9" width="7" height="12" rx="1.5"/><path d="M9 9V6h4v3M13 6h2.5M18 5l2-1M18 7h2.5M18 9l2 1"/>',20),
  jar:sv('<rect x="5" y="9" width="14" height="11" rx="2.5"/><path d="M6 9V6.5A1.5 1.5 0 0 1 7.5 5h9A1.5 1.5 0 0 1 18 6.5V9"/>',20),
  box:sv('<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',20),
  minus:sv('<path d="M6 12h12"/>',18),
  stock:sv('<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'),
  home:sv('<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>',20),
  scissors:sv('<circle cx="6.5" cy="6.5" r="2.8"/><circle cx="6.5" cy="17.5" r="2.8"/><path d="M8.6 8.4 20 18M8.6 15.6 20 6"/>'),
  hourglass:sv('<path d="M6.5 3h11M6.5 21h11"/><path d="M7.5 3c0 4.5 4.5 5.6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 5.6-4.5 9s4.5 4.5 4.5 9"/><path d="M9.6 18.6h4.8"/>'),
  clock:sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>'),
  sparkle:sv('<path d="M12 3.5l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
  lock:sv('<rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/><circle cx="12" cy="15.4" r="1.3"/>'),
  sun:sv('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>'),
  chart:sv('<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>'),
  hist:sv('<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3 4v4.5h4.5"/><path d="M12 7.5V12l3 2"/>'),
  gear:sv('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',20),
  leads:sv('<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.3-5.5 6.5-5.5 1.3 0 2.5.3 3.5.9"/><path d="M18 13.5v7M14.5 17h7"/>'),
  chat:sv('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/>',18),
  phone:sv('<path d="M5 3.5h3.2l1.6 4.3-2.1 1.4a11.5 11.5 0 0 0 5.1 5.1l1.4-2.1 4.3 1.6V17a2.5 2.5 0 0 1-2.7 2.5C9.3 19 5 14.7 4.5 6.2A2.5 2.5 0 0 1 5 3.5z"/>',18),
  edit:sv('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',18),
  cal:sv('<rect x="3" y="4.5" width="18" height="16" rx="3.5"/><path d="M3 9.5h18M8 2.8v3.4M16 2.8v3.4"/>',18),
  camera:sv('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.7l1.3-2h5l1.3 2h1.7A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.4"/>',18),
  trash:sv('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.9 12.2A1.8 1.8 0 0 0 9.2 21h5.6a1.8 1.8 0 0 0 1.8-1.8L17.5 7"/>',18),
  chev:sv('<path d="M6 9l6 6 6-6"/>',16,2), check:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16,2.2), mail:sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',18),
  spark:sv('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',18)
};

/* ================= storage (on this device) ================= */
const DB={db:null,
  open(){return new Promise((ok,no)=>{const r=indexedDB.open('miha-studio',6);r.onupgradeneeded=()=>{const d=r.result;for(const st of ['clients','meta','appts','leads','stock','bills','expenses','waste','sales'])if(!d.objectStoreNames.contains(st))d.createObjectStore(st,{keyPath:st==='meta'?'k':'id'})};r.onsuccess=()=>{this.db=r.result;ok()};r.onerror=()=>no(r.error)})},
  tx(st,mode,fn){return new Promise((ok,no)=>{const t=this.db.transaction(st,mode),s=t.objectStore(st);const q=fn(s);t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})},
  all(st){return this.tx(st,'readonly',s=>s.getAll())}, put(st,v){return this.tx(st,'readwrite',s=>s.put(v))}, del(st,k){return this.tx(st,'readwrite',s=>s.delete(k))},
  get(st,k){return this.tx(st,'readonly',s=>s.get(k))}
};
let CLIENTS=[];const C=id=>CLIENTS.find(c=>c.id===id);
async function loadClients(){CLIENTS=await DB.all('clients')}
async function seedDemo(){
  const m=await DB.get('meta','seeded');if(m)return;
  const src=['Instagram','Friend of a client','Google','Walk-in','Instagram','Facebook','TikTok','Website'],len=['Short','Medium','Long','Extra long'],tex=['Fine','Medium','Thick'];
  let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(const [i,name] of D.names.entries()){const created=new Date(today);created.setDate(created.getDate()-Math.floor(r()*500)-5);
    await DB.put('clients',{id:'c'+i,name,nickname:'',phone:'514'+String(2000000+Math.floor(r()*7999999)),email:'',source:src[i%src.length],referredBy:'',hairLength:len[Math.floor(r()*4)],texture:tex[Math.floor(r()*3)],natural:String(4+Math.floor(r()*5)),target:String(6+Math.floor(r()*4)),language:['French','English','French','Arabic','Romanian'][i%5],allergies:i%5===0?'Sensitive scalp':'',notes:'',photo:'',createdAt:iso(created),demo:true})}
  await DB.put('meta',{k:'seeded',v:true});
}
/* appointments (on this device) */
let APPTS=[];const A=id=>APPTS.find(a=>a.id===id);
const live=()=>APPTS.filter(a=>a.status!=='cancelled');
const counts=a=>a.status!=='cancelled'&&a.status!=='noshow';
async function loadAppts(){APPTS=await DB.all('appts');indexAppts()}
async function seedAppts(){if(await DB.get('meta','seededAppts'))return;const byName={};CLIENTS.forEach(c=>byName[c.name]=c.id);const nowMin=new Date().getHours()*60+new Date().getMinutes();
  let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(const a of D.appointments){const past=a.date<TODAY||(a.date===TODAY&&a.start+a.duration<=nowMin),soon=(dOf(a.date)-today)/864e5<=2;
    await DB.put('appts',{id:'a'+a.id,clientId:byName[a.client]||'',date:a.date,start:a.start,duration:a.duration,services:a.services,price:a.price,status:past?'done':soon?'confirmed':'booked',
      payment:past?(r()<.6?'E-transfer':'Cash'):'',tip:past&&r()<.4?String(5*Math.ceil(r()*4)):'',formula:'',notes:'',photos:[],createdAt:a.date,demo:true})}
  await DB.put('meta',{k:'seededAppts',v:true})}
let byDate={};function indexAppts(){byDate={};live().forEach(a=>(byDate[a.date]=byDate[a.date]||[]).push(a));Object.values(byDate).forEach(l=>l.sort((a,b)=>a.start-b.start))}
const clientAppts=id=>APPTS.filter(a=>a.clientId===id&&counts(a)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
const nameOf=a=>(C(a.clientId)||{}).name||a.clientName||'Client';
function cStats(id){const all=clientAppts(id),nowMin=new Date().getHours()*60+new Date().getMinutes();
  const past=all.filter(a=>a.status==='done'||a.date<TODAY||(a.date===TODAY&&a.start<nowMin)),fut=all.filter(a=>!past.includes(a)),paid=past.filter(a=>a.status==='done');
  let gap=0;if(past.length>1){gap=Math.round((dOf(past[past.length-1].date)-dOf(past[0].date))/864e5/(past.length-1)/7)}
  return {past,fut,unpaid:past.length-paid.length,visits:paid.length,spent:paid.reduce((s,a)=>s+(+a.price||0),0),last:past[past.length-1],next:fut[0],gap}}

/* ================= avatar ================= */
const avatar=(c,size='')=>c&&c.photo?`<span class="av ${size}"><img src="${c.photo}" alt=""></span>`:`<span class="av ${size}">${esc(initials(c?c.name:'?'))}</span>`;

/* ================= shared UI ================= */
let toastT;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;requestAnimationFrame(()=>t.classList.add('on'));clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2400)}

/* sheet: bottom on phone, right panel on computer */
let SH=null;
function openSheet(html,{label='Panel',wide=false,onClose}={}){
  if(SH&&SH.sh.isConnected&&SH.sh.getAttribute('aria-label')===label&&SH.sh.classList.contains('on')){const sc=$('.sheet-scroll',SH.sh),top=sc?sc.scrollTop:0;
    SH.sh.innerHTML=`<div class="grab"></div>${html}`;SH.onClose=onClose;const sc2=$('.sheet-scroll',SH.sh);if(sc2)sc2.scrollTop=top;return SH.sh}
  closeSheet(true);const root=$('#sheet-root');
  root.innerHTML=`<div class="scrim"></div><section class="sheet${wide?' wide':''}" role="dialog" aria-modal="true" aria-label="${esc(label)}"><div class="grab"></div>${html}</section>`;
  const sh=$('.sheet',root);SH={sh,onClose};
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const sc=$('.scrim',root);if(sc)sc.classList.add('on');sh.classList.add('on')}));
  dragSheet(sh);return sh}
function closeSheet(instant){if(!SH)return;const root=$('#sheet-root'),{sh,onClose}=SH;SH=null;closeSel();
  if(instant){root.innerHTML='';return}
  sh.style.transition='';sh.style.transform='';sh.classList.remove('on');$('.scrim',root)?.classList.remove('on');setTimeout(()=>{if(!SH)root.innerHTML=''},520);onClose&&onClose()}
function dragSheet(sh){let y0=null,dy=0;
  sh.addEventListener('pointerdown',e=>{if(innerWidth>=760||e.target.closest('input,textarea,.sel-pop,button:not(.grab)'))return;const sc=e.target.closest('.sheet-scroll');if(sc&&sc.scrollTop>0)return;y0=e.clientY;dy=0;sh.style.transition='none'});
  addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);sh.style.transform=`translateY(${dy}px)`});
  const up=()=>{if(y0===null)return;y0=null;sh.style.transition='';if(dy>110)closeSheet();else sh.style.transform=''};addEventListener('pointerup',up);addEventListener('pointercancel',up)}

/* confirm dialog (no browser pop-ups) */
function ask(title,text,okLabel='OK',danger=false,noLabel='Cancel'){return new Promise(res=>{const w=document.createElement('div');w.className='ask-wrap';
  w.innerHTML=`<div class="ask glass" role="alertdialog" aria-modal="true"><h3>${esc(title)}</h3><p>${text}</p><div class="ask-btns"><button class="btn ghost" data-a="0">${esc(noLabel)}</button><button class="btn ${danger?'danger':'gold'}" data-a="1">${esc(okLabel)}</button></div></div>`;
  document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add('on'));
  const done=v=>{w.classList.remove('on');setTimeout(()=>w.remove(),350);res(v)};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)done(b.dataset.a==='1');else if(e.target===w)done(false)});
  setTimeout(()=>$('[data-a="1"]',w).focus(),60)})}

/* liquid drop list (custom select) */
function selHTML(name,label,opts,val,ph='Choose…'){const o=opts.map(x=>Array.isArray(x)?x:[x,x]);const cur=o.find(x=>x[0]===val);
  return `<div class="sel${cur?' has':''}" data-sel="${name}"><input type="hidden" name="${name}" value="${esc(val||'')}"><button type="button" class="sel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="sel-lab">${esc(label)}</span><span class="sel-val">${cur?esc(cur[1]):`<i>${esc(ph)}</i>`}</span><span class="sel-chev">${IC.chev}</span></button>
  <div class="sel-pop" role="listbox">${o.map(x=>`<button type="button" role="option" class="sel-opt${x[0]===val?' on':''}" data-v="${esc(x[0])}"><span>${esc(x[1])}</span><span class="tick">${IC.check}</span></button>`).join('')}</div></div>`}
let OPEN_SEL=null;
function openSel(el){if(OPEN_SEL===el)return closeSel();closeSel();
  const sc=el.closest('.sheet-scroll');if(sc){const r=el.getBoundingClientRect(),sr=sc.getBoundingClientRect(),room=sr.bottom-r.bottom-70;
    if(room<290&&sc.scrollHeight>sc.clientHeight){sc.scrollBy({top:Math.min(r.top-sr.top-16,290-room),behavior:'smooth'});setTimeout(()=>openSelNow(el),280);return}}
  openSelNow(el)}
function openSelNow(el){OPEN_SEL=el;el.classList.add('open');$('.sel-btn',el).setAttribute('aria-expanded','true');
  const pop=$('.sel-pop',el),r=el.getBoundingClientRect(),sc=el.closest('.sheet-scroll'),bot=sc?sc.getBoundingClientRect().bottom-70:innerHeight,below=bot-r.bottom;el.classList.toggle('up',below<200&&r.top-(sc?sc.getBoundingClientRect().top:0)>below);
  $$('.sel-opt',pop).forEach((o,i)=>o.style.setProperty('--i',Math.min(i,10)));(($('.sel-opt.on',pop))||$('.sel-opt',pop))?.focus({preventScroll:true});
  const on=$('.sel-opt.on',pop);if(on)pop.scrollTop=on.offsetTop-pop.clientHeight/2+on.offsetHeight/2}
function closeSel(){if(!OPEN_SEL)return;const el=OPEN_SEL;OPEN_SEL=null;el.classList.remove('open');$('.sel-btn',el)?.setAttribute('aria-expanded','false')}
function pickSel(opt){const el=opt.closest('.sel'),inp=$('input',el);inp.value=opt.dataset.v;$('.sel-val',el).textContent=$('span',opt).textContent;el.classList.add('has');
  $$('.sel-opt',el).forEach(o=>o.classList.toggle('on',o===opt));closeSel();$('.sel-btn',el).focus({preventScroll:true});inp.dispatchEvent(new Event('change',{bubbles:true}))}

/* floating-label field */
const fld=(name,label,val,type='text',extra='')=>`<label class="fld"><input name="${name}" type="${type}" value="${esc(val||'')}" placeholder=" " ${extra}><span>${esc(label)}</span></label>`;
const area=(name,label,val,rows=3)=>`<label class="fld area"><textarea name="${name}" rows="${rows}" placeholder=" ">${esc(val||'')}</textarea><span>${esc(label)}</span></label>`;
const chips=(name,opts,val)=>`<div class="chips" data-chips="${name}"><input type="hidden" name="${name}" value="${esc(val||'')}">${opts.map(o=>`<button type="button" class="chip${o===val?' on':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;

const levels=(name,val)=>`<div class="lv" data-chips="${name}"><input type="hidden" name="${name}" value="${esc(val||'')}">${Array.from({length:10},(_,i)=>String(i+1)).map(n=>`<button type="button" class="lvb${n===String(val)?' on':''}" data-v="${n}" aria-label="Level ${n}">${n}</button>`).join('')}</div>`;
const LANGS=['English','French','Romanian'];
const LVN=['Black','Darkest brown','Dark brown','Medium brown','Light brown','Dark blonde','Medium blonde','Light blonde','Very light blonde','Lightest blonde'];
const LVOPTS=LVN.map((n,i)=>[String(i+1),`${i+1} · ${n}`]);
/* photo: crop to a square and shrink, stays on this device */
function readPhoto(file){return new Promise((ok,no)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(img.naturalWidth,img.naturalHeight),c=document.createElement('canvas');c.width=c.height=480;
  c.getContext('2d').drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,480,480);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.86))};img.onerror=()=>{URL.revokeObjectURL(u);no(new Error('photo'))};img.src=u})}

/* ================= router ================= */
const R={view:'home',id:null};
function parse(){const h=location.hash.replace(/^#\/?/,'').split('/');R.view=h[0]||'home';R.id=h[1]?decodeURIComponent(h[1]):null}
const ORDER={home:0,clients:1,appts:1,leads:1,services:2,settings:1,history:2,reports:2,display:2,backup:2,security:2,online:2,stock:1,shop:1,money:1,sell:1,catalog:1,client:2};
/* in-app history: Back = previous page; Home everywhere */
const NAVS=[];
function trackNav(){const h=location.hash.replace(/^#/,'');if(NAVS.length>1&&NAVS[NAVS.length-2]===h)NAVS.pop();else if(NAVS[NAVS.length-1]!==h)NAVS.push(h);if(h==='')NAVS.splice(0,NAVS.length-1)}
const navBtns=parent=>`<div class="navb"><button class="round press" data-back="${parent}" aria-label="Back" title="Back">${IC.back}</button><button class="round press nav-home" data-go="" aria-label="Home" title="Home">${IC.home}</button></div>`;
function goBack(parent){if(NAVS.length>1)history.back();else go(parent)}
function go(hash){if(location.hash==='#'+hash)return render();location.hash=hash}
let lastView='home';
function render(){trackNav();parse();closeSheet(true);closeSel();const dir=(ORDER[R.view]??1)>=(ORDER[lastView]??0)?'fwd':'back';lastView=R.view;
  const paint=()=>{({home,clients:clientsPage,client:profilePage,appts:apptsPage,leads:leadsPage,services:servicesPage,settings:settingsPage,history:histPage,reports:reportsPage,display:displayPage,backup:backupPage,security:securityPage,online:onlinePage,stock:stockPage,shop:shopPage,money:moneyPage,sell:sellPage,catalog:catalogPage}[R.view]||home)();scrollTo(0,0)};
  document.documentElement.dataset.dir=dir;
  let done=false;const once=()=>{if(done)return;done=true;paint()};
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.hidden){try{document.startViewTransition(once).finished.catch(()=>{})}catch(e){once()}setTimeout(once,600)}else once()}
addEventListener('hashchange',render);

/* ================= HOME ================= */
const S={y:today.getFullYear(),m:today.getMonth(),sel:TODAY};
function stats(){
  const list=byDate[TODAY]||[];const wk=new Date(today);wk.setDate(wk.getDate()-((wk.getDay()+6)%7));const wkEnd=new Date(wk);wkEnd.setDate(wk.getDate()+7);
  let weekInc=0,weekN=0,monthN=0;live().forEach(a=>{const d=dOf(a.date);if(d>=wk&&d<wkEnd&&counts(a)){weekInc+=+a.price||0;weekN++}if(d.getMonth()===today.getMonth()&&d.getFullYear()===today.getFullYear())monthN++});
  const nowMin=new Date().getHours()*60+new Date().getMinutes();
  let next=null;for(const a of [...live()].sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start)){if(a.date>TODAY||(a.date===TODAY&&a.start>=nowMin)){next=a;break}}
  return {todayN:list.length,todayMin:list.reduce((s,a)=>s+a.duration,0),weekInc,weekN,monthN,next}}
const dayWord=k=>{const n=Math.round((dOf(k)-today)/864e5);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':dOf(k).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'})};
const greeting=()=>{const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'};
function home(){
  const st=stats();
  $('#app').innerHTML=`<main class="page">
  <header class="top rise"><img class="logo" src="miha-mark.png" alt="Miha Hair Style">
    <div class="hello"><div class="eyebrow">${today.toLocaleDateString('en-CA',{weekday:'long',month:'long',day:'numeric'})}</div><h1>${greeting()}, <em>Miha</em></h1>${D.demo&&(CLIENTS.some(c=>c.demo)||APPTS.some(a=>a.demo))?'<span class="demo" title="Made-up clients and appointments, only to see the design">Demo data</span>':''}</div><button class="round press gear" data-go="settings" aria-label="Settings" title="Settings">${IC.gear}</button></header>
  <div class="gs rise" style="animation-delay:.03s"><label class="search glass gs-bar">${IC.search}<input id="gs-q" type="search" placeholder="Search anything: client, phone, service, formula, date…" autocomplete="off" aria-label="Search the app" aria-controls="gs-res"><button class="clear" data-gsclear aria-label="Clear search" hidden>${IC.close}</button><kbd class="gs-k">/</kbd></label><div class="gs-res glass" id="gs-res" role="listbox" hidden></div></div>
  <div class="home">
    <div class="qtiles">
      ${qtile({tile:'clients'},'clients','Clients',CLIENTS.length,'profiles',.1)}
      ${qtile({tile:'appts'},'appts','Appointments',st.monthN,'this month',.13)}
      ${qtile({tile:'leads'},'leads','Leads',openLeads().length,dueLeads().length?`<b class="due">${dueLeads().length} to follow up</b>`:'open',.16,dueLeads().length)}
      ${qtile({tile:'stock'},'stock','Stock',STOCK.length,lowStock().length?`<b class="due">${lowStock().length} running low</b>`:'all good',.19)}
      ${qtile({go:'shop'},'cart','Shopping list',shopOpen().length,shopOpen().length?'to buy':stockAlerts().length?`${stockAlerts().length} alert${stockAlerts().length>1?'s':''} to check`:'nothing to buy',.22,stockAlerts().length)}
      ${qtile({go:'money'},'money','Money','', (()=>{const m=moneyFor('month');return `profit ${money(m.profit)}`})(),.25)}
      ${qtile({go:'catalog'},'catalog','Colour catalog',CATFAV.length||'',CATFAV.length?'favourite shades':'Igora Royal & Vibrance',.28)}
      ${qtile({go:'sell'},'cart','Shop',forSale().length||'',(()=>{const t=SALES.filter(x=>x.date===TODAY);return t.length?`sold today ${money(t.reduce((a,x)=>a+(+x.total||0),0))}`:forSale().length?'products for sale':'sell a product'})(),.31)}
    </div>
    ${nextCard(st)}${unpaidBanner()}
    ${boardHTML(st)}
  </div></main>`;
  drawCal(0);countUp();
}
const qtile=(at,ic,title,count,meta,delay,badge)=>`<button class="glass qt press rise" style="animation-delay:${delay}s" ${at.go?`data-go="${at.go}"`:`data-tile="${at.tile}"`}><span class="ic">${IC[ic]}${badge?`<i class="badge">${badge}</i>`:''}</span><span class="lt"><b>${title}</b><span class="meta">${meta}</span></span>${count!==''?`<span class="qn">${count}</span>`:''}</button>`;
function boardHTML(st){const m=moneyFor('month'),al=stockAlerts().length;
  const wk=new Date(today);wk.setDate(wk.getDate()-((wk.getDay()+6)%7));const days=[...Array(7)].map((_,i)=>{const d=new Date(wk);d.setDate(wk.getDate()+i);const k=iso(d);const l=(byDate[k]||[]).filter(counts);return {k,l:'MTWTFSS'[i],v:l.reduce((t,a)=>t+(+a.price||0),0),n:l.length}});
  const mx=Math.max(1,...days.map(d=>d.v)),R=44,C2=2*Math.PI*R,made=m.income,spent=m.spent,share=made>0?Math.min(1,spent/made):(spent>0?1:0);
  return `<section class="glass board ov-board rise" style="animation-delay:.06s" aria-label="Board">
    <div class="board-head"><h2>Your board</h2><span class="sub">${MONTHS[today.getMonth()]}</span></div>
    <div class="ov">
      <button class="ov-ring press" data-go="money" aria-label="Money this month">
        <svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="${R}" class="rg-bg"/><circle cx="55" cy="55" r="${R}" class="rg-in" stroke-dasharray="${C2}" stroke-dashoffset="0"/><circle cx="55" cy="55" r="${R}" class="rg-out" stroke-dasharray="${C2*share} ${C2}" /></svg>
        <span class="rg-c"><small>Profit</small><b class="${m.profit<0?'neg':''}" data-count="${Math.round(m.profit)}" data-money="1">$0</b></span>
      </button>
      <div class="ov-side">
        <div class="ov-leg"><span><i class="lg-in"></i>Made <b data-count="${Math.round(made)}" data-money="1">$0</b></span><span><i class="lg-out"></i>Spent <b data-count="${Math.round(spent)}" data-money="1">$0</b></span></div>
        <div class="ov-week"><div class="ovw-h"><span>This week</span><b data-count="${st.weekInc}" data-money="1">$0</b></div>
          <div class="ovw-bars">${days.map(d=>`<button class="ovw-b${d.k===TODAY?' today':''}" data-day="${d.k}" title="${d.n} appointment${d.n===1?'':'s'} · ${money(d.v)}"><span><i style="height:${Math.max(d.n?6:0,d.v/mx*100)}%"></i></span><em>${d.l}</em></button>`).join('')}</div></div>
      </div>
    </div>
    <div class="ov-stats">
      <div class="os gold"><span class="k">Today</span><b data-count="${st.todayN}">0</b><small>${st.todayN?dfmt(st.todayMin)+' booked':'free day'}</small></div>
      <div class="os"><span class="k">This week</span><b data-count="${st.weekN}">0</b><small>appointments</small></div>
      <div class="os"><span class="k">This month</span><b data-count="${st.monthN}">0</b><small>appointments</small></div>
      <button class="os press" data-go="money"><span class="k">Stock value</span><b data-count="${Math.round(stockValue())}" data-money="1">$0</b><small>on your shelf</small></button>
      <button class="os press${al?' warn':''}" data-go="shop"><span class="k">Stock alerts</span><b data-count="${al}">0</b><small>${al?'at the minimum':'all good'}</small></button>
      <button class="os press" data-go="leads"><span class="k">Follow-ups</span><b data-count="${dueLeads().length}">0</b><small>leads due</small></button>
    </div>
    <div class="cal" id="cal"></div>
  </section>`}
const unpaidList=()=>{const n=new Date(),nm=n.getHours()*60+n.getMinutes();return APPTS.filter(a=>counts(a)&&a.status!=='done'&&(a.date<TODAY||(a.date===TODAY&&a.start+(+a.duration||60)<=nm))&&a.date>=iso(new Date(Date.now()-90*864e5))).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start)};
function unpaidBanner(){const u=unpaidList();if(!u.length)return '';return `<button class="glass unpaid-b press rise" data-unpaid style="animation-delay:.22s"><span class="nc-ic">${IC.money}</span><span class="cmain"><b>${u.length} past appointment${u.length>1?'s':''} not checked out</b><small>Tap to check out, or mark as no-show / cancelled</small></span><span class="cchev">${IC.next}</span></button>`}
function unpaidSheet(){const u=unpaidList();openSheet(`<div class="sheet-head"><div><div class="eyebrow">Last 90 days</div><h2>Not checked out</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll"><p class="muted">These appointments are over but have no payment yet, so they don’t count in your money. Open one to check it out.</p>
  ${u.length?u.map(a=>`<button class="crow press" data-appt="${a.id}">${avatar(C(a.clientId)||{name:nameOf(a)},'sm')}<span class="cmain"><span class="cname">${esc(nameOf(a))}</span><span class="csub">${shortD(a.date)} · ${tplain(a.start)} · ${esc((a.services||[]).join(', '))}</span></span><b>${money2(+a.price||0)}</b></button>`).join(''):'<p class="muted">All done 🎉</p>'}</div>`,{label:'Not checked out',wide:true})}
function nextCard(st){const a=st.next;if(!a)return `<div class="glass next-card none rise" style="animation-delay:.2s"><span class="nc-ic">${IC.spark}</span><div><b>No appointments coming up</b><small>Enjoy the free time</small></div></div>`;
  const c=C(a.clientId),mins=Math.round((new Date(a.date+'T00:00')-new Date(TODAY+'T00:00'))/60000)+a.start-nowMin();
  const inTxt=mins<=0?'now':mins<60?`in ${mins} min`:mins<24*60?`in ${dfmt(mins)}`:dayWord(a.date);
  return `<button class="glass next-card press rise" style="animation-delay:.2s" data-appt="${a.id}" aria-label="Next appointment">
    <span class="nc-av">${avatar(c,'lg')}<i class="nc-pulse"></i></span>
    <span class="nc-main"><span class="nc-eye">${IC.sparkle}<span>Next appointment</span></span><b class="nc-name">${esc(nameOf(a))}</b>
     <span class="nc-row"><span class="nc-chip">${IC.scissors}<span>${(a.services||[]).map(esc).join(' + ')||'Appointment'}</span></span><span class="nc-chip">${IC.hourglass}<span>${dfmt(a.duration)}</span></span></span></span>
    <span class="nc-when"><span class="nc-day">${IC.cal}<span>${dayWord(a.date)}</span></span><b>${tplain(a.start)}</b><span class="nc-in">${IC.clock}<span>${inTxt}</span></span></span>
  </button>`}
const tile=(k,title,count,meta,delay)=>`<button class="glass tile press rise" style="animation-delay:${delay}s;view-transition-name:tile-${k}" data-tile="${k}"><span class="ic">${IC[k]}</span><span class="count">${count}</span><h3>${title}</h3><span class="meta">${esc(meta)}</span><span class="arrow">${IC.arrow}</span></button>`;
function countUp(){$$('[data-count]').forEach(el=>{const to=+el.dataset.count,isM=el.dataset.money,t0=performance.now(),dur=1100;
  const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4),v=to*e;el.textContent=isM?money(v):Math.round(v);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
function drawCal(dir){const cal=$('#cal');if(!cal)return;
  const first=new Date(S.y,S.m,1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  let cells='';for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=iso(d),n=(byDate[k]||[]).length,out=d.getMonth()!==S.m;if(i===35&&out)break;
    cells+=`<button class="day${out?' out':''}${k===TODAY?' today':''}${k===S.sel?' sel':''}" data-day="${k}" aria-label="${d.toDateString()}${n?', '+n+' appointment'+(n>1?'s':''):''}"><b>${d.getDate()}</b>${n?`<span class="dots">${'<i></i>'.repeat(Math.min(n,3))}</span>`:''}</button>`}
  const an=dir>0?'slide-l':dir<0?'slide-r':'';
  cal.innerHTML=`<div class="cal-head"><div class="cal-title"><span class="${an}">${MONTHS[S.m]} <span style="display:inline;color:var(--ink-mute)">${S.y}</span></span></div>
   <div class="nav"><button data-nav="-1" aria-label="Previous month">${IC.prev}</button><button data-nav="1" aria-label="Next month">${IC.next}</button></div></div>
   <div class="dow">${['MO','TU','WE','TH','FR','SA','SU'].map(x=>`<span>${x}</span>`).join('')}</div><div class="days-wrap"><div class="days ${an}">${cells}</div></div>`}
function shiftMonth(dir){S.m+=dir;if(S.m<0){S.m=11;S.y--}if(S.m>11){S.m=0;S.y++}drawCal(dir)}
function apCard(a,i,showClient=true){const c=C(a.clientId);return `<article class="ap press" data-appt="${a.id}" style="animation-delay:${.08+i*.06}s">
  <div class="time"><b>${thm(a.start)}</b><span>${a.start>=720?'PM':'AM'}</span><br><span class="dur">${dfmt(a.duration)}</span></div>
  <div style="min-width:0">${showClient?`<button class="who" data-client="${a.clientId}">${avatar(c)}<div style="min-width:0;text-align:left"><div class="name">${esc(nameOf(a))}</div><div class="ends">until ${tplain(a.start+a.duration)}</div></div></button>`:''}
  <div class="svcs">${a.services.map(s=>`<span class="svc">${esc(s)}</span>`).join('')}</div></div></article>`}
function openDay(k){
  S.sel=k;const d=dOf(k);if(d.getMonth()!==S.m||d.getFullYear()!==S.y){const dir=d>new Date(S.y,S.m,1)?1:-1;S.y=d.getFullYear();S.m=d.getMonth();drawCal(dir)}else drawCal(0);
  const list=byDate[k]||[],tot=list.reduce((s,a)=>s+a.duration,0);
  const n=Math.round((d-today)/864e5),eb=n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':d.toLocaleDateString('en-CA',{weekday:'long'});
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${eb}</div><h2>${d.toLocaleDateString('en-CA',{month:'long',day:'numeric'})}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   ${list.length?`<div class="sheet-sum"><span class="pill"><b>${list.length}</b> appointment${list.length>1?'s':''}</span><span class="pill"><b>${dfmt(tot)}</b> booked</span><span class="pill"><b>${tplain(list[0].start)}</b> – ${tplain(list[list.length-1].start+list[list.length-1].duration)}</span></div>`:''}
   <div class="sheet-scroll">${list.length?list.map((a,i)=>apCard(a,i)).join(''):`<div class="empty"><div class="em">No appointments</div>This day is free.</div>`}
   <div class="day-acts"><button class="btn gold press" data-new-appt data-date="${k}">${IC.plus}<span>Book on this day</span></button><button class="btn ghost press" data-openday="${k}">Open in Appointments</button></div></div>`,{label:'Appointments'});
}

/* ================= CLIENTS LIST ================= */
const CL={q:'',f:'all'};
const FILTERS=[['all','All'],['reg','Regulars'],['new','New'],['due','Due back']];
function clientsPage(){
  $('#app').innerHTML=`<main class="page sub-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Your clients</div><h1>Clients <span class="n" id="cl-n"></span></h1></div>
    <button class="btn gold add press" data-new-client>${IC.plus}<span>New client</span></button></header>
   <div class="tools rise" style="animation-delay:.05s"><label class="search glass">${IC.search}<input id="cl-q" type="search" placeholder="Search name, nickname or phone" value="${esc(CL.q)}" autocomplete="off"><button class="clear" data-clearq aria-label="Clear search" ${CL.q?'':'hidden'}>${IC.close}</button></label>
    <div class="seg" id="cl-f">${FILTERS.map(([k,l])=>`<button class="seg-b${CL.f===k?' on':''}" data-f="${k}">${l}</button>`).join('')}<i class="seg-ink"></i></div></div>
   <section class="glass list-card rise" style="animation-delay:.1s;view-transition-name:tile-clients" id="cl-list"></section>
  </main><button class="fab press" data-new-client aria-label="New client">${IC.plus}</button>`;
  drawClients(true);inkSeg();
}
function filtered(){const q=CL.q.trim().toLowerCase(),qd=digits(q);
  return CLIENTS.filter(c=>{if(q&&!((c.name+' '+(c.nickname||'')).toLowerCase().includes(q)||(qd.length>=3&&digits(c.phone).includes(qd))))return false;
    if(CL.f==='all')return true;const st=cStats(c.id);
    if(CL.f==='reg')return st.visits>=3;
    if(CL.f==='new')return (today-dOf(c.createdAt))/864e5<=30||st.visits<=1;
    if(CL.f==='due')return !st.next&&st.last&&(today-dOf(st.last.date))/864e5>=56;return true})
  .sort((a,b)=>a.name.localeCompare(b.name))}
function drawClients(anim){const list=filtered(),box=$('#cl-list');$('#cl-n').textContent=CLIENTS.length;
  if(!list.length){box.innerHTML=`<div class="empty"><div class="em">${CLIENTS.length?'No one matches':'No clients yet'}</div>${CLIENTS.length?'Try another name or filter.':'Tap “New client” to add your first one.'}</div>`;return}
  let h='',L='';list.forEach((c,i)=>{const st=cStats(c.id),letter=(c.name[0]||'#').toUpperCase();
    if(letter!==L){L=letter;h+=`<div class="letter">${esc(letter)}</div>`}
    const sub=[st.last?'Last visit '+ago(st.last.date):'No visit yet',st.next?'':''].filter(Boolean).join(' · ');
    h+=`<button class="crow${anim?' rise':''}" style="${anim?`animation-delay:${Math.min(i,14)*.025}s`:''}" data-client="${c.id}">${avatar(c)}<span class="cmain"><span class="cname">${esc(c.name)}${c.nickname?` <em>“${esc(c.nickname)}”</em>`:''}</span><span class="csub">${sub}</span></span>${st.next?`<span class="cnext"><small>Next</small>${shortD(st.next.date)}</span>`:''}<span class="cchev">${IC.next}</span></button>`});
  box.innerHTML=h}
function inkSeg(sel){const seg=$(sel||'#cl-f')||$('#ap-v');if(!seg)return;const on=$('.seg-b.on',seg),ink=$('.seg-ink',seg);ink.style.width=on.offsetWidth+'px';ink.style.transform=`translateX(${on.offsetLeft}px)`}

/* ================= CLIENT PROFILE ================= */
function profilePage(){
  const c=C(R.id);if(!c){go('clients');return}
  const st=cStats(c.id),ref=c.referredBy?C(c.referredBy):null;
  const hair=[['Length',c.hairLength],['Texture',c.texture],['Allergies',c.allergies]].filter(x=>x[1]);
  $('#app').innerHTML=`<main class="page sub-page">
   <header class="bar rise">${navBtns('clients')}<div class="bar-title"><div class="eyebrow">Client profile</div></div>
    <button class="round press" data-edit="${c.id}" aria-label="Edit">${IC.edit}</button></header>
   <div class="profile">
    <section class="glass hero rise" style="view-transition-name:client-${esc(c.id)}">
      <button class="hero-photo press" data-photo="${c.id}" aria-label="${c.photo?'Change photo':'Add photo'}">${avatar(c,'xl')}<span class="cam">${IC.camera}</span></button>
      <div class="hero-txt"><h1>${esc(c.name)}</h1>${c.nickname?`<div class="nick">“${esc(c.nickname)}”</div>`:''}
       <div class="since">Client since ${dOf(c.createdAt).toLocaleDateString('en-CA',{month:'long',year:'numeric'})}${c.source?` · via ${esc(c.source)}`:''}</div>
       <div class="hero-act">${c.phone?`<a class="btn ink press" href="tel:${digits(c.phone)}">${IC.phone}<span>Call</span></a>`:''}<button class="btn glassy press" data-book>${IC.cal}<span>Book</span></button></div></div>
    </section>
    <section class="pstats rise" style="animation-delay:.05s">
      <div class="glass ps"><div class="k">Visits</div><div class="v">${st.visits}</div>${st.unpaid?`<small class="due">${st.unpaid} not checked out</small>`:''}</div>
      <div class="glass ps"><div class="k">Spent</div><div class="v">${money(st.spent)}</div></div>
      <div class="glass ps"><div class="k">Comes every</div><div class="v">${st.gap?st.gap+'<small> wk</small>':'—'}</div></div>
      <div class="glass ps"><div class="k">Last visit</div><div class="v sm">${st.last?ago(st.last.date):'—'}</div></div>
    </section>
    ${st.next?`<button class="next press rise" style="animation-delay:.08s" data-appt="${st.next.id}"><i class="dot"></i><div class="txt"><b>Next appointment</b><br><span>${st.next.services.map(esc).join(' + ')} · ${dfmt(st.next.duration)}</span></div><div class="when"><small>${dayWord(st.next.date)}</small>${tplain(st.next.start)}</div></button>`:''}
    <div class="pgrid">
     <section class="glass pcard rise" style="animation-delay:.1s"><h2>Contact</h2>
      <dl>${row('Phone',c.phone?`<a href="tel:${digits(c.phone)}">${esc(phoneFmt(c.phone))}</a>`:'')}${row('Speaks',esc(c.language))}${row('Email',c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'')}${row('Found you via',esc(c.source))}${row('Referred by',ref?`<button class="link" data-client="${ref.id}">${esc(ref.name)}</button>`:'')}</dl></section>
     <section class="glass pcard rise" style="animation-delay:.13s"><h2>Hair</h2>
      ${c.natural||c.target?`<div class="lv2">${lvBox('Natural level',c.natural)}${lvBox('Target level',c.target)}</div>`:''}
      ${hair.length?`<dl>${hair.map(([k,v])=>row(k,esc(v),k==='Allergies')).join('')}</dl>`:(c.natural||c.target?'':'<p class="muted">No hair details yet.</p>')}</section>
     <section class="glass pcard rise wide" style="animation-delay:.16s"><h2>Notes</h2>${c.notes?`<p class="notes">${esc(c.notes)}</p>`:'<p class="muted">No notes yet. Tap edit to add what she likes, what to avoid…</p>'}</section>
     <section class="glass pcard rise wide" style="animation-delay:.19s"><div class="ph"><h2>History</h2><span class="muted">${st.past.length} visit${st.past.length===1?'':'s'}${(()=>{const ns=APPTS.filter(a=>a.clientId===c.id&&a.status==='noshow').length,cx=APPTS.filter(a=>a.clientId===c.id&&a.status==='cancelled').length;return (ns?` · <b class="warnc">${ns} no-show${ns>1?'s':''}</b>`:'')+(cx?` · ${cx} cancelled`:'')})()}</span></div>
      ${st.past.length?`<div class="timeline">${[...st.past].reverse().map((a,i)=>`<div class="tl press" data-appt="${a.id}" style="animation-delay:${.2+Math.min(i,10)*.04}s"><i></i><div class="tl-d"><b>${shortD(a.date)}</b><span>${dOf(a.date).getFullYear()}</span></div><div class="tl-b"><div class="svcs">${a.services.map(s=>`<span class="svc">${esc(s)}</span>`).join('')}</div><div class="tl-m">${tplain(a.start)} · ${dfmt(a.duration)}</div></div><div class="tl-p">${money(a.price)}</div></div>`).join('')}</div>`:'<p class="muted">No visits yet.</p>'}</section>
     ${(()=>{const ns=APPTS.filter(a=>a.clientId===c.id&&a.status==='noshow').sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);return ns.length?`<section class="glass pcard rise wide ns-card" style="animation-delay:.2s"><div class="ph"><h2>No-shows</h2><span class="ns-n">${ns.length}</span></div>${ns.map(a=>`<button class="ns-row press" data-appt="${a.id}"><span class="ns-d"><b>${dOf(a.date).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'})}</b><small>${dOf(a.date).getFullYear()} · ${tplain(a.start)}</small></span><span class="ns-s">${a.services.map(esc).join(' + ')}</span><span class="st st-noshow">No-show</span></button>`).join('')}</section>`:''})()}
     ${c.fromLead?`<section class="glass pcard rise wide" style="animation-delay:.21s"><div class="ph"><h2>When she was a lead</h2><span class="muted">since ${shortD(c.fromLead.since)} ${dOf(c.fromLead.since).getFullYear()}</span></div>${(c.fromLead.interest||[]).length?`<div class="svcs" style="margin-bottom:8px">${c.fromLead.interest.map(s=>`<span class="svc">${esc(s)}</span>`).join('')}</div>`:''}${(c.fromLead.followups||[]).length?`<div class="fus">${[...c.fromLead.followups].sort((a,b)=>b.date.localeCompare(a.date)).map(f=>`<div class="fu"><i></i><div class="fu-d"><b>${shortD(f.date)}</b><span>${esc(f.method)}</span></div><p>${esc(f.note)||'<span class="muted">No note</span>'}</p></div>`).join('')}</div>`:'<p class="muted">No follow-ups were written.</p>'}</section>`:''}
     ${(()=>{const fx=[...clientAppts(c.id)].reverse().filter(a=>a.formula||(a.photos||[]).length);return `<section class="glass pcard rise wide" style="animation-delay:.22s"><h2>Formulas & before / after</h2>${fx.length?fx.map(a=>`<button class="fx press" data-appt="${a.id}"><div class="fx-h"><b>${shortD(a.date)} ${dOf(a.date).getFullYear()}</b><span>${a.services.map(esc).join(' + ')}</span></div>${a.formula?`<p class="notes">${esc(a.formula)}</p>`:''}${(a.photos||[]).length?`<div class="fx-ph">${a.photos.slice(0,6).map(p=>`<img src="${p.data}" alt="${p.kind}">`).join('')}</div>`:''}</button>`).join(''):'<p class="muted">Formulas and photos you add on her appointments will show here.</p>'}</section>`})()}
    </div>
    ${(()=>{const sl=SALES.filter(x=>x.clientId===c.id).sort((a,b)=>b.date.localeCompare(a.date));return sl.length?`<section class="glass list-card rise"><div class="st-gh"><h3>Bought in your shop</h3><span>${money2(sl.reduce((t,x)=>t+(+x.total||0),0))}</span></div>${sl.map(x=>`<button class="crow press" data-saleopen="${x.id}"><span class="sw ic-sw">${IC.cart}</span><span class="cmain"><span class="cname">${esc(x.lines.map(l=>l.name+(l.qty>1?' ×'+qfmt(l.qty):'')).join(', '))}</span><span class="csub">${shortD(x.date)} · ${esc(x.no)}</span></span><b class="mv">${money2(x.total)}</b></button>`).join('')}</section>`:''})()}
    <button class="del press" data-del="${c.id}">${IC.trash}<span>Delete client</span></button>
   </div></main>`;
}
const lvBox=(k,v)=>{v=String(v||'').trim();const m=v.match(/^(\d{1,2})\b/),n=m&&+m[1]>=1&&+m[1]<=10?LVN[+m[1]-1]:'';return `<div class="lvbox"><span class="k">${k}</span><b class="${v.length>4?'long':''}">${v?esc(v):'—'}</b>${n&&v.length<=4?`<small>${n}</small>`:!v?'<small>Not set</small>':''}</div>`};
const lvCol=(k,v)=>`<div class="lvc"><div class="k">${k} level</div><div class="lvbar">${Array.from({length:10},(_,i)=>`<i class="${String(i+1)===String(v)?'on':''}">${i+1}</i>`).join('')}</div></div>`;
const row=(k,v,warn)=>v?`<div class="dr${warn?' warn':''}"><dt>${k}</dt><dd>${v}</dd></div>`:'';

/* ================= ADD / EDIT CLIENT ================= */
const SOURCES=['Instagram','Facebook','TikTok','Google','Website','Friend of a client','Friend of mine','Walk-in','Other'];
let FORM_PHOTO='';
let BOOK=null;
function clientForm(id,preset={}){
  const c=id?{...C(id)}:{...preset,name:preset.name||'',nickname:'',phone:'',email:'',source:'',referredBy:'',hairLength:'',texture:'',natural:'',target:'',language:'',allergies:'',notes:'',photo:''};
  FORM_PHOTO=c.photo||'';
  const others=CLIENTS.filter(x=>x.id!==id).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>[x.id,x.name]);
  const sh=openSheet(`<div class="sheet-head"><div><div class="eyebrow">${id?'Edit client':BOOK?'New client · for this booking':'New client'}</div><h2>${id?esc(c.name):'Add a client'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="cf" novalidate autocomplete="off">
   <div class="photo-pick"><button type="button" class="pp press" data-pick-photo>${FORM_PHOTO?`<img src="${FORM_PHOTO}" alt="">`:`<span class="pp-ph">${IC.camera}</span>`}</button>
    <div><b>Profile photo</b><div class="muted">Take a picture or choose one. It's cut into a circle and kept on this device.</div>${FORM_PHOTO?'<button type="button" class="link" data-rm-photo>Remove photo</button>':''}</div>
    <input type="file" accept="image/*" id="photo-in" hidden></div>
   <div class="fgroup"><div class="ftitle">About her</div>
    ${fld('name','Full name *',c.name,'text','required autocapitalize="words" enterkeyhint="next"')}
    ${fld('nickname','Nickname (optional)',c.nickname,'text','autocapitalize="words"')}
    ${fld('phone','Phone',c.phone?phoneFmt(c.phone):'','tel','inputmode="tel"')}<div class="hint" id="dup"></div>
    ${fld('email','Email',c.email,'email','inputmode="email" autocapitalize="off"')}
    ${selHTML('language','Language she speaks',LANGS,c.language)}
    ${selHTML('source','How did she find you?',SOURCES,c.source)}
    <div id="refwrap" ${c.source==='Friend of a client'?'':'hidden'}>${selHTML('referredBy','Which client sent her?',others,c.referredBy,'Choose a client…')}</div></div>
   <div class="fgroup"><div class="ftitle">Her hair</div>
    <div class="flabel">Length</div>${chips('hairLength',['Short','Medium','Long','Extra long'],c.hairLength)}
    <div class="flabel">Texture</div>${chips('texture',['Fine','Medium','Thick','Curly'],c.texture)}
    <div class="two lv-two">${fld('natural','Natural level',c.natural)}${fld('target','Target level',c.target)}</div><div class="fhint">Write the number and anything extra, e.g. “6, 30% grey on the front”</div>
    ${fld('allergies','Allergies or sensitivities',c.allergies)}</div>
   <div class="fgroup"><div class="ftitle">Notes</div>${area('notes','What she likes, what to avoid…',c.notes)}</div>
   <div class="form-err" id="ferr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${id?'Save changes':'Add client'}</button></div>
  </form>`,{label:id?'Edit client':'New client',wide:true,onClose:()=>{if(BOOK){const b=BOOK;BOOK=null;setTimeout(()=>apptForm(b.AF.id,{},b.AF.resched,b),360)}}});
  sh.dataset.cid=id||'';
  setTimeout(()=>{if(!id)$('[name=name]',sh)?.focus({preventScroll:true})},420);
}
async function saveClient(f){
  const id=$('.sheet').dataset.cid,fd=Object.fromEntries(new FormData(f));
  const name=(fd.name||'').trim().replace(/\s+/g,' ');
  if(!name){$('#ferr').textContent='Please write her name.';const n=$('[name=name]',f);n.closest('.fld').classList.add('bad');n.focus();return}
  if(fd.email&&!/^\S+@\S+\.\S+$/.test(fd.email)){$('#ferr').textContent='This email doesn’t look right.';$('[name=email]',f).closest('.fld').classList.add('bad');return}
  const old=id?C(id):null;
  const rec={...(old||{}),id:id||uid(),name,nickname:(fd.nickname||'').trim(),phone:digits(fd.phone),email:(fd.email||'').trim(),source:fd.source||'',referredBy:fd.source==='Friend of a client'?(fd.referredBy||''):'',
    hairLength:fd.hairLength||'',texture:fd.texture||'',natural:fd.natural||'',target:fd.target||'',language:fd.language||'',allergies:(fd.allergies||'').trim(),notes:(fd.notes||'').trim(),photo:FORM_PHOTO,createdAt:old?old.createdAt:TODAY};
  await DB.put('clients',rec);await loadClients();
  if(!id&&BOOK){const b=BOOK;BOOK=null;closeSheet();toast(`${name} added · back to booking`);b.AF.clientId=rec.id;b.AF.newName='';setTimeout(()=>apptForm(b.AF.id,{},b.AF.resched,b),380);return}
  closeSheet();
  toast(id?'Saved':`${name} added`);
  if(R.view==='client'&&R.id===rec.id)setTimeout(profilePage,80);else if(!id)setTimeout(()=>go('client/'+rec.id),260);else if(R.view==='clients')drawClients(false);
}
async function setPhotoDirect(id,file){try{const p=await readPhoto(file);const c=C(id);await DB.put('clients',{...c,photo:p});await loadClients();profilePage();toast('Photo saved')}catch{toast('Could not read that photo')}}

/* ================= events ================= */
/* ripple on tap */
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.press,.crow,.next');if(el){const host=el;const r=host.getBoundingClientRect(),size=Math.max(r.width,r.height)*2.2;
    if(getComputedStyle(host).position==='static')host.style.position='relative';if(getComputedStyle(host).overflow!=='hidden')host.style.overflow='hidden';
    const rp=document.createElement('span');rp.className='ripple';rp.style.cssText=`width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px`;host.appendChild(rp);setTimeout(()=>rp.remove(),800)}
});
/* swipe calendar */
let sx=null,swallow=false;document.addEventListener('pointerdown',e=>{sx=e.target.closest('.days-wrap')?e.clientX:null});
document.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>60){shiftMonth(dx<0?1:-1);swallow=true}});

document.addEventListener('click',async e=>{
  if(swallow){swallow=false;return}
  const t=e.target;
  if(DPOP)closeDatePop();
  if(t.closest('[data-gsclear]')){hideGs(true);$('#gs-q')?.focus();return}
  if(t.closest('.gs-item'))setTimeout(()=>hideGs(true),50);else if(!t.closest('.gs'))hideGs();
  if(t.id==='gs-q'&&$('#gs-res').hidden)showGs();
  /* drop lists */
  const so=t.closest('.sel-opt');if(so)return pickSel(so);
  if(t.closest('[data-dp-open]')){const el=$('#dsel');if(OPEN_SEL!==el){const d=dOf(AF.date);dpDraw(d.getFullYear(),d.getMonth())}return openSel(el)}
  const sb=t.closest('.sel-btn');if(sb)return openSel(sb.closest('.sel'));
  if(OPEN_SEL&&!t.closest('.sel'))closeSel();
  const ivb=t.closest('[data-invoice]');if(ivb)return invoiceSheet(ivb.dataset.invoice);
  const ivp=t.closest('[data-inv-print]');if(ivp)return printInvoice(invA(ivp.dataset.invPrint));
  const ivf=t.closest('[data-inv-pdf]');if(ivf)return savePDF(invA(ivf.dataset.invPdf));
  const ivs=t.closest('[data-inv-share]');if(ivs){const [aid,how]=ivs.dataset.invShare.split('|');return shareInvoice(invA(aid),how)}
  const ald=t.closest('[data-aldis]');if(ald){const x=ST(ald.dataset.aldis);x.dismissed=true;await DB.put('stock',{...x});toast('Dismissed · it will alert again next time it runs low');return refresh()}
  const ala=t.closest('[data-aladd]');if(ala){const x=ST(ala.dataset.aladd),{u,per}=unitOf(x);await addShop(x,`Reached the minimum`);toast(`${x.name} added to your shopping list`);return refresh()}
  if(t.closest('[data-aldisall]')){for(const x of stockAlerts()){x.dismissed=true;await DB.put('stock',{...x})}toast('All dismissed');return refresh()}
  if(t.closest('[data-aladdall]')){const l=stockAlerts();for(const x of l)await addShop(x,'Reached the minimum');toast(`${l.length} products added to your shopping list`);return refresh()}
  if(t.closest('[data-selall]')){const l=shopOpen(),all=l.every(i=>i.picked);l.forEach(i=>i.picked=!all);await saveShop();return refresh()}
  if(t.closest('[data-rprintask]'))return printChoice();
  const rex=t.closest('[data-rexp]');if(rex){const [k,al]=rex.dataset.rexp.split('|');return exportReports(k,al==='1')}
  const rpr=t.closest('[data-rprint]');if(rpr){closeSheet();return setTimeout(()=>printReports(rpr.dataset.rprint==='all'),350)}
  const dm=t.closest('[data-dmode]');if(dm)return setDisp('mode',dm.dataset.dmode);
  const dac=t.closest('[data-dacc]');if(dac)return setDisp('accent',dac.dataset.dacc);
  if(t.closest('[data-bknow]'))return backupNow();
  if(t.closest('[data-bkrestore]'))return pickRestore(false);
  const pwb=t.closest('[data-pw]');if(pwb)return pwSheet(pwb.dataset.pw);
  if(t.closest('[data-locknow]'))return showLock();
  const rkd=t.closest('[data-rkd]');if(rkd)return rkDetail(rkd.dataset.rkd);
  const rt=t.closest('[data-rtab]');if(rt){RP.tab=rt.dataset.rtab;RP.n=80;drawReport();scrollTo({top:0,behavior:'smooth'});$(`[data-rtab="${RP.tab}"]`,$('#r-t'))?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});return}
  const rpe=t.closest('[data-rper]');if(rpe){RP.per[RP.tab]=rpe.dataset.rper;RP.n=80;drawReport();return}
  const rfc=t.closest('[data-rf]');if(rfc){const [key,v,multi]=rfc.dataset.rf.split('|'),[tb,fk]=key.split('.'),F=RP.f[tb];if(multi==='1'){const a=F[fk];F[fk]=a.includes(v)?a.filter(x=>x!==v):[...a,v]}else F[fk]=v;RP.n=80;drawReport();return}
  if(t.closest('[data-rmore]')){RP.n+=80;drawReport();return}
  const stp=t.closest('[data-stopen]');if(stp)return stockForm(stp.dataset.stopen);
  const hk=t.closest('[data-hk]');if(hk){HF.k=hk.dataset.hk;HF.n=60;drawHist();return}
  if(t.closest('[data-hmore]')){HF.n+=60;drawHist();return}
  const ho=t.closest('[data-hopen]');if(ho){const [k,id]=ho.dataset.hopen.split('|');
    if(k==='bill')return moneyEntry('bill',id);if(k==='draft')return billForm([],[],DRAFTS.find(x=>x.id===id));if(k==='exp'||k==='waste')return histMoney(k,id);
    if(k==='sale')return saleSheet(id);if(k==='appt')return apptSheet(id);if(k==='client')return go('client/'+id);if(k==='lead')return leadSheet(id);if(k==='stock')return stockForm(id);return}
  if(t.closest('[data-shopadd]'))return shopAddSheet();
  const sap=t.closest('[data-sapick]');if(sap){const x=ST(sap.dataset.sapick);await addShop(x,'Added by you');closeSheet();toast(`${x.name} added`);return refresh()}
  const shp=t.closest('[data-shpick]');if(shp){const i=SHOP.find(y=>y.id===shp.dataset.shpick);i.picked=!i.picked;await saveShop();const r=shp.closest('.shrow');r.classList.toggle('picked',i.picked);const pk=shopOpen().filter(y=>y.picked).length,bar=$('.shop-bar');bar.classList.toggle('on',!!pk);$('span',bar).textContent=`${pk} picked`;const sa=$('[data-selall]');if(sa){const all=pk===shopOpen().length;sa.classList.toggle('on',all);$('span:last-child',sa).textContent=all?'Unselect all':'Select all'}return}
  const shq=t.closest('[data-shq]');if(shq){const [id,d]=shq.dataset.shq.split('|'),i=SHOP.find(y=>y.id===id);i.want=Math.max(1,(+i.want||1)+ +d);await saveShop();const n=$('.qn',shq.closest('.qty'));n.textContent=qfmt(i.want);n.classList.remove('bump');void n.offsetWidth;n.classList.add('bump');return}
  const shd=t.closest('[data-shdel]');if(shd){SHOP=SHOP.filter(y=>y.id!==shd.dataset.shdel);await saveShop();const r=shd.closest('.shrow');r.classList.add('gone');setTimeout(refresh,280);return}
  if(t.closest('[data-shopbill]')){const pk=shopOpen().filter(i=>i.picked);return billForm(pk.map(i=>{const x=i.sid?ST(i.sid):null;return {sid:x?x.id:null,name:x?x.name:i.name,cat:'other',size:'',qty:i.want||1,price:x?baseCost(x)||'':''}}),pk.map(i=>i.id))}
  if(t.closest('[data-bill]'))return billForm();
  const btm=t.closest('[data-btm]');if(btm){BF.taxMode=btm.dataset.btm;BF.gstMan='';BF.qstMan='';$$('#btm .chip').forEach(c=>c.classList.toggle('on',c===btm));billTot();return}
  if(t.closest('[data-unpaid]'))return unpaidSheet();
  if(t.closest('[data-kits]')){RS={list:[],except:'',mode:'book'};return kitsSheet()}
  if(t.closest('[data-kitnew]'))return kitForm('');
  {const b=t.closest('[data-kitedit]');if(b)return kitForm(b.dataset.kitedit)}
  if(t.closest('[data-kitback]')){RS={list:[],except:'',mode:'book'};return kitsSheet()}
  {const b=t.closest('[data-kitdel]');if(b)return delKit(b.dataset.kitdel)}
  {const b=t.closest('[data-kitsvc]');if(b){const n=b.dataset.kitsvc;KF.svc=KF.svc.includes(n)?KF.svc.filter(x=>x!==n):[...KF.svc,n];b.classList.toggle('on',KF.svc.includes(n));return}}
  {const b=t.closest('[data-rkit]');if(b)return addKitTo(b.dataset.rkit)}
  {const b=t.closest('[data-ssmv]');if(b){const x=ST(b.dataset.ssmv);if(!x)return;x.cat='retail';if(!x.shopCat)x.shopCat=defShopCat(x);await DB.put('stock',{...x});await logStock(x,'Moved to Retail');b.outerHTML='<span class="ss-rt">In Retail</span>';return toast(`${x.name} moved to Retail`)}}
  {const b=t.closest('[data-catt]');if(b){CATF.t=b.dataset.catt;document.querySelectorAll('#cat-t .seg-b').forEach(x=>x.classList.toggle('on',x===b));inkSeg('#cat-t');return drawCat()}}
  {const b=t.closest('[data-catf]');if(b){const k=b.dataset.catf;CATF[k]=!CATF[k];b.classList.toggle('on',CATF[k]);return drawCat()}}
  {const b=t.closest('[data-cats]');if(b)return catShade(b.dataset.cats)}
  {const b=t.closest('[data-catfav]');if(b)return catFav(b.dataset.catfav)}
  {const b=t.closest('[data-catadd]');if(b)return catAdd(b.dataset.catadd)}
  {const b=t.closest('[data-catbuy]');if(b)return catBuy(b.dataset.catbuy)}
  {const b=t.closest('[data-catopen]');if(b){const id=b.dataset.catopen;closeSheet();go('stock');return setTimeout(()=>stockForm(id),650)}}
  if(t.closest('[data-ocnow]')){await ocSync();ocUI();return toast(OC.err?'Could not copy: '+OC.err:'Everything is copied')}
  if(t.closest('[data-ocout]'))return ocSignOut();
  if(t.closest('[data-ocre]')){ocSave(null);OC.expired=false;return onlinePage()}
  const sad=t.closest('[data-sadd]');if(sad){const x=ST(sad.dataset.sadd);if(x)addToCart(x);return}
  const slc=t.closest('[data-sellc]');if(slc){SELLF.c=slc.dataset.sellc;return drawSell()}
  if(t.closest('[data-sellset]'))return sellSetSheet();
  if(t.closest('[data-sellother]'))return otherItemSheet();
  if(t.closest('[data-cartgo]'))return cartSheet();
  if(t.closest('[data-cartclear]')){if(await ask('Clear this sale?','The items are taken out of the sale. Nothing was saved yet.','Clear',true,'Keep')){CART=[];drawSell();drawCartBar()}return}
  const cq=t.closest('[data-cq]');if(cq){const [i,d]=cq.dataset.cq.split('|').map(Number),l=CART[i];if(!l)return;if(d>0&&l.sid){const x=ST(l.sid);if(x&&inCart(l.sid)+1>(+x.qty||0)){toast(`Only ${qfmt(+x.qty||0)} in stock`);return}}l.qty=Math.max(1,l.qty+d);drawCart();drawSell();drawCartBar();return}
  const cx=t.closest('[data-cx]');if(cx){CART.splice(+cx.dataset.cx,1);drawCart();drawSell();drawCartBar();if(!CART.length)closeSheet();return}
  const sop=t.closest('[data-saleopen]');if(sop)return saleSheet(sop.dataset.saleopen);
  const srv=t.closest('[data-salercpt]');if(srv)return invoiceSheet(srv.dataset.salercpt);
  const spr=t.closest('[data-saleprint]');if(spr)return printSale(spr.dataset.saleprint);
  const sdl3=t.closest('[data-saledel]');if(sdl3)return delSale(sdl3.dataset.saledel);
  if(t.closest('[data-gosell]'))return go('sell');
  if(t.closest('[data-nodemo]'))return removeDemo();
  const eed=t.closest('[data-eedit]');if(eed)return expenseForm(EXPS.find(x=>x.id===eed.dataset.eedit));
  const bed=t.closest('[data-bedit]');if(bed){const b=BILLS.find(x=>x.id===bed.dataset.bedit),md=b.taxMode||'none',auto=billTaxes(b.lines,md,'',''),gm=b.gst!=null&&Math.abs(auto.gst-b.gst)>.001?String(b.gst):'',qm=b.qst!=null&&Math.abs(auto.qst-b.qst)>.001?String(b.qst):'';return billForm([],[],{id:'',editId:b.id,date:b.date,supplier:b.supplier,taxMode:md,gstMan:gm,qstMan:qm,lines:b.lines.map(l=>({sid:l.sid,name:l.name,qty:l.qty,price:l.price})),fromShop:[]})}
  const etm=t.closest('[data-etm]');if(etm){EF={...EF,mode:etm.dataset.etm,g:'',q:''};$$('#etm .chip').forEach(c=>c.classList.toggle('on',c===etm));expTot();return}
  if(t.closest('[data-bdraft]'))return saveDraft();
  const dop=t.closest('[data-dopen]');if(dop){const d=DRAFTS.find(x=>x.id===dop.dataset.dopen);return billForm([],[],d)}
  const ddl=t.closest('[data-ddel]');if(ddl){if(!await ask('Delete this unfinished bill?','Nothing was added to your stock from it. You can’t undo this.','Delete',true))return;DRAFTS=DRAFTS.filter(d=>d.id!==ddl.dataset.ddel);await saveDrafts();closeSheet();toast('Unfinished bill deleted');return refresh()}
  if(t.closest('[data-badd]')){const sr=$('#bsr');sr.hidden=!sr.hidden;if(!sr.hidden){$('#bres').innerHTML=stockPickList('',new Set(BF.lines.map(l=>l.sid).filter(Boolean)),'data-bpk');setTimeout(()=>$('#bq').focus({preventScroll:true}),50)}return}
  const bpk=t.closest('[data-bpk]');if(bpk){const x=ST(bpk.dataset.bpk);BF.lines.push({sid:x.id,name:x.name,qty:1,price:baseCost(x)||''});$('#bsr').hidden=true;$('#bq').value='';drawBill();return}
  if(t.closest('[data-bnew]')){BF.lines.push({sid:null,name:'',cat:'other',size:'',qty:1,price:''});drawBill();setTimeout(()=>$(`[data-bl="${BF.lines.length-1}|name"]`)?.focus(),50);return}
  const bx=t.closest('[data-bx]');if(bx){BF.lines.splice(+bx.dataset.bx,1);drawBill();return}
  if(t.closest('[data-wastenew]'))return wasteForm();
  const wpk=t.closest('[data-wpk]');if(wpk){WF.sid=wpk.dataset.wpk;drawWpick();setTimeout(()=>$('#wf [name=amt]').focus(),50);return}
  if(t.closest('[data-wun]')){WF.sid='';drawWpick();return}
  if(t.closest('[data-expnew]'))return expenseForm();
  const mpb=t.closest('[data-mp]');if(mpb){MP=mpb.dataset.mp;return moneyPage()}
  const men=t.closest('[data-ment]');if(men){const [k,id]=men.dataset.ment.split('|');return moneyEntry(k,id)}
  const mdl=t.closest('[data-mdel]');if(mdl){const [k,id]=mdl.dataset.mdel.split('|');if(!await ask(k==='bill'?'Delete this bill?':k==='exp'?'Delete this expense?':'Delete this waste?',k==='bill'?'The quantities on it are taken back out of your stock. You can’t undo this.':k==='waste'?'The amount goes back into your stock. You can’t undo this.':'You can’t undo this.','Delete',true))return;return delMoney(k,id)}
  if(t.closest('[data-csadd]')){const sr=$('.cssearch');sr.hidden=!sr.hidden;if(!sr.hidden){drawCsRes();setTimeout(()=>$('#csq').focus({preventScroll:true}),50);sr.scrollIntoView({block:'nearest',behavior:'smooth'})}return}
  {const b=t.closest('[data-cspick]');if(b){const x=ST(b.dataset.cspick);COS.push({sid:x.id,name:x.name,qty:1,price:+x.sell||0});drawCoSold();return}}
  {const b=t.closest('[data-csq]');if(b){const [i,d]=b.dataset.csq.split('|'),l=COS[+i];if(l){l.qty=Math.max(1,(+l.qty||1)+(+d));drawCoSold()}return}}
  {const b=t.closest('[data-csx]');if(b){COS.splice(+b.dataset.csx,1);drawCoSold();return}}
  {const b=t.closest('[data-rsize]');if(b){const w=b.nextElementSibling;w.hidden=!w.hidden;b.hidden=true;setTimeout(()=>$('input',w).focus({preventScroll:true}),50);return}}
  {const b=t.closest('[data-rsizeu]');if(b){$$('[data-rsizeu]',b.parentElement).forEach(c=>c.classList.toggle('on',c===b));return}}
  {const b=t.closest('[data-rsizeok]');if(b){setSizeFromRow(+b.dataset.rsizeok);return}}
  if(t.closest('[data-radd]')){const sr=$('.rsearch');sr.hidden=!sr.hidden;if(!sr.hidden){drawRres();setTimeout(()=>$('#rq').focus({preventScroll:true}),50);sr.scrollIntoView({block:'nearest',behavior:'smooth'})}return}
  const rpk=t.closest('[data-rpick]');if(rpk){RS.list.push({sid:rpk.dataset.rpick,amt:''});drawRsv();const i=RS.list.length-1;setTimeout(()=>{const inp=$(`[data-ramt="${i}"]`);inp?.focus({preventScroll:true});inp?.closest('.rrow').scrollIntoView({block:'nearest',behavior:'smooth'})},60);return}
  const rx=t.closest('[data-rx]');if(rx){RS.list.splice(+rx.dataset.rx,1);drawRsv();return}
  const qb=t.closest('[data-qty]');if(qb){const [id,d]=qb.dataset.qty.split('|');return bumpQty(id,+d)}
  const fq=t.closest('[data-fq]');if(fq){const [n,d]=fq.dataset.fq.split('|'),i=$(`#stf [name=${n}]`);i.value=Math.max(0,Math.round(((+i.value||0)+ +d)*10)/10);return}
  const sti=t.closest('[data-stitem]');if(sti){if($('#gs-res')&&t.closest('#gs-res')){hideGs(true);const id=sti.dataset.stitem;go('stock');return setTimeout(()=>stockForm(id),650)}return stockForm(sti.dataset.stitem)}
  if(t.closest('[data-stnew]'))return stockForm(null);
  const scc=t.closest('#stf [data-chips="cat"] .chip');if(scc){$$('.chip',scc.parentNode).forEach(c=>c.classList.toggle('on',c===scc));$('#stf [name=cat]').value=scc.dataset.v;$('#stf .shade-f').hidden=!SHADE_CATS.includes(scc.dataset.v);$('#stf .retail-f').hidden=scc.dataset.v!=='retail';return}
  if(t.closest('[data-skw]'))return skSheet();
  if(t.closest('[data-stock-low]')){SF.c='low';SF.q='';return go('stock')}
  const stc=t.closest('[data-stc]');if(stc){SF.c=stc.dataset.stc;drawStock();stc.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});return}
  const sdl2=t.closest('[data-stdel]');if(sdl2){const x=ST(sdl2.dataset.stdel);if(!await ask(`Delete ${(x.name)}?`,'It will be removed from your stock.','Delete',true))return;await DB.del('stock',x.id);await logStock(x,`Product deleted · had ${qfmt(+x.qty||0)}`);STOCK=STOCK.filter(y=>y!==x);closeSheet();toast(`${x.name} deleted`);if(R.view==='stock')drawStock();return}
  const skt=t.closest('[data-skt]');if(skt){SK.t=skt.dataset.skt;$$('#sk-t .seg-b').forEach(b=>b.classList.toggle('on',b===skt));inkSeg('#sk-t');return drawSk()}
  const skc=t.closest('[data-skc]');if(skc){const k=skc.dataset.skc;SK.sel.has(k)?SK.sel.delete(k):SK.sel.add(k);skc.classList.toggle('on');const n=SK.sel.size;$('#sk-n').textContent=n?`${n} picked`:'Nothing picked';$('[data-skadd]').disabled=!n;return}
  if(t.closest('[data-skadd]'))return skAdd();
  const bk=t.closest('[data-back]');if(bk)return goBack(bk.dataset.back);
  const sgo=t.closest('[data-svc-go]');if(sgo){hideGs(true);go('services');setTimeout(()=>{const r=$(`.svrow[data-sid="${sgo.dataset.svcGo}"]`);if(r){r.scrollIntoView({block:'center',behavior:'smooth'});r.classList.add('flash')}},700);return}
  if(t.closest('[data-go-services]')){closeSheet(true);return go('services')}
  if(t.closest('[data-sadd]')){const x={id:uid(),name:'',price:0,duration:60};SVCS.push(x);$('#sv-list').insertAdjacentHTML('beforeend',svRow(x,0));const r=$(`.svrow[data-sid="${x.id}"]`);r.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>$('input',r).focus({preventScroll:true}),350);return}
  const sdl=t.closest('[data-sdel]');if(sdl){const x=SVCS.find(y=>y.id===sdl.dataset.sdel),n=(x.name||'').trim();if(n&&!await ask(`Delete ${(n)}?`,'It won’t show when you book anymore. Past appointments keep it.','Delete',true))return;SVCS=SVCS.filter(y=>y!==x);const r=sdl.closest('.svrow');r.classList.add('gone');setTimeout(()=>{r.remove();const h=$('.svc-page h1 .n');if(h)h.textContent=SVCS.filter(y=>(y.name||'').trim()).length},300);saveServices(n?`${n} deleted`:false);return}
  const lpk=t.closest('[data-lpick]');if(lpk){const l=L(lpk.dataset.lpick);return datePop(lpk,l.next,async k=>{l.next=k;await putLead(l,'Follow-up '+dayWord(k).toLowerCase());leadSheet(l.id)})}
  const fpk=t.closest('[data-fpick]');if(fpk){const box=fpk.closest('.nrow'),hid=$('[name=nextDate]',box);return datePop(fpk,hid.value,k=>{hid.value=k;$('[name=next]',box).value='';const sl=$('.sel',box);sl.classList.remove('has');$('.sel-val',sl).textContent='Picked date →';$$('.sel-opt',sl).forEach(o=>o.classList.remove('on'));fpk.classList.add('on');$('span',fpk).textContent=dOf(k).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'})})}
  {const nc=t.closest('.chip');const nb=nc&&nc.closest('[data-chips="next"]');if(nb){const hid=$('[name=nextDate]',nb),pb=$('[data-fpick]',nb);if(hid)hid.value='';if(pb){pb.classList.remove('on');$('span',pb).textContent='Pick a date'}}}
  const lfb=t.closest('[data-lf]');if(lfb){LF.f=lfb.dataset.lf;$$('#ld-f .seg-b').forEach(b=>b.classList.toggle('on',b===lfb));inkSeg('#ld-f');drawLeads();return}
  if(t.closest('[data-new-lead]'))return leadForm();
  const ldo=t.closest('[data-lead]');if(ldo)return leadSheet(ldo.dataset.lead);
  const lde=t.closest('[data-edit-lead]');if(lde)return leadForm(lde.dataset.editLead);
  const ldd=t.closest('[data-del-lead]');if(ldd){const l=L(ldd.dataset.delLead);if(await ask(`Delete ${(l.name)}?`,'This lead and her follow-ups will be erased. This can’t be undone.','Delete',true)){await DB.del('leads',l.id);await loadLeads();closeSheet();toast('Lead deleted');refresh()}return}
  const lst=t.closest('[data-lst]');if(lst){const [lid,st]=lst.dataset.lst.split('|'),l=L(lid);if(l.status!==st){l.status=st;if(st==='lost')l.next='';await putLead(l,LSTATUS[st]);leadSheet(lid)}return}
  const lnx=t.closest('[data-lnext]');if(lnx){const [lid,d]=lnx.dataset.lnext.split('|'),l=L(lid);l.next=d===''?'':addDays(TODAY,+d);await putLead(l,d===''?'Reminder removed':'Follow-up '+dayWord(l.next).toLowerCase());leadSheet(lid);return}
  const afu=t.closest('[data-addfu]');if(afu){$('#fu-new').innerHTML=fuFormHTML(afu.dataset.addfu);setTimeout(()=>$('#fuf textarea')?.focus({preventScroll:true}),200);return}
  if(t.closest('[data-fu-x]')){const id=$('#fuf').dataset.id;$('#fu-new').innerHTML=`<button class="btn glassy press fu-add" data-addfu="${id}">${IC.plus}<span>Add follow-up</span></button>`;return}
  const bkl=t.closest('[data-book-lead]');if(bkl){const l=L(bkl.dataset.bookLead);return apptForm(null,{leadId:l.id,services:[...(l.interest||[])]})}
  const lin=t.closest('[data-int]');if(lin){lin.classList.toggle('on');return}
  const sv=t.closest('[data-svc]');if(sv){sv.classList.toggle('on');AF.services=$$('#svcs .chip.on').map(b=>b.dataset.svc);AF.durTouched=false;drawWhen();drawPrices();return}
  const nfb=t.closest('[data-new-from-book]');if(nfb){const f=$('#af');BOOK={AF:{...AF,prices:{...AF.prices},reserve:AF.reserve.map(r=>({...r}))},vals:{formula:f.formula.value,notes:f.notes.value,status:(f.querySelector('[name=status]')||{}).value||'booked'}};const nm=nfb.dataset.newFromBook||($('#cq')?.value||'').trim();return clientForm(null,{name:nm})}
  const dpm=t.closest('[data-dpm]');if(dpm){const dp=$('#dp');let y=+dp.dataset.y,m=+dp.dataset.m+ +dpm.dataset.dpm;if(m<0){m=11;y--}if(m>11){m=0;y++}dpDraw(y,m);return}
  const dpd=t.closest('[data-dp]');if(dpd){AF.date=dpd.dataset.dp;closeSel();drawWhen();return}
  const du=t.closest('[data-dur]');if(du){AF.duration=Math.max(15,Math.min(600,AF.duration+ +du.dataset.dur));AF.durTouched=true;drawWhen();return}
  const pkl=t.closest('[data-pick-lead]');if(pkl){AF.leadId=pkl.dataset.pickLead;AF.clientId='';AF.newName='';drawPick();return}
  const pk=t.closest('[data-pick]');if(pk){AF.clientId=pk.dataset.pick;AF.newName='';drawPick();return}
  const pn=t.closest('[data-pick-new]');if(pn){AF.newName=pn.dataset.pickNew;AF.clientId='';drawPick();return}
  if(t.closest('[data-unpick]')){AF.clientId='';AF.newName='';AF.leadId='';drawPick();$('#cq')?.focus();return}
  const ch=t.closest('.chip,.lvb');if(ch){const box=ch.closest('[data-chips]'),inp=$('input',box),on=!ch.classList.contains('on');$$('.chip,.lvb',box).forEach(x=>x.classList.remove('on'));if(on)ch.classList.add('on');inp.value=on?ch.dataset.v:'';return}
  if(t.closest('[data-close]')||t.classList.contains('scrim'))return closeSheet();
  const n=t.closest('[data-nav]');if(n)return shiftMonth(+n.dataset.nav);
  const dy=t.closest('[data-day]');if(dy)return openDay(dy.dataset.day);
  const na=t.closest('[data-new-appt]');if(na)return apptForm(null,na.dataset.date?{date:na.dataset.date}:{});
  const od=t.closest('[data-openday]');if(od){AP.day=od.dataset.openday;AP.wk0=weekStart(AP.day);AP.view='day';closeSheet(true);return R.view==='appts'?apptsPage():go('appts')}
  if(t.closest('[data-fullcal]'))return fcToggle();
  const fcm=t.closest('[data-fcm]');if(fcm){let y=AP.fy,m=AP.fm+ +fcm.dataset.fcm;if(m<0){m=11;y--}if(m>11){m=0;y++}fcDraw(y,m);return}
  const fcd=t.closest('[data-fcday]');if(fcd){const k=fcd.dataset.fcday;fcToggle(false);setTimeout(()=>{AP.day=k;AP.wk0=weekStart(k);drawAppts()},260);return}
  const apd=t.closest('[data-apday]');if(apd){if(apd.dataset.apday!==AP.day)pickApDay(apd.dataset.apday);return}
  const apw=t.closest('[data-apwk]');if(apw){AP.wk0=addDays(AP.wk0,+apw.dataset.apwk);AP.day=addDays(AP.day,+apw.dataset.apwk);drawAppts();return}
  const tln=t.closest('.tline');if(tln&&!t.closest('[data-appt]')){const r=tln.getBoundingClientRect(),m=Math.round(((e.clientY-r.top)/+tln.dataset.px+ +tln.dataset.lo)/15)*15;return apptForm(null,{date:AP.day,start:Math.max(420,Math.min(1260,m))})}
  const cf=t.closest('[data-confirm]');if(cf){const a=A(cf.dataset.confirm);a.status='confirmed';await putAppt(a,'Marked as confirmed');return apptSheet(a.id)}
  const co=t.closest('[data-checkout]');if(co){const box=$('#co');box.innerHTML=checkoutHTML(A(co.dataset.checkout));box.dataset.id=co.dataset.checkout;RS={list:A(co.dataset.checkout).lastUsed?A(co.dataset.checkout).lastUsed.map(r=>({...r})):withKits(A(co.dataset.checkout).reserve||[],A(co.dataset.checkout)),except:co.dataset.checkout,mode:'use'};COS=[];drawRsv();drawCoSold();$('.ad-acts').hidden=true;box.scrollIntoView({behavior:'smooth',block:'center'});return}
  if(t.closest('[data-co-x]')){$('#co').innerHTML='';$('.ad-acts').hidden=false;return}
  const ea=t.closest('[data-edit-appt]');if(ea)return apptForm(ea.dataset.editAppt);
  const ca=t.closest('[data-cancel-appt]');if(ca){const a=A(ca.dataset.cancelAppt);if(a.status==='done'&&!await ask('Undo the check-out?','The products used go back to stock and the payment is removed.','Undo check-out',true))return;if(await ask('Cancel this appointment?',`${esc(nameOf(a))} · ${dayWord(a.date)} ${tplain(a.start)}. It stays in her history as cancelled.`,'Cancel appointment',true,'Keep it')){if(a.status==='done')await undoDone(a);a.status='cancelled';await putAppt(a,'Appointment cancelled');closeSheet()}return}
  const da=t.closest('[data-del-appt]');if(da){const a=A(da.dataset.delAppt);if(await ask('Delete this appointment?','It will be erased with its formula and photos. This can’t be undone.','Delete',true)){await DB.del('appts',a.id);await loadAppts();toast('Appointment deleted');closeSheet();refresh()}return}
  const ap=t.closest('[data-addph]');if(ap){if(ap.classList.contains('busy'))return;const [aid,kind]=ap.dataset.addph.split('|');pickVisitPhoto(aid,kind);return}
  const ss=t.closest('[data-setst]');if(ss){const [aid,st]=ss.dataset.setst.split('|'),a=A(aid);if(a.status===st)return;
    if(a.status==='done'){if(!await ask('Undo the check-out?',`The products used go back to stock and the payment${a.tip?' and tip':''} (${money2((+a.price||0)+(+a.tip||0))}) are removed from your money.`,'Undo check-out',true))return;await undoDone(a)}
    if(st==='done'){if(!['booked','confirmed'].includes(a.status)){a.status='booked';await putAppt(a)}apptSheet(aid);setTimeout(()=>$('[data-checkout]')?.click(),80);return}
    if(st==='cancelled'&&!await ask('Cancel this appointment?',`${esc(nameOf(a))} · ${dayWord(a.date)} ${tplain(a.start)}. It leaves the calendar but stays in her file as cancelled.`,'Cancel appointment',true,'Keep it'))return;
    if(st==='noshow'&&!await ask('Mark as no-show?',`${esc(nameOf(a))} didn’t come ${/^(Today|Yesterday|Tomorrow)$/.test(dayWord(a.date))?dayWord(a.date).toLowerCase():'on '+dayWord(a.date)} at ${tplain(a.start)}. It’s counted on her profile.`,'No-show',true))return;
    a.status=st;await putAppt(a,STATUS[st]);return apptSheet(aid)}
  const rs=t.closest('[data-resched]');if(rs)return apptForm(rs.dataset.resched,{},true);
  const lb=t.closest('[data-lb]');if(lb){const [aid,pid]=lb.dataset.lb.split('|');return lightbox(aid,pid)}
  const cl=t.closest('[data-client]');if(cl&&cl.dataset.client){return go('client/'+cl.dataset.client)}
  const ao=t.closest('[data-appt]');if(ao)return apptSheet(ao.dataset.appt);
  const gt=t.closest('[data-go]');if(gt)return go(gt.dataset.go);
  const tl=t.closest('[data-tile]');if(tl){if(tl.dataset.tile==='clients')return go('clients');if(tl.dataset.tile==='appts')return go('appts');if(tl.dataset.tile==='leads')return go('leads');if(tl.dataset.tile==='stock')return go('stock');return toast(({appts:'Appointments',stock:'Stock'})[tl.dataset.tile]+' page: we build it next, together')}
  if(t.closest('[data-new-client]'))return clientForm();
  const ed=t.closest('[data-edit]');if(ed)return clientForm(ed.dataset.edit);
  const av=t.closest('[data-apv]');if(av){AP.view=av.dataset.apv;$$('#ap-v .seg-b').forEach(b=>b.classList.toggle('on',b===av));inkSeg('#ap-v');drawAppts();return}
  const sg=t.closest('.seg-b');if(sg){CL.f=sg.dataset.f;$$('.seg-b').forEach(b=>b.classList.toggle('on',b===sg));inkSeg();drawClients(true);return}
  if(t.closest('[data-clearq]')){CL.q='';const q=$('#cl-q');q.value='';q.focus();t.closest('[data-clearq]').hidden=true;drawClients(false);return}
  if(t.closest('[data-book]'))return apptForm(null,{clientId:R.id,date:TODAY});
  if(t.closest('[data-pick-photo]'))return $('#photo-in').click();
  if(t.closest('[data-rm-photo]')){FORM_PHOTO='';const pp=$('.pp');pp.innerHTML=`<span class="pp-ph">${IC.camera}</span>`;t.remove();return}
  const ph=t.closest('[data-photo]');if(ph){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>i.files[0]&&setPhotoDirect(ph.dataset.photo,i.files[0]);i.click();return}
  const dl=t.closest('[data-del]');if(dl){const c=C(dl.dataset.del),n=APPTS.filter(a=>a.clientId===c.id).length;
    const paid=APPTS.filter(a=>a.clientId===c.id&&a.status==='done'),pv=paid.reduce((t,a)=>t+(+a.price||0)+(+a.tip||0),0);
    if(await ask(`Delete ${c.name}?`,`Her profile${n-paid.length?` and her <b>${n-paid.length} other appointment${n-paid.length>1?'s':''}</b>`:''} will be erased.${paid.length?` Her ${paid.length} paid visit${paid.length>1?'s':''} (${money2(pv)}) stay in your money and reports, under her name.`:''} This can’t be undone.`,'Delete',true)){
      await DB.del('clients',c.id);for(const a of APPTS.filter(a=>a.clientId===c.id)){if(a.status==='done'){a.clientName=c.name;await DB.put('appts',a)}else await DB.del('appts',a.id)}await loadAppts();await loadClients();toast(`${c.name} deleted`);go('clients')}return}
});
document.addEventListener('input',e=>{
  if(e.target.id==='gs-q')showGs();
  const sf=e.target.dataset&&e.target.dataset.sf;if(sf){const r=e.target.closest('.svrow'),x=SVCS.find(y=>y.id===r.dataset.sid);x[sf]=sf==='price'?e.target.value:e.target.value;saveServices();
    if(sf==='name'){const n=x.name.trim(),dup=n&&SVCS.filter(y=>(y.name||'').trim().toLowerCase()===n.toLowerCase()).length>1;r.classList.toggle('bad',!n||dup);let w=$('.svwarn',r);if(!n||dup){if(!w){r.insertAdjacentHTML('beforeend','<div class="svwarn"></div>');w=$('.svwarn',r)}w.textContent=!n?'Write a name, or delete this line.':'This name is already in the list.'}else if(w)w.remove();const h=$('.svc-page h1 .n');if(h)h.textContent=SVCS.filter(y=>(y.name||'').trim()).length}}
  if(e.target.closest&&e.target.closest('#cof'))coSums();
  if(e.target.dataset&&e.target.dataset.ramt!==undefined){const i=+e.target.dataset.ramt,r=RS.list[i];if(r){r.amt=e.target.value;drawKitCost();const [cls,info]=rsvInfo(r),el=$(`.rrow[data-ri="${i}"] .rinfo`);if(el){el.className='rinfo '+cls;el.textContent=info}}}
  if(e.target.id==='rq')drawRres();
  if(e.target.id==='csq')drawCsRes();
  if(e.target.dataset&&e.target.dataset.csp!==undefined){const l=COS[+e.target.dataset.csp];if(l){l.price=e.target.value;coSums()}}
  if(e.target.id==='saq')drawSares();
  if(e.target.id==='sellq'){SELLF.q=e.target.value;drawSell();return}
  if(e.target.id==='catq'){CATF.q=e.target.value;drawCat();return}
  if(e.target.id==='ssq'){const q=fold(e.target.value.trim());$$('#sslist .ss-row').forEach(r=>r.hidden=!!q&&!q.split(/\s+/).every(w=>r.dataset.name.includes(w)));return}
  if(e.target.dataset&&e.target.dataset.cp!==undefined){const l=CART[+e.target.dataset.cp];if(l){l.price=+e.target.value||0;const b=e.target.closest('.blrow');if(b)$('.bl-t',b).textContent=money2(l.qty*l.price);cartTot()}return}
  if(e.target.closest&&e.target.closest('#sellf')&&e.target.name==='discount'){cartTot();return}
  if(e.target.id==='bq')$('#bres').innerHTML=stockPickList(e.target.value,new Set(BF.lines.map(l=>l.sid).filter(Boolean)),'data-bpk');
  if(e.target.id==='wq')$('#wres').innerHTML=stockPickList(e.target.value,new Set(),'data-wpk');
  if(e.target.closest&&e.target.closest('#wf')&&e.target.name==='amt')wasteVal();
  {const bl=e.target.dataset&&e.target.dataset.bl;if(bl){const [i,k]=bl.split('|');BF.lines[+i][k]=e.target.value;const l=BF.lines[+i],te=$('#blt'+i);if(te)te.textContent=money2((+l.qty||0)*(+l.price||0));billTot()}}
  if(e.target.closest&&e.target.closest('#ef')&&['amount','gst','qst'].includes(e.target.name)){if(e.target.name!=='amount')EF[e.target.name[0]]=e.target.value;expTot()}
  if((e.target.name==='gst'||e.target.name==='qst')&&e.target.closest('#bf')){BF[e.target.name+'Man']=e.target.value;billTot()}
  if(e.target.id==='st-q'){SF.q=e.target.value;drawStock()}
  if(e.target.id==='hq'){HF.q=e.target.value;HF.n=60;drawHist()}
  if(e.target.dataset&&e.target.dataset.rfq){const [tb,fk]=e.target.dataset.rfq.split('.'),v=e.target.value;RP.f[tb][fk]=v;drawReport();const i=$(`[data-rfq="${tb}.${fk}"]`);if(i){i.focus();i.setSelectionRange(v.length,v.length)}}
  if(e.target.id==='sk-q'){SK.q=e.target.value;drawSk()}
  if(e.target.name==='shade'&&e.target.closest('#stf'))drawShadePrev();
  if(e.target.id==='ld-q'){LF.q=e.target.value;drawLeads()}
  if(e.target.id==='cq')drawSugg(e.target.value);
  if(e.target.dataset&&e.target.dataset.sp!==undefined){AF.prices[e.target.dataset.sp]=e.target.value;const tt=$('#sptot');if(tt)tt.textContent=money(spTotal())}
  if(e.target.name==='price'&&e.target.closest('#af'))AF.priceTouched=true;
  if(e.target.id==='cl-q'){CL.q=e.target.value;$('[data-clearq]').hidden=!CL.q;drawClients(false)}
  const f=e.target.closest('.fld');if(f)f.classList.remove('bad');
  if(e.target.name==='phone'&&e.target.closest('#cf')){const d=digits(e.target.value),id=$('.sheet').dataset.cid,dup=d.length>=7&&CLIENTS.find(c=>c.id!==id&&digits(c.phone).slice(-10)===d.slice(-10));$('#dup').innerHTML=dup?`This number is already saved for <b>${esc(dup.name)}</b>`:''}
});
document.addEventListener('focusin',e=>{if(e.target.id==='gs-q'&&e.target.value.trim())showGs()});
/* iPhone keyboard: lift the open panel above the keyboard so its buttons stay reachable while typing */
(()=>{const vv=window.visualViewport;if(!vv)return;const de=document.documentElement;
  const fit=()=>{const k=Math.round(innerHeight-vv.height-vv.offsetTop),on=k>80&&innerWidth<760;de.style.setProperty('--kb',(on?k:0)+'px');de.style.setProperty('--vvh',Math.round(vv.height)+'px');
    const was=de.classList.contains('kb-open');de.classList.toggle('kb-open',on);
    if(on){const f=document.activeElement,sc=f&&f.closest&&f.closest('.sheet .sheet-scroll');if(sc){const r=f.getBoundingClientRect(),b=sc.getBoundingClientRect();if(r.bottom>b.bottom-16||r.top<b.top+8)sc.scrollTop+=r.top-b.top-b.height/2+r.height/2}}};
  vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);document.addEventListener('focusin',()=>setTimeout(fit,350));document.addEventListener('focusout',()=>setTimeout(fit,350))})();
document.addEventListener('focusout',e=>{if(e.target.name==='phone'&&e.target.closest('#cf'))e.target.value=phoneFmt(e.target.value)});
document.addEventListener('change',async e=>{
  if(e.target.matches&&e.target.matches('[data-idle]')){const l=getLock();l.idle=+e.target.value;localStorage.setItem('miha-lock',JSON.stringify(l));toast(l.idle?`Locks after ${l.idle} min without use`:'Won’t lock by itself');return}
  if(e.target.dataset&&e.target.dataset.rfs){const [tb,fk]=e.target.dataset.rfs.split('.');RP.f[tb][fk]=e.target.value;drawReport();return}
  if(e.target.dataset&&e.target.dataset.rcus){const c=RP.cus[RP.tab]=RP.cus[RP.tab]||{},R0=perRange('custom');c.a=c.a||R0[0];c.b=c.b||R0[1];const k0=e.target.dataset.rcus;c[k0]=e.target.value;if(c.a>c.b){if(k0==='a')c.b=c.a;else c.a=c.b;toast('“To” can’t be before “From”, so both dates are the same now')}drawReport();return}
  if(e.target.name&&e.target.name.startsWith('dur_')){const x=SVCS.find(y=>'dur_'+y.id===e.target.name);if(x){x.duration=+e.target.value;saveServices('Saved')}}
  if(e.target.name==='lnext'){const box=e.target.closest('.nrow'),l=L(box.dataset.lid),v=e.target.value;l.next=v==='none'?'':addDays(TODAY,+v);await putLead(l,v==='none'?'Reminder removed':'Follow-up '+dayWord(l.next).toLowerCase());leadSheet(l.id)}
  if(e.target.name==='next'&&e.target.closest('.nrow')){const box=e.target.closest('.nrow'),pb=$('[data-fpick]',box);$('[name=nextDate]',box).value='';if(pb){pb.classList.remove('on');$('span',pb).textContent='Pick a date'}}
  if(e.target.name==='start'&&e.target.closest('#af')){AF.start=+e.target.value;drawWhen()}
  if(e.target.name==='source'&&e.target.closest('#cf')){const w=$('#refwrap');w.hidden=e.target.value!=='Friend of a client';if(!w.hidden)w.classList.add('rise')}
  if(e.target.id==='photo-in'&&e.target.files[0]){try{FORM_PHOTO=await readPhoto(e.target.files[0]);$('.pp').innerHTML=`<img src="${FORM_PHOTO}" alt="">`}catch{toast('Could not read that photo')}}
});
document.addEventListener('submit',async e=>{if(e.target.id==='lf'){e.preventDefault();return saveLead(e.target)}
  if(e.target.id==='fuf'){e.preventDefault();const fd=Object.fromEntries(new FormData(e.target)),l=L(e.target.dataset.id);l.followups=[...(l.followups||[]),{id:uid(),date:TODAY,method:fd.method||'Call',note:(fd.note||'').trim()}];
    if(l.status==='new')l.status='contacted';l.next=fd.nextDate||nextFrom(fd.next||'');await putLead(l,'Follow-up saved');return leadSheet(l.id)}
  if(e.target.id==='cf'){e.preventDefault();saveClient(e.target)}if(e.target.id==='af'){e.preventDefault();saveAppt(e.target)}
  if(e.target.id==='stf'){e.preventDefault();return saveStock(e.target)}
  if(e.target.id==='pwf'){e.preventDefault();return savePw(e.target)}
  if(e.target.id==='bf'){e.preventDefault();return saveBill(e.target)}
  if(e.target.id==='wf'){e.preventDefault();return saveWaste(e.target)}
  if(e.target.id==='ef'){e.preventDefault();return saveExpense(e.target)}
  if(e.target.id==='ocf'){e.preventDefault();return ocConnect(e.target)}
  if(e.target.id==='kitf'){e.preventDefault();return saveKit(e.target)}
  if(e.target.id==='sellf'){e.preventDefault();return saveSale(e.target)}
  if(e.target.id==='ssf'){e.preventDefault();return saveSellSet(e.target)}
  if(e.target.id==='sof'){e.preventDefault();const f=e.target,n=f.name.value.trim(),pr=+f.price.value,q=Math.max(1,+f.qty.value||1);if(!n||!(pr>0)){$('#soerr').textContent='Write what it is and its price.';return}CART.push({sid:null,name:n,qty:q,price:pr});closeSheet();toast(`${n} added to the sale`);drawCartBar();return}
  if(e.target.id==='sanew'){e.preventDefault();const n=(e.target.elements['name'].value||'').trim();if(!n)return;SHOP.push({id:uid(),sid:null,name:n,why:'Added by you',date:TODAY,done:false,want:1,picked:false});await saveShop();closeSheet();toast(`${n} added`);return refresh()}
  if(e.target.id==='cof'){e.preventDefault();const fd=Object.fromEntries(new FormData(e.target)),id=$('#co').dataset.id,a=A(id),ins=$$('[data-cop]',e.target);
    if(ins.length){a.prices=Object.fromEntries(ins.map(i=>[i.dataset.cop,+i.value||0]));a.price=Object.values(a.prices).reduce((t,v)=>t+v,0)}else a.price=fd.price||a.price;
    for(const l of COS){const x=ST(l.sid);if(x&&(+x.qty||0)<l.qty){toast(`Only ${qfmt(+x.qty||0)} ${x.name} in stock`);return}}
    const before=stockAlerts().map(y=>y.id);const used=RS.list.filter(r=>ST(r.sid)&&+r.amt>0).map(r=>({sid:r.sid,amt:+r.amt}));
    for(const r of used){const x=ST(r.sid);x.qty=Math.max(0,Math.round(((+x.qty||0)-r.amt/unitOf(x).per)*10000)/10000);x.updated=TODAY;await DB.put('stock',{...x});await logStock(x,`−${amtFmt(r.amt,unitOf(x).u)} used on ${nameOf(a)} · now ${qfmt(x.qty)}`)}
    if(COS.length){const now=new Date(),lines=COS.map(l=>({sid:l.sid,name:l.name,qty:+l.qty,price:+l.price||0,cost:ST(l.sid)?+ST(l.sid).cost||0:0})),tot=lines.reduce((t,l)=>t+l.qty*l.price,0);
      const sale={id:uid(),no:saleNo(),date:a.date,time:String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),clientId:a.clientId||'',clientName:nameOf(a),lines,sub:tot,discount:0,total:tot,payment:fd.payment||'Cash',note:'',apptId:a.id};
      for(const l of lines){const x=ST(l.sid);if(!x)continue;x.qty=Math.max(0,Math.round(((+x.qty||0)-l.qty)*10000)/10000);x.updated=TODAY;await DB.put('stock',{...x});await logStock(x,`−${qfmt(l.qty)} sold to ${nameOf(a)} (${sale.no}) · now ${qfmt(x.qty)}`)}
      await DB.put('sales',sale);SALES.push(sale);a.saleId=sale.id}
    const soldIds=COS.map(l=>l.sid);COS=[];
    Object.assign(a,{status:'done',tip:fd.tip||'',payment:fd.payment||'',used});await putAppt(a,'Done · '+money2((+a.price||0)+(+a.tip||0))+(used.length?` · ${used.length} product${used.length>1?'s':''} taken out of stock`:''));
    const n=await checkShop([...used.map(r=>r.sid),...soldIds],'used');if(n)setTimeout(()=>toast(`🛒 ${n} product${n>1?'s':''} added to your shopping list`),2600);else alertToast(before);apptSheet(id)}});
document.addEventListener('change',e=>{const c=e.target.closest&&e.target.closest('[data-sson]');if(c){const r=c.closest('.ss-row');r.classList.toggle('on',c.checked);if(c.checked){const pi=$('[data-ssp]',r);if(!pi.value){const x=ST(c.dataset.sson);if(x&&+x.cost)pi.value=Math.ceil(+x.cost*2);setTimeout(()=>pi.focus(),50)}}}});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='csq'){e.preventDefault();$('#csres [data-cspick]')?.click();return}
  if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.rsizen!==undefined){e.preventDefault();setSizeFromRow(+e.target.dataset.rsizen);return}
  if(e.key==='Enter'&&e.target.id==='rq'){e.preventDefault();$('#rres [data-rpick]')?.click();return}
  if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.ramt!==undefined){e.preventDefault();e.target.blur();return}
  if(DPOP&&e.key==='Escape'){e.preventDefault();closeDatePop();return}
  if(e.key==='/'&&!SH&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&$('#gs-q')){e.preventDefault();$('#gs-q').focus();return}
  if(e.target.id==='gs-q'||e.target.closest?.('#gs-res')){const items=$$('#gs-res .gs-item'),i=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'&&items.length){e.preventDefault();items[Math.min(items.length-1,i+1)].focus();return}
    if(e.key==='ArrowUp'&&items.length){e.preventDefault();if(i<=0)$('#gs-q').focus();else items[i-1].focus();return}
    if(e.key==='Enter'&&e.target.id==='gs-q'&&items[0]){e.preventDefault();items[0].click();return}
    if(e.key==='Escape'){e.preventDefault();if($('#gs-q').value)hideGs(true);else $('#gs-q').blur();return}}
  if(OPEN_SEL){const opts=$$('.sel-opt',OPEN_SEL),i=opts.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();opts[Math.min(opts.length-1,i+1)].focus()}else if(e.key==='ArrowUp'){e.preventDefault();opts[Math.max(0,i-1)].focus()}
    else if(e.key==='Escape'){e.preventDefault();const s=OPEN_SEL;closeSel();$('.sel-btn',s).focus()}else if((e.key==='Enter'||e.key===' ')&&i>=0){e.preventDefault();pickSel(opts[i])}return}
  if(e.key==='Escape'){if($('.ask-wrap'))return;if(SH)closeSheet()}
});
addEventListener('resize',()=>{inkSeg();closeSel()});
addEventListener('scroll',()=>{if(DPOP)closeDatePop()},true);

/* ================= APPOINTMENTS ================= */
const SVC={'Cut':{p:55,d:45},'Blow-dry':{p:45,d:45},'Color':{p:120,d:120},'Balayage':{p:260,d:180},'Highlights':{p:200,d:150},'Toner':{p:45,d:30},'Multi-Protein':{p:150,d:90},'Nanoplasty':{p:350,d:240},'Treatment':{p:60,d:45}};
const STATUS={booked:'Booked',confirmed:'Confirmed',done:'Done',noshow:'No-show',cancelled:'Cancelled'};
const STATUS_HELP={booked:'Booked, not confirmed yet',confirmed:'She confirmed she is coming',done:'Finished and paid',noshow:'She didn’t come',cancelled:'Called off — leaves the calendar'};
const PHK=[['before','Before'],['after','After'],['target','Target'],['extra1','Extra 1'],['extra2','Extra 2']];const phName=k=>(PHK.find(x=>x[0]===k)||[,k])[1];
const nowMin=()=>new Date().getHours()*60+new Date().getMinutes();
const endOf=a=>a.start+a.duration;
const overlaps=(date,start,dur,ex)=>live().filter(a=>a.date===date&&a.id!==ex&&a.start<start+dur&&start<endOf(a));
const AP={view:'day',day:TODAY,wk0:null};
function weekStart(k){const d=dOf(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)}
const addDays=(k,n)=>{const d=dOf(k);d.setDate(d.getDate()+n);return iso(d)};
const stPill=a=>`<span class="st st-${a.status}">${a.status==='done'?IC.check:''}${STATUS[a.status]}</span>`;

function apptsPage(){
  if(!AP.wk0)AP.wk0=weekStart(AP.day);
  $('#app').innerHTML=`<main class="page sub-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Your schedule</div><h1>Appointments</h1></div>
    <button class="btn gold add press" data-new-appt>${IC.plus}<span>New appointment</span></button></header>
   <div class="tools rise" style="animation-delay:.05s"><div class="seg" id="ap-v">${[['day','Day'],['up','Upcoming'],['past','Past']].map(([k,l])=>`<button class="seg-b${AP.view===k?' on':''}" data-apv="${k}">${l}</button>`).join('')}<i class="seg-ink"></i></div></div>
   <div id="ap-body"></div>
  </main><button class="fab press" data-new-appt aria-label="New appointment">${IC.plus}</button>`;
  drawAppts();inkSeg('#ap-v');
}
function drawAppts(){const b=$('#ap-body');if(!b)return;
  if(AP.view==='day')b.innerHTML=dayView();else b.innerHTML=listView(AP.view==='past');
  if(AP.view==='day'){stripToWeek(false);const nl=$('.now-line');if(nl&&AP.day===TODAY)nl.scrollIntoView({block:'center'})}}
/* keep the strip still: show the week (Mon–Sun) of the chosen day, move only when that week is not already showing */
function stripToWeek(smooth){const st=$('.strip');if(!st)return;const cells=$$('.sd',st),mon=cells.find(c=>c.dataset.apday===weekStart(AP.day)),sel=cells.find(c=>c.dataset.apday===AP.day);if(!mon||!sel)return;
  const o=cells[0].offsetLeft,l=sel.offsetLeft-o,seen=l>=st.scrollLeft-1&&l+sel.offsetWidth<=st.scrollLeft+st.clientWidth+1;
  if(!smooth||!seen)st.scrollTo({left:mon.offsetLeft-o,behavior:smooth?'smooth':'auto'})}
function fcDraw(y,m){const box=$('#fc-in');if(!box)return;AP.fy=y;AP.fm=m;const first=new Date(y,m,1),st=new Date(first);st.setDate(1-((first.getDay()+6)%7));
  let cells='';for(let i=0;i<42;i++){const d=new Date(st);d.setDate(st.getDate()+i);const k=iso(d),out=d.getMonth()!==m;if(i===35&&out)break;const n=(byDate[k]||[]).length;
    cells+=`<button class="fcd${out?' out':''}${k===TODAY?' today':''}${k===AP.day?' sel':''}" data-fcday="${k}" aria-label="${d.toDateString()}${n?', '+n+' appointment'+(n>1?'s':''):''}"><b>${d.getDate()}</b><i class="sd-dots">${'<em></em>'.repeat(Math.min(n,3))}</i></button>`}
  box.innerHTML=`<div class="fc-h"><div class="fc-nav"><button class="nav-b" data-fcm="-1" aria-label="Previous month">${IC.prev}</button><b>${MONTHS[m]} <span>${y}</span></b><button class="nav-b" data-fcm="1" aria-label="Next month">${IC.next}</button></div><button class="cal-b on press" data-fullcal aria-label="Back to the week view">${IC.cal}<span>Week</span></button></div><div class="dow">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')}</div><div class="fc-g">${cells}</div>`}
function fcToggle(open){const fc=$('#fullcal'),b=$('[data-fullcal]');if(!fc)return;open=open??!fc.classList.contains('open');
  if(open){const d=dOf(AP.day);fcDraw(d.getFullYear(),d.getMonth())}fc.classList.toggle('open',open);$('.strip-card').classList.toggle('fc-open',open);b&&b.setAttribute('aria-expanded',open)}
function pickApDay(k){AP.day=k;const inStrip=k>=AP.wk0&&k<addDays(AP.wk0,14)&&$('.strip');
  if(!inStrip){AP.wk0=weekStart(k);return drawAppts()}
  $$('.strip .sd').forEach(c=>c.classList.toggle('on',c.dataset.apday===k));stripToWeek(true);
  const tmp=document.createElement('div');tmp.innerHTML=dayView();
  for(const sel of ['.strip-head','.day-sum','.tl-card']){const nw=$(sel,tmp),old=$(sel);if(!nw||!old)continue;nw.classList.remove('rise');if(sel==='.strip-head'){old.innerHTML=nw.innerHTML}else{nw.classList.add('swap');old.replaceWith(nw)}}
  const nl=$('.now-line');if(nl&&k===TODAY)nl.scrollIntoView({block:'center',behavior:'smooth'})}
function dayView(){
  let strip='';for(let i=0;i<14;i++){const k=addDays(AP.wk0,i),d=dOf(k),n=(byDate[k]||[]).length;
    strip+=`<button class="sd${k===AP.day?' on':''}${k===TODAY?' today':''}" data-apday="${k}"><span>${d.toLocaleDateString('en-CA',{weekday:'short'}).slice(0,2)}</span><b>${d.getDate()}</b><i class="sd-dots">${'<em></em>'.repeat(Math.min(n,3))}</i></button>`}
  const list=byDate[AP.day]||[],tot=list.reduce((s,a)=>s+a.duration,0),inc=list.reduce((s,a)=>s+(+a.price||0),0);
  const lo=Math.min(8*60,...list.map(a=>Math.floor(a.start/60)*60)),hi=Math.max(20*60,...list.map(a=>Math.ceil(endOf(a)/60)*60)),PX=1.4;
  // columns for overlaps
  const cols=[];list.forEach(a=>{let c=0;while(cols[c]&&cols[c]>a.start)c++;cols[c]=endOf(a);a._c=c});const nc=Math.max(1,cols.length);
  let hours='';for(let m=lo;m<=hi;m+=60)hours+=`<div class="hr" style="top:${(m-lo)*PX}px"><span>${thm(m)}<small>${m>=720?'PM':'AM'}</small></span></div>`;
  const blocks=list.map((a,i)=>{const c=C(a.clientId),h=Math.max(a.duration*PX-4,30);return `<button class="blk st-${a.status}${h<60?' short':''} rise" style="animation-delay:${i*.05}s;top:${(a.start-lo)*PX+2}px;height:${h}px;left:calc(${a._c}*(100% / ${nc}) + 2px);width:calc(100% / ${nc} - 6px)" data-appt="${a.id}">
     <span class="blk-top">${h>60?avatar(c,'sm'):''}<span class="blk-n nm-link" data-client="${a.clientId}">${esc(nameOf(a))}</span>${a.status==='done'?`<span class="blk-ok">${IC.check}</span>`:''}</span>
     ${h>60?`<span class="blk-s">${a.services.map(esc).join(' + ')}</span>`:`<span class="blk-s">${tplain(a.start)} · ${a.services.map(esc).join(' + ')}</span>`}${h>90?`<span class="blk-t">${tplain(a.start)} – ${tplain(endOf(a))}</span>`:''}</button>`}).join('');
  const now=AP.day===TODAY&&nowMin()>=lo&&nowMin()<=hi?`<div class="now-line" style="top:${(nowMin()-lo)*PX}px"><i></i></div>`:'';
  const d=dOf(AP.day),n=Math.round((d-today)/864e5);
  return `<section class="glass strip-card rise" style="animation-delay:.08s"><div class="strip-head"><button class="nav-b" data-apwk="-7" aria-label="Previous week">${IC.prev}</button>
     <div class="strip-title">${MONTHS[dOf(addDays(AP.wk0,3)).getMonth()]} ${dOf(addDays(AP.wk0,3)).getFullYear()}</div>${AP.day!==TODAY?'<button class="today-b" data-apday="'+TODAY+'">Today</button>':''}<button class="cal-b press" data-fullcal aria-label="Full calendar" aria-expanded="false">${IC.cal}<span>Month</span></button><button class="nav-b" data-apwk="7" aria-label="Next week">${IC.next}</button></div>
     <div class="fullcal" id="fullcal"><div class="fc-in" id="fc-in"></div></div><div class="strip">${strip}</div></section>
   <div class="day-sum rise" style="animation-delay:.12s"><h2>${n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':d.toLocaleDateString('en-CA',{weekday:'long'})}<span>${d.toLocaleDateString('en-CA',{month:'long',day:'numeric'})}</span></h2>
     ${list.length?`<div class="pills"><span class="pill"><b>${list.length}</b> appointment${list.length>1?'s':''}</span><span class="pill"><b>${dfmt(tot)}</b> booked</span><span class="pill"><b>${money(inc)}</b></span></div>`:'<div class="pills"><span class="pill">Free day · tap the timeline to book</span></div>'}</div>
   <section class="glass tl-card rise" style="animation-delay:.16s"><div class="tline" data-lo="${lo}" data-px="${PX}" style="height:${(hi-lo)*PX+10}px">${hours}<div class="blks">${blocks}</div>${now}</div></section>`;
}
function listView(past){
  const all=APPTS.filter(a=>past?(a.date<TODAY||(a.date===TODAY&&endOf(a)<=nowMin())):(a.date>TODAY||(a.date===TODAY&&endOf(a)>nowMin()))).filter(a=>past||a.status!=='cancelled')
    .sort((a,b)=>past?(b.date.localeCompare(a.date)||b.start-a.start):(a.date.localeCompare(b.date)||a.start-b.start)).slice(0,120);
  if(!all.length)return `<section class="glass list-card rise"><div class="empty"><div class="em">${past?'No past appointments':'Nothing booked yet'}</div>${past?'':'Tap “New appointment” to book one.'}</div></section>`;
  let h='',D0='';all.forEach((a,i)=>{if(a.date!==D0){D0=a.date;const n=Math.round((dOf(a.date)-today)/864e5);h+=`<div class="letter">${n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':''}${Math.abs(n)<=1?' · ':''}${dOf(a.date).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'})}</div>`}
    const c=C(a.clientId);h+=`<button class="arow rise${a.status==='cancelled'||a.status==='noshow'?' cx':''}" style="animation-delay:${Math.min(i,14)*.025}s" data-appt="${a.id}"><span class="ar-t"><b>${thm(a.start)}</b><small>${a.start>=720?'PM':'AM'}</small></span>${avatar(c)}<span class="cmain"><span class="cname nm-link" data-client="${a.clientId}">${esc(nameOf(a))}</span><span class="csub">${a.services.map(esc).join(' + ')} · ${dfmt(a.duration)}</span></span><span class="ar-r">${stPill(a)}<small>${money(+a.price||0)}</small></span></button>`});
  return `<section class="glass list-card rise">${h}</section>`;
}

/* ---------- details panel ---------- */
function apptSheet(id){const a=A(id);if(!a)return;const c=C(a.clientId),past=a.date<TODAY||(a.date===TODAY&&a.start<=nowMin());
  const slot=([k,l])=>{const p=(a.photos||[]).find(x=>x.kind===k);return `<div class="slot"><div class="slot-n">${l}</div>${p?`<button class="ph-t press" data-lb="${a.id}|${p.id}"><img src="${p.data}" alt="${l}"></button>`:(PHBUSY.has(a.id+'|'+k)?`<button class="ph-add press busy" data-addph="${a.id}|${k}" aria-label="Adding ${l} photo"><i class="ph-spin"></i><span>Adding…</span></button>`:`<button class="ph-add press" data-addph="${a.id}|${k}" aria-label="Add ${l} photo">${IC.camera}</button>`)}</div>`};
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${dayWord(a.date)}${Math.abs(Math.round((dOf(a.date)-today)/864e5))>1?'':' · '+dOf(a.date).toLocaleDateString('en-CA',{month:'short',day:'numeric'})}</div><h2>${tplain(a.start)} – ${tplain(endOf(a))}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll ad">
   <button class="ad-client press" data-client="${a.clientId}">${avatar(c,'lg')}<span class="cmain"><span class="cname">${esc(nameOf(a))}</span><span class="csub">${c&&c.phone?esc(phoneFmt(c.phone))+' · ':''}<span class="nm-go">Open her profile</span></span></span><span class="cchev">${IC.next}</span></button>
   <div class="ad-box"><div class="k">Status</div><div class="stats">${Object.keys(STATUS).map(k=>`<button class="stb st-${k}${a.status===k?' on':''} press" data-setst="${a.id}|${k}">${a.status===k?IC.check:''}${STATUS[k]}</button>`).join('')}</div><p class="muted st-help">${STATUS_HELP[a.status]}</p>
    ${(a.moves||[]).length?`<div class="moves">${a.moves.slice(-3).map(m=>`<span>↻ Moved from ${shortD(m.date)} ${tplain(m.start)}</span>`).join('')}</div>`:''}</div>
   <div class="ad-grid"><div><div class="k">Services</div><div class="svcs">${a.services.map(s=>`<span class="svc">${esc(s)}${a.prices&&a.prices[s]!=null?` · ${money(+a.prices[s])}`:''}</span>`).join('')}</div></div>
    <div><div class="k">Duration</div><div class="v">${dfmt(a.duration)}</div></div><div><div class="k">${a.status==='done'?'Paid':'Price'}</div><div class="v">${money2(+a.price||0)}${a.tip?`<small> + ${money2(+a.tip)} tip</small>`:''}</div></div>${a.payment?`<div><div class="k">Payment</div><div class="v sm">${esc(a.payment)}</div></div>`:''}</div>
   <div class="ad-box"><div class="k">Formula</div>${a.formula?`<p class="notes">${esc(a.formula)}</p>`:'<p class="muted">No formula written. Tap Edit to add it.</p>'}</div>
   ${(()=>{const l=(a.status==='done'?a.used:a.reserve)||[];if(!l.length)return '';return `<div class="ad-box"><div class="k">${a.status==='done'?'Products used':'Reserved products'}</div><div class="prods">${l.map(r=>{const x=ST(r.sid);if(!x)return '';const {u}=unitOf(x);return `<button class="prod press" data-stopen="${x.id}" title="Open ${esc(x.name)}">${stIcon(x)}<span>${esc(x.name)}</span><b>${amtFmt(r.amt,u)}</b><i class="pchev">${IC.next}</i></button>`}).join('')}</div></div>`})()}
   ${(()=>{const sl=a.saleId&&SALES.find(x=>x.id===a.saleId);if(!sl)return '';return `<div class="ad-box"><div class="k">Products she bought</div><button class="prod press" data-saleopen="${sl.id}">${IC.cart}<span>${esc(sl.lines.map(l=>l.name+(l.qty!==1?' × '+qfmt(l.qty):'')).join(', '))}</span><b>${money2(sl.total)}</b><i class="pchev">${IC.next}</i></button></div>`})()}
   ${a.notes?`<div class="ad-box"><div class="k">Notes</div><p class="notes">${esc(a.notes)}</p></div>`:''}
   <div class="ad-box"><div class="ph"><div class="k">Photos</div><span class="muted">${(a.photos||[]).length} / 5</span></div><div class="ph5">${PHK.map(slot).join('')}</div></div>
   <div id="co"></div>
   <div class="ad-acts">
    ${a.status==='booked'?`<button class="btn ink press" data-confirm="${a.id}">${IC.check}<span>Confirmed with her</span></button>`:''}
    ${a.status==='booked'||a.status==='confirmed'?`<button class="btn gold press" data-checkout="${a.id}"><span>Check out</span></button>`:''}
    ${a.status!=='done'?`<button class="btn ghost press" data-resched="${a.id}">${IC.cal}<span>Reschedule</span></button>`:''}
    <button class="btn ghost press" data-edit-appt="${a.id}">${IC.edit}<span>Edit</span></button>
    ${a.status!=='cancelled'&&a.status!=='noshow'?`<button class="btn ${a.status==='done'?'gold':'ghost'} press inv-b" data-invoice="${a.id}">${IC.receipt}<span>${a.status==='done'?'Receipt · print or send':'Invoice · print or send'}</span></button>`:''}
   </div>
   <button class="del press" data-del-appt="${a.id}">${IC.trash}<span>Delete appointment</span></button>
  </div>`,{label:'Appointment',wide:true});
}
function coSums(){const f=$('#cof');if(!f)return;const ins=$$('[data-cop]',f),sub=ins.length?ins.reduce((t,i)=>t+(+i.value||0),0):(+(f.price&&f.price.value)||0),tip=+(f.tip.value)||0;
  const prod=coProd(),a=$('#cosub'),b=$('#cotot'),pr=$('#coprodr');if(a)a.textContent=money2(sub);if(pr){pr.hidden=!prod;$('#coprod').textContent=money2(prod)}if(b)b.textContent=money2(sub+tip+prod)}
let COS=[];const coProd=()=>COS.reduce((t,l)=>t+(+l.qty||0)*(+l.price||0),0);
function drawCoSold(){const box=$('#cosold');if(!box)return;
  box.innerHTML=`${COS.map((l,i)=>{const x=ST(l.sid);return `<div class="rrow cs-row" data-csi="${i}">${x?stIcon(x):'<span class="sw ic-sw">?</span>'}<div class="rmain"><b>${esc(x?x.name:l.name)}</b><small class="rinfo${x&&(+x.qty||0)<l.qty?' bad':''}">${x?`${qfmt(+x.qty||0)} in stock`:''}</small></div>
    <div class="qty sm"><button type="button" class="qb press" data-csq="${i}|-1" aria-label="One less">${IC.minus}</button><b class="qn">${qfmt(l.qty)}</b><button type="button" class="qb press" data-csq="${i}|1" aria-label="One more">${IC.plus}</button></div>
    <label class="ramt cs-p"><span>$</span><input type="number" inputmode="decimal" step="any" min="0" data-csp="${i}" value="${esc(l.price)}" aria-label="Price each"></label>
    <button type="button" class="rx press" data-csx="${i}" aria-label="Remove">${IC.close}</button></div>`}).join('')}
  <div class="cssearch" hidden><label class="search glass">${IC.search}<input id="csq" type="search" placeholder="Search your Shop…" autocomplete="off" aria-label="Search your Shop"></label><div id="csres"></div></div>
  <button type="button" class="btn glassy press radd" data-csadd>${IC.plus}<span>Add a product she bought</span></button>`;coSums()}
function drawCsRes(){const box=$('#csres');if(!box)return;const q=fold(($('#csq')||{}).value||'').trim(),taken=new Set(COS.map(l=>l.sid)),all=forSale();
  if(!all.length){box.innerHTML='<p class="muted">Nothing in your Shop yet. Add products in Stock → Retail.</p>';return}
  const l=all.filter(x=>!taken.has(x.id)&&(!q||fold([x.name,x.brand].join(' ')).includes(q))).sort((a,b)=>(b.cat==='retail')-(a.cat==='retail')||a.name.localeCompare(b.name)).slice(0,8);
  box.innerHTML=l.length?l.map(x=>`<button type="button" class="rres-i press" data-cspick="${x.id}">${stIcon(x)}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">${money2(+x.sell)} · ${qfmt(+x.qty||0)} in stock</span></span>${IC.plus}</button>`).join(''):'<p class="muted">No product found.</p>'}
function checkoutHTML(a){const pr=a.prices||{},sv=a.services||[];
  const rows=sv.length?`<div class="flabel">Final price for each service · change it if needed</div>${sv.map(k=>{const v=pr[k]!=null?pr[k]:(SVC[k]?SVC[k].p:0);return `<label class="sp"><span class="sp-n">${esc(k)}${SVC[k]?`<small>starts from ${money(SVC[k].p)}</small>`:''}</span><span class="sp-in"><b>$</b><input type="number" inputmode="decimal" step="any" min="0" data-cop="${esc(k)}" value="${esc(v)}" aria-label="${esc(k)} price"></span></label>`}).join('')}`
    :fld('price','Price charged $',a.price,'number','inputmode="decimal" step="any"');
  const sub=sv.length?sv.reduce((t,k)=>t+(+(pr[k]!=null?pr[k]:(SVC[k]?SVC[k].p:0))||0),0):(+a.price||0);
  return `<form class="co glass rise" id="cof"><h3>Check out</h3>
  ${rows}${sv.length?`<div class="sp-tot"><span>Services</span><b id="cosub">${money2(sub)}</b></div>`:''}
  ${fld('tip','Tip $',a.tip,'number','inputmode="decimal" step="any"')}
  <div class="sp-tot" id="coprodr" hidden><span>Products she bought</span><b id="coprod">$0.00</b></div>
  <div class="sp-tot grand"><span>Total</span><b id="cotot">${money2(sub+(+a.tip||0))}</b></div>
  <div class="flabel">Payment</div>${chips('payment',['E-transfer','Cash','Card'],a.payment||'E-transfer')}
  <div class="rsv-box co-used"><div class="flabel rsv-t">Products used <span>· confirm the amounts. They come out of your stock. Not shown on the invoice.</span></div><div id="rsv"></div></div>
  <div class="rsv-box co-sold"><div class="flabel rsv-t">Products she bought <span>· from your Shop. They come out of your stock and show on her receipt.</span></div><div id="cosold"></div></div>
  <div class="form-btns inline"><button type="button" class="btn ghost press" data-co-x>Not now</button><button type="submit" class="btn gold press">${IC.check}<span>Mark as done</span></button></div></form>`}

/* ---------- new / edit form ---------- */
let AF=null;
const SLOTS=[];for(let m=7*60;m<=21*60;m+=15)SLOTS.push(m);
function initPrices(a){if(a.prices)return {...a.prices};const o={};a.services.forEach(k=>o[k]=SVC[k]?SVC[k].p:0);
  if(a.price!==''&&a.price!=null&&a.services.length){const sum=a.services.reduce((t,k)=>t+o[k],0),last=a.services[a.services.length-1];o[last]=Math.max(0,o[last]+(+a.price-sum))}return o}
function apptForm(id,preset={},resched=false,restore=null){
  let a=id?{...A(id)}:{clientId:'',date:AP.day||TODAY,start:10*60,duration:0,services:[],price:'',status:'booked',formula:'',notes:'',photos:[],...preset};
  if(restore)a={...a,...restore.vals,clientId:restore.AF.clientId,services:restore.AF.services,date:restore.AF.date,start:restore.AF.start};
  AF=restore?{...restore.AF}:{id,clientId:a.clientId,newName:'',date:a.date,start:a.start,duration:a.duration,services:[...a.services],prices:initPrices(a),durTouched:!!id,resched,leadId:a.leadId||'',reserve:(a.reserve||[]).map(r=>({...r}))};
  const sh=openSheet(`<div class="sheet-head"><div><div class="eyebrow">${resched?'Reschedule':id?'Edit appointment':'New appointment'}</div><h2>${id?esc(nameOf(a)):'Book a client'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="af" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">Client</div><div id="cpick"></div></div>
   <div class="fgroup"><div class="ftitle ft-row">Services<button type="button" class="link sm" data-go-services>Edit services & prices</button></div><div class="flabel">Tap one or more</div><div class="chips multi" id="svcs">${[...Object.keys(SVC),...a.services.filter(x=>!SVC[x])].map(k=>`<button type="button" class="chip${a.services.includes(k)?' on':''}" data-svc="${esc(k)}">${esc(k)}${SVC[k]?`<small class="from">from ${money(SVC[k].p)}</small>`:''}</button>`).join('')}</div><div id="sprices"></div></div>
   <div class="fgroup"><div class="ftitle">When</div>
    <div class="two"><div class="sel dsel has" id="dsel"><button type="button" class="sel-btn" data-dp-open><span class="sel-lab">Date</span><span class="sel-val" id="dval"></span><span class="sel-chev">${IC.cal}</span></button><div class="sel-pop dp" id="dp"></div></div>
     <div id="tsel"></div></div>
    <div class="dur"><div><div class="flabel">How long</div><div class="dur-v" id="durv"></div></div><div class="step"><button type="button" class="press" data-dur="-15" aria-label="15 minutes less">−</button><button type="button" class="press" data-dur="15" aria-label="15 minutes more">+</button></div></div>
    <div class="hint" id="clash"></div></div>
   <div class="fgroup"><div class="ftitle">Status</div>
    ${id&&!['booked','confirmed'].includes(a.status)?`<input type="hidden" name="status" value="${a.status}">`:chips('status',['booked','confirmed'],a.status==='confirmed'?'confirmed':'booked').replace(/>booked</,'>Booked<').replace(/>confirmed</,'>Confirmed<')}</div>
   <div class="fgroup"><div class="ftitle">Formulas</div>${area('formula','Write the formula',a.formula,5)}<div class="fhint">One line per bowl, e.g. Igora Royal 7-1 30g + 6% 30ml</div>
    <div class="rsv-box"><div class="flabel rsv-t">Reserve products <span>· set aside from your stock for this appointment</span></div><div id="rsv"></div></div></div>
   <div class="fgroup"><div class="ftitle">Notes</div>${area('notes','Notes for this appointment',a.notes,3)}</div>
   <div class="form-err" id="aerr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${id?'Save changes':'Book it'}</button></div>
  </form>`,{label:id?'Edit appointment':'New appointment',wide:true});
  RS={list:AF.reserve||(AF.reserve=[]),except:AF.id||'',mode:'book'};drawPick();drawWhen();drawPrices();drawRsv();
  if(resched)setTimeout(()=>{$('#dsel')?.closest('.fgroup').scrollIntoView({block:'start',behavior:'smooth'});$('#dsel')?.closest('.fgroup').classList.add('glow')},420);
  if(!id&&!a.clientId)setTimeout(()=>$('#cq')?.focus({preventScroll:true}),420);
}
function drawPick(){const box=$('#cpick');if(!box)return;const c=C(AF.clientId);
  const ld=!c&&AF.leadId?L(AF.leadId):null;if(ld){box.innerHTML=`<div class="picked rise">${avatar(ld)}<span class="cmain"><span class="cname">${esc(ld.name)}</span><span class="csub">Lead · becomes a client when you book</span></span><button type="button" class="link" data-unpick>Change</button></div>`;return}
  if(c||AF.newName){box.innerHTML=`<div class="picked rise">${avatar(c||{name:AF.newName})}<span class="cmain"><span class="cname">${esc(c?c.name:AF.newName)}</span><span class="csub">${c?(c.phone?esc(phoneFmt(c.phone)):'Client'):'New client · saved with this appointment'}</span></span><button type="button" class="link" data-unpick>Change</button></div>`;return}
  box.innerHTML=`<div class="cpick-row"><label class="search cs">${IC.search}<input id="cq" placeholder="Type her name or phone" autocomplete="off"></label><button type="button" class="btn ink press newc" data-new-from-book>${IC.plus}<span>New client</span></button></div><div class="sugg" id="sugg"></div>`}
function drawSugg(q){const box=$('#sugg');if(!box)return;q=q.trim();const ql=q.toLowerCase(),qd=digits(q);
  if(!q){box.innerHTML='';return}
  const hits=CLIENTS.filter(c=>(c.name+' '+(c.nickname||'')).toLowerCase().includes(ql)||(qd.length>=3&&digits(c.phone).includes(qd))).slice(0,6);
  const lh=LEADS.filter(x=>fold(x.name).includes(fold(q))||(qd.length>=3&&digits(x.phone).includes(qd))).slice(0,3);
  box.innerHTML=lh.map(x=>`<button type="button" class="sg rise" data-pick-lead="${x.id}">${avatar(x,'sm')}<span class="cname">${esc(x.name)}</span><span class="csub">Lead</span></button>`).join('')+hits.map((c,i)=>`<button type="button" class="sg rise" style="animation-delay:${i*.03}s" data-pick="${c.id}">${avatar(c,'sm')}<span class="cname">${esc(c.name)}</span><span class="csub">${c.phone?esc(phoneFmt(c.phone)):''}</span></button>`).join('')+
   (qd.length<3&&!CLIENTS.some(c=>c.name.toLowerCase()===ql)?`<button type="button" class="sg new rise" data-new-from-book="${esc(q)}"><span class="av sm">${IC.plus}</span><span class="cname">Add “${esc(q)}” as a new client</span><span class="csub">opens her profile form</span></button>`:'')}
function drawPrices(){const box=$('#sprices');if(!box)return;AF.services.forEach(k=>{if(AF.prices[k]===undefined)AF.prices[k]=SVC[k]?SVC[k].p:0});
  if(!AF.services.length){box.innerHTML='';return}
  box.innerHTML=`<div class="sp-card rise"><div class="flabel">Price for each service</div>${AF.services.map(k=>`<label class="sp"><span class="sp-n">${esc(k)}${SVC[k]?`<small>starts from ${money(SVC[k].p)}</small>`:''}</span><span class="sp-in"><b>$</b><input type="number" inputmode="decimal" step="any" min="0" data-sp="${esc(k)}" value="${AF.prices[k]}" aria-label="${esc(k)} price"></span></label>`).join('')}<div class="sp-tot"><span>Total</span><b id="sptot">${money(spTotal())}</b></div></div>`}
const spTotal=()=>AF.services.reduce((t,k)=>t+(+AF.prices[k]||0),0);
function svcTotals(){return AF.services.reduce((t,k)=>({p:t.p+(SVC[k]?SVC[k].p:0),d:t.d+(SVC[k]?SVC[k].d:0)}),{p:0,d:0})}
function drawWhen(){if(!$('#af'))return;
  $('#dval').textContent=dOf(AF.date).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'});
  const busy={};(byDate[AF.date]||[]).filter(a=>a.id!==AF.id).forEach(a=>{for(const m of SLOTS)if(m>=a.start&&m<endOf(a))busy[m]=nameOf(a)});
  const opts=SLOTS.map(m=>[String(m),tplain(m)+(busy[m]?' · '+busy[m].split(' ')[0]:'')]);
  $('#tsel').innerHTML=selHTML('start','Time',opts,String(AF.start));
  $$('#tsel .sel-opt').forEach(o=>{if(busy[+o.dataset.v])o.classList.add('busy')});
  if(!AF.durTouched){const t=svcTotals();AF.duration=t.d||AF.duration||60}
  $('#durv').innerHTML=`${dfmt(AF.duration)}<small> · ends ${tplain(AF.start+AF.duration)}</small>`;
  const cl=overlaps(AF.date,AF.start,AF.duration,AF.id);$('#clash').innerHTML=cl.length?`Overlaps with <b>${esc(nameOf(cl[0]))}</b> at ${tplain(cl[0].start)}`:'';
}
function dpDraw(y,m){const dp=$('#dp');if(!dp)return;dp.dataset.y=y;dp.dataset.m=m;const first=new Date(y,m,1),st=new Date(first);st.setDate(1-((first.getDay()+6)%7));
  let cells='';for(let i=0;i<42;i++){const d=new Date(st);d.setDate(st.getDate()+i);const k=iso(d),out=d.getMonth()!==m;if(i===35&&out)break;const n=(byDate[k]||[]).length;
    cells+=`<button type="button" class="dpd${out?' out':''}${k===TODAY?' today':''}${k===AF.date?' sel':''}" data-dp="${k}"><b>${d.getDate()}</b>${n?'<i></i>':''}</button>`}
  dp.innerHTML=`<div class="dp-h"><button type="button" class="nav-b" data-dpm="-1">${IC.prev}</button><b>${MONTHS[m]} ${y}</b><button type="button" class="nav-b" data-dpm="1">${IC.next}</button></div><div class="dow">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="dp-g">${cells}</div>`}
async function saveAppt(f){
  const fd=Object.fromEntries(new FormData(f));const err=m=>{$('#aerr').textContent=m;return false};
  if(!AF.clientId&&!AF.newName&&!(AF.leadId&&L(AF.leadId)))return err('Choose a client first.');
  if(!AF.services.length)return err('Pick at least one service.');
  let cid=AF.clientId,wasLead='';
  if(!cid&&AF.leadId&&L(AF.leadId)){wasLead=L(AF.leadId).name;cid=await leadToClient(AF.leadId)}
  if(!cid){cid=uid();await DB.put('clients',{id:cid,name:AF.newName.replace(/\s+/g,' ').trim(),nickname:'',phone:'',email:'',source:'',referredBy:'',hairLength:'',texture:'',natural:'',target:'',language:'',allergies:'',notes:'',photo:'',createdAt:TODAY});await loadClients()}
  const old=AF.id?A(AF.id):null;
  const rec={...(old||{photos:[],payment:'',tip:'',createdAt:TODAY}),id:AF.id||uid(),clientId:cid,date:AF.date,start:AF.start,duration:AF.duration,services:AF.services,prices:Object.fromEntries(AF.services.map(k=>[k,+AF.prices[k]||0])),price:spTotal(),status:fd.status||'booked',formula:(fd.formula||'').trim(),notes:(fd.notes||'').trim(),reserve:(AF.reserve||[]).filter(r=>r.sid&&ST(r.sid)&&+r.amt>0).map(r=>({sid:r.sid,amt:+r.amt}))};
  if(old&&(old.date!==rec.date||old.start!==rec.start)){rec.moves=[...(old.moves||[]),{date:old.date,start:old.start,on:TODAY}];if(rec.status==='noshow'||rec.status==='cancelled')rec.status='booked'}
  await DB.put('appts',rec);await loadAppts();const shopN=BOOKED(rec)?await checkShop(rec.reserve.map(r=>r.sid)):0;closeSheet();if(shopN)setTimeout(()=>toast(`🛒 ${shopN} product${shopN>1?'s':''} added to your shopping list`),2600);if(wasLead)toast(`Booked · ${wasLead} is now a client`);else toast(AF.resched&&old&&(old.date!==rec.date||old.start!==rec.start)?`Moved to ${dOf(rec.date).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'})} ${tplain(rec.start)}`:AF.id?'Saved':`Booked · ${dOf(rec.date).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'})} ${tplain(rec.start)}`);
  AP.day=rec.date;AP.wk0=weekStart(rec.date);setTimeout(refresh,120);
}
async function undoDone(a){for(const r of a.used||[]){const x=ST(r.sid);if(!x)continue;x.qty=Math.round(((+x.qty||0)+(+r.amt||0)/unitOf(x).per)*10000)/10000;x.updated=TODAY;await DB.put('stock',{...x});await logStock(x,`+${amtFmt(+r.amt,unitOf(x).u)} back from undone check-out (${nameOf(a)}) · now ${qfmt(x.qty)}`)}
  if((a.used||[]).length)a.lastUsed=a.used;a.used=[];a.tip='';a.payment='';a.status='booked'}
async function putAppt(a,msg){await DB.put('appts',a);await loadAppts();if(msg)toast(msg);refresh()}
function refresh(){({home,clients:clientsPage,client:profilePage,appts:apptsPage,leads:leadsPage,services:servicesPage,settings:settingsPage,history:histPage,reports:reportsPage,display:displayPage,backup:backupPage,security:securityPage,online:onlinePage,stock:stockPage,shop:shopPage,money:moneyPage,sell:sellPage,catalog:catalogPage}[R.view]||home)()}
/* before/after photos: the input stays in the page until the pick arrives (iPhone can drop it otherwise); saves wait in line so none is lost */
const PHBUSY=new Set();let PHQ=Promise.resolve();
function phSlotBusy(aid,kind,on){const k=aid+'|'+kind;on?PHBUSY.add(k):PHBUSY.delete(k);const b=$(`[data-addph="${k}"]`);if(b){b.classList.toggle('busy',on);b.innerHTML=on?'<i class="ph-spin"></i><span>Adding…</span>':IC.camera}}
function pickVisitPhoto(aid,kind){const i=document.createElement('input');i.type='file';i.accept='image/*';i.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';document.body.appendChild(i);
  const gone=()=>setTimeout(()=>i.remove(),1000);i.addEventListener('cancel',gone);
  i.onchange=()=>{const f=i.files&&i.files[0];gone();if(!f)return;phSlotBusy(aid,kind,true);
    const dataP=readVisitPhoto(f);
    PHQ=PHQ.then(async()=>{try{const data=await dataP,a=A(aid);if(!a)return;a.photos=(a.photos||[]).filter(p=>p.kind!==kind);a.photos.push({id:uid(),kind,data});PHBUSY.delete(aid+'|'+kind);await putAppt(a,phName(kind)+' photo saved');
      if($(`.ad [data-addph^="${aid}|"],.ad [data-lb^="${aid}|"]`)){const sc=$('.sheet-scroll.ad'),y=sc?sc.scrollTop:0;apptSheet(aid);const s2=$('.sheet-scroll.ad');if(s2)s2.scrollTop=y}}
     catch{phSlotBusy(aid,kind,false);toast('Could not read that photo · try again')}})};
  i.click()}
function readVisitPhoto(file){return new Promise((ok,no)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85))};img.onerror=()=>{URL.revokeObjectURL(u);no()};img.src=u})}
function lightbox(aid,pid){const a=A(aid),p=(a.photos||[]).find(x=>x.id===pid);if(!p)return;const w=document.createElement('div');w.className='lb';
  w.innerHTML=`<img src="${p.data}" alt=""><div class="lb-bar"><span>${phName(p.kind)} · ${esc(nameOf(a))} · ${shortD(a.date)}</span><button class="round" data-lbdel aria-label="Delete photo">${IC.trash}</button><button class="round" data-lbx aria-label="Close">${IC.close}</button></div>`;
  document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add('on'));const close=()=>{w.classList.remove('on');setTimeout(()=>w.remove(),350)};
  w.addEventListener('click',async e=>{if(e.target.closest('[data-lbdel]')){if(await ask('Delete this photo?','It will be removed from this visit.','Delete',true)){a.photos=a.photos.filter(x=>x.id!==pid);await putAppt(a,'Photo deleted');close();apptSheet(aid)}}else if(e.target.closest('[data-lbx]')||e.target===w||e.target.tagName==='IMG')close()})}

/* ================= LEADS ================= */
let LEADS=[];const L=id=>LEADS.find(x=>x.id===id);
const LSTATUS={new:'New',contacted:'Contacted',interested:'Interested',lost:'Not interested'};
const LHELP={new:'Not contacted yet',contacted:'You talked to her',interested:'She wants to book',lost:'Not interested — kept for later'};
const FU_METHODS=['Call','Text','Instagram','Email','In person'];
const NEXT_OPTS=[['0','Today'],['1','Tomorrow'],['3','In 3 days'],['7','In 1 week'],['14','In 2 weeks'],['','No reminder']];
async function loadLeads(){LEADS=await DB.all('leads')}
async function seedLeads(){if(await DB.get('meta','seededLeads'))return;
  const rows=[['Rania Khoury','5145550142','Instagram',['Balayage'],'Saw the blonde reel, asked about price for long hair.','new',0,[]],
    ['Mélanie Côté','4385550178','Google',['Nanoplasty'],'Frizzy thick hair, wants smooth for summer.','contacted',2,[[-3,'Call','Explained nanoplasty, she will check her schedule.']]],
    ['Ioana Pop','5145550111','Friend of mine',['Color','Cut'],'Romanian, prefers Saturdays.','interested',-1,[[-6,'Text','Sent prices.'],[-2,'Instagram','Asked for a Saturday in January.']]],
    ['Jessica Tran','4505550190','TikTok',['Highlights'],'','lost',null,[[-12,'Text','Too far for her, maybe later.']]]];
  for(const [i,[name,phone,source,interest,notes,status,next,fus]] of rows.entries())await DB.put('leads',{id:'l'+i,name,phone,email:'',source,interest,notes,status,next:next===null?'':addDays(TODAY,next),
    followups:fus.map(([d,method,note],j)=>({id:'f'+i+j,date:addDays(TODAY,d),method,note})),createdAt:addDays(TODAY,-14+i),demo:true});
  await DB.put('meta',{k:'seededLeads',v:true})}
const openLeads=()=>LEADS.filter(l=>l.status!=='lost');
const dueLeads=()=>openLeads().filter(l=>l.next&&l.next<=TODAY);
function dueTag(l){if(!l.next||l.status==='lost')return '';const n=Math.round((dOf(l.next)-today)/864e5);
  return `<span class="due ${n<0?'late':n===0?'today':''}">${n<0?`Late ${-n} d`:n===0?'Today':n===1?'Tomorrow':shortD(l.next)}</span>`}
const LF={q:'',f:'all'};
function leadsPage(){
  $('#app').innerHTML=`<main class="page sub-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Possible clients</div><h1>Leads <span class="n">${openLeads().length}</span></h1></div>
    <button class="btn gold add press" data-new-lead>${IC.plus}<span>New lead</span></button></header>
   <div class="tools rise" style="animation-delay:.05s"><label class="search glass">${IC.search}<input id="ld-q" type="search" placeholder="Search name, phone or notes" value="${esc(LF.q)}" autocomplete="off"></label>
    <div class="seg" id="ld-f">${[['all','All'],['due','Follow up'],['interested','Interested'],['lost','Not interested']].map(([k,l])=>`<button class="seg-b${LF.f===k?' on':''}" data-lf="${k}">${l}${k==='due'&&dueLeads().length?` <b class="seg-n">${dueLeads().length}</b>`:''}</button>`).join('')}<i class="seg-ink"></i></div></div>
   <section class="glass list-card rise" style="animation-delay:.1s" id="ld-list"></section>
  </main><button class="fab press" data-new-lead aria-label="New lead">${IC.plus}</button>`;
  drawLeads();inkSeg('#ld-f');
}
function drawLeads(){const box=$('#ld-list');if(!box)return;const q=fold(LF.q),qd=digits(LF.q);
  let l=LEADS.filter(x=>LF.f==='lost'?x.status==='lost':x.status!=='lost');
  if(LF.f==='due')l=l.filter(x=>x.next&&x.next<=TODAY);if(LF.f==='interested')l=l.filter(x=>x.status==='interested');
  if(q)l=l.filter(x=>fold(x.name+' '+x.notes+' '+(x.interest||[]).join(' ')).includes(q)||(qd.length>=3&&digits(x.phone).includes(qd)));
  l.sort((a,b)=>(a.next||'9999').localeCompare(b.next||'9999')||a.name.localeCompare(b.name));
  box.innerHTML=l.length?l.map((x,i)=>`<button class="crow lrow rise" style="animation-delay:${Math.min(i,12)*.03}s" data-lead="${x.id}">${avatar(x)}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">${(x.interest||[]).length?'Wants '+x.interest.map(esc).join(' + '):'No service yet'}${x.source?' · via '+esc(x.source):''}</span></span><span class="ar-r"><span class="lst lst-${x.status}">${LSTATUS[x.status]}</span>${dueTag(x)}</span></button>`).join('')
    :`<div class="empty"><div class="em">${LF.f==='due'?'Nobody to follow up':'No leads here'}</div>${LF.f==='due'?'You are all caught up.':'Tap “New lead” to add someone who asked about your services.'}</div>`}

function leadSheet(id){const l=L(id);if(!l)return;
  const fus=[...(l.followups||[])].sort((a,b)=>b.date.localeCompare(a.date));
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">Lead · since ${shortD(l.createdAt)}</div><h2>${esc(l.name)}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll ad">
   <div class="ad-box lead-top">${avatar(l,'lg')}<div class="cmain"><div class="cname">${l.phone?esc(phoneFmt(l.phone)):'No phone yet'}</div><div class="csub">${l.source?'Found you via '+esc(l.source):''}${l.email?' · '+esc(l.email):''}</div></div>
    ${l.phone?`<a class="round press" href="tel:${digits(l.phone)}" aria-label="Call">${IC.phone}</a><a class="round press" href="sms:${digits(l.phone)}" aria-label="Text">${IC.chat}</a>`:''}</div>
   <div class="ad-box"><div class="k">Status</div><div class="stats">${Object.keys(LSTATUS).map(k=>`<button class="stb lst-b lst-${k}${l.status===k?' on':''} press" data-lst="${l.id}|${k}">${l.status===k?IC.check:''}${LSTATUS[k]}</button>`).join('')}</div><p class="muted st-help">${LHELP[l.status]}</p></div>
   <div class="ad-box"><div class="ph"><div class="k">Next follow-up</div>${dueTag(l)||'<span class="muted">None</span>'}</div>${(()=>{const m=!l.next?'none':(NEXT_OPTS.find(([d])=>d!==''&&l.next===addDays(TODAY,+d))||[''])[0];return `<div class="nrow" data-lid="${l.id}">${selHTML('lnext','When',NEXT_OPTS.map(([d,t])=>[d===''?'none':d,t]),m,'Picked date →')}${pickBtn(`data-lpick="${l.id}"`,m===''?l.next:'')}</div>`})()}</div>
   ${(l.interest||[]).length||l.notes?`<div class="ad-box">${(l.interest||[]).length?`<div class="k">Interested in</div><div class="svcs">${l.interest.map(s=>`<span class="svc">${esc(s)}</span>`).join('')}</div>`:''}${l.notes?`<div class="k" style="margin-top:12px">Notes</div><p class="notes">${esc(l.notes)}</p>`:''}</div>`:''}
   <div class="ad-box"><div class="ph"><div class="k">Follow-ups</div><span class="muted">${fus.length}</span></div>
    <div id="fu-new"><button class="btn glassy press fu-add" data-addfu="${l.id}">${IC.plus}<span>Add follow-up</span></button></div>
    ${fus.length?`<div class="fus">${fus.map(f=>`<div class="fu"><i></i><div class="fu-d"><b>${shortD(f.date)}</b><span>${esc(f.method)}</span></div><p>${esc(f.note)||'<span class="muted">No note</span>'}</p></div>`).join('')}</div>`:'<p class="muted">No follow-ups yet.</p>'}</div>
   <div class="ad-acts"><button class="btn gold press" data-book-lead="${l.id}">${IC.cal}<span>Book appointment</span></button><button class="btn ghost press" data-edit-lead="${l.id}">${IC.edit}<span>Edit</span></button></div>
   <p class="muted lead-note">When you book her, she moves to your Clients with this history.</p>
   <button class="del press" data-del-lead="${l.id}">${IC.trash}<span>Delete lead</span></button>
  </div>`,{label:'Lead',wide:true})}
function fuFormHTML(id){return `<form class="co glass rise" id="fuf" data-id="${id}"><h3>New follow-up</h3>
  <div class="flabel">How</div>${chips('method',FU_METHODS,'Call')}
  ${area('note','What did you say? What did she answer?','',3)}
  <div class="flabel">Next follow-up</div>${nextChips('In 3 days')}
  <div class="form-btns inline"><button type="button" class="btn ghost press" data-fu-x>Cancel</button><button type="submit" class="btn gold press">${IC.check}<span>Save follow-up</span></button></div></form>`}
function leadForm(id){const l=id?{...L(id)}:{name:'',phone:'',email:'',source:'',interest:[],notes:''};
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${id?'Edit lead':'New lead'}</div><h2>${id?esc(l.name):'Add a lead'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="lf" data-id="${id||''}" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">About her</div>${fld('name','Full name *',l.name)}${fld('phone','Phone',l.phone?phoneFmt(l.phone):'','tel','inputmode="tel"')}${fld('email','Email',l.email,'email')}
    ${selHTML('source','How did she find you?',SOURCES,l.source)}</div>
   <div class="fgroup"><div class="ftitle">Interested in</div><div class="flabel">Tap one or more</div><div class="chips multi" id="lint">${Object.keys(SVC).map(k=>`<button type="button" class="chip${(l.interest||[]).includes(k)?' on':''}" data-int="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
   ${id?'':`<div class="fgroup"><div class="ftitle">First follow-up</div>${nextChips('Tomorrow')}</div>`}
   <div class="fgroup"><div class="ftitle">Notes</div>${area('notes','What does she want? Hair, budget, best days…',l.notes,3)}</div>
   <div class="form-err" id="lerr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${id?'Save changes':'Add lead'}</button></div>
  </form>`,{label:id?'Edit lead':'New lead',wide:true})}
/* small pop-up calendar to pick any date */
let DPOP=null;
function closeDatePop(){if(!DPOP)return;const w=DPOP;DPOP=null;w.classList.remove('on');setTimeout(()=>w.remove(),280)}
function datePop(anchor,cur,cb){closeDatePop();const w=document.createElement('div');w.className='dpop glass';w.setAttribute('role','dialog');w.setAttribute('aria-label','Pick a date');document.body.appendChild(w);DPOP=w;
  const d0=cur?dOf(cur):new Date(today);let y=d0.getFullYear(),m=d0.getMonth();
  const draw=()=>{const first=new Date(y,m,1),st=new Date(first);st.setDate(1-((first.getDay()+6)%7));let cells='';
    for(let i=0;i<42;i++){const d=new Date(st);d.setDate(st.getDate()+i);const k=iso(d),out=d.getMonth()!==m;if(i===35&&out)break;
      cells+=`<button type="button" class="dpd${out?' out':''}${k===TODAY?' today':''}${k===cur?' sel':''}" data-dpk="${k}" ${k<TODAY?'disabled':''}><b>${d.getDate()}</b></button>`}
    w.innerHTML=`<div class="dp-h"><button type="button" class="nav-b" data-dpn="-1" aria-label="Previous month" ${y===today.getFullYear()&&m===today.getMonth()?'disabled':''}>${IC.prev}</button><b>${MONTHS[m]} ${y}</b><button type="button" class="nav-b" data-dpn="1" aria-label="Next month">${IC.next}</button></div><div class="dow">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="dp-g">${cells}</div>`};
  draw();
  const r=anchor.getBoundingClientRect(),W=Math.min(300,innerWidth-20);w.style.width=W+'px';
  let left=Math.max(10,Math.min(r.left,innerWidth-W-10)),top=r.bottom+8;const H=w.offsetHeight||330;if(top+H>innerHeight-10)top=Math.max(10,r.top-H-8);
  w.style.left=left+'px';w.style.top=top+'px';requestAnimationFrame(()=>w.classList.add('on'));
  w.addEventListener('click',e=>{e.stopPropagation();const n=e.target.closest('[data-dpn]');if(n&&!n.disabled){m+= +n.dataset.dpn;if(m<0){m=11;y--}if(m>11){m=0;y++}return draw()}
    const k=e.target.closest('[data-dpk]');if(k&&!k.disabled){closeDatePop();cb(k.dataset.dpk)}})}
const pickBtn=(attr,cur)=>`<button type="button" class="nx pickd${cur?' on':''}" ${attr}>${IC.cal}<span>${cur?dOf(cur).toLocaleDateString('en-CA',{weekday:'short',month:'short',day:'numeric'}):'Pick a date'}</span></button>`;
const nextChips=(def)=>`<div class="nrow">${selHTML('next','When',NEXT_OPTS.map(x=>x[1]),def)}${pickBtn('data-fpick','')}<input type="hidden" name="nextDate" value=""></div>`;
const nextFrom=label=>{const o=NEXT_OPTS.find(x=>x[1]===label);return o&&o[0]!==''?addDays(TODAY,+o[0]):''};
async function saveLead(f){const fd=Object.fromEntries(new FormData(f)),id=f.dataset.id,name=(fd.name||'').trim().replace(/\s+/g,' ');
  if(!name){$('#lerr').textContent='Please write her name.';$('[name=name]',f).closest('.fld').classList.add('bad');return}
  if(fd.email&&!/^\S+@\S+\.\S+$/.test(fd.email.trim())){$('#lerr').textContent='This email doesn’t look right.';$('[name=email]',f).closest('.fld').classList.add('bad');return}
  {const ph=digits(fd.phone);if(ph.length>=7){const dl=LEADS.find(x=>x.id!==id&&digits(x.phone).slice(-10)===ph.slice(-10)),dc=CLIENTS.find(x=>digits(x.phone).slice(-10)===ph.slice(-10));if((dl||dc)&&!f.dataset.dupok){f.dataset.dupok='1';$('#lerr').textContent=`This phone is already ${dc?'your client '+dc.name:'on the lead '+dl.name}. Tap save again to add anyway.`;return}}}
  const old=id?L(id):null;
  const rec={...(old||{status:'new',followups:[],createdAt:TODAY}),id:id||uid(),name,phone:digits(fd.phone),email:(fd.email||'').trim(),source:fd.source||'',interest:$$('#lint .chip.on').map(b=>b.dataset.int),notes:(fd.notes||'').trim()};
  if(!id)rec.next=fd.nextDate||nextFrom(fd.next||'');
  await DB.put('leads',rec);await loadLeads();closeSheet();toast(id?'Saved':`${name} added to leads`);if(R.view==='leads'){if(!id){LF.f='all';LF.q='';leadsPage()}else drawLeads();setTimeout(()=>{const r=$(`.lrow[data-lead="${rec.id}"]`);if(r){r.scrollIntoView({block:'center',behavior:'smooth'});r.classList.add('flash')}},120)}else go('leads')}
async function putLead(l,msg){await DB.put('leads',l);await loadLeads();if(msg)toast(msg);if(R.view==='leads')leadsPage();else if(R.view==='home')home()}
/* booking a lead: she becomes a client */
async function leadToClient(lid){const l=L(lid);if(!l)return '';const cid=uid();
  await DB.put('clients',{id:cid,name:l.name,nickname:'',phone:l.phone,email:l.email,source:l.source,referredBy:'',hairLength:'',texture:'',natural:'',target:'',language:'',allergies:'',notes:l.notes,photo:'',createdAt:TODAY,
    fromLead:{since:l.createdAt,interest:l.interest||[],followups:l.followups||[]}});
  await DB.del('leads',lid);await loadLeads();await loadClients();return cid}

/* ================= INVOICE ================= */
const BIZ={name:'Miha Hairstyle',place:'Laval, QC',web:'mihahairstyle.com'};
const money2=n=>{n=+n||0;return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-CA',{minimumFractionDigits:2,maximumFractionDigits:2})};
const invNo=a=>a._sale?a.no:a.date.replace(/-/g,'')+'-'+String(a.id).slice(-3).toUpperCase();
const saleInv=s=>({_sale:1,id:s.id,no:s.no,date:s.date,clientId:s.clientId,clientName:s.clientName||'Walk-in client',status:'done',payment:s.payment,tip:0,lines:s.lines||[],discount:+s.discount||0});
const invA=id=>{const a=A(id);if(a)return a;const s=SALES.find(x=>x.id===id);return s?saleInv(s):null};
function invLines(a){const sl=!a._sale&&a.saleId&&SALES.find(x=>x.id===a.saleId);if(sl)return [...invLines({...a,saleId:null}),...sl.lines.map(l=>[l.name+((+l.qty||0)!==1?' × '+qfmt(l.qty):''),(+l.qty||0)*(+l.price||0)])];if(a._sale)return [...a.lines.map(l=>[l.name+((+l.qty||0)!==1?' × '+qfmt(l.qty):''),(+l.qty||0)*(+l.price||0)]),...(a.discount?[['Discount',-a.discount]]:[])];const sv=a.services||[],pr=a.prices||{};if(!sv.length||sv.every(k=>pr[k]==null))return [[sv.join(' + ')||'Hair service',+a.price||0]];return sv.map(k=>[k,+pr[k]||0])}
const invSub=a=>invLines(a).reduce((t,l)=>t+l[1],0),invTot=a=>invSub(a)+(+a.tip||0);
const waNum=p=>{let d=digits(p||'');if(d.length===10)d='1'+d;return d};
function invText(a){const first=(nameOf(a)||'').trim().split(/\s+/)[0],paid=a.status==='done';
  return [`Hi ${first}, thank you${a._sale?'':' for your visit'}! 💛`,'',`${paid?'Receipt':'Invoice'} ${invNo(a)} · ${longD(a.date)}`,...invLines(a).map(([k,v])=>`${k}: ${money2(v)}`),...(+a.tip?[`Tip: ${money2(+a.tip)}`]:[]),
    `Total: ${money2(invTot(a))}${paid?(a.payment?` · paid by ${a.payment}`:' · paid'):''}`,'',`${BIZ.name} · ${BIZ.web}`].join('\n')}
const INV_CSS=`.inv{background:#fff;color:#2A2119;font-family:Jost,system-ui,sans-serif;padding:34px 32px 26px;border-radius:20px;max-width:560px;margin:0 auto;box-shadow:0 20px 50px -24px rgba(78,58,24,.35);font-variant-numeric:lining-nums tabular-nums}
.inv-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:1px solid #EADFCB;padding-bottom:18px}
.inv-top img{width:110px;height:auto}
.inv-meta{text-align:right;display:flex;flex-direction:column;gap:2px;font-size:13px;color:#8F8475}
.inv-meta b{font:500 34px 'Cormorant Garamond',Georgia,serif;color:#2A2119;letter-spacing:.01em;margin-bottom:4px}
.inv-to{padding:18px 0 8px;display:flex;flex-direction:column;gap:2px}
.inv-to span{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8F8475}
.inv-to b{font:500 24px 'Cormorant Garamond',Georgia,serif}.inv-to small{font-size:13px;color:#5C5145}
.inv table{width:100%;border-collapse:collapse;margin-top:10px;font-size:15px}
.inv td{padding:11px 0;border-bottom:1px solid #F1E9D8}.inv td:last-child{text-align:right;white-space:nowrap}
.inv tr.sub td{color:#5C5145;font-size:14px}
.inv tr.tot td{border-bottom:0;border-top:2px solid #C9A24B;padding-top:14px;font:600 20px Jost,system-ui,sans-serif}
.inv tr.tot td:last-child{color:#7F6224}
.inv-paid{margin:14px 0 0;font-size:14px;color:#5C5145}
.inv-foot{margin-top:24px;padding-top:14px;border-top:1px solid #EADFCB;font-size:12px;color:#8F8475;text-align:center;letter-spacing:.04em}`;
{const st=document.createElement('style');st.textContent=INV_CSS;document.head.appendChild(st)}
function invHTML(a){const c=C(a.clientId),paid=a.status==='done',tip=+a.tip||0;
  return `<div class="inv"><div class="inv-top"><img src="miha-logo.png" alt="${BIZ.name}"><div class="inv-meta"><b>${paid?'Receipt':'Invoice'}</b><span>No. ${invNo(a)}</span><span>${longD(a.date)}</span></div></div>
   <div class="inv-to"><span>Billed to</span><b>${esc(nameOf(a))}</b>${c&&c.phone?`<small>${esc(phoneFmt(c.phone))}</small>`:''}${c&&c.email?`<small>${esc(c.email)}</small>`:''}</div>
   <table>${invLines(a).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${money2(v)}</td></tr>`).join('')}
    ${tip?`<tr class="sub"><td>Subtotal</td><td>${money2(invSub(a))}</td></tr><tr class="sub"><td>Tip</td><td>${money2(tip)}</td></tr>`:''}
    <tr class="tot"><td>Total</td><td>${money2(invTot(a))}</td></tr></table>
   <p class="inv-paid">${paid?`Paid${a.payment?' by '+esc(a.payment):''} · thank you!`:'To pay at your appointment'}</p>
   <div class="inv-foot">${BIZ.name} · ${BIZ.place} · ${BIZ.web}</div></div>`}
function printInvoice(a){const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  const d=f.contentDocument,base=location.href.split('#')[0].replace(/[^/]*$/,'');
  d.open();d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${BIZ.name} ${invNo(a)}</title><base href="${base}"><style>@font-face{font-family:'Jost';src:url(fonts/jost.woff2) format('woff2');font-weight:100 900}@font-face{font-family:'Cormorant Garamond';src:url(fonts/cormorant-garamond.woff2) format('woff2');font-weight:300 700}@page{margin:16mm}body{margin:0;background:#fff}${INV_CSS}.inv{box-shadow:none;padding:0}</style></head><body>${invHTML(a)}</body></html>`);d.close();
  f.dataset.inv=invNo(a);let done=false;const go=()=>{if(done)return;done=true;(d.fonts?d.fonts.ready:Promise.resolve()).then(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)})};
  const img=d.querySelector('img');if(img&&!img.complete){img.onload=img.onerror=go;setTimeout(go,1500)}else setTimeout(go,80)}
async function invImage(a){await document.fonts.ready;const L=invLines(a),tip=+a.tip||0,paid=a.status==='done',c=C(a.clientId);
  const W=1080,P=90,rows=L.length+(tip?2:0),H=820+rows*82+(c&&(c.phone||c.email)?40:0);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#FBF6EC';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(40,40,W-80,H-80,40):x.rect(40,40,W-80,H-80);x.fill();
  const logo=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='miha-logo.png'});
  let y=P;if(logo)x.drawImage(logo,P,y-10,200,200*logo.height/logo.width);
  x.textAlign='right';x.fillStyle='#2A2119';x.font="500 70px 'Cormorant Garamond'";x.fillText(paid?'Receipt':'Invoice',W-P,y+60);
  x.fillStyle='#8F8475';x.font="400 28px Jost";x.fillText('No. '+invNo(a),W-P,y+110);x.fillText(longD(a.date),W-P,y+150);
  y+=230;x.fillStyle='#EADFCB';x.fillRect(P,y,W-2*P,2);y+=60;
  x.textAlign='left';x.fillStyle='#8F8475';x.font="500 22px Jost";x.fillText('BILLED TO',P,y);y+=52;x.fillStyle='#2A2119';x.font="500 46px 'Cormorant Garamond'";x.fillText(nameOf(a)||'',P,y);
  if(c&&(c.phone||c.email)){y+=40;x.fillStyle='#5C5145';x.font="400 26px Jost";x.fillText([c.phone?phoneFmt(c.phone):'',c.email||''].filter(Boolean).join('  ·  '),P,y)}
  y+=40;const row=(l,v,col='#2A2119',f="400 32px Jost")=>{y+=82;x.font=f;x.fillStyle=col;x.textAlign='left';x.fillText(l,P,y-30);x.textAlign='right';x.fillText(v,W-P,y-30);x.fillStyle='#F1E9D8';x.fillRect(P,y,W-2*P,2)};
  L.forEach(([k,v])=>row(k,money2(v)));if(tip){row('Subtotal',money2(invSub(a)),'#5C5145',"400 29px Jost");row('Tip',money2(tip),'#5C5145',"400 29px Jost")}
  y+=8;x.fillStyle='#C9A24B';x.fillRect(P,y,W-2*P,4);y+=70;x.font="600 40px Jost";x.textAlign='left';x.fillStyle='#2A2119';x.fillText('Total',P,y);x.textAlign='right';x.fillStyle='#7F6224';x.fillText(money2(invTot(a)),W-P,y);
  y+=60;x.textAlign='left';x.fillStyle='#5C5145';x.font="400 28px Jost";x.fillText(paid?`Paid${a.payment?' by '+a.payment:''} · thank you!`:'To pay at your appointment',P,y);
  x.textAlign='center';x.fillStyle='#8F8475';x.font="400 24px Jost";x.fillText(`${BIZ.name}  ·  ${BIZ.place}  ·  ${BIZ.web}`,W/2,H-90);
  return new Promise(r=>cv.toBlob(r,'image/png'))}
/* real PDF file built in the app (no print window, no Adobe) */
async function invPDF(a){const blob=INVB||await invImage(a);const bmp=await createImageBitmap(blob);const cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(bmp,0,0);
  const jpg=new Uint8Array(await (await new Promise(r=>cv.toBlob(r,'image/jpeg',.95))).arrayBuffer());
  const PW=612,PH=792,M=36;let w=PW-2*M,h=w*cv.height/cv.width;if(h>PH-2*M){h=PH-2*M;w=h*cv.width/cv.height}const ox=(PW-w)/2,oy=PH-M-h;
  const enc=new TextEncoder(),parts=[],offs=[];let len=0;const put=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);len+=b.length};
  const content=`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${ox.toFixed(2)} ${oy.toFixed(2)} cm /Im0 Do Q`;
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj=(n,body)=>{offs[n]=len;put(`${n} 0 obj\n`);body();put('\nendobj\n')};
  obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>put('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3,()=>put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`));
  obj(4,()=>put(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  obj(5,()=>{put(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);put(jpg);put('\nendstream')});
  const xr=len;put(`xref\n0 6\n0000000000 65535 f \n${[1,2,3,4,5].map(n=>String(offs[n]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R /Info << /Title (${BIZ.name} ${invNo(a)}) >> >>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'})}
async function savePDF(a){const b=await invPDF(a),name=`${BIZ.name.replace(/\s+/g,'-')}-${invNo(a)}.pdf`,u=URL.createObjectURL(b),dl=document.createElement('a');dl.href=u;dl.download=name;document.body.appendChild(dl);dl.click();dl.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);toast('PDF saved · look in your Downloads')}
let INVB=null;
function invoiceSheet(id){const a=invA(id);if(!a)return;const c=C(a.clientId),t=encodeURIComponent(invText(a)),paid=a.status==='done';INVB=null;invImage(a).then(b=>{INVB=b});
  const subj=encodeURIComponent(`${paid?'Receipt':'Invoice'} ${invNo(a)} · ${BIZ.name}`);
  openSheet(`<div class="sheet-head"><button class="round press" ${a._sale?`data-saleopen="${id}" aria-label="Back to the sale"`:`data-appt="${id}" aria-label="Back to the appointment"`}>${IC.back}</button><div style="flex:1;margin-left:10px"><div class="eyebrow">${esc(nameOf(a))}</div><h2>${paid?'Receipt':'Invoice'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll inv-wrap">${invHTML(a)}
   <div class="inv-two"><button class="btn ink press" data-inv-pdf="${id}">${IC.receipt}<span>Save PDF</span></button><button class="btn ghost press" data-inv-print="${id}">${IC.print}<span>Print</span></button></div>
   <div class="k inv-k">${a._sale&&!c?'Send it':`Send it to ${esc((nameOf(a)||'').split(' ')[0])}`}</div>
   <div class="share-g">
    <a class="shb press" href="https://wa.me/${c&&c.phone?waNum(c.phone):''}?text=${t}" target="_blank" rel="noopener">${IC.wa}<span>WhatsApp</span></a>
    <a class="shb press" href="sms:${c&&c.phone?'+'+waNum(c.phone):''}?&body=${t}">${IC.chat}<span>Text message</span></a>
    <a class="shb press" href="mailto:${c&&c.email?encodeURIComponent(c.email):''}?subject=${subj}&body=${t}">${IC.mail}<span>Email</span></a>
    <button class="shb press" data-inv-share="${id}|msg">${IC.messenger}<span>Messenger</span></button>
    <button class="shb press" data-inv-share="${id}|ig">${IC.ig}<span>Instagram</span></button>
    <button class="shb press" data-inv-share="${id}|more">${IC.share}<span>More…</span></button>
   </div>
   <p class="muted inv-note">WhatsApp, Text and Email open with the message already written. Nothing is sent until you press Send. Messenger and Instagram send it as a picture.${!c||!c.phone?' She has no phone number on her profile, so you choose who gets it.':''}${c&&c.phone&&!c.email?' She has no email on her profile.':''}</p>
  </div>`,{label:'Invoice',wide:true})}
async function shareInvoice(a,how){const txt=invText(a);const blob=INVB||await invImage(a),name=`${BIZ.name.replace(/\s+/g,'-')}-${invNo(a)}.png`,file=new File([blob],name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text:txt})}catch(e){}return}
  try{await navigator.clipboard.writeText(txt)}catch(e){}
  const u=URL.createObjectURL(blob),dl=document.createElement('a');dl.href=u;dl.download=name;document.body.appendChild(dl);dl.click();dl.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);
  if(how==='msg')window.open('https://www.messenger.com/','_blank','noopener');if(how==='ig')window.open('https://www.instagram.com/direct/inbox/','_blank','noopener');
  toast('Picture saved and message copied · paste it in the chat')}
/* ================= SERVICES & PRICES ================= */
let SVCS=[];
const DUROPTS=[];for(let m=15;m<=480;m+=15)DUROPTS.push([String(m),dfmt(m)]);
function rebuildSVC(){Object.keys(SVC).forEach(k=>delete SVC[k]);for(const x of SVCS){const n=(x.name||'').trim();if(n&&!SVC[n])SVC[n]={p:+x.price||0,d:+x.duration||60}}}
async function loadServices(){const r=await DB.get('meta','services');SVCS=r?r.v:Object.entries(SVC).map(([name,v],i)=>({id:'s'+i,name,price:v.p,duration:v.d}));rebuildSVC()}
let svT;function saveServices(msg){clearTimeout(svT);svT=setTimeout(async()=>{await DB.put('meta',{k:'services',v:SVCS});rebuildSVC();if(msg!==false)toast(msg||'Saved')},msg?0:600)}
const svRow=(x,i)=>{const n=(x.name||'').trim(),dup=n&&SVCS.filter(y=>(y.name||'').trim().toLowerCase()===n.toLowerCase()).length>1;
  return `<div class="svrow rise${!n||dup?' bad':''}" style="animation-delay:${Math.min(i,12)*.03}s" data-sid="${x.id}">
   <label class="fld svname"><input data-sf="name" value="${esc(x.name)}" placeholder=" " autocomplete="off"><span>Service name</span></label>
   ${selHTML('dur_'+x.id,'Time',DUROPTS,String(x.duration))}
   <label class="sp-in svprice"><span class="svfrom">From</span><b>$</b><input type="number" inputmode="decimal" step="any" min="0" data-sf="price" value="${esc(x.price)}" aria-label="Price"></label>
   <button class="round press svdel" data-sdel="${x.id}" aria-label="Delete ${esc(x.name)}">${IC.trash}</button>
   ${!n?'<div class="svwarn">Write a name, or delete this line.</div>':dup?'<div class="svwarn">This name is already in the list.</div>':''}</div>`};
function servicesPage(){
  $('#app').innerHTML=`<main class="page sub-page svc-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Settings</div><h1>Services & prices <span class="n">${SVCS.filter(x=>(x.name||'').trim()).length}</span></h1></div>
    <button class="btn gold add press" data-sadd>${IC.plus}<span>Add service</span></button></header>
   <p class="muted sv-intro rise" style="animation-delay:.04s">Prices are “starting from”. They fill in the time and price when you book. You can still change them on each appointment. Changing a price here doesn’t change past appointments.</p>
   <section class="glass list-card sv-list rise" style="animation-delay:.08s" id="sv-list">${SVCS.map(svRow).join('')}</section>
   <button class="btn glassy press sv-add2 rise" data-sadd>${IC.plus}<span>Add a service</span></button>
  </main>`}
/* ================= STOCK ================= */
const SCAT=[['colors','Permanent colors','tube'],['toner','Toner','drop'],['bleach','Bleach','powder'],['developer','Developer','bottle'],['care','Shampoo & conditioner','pump'],['styling','Sprays & serums','spray'],['treat','Treatments','jar'],['other','Others','box'],['retail','Retail','cart']];
const SCN=Object.fromEntries(SCAT.map(([k,n])=>[k,n])),SCI=Object.fromEntries(SCAT.map(([k,,i])=>[k,i]));
const SHADE_CATS=['colors','toner'];
let STOCK=[];const SF={q:'',c:'all'};
const ST=id=>STOCK.find(x=>x.id===id);
function unitOf(x){const m=String(x&&x.size||'').match(/([\d.,]+)\s*(ml|g|l|kg|oz)\b/i);if(!m)return {u:'pcs',per:1};const n=parseFloat(m[1].replace(',','.'))||1,u=m[2].toLowerCase();
  if(u==='l')return {u:'ml',per:n*1000};if(u==='kg')return {u:'g',per:n*1000};return {u,per:n}}
const amtFmt=(v,u)=>u==='pcs'?`${qfmt(v)} ${+v===1?'pc':'pcs'}`:`${Math.round(v*10)/10} ${u}`;
const BOOKED=a=>a.status==='booked'||a.status==='confirmed';
function reservedItems(sid,except){let t=0;for(const a of APPTS)if(a.id!==except&&BOOKED(a))for(const r of a.reserve||[])if(r.sid===sid){const x=ST(sid);t+=(+r.amt||0)/(x?unitOf(x).per:1)}return t}
const freeItems=(x,except)=>(+x.qty||0)-reservedItems(x.id,except);
const isLow=x=>freeItems(x)<=(+x.min||0);
const lowStock=()=>STOCK.filter(isLow);
const qfmt=n=>{n=Math.round((+n||0)*100)/100;return String(n)};
const shadeInfo=x=>x.shade?SHADES.shade(x.shade):null;
async function loadStock(){STOCK=await DB.all('stock');const r=await DB.get('meta','shop');SHOP=r?r.v:[];BILLS=await DB.all('bills');{const d=await DB.get('meta','billDrafts');DRAFTS=d?d.v:[]}{const g=await DB.get('meta','log');LOG=g?g.v:[]}EXPS=await DB.all('expenses');WASTE=await DB.all('waste');SALES=await DB.all('sales');
  for(const x of STOCK)if(x.dismissed&&!isLow(x)){x.dismissed=false;await DB.put('stock',{...x})}}
let BILLS=[],EXPS=[],WASTE=[],DRAFTS=[],LOG=[];
let SHOP=[];
const suggestBuy=x=>{const f=freeItems(x),m=+x.min||0;return Math.max(1,Math.ceil(m-f+Math.max(1,m)))};
async function addShop(x,why){const open=SHOP.find(i=>i.sid===x.id&&!i.done);if(open){open.why=why;open.date=TODAY}else SHOP.push({id:uid(),sid:x.id,name:x.name,why,date:TODAY,done:false,want:suggestBuy(x),picked:false});await saveShop();return !open}
const saveShop=()=>DB.put('meta',{k:'shop',v:SHOP});
async function checkShop(sids,ctx){let n=0;for(const sid of new Set(sids)){const x=ST(sid);if(!x)continue;const f=freeItems(x),{u,per}=unitOf(x);
    if(f<0){if(await addShop(x,`Short by ${amtFmt(-f*per,u)} for booked appointments`))n++}}return n}
const onShop=x=>SHOP.some(i=>i.sid===x.id&&!i.done);
const stockAlerts=()=>STOCK.filter(x=>isLow(x)&&!onShop(x)&&!x.dismissed);
function alertToast(before){const now=stockAlerts().filter(x=>!before.includes(x.id));if(now.length)setTimeout(()=>toast(`🔔 ${now.length===1?String(now[0].name)+' reached its minimum':now.length+' products reached their minimum'} · see Shopping list`),now.length?2900:0)}
const shopOpen=()=>SHOP.filter(i=>!i.done);
function fixShopWhy(){let ch=false;for(const i of SHOP){if(i.done||!i.sid||!/^Short by/.test(i.why||''))continue;const x=ST(i.sid);if(!x)continue;const f=freeItems(x),{u,per}=unitOf(x);
  const w=f<0?`Short by ${amtFmt(-f*per,u)} for booked appointments`:isLow(x)?'At the minimum':'Was short for a booking (now covered)';if(w!==i.why){i.why=w;ch=true}}if(ch)saveShop()}
async function seedStock(){if(await DB.get('meta','seededStock'))return;
  const rows=[['colors','Schwarzkopf','Igora Royal','6-0','60 ml',3,2],['colors','Schwarzkopf','Igora Royal','7-1','60 ml',1,2],['colors','Schwarzkopf','Igora Royal','8-0','60 ml',4,2],['colors','Schwarzkopf','Igora Royal','5-65','60 ml',2,1],
    ['toner','Schwarzkopf','Igora Vibrance','9,5-1','60 ml',2,1],['toner','Schwarzkopf','Igora Vibrance','9,5-19','60 ml',0,1],['toner','Schwarzkopf','Igora Vibrance','8-19','60 ml',3,1],
    ['developer','Schwarzkopf','Igora Royal Oil Developer 6 % · 20 vol','','1000 ml',2,1],['developer','Schwarzkopf','Igora Vibrance Activator Lotion 1.9 % · 6 vol','','1000 ml',1,1],
    ['bleach','','Bleach powder','','450 g',1,1],['care','','Shampoo','','1 L',2,1],['care','','Conditioner','','1 L',1,1],['styling','','Heat protection spray','','200 ml',3,1],['styling','','Hair serum','','100 ml',2,1],['treat','','Multi-Protein treatment','','',4,2],['other','','Foils','','roll',1,1],['other','','Gloves','','box of 100',2,1]];
  for(const [cat,brand,line,shade,size,qty,min] of rows){const sh=shade?SHADES.shade(shade):null;await DB.put('stock',{id:uid(),cat,brand,name:shade?`${line} ${shade}`:line,line:shade?line:'',shade,size,qty,min,cost:'',supplier:'',notes:'',updated:TODAY})}
  await DB.put('meta',{k:'seededStock',v:1})}
const stIcon=x=>{const sh=shadeInfo(x);return sh?`<span class="sw" style="--c:${sh.col||'transparent'}"${sh.col?'':' data-clear'}></span>`:`<span class="sw ic-sw">${IC[SCI[x.cat]]||IC.box}</span>`};
const stSub=x=>{const sh=shadeInfo(x);return [sh&&sh.name?sh.name:'',x.brand&&!(x.name||'').toLowerCase().includes(x.brand.toLowerCase())?x.brand:'',x.size].filter(Boolean).map(esc).join(' · ')};
const stBadge=x=>freeItems(x)<=0?`<span class="lowb out">${(+x.qty||0)>0?'All reserved':'Out'}</span>`:isLow(x)?'<span class="lowb">Low</span>':'';
const stRes=x=>{const r=reservedItems(x.id);if(!r)return '';const {u,per}=unitOf(x);return `<span class="resv">${amtFmt(r*per,u)} reserved</span>`};
const stRow=(x,i)=>`<div class="strow rise${isLow(x)?' is-low':''}" style="animation-delay:${Math.min(i,14)*.025}s" data-sid="${x.id}">
   <button class="st-open press" data-stitem="${x.id}">${stIcon(x)}<span class="cmain"><span class="cname st-nm"><span class="nm">${esc(x.name)}</span>${stBadge(x)}</span><span class="csub">${stRes(x)}${stSub(x)||esc(SCN[x.cat])}</span></span></button>
   <div class="qty"><button class="qb press" data-qty="${x.id}|-1" aria-label="One less ${esc(x.name)}">${IC.minus}</button><b class="qn">${qfmt(x.qty)}</b><button class="qb press" data-qty="${x.id}|1" aria-label="One more ${esc(x.name)}">${IC.plus}</button></div></div>`;
function stFiltered(){const q=fold(SF.q.trim());return STOCK.filter(x=>(SF.c==='all'||(SF.c==='low'?isLow(x):x.cat===SF.c))&&(!q||fold([x.name,x.brand,x.shade,(shadeInfo(x)||{}).name,x.size,x.supplier,x.notes,SCN[x.cat]].join(' ')).includes(q)))}
function stockPage(){
  $('#app').innerHTML=`<main class="page sub-page stock-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Your products</div><h1>Stock <span class="n" id="st-n">${STOCK.length}</span></h1></div>
    <button class="btn glassy add press" data-skw>${IC.tube}<span>Add from Schwarzkopf</span></button><button class="btn gold add press" data-stnew>${IC.plus}<span>Add product</span></button></header>
   <label class="search glass rise" style="animation-delay:.04s">${IC.search}<input id="st-q" type="search" placeholder="Search product, shade, brand…" value="${esc(SF.q)}" autocomplete="off" aria-label="Search stock"></label>
   <div class="st-acts rise" style="animation-delay:.06s"><button class="btn glassy press" data-go="shop">${IC.cart}<span>Shopping list${shopOpen().length?` · ${shopOpen().length}`:''}</span></button><button class="btn glassy press" data-bill>${IC.receipt}<span>Enter a bill</span></button><button class="btn glassy press" data-wastenew>${IC.waste}<span>Record waste</span></button><button class="btn glassy press" data-kits>${IC.jar}<span>Kits${KITS.length?` · ${KITS.length}`:''}</span></button></div>
   ${draftsHTML(.065)}
   <div class="catbar rise" style="animation-delay:.07s" id="st-c"></div>
   <div id="st-list"></div>
   <button class="btn glassy press sk-mob rise" data-skw>${IC.tube}<span>Add Schwarzkopf shades</span></button>
   <button class="fab press" data-stnew aria-label="Add product">${IC.plus}</button>
  </main>`;drawStock()}
function drawStock(){const cb=$('#st-c');if(!cb)return;const low=lowStock().length;
  cb.innerHTML=[['all','All',STOCK.length],['low','Running low',low],...SCAT.map(([k,n])=>[k,n,STOCK.filter(x=>x.cat===k).length])].map(([k,n,c])=>`<button class="cat press${SF.c===k?' on':''}${k==='low'&&low?' warn':''}" data-stc="${k}">${k!=='all'&&k!=='low'?IC[SCI[k]]:''}<span>${n}</span><i>${c}</i></button>`).join('');
  const rows=stFiltered(),box=$('#st-list');$('#st-n').textContent=STOCK.length;
  if(!rows.length){box.innerHTML=`<div class="glass empty rise"><p>${SF.q?'Nothing matches your search.':SF.c==='low'?'Nothing is running low. 👌':'No products here yet.'}</p>${SF.c!=='low'?`<button class="btn gold press" data-stnew>${IC.plus}<span>Add product</span></button>`:''}</div>`;return}
  const groups=SCAT.map(([k,n])=>[k,n,rows.filter(x=>x.cat===k).sort((a,b)=>(a.line||a.name).localeCompare(b.line||b.name)||String(a.shade).localeCompare(String(b.shade),undefined,{numeric:true}))]).filter(g=>g[2].length);
  let i=0;box.innerHTML=groups.map(([k,n,list])=>`<section class="glass list-card st-group rise"><div class="st-gh">${IC[SCI[k]]}<h3>${n}</h3><span>${list.length}</span></div>${list.map(x=>stRow(x,i++)).join('')}</section>`).join('')}
let stT={};function putStock(x,msg){x.updated=TODAY;clearTimeout(stT[x.id]);stT[x.id]=setTimeout(()=>DB.put('stock',{...x}),350);if(msg)toast(msg)}
function bumpQty(id,d){const before=stockAlerts().map(y=>y.id),x=ST(id),prev=+x.qty||0;x.qty=Math.max(0,Math.round(((+x.qty||0)+d)*10)/10);putStock(x);logStock(x,prev,'adj');const r=$(`.strow[data-sid="${id}"]`);if(!r)return;
  const n=$('.qn',r);n.textContent=qfmt(x.qty);n.classList.remove('bump');void n.offsetWidth;n.classList.add('bump');r.classList.toggle('is-low',isLow(x));const nm=$('.cname',r);nm.innerHTML=`${esc(x.name)} ${stBadge(x)}`;
  const low=lowStock().length,lc=$('[data-stc="low"]');if(lc){$('i',lc).textContent=low;lc.classList.toggle('warn',!!low)}if(d<0)alertToast(before);else if(!isLow(x)&&x.dismissed){x.dismissed=false;putStock(x)}}
function stockForm(id,preset={}){const x=id?{...ST(id)}:{cat:SF.c!=='all'&&SF.c!=='low'?SF.c:'colors',brand:'',name:'',shade:'',size:'',qty:1,min:0,cost:'',supplier:'',notes:'',...preset};
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${id?'Edit product':'New product'}</div><h2>${id?esc(x.name):'Add a product'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="stf" data-id="${id||''}" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">Category</div><div class="chips" data-chips="cat">${SCAT.map(([k,n])=>`<button type="button" class="chip${x.cat===k?' on':''}" data-v="${k}">${n}</button>`).join('')}<input type="hidden" name="cat" value="${x.cat}"></div></div>
   <div class="fgroup"><div class="ftitle">Product</div>${fld('name','Product name *',x.name)}
    <div class="two">${fld('brand','Brand',x.brand)}${fld('size','Size, e.g. 60 ml',x.size)}</div>
    <div class="shade-f"${SHADE_CATS.includes(x.cat)?'':' hidden'}>${fld('shade','Shade number, e.g. 7-1',x.shade)}<div class="shade-prev" id="shp"></div></div>
    <div class="retail-f"${x.cat==='retail'?'':' hidden'}><p class="fhint">Retail = products you sell to clients. They show in your Shop.</p><div class="two">${fld('sell','Selling price $ *',x.sell||'','number','inputmode="decimal" step="any"')}<label class="sel-f"><span class="flabel">Shop shelf</span><select class="set-sel" name="shopCat">${SHOPCAT.map(([k,n])=>`<option value="${k}"${(x.shopCat||'haircare')===k?' selected':''}>${n}</option>`).join('')}</select></label></div></div></div>
   <div class="fgroup"><div class="ftitle">How many</div>
    <div class="two"><div class="qbig"><span class="flabel">In stock now</span><div class="qty lg"><button type="button" class="qb press" data-fq="qty|-1" aria-label="One less">${IC.minus}</button><input name="qty" type="number" inputmode="decimal" step="any" min="0" value="${esc(x.qty)}" aria-label="In stock now"><button type="button" class="qb press" data-fq="qty|1" aria-label="One more">${IC.plus}</button></div></div>
     <div class="qbig"><span class="flabel">Minimum amount</span><div class="qty lg"><button type="button" class="qb press" data-fq="min|-1" aria-label="Lower">${IC.minus}</button><input name="min" type="number" inputmode="decimal" step="any" min="0" value="${esc(x.min)}" aria-label="Minimum amount"><button type="button" class="qb press" data-fq="min|1" aria-label="Higher">${IC.plus}</button></div></div></div>
    <p class="fhint">When what’s free reaches this number, you get an alert: dismiss it, or add it to your shopping list.</p></div>
   <div class="fgroup"><div class="ftitle">Buying</div><div class="two">${fld('cost','Cost per item $',x.cost,'number','inputmode="decimal" step="any"')}${fld('supplier','Where you buy it',x.supplier)}</div></div>
   <div class="fgroup"><div class="ftitle">Notes</div>${area('notes','Anything to remember…',x.notes,2)}</div>
   <div class="form-err" id="sterr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${id?'Save changes':'Add product'}</button></div>
   ${id?`<button type="button" class="del press" data-stdel="${id}">${IC.trash}<span>Delete product</span></button>`:''}
  </form>`,{label:id?'Edit product':'New product',wide:true});drawShadePrev()}
function drawShadePrev(){const f=$('#stf'),b=$('#shp');if(!f||!b)return;const v=f.shade.value.trim();if(!v){b.innerHTML='';return}const sh=SHADES.shade(v);b.innerHTML=sh.name?`<span class="sw" style="--c:${sh.col||'transparent'}"></span><span>${esc(sh.name)}</span>`:'<span class="muted">Not a shade number I know. That’s fine, it saves as you wrote it.</span>'}
async function saveStock(f){const fd=Object.fromEntries(new FormData(f)),id=f.dataset.id;if(!fd.name.trim()){$('#sterr').textContent='Write the product name.';$('[name=name]',f).focus();return}
  const old=id?ST(id):null;const x={...(old||{}),id:id||uid(),cat:fd.cat,name:fd.name.trim(),brand:fd.brand.trim(),size:fd.size.trim(),shade:SHADE_CATS.includes(fd.cat)?fd.shade.trim():'',qty:Math.max(0,+fd.qty||0),min:Math.max(0,+fd.min||0),cost:fd.cost,supplier:fd.supplier.trim(),notes:fd.notes.trim(),updated:TODAY};
  if(fd.cat==='retail'){if(!(+fd.sell>0)){$('#sterr').textContent='Write the selling price for this retail product.';$('[name=sell]',f).focus();return}x.forSale=true;x.sell=+fd.sell;x.shopCat=fd.shopCat||'haircare'}
  if(!old)x.line='';await DB.put('stock',x);if(!old)logStock(x,`New product added · ${qfmt(x.qty)} in stock`);else if((+old.qty||0)!==x.qty)logStock(x,`Count changed ${qfmt(+old.qty||0)} → ${qfmt(x.qty)} (edited)`);else logStock(x,'Product details edited');if(old)Object.assign(old,x);else STOCK.push(x);closeSheet();toast(old?'Saved':`${x.name} added`);
  if(R.view==='stock'){drawStock();setTimeout(()=>{const r=$(`.strow[data-sid="${x.id}"]`);if(r){scrollToEl(r);r.classList.add('flash')}},120)}else go('stock')}
const scrollToEl=el=>{const r=el.getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight/2+r.height/2,behavior:'smooth'})};
/* add from the Schwarzkopf lists */
const DEVS=[['Igora Vibrance Activator Gel 1.9 % · 6 vol','1000 ml'],['Igora Vibrance Activator Lotion 1.9 % · 6 vol','1000 ml'],['Igora Vibrance Activator Lotion 4 % · 13 vol','1000 ml'],['Igora Royal Oil Developer 3 % · 10 vol','1000 ml'],['Igora Royal Oil Developer 6 % · 20 vol','1000 ml'],['Igora Royal Oil Developer 9 % · 30 vol','1000 ml'],['Igora Royal Oil Developer 12 % · 40 vol','1000 ml']];
let SK={t:'r',q:'',sel:new Set()};
function skKey(t,code){return t==='d'?'d|'+code:t+'|'+SHADES.shade(code).code}
function haveSk(t,code){if(t==='d')return STOCK.some(x=>x.name===code);const line=t==='r'?'Igora Royal':'Igora Vibrance',sc=SHADES.shade(code).code;return STOCK.some(x=>x.line===line&&x.shade===sc)}
function skSheet(){SK={t:'r',q:'',sel:new Set()};
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">Schwarzkopf</div><h2>Add shades</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll sk"><div class="seg sk-seg" id="sk-t"><button class="seg-b on" data-skt="r">Igora Royal</button><button class="seg-b" data-skt="v">Igora Vibrance</button><button class="seg-b" data-skt="d">Developers</button><i class="seg-ink"></i></div>
   <label class="search glass">${IC.search}<input id="sk-q" type="search" placeholder="Search: 7-1, ash, chocolate…" autocomplete="off" aria-label="Search shades"></label>
   <p class="muted sk-note">Tap the ones you have. Colours are drawn by the app (close, not exact).</p>
   <div id="sk-list"></div></div>
  <div class="sk-bar"><span id="sk-n">Nothing picked</span><button class="btn gold press" data-skadd disabled>${IC.plus}<span>Add to stock</span></button></div>`,{label:'Schwarzkopf',wide:true});requestAnimationFrame(()=>inkSeg('#sk-t'));drawSk()}
function drawSk(){const box=$('#sk-list');if(!box)return;const q=fold(SK.q.trim());let h='';
  if(SK.t==='d'){const l=DEVS.filter(([n])=>!q||fold(n).includes(q));h=`<div class="sk-g"><h4>Developers</h4><div class="sk-grid dev">${l.map(([n,sz])=>{const k='d|'+n,have=haveSk('d',n);return `<button class="skc press${SK.sel.has(k)?' on':''}" data-skc="${esc(k)}" ${have?'disabled':''}><span class="sw ic-sw">${IC.bottle}</span><span class="skt"><b>${esc(n.replace(/ · .*/,''))}</b><small>${esc(n.split(' · ')[1]||'')} · ${sz}${have?' · in stock':''}</small></span></button>`}).join('')}</div></div>`}
  else{const d=SHADES.DATA.find(x=>x.p===SK.t);h=`<p class="muted sk-note">${esc(d.note)}</p>`+d.groups.map(([g,codes])=>{const l=codes.map(c=>({c,sh:SHADES.shade(c)})).filter(({sh})=>!q||fold(sh.code+' '+sh.name).includes(q)||fold(g).includes(q));if(!l.length)return '';
      return `<div class="sk-g"><h4>${esc(g)}</h4><div class="sk-grid">${l.map(({c,sh})=>{const k=skKey(SK.t,c),have=haveSk(SK.t,c);return `<button class="skc press${SK.sel.has(k)?' on':''}" data-skc="${esc(k)}" data-code="${esc(c)}" ${have?'disabled':''}><span class="sw" style="--c:${sh.col||'transparent'}"></span><span class="skt"><b>${esc(sh.code)}</b><small>${esc(sh.name)}${have?' · in stock':''}</small></span>${IC.check}</button>`}).join('')}</div></div>`}).join('')||'<p class="muted">No shade matches.</p>'}
  box.innerHTML=h;const n=SK.sel.size;$('#sk-n').textContent=n?`${n} picked`:'Nothing picked';$('[data-skadd]').disabled=!n}
async function skAdd(){let n=0;for(const k of SK.sel){const [t,code]=[k.slice(0,1),k.slice(2)];let x;
    if(t==='d'){const dv=DEVS.find(d=>d[0]===code);x={cat:'developer',brand:'Schwarzkopf',name:code,line:'',shade:'',size:dv?dv[1]:''}}
    else{const line=t==='r'?'Igora Royal':'Igora Vibrance';x={cat:t==='r'?'colors':'toner',brand:'Schwarzkopf',name:`${line} ${code}`,line,shade:code,size:'60 ml'}}
    Object.assign(x,{id:uid(),qty:1,min:0,cost:'',supplier:'',notes:'',updated:TODAY});await DB.put('stock',x);STOCK.push(x);await logStock(x,'New product added from Schwarzkopf list · 1 in stock');n++}
  closeSheet();toast(`${n} added · 1 of each · tap one to set how many and when to warn you`);SF.c='all';SF.q='';if(R.view==='stock')stockPage();else go('stock')}
/* ================= SHOPPING LIST ================= */
function shopPage(){fixShopWhy();const al=stockAlerts(),list=shopOpen(),pk=list.filter(i=>i.picked).length;
  $('#app').innerHTML=`<main class="page sub-page shop-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">For your next shopping</div><h1>Shopping list <span class="n">${list.length}</span></h1></div>
    <button class="btn gold add press" data-shopadd>${IC.plus}<span>Add item</span></button></header>
   ${al.length?`<section class="glass alerts rise" style="animation-delay:.04s"><div class="st-gh">🔔<h3>Reached the minimum</h3><span>${al.length}</span></div>${al.length>1?`<div class="al-all"><button class="btn ghost sm press" data-aldisall>Dismiss all</button><button class="btn ink sm press" data-aladdall>${IC.cart}<span>Add all to list</span></button></div>`:''}
    ${al.map(x=>{const {u,per}=unitOf(x);return `<div class="alrow" data-aid="${x.id}">${stIcon(x)}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">${amtFmt(Math.max(0,freeItems(x))*per,u)} free · minimum ${amtFmt((+x.min||0)*per,u)}</span></span>
     <div class="al-b"><button class="btn ghost sm press" data-aldis="${x.id}">Dismiss</button><button class="btn ink sm press" data-aladd="${x.id}">${IC.cart}<span>Add to list</span></button></div></div>`}).join('')}</section>`:''}
   ${draftsHTML(.06)}
   <section class="glass list-card shop-list rise" style="animation-delay:.08s">${list.length?`<div class="sl-head"><h3>To buy</h3><button class="selall press${pk===list.length?' on':''}" data-selall><span class="chk">${IC.check}</span><span>${pk===list.length?'Unselect all':'Select all'}</span></button></div>`:''}${list.length?list.map(i=>{const x=i.sid?ST(i.sid):null;return `<div class="shrow${i.picked?' picked':''}" data-shid="${i.id}">
     <button class="chk press" data-shpick="${i.id}" aria-label="${i.picked?'Unmark':'Mark as picked'} ${esc(i.name)}">${IC.check}</button>
     ${x?stIcon(x):`<span class="sw ic-sw">${IC.box}</span>`}<span class="cmain"><span class="cname">${esc(x?x.name:i.name)}</span><span class="csub">${esc(i.why||'')}${x?`${i.why?' · ':''}${qfmt(x.qty)} in stock`:' · new item'}</span></span>
     <div class="qty sm"><button class="qb press" data-shq="${i.id}|-1" aria-label="Buy one less">${IC.minus}</button><b class="qn">${qfmt(i.want||1)}</b><button class="qb press" data-shq="${i.id}|1" aria-label="Buy one more">${IC.plus}</button></div>
     <button class="rx press" data-shdel="${i.id}" aria-label="Remove ${esc(i.name)}">${IC.close}</button></div>`}).join(''):`<div class="empty"><p>Your shopping list is empty.</p></div>`}</section>
   <button class="btn glassy press sk-mob" data-shopadd>${IC.plus}<span>Add item</span></button>
   <div class="shop-bar${pk?' on':''}"><span>${pk} picked</span><button class="btn gold press" data-shopbill>${IC.receipt}<span>Enter picked on a bill</span></button></div>
  </main>`}
function shopAddSheet(){openSheet(`<div class="sheet-head"><div><div class="eyebrow">Shopping list</div><h2>Add an item</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll form"><div class="fgroup"><div class="ftitle">From your stock</div><label class="search glass">${IC.search}<input id="saq" type="search" placeholder="Search your stock…" autocomplete="off" aria-label="Search your stock"></label><div id="sares" class="pick-res"></div></div>
   <div class="fgroup"><div class="ftitle">Something new</div><div class="flabel">Not in your stock yet</div><form id="sanew" class="row-form">${fld('name','Item name')}<button class="btn gold press" type="submit">${IC.plus}<span>Add</span></button></form></div></div>`,{label:'Add to shopping list',wide:true});drawSares()}
function stockPickList(q,exclude,attr){q=fold(q||'').trim();return STOCK.filter(x=>!exclude.has(x.id)&&(!q||fold([x.name,x.brand,x.shade,(shadeInfo(x)||{}).name,SCN[x.cat]].join(' ')).includes(q))).sort((a,b)=>SCAT.findIndex(c=>c[0]===a.cat)-SCAT.findIndex(c=>c[0]===b.cat)||a.name.localeCompare(b.name,undefined,{numeric:true})).slice(0,8)
  .map(x=>`<button type="button" class="rres-i press" ${attr}="${x.id}">${stIcon(x)}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">${qfmt(x.qty)} in stock · ${esc(SCN[x.cat])}</span></span>${IC.plus}</button>`).join('')||'<p class="muted">Nothing matches.</p>'}
function drawSares(){const b=$('#sares');if(b)b.innerHTML=stockPickList(($('#saq')||{}).value,new Set(shopOpen().map(i=>i.sid).filter(Boolean)),'data-sapick')}

/* ================= PURCHASE BILL (stock coming in) ================= */
let BF=null;
function billForm(lines=[],fromShop=[],draft=null){BF=draft?{taxMode:'add',...draft,lines:draft.lines.map(l=>({...l})),fromShop:[...(draft.fromShop||[])],draftId:draft.id,editId:draft.editId||''}:{date:TODAY,supplier:'',tax:'',taxMode:'add',gstMan:'',qstMan:'',lines,fromShop,draftId:''};
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${BF.editId?'Editing a saved bill':BF.draftId?'Unfinished bill':'Stock coming in'}</div><h2>Purchase bill</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="bf" novalidate autocomplete="off">
   <div class="fgroup"><div class="two">${fld('bdate','Date',BF.date||TODAY,'date')}${fld('supplier','Where you bought it',BF.supplier)}</div></div>
   <div class="fgroup"><div class="ftitle">What you bought</div><div id="blines"></div>
    <div class="rsearch" id="bsr" hidden><label class="search glass">${IC.search}<input id="bq" type="search" placeholder="Search your stock…" autocomplete="off" aria-label="Search your stock"></label><div id="bres" class="pick-res"></div></div>
    <div class="b-adds"><button type="button" class="btn glassy press" data-badd>${IC.plus}<span>From your stock</span></button><button type="button" class="btn glassy press" data-bnew>${IC.plus}<span>New product</span></button></div></div>
   <div class="fgroup qtax"><div class="ftitle">Quebec taxes</div>
    <div class="rf-chips" id="btm">${[['add','Add GST + QST'],['incl','Prices include taxes'],['none','No taxes']].map(([k,l])=>`<button type="button" class="chip press${BF.taxMode===k?' on':''}" data-btm="${k}">${l}</button>`).join('')}</div>
    <div class="qt-lines"><div class="sp-tot"><span>Before taxes</span><b id="bsub">$0.00</b></div>
     <label class="sp-tot qt-in"><span>GST 5 %</span><span class="qt-amt">$<input name="gst" type="number" inputmode="decimal" step="0.01" value="${BF.gstMan||''}" placeholder="0.00"></span></label>
     <label class="sp-tot qt-in"><span>QST 9.975 %</span><span class="qt-amt">$<input name="qst" type="number" inputmode="decimal" step="0.01" value="${BF.qstMan||''}" placeholder="0.00"></span></label></div>
    <div class="sp-tot grand"><span>Total paid</span><b id="btot">$0.00</b></div>
    <p class="muted qt-note">Worked out for you. Change an amount if your receipt is different by a few cents.</p></div>
   <div class="form-err" id="berr"></div>
   <div class="form-btns three"><button type="button" class="btn ghost press" data-close>Cancel</button>${BF.editId?'':`<button type="button" class="btn glassy press" data-bdraft>${IC.receipt}<span>Save for later</span></button>`}<button type="submit" class="btn gold press">${IC.check}<span>Add to stock</span></button></div>
   ${BF.draftId?`<button type="button" class="del press" data-ddel="${BF.draftId}">${IC.trash}<span>Delete this unfinished bill</span></button>`:''}
  </form>`,{label:'Purchase bill',wide:true});drawBill()}
const saveDrafts=()=>DB.put('meta',{k:'billDrafts',v:DRAFTS});
async function saveDraft(){const f=$('#bf');const d={id:BF.draftId||uid(),date:f.bdate.value||TODAY,supplier:f.supplier.value.trim(),tax:'',taxMode:BF.taxMode,gstMan:BF.gstMan||'',qstMan:BF.qstMan||'',lines:BF.lines.map(l=>({...l})),fromShop:BF.fromShop,saved:TODAY};
  const i=DRAFTS.findIndex(x=>x.id===d.id);if(i>=0)DRAFTS[i]=d;else DRAFTS.push(d);await saveDrafts();closeSheet();toast('Saved for later · finish it any time');refresh()}
const draftTotal=d=>d.taxMode?billTaxes(d.lines,d.taxMode,d.gstMan,d.qstMan).total:d.lines.reduce((a,l)=>a+(+l.qty||0)*(+l.price||0),0)+(+d.tax||0);
function draftsHTML(delay=.05){if(!DRAFTS.length)return '';return `<section class="glass list-card drafts rise" style="animation-delay:${delay}s"><div class="st-gh">${IC.receipt}<h3>Unfinished bills</h3><span>${DRAFTS.length}</span></div>
  ${DRAFTS.map(d=>`<div class="drow"><button class="crow press" data-dopen="${d.id}"><span class="sw ic-sw">${IC.receipt}</span><span class="cmain"><span class="cname">${d.supplier?esc(d.supplier):'Purchase bill'} · ${shortD(d.date)}</span><span class="csub">${d.lines.length} product${d.lines.length===1?'':'s'} · ${money2(draftTotal(d))} so far · tap to finish</span></span><span class="cchev">${IC.next}</span></button></div>`).join('')}</section>`}
function blRow(l,i){const x=l.sid?ST(l.sid):null;return `<div class="blrow" data-bi="${i}">
   <div class="bl-top">${x?stIcon(x):`<span class="sw ic-sw">${IC.box}</span>`}${x?`<b class="bl-n">${esc(x.name)}</b>`:`<label class="fld bl-name"><input data-bl="${i}|name" value="${esc(l.name)}" placeholder=" "><span>New product name *</span></label>`}<button type="button" class="rx press" data-bx="${i}" aria-label="Remove line">${IC.close}</button></div>
   ${x?'':`<div class="bl-new"><select data-bl="${i}|cat" aria-label="Category">${SCAT.map(([k,n])=>`<option value="${k}"${l.cat===k?' selected':''}>${n}</option>`).join('')}</select><input data-bl="${i}|size" value="${esc(l.size||'')}" placeholder="Size, e.g. 60 ml" aria-label="Size"></div>`}
   <div class="bl-nums"><label class="bnum"><span>Qty</span><input type="number" inputmode="decimal" step="any" min="0" data-bl="${i}|qty" value="${esc(l.qty)}"></label><span class="bx">×</span><label class="bnum"><span>Price each $</span><input type="number" inputmode="decimal" step="any" min="0" data-bl="${i}|price" value="${esc(l.price)}"></label><b class="bl-t" id="blt${i}">${money2((+l.qty||0)*(+l.price||0))}</b></div></div>`}
function drawBill(){const b=$('#blines');if(!b)return;b.innerHTML=BF.lines.length?BF.lines.map(blRow).join(''):'<p class="muted">Add what you bought: from your stock, or a new product.</p>';billTot()}
const GST=.05,QST=.09975,r2=v=>Math.round(v*100)/100;
const tGST=v=>Math.round(Math.round(v*100)*5/100)/100,tQST=v=>Math.round(Math.round(v*100)*9975/100000)/100,man=v=>v!==''&&v!=null,pos=v=>Math.max(0,+v||0);
function billTaxes(lines,mode,gm,qm){const sum=r2(lines.reduce((a,l)=>a+(+l.qty||0)*(+l.price||0),0));let sub=sum,g=0,q=0;
  if(mode==='add'){g=man(gm)?pos(gm):tGST(sum);q=man(qm)?pos(qm):tQST(sum)}
  else if(mode==='incl'){sub=r2(sum/(1+GST+QST));g=man(gm)?pos(gm):tGST(sub);q=man(qm)?pos(qm):r2(sum-sub-g);if(man(gm)||man(qm))sub=r2(sum-g-q)}
  const total=mode==='incl'?sum:r2(sub+g+q);return {sub,gst:g,qst:q,total}}
function billTot(){const f=$('#bf');if(!f)return 0;const t=billTaxes(BF.lines,BF.taxMode,BF.gstMan,BF.qstMan);
  $('#bsub').textContent=money2(t.sub);$('#btot').textContent=money2(t.total);
  for(const k of ['gst','qst']){const i=f[k];i.disabled=BF.taxMode==='none';if(document.activeElement!==i)i.value=BF.taxMode==='none'?'':(BF[k+'Man']!==''&&BF[k+'Man']!=null?BF[k+'Man']:t[k].toFixed(2))}
  $('.qt-lines').classList.toggle('off',BF.taxMode==='none');return t.total}
async function saveBill(f){const fd=Object.fromEntries(new FormData(f));const lines=BF.lines.filter(l=>(l.sid||(l.name||'').trim())&&+l.qty>0);
  if(!lines.length){$('#berr').textContent='Add at least one product with a quantity.';return}
  if(BF.lines.some(l=>!l.sid&&!(l.name||'').trim()&&+l.qty>0)){$('#berr').textContent='Write a name for each new product.';return}
  let oldId='';if(BF.editId){const ob=BILLS.find(x=>x.id===BF.editId);if(ob){for(const l of ob.lines){const x=ST(l.sid);if(x){x.qty=Math.max(0,Math.round(((+x.qty||0)-l.qty)*10000)/10000);await DB.put('stock',{...x})}}await DB.del('bills',ob.id);BILLS=BILLS.filter(x=>x!==ob);oldId=ob.id}}
  const sup=(fd.supplier||'').trim(),out=[],tx=billTaxes(lines,BF.taxMode,BF.gstMan,BF.qstMan),gross=lines.reduce((a,l)=>a+(+l.qty||0)*(+l.price||0),0),k=BF.taxMode==='add'&&gross?tx.total/gross:1;
  for(const l of lines){let x=l.sid?ST(l.sid):null;
    if(x){x.qty=Math.round(((+x.qty||0)+ +l.qty)*10000)/10000;if(+l.price>0){x.cost=r2(+l.price*k);x.costBase=BF.taxMode==='incl'?r2(+l.price/(1+GST+QST)):+l.price}if(sup&&!x.supplier)x.supplier=sup;if(!isLow(x))x.dismissed=false;x.updated=TODAY;await DB.put('stock',{...x})}
    else{x={id:uid(),cat:l.cat||'other',brand:'',name:l.name.trim(),line:'',shade:'',size:(l.size||'').trim(),qty:+l.qty,min:0,cost:+l.price?r2(+l.price*k):'',costBase:+l.price?(BF.taxMode==='incl'?r2(+l.price/(1+GST+QST)):+l.price):'',supplier:sup,notes:'',updated:TODAY};await DB.put('stock',x);STOCK.push(x)}
    out.push({sid:x.id,name:x.name,qty:+l.qty,price:+l.price||0});await logStock(x,`+${qfmt(+l.qty)} from ${oldId?'edited ':''}bill${sup?' · '+sup:''} · now ${qfmt(x.qty)}`)}
  const bill={id:oldId||uid(),date:fd.bdate||TODAY,supplier:sup,lines:out,taxMode:BF.taxMode,sub:tx.sub,gst:tx.gst,qst:tx.qst,tax:r2(tx.gst+tx.qst),total:tx.total};await DB.put('bills',bill);BILLS.push(bill);
  if(BF.fromShop.length){SHOP=SHOP.filter(i=>!BF.fromShop.includes(i.id));await saveShop()}
  if(BF.draftId){DRAFTS=DRAFTS.filter(d=>d.id!==BF.draftId);await saveDrafts()}
  closeSheet();toast(`${oldId?'Bill updated':'Bill saved'} · ${out.length} product${out.length>1?'s':''} added to stock · ${money2(bill.total)}`);refresh()}

/* ================= WASTE + EXPENSES ================= */
let WF=null;
function wasteForm(){WF={sid:''};openSheet(`<div class="sheet-head"><div><div class="eyebrow">Product lost</div><h2>Record waste</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="wf" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">Which product</div><div id="wpick"></div></div>
   <div class="fgroup"><div class="ftitle">How much</div><div class="two"><label class="ramt big"><input type="number" inputmode="decimal" step="any" min="0" name="amt" placeholder="0" aria-label="Amount wasted"><span id="wu">pcs</span></label>${fld('wdate','Date',TODAY,'date')}</div><div class="hint" id="wval"></div></div>
   <div class="fgroup"><div class="ftitle">Why</div>${chips('reason',['Expired','Mixed too much','Spilled','Damaged','Other'],'Mixed too much')}${area('note','Note (optional)','',2)}</div>
   <div class="form-err" id="werr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">Take out of stock</button></div></form>`,{label:'Record waste',wide:true});drawWpick()}
function drawWpick(){const b=$('#wpick');if(!b)return;const x=WF.sid?ST(WF.sid):null;
  if(x){const {u}=unitOf(x);b.innerHTML=`<div class="picked">${stIcon(x)}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">${qfmt(x.qty)} in stock</span></span><button type="button" class="link" data-wun>Change</button></div>`;$('#wu').textContent=u;wasteVal()}
  else b.innerHTML=`<label class="search glass">${IC.search}<input id="wq" type="search" placeholder="Search your stock…" autocomplete="off" aria-label="Search your stock"></label><div id="wres" class="pick-res">${stockPickList('',new Set(),'data-wpk')}</div>`}
function wasteVal(){const x=WF&&WF.sid?ST(WF.sid):null,f=$('#wf');if(!x||!f)return 0;const amt=+f.amt.value||0,v=amt/unitOf(x).per*(+x.cost||0);$('#wval').textContent=amt?(x.cost?`Worth about ${money2(v)}`:'Add a cost to this product to see what it’s worth.'):'';return v}
async function saveWaste(f){const x=WF.sid?ST(WF.sid):null,amt=+f.amt.value||0;if(!x)return $('#werr').textContent='Choose the product.';if(!amt)return $('#werr').textContent='Write how much.';{const have=(+x.qty||0)*unitOf(x).per;if(amt>have+1e-9)return $('#werr').textContent=`You only have ${amtFmt(Math.round(have*100)/100,unitOf(x).u)} in stock. Fix the stock count first if it’s wrong.`}
  const {u,per}=unitOf(x),fd=Object.fromEntries(new FormData(f)),before=stockAlerts().map(y=>y.id);x.qty=Math.max(0,Math.round(((+x.qty||0)-amt/per)*10000)/10000);x.updated=TODAY;await DB.put('stock',{...x});
  const w={id:uid(),date:fd.wdate||TODAY,sid:x.id,name:x.name,amt,unit:u,value:amt/per*(+x.cost||0),reason:fd.reason||'Other',note:(fd.note||'').trim()};await DB.put('waste',w);await logStock(x,`−${amtFmt(amt,u)} thrown away (${w.reason}) · now ${qfmt(x.qty)}`);WASTE.push(w);closeSheet();toast(`Waste recorded · ${amtFmt(amt,u)} of ${x.name}`);alertToast(before);refresh()}
const EXP_CATS=['Rent','Tools, kits & equipment','Supplies','Marketing','Education','Phone & internet','Insurance','Other'];
let EF={mode:'add',g:'',q:''};
function expenseForm(ed){const E=ed||{};EF={mode:E.taxMode||(ed?'none':'add'),g:E.gst!=null&&ed?String(E.gst):'',q:E.qst!=null&&ed?String(E.qst):'',editId:ed?ed.id:''};const amt0=ed?(EF.mode==='add'?(E.sub!=null?E.sub:E.amount):E.amount):'';if(ed&&EF.mode!=='none'){const au=billTaxes([{qty:1,price:+amt0||0}],EF.mode,'','');if(Math.abs(au.gst-(+E.gst||0))<.001)EF.g='';if(Math.abs(au.qst-(+E.qst||0))<.001)EF.q=''}openSheet(`<div class="sheet-head"><div><div class="eyebrow">Money out</div><h2>${ed?'Edit expense':'Add an expense'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="ef" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">What for</div>${chips('cat',EXP_CATS,E.cat||'Tools, kits & equipment')}</div>
   <div class="fgroup">${fld('item','What you bought, e.g. new scissors, colour kit',E.item||(ed&&!E.item?E.note||'':''))}<div class="two">${fld('qty2','How many',String(E.qty||1),'number','inputmode="numeric" min="1"')}${fld('edate','Date',E.date||TODAY,'date')}</div>${fld('supplier','Where you bought it',E.supplier||'')}</div>
   <div class="fgroup qtax"><div class="ftitle">Price & Quebec taxes</div>
    <div class="rf-chips" id="etm">${[['add','Add GST + QST'],['incl','Price includes taxes'],['none','No taxes']].map(([k,l])=>`<button type="button" class="chip press${k===EF.mode?' on':''}" data-etm="${k}">${l}</button>`).join('')}</div>
    ${fld('amount','Price $ (all items together) *',String(amt0),'number','inputmode="decimal" step="any"')}
    <div class="qt-lines"><div class="sp-tot"><span>Before taxes</span><b id="esub">$0.00</b></div>
     <label class="sp-tot qt-in"><span>GST 5 %</span><span class="qt-amt">$<input name="gst" type="number" inputmode="decimal" step="0.01" placeholder="0.00"></span></label>
     <label class="sp-tot qt-in"><span>QST 9.975 %</span><span class="qt-amt">$<input name="qst" type="number" inputmode="decimal" step="0.01" placeholder="0.00"></span></label></div>
    <div class="sp-tot grand"><span>Total paid</span><b id="etot">$0.00</b></div></div>
   ${fld('note','Note (optional)',ed&&E.item?(E.note||'').split(' · ').slice(1).join(' · '):'')}
   <div class="form-err" id="eerr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${IC.check}<span>${ed?'Save changes':'Save expense'}</span></button></div></form>`,{label:'Add expense',wide:true});expTot()}
function expTot(){const f=$('#ef');if(!f)return;const t=billTaxes([{qty:1,price:+f.amount.value||0}],EF.mode,EF.g,EF.q);
  $('#esub').textContent=money2(t.sub);$('#etot').textContent=money2(t.total);
  for(const k of ['gst','qst']){const i=f[k],man=EF[k[0]];i.disabled=EF.mode==='none';if(document.activeElement!==i)i.value=EF.mode==='none'?'':(man!==''?man:t[k].toFixed(2))}
  $('.qt-lines',f).classList.toggle('off',EF.mode==='none');return t}
async function saveExpense(f){const fd=Object.fromEntries(new FormData(f));if(!(+fd.amount>0))return $('#eerr').textContent='Write the price.';
  const t=expTot(),item=(fd.item||'').trim(),n=Math.max(1,+fd.qty2||1);
  const e={id:EF.editId||uid(),date:fd.edate||TODAY,cat:fd.cat||'Other',item,qty:n,supplier:(fd.supplier||'').trim(),taxMode:EF.mode,sub:t.sub,gst:t.gst,qst:t.qst,amount:t.total,note:[n>1&&item?n+' × '+item:item,(fd.note||'').trim()].filter(Boolean).join(' · ')};
  await DB.put('expenses',e);EXPS=EXPS.filter(x=>x.id!==e.id);EXPS.push(e);closeSheet();toast(`${EF.editId?'Expense updated':'Expense saved'} · ${money2(e.amount)}`);refresh()}

/* ================= MONEY ================= */
const baseCost=x=>x.costBase!=null&&x.costBase!==''?+x.costBase:(+x.cost||0);
const stockValue=()=>STOCK.reduce((t,x)=>t+(+x.qty||0)*(+x.cost||0),0);
function rangeOf(k){const y=today.getFullYear(),m=today.getMonth(),pad=d=>iso(d);
  if(k==='month')return [pad(new Date(y,m,1)),pad(new Date(y,m+1,0))];if(k==='last')return [pad(new Date(y,m-1,1)),pad(new Date(y,m,0))];if(k==='year')return [pad(new Date(y,0,1)),pad(new Date(y,11,31))];return ['0000','9999']}
function moneyFor(k){const [a,b]=rangeOf(k),inR=d=>d>=a&&d<=b;const done=APPTS.filter(x=>x.status==='done'&&inR(x.date));
  const services=done.reduce((t,x)=>t+(+x.price||0),0),tips=done.reduce((t,x)=>t+(+x.tip||0),0),sl=SALES.filter(x=>inR(x.date)),shop=sl.reduce((t,x)=>t+(+x.total||0),0),income=services+tips+shop;
  const bills=BILLS.filter(x=>inR(x.date)),purchases=bills.reduce((t,x)=>t+(+x.total||0),0),exps=EXPS.filter(x=>inR(x.date)),other=exps.reduce((t,x)=>t+(+x.amount||0),0),wl=WASTE.filter(x=>inR(x.date)),waste=wl.reduce((t,x)=>t+(+x.value||0),0);
  const P=profitIn(inR);
  return {income,services,tips,shop,sl,visits:done.length,purchases,other,spent:purchases+other,waste,used:P.used,shopCost:P.shopCost,svcP:P.svcP,shopP:P.shopP,profit:P.profit,bills,exps,wl}}
/* profit = (what clients paid − products used on them) + (shop sales − what those products cost you) − expenses − waste.
   Product purchase bills are not taken off: they become stock, and count when used or sold. */
function profitIn(inR){const done=APPTS.filter(x=>x.status==='done'&&inR(x.date)),sl=SALES.filter(x=>inR(x.date));
  const services=done.reduce((t,x)=>t+(+x.price||0),0),tips=done.reduce((t,x)=>t+(+x.tip||0),0),shop=sl.reduce((t,x)=>t+(+x.total||0),0);
  const used=done.reduce((t,x)=>t+useCost(x),0),shopCost=sl.reduce((t,x)=>t+(x.lines||[]).reduce((s2,l)=>s2+(+l.cost||0)*(+l.qty||0),0),0);
  const other=EXPS.filter(x=>inR(x.date)).reduce((t,x)=>t+(+x.amount||0),0),waste=WASTE.filter(x=>inR(x.date)).reduce((t,x)=>t+(+x.value||0),0),purchases=BILLS.filter(x=>inR(x.date)).reduce((t,x)=>t+(+x.total||0),0);
  const svcP=services+tips-used,shopP=shop-shopCost;
  return {done,sl,services,tips,shop,sales:services+tips+shop,used,shopCost,svcP,shopP,other,waste,purchases,profit:svcP+shopP-other-waste}}
let MP='month';
function moneyPage(){const m=moneyFor(MP),sv=stockValue(),noCost=STOCK.filter(x=>!(+x.cost)).length;
  const ent=[...m.bills.map(b=>({d:b.date,k:'bill',id:b.id,t:`Purchase bill${b.supplier?' · '+b.supplier:''}`,s:`${b.lines.length} product${b.lines.length>1?'s':''}`,v:-b.total,ic:IC.receipt})),
    ...m.exps.map(e=>({d:e.date,k:'exp',id:e.id,t:e.cat,s:e.note,v:-e.amount,ic:IC.money})),...m.wl.map(w=>({d:w.date,k:'waste',id:w.id,t:`Waste · ${w.name}`,s:`${amtFmt(w.amt,w.unit)} · ${w.reason}`,v:-w.value,ic:IC.waste,soft:1}))].sort((a,b)=>b.d.localeCompare(a.d));
  $('#app').innerHTML=`<main class="page sub-page money-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Your business</div><h1>Money</h1></div></header>
   <div class="seg rise" id="mp-s" style="animation-delay:.03s">${[['month','This month'],['last','Last month'],['year','This year'],['all','All time']].map(([k,l])=>`<button class="seg-b${MP===k?' on':''}" data-mp="${k}">${l}</button>`).join('')}<i class="seg-ink"></i></div>
   <section class="mbig rise" style="animation-delay:.06s">
    <div class="glass mb"><span class="k">Total sales</span><b>${money2(m.income)}</b><small>${m.visits} appointment${m.visits===1?'':'s'}${m.tips?` · ${money2(m.tips)} tips`:''} · ${money2(m.shop)} shop</small></div>
    <div class="glass mb profit ${m.profit<0?'neg':''}"><span class="k">Profit</span><b>${money2(m.profit)}</b><small>services + shop profit${m.other||m.waste?' − expenses & waste':''}</small></div>
    <div class="glass mb"><span class="k">Services profit</span><b class="${m.svcP<0?'negv':''}">${money2(m.svcP)}</b><small>${money2(m.services+m.tips)} paid − ${money2(m.used)} products used</small></div>
    <div class="glass mb"><span class="k">Shop profit</span><b class="${m.shopP<0?'negv':''}">${money2(m.shopP)}</b><small>${money2(m.shop)} sold − ${money2(m.shopCost)} cost</small></div>
    <div class="glass mb"><span class="k">Expenses</span><b>${money2(m.other)}</b><small>${m.waste?`+ ${money2(m.waste)} thrown away`:'rent, tools… not products'}</small></div>
    <div class="glass mb"><span class="k">Stock value</span><b>${money2(sv)}</b><small>${noCost?`${noCost} product${noCost>1?'s have':' has'} no cost yet`:'what’s on your shelf now'}</small></div>
    <div class="glass mb mb-wide"><span class="k">Bought for stock</span><b>${money2(m.purchases)}</b><small>purchase bills · not taken off the profit: it counts when you use or sell the product</small></div>
   </section>
   <div class="m-acts rise" style="animation-delay:.09s"><button class="btn glassy press" data-gosell>${IC.cart}<span>Sell</span></button><button class="btn glassy press" data-bill>${IC.receipt}<span>Purchase bill</span></button><button class="btn glassy press" data-expnew>${IC.money}<span>Expense</span></button><button class="btn glassy press" data-wastenew>${IC.waste}<span>Waste</span></button></div>
   ${draftsHTML(.11)}
   ${m.sl.length?`<section class="glass list-card rise" style="animation-delay:.115s"><div class="st-gh"><h3>Shop sales</h3><span>${money2(m.shop)}</span></div>${m.sl.slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||'')).map(x=>`<button class="crow press mrow" data-saleopen="${x.id}"><span class="sw ic-sw">${IC.cart}</span><span class="cmain"><span class="cname">${esc(x.clientName||'Walk-in client')}</span><span class="csub">${shortD(x.date)} · ${esc(x.no)} · ${esc(x.payment)}</span></span><b class="mv in">+${money2(x.total)}</b></button>`).join('')}</section>`:''}
   <section class="glass list-card rise" style="animation-delay:.12s"><div class="st-gh"><h3>Money out</h3><span>${ent.length}</span></div>
    ${ent.length?ent.map(e=>`<button class="crow press mrow" data-ment="${e.k}|${e.id}"><span class="sw ic-sw">${e.ic}</span><span class="cmain"><span class="cname">${esc(e.t)}</span><span class="csub">${shortD(e.d)}${e.s?' · '+esc(e.s):''}</span></span><b class="mv${e.soft?' soft':''}">${money2(e.v)}</b></button>`).join(''):'<p class="muted" style="padding:6px 8px 12px">Nothing recorded for this period.</p>'}</section>
  </main>`;requestAnimationFrame(()=>inkSeg('#mp-s'))}
async function moneyEntry(k,id){if(k==='bill'){const b=BILLS.find(x=>x.id===id);openSheet(`<div class="sheet-head"><div><div class="eyebrow">${longD(b.date)}</div><h2>Purchase bill</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   <div class="sheet-scroll ad">${b.supplier?`<p class="muted">${esc(b.supplier)}</p>`:''}<div class="ad-box">${b.lines.map(l=>`<div class="sp-tot"><span>${esc(l.name)} · ${qfmt(l.qty)} × ${money2(l.price)}</span><b>${money2(l.qty*l.price)}</b></div>`).join('')}${b.gst!=null?`<div class="sp-tot"><span>Before taxes</span><b>${money2(b.sub)}</b></div><div class="sp-tot"><span>GST 5 %</span><b>${money2(b.gst)}</b></div><div class="sp-tot"><span>QST 9.975 %</span><b>${money2(b.qst)}</b></div>${b.taxMode==='incl'?'<p class="muted">Prices on this bill included taxes.</p>':''}`:b.tax?`<div class="sp-tot"><span>Taxes</span><b>${money2(b.tax)}</b></div>`:''}<div class="sp-tot grand"><span>Total</span><b>${money2(b.total)}</b></div></div>
   <button class="btn glassy press wide-btn" data-bedit="${id}">${IC.edit}<span>Edit this bill</span></button>
   <button class="del press" data-mdel="bill|${id}">${IC.trash}<span>Delete bill (takes these quantities back out of stock)</span></button></div>`,{label:'Bill',wide:true});return}
  return histMoney(k,id)}
function histMoney(k,id){const e=k==='exp'?EXPS.find(x=>x.id===id):WASTE.find(x=>x.id===id);if(!e)return;
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${longD(e.date)}</div><h2>${k==='exp'?'Expense':'Waste'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   <div class="sheet-scroll ad"><div class="ad-box">${k==='exp'?`<div class="sp-tot"><span>${esc(e.cat)}</span><b>${money2(e.amount)}</b></div>${e.supplier?`<p class="muted">${esc(e.supplier)}</p>`:''}${e.note?`<p class="muted">${esc(e.note)}</p>`:''}${e.gst!=null?`<div class="sp-tot"><span>Before taxes</span><b>${money2(e.sub)}</b></div><div class="sp-tot"><span>GST 5 %</span><b>${money2(e.gst)}</b></div><div class="sp-tot"><span>QST 9.975 %</span><b>${money2(e.qst)}</b></div>`:''}`:`<div class="sp-tot"><span>${esc(e.name)} · ${amtFmt(e.amt,e.unit)}</span><b>${money2(e.value)}</b></div><p class="muted">${esc(e.reason)}</p>`}</div>
   ${k==='exp'?`<button class="btn glassy press wide-btn" data-eedit="${id}">${IC.edit}<span>Edit this expense</span></button>`:''}
   <button class="del press" data-mdel="${k}|${id}">${IC.trash}<span>${k==='exp'?'Delete this expense':'Delete this waste (puts the amount back in stock)'}</span></button></div>`,{label:k==='exp'?'Expense':'Waste',wide:true})}
async function delMoney(k,id){if(k==='bill'){const b=BILLS.find(x=>x.id===id);for(const l of b.lines){const x=ST(l.sid);if(x){x.qty=Math.max(0,Math.round(((+x.qty||0)-l.qty)*10000)/10000);await DB.put('stock',{...x})}}await DB.del('bills',id);BILLS=BILLS.filter(x=>x!==b);closeSheet()}
  if(k==='exp'){await DB.del('expenses',id);EXPS=EXPS.filter(x=>x.id!==id)}
  if(k==='waste'){const w=WASTE.find(x=>x.id===id),x=ST(w.sid);if(x){x.qty=Math.round(((+x.qty||0)+w.amt/unitOf(x).per)*10000)/10000;await DB.put('stock',{...x})}await DB.del('waste',id);WASTE=WASTE.filter(y=>y!==w)}
  closeSheet();toast('Deleted');refresh()}

/* ================= RESERVE / USE PRODUCTS ================= */
let RS={list:[],except:'',mode:'book'};
function rsvInfo(r){const x=ST(r.sid);if(!x)return ['','This product was deleted from stock.'];const {u,per}=unitOf(x),have=(+x.qty||0)*per,others=reservedItems(x.id,RS.except)*per,need=+r.amt||0,after=have-others-need,min=(+x.min||0)*per;
  let t=`${amtFmt(have,u)} in stock`;if(RS.mode==='kit')return ['',t+(need?` · enough for about ${Math.floor(have/need)} client${Math.floor(have/need)===1?'':'s'}`:'')];if(others)t+=` · ${amtFmt(others,u)} reserved for other bookings`;
  if(after<0)return ['bad',`${t} · short by ${amtFmt(-after,u)}. It goes on your shopping list.`];
  if(need&&after<=min)return ['warn',`${t} · ${amtFmt(after,u)} left after this. It goes on your shopping list.`];
  return ['',`${t}${need?` · ${amtFmt(after,u)} left after this`:''}`]}
function rsvRow(r,i){const x=ST(r.sid);const {u}=unitOf(x||{}),[cls,info]=rsvInfo(r);
  return `<div class="rrow rise" data-ri="${i}">${x?stIcon(x):'<span class="sw ic-sw">?</span>'}<div class="rmain"><b>${esc(x?x.name:'Deleted product')}</b><small class="rinfo ${cls}">${info}</small>${x&&u==='pcs'?`<button type="button" class="link sm rsz-b press" data-rsize="${i}">Count in ml or g · set the size</button><div class="rsz" hidden><span class="flabel">Size of one ${esc(x.name)}</span><div class="rsz-in"><input type="number" inputmode="decimal" step="any" min="0" placeholder="250" data-rsizen="${i}" aria-label="Size of one"><div class="chips rsz-u"><button type="button" class="chip on" data-rsizeu="ml">ml</button><button type="button" class="chip" data-rsizeu="g">g</button></div><button type="button" class="btn ink sm press" data-rsizeok="${i}">Save</button></div></div>`:''}</div>
   <label class="ramt"><input type="number" inputmode="decimal" step="any" min="0" data-ramt="${i}" value="${esc(r.amt)}" placeholder="0" aria-label="Amount of ${esc(x?x.name:'')}"><span>${u}</span></label>
   <button type="button" class="rx press" data-rx="${i}" aria-label="Remove">${IC.close}</button></div>`}
async function setSizeFromRow(i){const r=RS.list[i],x=r&&ST(r.sid);if(!x)return;const row=$(`.rrow[data-ri="${i}"]`),n=+($('[data-rsizen]',row)||{}).value,u=($('[data-rsizeu].on',row)||{}).dataset?.rsizeu||'ml';
  if(!(n>0)){toast('Write the size of one, for example 250');$('[data-rsizen]',row)?.focus();return}
  x.size=`${n} ${u}`;x.updated=TODAY;await DB.put('stock',{...x});await logStock(x,`Size set to ${n} ${u}`);
  RS.list.forEach(y=>{if(y.sid===x.id&&y.amt!==''&&y.amt!=null)y.amt=Math.round(+y.amt*n*100)/100});
  let kc=0;KITS.forEach(k=>k.items.forEach(it=>{if(it.sid===x.id){it.amt=Math.round(+it.amt*n*100)/100;kc++}}));if(kc)await saveKits();
  for(const ap of APPTS){let ch=false;for(const f of ['reserve','used','lastUsed'])(ap[f]||[]).forEach(y=>{if(y.sid===x.id&&y.amt!==''&&y.amt!=null){y.amt=Math.round(+y.amt*n*100)/100;ch=true}});if(ch)await DB.put('appts',ap)}
  drawRsv();toast(`${x.name} · counted in ${u} now`)}
function drawRsv(){const box=$('#rsv');if(!box)return;box.innerHTML=`${RS.list.map(rsvRow).join('')}
  <div class="rsearch" hidden><label class="search glass">${IC.search}<input id="rq" type="search" placeholder="Search your stock: 7-1, developer…" autocomplete="off" aria-label="Search your stock"></label><div id="rres"></div></div>
  ${RS.mode!=='kit'&&KITS.length?`<div class="rkits"><span class="flabel">Add a kit</span>${KITS.map(k=>`<button type="button" class="chip press" data-rkit="${k.id}">${IC.plus}<span>${esc(k.name)}</span></button>`).join('')}</div>`:''}
  <button type="button" class="btn glassy press radd" data-radd>${IC.plus}<span>${RS.mode==='use'?'Add a product you used':RS.mode==='kit'?'Add a product':'Reserve a product'}</span></button>`;drawKitCost()}
function drawRres(){const box=$('#rres');if(!box)return;const q=fold(($('#rq')||{}).value||'').trim(),taken=new Set(RS.list.map(r=>r.sid));
  if(!STOCK.length){box.innerHTML='<p class="muted">No products in your stock yet. Add them on the Stock page.</p>';return}
  const l=STOCK.filter(x=>!taken.has(x.id)&&(!q||fold([x.name,x.brand,x.shade,(shadeInfo(x)||{}).name,SCN[x.cat]].join(' ')).includes(q))).sort((a,b)=>SCAT.findIndex(c=>c[0]===a.cat)-SCAT.findIndex(c=>c[0]===b.cat)||a.name.localeCompare(b.name,undefined,{numeric:true})).slice(0,8);
  box.innerHTML=l.length?l.map(x=>{const {u,per}=unitOf(x),f=freeItems(x,RS.except)*per;return `<button type="button" class="rres-i press" data-rpick="${x.id}">${stIcon(x)}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub ${f<=0?'bad':''}">${amtFmt(Math.max(0,f),u)} free · ${esc(SCN[x.cat])}</span></span>${IC.plus}</button>`}).join(''):'<p class="muted">Nothing matches.</p>'}
/* ================= SETTINGS ================= */
function settingsPage(){const n=SVCS.filter(x=>(x.name||'').trim()).length;
  $('#app').innerHTML=`<main class="page sub-page set-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Miha Studio</div><h1>Settings</h1></div></header>
   <section class="glass list-card rise" style="animation-delay:.06s">
    <button class="crow press" data-go="services"><span class="set-ic">${IC.receipt}</span><span class="cmain"><span class="cname">Services & prices</span><span class="csub">${n} services · time and starting price</span></span><span class="cchev">${IC.next}</span></button>
    <button class="crow press" data-go="reports"><span class="set-ic">${IC.chart}</span><span class="cmain"><span class="cname">Reports</span><span class="csub">Money in & out, appointments, clients, services, products</span></span><span class="cchev">${IC.next}</span></button>
    <button class="crow press" data-go="history"><span class="set-ic">${IC.hist}</span><span class="cmain"><span class="cname">History</span><span class="csub">Every bill, expense, waste, appointment and stock change</span></span><span class="cchev">${IC.next}</span></button>
   </section>
   <section class="glass list-card rise" style="animation-delay:.1s">
    <button class="crow press" data-go="display"><span class="set-ic">${IC.sun}</span><span class="cmain"><span class="cname">Display</span><span class="csub">${(()=>{const d=getDisp();return ({day:'Day',night:'Night',auto:'Follows your phone'})[d.mode]+' · '+ACCENTS.find(x=>x[0]===d.accent)[1]})()}</span></span><span class="cchev">${IC.next}</span></button>
    <button class="crow press" data-go="backup"><span class="set-ic">${IC.share}</span><span class="cmain"><span class="cname">Backup & restore</span><span class="csub">${(()=>{const l=localStorage.getItem('miha-lastbackup');return l?'Last backup '+shortD(l):'<b class="due">No backup yet</b>'})()}</span></span><span class="cchev">${IC.next}</span></button>
    <button class="crow press" data-go="security"><span class="set-ic">${IC.lock}</span><span class="cmain"><span class="cname">Password</span><span class="csub">Change it, recovery code, lock by itself</span></span><span class="cchev">${IC.next}</span></button>
    <button class="crow press" data-go="online"><span class="set-ic">${IC.share}</span><span class="cmain"><span class="cname">Online copy <i class="oc-dot ${ocStatus()[0]}"></i></span><span class="csub">${OC.sess?esc(OC.sess.user.email):'Not connected · keep your data safe online'}</span></span><span class="cchev">${IC.next}</span></button>
   </section></main>`}
/* ================= history ================= */
const nowISO=()=>{const d=new Date();return TODAY+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
async function logStock(x,s,merge){const at=nowISO(),last=LOG[LOG.length-1];
  if(merge&&last&&last.sid===x.id&&last.m===merge&&last.at.slice(0,10)===TODAY){last.at=at;last.s=`Count changed ${qfmt(last.from)} → ${qfmt(x.qty)}`;if(last.from===x.qty)LOG.pop()}
  else LOG.push(merge?{id:uid(),at,k:'stock',sid:x.id,t:x.name,m:merge,from:+s,s:`Count changed ${qfmt(+s)} → ${qfmt(x.qty)}`}:{id:uid(),at,k:'stock',sid:x.id,t:x.name,s});
  if(LOG.length>3000)LOG=LOG.slice(-3000);await DB.put('meta',{k:'log',v:LOG})}
const HK=[['all','All'],['sale','Shop sales'],['bill','Bills'],['exp','Expenses'],['waste','Waste'],['appt','Appointments'],['people','Clients & leads'],['stock','Stock changes']];
let HF={k:'all',q:'',n:60};
function histItems(){const out=[],svcs=a=>(a.services||[]).join(', ');
  SALES.forEach(x=>out.push({k:'sale',d:x.date,tm:x.time,ic:IC.cart,t:`Shop sale ${x.no} · ${x.clientName||'Walk-in'}`,s:x.lines.map(l=>`${l.name} ×${qfmt(l.qty)}`).join(', '),v:+x.total,open:`sale|${x.id}`}));
  BILLS.forEach(b=>out.push({k:'bill',d:b.date,ic:IC.receipt,t:`Purchase bill${b.supplier?' · '+b.supplier:''}`,s:b.lines.map(l=>`${l.name} ×${qfmt(l.qty)}`).join(', '),v:-b.total,open:`bill|${b.id}`}));
  DRAFTS.forEach(b=>out.push({k:'bill',d:b.date,ic:IC.receipt,t:`Unfinished bill${b.supplier?' · '+b.supplier:''}`,s:`saved, not added to stock yet · ${b.lines.length} product${b.lines.length===1?'':'s'}`,v:-draftTotal(b),soft:1,open:`draft|${b.id}`}));
  EXPS.forEach(e=>out.push({k:'exp',d:e.date,ic:IC.money,t:`Expense · ${e.cat}`,s:e.note||'',v:-e.amount,open:`exp|${e.id}`}));
  WASTE.forEach(w=>out.push({k:'waste',d:w.date,ic:IC.waste,t:`Waste · ${w.name}`,s:`${amtFmt(w.amt,w.unit)} · ${w.reason}`,v:-w.value,soft:1,open:`waste|${w.id}`}));
  APPTS.filter(a=>a.date<=TODAY).forEach(a=>{const st=a.status,done=st==='done';
    out.push({k:'appt',d:a.date,tm:a.start,ic:IC.appts,t:`${nameOf(a)} · ${svcs(a)||'Appointment'}`,s:`${STATUS[st]||st}${a.payment&&done?' · '+a.payment:''}${done&&(a.used||[]).length?` · ${a.used.length} product${a.used.length>1?'s':''} used`:''}`,v:done?(+a.price||0)+(+a.tip||0):null,dim:st==='cancelled'||st==='noshow',open:`appt|${a.id}`})});
  CLIENTS.forEach(c=>c.createdAt&&out.push({k:'people',d:String(c.createdAt).slice(0,10),ic:IC.clients,t:`New client · ${c.name}`,s:c.fromLead?'from a lead':(c.source?'via '+c.source:''),open:`client|${c.id}`}));
  LEADS.forEach(l=>l.createdAt&&out.push({k:'people',d:String(l.createdAt).slice(0,10),ic:IC.leads,t:`New lead · ${l.name}`,s:(l.interest||[]).join(', '),open:`lead|${l.id}`}));
  LOG.forEach(g=>out.push({k:g.k,d:g.at.slice(0,10),tm:g.at.slice(11),ic:IC.stock,t:g.t,s:g.s,open:g.sid&&ST(g.sid)?`stock|${g.sid}`:''}));
  return out.sort((a,b)=>b.d.localeCompare(a.d)||String(b.tm||'').localeCompare(String(a.tm||'')))}
function histPage(){$('#app').innerHTML=`<main class="page sub-page hist-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Settings</div><h1>History</h1></div></header>
   <label class="search glass rise" style="animation-delay:.03s">${IC.search}<input id="hq" type="search" placeholder="Search history…" value="${esc(HF.q)}" autocomplete="off"></label>
   <div class="catbar rise" id="h-c" style="animation-delay:.05s"></div>
   <div id="h-list"></div></main>`;drawHist()}
function drawHist(){const all=histItems(),q=fold(HF.q.trim());const cnt=k=>k==='all'?all.length:all.filter(i=>i.k===k).length;
  $('#h-c').innerHTML=HK.map(([k,l])=>`<button class="cat press${HF.k===k?' on':''}" data-hk="${k}"><span>${l}</span><i>${cnt(k)}</i></button>`).join('');
  let l=all.filter(i=>(HF.k==='all'||i.k===HF.k)&&(!q||fold(i.t+' '+i.s).includes(q)));const more=l.length>HF.n;l=l.slice(0,HF.n);
  if(!l.length){$('#h-list').innerHTML='<section class="glass list-card"><p class="muted" style="padding:14px">Nothing here yet.</p></section>';return}
  const g={};l.forEach(i=>{const m=i.d.slice(0,7);(g[m]=g[m]||[]).push(i)});
  $('#h-list').innerHTML=Object.entries(g).map(([m,it])=>`<section class="glass list-card hist-m"><div class="st-gh"><h3>${dOf(m+'-01').toLocaleDateString('en-CA',{month:'long',year:'numeric'})}</h3><span>${it.length}</span></div>
    ${it.map(i=>`<button class="crow press hrow${i.dim?' dim':''}" ${i.open?`data-hopen="${i.open}"`:'disabled'}><span class="sw ic-sw">${i.ic}</span><span class="cmain"><span class="cname">${esc(i.t)}</span><span class="csub">${shortD(i.d)}${i.tm&&i.k==='stock'?' · '+i.tm:''}${i.s?' · '+esc(i.s):''}</span></span>${i.v!=null&&i.v!==undefined?`<b class="mv${i.soft?' soft':''}${i.v>0?' plus':''}">${i.v>0?'+':''}${money2(i.v)}</b>`:''}</button>`).join('')}</section>`).join('')
   +(more?`<button class="btn glassy press h-more" data-hmore>Show more</button>`:'')}
/* ================= reports ================= */
const RTABS=[['overview','Overview'],['acct','For your accountant'],['money','Money in & out'],['appts','Appointments'],['clients','Clients'],['services','Services'],['products','Products']];
const RPER=[['today','Today'],['week','This week'],['month','This month'],['last','Last month'],['3m','Last 3 months'],['year','This year'],['lastyear','Last year'],['all','All time'],['custom','Pick dates']];
let RP={tab:'overview',per:{},cus:{},f:{money:{show:'all',out:['bill','exp','waste'],pay:'',cat:''},appts:{st:['done','booked','confirmed','cancelled','noshow'],svc:'',q:''},clients:{show:'all',src:''},services:{svc:''},products:{cat:'',show:'all'}},n:80};
const rPer=()=>RP.per[RP.tab]||'month';
function perRange(p,tab){const y=today.getFullYear(),m=today.getMonth(),I=d=>iso(d);
  if(p==='today')return [TODAY,TODAY];
  if(p==='week'){const s=new Date(today);s.setDate(s.getDate()-((s.getDay()+6)%7));const e=new Date(s);e.setDate(s.getDate()+6);return [I(s),I(e)]}
  if(p==='month')return [I(new Date(y,m,1)),I(new Date(y,m+1,0))];
  if(p==='last')return [I(new Date(y,m-1,1)),I(new Date(y,m,0))];
  if(p==='3m')return [I(new Date(y,m-2,1)),I(new Date(y,m+1,0))];
  if(p==='year')return [I(new Date(y,0,1)),I(new Date(y,11,31))];
  if(p==='lastyear')return [I(new Date(y-1,0,1)),I(new Date(y-1,11,31))];
  if(p==='custom'){const c=RP.cus[tab||RP.tab]||{};return [c.a||I(new Date(y,m,1)),c.b||TODAY]}
  const ds=[...APPTS.map(a=>a.date),...CLIENTS.map(c=>(c.createdAt||'').slice(0,10)).filter(Boolean),...BILLS.map(b=>b.date),...EXPS.map(e=>e.date),...WASTE.map(w=>w.date)].sort();const last=ds[ds.length-1]||TODAY;return [ds[0]||TODAY,last>TODAY?last:TODAY]}
function prevRange([a,b]){const A=dOf(a),B=dOf(b),n=Math.round((B-A)/864e5)+1;
  if(a<=TODAY&&b>TODAY&&n>1){const y=A.getFullYear(),m=A.getMonth(),done=Math.round((today-A)/864e5);let pa;
    if(A.getDate()===1&&n>=28){const months=Math.round(n/30.4)||1;pa=new Date(y,m-months,1)}else{pa=new Date(A);pa.setDate(pa.getDate()-n)}
    const pb=new Date(pa);pb.setDate(pa.getDate()+done);return [iso(pa),iso(pb)]}
  const pb=new Date(A);pb.setDate(pb.getDate()-1);const pa=new Date(pb);pa.setDate(pa.getDate()-n+1);return [iso(pa),iso(pb)]}
function buckets([a,b]){const A=dOf(a),B=dOf(b),days=Math.round((B-A)/864e5)+1,out=[];
  if(days<=31){for(let d=new Date(A);d<=B;d.setDate(d.getDate()+1)){const k=iso(d);out.push({a:k,b:k,l:days<=7?d.toLocaleDateString('en-CA',{weekday:'short'}):String(d.getDate())})}}
  else if(days<=120){const s=new Date(A);s.setDate(s.getDate()-((s.getDay()+6)%7));for(let d=s;d<=B;d.setDate(d.getDate()+7)){const e=new Date(d);e.setDate(d.getDate()+6);out.push({a:iso(d)<a?a:iso(d),b:iso(e)>b?b:iso(e),l:d.toLocaleDateString('en-CA',{month:'short',day:'numeric'})})}}
  else{for(let d=new Date(A.getFullYear(),A.getMonth(),1);d<=B;d.setMonth(d.getMonth()+1)){const e=new Date(d.getFullYear(),d.getMonth()+1,0);out.push({a:iso(d)<a?a:iso(d),b:iso(e)>b?b:iso(e),l:d.toLocaleDateString('en-CA',{month:'short'})+(A.getFullYear()!==B.getFullYear()?' '+String(d.getFullYear()).slice(2):'')})}}
  return out}
const svcRev=a=>{const l=a.services||[];if(!l.length)return {};if(a.prices&&Object.keys(a.prices).length)return Object.fromEntries(l.map(s=>[s,+a.prices[s]||0]));
  const w=l.map(s=>(SVC[s]&&SVC[s].p)||1),t=w.reduce((x,y)=>x+y,0)||1;return Object.fromEntries(l.map((s,i)=>[s,(+a.price||0)*w[i]/t]))};
const lastVisit=id=>APPTS.filter(a=>a.clientId===id&&a.status==='done').map(a=>a.date).sort().pop()||'';
function delta(cur,prev,money=true,good='up'){if(!prev&&!cur)return '';if(!prev)return `<small class="dl up">new</small>`;const p=Math.round((cur-prev)/Math.abs(prev)*100);if(!p)return `<small class="dl">same as before</small>`;
  const isGood=good==='up'?p>0:p<0;return `<small class="dl ${isGood?'up':'down'}">${p>0?'▲':'▼'} ${Math.abs(p)}% vs before</small>`}
const RKD={'Total sales':'sales','Profit':'profit','Services profit':'svc','Shop profit':'shop','Stock value now':'stock','Appointments done':'done','Average per visit':'avg','New clients':'newc','Shop sales':'shopsales','Cancelled / no-show':'cancel','Wasted':'waste','Expenses':'exp'};
const kpi=(k,v,sub='',cls='')=>{const d=RP.tab==='overview'&&RKD[k];return d?`<button class="glass rk rk-go press ${cls}" data-rkd="${d}" aria-label="See the details of ${k}"><span class="k">${k}</span><b>${v}</b>${sub}<i class="rk-chev">${IC.next}</i></button>`:`<div class="glass rk ${cls}"><span class="k">${k}</span><b>${v}</b>${sub}</div>`};
/* tap a card on Overview: see every line that makes up the number */
function rkDetail(key){const R=perRange(rPer()),inR=d=>d>=R[0]&&d<=R[1],PR=profitIn(inR);
  const per=R[0]===R[1]?longD(R[0]):`${shortD(R[0])}${R[0].slice(0,4)!==R[1].slice(0,4)?' '+R[0].slice(0,4):''} – ${shortD(R[1])} ${R[1].slice(0,4)}`;
  const row=(open,t,sub,v,cls='')=>`<button class="crow press hrow" data-hopen="${open}"><span class="cmain"><span class="cname">${esc(t)}</span><span class="csub">${sub}</span></span><b class="mv ${cls}">${v}</b></button>`;
  const pc=n=>n>=0?'plus':'';
  const byD=(a,b)=>b.date.localeCompare(a.date)||((b.start||0)-(a.start||0));
  const done=APPTS.filter(a=>a.status==='done'&&inR(a.date)).sort(byD),sl=SALES.filter(x=>inR(x.date)).sort(byD);
  const paid=a=>(+a.price||0)+(+a.tip||0),sCost=x=>(x.lines||[]).reduce((t,l)=>t+(+l.cost||0)*(+l.qty||0),0);
  const aTitle=a=>`${nameOf(a)} · ${(a.services||[]).join(', ')}`;
  const aProf=a=>{const p=paid(a),u=useCost(a);return row('appt|'+a.id,aTitle(a),`${shortD(a.date)} · ${p?'paid '+money2(p):'<b class="rkd-free">Free</b>'}${a.tip?' (tip '+money2(+a.tip)+')':''} − products ${money2(u)}`,money2(p-u),pc(p-u))};
  const aPaid=a=>row('appt|'+a.id,aTitle(a),`${shortD(a.date)} · ${tplain(a.start)}${paid(a)?'':' · <b class="rkd-free">Free</b>'}`,money2(paid(a)),paid(a)?'plus':'soft');
  const sName=x=>`${x.no||'Sale'} · ${x.clientName||(C(x.clientId)||{}).name||'Walk-in client'}`,sWhat=x=>esc((x.lines||[]).map(l=>l.name+(+l.qty!==1?' × '+qfmt(l.qty):'')).join(', '));
  const sProf=x=>{const c=sCost(x),p=(+x.total||0)-c;return row('sale|'+x.id,sName(x),`${shortD(x.date)} · ${sWhat(x)} · sold ${money2(+x.total||0)} − cost ${money2(c)}`,money2(p),pc(p))};
  const sPaid=x=>row('sale|'+x.id,sName(x),`${shortD(x.date)} · ${sWhat(x)}`,money2(+x.total||0),'plus');
  const exps=EXPS.filter(x=>inR(x.date)).sort(byD),wst=WASTE.filter(x=>inR(x.date)).sort(byD);
  const eRow=x=>row('exp|'+x.id,x.item||x.note||x.cat||'Expense',`${shortD(x.date)} · ${esc(x.cat||'Other')}${x.supplier?' · '+esc(x.supplier):''}`,money2(-(+x.amount||0)));
  const wRow=x=>row('waste|'+x.id,x.name||'Product',`${shortD(x.date)} · ${esc(amtFmt(x.amt,x.unit))} · ${esc(x.reason||'Other')}`,money2(-(+x.value||0)));
  const sec=(t,list,tot)=>`<div class="rkd-sec"><div class="rkd-h"><span>${t}</span>${tot!=null?`<b>${tot}</b>`:''}</div>${list.length?list.join(''):'<p class="muted rempty">Nothing in these dates.</p>'}</div>`;
  let title='',big='',note='',body='';
  if(key==='profit'){title='Profit';big=money2(PR.profit);note='Appointments + shop − expenses − wasted';
    body=sec('Appointments',done.map(aProf),money2(PR.svcP))+sec('Shop sales',sl.map(sProf),money2(PR.shopP))+(exps.length?sec('Expenses',exps.map(eRow),money2(-PR.other)):'')+(wst.length?sec('Wasted',wst.map(wRow),money2(-PR.waste)):'')}
  else if(key==='svc'){title='Services profit';big=money2(PR.svcP);note='What she paid − the products you used';body=sec('Each appointment',done.map(aProf))}
  else if(key==='shop'){title='Shop profit';big=money2(PR.shopP);note='What you sold − what the products cost you';body=sec('Each sale',sl.map(sProf))}
  else if(key==='sales'){title='Total sales';big=money2(PR.sales);note='Everything clients paid, tips included';body=sec('Appointments',done.map(aPaid),money2(PR.services+PR.tips))+sec('Shop sales',sl.map(sPaid),money2(PR.shop))}
  else if(key==='shopsales'){title='Shop sales';big=money2(PR.shop);body=sec('Each sale',sl.map(sPaid))}
  else if(key==='done'||key==='avg'){const I=PR.sales;title=key==='avg'?'Average per visit':'Appointments done';big=key==='avg'?money2(done.length?I/done.length:0):String(done.length);note=key==='avg'?`${money2(I)} in sales ÷ ${done.length} appointment${done.length===1?'':'s'}`:'';body=sec('Each appointment',done.map(aPaid))}
  else if(key==='newc'){const l=CLIENTS.filter(x=>x.createdAt&&inR(String(x.createdAt).slice(0,10))).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));title='New clients';big=String(l.length);
    body=sec('Added in these dates',l.map(x=>`<button class="crow press hrow" data-hopen="client|${x.id}">${avatar(x,'sm')}<span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">Added ${shortD(String(x.createdAt).slice(0,10))}${x.phone?' · '+esc(phoneFmt(x.phone)):''}</span></span><i class="pchev">${IC.next}</i></button>`))}
  else if(key==='cancel'){const l=APPTS.filter(a=>inR(a.date)&&(a.status==='cancelled'||a.status==='noshow')).sort(byD);title='Cancelled / no-show';big=String(l.length);
    body=sec('Each one',l.map(a=>row('appt|'+a.id,aTitle(a),`${shortD(a.date)} · ${tplain(a.start)}`,STATUS[a.status],'soft')))}
  else if(key==='waste'){title='Wasted';big=money2(PR.waste);note='What the thrown-away product cost you';body=sec('Each one',wst.map(wRow))}
  else if(key==='exp'){title='Expenses';big=money2(PR.other);note='Rent, tools and other costs (stock bills are not in here)';body=sec('Each one',exps.map(eRow))}
  else if(key==='stock'){const l=STOCK.filter(x=>(+x.qty||0)*(+x.cost||0)>0).sort((a,b)=>b.qty*b.cost-a.qty*a.cost);title='Stock value now';big=money2(stockValue());note='What your products on the shelf cost you, today';
    body=sec('Each product',l.map(x=>row('stock|'+x.id,x.name,`${qfmt(x.qty)} in stock × ${money2(+x.cost||0)}`,money2(x.qty*x.cost),'soft')))}
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${key==='stock'?'Today':per}</div><h2>${title}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   <div class="sheet-scroll rkd"><div class="rkd-big"><b>${big}</b>${note?`<span>${note}</span>`:''}</div>${body}</div>`,{label:title})}

function vbars(bk,series,fmt=money){const max=Math.max(1,...bk.flatMap((_,i)=>series.map(s=>s.v[i]||0)));const showL=bk.length<=14?1:Math.ceil(bk.length/10);
  return `<div class="rchart"><div class="rc-legend">${series.map(s=>`<span><i style="background:${s.c}"></i>${s.n}</span>`).join('')}</div><div class="rc-cols">${bk.map((b,i)=>`<div class="rc-col" data-l="${b.a===b.b?b.a:b.a+' to '+b.b}" data-v="${series.map(s=>Math.round((s.v[i]||0)*100)/100).join('|')}" title="${esc(b.l)}: ${series.map(s=>s.n+' '+fmt(s.v[i]||0)).join(' · ')}"><div class="rc-bars">${series.map(s=>`<span style="height:${Math.max((s.v[i]||0)?3:0,(s.v[i]||0)/max*100)}%;background:${s.c}"></span>`).join('')}</div><em>${i%showL===0?esc(b.l):''}</em></div>`).join('')}</div></div>`}
function hbars(rows,fmt=money,empty='Nothing for this period.'){if(!rows.length)return `<p class="muted rempty">${empty}</p>`;const max=Math.max(1,...rows.map(r=>r.v));
  return `<div class="hb">${rows.map(r=>`<${r.open?`button data-hopen="${r.open}"`:'div'} class="hb-r${r.open?' press':''}"><span class="hb-n">${esc(r.n)}${r.s?`<small>${esc(r.s)}</small>`:''}</span><span class="hb-t"><i style="width:${r.v/max*100}%"></i></span><b>${fmt(r.v)}</b></${r.open?'button':'div'}>`).join('')}</div>`}
function rtable(cols,rows,num,tot){const g=cols.map((_,j)=>num[j]?'minmax(70px,1fr)':(j===0?'minmax(80px,1.1fr)':'minmax(90px,1.6fr)')).join(' ');
  const cell=(v,j)=>`<span class="${num[j]?'n':''}">${typeof v==='number'?money2(v):esc(v)}</span>`;
  return `${cols.length>4?'<span class="swipe-hint">Swipe sideways to see every column →</span>':''}<div class="ptab gtab${cols.length>4?' wide':''}" data-num="${num.map(x=>x?1:0).join(',')}"><div class="pt-h" style="grid-template-columns:${g}">${cols.map((c,j)=>`<span class="${num[j]?'n':''}">${esc(c)}</span>`).join('')}</div>${rows.map(r=>`<div class="pt-r" style="grid-template-columns:${g}">${r.map(cell).join('')}</div>`).join('')}${tot?`<div class="pt-r pt-tot" style="grid-template-columns:${g}">${tot.map(cell).join('')}</div>`:''}</div>`}
document.addEventListener('scroll',e=>{const g=e.target;if(g.classList&&g.classList.contains('wide'))g.classList.toggle('end',g.scrollLeft+g.clientWidth>=g.scrollWidth-4)},true);
const rsec=(title,body,right='')=>`<section class="glass rsec"><div class="st-gh"><h3>${title}</h3>${right}</div>${body}</section>`;
const fchips=(key,opts,cur,multi)=>`<div class="rf-chips">${opts.map(([k,l])=>`<button class="chip press${(multi?cur.includes(k):cur===k)?' on':''}" data-rf="${key}|${k}|${multi?1:0}">${l}</button>`).join('')}</div>`;
const fsel=(key,opts,cur,all)=>`<label class="rf-sel"><select data-rfs="${key}"><option value="">${all}</option>${opts.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}"${cur===v?' selected':''}>${esc(l)}</option>`}).join('')}</select></label>`;
function reportsPage(){$('#app').innerHTML=`<main class="page sub-page rep-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Your business</div><h1>Reports</h1></div><button class="btn glassy press r-print" data-rprintask>${IC.print}<span>Print / save</span></button></header>
   <div class="catbar rtabs rise" style="animation-delay:.03s" id="r-t"></div>
   <div class="rise" style="animation-delay:.05s" id="r-p"></div>
   <div id="r-body"></div></main>`;drawReport()}
function drawReport(){const tab=RP.tab,p=rPer(),R=perRange(p),PR=prevRange(R),inR=d=>d>=R[0]&&d<=R[1],inP=d=>d>=PR[0]&&d<=PR[1];
  $('#r-t').innerHTML=RTABS.map(([k,l])=>`<button class="cat press${tab===k?' on':''}" data-rtab="${k}"><span>${l}</span></button>`).join('');
  const c=RP.cus[tab]||{};
  $('#r-p').innerHTML=`<div class="rper"><span class="rper-l">${IC.cal}<span>Time</span></span><div class="rf-chips">${RPER.map(([k,l])=>`<button class="chip press${p===k?' on':''}" data-rper="${k}">${l}</button>`).join('')}</div>
    ${p==='custom'?`<div class="rcus"><label>From<input type="date" data-rcus="a" value="${R[0]}"></label><label>To<input type="date" data-rcus="b" value="${R[1]}"></label></div>`:''}
    <div class="rper-d">${R[0]===R[1]?longD(R[0]):`${shortD(R[0])}${R[0].slice(0,4)!==R[1].slice(0,4)?' '+R[0].slice(0,4):''} – ${shortD(R[1])} ${R[1].slice(0,4)}`}</div></div>`;
  const bk=buckets(R),F=RP.f[tab]||{};let h='';
  const doneIn=APPTS.filter(a=>a.status==='done'&&inR(a.date)),doneP=APPTS.filter(a=>a.status==='done'&&inP(a.date));
  const inc=l=>l.reduce((t,a)=>t+(+a.price||0)+(+a.tip||0),0),shopIn=fn=>SALES.filter(x=>fn(x.date)).reduce((t,x)=>t+(+x.total||0),0),salesR=SALES.filter(x=>inR(x.date));
  const outOf=(fn)=>BILLS.filter(b=>fn(b.date)).reduce((t,b)=>t+(+b.total||0),0)+EXPS.filter(e=>fn(e.date)).reduce((t,e)=>t+(+e.amount||0),0);
  const per=(fn,bk)=>bk.map(b=>fn(b));
  if(tab==='overview'){const I=inc(doneIn)+shopIn(inR),IP=inc(doneP)+shopIn(inP),O=outOf(inR),OP=outOf(inP),nc=CLIENTS.filter(x=>x.createdAt&&inR(String(x.createdAt).slice(0,10))).length,ncp=CLIENTS.filter(x=>x.createdAt&&inP(String(x.createdAt).slice(0,10))).length;
    const avg=doneIn.length?I/doneIn.length:0,avgP=doneP.length?IP/doneP.length:0,W=WASTE.filter(w=>inR(w.date)).reduce((t,w)=>t+(+w.value||0),0);
    const cancel=APPTS.filter(a=>inR(a.date)&&(a.status==='cancelled'||a.status==='noshow')).length;
    const PR=profitIn(inR),PP=profitIn(inP);
    h+=`<div class="rkpis">${kpi('Total sales',money2(I),delta(I,IP))}${kpi('Profit',money2(PR.profit),delta(PR.profit,PP.profit),PR.profit<0?'neg':'pos')}${kpi('Services profit',money2(PR.svcP),delta(PR.svcP,PP.svcP))}${kpi('Shop profit',money2(PR.shopP),delta(PR.shopP,PP.shopP))}${kpi('Stock value now',money2(stockValue()))}
      ${kpi('Appointments done',doneIn.length,delta(doneIn.length,doneP.length))}${kpi('Average per visit',money2(avg),delta(avg,avgP))}${kpi('New clients',nc,delta(nc,ncp))}
      ${kpi('Shop sales',money2(shopIn(inR)),delta(shopIn(inR),shopIn(inP)))}${kpi('Cancelled / no-show',cancel,'',cancel?'warnk':'')}${kpi('Wasted',money2(W),'')}${kpi('Expenses',money2(PR.other),'')}</div>`;
    h+=rsec('Money in and out',vbars(bk,[{n:'In',c:'var(--gold-1)',v:per(b=>inc(doneIn.filter(a=>a.date>=b.a&&a.date<=b.b))+shopIn(d=>d>=b.a&&d<=b.b),bk)},{n:'Out',c:'var(--bad)',v:per(b=>outOf(d=>d>=b.a&&d<=b.b),bk)}]));
    const sv={};doneIn.forEach(a=>Object.entries(svcRev(a)).forEach(([s,v])=>sv[s]=(sv[s]||0)+v));
    const cl={};doneIn.forEach(a=>cl[a.clientId]=(cl[a.clientId]||0)+(+a.price||0)+(+a.tip||0));
    h+=`<div class="rtwo">${rsec('Top services',hbars(Object.entries(sv).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,v])=>({n,v}))),`<button class="lnk" data-rtab="services">All</button>`)}
      ${rsec('Top clients',hbars(Object.entries(cl).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,v])=>({n:(C(id)||{}).name||'Client',v,open:`client|${id}`}))),`<button class="lnk" data-rtab="clients">All</button>`)}</div>`}
  if(tab==='money'){const f=F;let rows=[];
    if(f.show!=='out')doneIn.filter(a=>!f.pay||a.payment===f.pay).forEach(a=>rows.push({d:a.date,k:'in',t:`${nameOf(a)} · ${(a.services||[]).join(', ')}`,s:(a.payment||'')+(+a.tip?` · ${money2(+a.tip)} tip`:''),v:(+a.price||0)+(+a.tip||0),cat:'Appointments',open:`appt|${a.id}`}));
    if(f.show!=='out')salesR.filter(x=>!f.pay||x.payment===f.pay).forEach(x=>rows.push({d:x.date,k:'in',t:`Shop sale ${x.no} · ${x.clientName||'Walk-in'}`,s:x.payment+' · '+x.lines.map(l=>l.name).join(', '),v:+x.total,cat:'Shop sales',open:`sale|${x.id}`}));
    if(f.show!=='in'){if(f.out.includes('bill')&&!f.cat)BILLS.filter(b=>inR(b.date)).forEach(b=>rows.push({d:b.date,k:'out',t:`Purchase bill${b.supplier?' · '+b.supplier:''}`,s:b.lines.map(l=>l.name).join(', '),v:-b.total,cat:'Products (bills)',open:`bill|${b.id}`}));
      if(f.out.includes('exp'))EXPS.filter(e=>inR(e.date)&&(!f.cat||e.cat===f.cat)).forEach(e=>rows.push({d:e.date,k:'out',t:`Expense · ${e.cat}`,s:e.note||'',v:-e.amount,cat:e.cat,open:`exp|${e.id}`}));
      if(f.out.includes('waste')&&!f.cat)WASTE.filter(w=>inR(w.date)).forEach(w=>rows.push({d:w.date,k:'waste',t:`Waste · ${w.name}`,s:`${amtFmt(w.amt,w.unit)} · ${w.reason}`,v:-w.value,cat:'Waste',open:`waste|${w.id}`}))}
    rows.sort((a,b)=>b.d.localeCompare(a.d));
    const I=rows.filter(r=>r.k==='in').reduce((t,r)=>t+r.v,0),O=-rows.filter(r=>r.k==='out').reduce((t,r)=>t+r.v,0),Wv=-rows.filter(r=>r.k==='waste').reduce((t,r)=>t+r.v,0),tips=f.show!=='out'?doneIn.filter(a=>!f.pay||a.payment===f.pay).reduce((t,a)=>t+(+a.tip||0),0):0;
    h+=`<div class="rfilters">${fchips('money.show',[['all','All'],['in','Money in'],['out','Money out']],f.show)}
      ${f.show!=='in'?fchips('money.out',[['bill','Bills'],['exp','Expenses'],['waste','Waste']],f.out,1):''}
      <div class="rf-row">${f.show!=='out'?fsel('money.pay',['E-transfer','Cash','Card'],f.pay,'Every payment type'):''}${f.show!=='in'?fsel('money.cat',EXP_CATS,f.cat,'Every expense type'):''}</div></div>`;
    h+=`<div class="rkpis">${kpi('Money in',money2(I))}${kpi('Money out',money2(O))}${kpi(f.pay||f.cat||f.show!=='all'||f.out.length<3?'In − out shown':'Cash in − out',money2(I-O),'',I-O<0?'neg':'pos')}${kpi('Tips',money2(tips))}${kpi('Wasted',money2(Wv))}${kpi('Entries',rows.length)}</div>`;
    const sumB=(k,b)=>Math.abs(rows.filter(r=>r.k===k&&r.d>=b.a&&r.d<=b.b).reduce((t,r)=>t+r.v,0));
    h+=rsec('By time',vbars(bk,[...(f.show!=='out'?[{n:'In',c:'var(--gold-1)',v:per(b=>sumB('in',b),bk)}]:[]),...(f.show!=='in'?[{n:'Out',c:'var(--bad)',v:per(b=>sumB('out',b),bk)}]:[])]));
    const g=(fn)=>{const o={};rows.forEach(r=>{const k=fn(r);if(k)o[k]=(o[k]||0)+Math.abs(r.v)});return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([n,v])=>({n,v}))};
    h+=`<div class="rtwo">${f.show!=='out'?rsec('Money in by payment',hbars(g(r=>r.k==='in'?(r.s.split(' · ')[0]||'Not set'):''))):''}${f.show!=='in'?rsec('Money out by type',hbars(g(r=>r.k!=='in'?r.cat:''))):''}</div>`;
    h+=rsec('Every entry',rows.length?rows.slice(0,RP.n).map(r=>`<button class="crow press hrow" data-hopen="${r.open}"><span class="cmain"><span class="cname">${esc(r.t)}</span><span class="csub">${shortD(r.d)}${r.s?' · '+esc(r.s):''}</span></span><b class="mv${r.k==='waste'?' soft':''}${r.v>0?' plus':''}">${r.v>0?'+':''}${money2(r.v)}</b></button>`).join('')+(rows.length>RP.n?`<button class="btn glassy press h-more" data-rmore>Show more</button>`:''):'<p class="muted rempty">Nothing for this period.</p>',`<span>${rows.length}</span>`)}
  if(tab==='appts'){const f=F,q=fold(f.q||'');const l=APPTS.filter(a=>inR(a.date)&&f.st.includes(a.status)&&(!f.svc||(a.services||[]).includes(f.svc))&&(!q||fold(nameOf(a)).includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);
    const lp=APPTS.filter(a=>inP(a.date)&&f.st.includes(a.status)&&(!f.svc||(a.services||[]).includes(f.svc))&&(!q||fold(nameOf(a)).includes(q)));
    const done=l.filter(a=>a.status==='done'),lost=l.filter(a=>a.status==='cancelled'||a.status==='noshow'),mins=l.filter(counts).reduce((t,a)=>t+(+a.duration||0),0),rev=inc(done);
    h+=`<div class="rfilters">${fchips('appts.st',[['done','Done'],['booked','Booked'],['confirmed','Confirmed'],['cancelled','Cancelled'],['noshow','No-show']],f.st,1)}
      <div class="rf-row">${fsel('appts.svc',SVCS.filter(s=>(s.name||'').trim()).map(s=>s.name),f.svc,'Every service')}<label class="rf-sel rf-q">${IC.search}<input data-rfq="appts.q" type="search" placeholder="Client name…" value="${esc(f.q||'')}"></label></div></div>`;
    h+=`<div class="rkpis">${kpi('Appointments',l.length,delta(l.length,lp.length))}${kpi('Done',done.length)}${kpi('Hours booked',dfmt(mins))}${kpi('Money from them',money2(rev))}${kpi('Average per visit',money2(done.length?rev/done.length:0))}${kpi('Cancelled / no-show',lost.length+(l.length?` <small class="muted">${Math.round(lost.length/l.length*100)}%</small>`:''),'',lost.length?'warnk':'')}</div>`;
    h+=rsec('Appointments by time',vbars(bk,[{n:'Appointments',c:'var(--gold-1)',v:per(b=>l.filter(a=>a.date>=b.a&&a.date<=b.b).length,bk)}],v=>String(Math.round(v))));
    const wd=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((n,i)=>({n,v:l.filter(a=>(dOf(a.date).getDay()+6)%7===i).length}));
    const hr={};l.forEach(a=>{const k=Math.floor(a.start/60);hr[k]=(hr[k]||0)+1});
    h+=`<div class="rtwo">${rsec('Busiest days',hbars(wd,v=>String(v)))}${rsec('Busiest start times',hbars(Object.entries(hr).sort((a,b)=>a[0]-b[0]).map(([k,v])=>({n:tplain(k*60),v})),v=>String(v)))}</div>`;
    h+=rsec('The appointments',l.length?l.slice(0,RP.n).map(a=>`<button class="crow press hrow${a.status==='cancelled'||a.status==='noshow'?' dim':''}" data-hopen="appt|${a.id}"><span class="cmain"><span class="cname">${esc(nameOf(a))} · ${esc((a.services||[]).join(', '))}</span><span class="csub">${shortD(a.date)} · ${tplain(a.start)} · ${STATUS[a.status]}</span></span>${a.status==='done'?`<b class="mv plus">+${money2((+a.price||0)+(+a.tip||0))}</b>`:`<b class="mv soft">${money2(+a.price||0)}</b>`}</button>`).join('')+(l.length>RP.n?`<button class="btn glassy press h-more" data-rmore>Show more</button>`:''):'<p class="muted rempty">No appointments match.</p>',`<span>${l.length}</span>`)}
  if(tab==='clients'){const f=F;const srcs=[...new Set(CLIENTS.map(c=>c.source).filter(Boolean))].sort();
    const isNew=c=>c.createdAt&&inR(String(c.createdAt).slice(0,10));
    const came={};doneIn.forEach(a=>{(came[a.clientId]=came[a.clientId]||{n:0,v:0});came[a.clientId].n++;came[a.clientId].v+=(+a.price||0)+(+a.tip||0)});
    let ids=Object.keys(came).filter(id=>{const c=C(id);if(!c)return false;if(f.src&&c.source!==f.src)return false;if(f.show==='new')return isNew(c);if(f.show==='ret')return !isNew(c);return true});
    const newL=CLIENTS.filter(c=>isNew(c)&&(!f.src||c.source===f.src)),tot=ids.reduce((t,id)=>t+came[id].v,0);
    const away=CLIENTS.filter(c=>(!f.src||c.source===f.src)).map(c=>({c,lv:lastVisit(c.id)})).filter(x=>x.lv&&(today-dOf(x.lv))/864e5>=90).sort((a,b)=>a.lv.localeCompare(b.lv));
    h+=`<div class="rfilters">${fchips('clients.show',[['all','All who came'],['new','New clients'],['ret','Returning']],f.show)}<div class="rf-row">${fsel('clients.src',srcs,f.src,'Every source')}</div></div>`;
    h+=`<div class="rkpis">${kpi('Clients who came',ids.length)}${kpi('New clients',newL.length)}${kpi('Returning',ids.filter(id=>!isNew(C(id))).length)}${kpi('Spent with you',money2(tot))}${kpi('Average per client',money2(ids.length?tot/ids.length:0))}${kpi('Not seen 90+ days',away.length,'',away.length?'warnk':'')}</div>`;
    h+=rsec('New clients by time',vbars(bk,[{n:'New clients',c:'var(--gold-1)',v:per(b=>newL.filter(c=>{const d=String(c.createdAt).slice(0,10);return d>=b.a&&d<=b.b}).length,bk)}],v=>String(Math.round(v))));
    const so={};newL.forEach(c=>{const k=c.source||'Not set';so[k]=(so[k]||0)+1});
    h+=`<div class="rtwo">${rsec('Best clients',hbars(ids.sort((a,b)=>came[b].v-came[a].v).slice(0,RP.n>80?50:10).map(id=>({n:C(id).name,s:`${came[id].n} visit${came[id].n>1?'s':''}`,v:came[id].v,open:`client|${id}`}))))}${rsec('Where new clients came from',hbars(Object.entries(so).sort((a,b)=>b[1]-a[1]).map(([n,v])=>({n,v})),v=>String(v)))}</div>`;
    h+=rsec('Not seen in 90+ days',away.length?away.slice(0,RP.n).map(x=>`<button class="crow press hrow" data-hopen="client|${x.c.id}">${avatar(x.c,'sm')}<span class="cmain"><span class="cname">${esc(x.c.name)}</span><span class="csub">Last visit ${shortD(x.lv)} ${x.lv.slice(0,4)} · ${Math.round((today-dOf(x.lv))/864e5)} days ago</span></span></button>`).join(''):'<p class="muted rempty">Everyone came back recently.</p>',`<span>${away.length}</span>`)}
  if(tab==='services'){const f=F;const sv={},cnt={},svP={};doneIn.forEach(a=>Object.entries(svcRev(a)).forEach(([s,v])=>{sv[s]=(sv[s]||0)+v;cnt[s]=(cnt[s]||0)+1}));doneP.forEach(a=>Object.entries(svcRev(a)).forEach(([s,v])=>svP[s]=(svP[s]||0)+v));
    const names=Object.keys(sv).filter(s=>!f.svc||s===f.svc),R2=names.reduce((t,s)=>t+sv[s],0),RP2=Object.keys(svP).filter(s=>!f.svc||s===f.svc).reduce((t,s)=>t+svP[s],0),N=names.reduce((t,s)=>t+cnt[s],0);
    h+=`<div class="rfilters"><div class="rf-row">${fsel('services.svc',SVCS.filter(s=>(s.name||'').trim()).map(s=>s.name),f.svc,'Every service')}</div></div>`;
    h+=`<div class="rkpis">${kpi('Services done',N)}${kpi('Money from services',money2(R2),delta(R2,RP2))}${kpi('Average price',money2(N?R2/N:0))}</div>`;
    h+=rsec('Money from services by time',vbars(bk,[{n:'Money',c:'var(--gold-1)',v:per(b=>doneIn.filter(a=>a.date>=b.a&&a.date<=b.b).reduce((t,a)=>t+Object.entries(svcRev(a)).filter(([s])=>!f.svc||s===f.svc).reduce((x,[,v])=>x+v,0),0),bk)}]));
    h+=`<div class="rtwo">${rsec('Money per service',hbars(names.sort((a,b)=>sv[b]-sv[a]).map(s=>({n:s,s:`${cnt[s]}× · avg ${money(sv[s]/cnt[s])}`,v:sv[s]}))))}${rsec('How often',hbars([...names].sort((a,b)=>cnt[b]-cnt[a]).map(s=>({n:s,v:cnt[s]})),v=>v+'×'))}</div>`;
    const pc={};doneIn.forEach(a=>{const ks=Object.keys(svcRev(a));if(!ks.length)return;const c=useCost(a)/ks.length;ks.forEach(s=>pc[s]=(pc[s]||0)+c)});
    h+=rsec('Products used per service',hbars(names.filter(s=>pc[s]>0).sort((a,b)=>pc[b]-pc[a]).map(s=>({n:s,s:`avg ${money2(pc[s]/cnt[s])} a visit · you keep ${money2(sv[s]-pc[s])}`,v:pc[s]})),money2,'No products recorded at check-out for this period.'))}
  if(tab==='products'){const f=F;const P={};const row=id=>P[id]=P[id]||{b:0,bv:0,u:0,uv:0,w:0,wv:0};
    BILLS.filter(b=>inR(b.date)).forEach(b=>b.lines.forEach(l=>{if(!l.sid)return;const r=row(l.sid);r.b+=+l.qty||0;const gross=b.lines.reduce((t,y)=>t+(+y.qty||0)*(+y.price||0),0),kk=gross&&b.total?b.total/gross:1;r.bv+=(+l.qty||0)*(+l.price||0)*kk}));
    doneIn.forEach(a=>(a.used||[]).forEach(u=>{const x=ST(u.sid);if(!x)return;const r=row(u.sid),pr=unitOf(x).per;r.u+=+u.amt||0;r.uv+=(+u.amt||0)/pr*(+x.cost||0)}));
    WASTE.filter(w=>inR(w.date)).forEach(w=>{if(!w.sid)return;const r=row(w.sid);r.w+=+w.amt||0;r.wv+=+w.value||0});
    let ids=Object.keys(P).filter(id=>{const x=ST(id);if(!x||(f.cat&&x.cat!==f.cat))return false;const r=P[id];if(f.show==='used')return r.u>0;if(f.show==='bought')return r.b>0;if(f.show==='wasted')return r.w>0;return true});
    const S=k=>ids.reduce((t,id)=>t+P[id][k],0),stk=STOCK.filter(x=>!f.cat||x.cat===f.cat),low=stk.filter(isLow);
    h+=`<div class="rfilters">${fchips('products.show',[['all','All'],['used','Used on clients'],['bought','Bought'],['wasted','Wasted']],f.show)}<div class="rf-row">${fsel('products.cat',SCAT.map(([k,n])=>[k,n]),f.cat,'Every category')}</div></div>`;
    h+=`<div class="rkpis">${kpi('Bought',money2(S('bv')))}${kpi('Used on clients',money2(S('uv')),'<small class="dl">at cost</small>')}${kpi('Wasted',money2(S('wv')))}${kpi('Stock value now',money2(stk.reduce((t,x)=>t+(+x.qty||0)*(+x.cost||0),0)))}${kpi('Products',stk.length)}${kpi('At the minimum',low.length,'',low.length?'warnk':'')}</div>`;
    const sortK=f.show==='bought'?'bv':f.show==='wasted'?'wv':'uv';
    h+=rsec('Each product',ids.length?`<div class="ptab" data-num="0,1,1,1"><div class="pt-h"><span>Product</span><span>Bought</span><span>Used</span><span>Wasted</span></div>${ids.sort((a,b)=>P[b][sortK]-P[a][sortK]||P[b].u-P[a].u).slice(0,RP.n).map(id=>{const x=ST(id),r=P[id],{u}=unitOf(x);return `<button class="pt-r press" data-hopen="stock|${id}"><span class="pt-n">${stIcon(x)}<span>${esc(x.name)}</span></span><span>${r.b?qfmt(r.b)+'<small>'+money2(r.bv)+'</small>':'—'}</span><span>${r.u?amtFmt(r.u,u)+(r.uv?'<small>'+money2(r.uv)+'</small>':''):'—'}</span><span>${r.w?amtFmt(r.w,u)+'<small>'+money2(r.wv)+'</small>':'—'}</span></button>`}).join('')}</div>`:'<p class="muted rempty">Nothing used, bought or wasted in this period.</p>',`<span>${ids.length}</span>`);
    const cv={};STOCK.forEach(x=>{const n=(SCAT.find(c=>c[0]===x.cat)||[,'Others'])[1];cv[n]=(cv[n]||0)+(+x.qty||0)*(+x.cost||0)});
    h+=`<div class="rtwo">${rsec('Stock value by category',hbars(Object.entries(cv).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).map(([n,v])=>({n,v})),money,'Add a cost to your products to see this.'))}${rsec('At the minimum now',low.length?low.map(x=>`<button class="crow press hrow" data-hopen="stock|${x.id}"><span class="sw ic-sw">${stIcon(x)}</span><span class="cmain"><span class="cname">${esc(x.name)}</span><span class="csub">${(()=>{const {u,per}=unitOf(x);return amtFmt(freeItems(x)*per,u)})()} free · minimum ${(()=>{const {u,per}=unitOf(x);return amtFmt((+x.min||0)*per,u)})()}</span></span></button>`).join(''):'<p class="muted rempty">All good.</p>')}</div>`}
  if(tab==='acct'){const sales=doneIn.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
    const svc=sales.reduce((t,a)=>t+(+a.price||0),0),tips=sales.reduce((t,a)=>t+(+a.tip||0),0),shopS=salesR.slice().sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')),shopT=shopS.reduce((t,x)=>t+(+x.total||0),0);
    const bl=BILLS.filter(b=>inR(b.date)).sort((a,b)=>a.date.localeCompare(b.date)),ex=EXPS.filter(e=>inR(e.date)).sort((a,b)=>a.date.localeCompare(b.date));
    const bSub=b=>b.sub!=null?b.sub:(+b.total||0)-(+b.tax||0),bG=b=>b.gst!=null?+b.gst:0,bQ=b=>b.qst!=null?+b.qst:0,bOther=b=>b.gst!=null?0:(+b.tax||0);
    const purch=bl.reduce((t,b)=>t+(+b.total||0),0),other=ex.reduce((t,e)=>t+(+e.amount||0),0),gst=bl.reduce((t,b)=>t+bG(b),0)+ex.reduce((t,e)=>t+(+e.gst||0),0),qst=bl.reduce((t,b)=>t+bQ(b),0)+ex.reduce((t,e)=>t+(+e.qst||0),0);
    const usedC=sales.reduce((t,x)=>t+(x.used||[]).reduce((s2,r)=>{const p=ST(r.sid);return s2+(p?(+r.amt||0)/unitOf(p).per*(+p.cost||0):0)},0),0),wasteC=WASTE.filter(w=>inR(w.date)).reduce((t,w)=>t+(+w.value||0),0);
    h+=`<div class="acct-note">${IC.receipt}<div><b>Not registered for GST/QST</b><small>No sales tax is charged on your services or shop sales. Taxes you paid on purchases are part of your costs (you can’t claim them back).</small></div></div>`;
    h+=`<div class="rkpis">${kpi('Income from services',money2(svc))}${kpi('Tips',money2(tips))}${kpi('Shop sales',money2(shopT))}${kpi('Total income',money2(svc+tips+shopT))}${kpi('Products bought',money2(purch),'<small class="dl">taxes included</small>')}${kpi('Other expenses',money2(other))}${kpi('Net profit',money2(svc+tips+shopT-purch-other),'',svc+tips+shopT-purch-other<0?'neg':'pos')}</div>`;
    h+=rsec('Profit summary',rtable(['Line','Amount'],[['Income from services',svc],['Tips',tips],['Product sales (shop)',shopT],['Total income',svc+tips+shopT],['Products bought (taxes included)',-purch],...EXP_CATS.map(c=>[c,-ex.filter(e=>e.cat===c).reduce((t,e)=>t+(+e.amount||0),0)]).filter(r=>r[1]),['Total expenses',-(purch+other)]],[0,1],['Net profit',svc+tips+shopT-purch-other]));
    const pm={};sales.forEach(a=>{const k=a.payment||'Not set';pm[k]=pm[k]||[0,0];pm[k][0]++;pm[k][1]+=(+a.price||0)+(+a.tip||0)});shopS.forEach(x=>{const k=x.payment||'Not set';pm[k]=pm[k]||[0,0];pm[k][0]++;pm[k][1]+=+x.total||0});
    h+=rsec('Payments received',rtable(['How she paid','Visits & sales','Amount'],Object.entries(pm).sort((a,b)=>b[1][1]-a[1][1]).map(([k,[n,v]])=>[k,String(n),v]),[0,0,1],['Total',String(sales.length+shopS.length),svc+tips+shopT]));
    const sj=[...sales.map(a=>[a.date,invNo(a),nameOf(a),(a.services||[]).join(', '),a.payment||'',+a.price||0,+a.tip||0,(+a.price||0)+(+a.tip||0)]),...shopS.map(x=>[x.date,x.no,x.clientName||'Walk-in',x.lines.map(l=>l.name+(l.qty>1?' ×'+qfmt(l.qty):'')).join(', ')+(x.discount?` (−${money2(x.discount)} discount)`:''),x.payment||'',+x.total||0,0,+x.total||0])].sort((a,b)=>a[0].localeCompare(b[0]));
    h+=rsec('Sales journal',sj.length?rtable(['Date','Invoice','Client','What','Payment','Amount $','Tip $','Total $'],sj,[0,0,0,0,0,1,1,1],['Total','','','','',svc+shopT,tips,svc+tips+shopT]):'<p class="muted rempty">No sales in this period.</p>',`<span>${sj.length}</span>`);
    const pj=[...bl.map(b=>[b.date,b.supplier||'Purchase bill','Products for the salon',bSub(b),bG(b),bQ(b)+bOther(b),+b.total||0]),...ex.map(e=>[e.date,[e.supplier,e.note].filter(Boolean).join(' · ')||e.cat,e.cat,e.sub!=null?+e.sub:+e.amount||0,+e.gst||0,+e.qst||0,+e.amount||0])].sort((a,b)=>a[0].localeCompare(b[0]));
    h+=rsec('Purchases & expenses journal',pj.length?rtable(['Date','Store / what','Category','Before tax $','GST $','QST $','Total $'],pj,[0,0,0,1,1,1,1],['Total','','',pj.reduce((t,r)=>t+r[3],0),gst,pj.reduce((t,r)=>t+r[5],0),purch+other]):'<p class="muted rempty">Nothing bought in this period.</p>',`<span>${pj.length}</span>`);
    h+=rsec('Taxes you paid on purchases',rtable(['Tax','Amount'],[['GST paid (5 %)',gst],['QST paid (9.975 %)',qst],['Total taxes paid',gst+qst]],[0,1])+'<p class="muted set-note">Shown for your accountant. They are already inside the totals above.</p>');
    const svR=STOCK.filter(x=>x.cat==='retail').reduce((t,x)=>t+(+x.qty||0)*(+x.cost||0),0);
    h+=rsec('Stock',rtable(['Line','Amount'],[['Products bought in this period',purch],['Products used on clients (at cost)',usedC],['Products sold in the shop (at cost)',shopS.reduce((t,x)=>t+x.lines.reduce((s2,l)=>s2+(+l.cost||0)*(+l.qty||0),0),0)],['Products thrown away (at cost)',wasteC],['Stock value today · salon supplies',stockValue()-svR],['Stock value today · retail (to sell)',svR],['Stock value today · total',stockValue()]],[0,1])+'<p class="muted set-note">For the end of the year, count your shelf once and fix the quantities in Stock: your accountant needs the stock value on December 31.</p>')}
  $('#r-body').innerHTML=h}
/* ================= display ================= */
const ACCENTS=[['gold','Gold','#C9A24B'],['rose','Rose','#C07A84'],['sage','Sage','#8A9E6E'],['plum','Plum','#9A7AB0'],['ocean','Ocean','#5F94A8'],['mocha','Mocha','#A07A5C']];
const getDisp=()=>{try{return Object.assign({mode:'day',accent:'gold'},JSON.parse(localStorage.getItem('miha-display')||'{}'))}catch(e){return {mode:'day',accent:'gold'}}};
function applyDisplay(){const d=getDisp(),night=d.mode==='night'||(d.mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches),h=document.documentElement;
  h.dataset.theme=night?'night':'day';if(d.accent&&d.accent!=='gold')h.dataset.accent=d.accent;else delete h.dataset.accent;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=night?'#17130F':'#FAF6EE'}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(getDisp().mode==='auto')applyDisplay()});
function setDisp(k,v){const d=getDisp();d[k]=v;localStorage.setItem('miha-display',JSON.stringify(d));document.documentElement.classList.add('theme-fade');applyDisplay();setTimeout(()=>document.documentElement.classList.remove('theme-fade'),700);if(R.view==='display')displayPage()}
function displayPage(){const d=getDisp();$('#app').innerHTML=`<main class="page sub-page set-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Settings</div><h1>Display</h1></div></header>
   <section class="glass list-card set-sec rise" style="animation-delay:.05s"><div class="st-gh"><h3>Day or night</h3></div>
    <div class="mode-pick">${[['day','Day','☀︎','Light cream'],['night','Night','☾','Dark, easy on the eyes'],['auto','Follow my phone','◐','Changes with your phone']].map(([k,l,i,s])=>`<button class="mode-b press${d.mode===k?' on':''}" data-dmode="${k}"><span class="mode-prev ${k}"><i>${i}</i></span><b>${l}</b><small>${s}</small></button>`).join('')}</div></section>
   <section class="glass list-card set-sec rise" style="animation-delay:.09s"><div class="st-gh"><h3>Colour</h3></div>
    <div class="acc-pick">${ACCENTS.map(([k,l,c])=>`<button class="acc-b press${d.accent===k?' on':''}" data-dacc="${k}"><span class="acc-sw" style="--c:${c}">${d.accent===k?IC.check:''}</span><span>${l}</span></button>`).join('')}</div>
    <p class="muted set-note">Changes the buttons, icons and highlights. Your invoices keep the gold look.</p></section>
  </main>`}
/* ================= backup & restore ================= */
const STORES=['clients','meta','appts','leads','stock','bills','expenses','waste','sales'];
async function exportAll(){const out={app:'miha-studio',version:1,made:new Date().toISOString(),stores:{}};for(const st of STORES)out.stores[st]=await DB.all(st);return out}
function dlFile(name,text){const b=new Blob([text],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
const stamp=()=>{const d=new Date();return `${TODAY}_${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}`};
async function backupNow(silent){const data=await exportAll();dlFile(`miha-studio-backup-${stamp()}.json`,JSON.stringify(data));if(!silent){localStorage.setItem('miha-lastbackup',TODAY);toast('Backup saved to your Downloads');if(R.view==='backup')backupPage()}return data}
const bkCount=s=>`${(s.clients||[]).length} clients · ${(s.appts||[]).length} appointments · ${(s.stock||[]).length} products · ${(s.bills||[]).length} bills`;
async function restoreFile(file,fromLock){let data;try{data=JSON.parse(await file.text())}catch(e){return ask('This file can’t be read','Choose a backup file made by Miha Studio (it ends in .json).','OK')}
  if(!data||data.app!=='miha-studio'||!data.stores||!Array.isArray(data.stores.clients))return ask('This is not a Miha Studio backup','Choose a file named like miha-studio-backup-….json','OK');
  const when=new Date(data.made).toLocaleString('en-CA',{dateStyle:'long',timeStyle:'short'});
  if(!await ask('Restore this backup?',`From ${when}: ${bkCount(data.stores)}.\n\nEverything in the app now is replaced by this backup. A copy of what you have now is saved to your Downloads first, just in case.`,'Restore',true))return;
  if(!fromLock)await backupNow(true);
  for(const st of STORES){await new Promise((ok,no)=>{const t=DB.db.transaction(st,'readwrite'),o=t.objectStore(st);o.clear();for(const r of (data.stores[st]||[]))o.put(r);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
  if(fromLock){localStorage.removeItem('miha-lock')}sessionStorage.setItem('miha-restored','1');if(OC.sess)sessionStorage.setItem('miha-oc-full','1');location.hash='';location.reload()}
function pickRestore(fromLock){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>i.files[0]&&restoreFile(i.files[0],fromLock);i.click()}
function backupPage(){const last=localStorage.getItem('miha-lastbackup'),days=last?Math.round((dOf(TODAY)-dOf(last))/864e5):null;
  $('#app').innerHTML=`<main class="page sub-page set-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Settings</div><h1>Backup & restore</h1></div></header>
   <section class="glass list-card set-sec rise" style="animation-delay:.05s">
    <div class="bk-state ${days===null||days>7?'warn':'ok'}"><span class="bk-ic">${days===null||days>7?'!':IC.check}</span><div><b>${last?`Last backup: ${longD(last)}`:'No backup yet'}</b><small>${days===null?'Make one now: your work lives only on this device.':days>7?`That was ${days} days ago. Make a new one.`:'You’re up to date.'}</small></div></div>
    <p class="muted set-note">Today the app has ${bkCount({clients:CLIENTS,appts:APPTS,stock:STOCK,bills:BILLS})}.</p>
    <button class="btn gold press bk-b" data-bknow>${IC.share}<span>Download a backup</span></button>
    <p class="muted set-note">The file goes to your <b>Downloads</b> folder. Keep a copy somewhere safe too, like a USB key or your own Google Drive. Nothing is sent anywhere by the app.</p>
   </section>
   <section class="glass list-card set-sec rise" style="animation-delay:.09s"><div class="st-gh"><h3>Restore</h3></div>
    <p class="muted set-note">Bring back everything from a backup file, for example on a new phone or computer, or after a mistake.</p>
    <button class="btn glassy press bk-b" data-bkrestore>${IC.hist}<span>Restore from a backup file</span></button>
   </section>
   ${(()=>{const d=demoSet();return d.c.length+d.a.length+d.l.length?`<section class="glass list-card set-sec rise" style="animation-delay:.12s"><div class="st-gh"><h3>Demo data</h3></div>
    <p class="muted set-note">The app still has made-up examples: ${d.c.length} client${d.c.length===1?'':'s'}, ${d.a.length} appointment${d.a.length===1?'':'s'}, ${d.l.length} lead${d.l.length===1?'':'s'}. Remove them when you start using the app for real. Anything you entered yourself stays: your clients, your appointments, bills, expenses, stock and services. A backup is downloaded first.</p>
    <button class="btn glassy press bk-b" data-nodemo>${IC.trash}<span>Remove demo data</span></button></section>`:''})()}
  </main>`}
function demoSet(){const realA=APPTS.filter(a=>!a.demo),keepC=new Set(realA.map(a=>a.clientId));return {c:CLIENTS.filter(c=>c.demo&&!keepC.has(c.id)),a:APPTS.filter(a=>a.demo),l:LEADS.filter(l=>l.demo)}}
async function removeDemo(){const d=demoSet();if(!await ask('Remove demo data?',`${d.c.length} made-up clients, ${d.a.length} appointments and ${d.l.length} leads will be erased. Everything you entered yourself stays. A backup of everything is downloaded first.`,'Remove demo data',true))return;
  await backupNow(true);for(const a of d.a)await DB.del('appts',a.id);for(const c of d.c)await DB.del('clients',c.id);for(const l of d.l)await DB.del('leads',l.id);
  await loadAppts();await loadClients();await loadLeads();toast('Demo data removed');backupPage()}
/* ================= password lock ================= */
const getLock=()=>{try{return JSON.parse(localStorage.getItem('miha-lock')||'null')}catch(e){return null}};
async function pwHash(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:150000,hash:'SHA-256'},k,256);return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function pwOk(pw){const l=getLock();return !!l&&await pwHash(pw,l.salt)===l.hash}
async function setPw(pw,hint,idle){const salt=uid()+uid(),l=getLock()||{};localStorage.setItem('miha-lock',JSON.stringify({...l,salt,hash:await pwHash(pw,salt),hint:hint||'',idle:idle??l.idle??15,since:TODAY}))}
const newCode=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(12));let c='';r.forEach((v,i)=>{c+=A[v%A.length];if(i%4===3&&i<11)c+='-'});return c};
const normCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
async function setCode(){const code=newCode(),l=getLock(),rs=uid()+uid();l.rsalt=rs;l.rhash=await pwHash(normCode(code),rs);localStorage.setItem('miha-lock',JSON.stringify(l));return code}
async function codeOk(c){const l=getLock();return !!(l&&l.rhash)&&await pwHash(normCode(c),l.rsalt)===l.rhash}
function lockShell(inner){let w=$('#lock');if(!w){w=document.createElement('div');w.id='lock';w.className='lock';document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add('on'))}LOCKED=true;lockInert(true);w.innerHTML=`<div class="lock-card">${inner}</div>`;const i=$('input',w);if(i)setTimeout(()=>i.focus(),50);return w}
function closeLock(){const w=$('#lock');LOCKED=false;lockInert(false);lastAct=Date.now();sessionStorage.setItem('miha-open','1');if(w){w.classList.remove('on');setTimeout(()=>w.remove(),450)}}
const pwFields=`<label class="fld"><input name="pw1" type="password" placeholder=" " autocomplete="new-password"><span>New password (at least 4 characters)</span></label><label class="fld"><input name="pw2" type="password" placeholder=" " autocomplete="new-password"><span>New password again</span></label>`;
function checkNew(f){if(f.pw1.value.length<4)return 'Use at least 4 characters.';if(f.pw1.value!==f.pw2.value)return 'The two passwords are not the same.';if(f.hint&&f.hint.value&&fold(f.hint.value).includes(fold(f.pw1.value)))return 'The hint must not contain the password.';return ''}
function showCode(code,done,first){const w=lockShell(`<div class="eyebrow">Keep this safe</div><h1>Your recovery code</h1>
   <p class="muted">If you ever forget your password, this code lets you make a new one. Write it on paper and keep it somewhere safe, not in your phone.</p>
   <div class="rcode">${code}</div><div class="rc-btns"><button class="btn glassy press" type="button" id="rcprint">${IC.print}<span>Print it</span></button><button class="btn glassy press" type="button" id="rccopy">${IC.receipt}<span>Copy</span></button></div>
   <label class="rc-ok"><input type="checkbox" id="rcok"><span>I wrote down my recovery code</span></label><button class="btn gold press" type="button" id="rcgo" disabled>${IC.check}<span>${first?'Start using the app':'Done'}</span></button>`);
  $('#rcok',w).onchange=e=>{$('#rcgo',w).disabled=!e.target.checked};$('#rccopy',w).onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('Copied')}catch(e){toast('Select the code and copy it')}};
  $('#rcprint',w).onclick=()=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.appendChild(f);f.contentDocument.write(`<div style="font-family:Georgia,serif;padding:40px;text-align:center"><h2>Miha Studio · recovery code</h2><p style="font:32px monospace;letter-spacing:4px;margin:30px 0">${code}</p><p style="font-family:sans-serif;color:#555">Made ${longD(TODAY)}. Use it on the lock screen: “Forgot your password?”</p></div>`);f.contentDocument.close();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};
  $('#rcgo',w).onclick=()=>{closeLock();done&&done()}}
function showSetup(){return new Promise(res=>{const w=lockShell(`<img class="lock-logo" src="miha-mark.png" alt=""><div class="eyebrow">Miha Studio</div><h1>Create your <em>password</em></h1>
   <p class="muted">The app asks for it each time it opens, to keep your clients’ details private.</p>
   <form id="setf" autocomplete="off">${pwFields}<label class="fld"><input name="hint" type="text" placeholder=" "><span>Hint for you (optional, not the password)</span></label><p class="lock-err" id="seterr"></p><button class="btn gold press" type="submit">${IC.check}<span>Save my password</span></button></form>`);
  $('#setf',w).onsubmit=async e=>{e.preventDefault();const f=e.target,er=checkNew(f);if(er){$('#seterr').textContent=er;return}await setPw(f.pw1.value,f.hint.value.trim());const code=await setCode();showCode(code,res,true)}})}
function showReset(){const w=lockShell(`<div class="eyebrow">Forgot your password?</div><h1>Reset it</h1><p class="muted">Type the recovery code you wrote down when you made your password.</p>
   <form id="rstf" autocomplete="off"><label class="fld"><input name="code" type="text" placeholder=" " autocapitalize="characters" spellcheck="false"><span>Recovery code (like ABCD-EFGH-JKLM)</span></label><p class="lock-err" id="rsterr"></p><button class="btn gold press" type="submit">${IC.check}<span>Next</span></button></form>
   <button class="lnk lock-forgot" type="button" id="rstback">Back to the password</button><button class="lnk lock-forgot" type="button" id="rstbk">I lost my code too</button>`);
  $('#rstback',w).onclick=()=>{$('#lock').remove();LOCKED=false;lockInert(false);showLock()};
  $('#rstbk',w).onclick=async()=>{if(await ask('Lost the code too?','Then the only way in is to replace what is on this device with a backup file. After that you make a new password.','Choose a backup file',true))pickRestore(true)};
  $('#rstf',w).onsubmit=async e=>{e.preventDefault();if(Date.now()<PWWAIT){$('#rsterr').textContent=`Too many tries. Wait ${Math.ceil((PWWAIT-Date.now())/1000)} seconds.`;return}if(!await codeOk(e.target.code.value)){PWFAIL++;if(PWFAIL>=3)PWWAIT=Date.now()+Math.min(300,5*2**(PWFAIL-3))*1000;$('#rsterr').textContent='That code is not right. Check the letters and try again.';return}PWFAIL=0;
    const w2=lockShell(`<div class="eyebrow">Code accepted</div><h1>New password</h1><form id="npf" autocomplete="off">${pwFields}<p class="lock-err" id="nperr"></p><button class="btn gold press" type="submit">${IC.check}<span>Save new password</span></button></form>`);
    $('#npf',w2).onsubmit=async ev=>{ev.preventDefault();const er=checkNew(ev.target);if(er){$('#nperr').textContent=er;return}const l=getLock();await setPw(ev.target.pw1.value,'',l&&l.idle);await ocSetRemotePw(ev.target.pw1.value);const code=await setCode();toast('Password changed');showCode(code,()=>render())}}}
let LOCKED=false,lastAct=Date.now();
function dayCheck(){if(iso(new Date(new Date().setHours(0,0,0,0)))!==TODAY&&!SH&&!document.querySelector('.ask-wrap'))location.reload()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;const l=getLock();if(l&&+l.idle&&!LOCKED&&Date.now()-lastAct>l.idle*60000)showLock();dayCheck()});
setInterval(dayCheck,60000);
const lockInert=on=>{[...document.body.children].forEach(e=>{if(e.id!=='lock'&&!e.classList.contains('ask-wrap')&&!e.classList.contains('toast'))e.inert=on})};
let PWFAIL=0,PWWAIT=0;
function showLock(){return new Promise(res=>{if(LOCKED)return;LOCKED=true;sessionStorage.removeItem('miha-open');closeSheet();const l=getLock(),w=document.createElement('div');w.id='lock';w.className='lock';
  w.innerHTML=`<div class="lock-card"><img class="lock-logo" src="miha-mark.png" alt=""><div class="eyebrow">Miha Studio</div><h1>Welcome back, <em>Miha</em></h1>
   <form id="lockf" autocomplete="off"><label class="fld"><input name="pw" type="password" placeholder=" " autocomplete="current-password" required><span>Password</span></label>
   <p class="lock-err" id="lockerr"></p><button class="btn gold press" type="submit">${IC.check}<span>Unlock</span></button></form>
   ${l&&l.hint?`<p class="muted lock-hint">Hint: ${esc(l.hint)}</p>`:''}<button class="lnk lock-forgot" data-forgot type="button">Forgot your password?</button></div>`;
  document.body.appendChild(w);lockInert(true);requestAnimationFrame(()=>{w.classList.add('on');$('input',w).focus()});
  $('#lockf').onsubmit=async e=>{e.preventDefault();if(Date.now()<PWWAIT){$('#lockerr').textContent=`Too many tries. Wait ${Math.ceil((PWWAIT-Date.now())/1000)} seconds.`;return}const pw=e.target.pw.value;if(await pwOk(pw)){PWFAIL=0;sessionStorage.setItem('miha-open','1');LOCKED=false;lockInert(false);lastAct=Date.now();w.classList.remove('on');setTimeout(()=>w.remove(),450);res()}
    else{PWFAIL++;if(PWFAIL>=3)PWWAIT=Date.now()+Math.min(300,5*2**(PWFAIL-3))*1000;$('#lockerr').textContent=PWFAIL>=3?`That password is not right. Wait ${Math.min(300,5*2**(PWFAIL-3))} seconds before trying again.`:'That password is not right. Try again.';e.target.pw.value='';w.querySelector('.lock-card').classList.remove('shake');void w.offsetWidth;w.querySelector('.lock-card').classList.add('shake')}};
  $('[data-forgot]',w).onclick=()=>showReset()})}
['pointerdown','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true}));
setInterval(()=>{const l=getLock();if(l&&+l.idle&&!LOCKED&&Date.now()-lastAct>l.idle*60000)showLock()},20000);
function pwSheet(mode){const l=getLock(),title={change:'Change password',code:'New recovery code'}[mode];
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">Password lock</div><h2>${title}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   <form class="sheet-scroll form" id="pwf" data-mode="${mode}" autocomplete="off">
    <label class="fld"><input name="old" type="password" placeholder=" " autocomplete="current-password"><span>Current password</span></label>
    ${mode==='change'?`<label class="fld"><input name="pw1" type="password" placeholder=" " autocomplete="new-password"><span>New password (at least 4 characters)</span></label>
    <label class="fld"><input name="pw2" type="password" placeholder=" " autocomplete="new-password"><span>New password again</span></label>
    <label class="fld"><input name="hint" type="text" placeholder=" " value="${esc(l&&mode==='change'?l.hint:'')}"><span>Hint for you (optional, don’t write the password)</span></label>`:''}
    <p class="lock-err" id="pwerr"></p>
    ${mode==='code'?`<p class="muted set-note">Your old recovery code stops working. You will see the new one on the next screen.</p>`:''}
    <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${IC.check}<span>${mode==='code'?'Make a new code':'Save'}</span></button></div>
   </form>`,{label:title})}
async function savePw(f){const m=f.dataset.mode,err=t=>{$('#pwerr').textContent=t};
  if(!await pwOk(f.old.value))return err('The current password is not right.');
  if(m==='code'){closeSheet();const code=await setCode();return showCode(code,()=>securityPage())}
  if(f.pw1.value.length<4)return err('Use at least 4 characters.');if(f.pw1.value!==f.pw2.value)return err('The two new passwords are not the same.');
  if(f.hint.value&&fold(f.hint.value).includes(fold(f.pw1.value)))return err('The hint must not contain the password.');
  await setPw(f.pw1.value,f.hint.value.trim());await ocSetRemotePw(f.pw1.value);sessionStorage.setItem('miha-open','1');closeSheet();toast('Password changed');securityPage()}
function securityPage(){const l=getLock()||{};$('#app').innerHTML=`<main class="page sub-page set-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Settings</div><h1>Password</h1></div></header>
   <section class="glass list-card set-sec rise" style="animation-delay:.05s">
    <div class="bk-state ok"><span class="bk-ic">${IC.check}</span><div><b>The app is protected</b><small>Password ${l.since?'made '+longD(l.since):'set'}. Asked each time the app opens.</small></div></div>
    <button class="crow press" data-pw="change"><span class="set-ic">${IC.edit}</span><span class="cmain"><span class="cname">Change password</span><span class="csub">You need the current one</span></span><span class="cchev">${IC.next}</span></button>
    <button class="crow press" data-pw="code"><span class="set-ic">${IC.lock}</span><span class="cmain"><span class="cname">New recovery code</span><span class="csub">${l.rhash?'If you lost the paper with your code':'<b class="due">You have no recovery code yet</b>'}</span></span><span class="cchev">${IC.next}</span></button>
    <div class="crow set-row"><span class="set-ic">${IC.clock}</span><span class="cmain"><span class="cname">Lock by itself</span><span class="csub">When you don’t touch the app for a while</span></span>
     <select class="set-sel" data-idle>${[[0,'Never'],[5,'After 5 min'],[15,'After 15 min'],[30,'After 30 min'],[60,'After 1 hour']].map(([v,t])=>`<option value="${v}"${+l.idle===v?' selected':''}>${t}</option>`).join('')}</select></div>
    <button class="crow press" data-locknow><span class="set-ic">${IC.lock}</span><span class="cmain"><span class="cname">Lock now</span><span class="csub">For when you step away</span></span><span class="cchev">${IC.next}</span></button>
    <p class="muted set-note"><b>Forgot your password?</b> On the lock screen tap “Forgot your password?” and type your recovery code to make a new one.${OC.sess?' When you change it here, the password of your online account changes too: it’s the same password everywhere.':''}</p>
   </section></main>`}

/* ================= reports → Excel / PDF files ================= */
const moneyNum=t=>{const m=String(t).trim().replace('−','-').match(/^([+-]?)\$([\d,]+(?:\.\d+)?)$/);return m?(m[1]==='-'?-1:1)*+m[2].replace(/,/g,''):null};
function reportData(all){const keep={tab:RP.tab,n:RP.n},tabs=all?RTABS.map(t=>t[0]):[RP.tab],out=[];RP.n=100000;
  const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  for(const t of tabs){RP.tab=t;drawReport();const fl=$('#r-body .rfilters');
    const filters=fl?[...fl.querySelectorAll('.chip.on')].map(T).concat([...fl.querySelectorAll('select')].filter(x=>x.value).map(x=>x.options[x.selectedIndex].text)).concat([...fl.querySelectorAll('input')].filter(x=>x.value).map(x=>'“'+x.value+'”')):[];
    const kpis=[...$$('#r-body .rk')].map(k=>[T($('.k',k)),T($('b',k)),T($('.dl',k))]);
    const secs=[...$$('#r-body .rsec')].map(s=>{const title=T($('.st-gh h3',s));
      if($('.rc-cols',s)){const names=[...s.querySelectorAll('.rc-legend span')].map(T);return {title,chart:true,cols:['Period',...names],rows:[...s.querySelectorAll('.rc-col')].map(c=>[c.dataset.l,...c.dataset.v.split('|').map(Number)]),money:!/Appointments|New clients/.test(names.join())}}
      if($('.ptab',s)){const pt=$('.ptab',s);return {title,num:(pt.dataset.num||'').split(',').map(x=>x==='1'),cols:[...pt.querySelectorAll('.pt-h span')].map(T),rows:[...pt.querySelectorAll('.pt-r')].map(r=>[...r.children].map(c=>T(c)))}}
      if($('.hb',s))return {title,cols:['Name','Details','Value'],rows:[...s.querySelectorAll('.hb-r')].map(r=>{const n=$('.hb-n',r),sm=$('small',n);return [sm?T(n).replace(T(sm),'').trim():T(n),T(sm),T($('b',r))]})};
      const rows=[...s.querySelectorAll('.hrow')].map(r=>[T($('.cname',r)),T($('.csub',r)),T($('.mv',r))]);return {title,cols:['What','Details','Amount'],rows}}).filter(s=>s.rows.length||s.title);
    out.push({tab:t,title:RTABS.find(x=>x[0]===t)[1],range:T($('.rper-d')),filters,kpis,secs})}
  RP.tab=keep.tab;RP.n=keep.n;drawReport();return out}
/* --- tiny zip (stored) --- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>>24&255];
  for(const [name,txt] of files){const nb=enc.encode(name),data=typeof txt==='string'?enc.encode(txt):txt,c=crc32(data);
    const lh=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(data.length),...u32(data.length),...u16(nb.length),...u16(0)]);
    parts.push(lh,nb,data);cd.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(data.length),...u32(data.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);off+=lh.length+nb.length+data.length}
  const cdl=cd.reduce((t,x)=>t+x.length,0);parts.push(...cd,new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cdl),...u32(off),...u16(0)]));return new Blob(parts,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
/* --- xlsx --- */
const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
function buildXlsx(data){const sheets=data.map(d=>{const R=[];const push=(cells,st)=>R.push({cells,st});
    push([`Miha Hairstyle · ${d.title}`],3);push([`${d.range}${d.filters.length?' · '+d.filters.join(' · '):''}`],0);push([`Made ${longD(TODAY)}`],0);push([],0);
    if(d.kpis.length){push(['Key numbers','Value','Compared with before'],1);d.kpis.forEach(k=>push(k,0));push([],0)}
    d.secs.forEach(s=>{push([s.title],4);push(s.cols,1);s.rows.forEach(r=>push(r,0,s));push([],0)});
    let rows='';R.forEach((r,i)=>{rows+=`<row r="${i+1}">`+r.cells.map((v,j)=>{const ref=String.fromCharCode(65+j)+(i+1);if(v===''||v==null)return '';
      if(typeof v==='number')return `<c r="${ref}" s="${r.st===1?1:2}"><v>${v}</v></c>`;const m=moneyNum(v);if(m!==null&&r.st!==1)return `<c r="${ref}" s="2"><v>${m}</v></c>`;
      if(/^\d+(\.\d+)?$/.test(v)&&r.st!==1&&r.st!==3)return `<c r="${ref}"><v>${v}</v></c>`;
      return `<c r="${ref}" t="inlineStr" s="${r.st||0}"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`}).join('')+'</row>'});
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="2" width="26" customWidth="1"/><col min="3" max="3" width="22" customWidth="1"/><col min="4" max="4" width="26" customWidth="1"/><col min="5" max="8" width="14" customWidth="1"/></cols><sheetData>${rows}</sheetData></worksheet>`});
  const names=data.map(d=>d.title.replace(/[\\\/\?\*\[\]:]/g,'').slice(0,31));
  const files=[['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${xesc(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${names.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${names.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00;[Red]-&quot;$&quot;#,##0.00"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF7F6224"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font><font><b/><sz val="13"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF6EEDC"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`]];
  sheets.forEach((x,i)=>files.push([`xl/worksheets/sheet${i+1}.xml`,x]));return zip(files)}
/* --- pdf (text, boxes and bars; Helvetica) --- */
const PW=w=>{let t=0;for(const ch of w){t+=/[0-9$]/.test(ch)?556:/[.,:;'!|il ]/.test(ch)?278:/[A-Z]/.test(ch)?667:/[mwMW]/.test(ch)?833:/[ft\-()]/.test(ch)?333:500}return t/1000};
const WIN={'–':150,'—':151,'…':133,'“':147,'”':148,'‘':145,'’':146,'•':149,'€':128};
function pdfStr(s){let o='';for(const ch of String(s).replace(/−/g,'-').replace(/▲/g,'+').replace(/▼/g,'-').replace(/×/g,'x')){let c=ch.charCodeAt(0);if(WIN[ch])c=WIN[ch];else if(c>255)c=63;const b=String.fromCharCode(c);o+=b==='('||b===')'||b==='\\'?'\\'+b:b}return o}
function fitTxt(s,size,w){s=String(s);if(PW(s)*size<=w)return s;while(s.length>1&&PW(s+'…')*size>w)s=s.slice(0,-1);return s+'…'}
function buildPdf(data){const W=612,H=792,M=40,pages=[];let ops,y;
  const gold='0.788 0.635 0.294',ink='0.165 0.129 0.098',soft='0.36 0.32 0.27',mute='0.56 0.52 0.46',line='0.92 0.87 0.80';
  const newPage=()=>{ops=[];pages.push(ops);y=H-M;txt('Miha Hairstyle',M,y-6,9,'F2',mute);txt(`Report · made ${longD(TODAY)}`,W-M,y-6,9,'F1',mute,'r');y-=22};
  const txt=(s,x,yy,size,f='F1',col=ink,al='l')=>{const str=String(s);const xx=al==='r'?x-PW(str)*size:al==='c'?x-PW(str)*size/2:x;ops.push(`BT /${f} ${size} Tf ${col} rg ${xx.toFixed(1)} ${yy.toFixed(1)} Td (${pdfStr(str)}) Tj ET`)};
  const rect=(x,yy,w,h,col)=>ops.push(`${col} rg ${x.toFixed(1)} ${yy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
  const need=h=>{if(y-h<M)newPage()};
  data.forEach(d=>{newPage();txt(d.title,M,y-20,22,'F2');y-=30;txt(fitTxt(d.range+(d.filters.length?' · '+d.filters.join(' · '):''),10,W-2*M),M,y-8,10,'F1',soft);y-=20;rect(M,y,W-2*M,1.4,gold);y-=14;
    if(d.kpis.length){const cw=(W-2*M-16)/3;d.kpis.forEach((k,i)=>{const col=i%3;if(col===0){need(54);}const x=M+col*(cw+8),top=y;rect(x,top-48,cw,48,'0.985 0.965 0.93');txt(fitTxt(k[0].toUpperCase(),7.5,cw-16),x+8,top-13,7.5,'F1',mute);txt(fitTxt(k[1],15,cw-16),x+8,top-31,15,'F2');if(k[2])txt(fitTxt(k[2],7.5,cw-16),x+8,top-42,7.5,'F1',/^▲/.test(k[2])?'0.30 0.48 0.23':/^▼/.test(k[2])?'0.64 0.28 0.18':mute);if(col===2||i===d.kpis.length-1)y-=56});y-=6}
    d.secs.forEach(s=>{need(60);txt(s.title,M,y-14,13,'F2');y-=24;
      if(s.chart){const ch=110,cw=W-2*M,n=s.rows.length||1,ser=s.cols.length-1,mx=Math.max(1,...s.rows.flatMap(r=>r.slice(1))),bw=cw/n,cols=[gold,'0.635 0.278 0.184'];need(ch+30);const base=y-ch;
        rect(M,base,cw,.6,line);s.rows.forEach((r,i)=>{const gx=M+i*bw,inner=Math.max(1,bw*.7/ser);r.slice(1).forEach((v,j)=>{const h=v/mx*(ch-8);if(h>0)rect(gx+bw*.15+j*inner,base,inner*.92,h,cols[j%2])});
          const step=Math.ceil(n/12);if(i%step===0)txt(fitTxt(r[0],6.5,bw*step),gx+bw/2,base-9,6.5,'F1',mute,'c')});
        s.cols.slice(1).forEach((nm,j)=>{rect(W-M-120+j*60,y+2,7,7,cols[j%2]);txt(nm,W-M-110+j*60,y+2,8,'F1',soft)});y=base-20;return}
      const nC=s.cols.length,cw=(W-2*M),numF=s.num&&s.num.length===nC?s.num:s.cols.map((_,j)=>nC===4?j>0:j===nC-1),wt=s.cols.map((c,j)=>numF[j]?1:(j===0&&nC>4?1.05:nC>4?1.7:2.2)),wsum=wt.reduce((a,b)=>a+b,0),ws=wt.map(w=>w/wsum*cw),fs=nC>5?7.2:8.5;
      const row=(r,head,alt,bold)=>{need(16);if(alt)rect(M,y-12,cw,15,'0.985 0.968 0.94');if(bold)rect(M,y+2,cw,.8,gold);let x=M;r.forEach((v,j)=>{const isNum=numF[j],sz=head?6.8:fs;const t=fitTxt(head?String(v).toUpperCase():v,sz,ws[j]-6);if(isNum)txt(t,x+ws[j]-3,y-8,sz,head||bold||j===nC-1?'F2':'F1',head?mute:ink,'r');else txt(t,x+3,y-8,sz,head||bold?'F2':'F1',head?mute:(j===0?ink:soft));x+=ws[j]});y-=15};
      row(s.cols,true);rect(M,y+2,cw,.6,line);s.rows.forEach((r,i)=>row(r,false,i%2===1&&!(i===s.rows.length-1&&r[0]==='Total'||r[0]==='Net profit'),(i===s.rows.length-1&&/^(Total|Net profit)/.test(r[0]))));y-=12})});
  const objs=[];const add=s=>{objs.push(s);return objs.length};
  const f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pagesId=objs.length+1;add('PAGES');const kids=[];
  pages.forEach((o,i)=>{o.push(`BT /F1 8 Tf ${mute} rg ${W/2-10} 22 Td (${i+1} / ${pages.length}) Tj ET`);const c=o.join('\n');const cid=add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`);kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cid} 0 R >>`))});
  objs[pagesId-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;const cat=add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';const offs=[];objs.forEach((o,i)=>{offs.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const xref=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const b=new Uint8Array(out.length);for(let i=0;i<out.length;i++)b[i]=out.charCodeAt(i)&255;return new Blob([b],{type:'application/pdf'})}
function saveBlob(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}
function exportReports(kind,all){const d=reportData(all),base=`miha-report-${all?'all':RP.tab}-${TODAY}`;
  if(kind==='xlsx')saveBlob(buildXlsx(d),base+'.xlsx');else saveBlob(buildPdf(d),base+'.pdf');toast(`${kind==='xlsx'?'Excel':'PDF'} file saved to your Downloads`)}
/* ================= print reports ================= */
function printReports(all){const keep={tab:RP.tab,n:RP.n},tabs=all?RTABS.map(t=>t[0]):[RP.tab];let body='';RP.n=100000;
  for(const t of tabs){RP.tab=t;drawReport();const R=perRange(rPer());const fl=$('#r-body .rfilters');const chosen=fl?[...fl.querySelectorAll('.chip.on')].map(b=>b.textContent).concat([...fl.querySelectorAll('select')].map(x=>x.value?x.options[x.selectedIndex].text:'').filter(Boolean)).concat([...fl.querySelectorAll('input')].map(x=>x.value?'“'+x.value+'”':'').filter(Boolean)).join(' · '):'';
    const b=$('#r-body').cloneNode(true);b.querySelectorAll('.rfilters,.h-more,.lnk').forEach(x=>x.remove());
    body+=`<section class="pr-sec"><div class="pr-h"><h2>${RTABS.find(x=>x[0]===t)[1]}</h2><span>${R[0]===R[1]?longD(R[0]):shortD(R[0])+' '+R[0].slice(0,4)+' – '+shortD(R[1])+' '+R[1].slice(0,4)}${chosen?' · '+esc(chosen):''}</span></div>${b.innerHTML}</section>`}
  RP.tab=keep.tab;RP.n=keep.n;drawReport();
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  const d=f.contentDocument;d.open();d.write(`<!DOCTYPE html><html data-theme="day"${document.documentElement.dataset.accent?` data-accent="${document.documentElement.dataset.accent}"`:''}><head><meta charset="utf-8"><title>Miha Studio report</title><base href="${location.href.replace(/#.*$/,'')}"><link rel="stylesheet" href="css/app.css"><style>
   *{animation:none!important;transition:none!important}body{background:#fff;padding:0;margin:0}.pr{padding:18px 26px;max-width:900px;margin:0 auto}
   .pr-top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid var(--gold-1);padding-bottom:10px;margin-bottom:12px}.pr-top b{font:500 30px var(--display)}.pr-top small{color:#8F8475;font-size:12px}
   .pr-sec{page-break-inside:auto;margin-bottom:18px}.pr-sec+.pr-sec{page-break-before:always}.pr-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:4px 0 10px}.pr-h h2{font:500 24px var(--display);margin:0}.pr-h span{font-size:12px;color:#5C5145}
   .glass{background:#fff!important;border:1px solid #EADFCB!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
   .rkpis{grid-template-columns:repeat(3,1fr)!important}.rtwo{grid-template-columns:1fr 1fr!important;gap:10px!important}.rsec,.rk,.hb-r,.pt-r,.crow{page-break-inside:avoid}
   .rc-cols{height:140px}.crow svg,.cchev{display:none}.hrow{padding:6px 4px!important}
   *{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:12mm}
  </style></head><body><div class="pr"><div class="pr-top"><div><b>Miha Hairstyle</b><br><small>Laval, QC · mihahairstyle.com</small></div><small>Report printed ${longD(TODAY)}</small></div>${body}</div></body></html>`);d.close();
  const go2=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};const l=d.querySelector('link');if(l.sheet)setTimeout(go2,300);else l.onload=()=>setTimeout(go2,300)}
function printChoice(){const one=RTABS.find(x=>x[0]===RP.tab)[1],row=(all,title,sub)=>`<div class="exp-row"><div><b>${title}</b><small>${sub}</small></div><div class="exp-btns">
    <button class="btn glassy press" data-rprint="${all?'all':'one'}">${IC.print}<span>Print</span></button><button class="btn glassy press" data-rexp="pdf|${all?1:0}">${IC.receipt}<span>PDF</span></button><button class="btn glassy press" data-rexp="xlsx|${all?1:0}">${IC.chart}<span>Excel</span></button></div></div>`;
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">Reports</div><h2>Print or save</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll ad">${row(false,'This report',`${one} · with the time and filters you chose`)}${row(true,'All reports','Overview, money, appointments, clients, services, products')}
  <p class="muted set-note"><b>PDF</b> and <b>Excel</b> files go straight to your Downloads folder. In Excel each report is on its own sheet, with money as real numbers you can add up.</p></div>`,{label:'Print or save',wide:true})}
/* ================= hover explanations ================= */
const TIP_GO={'':'Go to the home page',online:'Your private online copy: sign in, see when it was last copied',sell:'Open your shop to sell products without an appointment',settings:'Open Settings: services, reports, history, display, backup, password',clients:'Open your clients list',appts:'Open your appointments calendar',leads:'Open your leads: people who asked but didn’t book yet',stock:'Open your stock: every product and how much you have',shop:'Open your shopping list',money:'See money made, spent, profit and stock value',reports:'Open Reports: charts and numbers for any time',history:'See everything that happened, line by line',services:'Change your services, their time and starting price',display:'Change colours and switch between day and night',backup:'Save a backup file or bring one back',security:'Set or change the password that locks the app'};
const TIP_TILE={clients:'Open your clients list',appts:'Open your appointments calendar',leads:'Open your leads and follow-ups',stock:'Open your stock',catalog:'Igora Royal and Vibrance shades, drawn as hair locks'};
const TIP_ATTR=[
 ['data-back','Go back to the page you came from'],['data-close','Close this panel without saving'],['data-gsclear','Clear the search'],
 ['data-bill','Enter a purchase bill: what you bought goes into your stock'],['data-bdraft','Save this bill as it is and finish it later. Nothing goes into stock yet'],
 ['data-dopen','Open this unfinished bill to finish it'],['data-ddel','Delete this unfinished bill'],['data-badd','Add a product from your stock to this bill'],['data-bnew','Add a product that is not in the app yet'],
 ['data-wastenew','Record product you threw away. It comes out of stock'],['data-expnew','Add an expense: rent, tools, marketing…'],
 ['data-shpick','Tick it when you picked it up in the store'],['data-selall','Tick or untick every item on the list'],['data-shopbill','Put the ticked items on a purchase bill, with prices'],['data-shopadd','Add something to the shopping list'],
 ['data-aldis','Hide this alert until the product runs low again'],['data-aladd','Put this product on your shopping list'],['data-aldisall','Hide all these alerts'],['data-aladdall','Put all these products on your shopping list'],
 ['data-shdel','Take it off the list'],['data-rper','Show the report for this time'],['data-rtab','Switch to this report'],['data-rf','Filter the report: tap to turn on or off'],['data-rmore','Show more lines'],
 ['data-rprintask','Print reports, or save them as PDF or Excel files'],['data-rexp','Save as a file in your Downloads'],['data-rprint','Print now'],['data-dmode','Use this look'],['data-dacc','Use this colour for buttons and highlights'],
 ['data-bknow','Download a file with everything in the app. Keep it safe'],['data-bkrestore','Replace everything in the app with a backup file'],['data-locknow','Lock the app now. Your password opens it again'],
 ['data-hk','Show only this kind'],['data-hmore','Show older lines'],['data-hopen','Open this record'],['data-appt','Open this appointment'],['data-client','Open her profile'],['data-day','See the appointments of this day'],
 ['data-nav','Previous or next month'],['data-invoice','Print the invoice or send it by WhatsApp, text, email…'],['data-stopen','Open this product in your stock'],['data-mdel','Delete it for good'],
 ['data-bpk','Add this product to the bill'],['data-sapick','Add this product to the shopping list'],['data-wpk','Choose this product'],['data-rpick','Reserve this product for the appointment'],['data-ment','Open this entry'],
 ['data-stc','Show only this category'],['data-skc','Pick this shade'],['data-forgot','What to do if you forgot your password']];
const TIP_PW={change:'Change your password. You need the current one',code:'Make a new recovery code to reset a forgotten password'};
const TIP_FIELD={supplier:'The store or person you bought from',tax:'All taxes on this bill together, if any. Added to the total',bdate:'The day you bought it',min:'When the free amount gets down to this, you get an alert',cost:'What you pay for one item. Used for stock value and profit',qty:'How many you have now',size:'How much is in one item, for example 60 ml or 1 L',shade:'The shade number, for example 7-1',
 pw:'Type your password',old:'Your password now',pw1:'Your new password, at least 4 characters',pw2:'Type the new password again to be sure',hint:'A word that reminds you. Never the password itself',name:'The name',phone:'Phone number',email:'Email address',notes:'Anything you want to remember',formula:'The colour mix you used: shades, developer, grams',price:'The price'};
function tipFor(el){if(el.dataset.tip)return el.dataset.tip;const t=el.getAttribute('title');if(t){el.dataset.tip=t;el.removeAttribute('title');return t}
  if(el.hasAttribute('data-go'))return TIP_GO[el.dataset.go]||'';if(el.dataset.tile)return TIP_TILE[el.dataset.tile]||'';if(el.dataset.pw)return TIP_PW[el.dataset.pw]||'';
  if(el.hasAttribute('data-qty'))return el.dataset.qty.endsWith('|-1')?'One less in stock':'One more in stock';if(el.hasAttribute('data-shq'))return 'Buy one more or one less';
  for(const [a,txt] of TIP_ATTR)if(el.hasAttribute(a))return txt;
  if(/INPUT|SELECT|TEXTAREA/.test(el.tagName)){const n=el.name||'';if(TIP_FIELD[n])return TIP_FIELD[n];const lab=el.closest('label');const s=lab&&lab.querySelector('span');return el.getAttribute('aria-label')||(s&&s.textContent)||el.placeholder||''}
  if(el.tagName==='BUTTON'&&el.getAttribute('type')==='submit'&&el.form){const s=(el.textContent||'').trim();return s?`${s}: saves what you entered`:''}
  if(el.hasAttribute('data-day'))return 'See this day';if(el.closest('.seg,.rf-chips,.chips,.tabs,.rtabs'))return '';
  return el.getAttribute('aria-label')&&!el.textContent.trim()?el.getAttribute('aria-label'):''}
let TIPT=null,TIPEL=null;const tipBox=document.createElement('div');tipBox.className='tipbox';tipBox.setAttribute('role','tooltip');document.body.appendChild(tipBox);
function hideTip(){clearTimeout(TIPT);TIPEL=null;tipBox.classList.remove('on')}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest('button,a,input,select,textarea,[data-tip],[title]');if(el===TIPEL)return;hideTip();if(!el)return;const txt=tipFor(el);if(!txt)return;TIPEL=el;
  TIPT=setTimeout(()=>{if(TIPEL!==el||!el.isConnected)return;tipBox.textContent=txt;tipBox.classList.add('on');const r=el.getBoundingClientRect(),b=tipBox.getBoundingClientRect();
    let x=r.left+r.width/2-b.width/2,y=r.top-b.height-10;if(y<8){y=r.bottom+10;tipBox.classList.add('below')}else tipBox.classList.remove('below');x=Math.max(8,Math.min(innerWidth-b.width-8,x));tipBox.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`},550)});
['pointerdown','scroll','keydown'].forEach(ev=>addEventListener(ev,hideTip,{passive:true,capture:true}));
document.addEventListener('pointerout',e=>{if(TIPEL&&!TIPEL.contains(e.relatedTarget))hideTip()});
/* ================= SHOP: sell products without an appointment ================= */
const SHOPCAT=[['haircare','Shampoo & conditioner'],['treat','Masks & treatments'],['styling','Styling'],['colorcare','Colour care'],['tools','Brushes & tools'],['acc','Accessories'],['gift','Gifts & sets'],['other','Other']];
const SHOPCN=Object.fromEntries(SHOPCAT);
const defShopCat=x=>({retail:'haircare',care:'haircare',treat:'treat',styling:'styling',colors:'colorcare',toner:'colorcare',bleach:'colorcare',developer:'colorcare'})[x.cat]||'other';
const forSale=()=>STOCK.filter(x=>x.forSale&&+x.sell>0);
let SALES=[],CART=[],SELLF={c:'all',q:''};
const saleNo=()=>'S-'+String(SALES.reduce((m,s)=>Math.max(m,parseInt(String(s.no||'').slice(2))||0),0)+1).padStart(4,'0');
const cartCount=()=>CART.reduce((t,l)=>t+(+l.qty||0),0);
const cartSub=()=>r2(CART.reduce((t,l)=>t+(+l.qty||0)*(+l.price||0),0));
const inCart=sid=>CART.filter(l=>l.sid===sid).reduce((t,l)=>t+(+l.qty||0),0);
function sellPage(){const items=forSale();
  $('#app').innerHTML=`<main class="page sub-page sell-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Sell without an appointment</div><h1>Shop</h1></div><button class="btn glassy press" data-sellset>${IC.gear}<span>Products for sale</span></button></header>
   ${items.length?`<label class="search glass rise" style="animation-delay:.03s">${IC.search}<input id="sellq" type="search" placeholder="Search a product…" value="${esc(SELLF.q)}" autocomplete="off" aria-label="Search products for sale"></label>
   <div class="cats rise" id="sellc" style="animation-delay:.05s"></div><div id="sellg" class="sell-grid"></div>`:
   `<section class="glass sell-empty rise"><span class="nc-ic">${IC.cart}</span><h3>Nothing for sale yet</h3><p class="muted">Choose which products from your stock you sell to clients, and give each a selling price.</p><button class="btn gold press" data-sellset>${IC.plus}<span>Choose products to sell</span></button></section>`}
   <button class="btn glassy press sell-other rise" data-sellother>${IC.plus}<span>Sell something else (not in stock)</span></button>
   ${todaySales()}
   <div id="cartbar"></div>
  </main>`;drawSell();drawCartBar()}
function drawSell(){const g=$('#sellg');if(!g)return;const q=fold(SELLF.q.trim()),all=forSale(),used=[...new Set(all.map(x=>x.shopCat||defShopCat(x)))];
  if(SELLF.c!=='all'&&!used.includes(SELLF.c))SELLF.c='all';
  $('#sellc').innerHTML=[['all','All'],...SHOPCAT.filter(([k])=>used.includes(k))].map(([k,n])=>`<button class="cat press${SELLF.c===k?' on':''}" data-sellc="${k}"><span>${n}</span>${k==='all'?'':`<small>${all.filter(x=>(x.shopCat||defShopCat(x))===k).length}</small>`}</button>`).join('');
  const list=all.filter(x=>(SELLF.c==='all'||(x.shopCat||defShopCat(x))===SELLF.c)&&(!q||q.split(/\s+/).every(w=>fold([x.name,x.brand,x.size,x.shade].join(' ')).includes(w)))).sort((a,b)=>a.name.localeCompare(b.name));
  g.innerHTML=list.length?list.map(x=>{const left=+x.qty||0,n=inCart(x.id);return `<button class="glass sell-card press${left-n<=0?' none':''}" data-sadd="${x.id}">
     <span class="sc-top">${stIcon(x)}${n?`<span class="sc-n">${qfmt(n)}</span>`:''}</span><b class="sc-name">${esc(x.name)}</b><span class="sc-sub">${esc([x.brand,x.size].filter(Boolean).join(' · '))||'&nbsp;'}</span>
     <span class="sc-bot"><b class="sc-p">${money2(+x.sell)}</b><small class="${left<=0?'out':left<=(+x.min||0)?'low':''}">${left<=0?'Out of stock':qfmt(left)+' in stock'}</small></span></button>`}).join(''):'<p class="muted" style="padding:10px 4px">No product matches.</p>'}
function drawCartBar(){const b=$('#cartbar');if(!b)return;const n=cartCount();b.innerHTML=n?`<div class="cart-bar glass"><span class="cb-ic">${IC.cart}<i>${qfmt(n)}</i></span><span class="cmain"><b>${money2(cartSub())}</b><small>${n} item${n===1?'':'s'} in this sale</small></span><button class="btn ghost press" data-cartclear>Clear</button><button class="btn gold press" data-cartgo>${IC.check}<span>Review sale</span></button></div>`:'';document.body.classList.toggle('has-cart',!!n)}
function todaySales(){const t=SALES.filter(s=>s.date===TODAY).sort((a,b)=>(b.time||'').localeCompare(a.time||''));if(!t.length)return '';
  return `<section class="glass list-card rise" style="animation-delay:.1s"><div class="st-gh"><h3>Sold today</h3><span>${money2(t.reduce((s,x)=>s+(+x.total||0),0))}</span></div>
   ${t.map(s=>`<button class="crow press" data-saleopen="${s.id}"><span class="sw ic-sw">${IC.cart}</span><span class="cmain"><span class="cname">${esc(s.clientName||'Walk-in client')}</span><span class="csub">${esc(s.no)} · ${s.time||''} · ${esc(s.lines.map(l=>l.name+(l.qty>1?' ×'+qfmt(l.qty):'')).join(', '))}</span></span><b class="mv">${money2(s.total)}</b></button>`).join('')}</section>`}
function addToCart(x){const left=(+x.qty||0)-inCart(x.id);if(left<1){toast(`No more ${x.name} in stock. Fix the count in Stock if it’s wrong.`);return}
  const l=CART.find(y=>y.sid===x.id);if(l)l.qty++;else CART.push({sid:x.id,name:x.name,qty:1,price:+x.sell});drawSell();drawCartBar()}
function otherItemSheet(){openSheet(`<div class="sheet-head"><div><div class="eyebrow">Not in your stock</div><h2>Sell something else</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="sof" novalidate autocomplete="off"><div class="fgroup">${fld('name','What is it? *','')}<div class="two">${fld('price','Price each $ *','','number','inputmode="decimal" step="any" min="0"')}${fld('qty','How many','1','number','inputmode="numeric" min="1"')}</div></div>
  <div class="form-err" id="soerr"></div><div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${IC.plus}<span>Add to sale</span></button></div></form>`,{label:'Sell something else'})}
function cartSheet(){openSheet(`<div class="sheet-head"><div><div class="eyebrow">${esc(saleNo())}</div><h2>Review sale</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="sellf" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">Items</div><div id="clines"></div></div>
   <div class="fgroup"><div class="ftitle">Client</div><select class="set-sel sell-cli" name="client" aria-label="Client"><option value="">Walk-in client (no profile)</option>${[...CLIENTS].sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
   <div class="fgroup"><div class="ftitle">Payment</div>${chips('payment',['Cash','E-transfer','Card'],'Cash')}
    <div class="two">${fld('discount','Discount $ (optional)','','number','inputmode="decimal" step="any" min="0"')}${fld('sdate','Date',TODAY,'date')}</div>${fld('note','Note (optional)','')}
    <div class="sp-tot"><span>Items</span><b id="csub">$0.00</b></div><div class="sp-tot"><span>Discount</span><b id="cdis">$0.00</b></div><div class="sp-tot grand"><span>Total to pay</span><b id="ctot">$0.00</b></div>
    <p class="muted qt-note">No sales tax added: you’re not registered for GST/QST.</p></div>
   <div class="form-err" id="cerr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Keep shopping</button><button type="submit" class="btn gold press">${IC.check}<span>Save sale</span></button></div></form>`,{label:'Review sale',wide:true});drawCart()}
function drawCart(){const b=$('#clines');if(!b)return;b.innerHTML=CART.map((l,i)=>{const x=l.sid?ST(l.sid):null;return `<div class="blrow"><div class="bl-top">${x?stIcon(x):`<span class="sw ic-sw">${IC.box}</span>`}<b class="bl-n">${esc(l.name)}</b><button type="button" class="rx press" data-cx="${i}" aria-label="Remove">${IC.close}</button></div>
   <div class="bl-nums"><div class="qty"><button type="button" class="qb press" data-cq="${i}|-1" aria-label="One less">${IC.minus}</button><span class="qn">${qfmt(l.qty)}</span><button type="button" class="qb press" data-cq="${i}|1" aria-label="One more">${IC.plus}</button></div><span class="bx">×</span><label class="bnum"><span>Price each $</span><input type="number" inputmode="decimal" step="any" min="0" data-cp="${i}" value="${esc(l.price)}"></label><b class="bl-t">${money2((+l.qty||0)*(+l.price||0))}</b></div></div>`}).join('')||'<p class="muted">The sale is empty.</p>';cartTot()}
function cartTot(){const f=$('#sellf');if(!f)return;const s=cartSub(),d=Math.min(s,Math.max(0,+f.discount.value||0));$('#csub').textContent=money2(s);$('#cdis').textContent=d?'−'+money2(d):money2(0);$('#ctot').textContent=money2(s-d);return {s,d,t:r2(s-d)}}
async function saveSale(f){if(!CART.length)return $('#cerr').textContent='Add at least one item.';
  for(const l of CART){const x=l.sid?ST(l.sid):null;if(x&&(+x.qty||0)<l.qty)return $('#cerr').textContent=`Only ${qfmt(+x.qty||0)} ${x.name} in stock.`}
  const fd=Object.fromEntries(new FormData(f)),tt=cartTot(),c=fd.client?C(fd.client):null,before=stockAlerts().map(y=>y.id),now=new Date();
  const sale={id:uid(),no:saleNo(),date:fd.sdate||TODAY,time:String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),clientId:c?c.id:'',clientName:c?c.name:'',lines:CART.map(l=>({sid:l.sid||null,name:l.name,qty:+l.qty,price:+l.price||0,cost:l.sid&&ST(l.sid)?+ST(l.sid).cost||0:0})),sub:tt.s,discount:tt.d,total:tt.t,payment:fd.payment||'Cash',note:(fd.note||'').trim()};
  for(const l of sale.lines){const x=l.sid?ST(l.sid):null;if(!x)continue;x.qty=Math.max(0,Math.round(((+x.qty||0)-l.qty)*10000)/10000);x.updated=TODAY;await DB.put('stock',{...x});await logStock(x,`−${qfmt(l.qty)} sold in the shop (${sale.no}) · now ${qfmt(x.qty)}`)}
  await DB.put('sales',sale);SALES.push(sale);CART=[];closeSheet();toast(`Sale saved · ${money2(sale.total)}`);
  const n=await checkShop(sale.lines.map(l=>l.sid).filter(Boolean),'sold');if(n)setTimeout(()=>toast(`🛒 ${n} product${n>1?'s':''} added to your shopping list`),2600);else alertToast(before);
  refresh();setTimeout(()=>saleSheet(sale.id),350)}
function saleSheet(id){const s=SALES.find(x=>x.id===id);if(!s)return;
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${esc(s.no)} · ${longD(s.date)}${s.time?' · '+s.time:''}</div><h2>Shop sale</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   <div class="sheet-scroll ad">${s.clientId&&C(s.clientId)?`<button class="ad-client press" data-client="${s.clientId}">${avatar(C(s.clientId))}<span class="cmain"><span class="cname">${esc(s.clientName)}</span><span class="csub">Open her profile</span></span></button>`:`<p class="muted">${esc(s.clientName||'Walk-in client')}</p>`}
   <div class="ad-box">${s.lines.map(l=>`<div class="sp-tot"><span>${esc(l.name)} · ${qfmt(l.qty)} × ${money2(l.price)}</span><b>${money2(l.qty*l.price)}</b></div>`).join('')}${s.discount?`<div class="sp-tot"><span>Discount</span><b>−${money2(s.discount)}</b></div>`:''}<div class="sp-tot grand"><span>Paid · ${esc(s.payment)}</span><b>${money2(s.total)}</b></div>${s.note?`<p class="muted">${esc(s.note)}</p>`:''}</div>
   <button class="btn gold press wide-btn" data-salercpt="${s.id}">${IC.receipt}<span>Receipt · view, print or send</span></button>
   <button class="del press" data-saledel="${s.id}">${IC.trash}<span>Delete sale (puts the products back in stock)</span></button></div>`,{label:'Shop sale',wide:true})}
function printSale(id){const s=SALES.find(x=>x.id===id);if(!s)return;const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.appendChild(f);
  const row=(a,b,bold)=>`<tr${bold?' style="font-weight:700;border-top:1px solid #c9a24b"':''}><td>${a}</td><td style="text-align:right">${b}</td></tr>`;
  f.contentDocument.write(`<html><head><title>${esc(s.no)}</title><style>body{font-family:Georgia,serif;color:#2a2119;padding:30px;max-width:420px;margin:auto}h1{font-weight:400;margin:0}small{color:#8f8475}table{width:100%;border-collapse:collapse;margin-top:18px;font-family:Arial,sans-serif;font-size:13px}td{padding:6px 0}</style></head><body>
   <h1>Miha Hairstyle</h1><small>Laval, Québec</small><p style="font-family:Arial;font-size:13px">Receipt <b>${esc(s.no)}</b><br>${longD(s.date)}${s.time?' · '+s.time:''}<br>${esc(s.clientName||'')}</p>
   <table>${s.lines.map(l=>row(`${esc(l.name)} × ${qfmt(l.qty)}`,money2(l.qty*l.price))).join('')}${s.discount?row('Discount','−'+money2(s.discount)):''}${row('Total paid · '+esc(s.payment),money2(s.total),1)}</table>
   <p style="font-family:Arial;font-size:12px;color:#8f8475;margin-top:24px">Thank you!</p></body></html>`);f.contentDocument.close();setTimeout(()=>{f.contentWindow.print();setTimeout(()=>f.remove(),60000)},250)}
async function delSale(id){const s=SALES.find(x=>x.id===id);if(!s||!await ask('Delete this sale?',`${money2(s.total)} comes out of your money and the products go back in stock. You can’t undo this.`,'Delete sale',true))return;
  for(const l of s.lines){const x=l.sid?ST(l.sid):null;if(!x)continue;x.qty=Math.round(((+x.qty||0)+l.qty)*10000)/10000;await DB.put('stock',{...x});await logStock(x,`+${qfmt(l.qty)} back from deleted sale ${s.no} · now ${qfmt(x.qty)}`)}
  await DB.del('sales',id);SALES=SALES.filter(y=>y!==s);closeSheet();toast('Sale deleted');refresh()}
function sellSetSheet(){const all=[...STOCK].sort((a,b)=>(b.cat==='retail')-(a.cat==='retail')||!!b.forSale-!!a.forSale||a.name.localeCompare(b.name));
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">Shop</div><h2>Products for sale</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="ssf" novalidate autocomplete="off"><p class="muted">Turn on what you sell to clients, set the selling price and the shop shelf. Your cost stays as it is.</p>
   <label class="search glass ss-q">${IC.search}<input id="ssq" type="search" placeholder="Search your stock…" autocomplete="off" aria-label="Search your stock"></label>
   <div id="sslist">${all.map(x=>`<div class="ss-row${x.forSale?' on':''}" data-ssrow="${x.id}" data-name="${esc(fold(x.name+' '+(x.brand||'')))}">
     <label class="ss-tog"><input type="checkbox" data-sson="${x.id}"${x.forSale?' checked':''}><span class="ss-n">${stIcon(x)}<span><b>${esc(x.name)}</b><small>${esc([x.brand,x.size].filter(Boolean).join(' · '))}${+x.cost?' · cost '+money2(+x.cost):''} · ${qfmt(+x.qty||0)} in stock</small></span></span></label>
     <div class="ss-more"><label class="bnum"><span>Selling price $</span><input type="number" inputmode="decimal" step="any" min="0" data-ssp="${x.id}" value="${esc(x.sell||'')}"></label>
     <select class="set-sel" data-ssc="${x.id}" aria-label="Shop shelf">${SHOPCAT.map(([k,n])=>`<option value="${k}"${(x.shopCat||defShopCat(x))===k?' selected':''}>${n}</option>`).join('')}</select>${x.cat==='retail'?'<span class="ss-rt">In Retail</span>':!x.forSale?'':`<button type="button" class="btn glassy press ss-mv" data-ssmv="${x.id}">${IC.cart}<span>Move to Retail</span></button>`}</div></div>`).join('')}</div>
   <div class="form-err" id="sserr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-close>Cancel</button><button type="submit" class="btn gold press">${IC.check}<span>Save</span></button></div></form>`,{label:'Products for sale',wide:true})}
async function saveSellSet(f){const bad=$$('.ss-row.on',f).filter(r=>!(+$('[data-ssp]',r).value>0));if(bad.length){$('#sserr').textContent=`Write a selling price for ${bad.length===1?'the product':'each product'} you turned on.`;bad[0].scrollIntoView({block:'center'});return}
  let n=0;for(const r of $$('.ss-row',f)){const x=ST(r.dataset.ssrow);if(!x)continue;const on=r.classList.contains('on'),sell=+$('[data-ssp]',r).value||'',sc=$('[data-ssc]',r).value;
    if(!!x.forSale!==on||String(x.sell||'')!==String(sell)||(x.shopCat||'')!==sc){x.forSale=on;x.sell=sell;x.shopCat=sc;await DB.put('stock',{...x});n++}}
  closeSheet();toast(n?`Shop updated · ${forSale().length} product${forSale().length===1?'':'s'} for sale`:'No change');refresh()}

/* ================= ONLINE COPY (Supabase, plain fetch; this device stays the main copy) ================= */
const SB_URL='https://qqemscwkmwsejwdkikwp.supabase.co',SB_KEY='sb_publishable_cWxsSzGaybvo3BI-bQhpKA_IcKDeGkM';
const IS_LOCAL=/^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$/.test(location.hostname);
const OC_SKIP=new Set(['ocDirty','ocCursor','seeded','seededAppts','seededLeads','seededStock']);
const OC={sess:null,dirty:new Map(),n:0,run:null,again:false,timer:0,last:+localStorage.getItem('miha-oc-last')||0,err:'',busy:false,expired:false,raw:false,up:new Set()};
try{OC.sess=JSON.parse(localStorage.getItem('miha-oc')||'null')}catch(e){}
try{OC.up=new Set(JSON.parse(localStorage.getItem('miha-oc-photos')||'[]'))}catch(e){}
const ocOn=()=>!!OC.sess;
function ocSave(s){OC.sess=s;if(s)localStorage.setItem('miha-oc',JSON.stringify(s));else localStorage.removeItem('miha-oc')}
const ocSessOf=(j,user)=>({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Number(j.expires_at)||Math.floor(Date.now()/1000)+(Number(j.expires_in)||3600),user:{id:(user||j.user).id,email:(user||j.user).email}});
async function sbAuth(method,path,body,tok){const r=await fetch(SB_URL+'/auth/v1/'+path,{method,headers:{apikey:SB_KEY,'Content-Type':'application/json',...(tok?{Authorization:'Bearer '+tok}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.msg||j.error_description||j.message||('error '+r.status));e.status=r.status;e.code=j.error_code||j.error||'';throw e}return j}
async function ocToken(){const s=OC.sess;if(!s)throw Object.assign(new Error('not signed in'),{auth:true});if(s.expires_at*1000>Date.now()+90000)return s.access_token;
  try{const j=await sbAuth('POST','token?grant_type=refresh_token',{refresh_token:s.refresh_token});ocSave(ocSessOf(j,j.user||s.user));OC.expired=false;return OC.sess.access_token}
  catch(e){if(e.status===400||e.status===401){OC.expired=true;e.auth=true}throw e}}
async function sb(path,o={}){const tok=await ocToken();return fetch(SB_URL+path,{...o,headers:{apikey:SB_KEY,Authorization:'Bearer '+tok,...(o.headers||{})}})}
async function sbj(path,o){const r=await sb(path,o);if(!r.ok){const t=await r.text().catch(()=>'');if(r.status===401){OC.expired=true;throw Object.assign(new Error('signed out'),{auth:true})}let m=t;try{m=JSON.parse(t).message||t}catch(e){}throw new Error(String(m).slice(0,160)||('error '+r.status))}return r}
/* raw writes that are NOT copied online (used when applying what came from online) */
const rawPut=(st,v)=>DB.tx(st,'readwrite',s=>s.put(v)),rawDel=(st,k)=>DB.tx(st,'readwrite',s=>s.delete(k));
let OCP=0;
function ocMark(st,k){if(!OC.sess||(st==='meta'&&OC_SKIP.has(k))||k==null)return;OC.dirty.set(st+'|'+k,++OC.n);clearTimeout(OCP);OCP=setTimeout(ocPersist,300);ocSoon(2500)}
function ocPersist(){clearTimeout(OCP);return rawPut('meta',{k:'ocDirty',v:[...OC.dirty.keys()]}).catch(()=>{})}
function ocSoon(ms){clearTimeout(OC.timer);if(OC.sess&&!OC.expired)OC.timer=setTimeout(()=>ocSync(),ms)}
{const p=DB.put.bind(DB),d=DB.del.bind(DB);DB.put=async(st,v)=>{const r=await p(st,v);ocMark(st,st==='meta'?v.k:v.id);return r};DB.del=async(st,k)=>{const r=await d(st,k);ocMark(st,k);return r}}
/* photos: kept in the private 'photos' bucket at <user>/studio/<key>.jpg; the record online only keeps "oc:<key>" */
const hashStr=s=>{let h=2166136261;for(let i=0;i<s.length;i+=7){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+s.length.toString(36)};
const dataBlob=async d=>(await fetch(d)).blob();
const blobData=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
async function ocUpPhoto(key,data){if(OC.up.has(key))return;const me=OC.sess.user.id,b=await dataBlob(data);
  const r=await sb(`/storage/v1/object/photos/${me}/studio/${encodeURIComponent(key)}.jpg`,{method:'POST',headers:{'Content-Type':b.type||'image/jpeg','x-upsert':'true'},body:b});
  if(r.status===401)throw Object.assign(new Error('signed out'),{auth:true});if(!r.ok)throw new Error('photo upload '+r.status);OC.up.add(key);localStorage.setItem('miha-oc-photos',JSON.stringify([...OC.up].slice(-5000)))}
async function ocGetPhoto(key){const me=OC.sess.user.id,r=await sb(`/storage/v1/object/photos/${me}/studio/${encodeURIComponent(key)}.jpg`);if(r.status===401)throw Object.assign(new Error('signed out'),{auth:true});if(!r.ok)return null;OC.up.add(key);return blobData(await r.blob())}
async function ocOut(st,v){if(!v)return v;const o=JSON.parse(JSON.stringify(v));
  if(st==='clients'&&typeof o.photo==='string'&&o.photo.startsWith('data:')){const k='c-'+o.id+'-'+hashStr(o.photo);await ocUpPhoto(k,o.photo);o.photo='oc:'+k}
  if(st==='appts'&&Array.isArray(o.photos))for(const p of o.photos)if(typeof p.data==='string'&&p.data.startsWith('data:')){const k='a-'+(p.id||hashStr(p.data))+'-'+hashStr(p.data);await ocUpPhoto(k,p.data);p.data='oc:'+k}
  return o}
async function ocIn(st,v,loc){if(!v)return v;
  if(st==='clients'&&typeof v.photo==='string'&&v.photo.startsWith('oc:')){const k=v.photo.slice(3);if(loc&&typeof loc.photo==='string'&&loc.photo.startsWith('data:')&&('c-'+v.id+'-'+hashStr(loc.photo))===k)v.photo=loc.photo;else v.photo=(await ocGetPhoto(k))||''}
  if(st==='appts'&&Array.isArray(v.photos)){const lp=new Map(((loc&&loc.photos)||[]).map(p=>[p.id,p]));
    for(const p of v.photos)if(typeof p.data==='string'&&p.data.startsWith('oc:')){const k=p.data.slice(3),l=lp.get(p.id);if(l&&typeof l.data==='string'&&l.data.startsWith('data:')&&k.endsWith('-'+hashStr(l.data)))p.data=l.data;else p.data=(await ocGetPhoto(k))||''}
    v.photos=v.photos.filter(p=>p.data)}
  return v}
async function ocPush(){const snap=[...OC.dirty];if(!snap.length)return;const me=OC.sess.user.id,rows=[];
  for(const [key,n] of snap){const i=key.indexOf('|'),st=key.slice(0,i),id=key.slice(i+1);const v=await DB.get(st,id);
    rows.push([[key,n],v?{user_id:me,store:st,id,value:await ocOut(st,v),deleted:false}:{user_id:me,store:st,id,value:null,deleted:true}])}
  const up={method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}};
  for(let i=0;i<rows.length;i+=150){const part=rows.slice(i,i+150);await sbj('/rest/v1/studio?on_conflict=user_id,store,id',{...up,body:JSON.stringify(part.map(x=>x[1]))});
    part.forEach(([[k,n]])=>{if(OC.dirty.get(k)===n)OC.dirty.delete(k)});await ocPersist()}}
async function ocPull(){let cur=((await DB.get('meta','ocCursor'))||{}).v||'1970-01-01T00:00:00Z',changed=false;
  for(let g=0;g<400;g++){const rows=await (await sbj(`/rest/v1/studio?select=store,id,value,deleted,updated_at&updated_at=gte.${encodeURIComponent(cur)}&order=updated_at.asc,store.asc,id.asc&limit=500`)).json();
    for(const x of rows){if(OC.dirty.has(x.store+'|'+x.id)||(x.store==='meta'&&OC_SKIP.has(x.id)))continue;const loc=await DB.get(x.store,x.id);
      if(x.deleted){if(loc){await rawDel(x.store,x.id);changed=true}}
      else{const nv=await ocIn(x.store,x.value,loc);if(JSON.stringify(loc)!==JSON.stringify(nv)){await rawPut(x.store,nv);changed=true}}}
    const last=rows.length?rows[rows.length-1].updated_at:cur,end=rows.length<500||last===cur;cur=last;if(end)break}
  await rawPut('meta',{k:'ocCursor',v:cur});return changed}
async function ocReload(){await loadClients();await loadAppts();await loadLeads();await loadServices();await loadStock();await loadCatFav();await loadKits()}
async function ocApplied(){await ocReload();const a=document.activeElement,typing=a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);if(!SH&&!typing&&!LOCKED&&!document.querySelector('.ask-wrap'))refresh()}
function ocSync(){if(!OC.sess||OC.expired||!DB.db)return Promise.resolve();if(OC.run){OC.again=true;return OC.run}
  if(!navigator.onLine){OC.err='offline';ocUI();return Promise.resolve()}clearTimeout(OC.timer);
  OC.run=(async()=>{OC.busy=true;ocUI();
    try{await ocPush();const ch=await ocPull();OC.last=Date.now();localStorage.setItem('miha-oc-last',OC.last);OC.err='';if(ch)await ocApplied()}
    catch(e){OC.err=(e&&e.auth)||OC.expired?'auth':(navigator.onLine?(e&&e.message||String(e)):'offline')}
    OC.busy=false;OC.run=null;ocUI();if(OC.again){OC.again=false;ocSoon(800)}else if(OC.err&&OC.err!=='auth')ocSoon(30000)})();return OC.run}
function ocStatus(){const w=OC.dirty.size,t=OC.last?new Date(OC.last).toLocaleString('en-CA',{dateStyle:'medium',timeStyle:'short'}):'';
  if(!OC.sess)return ['bad','Not connected. Your data is only on this device.'];
  if(OC.expired||OC.err==='auth')return ['bad','Signed out of the online copy. Sign in again so your changes are copied.'];
  if(OC.busy)return ['','Copying…'];
  if(OC.err==='offline'||!navigator.onLine)return ['warn',`No internet. ${w?w+' change'+(w>1?'s':'')+' will be copied when you’re back online.':'Nothing waiting.'}`];
  if(OC.err)return ['warn','Could not copy: '+OC.err+'. Trying again soon.'];
  return ['ok',w?`${w} change${w>1?'s':''} waiting…`:`Everything is copied${t?' · last '+t:''}`]}
function ocUI(){const el=$('#oc-st');if(el){const [k,m]=ocStatus();el.className='oc-st '+k;el.textContent=m}const d=$('.oc-dot');if(d){const [k]=ocStatus();d.className='oc-dot '+k}}
addEventListener('online',()=>ocSoon(500));if(!IS_LOCAL&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});setInterval(()=>{if(OC.sess&&!OC.busy&&document.visibilityState==='visible')ocSync()},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ocSoon(400)});
async function ocMarkAll(){for(const st of STORES)for(const r of await DB.tx(st,'readonly',s=>s.getAll())){const k=st==='meta'?r.k:r.id;if(st==='meta'&&OC_SKIP.has(k))continue;OC.dirty.set(st+'|'+k,++OC.n)}await ocPersist()}
async function ocSignIn(email,pw){const j=await sbAuth('POST','token?grant_type=password',{email,password:pw});ocSave(ocSessOf(j));OC.expired=false;OC.err='';localStorage.setItem('miha-oc-email',email);return j}
function demoLeft(){return CLIENTS.some(c=>c.demo)||APPTS.some(a=>a.demo)||LEADS.some(l=>l.demo)}
/* first open on the website: sign in, then the same password locks the app on this device */
function ocGate(msg){return new Promise(res=>{const em=localStorage.getItem('miha-oc-email')||'';
  const w=lockShell(`<img class="lock-logo" src="miha-mark.png" alt=""><div class="eyebrow">Miha Studio</div><h1>Sign <em>in</em></h1>
   <p class="muted">${msg||'Sign in with your Miha Studio account. Your clients, appointments, stock and money come down from your online copy.'}</p>
   <form id="ocgf" autocomplete="on"><label class="fld"><input name="email" type="email" placeholder=" " autocomplete="username" value="${esc(em)}" required><span>Email</span></label>
   <label class="fld"><input name="pw" type="password" placeholder=" " autocomplete="current-password" required><span>Password</span></label>
   <p class="lock-err" id="ocgerr"></p><button class="btn gold press" type="submit">${IC.check}<span>Sign in</span></button></form>`);
  $('#ocgf',w).onsubmit=async e=>{e.preventDefault();const f=e.target,b=$('button[type=submit]',f);if(Date.now()<PWWAIT){$('#ocgerr').textContent=`Too many tries. Wait ${Math.ceil((PWWAIT-Date.now())/1000)} seconds.`;return}
    b.disabled=true;$('#ocgerr').textContent='Signing in…';
    try{await ocSignIn(f.email.value.trim(),f.pw.value)}catch(err){b.disabled=false;PWFAIL++;if(PWFAIL>=3)PWWAIT=Date.now()+Math.min(300,5*2**(PWFAIL-3))*1000;$('#ocgerr').textContent=!navigator.onLine?'No internet. Connect to sign in the first time.':/invalid/i.test(err.message)?'Email or password is not right.':err.message;return}
    PWFAIL=0;await setPw(f.pw.value,'');$('#ocgerr').textContent='Bringing your data down…';
    try{await ocSync()}catch(e){}
    await ocReload();const l=getLock();const code=l&&l.rhash?null:await setCode();
    if(code)showCode(code,res,true);else{closeLock();res()}}})}
/* Settings → Online copy page */
function onlinePage(){const s=OC.sess,[k,m]=ocStatus();
  $('#app').innerHTML=`<main class="page sub-page set-page">
   <header class="bar rise">${navBtns('settings')}<div class="bar-title"><div class="eyebrow">Settings</div><h1>Online copy</h1></div></header>
   <section class="glass list-card set-sec rise" style="animation-delay:.05s">
    <div class="bk-state ${k==='ok'?'ok':'warn'}"><span class="bk-ic">${k==='ok'?IC.check:'!'}</span><div><b>${s?esc(s.user.email):'Not connected'}</b><small id="oc-st" class="oc-st ${k}">${esc(m)}</small></div></div>
    ${s?`<button class="btn gold press bk-b" data-ocnow>${IC.hist}<span>Copy now</span></button>
     ${OC.expired||OC.err==='auth'?`<button class="btn glassy press bk-b" data-ocre>${IC.lock}<span>Sign in again</span></button>`:''}
     <p class="muted set-note">Every change is saved on this device first, then copied to your private online space a few seconds later. Open the app on another phone or computer, sign in, and everything comes down. Only you can see it: the online space only answers to your account.</p>`:
     `<form id="ocf" class="form" autocomplete="on"><p class="muted set-note">Sign in with your Miha Studio account to copy everything online and keep your phone and computer the same.</p>
      <label class="fld"><input name="email" type="email" placeholder=" " autocomplete="username" value="${esc(localStorage.getItem('miha-oc-email')||'')}" required><span>Email</span></label>
      <label class="fld"><input name="pw" type="password" placeholder=" " autocomplete="current-password" required><span>Password</span></label>
      <div class="form-err" id="ocerr"></div><button class="btn gold press bk-b" type="submit">${IC.check}<span>Sign in and copy everything</span></button></form>`}
   </section>
   ${s?`<section class="glass list-card set-sec rise" style="animation-delay:.09s"><div class="st-gh"><h3>This device</h3></div>
    <p class="muted set-note">Signing out erases the app’s data from this device only. Your online copy stays safe, and comes back when you sign in again.</p>
    <button class="btn glassy press bk-b" data-ocout>${IC.close}<span>Sign out of this device</span></button></section>`:''}
  </main>`}
async function ocConnect(f){const err=m=>{$('#ocerr').textContent=m};
  if(demoLeft()){err('');if(await ask('Remove the demo data first?','The made-up examples should not go to your online copy. Remove them now? Everything you entered yourself stays.','Remove demo data',true))await removeDemo();if(demoLeft())return;return go('online')}
  const b=$('button[type=submit]',f);b.disabled=true;err('Signing in…');
  try{await ocSignIn(f.email.value.trim(),f.pw.value)}catch(e){b.disabled=false;return err(!navigator.onLine?'No internet.':/invalid/i.test(e.message)?'Email or password is not right.':e.message)}
  await ocMarkAll();onlinePage();toast('Signed in · copying everything…');await ocSync();ocUI();toast(OC.err?'Copy not finished, it will try again':'Everything is copied online')}
async function ocSignOut(){if(OC.dirty.size&&!await ask('Changes are not copied yet',`${OC.dirty.size} change${OC.dirty.size>1?'s are':' is'} only on this device. Copy them first?`,'Copy now',false,'Sign out anyway')){}
  else if(OC.dirty.size){await ocSync();if(OC.dirty.size)return toast('Could not copy. Check the internet and try again.')}
  if(!await ask('Sign out of this device?','The app’s data is erased from this device. Your online copy stays and comes back when you sign in again.','Sign out',true))return;
  try{await sbAuth('POST','logout',{},OC.sess.access_token)}catch(e){}
  for(const st of STORES)await new Promise(ok=>{const t=DB.db.transaction(st,'readwrite');t.objectStore(st).clear();t.oncomplete=ok;t.onerror=ok});
  ocSave(null);OC.dirty.clear();localStorage.removeItem('miha-oc-last');localStorage.removeItem('miha-oc-photos');localStorage.removeItem('miha-lock');sessionStorage.clear();location.hash='';location.reload()}

async function ocAfterRestore(){if(!OC.sess)return;try{let from=0;for(;;){const rows=await (await sbj(`/rest/v1/studio?select=store,id&deleted=is.false&order=store.asc,id.asc&limit=1000&offset=${from}`)).json();
  for(const x of rows)if(!(await DB.get(x.store,x.id)))OC.dirty.set(x.store+'|'+x.id,++OC.n);if(rows.length<1000)break;from+=1000}}catch(e){}await ocMarkAll();ocSync()}
async function ocSetRemotePw(pw){if(!OC.sess)return;try{await sbAuth('PUT','user',{password:pw},await ocToken())}catch(e){setTimeout(()=>ask('Online password not changed',`The app on this device has the new password, but your online account still has the old one (${esc(e.message)}). Try again when you’re online, from Settings → Password.`,'OK'),400)}}
/* ================= CATALOG (Schwarzkopf shade charts, drawn hair locks) ================= */
let CATF={t:'r',q:'',fav:false,have:false},CATFAV=[];
async function loadCatFav(){const r=await DB.get('meta','catFav');CATFAV=r&&Array.isArray(r.v)?r.v:[]}
const catKey=(p,c)=>p+'|'+c;
const isFav=(p,c)=>CATFAV.includes(catKey(p,c));
const lineOf=p=>p==='r'?'Igora Royal':'Igora Vibrance';
function catStock(p,code){const sh=SHADES.shade(code);return STOCK.find(x=>x.line===lineOf(p)&&(x.shade===sh.code||x.shade===code.replace('*','')))}
const hx2=h=>{if(!h)return [233,228,220];if(h.length===4)h='#'+[...h.slice(1)].map(x=>x+x).join('');return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const mixc=(a,b,w)=>{const A=hx2(a),B=hx2(b);return '#'+A.map((v,i)=>Math.round(v*(1-w)+B[i]*w).toString(16).padStart(2,'0')).join('')};
let LKSEQ=0;
function hairLock(col,seed,big){const id='lk'+(LKSEQ++);let h=2166136261;for(const ch of seed)h=Math.imul(h^ch.charCodeAt(0),16777619);
  const R=()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296};
  const clear=!col,c=col||'#e9e4dc',dk=mixc(c,'#000000',.28),dk2=mixc(c,'#000000',.12),lt=mixc(c,'#ffffff',.22),lt2=mixc(c,'#ffffff',.4);
  const shape='M8 18 L52 18 C53.5 70 53 118 48 150 Q41 163 30 158 Q19 163 12 150 C7 118 6.5 70 8 18 Z';let st='';const N=big?40:22;
  if(!clear)for(let i=0;i<N;i++){const x0=8+i*44/(N-1)+(R()-.5)*1.2,xe=30+(x0-30)*.72,w=(R()-.5)*5,sc=[dk,dk2,lt,lt2,c,c,lt][Math.floor(R()*7)];
    st+=`<path d="M${x0.toFixed(1)} 18 C${(x0+w).toFixed(1)} 62 ${(x0*.86+4.2-w*.6).toFixed(1)} 112 ${xe.toFixed(1)} 160" stroke="${sc}" stroke-width="${(.5+R()*1.1).toFixed(2)}" fill="none" opacity="${(.25+R()*.4).toFixed(2)}"/>`}
  return `<svg viewBox="0 0 60 166" aria-hidden="true"><defs><clipPath id="${id}c"><path d="${shape}"/></clipPath>
<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dk}"/><stop offset=".18" stop-color="${c}"/><stop offset=".55" stop-color="${mixc(c,'#ffffff',.08)}"/><stop offset="1" stop-color="${dk2}"/></linearGradient>
<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${clear?'.5':'.32'}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
${clear?`<pattern id="${id}p" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4" height="4" fill="#ddd"/><rect x="4" y="4" width="4" height="4" fill="#ddd"/></pattern>`:''}</defs>
<g clip-path="url(#${id}c)">${clear?`<rect width="60" height="166" fill="url(#${id}p)"/><rect width="60" height="166" fill="#fff" opacity=".45"/>`:`<rect width="60" height="166" fill="url(#${id}g)"/>${st}`}
<rect y="44" width="60" height="38" fill="url(#${id}h)"/><rect width="60" height="166" fill="url(#${id}s)"/></g>
${clear?`<path d="${shape}" fill="none" stroke="#bbb" stroke-width=".8"/>`:''}
<rect x="6" y="3" width="48" height="17" rx="2.5" fill="#1d1d1f"/><rect x="6" y="3" width="48" height="5" rx="2.5" fill="#fff" opacity=".12"/><circle cx="30" cy="11.5" r="2.2" fill="#555"/></svg>`}
function catItems(p){const d=SHADES.DATA.find(x=>x.p===p);return d.groups.map(([g,codes])=>[g,codes.map(raw=>({raw,chk:raw.endsWith('*'),sh:SHADES.shade(raw)}))])}
function catalogPage(){
  $('#app').innerHTML=`<main class="page sub-page cat-page">
   <header class="bar rise">${navBtns('')}<div class="bar-title"><div class="eyebrow">Schwarzkopf</div><h1>Colour <em>catalog</em></h1></div></header>
   <div class="seg cat-seg rise" id="cat-t" style="animation-delay:.03s"><button class="seg-b${CATF.t==='r'?' on':''}" data-catt="r">Igora Royal</button><button class="seg-b${CATF.t==='v'?' on':''}" data-catt="v">Igora Vibrance</button><i class="seg-ink"></i></div>
   <label class="search glass rise" style="animation-delay:.05s">${IC.search}<input id="catq" type="search" placeholder="Search: 7-1, ash, chocolate…" value="${esc(CATF.q)}" autocomplete="off" aria-label="Search shades"></label>
   <div class="cat-chips rise" style="animation-delay:.07s"><button class="chip${CATF.fav?' on':''}" data-catf="fav">★ My favourites</button><button class="chip${CATF.have?' on':''}" data-catf="have">In my stock</button></div>
   <div id="cat-list"></div>
   <p class="muted cat-foot">Colours are drawn by the app from the shade number: close, not exact. Check the real swatch book before a client’s colour.</p>
  </main>`;requestAnimationFrame(()=>inkSeg('#cat-t'));drawCat()}
function drawCat(){const box=$('#cat-list');if(!box)return;const p=CATF.t,q=fold(CATF.q.trim()),d=SHADES.DATA.find(x=>x.p===p);let h=`<p class="muted cat-note">${esc(d.note)}</p>`,n=0;
  for(const [g,items] of catItems(p)){const l=items.filter(({raw,sh})=>(!q||fold(sh.code+' '+sh.name+' '+g).includes(q))&&(!CATF.fav||isFav(p,sh.code))&&(!CATF.have||catStock(p,raw)));if(!l.length)continue;n+=l.length;
    h+=`<section class="cat-g"><h3>${esc(g)}</h3><div class="cat-grid">${l.map(({raw,chk,sh})=>{const s=catStock(p,raw),f=isFav(p,sh.code);
      return `<button class="cat-c press" data-cats="${esc(raw)}"><span class="cat-lk">${hairLock(sh.col,sh.code+sh.name)}</span>${f?'<i class="cat-star">★</i>':''}<b>${esc(sh.code)}</b><small>${esc(sh.name)}</small>${s?(+s.qty>0?`<em class="cat-have">${esc(fmtQty(s))} in stock</em>`:`<em class="cat-out">${SHOP.some(i=>i.sid===s.id&&!i.done)?'on shopping list':'out of stock'}</em>`):chk?'<em class="cat-chk">check if sold in Canada</em>':''}</button>`}).join('')}</div></section>`}
  box.innerHTML=n?h:`<div class="empty glass"><p>${CATF.fav?'No favourites yet. Open a shade and tap the star.':CATF.have?'None of these shades are in your stock.':'No shade matches.'}</p></div>`}
function fmtQty(x){const q=Math.round((+x.qty||0)*100)/100;return q+(x.size==='60 ml'?(q===1?' tube':' tubes'):'')}
function catShade(raw){const p=CATF.t,sh=SHADES.shade(raw),chk=raw.endsWith('*'),s=catStock(p,raw),f=isFav(p,sh.code),d=SHADES.DATA.find(x=>x.p===p);
  const grp=(d.groups.find(([,c])=>c.includes(raw))||[''])[0],ratio=/12-/.test(grp)?'1:2 · Oil Developer 9 or 12 %':p==='r'?'1:1 · Oil Developer 3, 6, 9 or 12 %':'1:1 · Activator 1.9 % or 4 %';
  const onList=s&&SHOP.some(i=>i.sid===s.id&&!i.done);
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${esc(lineOf(p))}</div><h2>${esc(sh.code)}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
   <div class="sheet-scroll cat-sh"><div class="cat-big">${hairLock(sh.col,sh.code+sh.name,true)}</div>
    <div class="cat-info"><h3>${esc(sh.name)}</h3><p class="muted">${esc(grp)}</p>
     <div class="cat-row"><span>Tube</span><b>60 ml</b></div><div class="cat-row"><span>Mix</span><b>${esc(ratio)}</b></div>
     <div class="cat-row"><span>In my stock</span><b>${s?esc(fmtQty(s))+(onList?' · on shopping list':''):'No'}</b></div>
     ${chk?'<p class="cat-warn">Not in every official chart: check it is sold in Canada before you order.</p>':''}
     <div class="cat-acts">
      <button class="btn glassy press" data-catfav="${esc(raw)}">${f?'★ Remove favourite':'☆ Add to favourites'}</button>
      ${s?`<button class="btn glassy press" data-catopen="${esc(s.id)}">${IC.stock}<span>Open in stock</span></button>`:`<button class="btn glassy press" data-catadd="${esc(raw)}">${IC.plus}<span>Add to stock</span></button>`}
      ${onList?'':`<button class="btn gold press" data-catbuy="${esc(raw)}">${IC.cart}<span>Add to shopping list</span></button>`}
     </div></div></div>`,{label:'Shade'})}
async function catNewStock(raw,qty){const p=CATF.t,sh=SHADES.shade(raw),line=lineOf(p);
  const x={id:uid(),cat:p==='r'?'colors':'toner',brand:'Schwarzkopf',name:`${line} ${sh.code}`,line,shade:sh.code,size:'60 ml',qty,min:0,cost:'',supplier:'',notes:'',updated:TODAY};
  await DB.put('stock',x);STOCK.push(x);await logStock(x,`New product added from the catalog · ${qty} in stock`);return x}
async function catAdd(raw){if(catStock(CATF.t,raw))return;await catNewStock(raw,1);closeSheet();toast('Added to stock · 1 tube · tap it in Stock to change');drawCat()}
async function catBuy(raw){let s=catStock(CATF.t,raw);if(!s)s=await catNewStock(raw,0);await addShop(s,'Picked from the catalog');closeSheet();toast('Added to your shopping list');drawCat()}
async function catFav(raw){const k=catKey(CATF.t,SHADES.shade(raw).code);CATFAV=CATFAV.includes(k)?CATFAV.filter(x=>x!==k):[...CATFAV,k];await DB.put('meta',{k:'catFav',v:CATFAV});closeSheet();toast(CATFAV.includes(k)?'Added to favourites ★':'Removed from favourites');drawCat()}
/* ================= KITS (products used together, e.g. a blow dry) ================= */
let KITS=[],KF=null;
async function loadKits(){const r=await DB.get('meta','kits');KITS=r&&Array.isArray(r.v)?r.v:[]}
const saveKits=()=>DB.put('meta',{k:'kits',v:KITS});
const unitCost=x=>{const {per}=unitOf(x);return (+x.cost||0)/per};
const kitCost=k=>(k.items||[]).reduce((t,r)=>{const x=ST(r.sid);return t+(x?(+r.amt||0)*unitCost(x):0)},0);
const kitsFor=names=>KITS.filter(k=>(k.svc||[]).some(s=>(names||[]).includes(s)));
function kitLine(k){return (k.items||[]).map(r=>{const x=ST(r.sid);if(!x)return null;return `${x.name} ${amtFmt(+r.amt||0,unitOf(x).u)}`}).filter(Boolean).join(' · ')}
function kitsSheet(){openSheet(`<div class="sheet-head"><div><div class="eyebrow">Stock</div><h2>Kits</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <div class="sheet-scroll"><p class="muted">A kit is the products you use together, with the usual amount of each. Link it to a service and it fills in by itself at check-out. You can still change the amounts for one client.</p>
   <div class="kit-list">${KITS.length?KITS.map(k=>`<button class="crow press kit-row" data-kitedit="${k.id}"><span class="set-ic">${IC.jar}</span><span class="cmain"><span class="cname">${esc(k.name)}</span><span class="csub">${esc(kitLine(k))||'No products yet'}</span><span class="csub kit-meta">${(k.svc||[]).length?'For '+esc(k.svc.join(', ')):'Not linked to a service'} · costs you ${money2(kitCost(k))}</span></span><span class="cchev">${IC.next}</span></button>`).join(''):'<div class="empty glass"><p>No kits yet.</p></div>'}</div>
   <button class="btn gold press bk-b" data-kitnew>${IC.plus}<span>New kit</span></button></div>`,{label:'Kits',wide:true})}
function kitForm(id){const k=id?KITS.find(x=>x.id===id):null;KF={id:id||'',name:k?k.name:'',svc:k?[...(k.svc||[])]:[]};
  RS={list:(k?k.items:[]).map(r=>({...r})),except:'',mode:'kit'};const svs=SVCS.map(s=>(s.name||'').trim()).filter(Boolean);
  openSheet(`<div class="sheet-head"><div><div class="eyebrow">${id?'Edit kit':'New kit'}</div><h2>${id?esc(k.name):'Make a kit'}</h2></div><button class="close" data-close aria-label="Close">${IC.close}</button></div>
  <form class="sheet-scroll form" id="kitf" novalidate autocomplete="off">
   <div class="fgroup"><div class="ftitle">Name</div>${fld('name','Kit name *, e.g. Blow dry kit',KF.name)}</div>
   <div class="fgroup"><div class="ftitle">Products and amounts</div><p class="fhint">The usual amount for one client. It comes out of the bottle or jar: 10 ml from a 1000 ml bottle leaves 0.99 bottle.</p><div class="rsv-box"><div id="rsv"></div></div><div class="kit-cost" id="kitc"></div></div>
   <div class="fgroup"><div class="ftitle">Use it for these services</div><p class="fhint">At check-out of these services, the kit is already filled in.</p>
    <div class="chips kit-svc">${svs.length?svs.map(n=>`<button type="button" class="chip${KF.svc.includes(n)?' on':''}" data-kitsvc="${esc(n)}">${esc(n)}</button>`).join(''):'<span class="muted">Add your services first in Settings → Services & prices.</span>'}</div></div>
   <div class="form-err" id="kiterr"></div>
   <div class="form-btns"><button type="button" class="btn ghost press" data-kitback>Cancel</button><button type="submit" class="btn gold press">${IC.check}<span>${id?'Save kit':'Make kit'}</span></button></div>
   ${id?`<button type="button" class="del press" data-kitdel="${id}">${IC.trash}<span>Delete kit</span></button>`:''}
  </form>`,{label:'Kit',wide:true});drawRsv();drawKitCost()}
function drawKitCost(){const b=$('#kitc');if(!b)return;const c=kitCost({items:RS.list});b.innerHTML=RS.list.length?`Costs you about <b>${money2(c)}</b> each time${RS.list.some(r=>{const x=ST(r.sid);return x&&!(+x.cost>0)})?' · some products have no cost yet in Stock':''}`:''}
async function saveKit(f){const name=f.name.value.trim(),items=RS.list.filter(r=>ST(r.sid)&&+r.amt>0).map(r=>({sid:r.sid,amt:+r.amt}));
  if(!name){$('#kiterr').textContent='Give the kit a name.';f.name.focus();return}
  if(!items.length){$('#kiterr').textContent='Add at least one product with its amount.';return}
  if(KITS.some(k=>k.id!==KF.id&&fold(k.name)===fold(name))){$('#kiterr').textContent='You already have a kit with this name.';return}
  const k={id:KF.id||uid(),name,items,svc:[...KF.svc],updated:TODAY};const i=KITS.findIndex(x=>x.id===k.id);if(i>=0)KITS[i]=k;else KITS.push(k);await saveKits();
  toast(i>=0?'Kit saved':`${name} made`);RS={list:[],except:'',mode:'book'};kitsSheet()}
async function delKit(id){const k=KITS.find(x=>x.id===id);if(!k||!await ask(`Delete ${k.name}?`,'Your products and past check-outs stay as they are. Only the kit goes.','Delete',true))return;KITS=KITS.filter(x=>x.id!==id);await saveKits();toast('Kit deleted');RS={list:[],except:'',mode:'book'};kitsSheet()}
function addKitTo(id){const k=KITS.find(x=>x.id===id);if(!k)return;let n=0;for(const r of k.items){if(!ST(r.sid))continue;const e=RS.list.find(x=>x.sid===r.sid);if(e)e.amt=String(Math.round(((+e.amt||0)+(+r.amt||0))*100)/100);else RS.list.push({sid:r.sid,amt:String(r.amt)});n++}drawRsv();toast(`${k.name} added · ${n} product${n===1?'':'s'}`)}
function withKits(base,a){const l=base.map(r=>({...r}));for(const k of kitsFor(a.services||[]))for(const r of k.items)if(ST(r.sid)&&!l.some(x=>x.sid===r.sid))l.push({sid:r.sid,amt:String(r.amt)});return l}
const useCost=a=>(a.used||[]).reduce((t,r)=>{const x=ST(r.sid);return t+(x?(+r.amt||0)*unitCost(x):0)},0);
/* ================= search everything ================= */
const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function hit(text,q){const f=fold(text),i=f.indexOf(q);if(i<0)return null;const t=String(text),a=Math.max(0,i-28),b=Math.min(t.length,i+q.length+40);
  return (a?'…':'')+esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length,b))+(b<t.length?'…':'')}
const PAGES=[['Clients','clients','go'],['Appointments','appts','go'],['Leads','leads','go'],['Settings','settings','go'],['History','history','go'],['Reports','reports','go'],['Display','display','go'],['Backup & restore','backup','go'],['Password','security','go'],['Online copy','online','go'],['Services & prices','services','go'],['Stock','stock','go'],['Shopping list','shop','go'],['Shop · sell a product','sell','go'],['Money','money','go'],['Colour catalog','catalog','go']];
const INC=Symbol('inc');String.prototype[INC]=function(q){return q.split(/\s+/).filter(Boolean).every(w=>this.includes(w))};
function gsearch(raw){const q=fold(raw.trim()),qd=digits(raw);if(!q)return '';const out=[];
  const pg=PAGES.filter(([n])=>fold(n).startsWith(q));
  if(pg.length)out.push(`<div class="gs-g">Go to</div>`+pg.map(([n,k,how])=>`<button class="gs-item" ${how==='go'?`data-go="${k}"`:`data-tile="${k}"`}><span class="gs-ic">${IC[k]||IC[{shop:'cart'}[k]]||IC.gear}</span><span class="cmain"><span class="cname">${n}</span><span class="csub">Open the ${n.toLowerCase()} page</span></span></button>`).join(''));
  const sh=SVCS.filter(x=>(x.name||'').trim()&&fold(x.name)[INC](q));
  if(sh.length)out.push(`<div class="gs-g">Services <span>${sh.length}</span></div>`+sh.slice(0,6).map(x=>`<button class="gs-item" data-svc-go="${x.id}"><span class="gs-ic">${IC.gear}</span><span class="cmain"><span class="cname">${hit(x.name,q)||esc(x.name)}</span><span class="csub">${dfmt(+x.duration||60)} · from ${money(+x.price||0)}</span></span></button>`).join(''));
  const sk=STOCK.filter(x=>fold([x.name,x.brand,x.shade,(shadeInfo(x)||{}).name,x.supplier,SCN[x.cat]].join(' '))[INC](q));
  if(sk.length)out.push(`<div class="gs-g">Stock <span>${sk.length}</span></div>`+sk.slice(0,6).map(x=>`<button class="gs-item" data-stitem="${x.id}">${stIcon(x)}<span class="cmain"><span class="cname">${hit(x.name,q)||esc(x.name)} ${stBadge(x)}</span><span class="csub">${qfmt(x.qty)} left · ${esc(SCN[x.cat])}</span></span></button>`).join(''));
  const cl=[];for(const c of CLIENTS){let why='';
    const nm=hit(c.name,q)||hit(c.nickname,q);
    if(nm)why=c.phone?esc(phoneFmt(c.phone)):'Client';
    else if(qd.length>=3&&digits(c.phone).includes(qd))why='Phone · '+esc(phoneFmt(c.phone));
    else{for(const [lab,v] of [['Email',c.email],['Notes',c.notes],['Allergies',c.allergies],['Speaks',c.language],['Found you via',c.source],['Referred by',c.referredBy],['Natural level',c.natural],['Target level',c.target]]){const h=hit(v,q);if(h){why=lab+' · '+h;break}}}
    if(why)cl.push({c,why,nm})}
  cl.sort((a,b)=>(b.nm?1:0)-(a.nm?1:0)||a.c.name.localeCompare(b.c.name));
  if(cl.length)out.push(`<div class="gs-g">Clients <span>${cl.length}</span></div>`+cl.slice(0,6).map(({c,why})=>`<button class="gs-item" data-client="${c.id}">${avatar(c,'sm')}<span class="cmain"><span class="cname">${hit(c.name,q)||esc(c.name)}</span><span class="csub">${why}</span></span></button>`).join(''));
  const lh=LEADS.filter(x=>fold(x.name+' '+x.notes+' '+(x.interest||[]).join(' '))[INC](q)||(qd.length>=3&&digits(x.phone).includes(qd)));
  if(lh.length)out.push(`<div class="gs-g">Leads <span>${lh.length}</span></div>`+lh.slice(0,5).map(x=>`<button class="gs-item" data-lead="${x.id}">${avatar(x,'sm')}<span class="cmain"><span class="cname">${hit(x.name,q)||esc(x.name)} <span class="lst lst-${x.status}">${LSTATUS[x.status]}</span></span><span class="csub">${hit(x.notes,q)||((x.interest||[]).length?'Wants '+x.interest.map(esc).join(' + '):(x.phone?esc(phoneFmt(x.phone)):'Lead'))}</span></span></button>`).join(''));
  if(q.length>=2){const ap=[];for(const a of APPTS){const d=dOf(a.date),when=d.toLocaleDateString('en-CA',{weekday:'long',month:'long',day:'numeric',year:'numeric'})+' '+d.toLocaleDateString('en-CA',{month:'short',day:'numeric'});let why='';
      for(const [lab,v] of [['Formula',a.formula],['Notes',a.notes]]){const h=hit(v,q);if(h){why=lab+' · '+h;break}}
      if(!why){const sv=a.services.find(x=>fold(x)[INC](q));if(sv)why=a.services.map(x=>fold(x)[INC](q)?'<mark>'+esc(x)+'</mark>':esc(x)).join(' + ')}
      if(!why&&fold(STATUS[a.status])[INC](q))why=esc(STATUS[a.status]);
      if(!why&&fold(when)[INC](q))why=a.services.map(esc).join(' + ');
      if(!why&&fold(nameOf(a))[INC](q)&&(a.date>TODAY||(a.date===TODAY&&a.start>=nowMin()))&&a.status!=='cancelled')why='Coming · '+a.services.map(esc).join(' + ');
      if(why)ap.push({a,why})}
    const up=ap.filter(x=>x.a.date>=TODAY).sort((x,y)=>x.a.date.localeCompare(y.a.date)||x.a.start-y.a.start),past=ap.filter(x=>x.a.date<TODAY).sort((x,y)=>y.a.date.localeCompare(x.a.date)||y.a.start-x.a.start);
    const list=[...up,...past];
    if(list.length)out.push(`<div class="gs-g">Appointments <span>${list.length}</span></div>`+list.slice(0,8).map(({a,why})=>`<button class="gs-item" data-appt="${a.id}"><span class="gs-date"><b>${dOf(a.date).getDate()}</b><small>${MONTHS[dOf(a.date).getMonth()].slice(0,3)}${dOf(a.date).getFullYear()!==today.getFullYear()?' '+String(dOf(a.date).getFullYear()).slice(2):''}</small></span><span class="cmain"><span class="cname">${esc(nameOf(a))} <small>${tplain(a.start)}</small>${a.status==='noshow'||a.status==='cancelled'?` ${stPill(a)}`:''}</span><span class="csub">${why}</span></span></button>`).join('')+(list.length>8?`<div class="gs-more">${list.length-8} more — make your search longer to narrow it down</div>`:''))}
  return out.length?out.join(''):`<div class="gs-none"><b>Nothing found for “${esc(raw.trim())}”</b><br>Try a name, phone number, service, formula word or a date like “Dec 12”.</div>`}
function showGs(){const inp=$('#gs-q'),box=$('#gs-res');if(!inp||!box)return;const v=inp.value;$('[data-gsclear]').hidden=!v;
  if(!v.trim()){box.hidden=true;box.innerHTML='';return}box.innerHTML=gsearch(v);box.hidden=false;box.scrollTop=0}
function hideGs(clear){const box=$('#gs-res');if(box){box.hidden=true}if(clear){const i=$('#gs-q');if(i){i.value='';$('[data-gsclear]').hidden=true}}}

/* ================= start ================= */
applyDisplay();
(async()=>{await DB.open();const SEEDOK=IS_LOCAL&&!OC.sess;{const d=await DB.get('meta','ocDirty');if(d&&OC.sess)for(const k of d.v||[])OC.dirty.set(k,++OC.n)}if(SEEDOK)await seedDemo();await loadClients();
  for(const [i,c] of CLIENTS.entries())if(c.demo&&c.target===undefined)await DB.put('clients',{...c,target:String(Math.min(10,(+c.natural||5)+2+i%3)),language:['French','English','French','Arabic','Romanian'][i%5]});
  for(const [i,c] of CLIENTS.entries())if(c.demo&&c.language&&!LANGS.includes(c.language))await DB.put('clients',{...c,language:LANGS[i%3]});
  await loadClients();if(SEEDOK)await seedAppts();await loadAppts();if(SEEDOK)await seedLeads();await loadLeads();await loadServices();if(SEEDOK)await seedStock();await loadStock();await loadCatFav();await loadKits();if(!IS_LOCAL&&!OC.sess)await ocGate();else if(!getLock()||!getLock().hash)await showSetup();else if(!sessionStorage.getItem('miha-open'))await showLock();if(OC.sess){if(sessionStorage.getItem('miha-oc-full')){sessionStorage.removeItem('miha-oc-full');ocAfterRestore()}else ocSoon(1200)}render();if(sessionStorage.getItem('miha-restored')){sessionStorage.removeItem('miha-restored');setTimeout(()=>toast('Backup restored'),600)}})();
})();
