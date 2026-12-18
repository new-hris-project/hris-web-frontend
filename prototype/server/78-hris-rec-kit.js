/* ===== Recruitment: small parts shared by the screens made like the old recruitment app (the user, 08-12-2026) ===== */
/* Moving between screens writes the address with history.replaceState, which tells nobody ('hashchange' is only for an address typed or
   the browser's Back). onRoute(fn) runs fn after either of them, so a screen can drop what it kept of its last visit (17-12-2026) */
{const _rs=history.replaceState;
 history.replaceState=function(){const a=location.hash,x=_rs.apply(this,arguments);if(location.hash!==a)window.dispatchEvent(new Event('hrisroute'));return x};
 window.onRoute=fn=>['hashchange','hrisroute'].forEach(e=>window.addEventListener(e,fn))}
/* icon names buttons already used that had no drawing: the button showed an empty gap (17-12-2026) */
for(const [k,v] of [['download','dl'],['search','q'],['link',0],['upload',0],['back',0]])if(!IC[k])IC[k]=(v&&IC[v])||
 {search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',back:'<path d="M19 12H5M12 19l-7-7 7-7"/>'}[k]||'';
/* typing in a field marked data-recinp="k" calls RECINP[k](el) without drawing the page again (the cursor stays) */
const RECINP={};
/* A file opened in a tab is shown from this origin, so only a document or a picture keeps its type; anything else (html, svg, script) becomes a plain download (pentest 13-12-2026) */
window.safeBlob=(parts,type)=>{const t=String(type||'').toLowerCase().split(';')[0].trim();return new Blob(parts,{type:/^(application\/pdf|image\/(png|jpe?g|gif|webp))$/.test(t)?t:'application/octet-stream'})};
document.addEventListener('input',e=>{const t=e.target,k=t&&t.dataset&&t.dataset.recinp;if(k&&RECINP[k])RECINP[k](t)});
/* Text cut with "…" because the column is narrow shows in full when the mouse is on it (cells that already have a title keep it) */
document.addEventListener('mouseover',e=>{const t=e.target;if(t&&t.nodeType===1&&!t.title&&t.scrollWidth>t.clientWidth+1&&!t.closest('[title]')&&getComputedStyle(t).textOverflow==='ellipsis')t.title=(t.innerText||'').trim()});
/* the look of the recruitment parts (HRIS colours) */
{const st=document.createElement('style');st.textContent='.rec-pl{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:10px;overflow:hidden}.rec-pl button{all:unset;cursor:pointer;padding:10px 14px;font-size:13.5px;border-top:1px solid var(--line)}.rec-pl button:first-child{border-top:0}.rec-pl button:hover,.rec-pl button:focus-visible{background:var(--ps);color:var(--pri)}.rec-chip{display:inline-flex;align-items:center;gap:6px;background:var(--ps);color:var(--pri);border-radius:999px;padding:4px 6px 4px 12px;font-size:12.5px;font-weight:500}.rec-chip button{all:unset;cursor:pointer;width:20px;height:20px;border-radius:50%;text-align:center;line-height:20px}.rec-chip button:hover{background:rgba(0,0,0,.08)}.rec-sec{border:1px solid var(--line);border-radius:12px;padding:12px 14px}.rec-chip .rec-chl{width:auto;height:auto;border-radius:0;line-height:inherit}.rec-chip .rec-chl:hover{background:none;text-decoration:underline}.pf-pick{position:relative;display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:8px;padding:5px 6px;cursor:pointer;width:100%;box-sizing:border-box}.pf-pick input{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}.pf-pick:focus-within{outline:2px solid var(--pri);outline-offset:1px}.pf-pick.off{opacity:.6;cursor:not-allowed}.pf-pbtn{border:1px solid var(--line);border-radius:6px;padding:4px 10px;font-size:12.5px;font-weight:500;background:var(--ps);color:var(--pri);white-space:nowrap}.pf-pst{font-size:12.5px;color:var(--mut,#6b7280);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-pst.on{color:inherit;font-weight:500}';document.head.appendChild(st)}
/* tabs: [[key,label,count?]] */
const recTabs=(cur,list,act,id)=>'<div class="tabs" role="tablist" style="margin-bottom:14px">'+list.map(([k,l,n])=>'<button role="tab" aria-selected="'+(cur===k)+'" class="'+(cur===k?'on':'')+'" data-act="'+act+'" data-id="'+esc((id?id+'|':'')+k)+'">'+esc(l)+(n!=null?' <span class="n">'+esc(String(n))+'</span>':'')+'</button>').join('')+'</div>';
/* a section title with an optional button on the right */
const recHead=(t,right)=>'<div class="row" style="align-items:center;gap:8px;margin:14px 0 6px"><b style="font-size:13px">'+esc(t)+'</b><span style="flex:1"></span>'+(right||'')+'</div>';
const recNote=t=>'<p class="mut small" style="margin:4px 0 10px">'+t+'</p>';
const recBox=h=>'<div class="rec-sec">'+h+'</div>';
/* the picker of the old app (showAppPickerDialog): a search box and a list; search(q) gives [[value,label]] */
let RPK=null;
/* today as YYYY-MM-DD in the browser's own time zone (toISOString is UTC: 00:00-07:00 WIB gave yesterday) */
const recToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* the signer of a letter (the user, 10-12-2026): the members of the User Group with the button (mcu: Approve of Recruitment Process,
   contract: Approve of C&B Approval). None or one: go(null), HRIS fills the only one in; several: the user picks one, go(nik). */
const recSigner=async(role,title,go)=>{let L;try{L=await sapi('GET','recruitment-signers/'+role)||[]}catch(e){return toast(e.message,'err')}
 if(L.length<2)return go(null);
 recPick({t:title,search:async q=>{q=q.toLowerCase();return L.filter(x=>!q||(x.nama+' '+x.nik).toLowerCase().includes(q)).map(x=>[String(x.nik),x.nama+' ('+x.nik+')'])},done:nik=>go(nik)})};
/* employees for a picker, from the list of the data scope the browser already has (17-12-2026): `employees?search=` is the list of
   Personal Data Center and refuses a user without that menu ("You have no access to this", e.g. a leave admin) */
const recEmps=(q,all)=>{const w=String(q||'').toLowerCase().split(/\s+/).filter(Boolean),L=all?EMP():activeEmps();
 return L.filter(e=>{const t=((e.nama||'')+' '+e.nik).toLowerCase();return w.every(x=>t.includes(x))}).sort((a,b)=>String(a.nama).localeCompare(String(b.nama))).slice(0,50)
  .map(e=>[String(e.nik),(e.nama||'')+' ('+e.nik+')'+(e.status!=='Active'?' · '+e.status:'')])};
const recPick=o=>{RPK=Object.assign({rows:[],busy:true,back:S.modal&&S.modal.k!=='recpick'?S.modal:null},o);openModal({k:'recpick'});recPickRun('')};
const recPickRun=async q=>{const me=RPK;if(!me)return;me.busy=true;me.err='';me.q=q;recPickDraw();
 try{const rows=await me.search(q);if(RPK!==me||me.q!==q)return;me.rows=rows}catch(e){if(RPK===me){me.rows=[];me.err=e.message}}
 me.busy=false;recPickDraw()};
const recPickDraw=()=>{const L=document.getElementById('rpk_l');if(!L||!RPK)return;
 L.innerHTML=RPK.busy?'<div class="mut small" style="padding:10px">Loading…</div>':RPK.err?'<div class="err">'+esc(RPK.err)+'</div>':
  (RPK.rows.length?'<div class="rec-pl">'+RPK.rows.map((x,i)=>'<button type="button" data-act="rpkpick" data-id="'+i+'">'+esc(x[1])+'</button>').join('')+'</div>':'<div class="mut small" style="padding:10px">Nothing found.</div>')};
RECINP.rpk=el=>{clearTimeout(RECINP._t);RECINP._t=setTimeout(()=>recPickRun(el.value.trim()),300)};
ACT.rpkpick=i=>{const me=RPK,x=me&&me.rows[+i];if(!x)return;S.modal=me.back||null;RPK=null;render();me.done(x[0],x[1])};
{const _m78=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='recpick'||!RPK)return _m78();
  setTimeout(()=>{recPickDraw();const q=document.getElementById('rpk_q');if(q&&document.activeElement!==q)q.focus()},0);
  // the dialog the picker was opened from stays visible behind it, as in the old app
  let under='';if(RPK.back){S.modal=RPK.back;try{under=modalHtml()}finally{S.modal=M}under=under.replace(/ id="mdt"/g,'').replace(/ data-close="1"/,'').replace(/ (id|for)="(tp_|rt_|rmf_|rpk_|ft_)[^"]*"/g,'')}
  return under+'<div class="ov c" style="background:rgba(15,23,42,.25)"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(560px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(RPK.t)+'</h2>'+
   '<input id="rpk_q" type="search" placeholder="Search…" data-recinp="rpk" value="'+esc(RPK.q||'')+'" style="width:100%;margin:10px 0" aria-label="Search">'+
   '<div id="rpk_l" style="max-height:360px;overflow:auto"></div></div><div class="mf">'+B('Cancel','rpkclose')+'</div></div></div>'}}
ACT.rpkclose=()=>{const me=RPK;S.modal=me&&me.back||null;RPK=null;render()};
/* the lookups the old app used (RecruitmentLookups) */
const recLook={
 employees:async q=>((await rpApi('GET','karyawan/dropdown?limit=50&search='+encodeURIComponent(q))).data||[]).map(r=>[String(r.nik),(r.nama||'')+' ('+r.nik+')']),
 ptks:async q=>((await rpApi('GET','talent-requests?per_page=50&text='+encodeURIComponent(q))).data||[]).map(r=>[String(r.kode),r.kode+' · '+[(r.posisi||{}).nama,(r.department||{}).nama].filter(Boolean).join(' · ')])};
/* numbers typed with a comma */
const recNum=v=>{const t=String(v??'').trim().replace(',','.');return t===''?null:(isNaN(+t)?NaN:+t)};
const recNumTxt=v=>v==null?'':String(+v===Math.round(+v)?Math.round(+v):v);
/* a question over the dialog it comes from (showGlobalConfirmationDialog of the old app): o={t,msg (html),ok,d,go} */
let RAK=null;
const recAsk=o=>{RAK=Object.assign({back:S.modal&&S.modal.k!=='recask'?S.modal:null},o);openModal({k:'recask'})};
{const _m78b=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='recask'||!RAK)return _m78b();
  let under='';if(RAK.back){S.modal=RAK.back;try{under=modalHtml()}finally{S.modal=M}under=under.replace(/ id="mdt"/g,'').replace(/ data-close="1"/,'').replace(/ (id|for)="(tp_|rt_|rmf_|rpk_|ft_)[^"]*"/g,'')}
  return under+'<div class="ov c" style="background:rgba(15,23,42,.25)"><div class="md" role="alertdialog" aria-modal="true" aria-labelledby="mdt" style="width:min(520px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(RAK.t)+'</h2>'+
   '<p style="margin:10px 0 0;line-height:1.5">'+RAK.msg+'</p></div><div class="mf">'+B(RAK.cancel||'Cancel','rakno')+B(RAK.ok||'Continue','rakyes',{p:!RAK.d,d:!!RAK.d})+'</div></div></div>'}}
ACT.rakno=()=>{const me=RAK;S.modal=me&&me.back||null;RAK=null;render();if(me&&me.no)me.no()};
/* Escape or a click beside the picker / the question goes back to the dialog under it, as Cancel does (QA B27), instead of closing both */
{const _ct78=closeTop;closeTop=function(){const k=S.modal&&S.modal.k;if(k==='recpick'&&RPK)return ACT.rpkclose();if(k==='recask'&&RAK)return ACT.rakno();return _ct78.apply(this,arguments)}}
ACT.rakyes=()=>{const me=RAK;S.modal=me&&me.back||null;RAK=null;render();if(me)me.go()};
/* files of the portal (CV, documents, letters): downloaded through HRIS and saved by the browser */
const recDownload=async(path,fallback)=>{let r;
 try{r=await fetch('/hris-api/recruitment-portal/'+path,{credentials:'same-origin',cache:'no-store',redirect:'error'})}catch(e){throw new Error('HRIS cannot be reached. Check the HRIS server, then try again.')}
 const cd=r.headers.get('Content-Disposition')||'';
 if(!r.ok||!/attachment/i.test(cd)){let m='The file could not be opened.';try{const j=await r.json();m=j.message||m}catch(e){}throw new Error(m)}
 const name=(cd.match(/filename="?([^";]+)"?/i)||[])[1]||fallback||'file',b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');
 a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return name};
/* a chosen file as {name, content (base64)}: the upload goes in the JSON body as _files {field: ...} (HRIS takes JSON only) */
const recFile64=f=>new Promise((ok,no)=>{const rd=new FileReader();rd.onload=()=>ok({name:f.name,content:String(rd.result).split(',')[1]||''});rd.onerror=()=>no(new Error('The file could not be read.'));rd.readAsDataURL(f)});
