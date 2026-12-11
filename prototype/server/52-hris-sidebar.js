/* ===== Port 3200 only: the sidebar keeps the modules that were opened, several at a time (the favourites are in the ★ button of the top bar)
   (the user, 04-12-2026). Same menus, rights, search and Module overview as before; only which modules stay open changes.
   The open modules and the favourites are kept in this browser (menu names only, no data), because the screens of the server
   otherwise keep nothing after the page closes. ===== */
const SBKEEP={get(k){try{return JSON.parse(window.localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{window.localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const SBOPEN=new Set(Array.isArray(SBKEEP.get('hris.sb.open'))?SBKEEP.get('hris.sb.open'):[]);
{const f=SBKEEP.get('inf-fav');if(Array.isArray(f))FAV=f.filter(x=>typeof x==='string')}
const sbCur=()=>modOf((typeof SEGPARENT!=='undefined'&&SEGPARENT[S.v])||S.v);
const sbKeepOpen=()=>SBKEEP.set('hris.sb.open',[...SBOPEN]);
side=function(){const q=(S.rq||'').toLowerCase(),hit=l=>!l.hid&&(!q||l.l.toLowerCase().includes(q)),curMod=sbCur();
 if(curMod&&!SBOPEN.has(curMod)&&!S.sbShut)SBOPEN.add(curMod);
 const mods=SECTS.map((s,si)=>{const rows=s.k.map(n=>{const body=sbLeaves(n,hit),isOpen=q?!!body:SBOPEN.has(n.g);if(q&&!body)return '';
   return '<div class="sbm sec'+si+(isOpen?' open':'')+(curMod===n.g?' cur':'')+'"><button class="sbh" data-act="modtog" data-id="'+n.g+'" aria-expanded="'+isOpen+'"><span class="sbi">'+ic(n.i,17)+'</span><span>'+esc(n.l)+'</span>'+ic('chev',14)+'</button>'+
    (isOpen?'<div class="sbb"><button class="rl ov'+(S.v==='/module/'+n.g?' on':'')+'" data-act="nav" data-id="/module/'+n.g+'">'+ic('home',14)+'<span>Module overview</span></button>'+body+'</div>':'')+'</div>'}).join('');
  return rows?'<div class="sbs sec'+si+'">'+esc(s.l)+'</div>'+rows:''}).join('');
 // the favourites are in the ★ button of the top bar, not in the sidebar (the user, 04-12-2026)
 const fav='';
 return '<nav class="snav sbx'+(S.mob?' open':'')+'" id="sb" aria-label="Main menu"><div class="sbtop"><button class="rlogo" data-act="nav" data-id="/dashboard" aria-label="Home">i</button><div><b>Informance</b><span>HRIS</span></div></div>'+
  '<div class="rf sbf">'+ic('srch',14)+'<input id="rpq" placeholder="Find a menu…" value="'+esc(S.rq||'')+'" aria-label="Find a menu" autocomplete="off"></div>'+
  '<div class="sbl">'+fav+(q?'':railLeaf({l:'Home',r:'/dashboard'}))+
  (mods||'<p class="rpe">No menu matches “'+esc(S.rq)+'”.</p>')+'</div></nav>'};
/* a module opens or closes by itself; the others stay as they are */
ACT.modtog=id=>{if(SBOPEN.has(id)){SBOPEN.delete(id);if(id===sbCur())S.sbShut=true}else SBOPEN.add(id);sbKeepOpen();render();
 const b=document.querySelector('[data-act="modtog"][data-id="'+id+'"]');if(b){b.focus();b.scrollIntoView({block:'nearest'})}};
/* opening a page opens its module (once), and keeps the other open modules */
const _go52=go;go=function(r){_go52(r);S.sbShut=false;const m=sbCur();if(m&&!SBOPEN.has(m)){SBOPEN.add(m);sbKeepOpen()}};
/* the favourites stay after the page closes */
const _fav52=ACT.fav;ACT.fav=id=>{_fav52(id);SBKEEP.set('inf-fav',FAV)};
/* the sidebar keeps its scroll position when a page opens or the screen is drawn again (the user, 04-12-2026) */
const _render52=render;render=function(){const s=document.querySelector('nav.sbx .sbl'),y=s?s.scrollTop:0;const r=_render52.apply(this,arguments);
 const n=document.querySelector('nav.sbx .sbl');if(s&&n&&n!==s&&y)n.scrollTop=y;return r};
/* the sidebar above replaced side() without the rights filter of 24-useraccess.js, so every user saw every module (QA B22, 10-12-2026):
   menus the user cannot open (canMenu, the same check go() makes) and modules left empty are hidden again; super admin (menus null) sees all */
{const _s52=side;side=function(){const M=SRV.me&&SRV.me.menus;if(!S.auth||!SRV.me||M===null)return _s52();
 const keep=[];umAllLeaves().forEach(l=>{const n=IDX_R[l.r];if(n&&!canMenu(l.r)){keep.push(n);n.hid=true}});
 const sk=SECTS.map(s=>s.k);SECTS.forEach(s=>{s.k=s.k.filter(m=>umLeaves(m).length)});
 try{return _s52()}finally{keep.forEach(n=>delete n.hid);SECTS.forEach((s,i)=>s.k=sk[i])}}}
