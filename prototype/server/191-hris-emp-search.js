/* ===== One employee search look on every form (the user, 14-12-2026) =====
 * Every employee search shows the rows of Personal Data Center: initials, the name in bold, "ID · Job Title · Work Location"
 * under it and the status chip when the employee is not Active. Used by the employee field of every form (epRender), the
 * user form (User Management) and every employee box that was a browser datalist (Mass Salary Changes, Salary by Schedule,
 * Letters, Monthly Salary / THR Editor). */
const esIni=n=>esc(String(n||'').split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase());
function esRow(e,no,name,extra){e=e||{};const id=e.nik||no||'',nm=e.nama||name||id,st=e.status||'';
 const sub=[id,e.posisi,e.lokasi_fisik].filter(Boolean).join(' · ');
 return '<span class="av sm">'+esIni(nm)+'</span><span class="es-t"><b>'+esc(nm)+'</b><br><small class="mut">'+esc(sub)+'</small>'+(extra?'<br><small class="mut">'+extra+'</small>':'')+'</span>'+(st&&st!=='Active'?chipFor(st):'')}
const esEmp=no=>{no=String(no||'').trim();if(!no)return null;try{return (typeof empAny==='function'?empAny(no):null)||(typeof empBy==='function'?empBy(no):null)}catch(_){return null}};

/* 1. the employee field of every form */
{const _r=epRender;epRender=function(box){const out=_r.apply(this,arguments);
  box.querySelectorAll('.ep-o').forEach(o=>{const e=esEmp(o.dataset.epnik);o.innerHTML=esRow(e,o.dataset.epnik)});return out}}

/* 2. User Management: the Employee ID search of the user form */
document.addEventListener('input',ev=>{if(!ev.target||ev.target.id!=='umeq')return;
 document.querySelectorAll('#umel .um-eo').forEach(b=>{const note=(b.querySelector('span')||{}).textContent||'',m=/ — already user .*$/.exec(note);b.classList.add('es-o');b.innerHTML=esRow(esEmp(b.dataset.umpick),b.dataset.umpick,'',m?esc(m[0].slice(3)):'')})});

/* 3. every employee box that used a browser datalist: the same list, drawn by HRIS */
{let cur=null,dd=null,idx=0,rows=[],quiet=false,moved=false;
 const opts=inp=>{if(inp.dataset.chg==='slq'&&window.slRows)return slRows().map(x=>({v:String(x.nik),l:x.nama||''}));if(inp.dataset.esf==='1'&&inp.dataset.chg==='xcsq')return esCsOpts(inp);if(inp.dataset.esf==='1'){const rn=esRun(inp);if(rn!==undefined)return esRunOpts(inp,rn);return EMP().filter(e=>e&&e.nik).map(e=>({v:String(e.nik),l:e.nama||''}))}const dl=document.getElementById(inp.dataset.eslist||inp.getAttribute('list')||'');return dl?[...dl.options].map(o=>({v:o.value,l:o.label&&o.label!==o.value?o.label:(o.textContent||'')})):[]};
 const isEmp=L=>L.length>0&&L.slice(0,5).every(o=>/^\d{6,}/.test(o.v));
 const close=()=>{if(dd){dd.remove();dd=null}cur=null};
 const place=()=>{if(!dd||!cur)return;const r=cur.getBoundingClientRect();dd.style.left=Math.max(4,r.left)+'px';dd.style.top=(r.bottom+4)+'px';dd.style.width=Math.min(Math.max(r.width,560),innerWidth-8)+'px';dd.style.left=Math.max(4,Math.min(r.left,innerWidth-Math.min(Math.max(r.width,560),innerWidth-8)-4))+'px'};
 const draw=()=>{if(!cur)return;if(cur.dataset.esf==='1'&&cur.value.trim().length<2){if(dd){dd.remove();dd=null}return}const q=cur.value.toLowerCase().trim(),T=q.split(/\s+/).filter(Boolean),L=opts(cur);
  const all=L.map(o=>{const no=(/^\d+/.exec(o.v)||[''])[0],e=esEmp(no),name=e&&e.nama||o.v.replace(/^\d+\s*[-·]\s*/,'')||o.l;return {o,no,e,name,s:(o.v+' '+o.l+' '+(e?[e.nama,e.posisi,e.lokasi_fisik,e.department,e.nama_perusahaan].join(' '):'')).toLowerCase()}});
  let hit=all.filter(x=>T.every(t=>x.s.includes(t)));/* ID or name first: other fields only when nothing else matches (the user, 15-12-2026) */{const own=hit.filter(x=>{const n=(x.no+' '+x.name+' '+x.o.v).toLowerCase();return T.every(t=>n.includes(t))});if(own.length)hit=own}/* active employees first (the user, 15-12-2026) */hit.sort((a,b)=>(a.e&&a.e.status==='Active'?0:1)-(b.e&&b.e.status==='Active'?0:1));rows=hit.slice(0,8);idx=Math.min(idx,Math.max(0,rows.length-1));
  if(!dd){dd=document.createElement('div');dd.className='sugg es-dd';dd.setAttribute('role','listbox');document.body.appendChild(dd)}
  dd.innerHTML=rows.length?rows.map((x,i)=>'<button type="button" role="option" class="es-o'+(i===idx?' on':'')+'" data-esi="'+i+'" aria-selected="'+(i===idx)+'">'+esRow(x.e,x.no,x.name)+'</button>').join('')+
   (hit.length>rows.length?'<div class="mut small es-f">Showing '+rows.length+' of '+hit.length.toLocaleString('id-ID')+' — keep typing to narrow down</div>':'')
   :'<div class="empty">'+(L.length?'No employee found.':'Type the employee ID or name.')+'</div>';place()};
 const choose=i=>{const x=rows[i],el=cur;if(!x||!el)return;el.value=x.o.v;el.dataset.eschosen='1';close();quiet=true;try{el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}finally{quiet=false}};
 const start=el=>{if(quiet||!el||el.tagName!=='INPUT')return;if(!el.getAttribute('list')&&!el.dataset.eslist){if(!(el.dataset.chg&&/search[^]*employee/i.test(el.placeholder||'')))return;el.dataset.esf='1';el.setAttribute('autocomplete','off');cur=el;idx=0;moved=false;draw();return}const L=opts(el);if(!el.dataset.eslist&&!isEmp(L)&&!/employee/i.test(el.placeholder+' '+(el.getAttribute('aria-label')||'')))return;
  if(el.getAttribute('list')){el.dataset.eslist=el.getAttribute('list');el.removeAttribute('list')}el.setAttribute('autocomplete','off');cur=el;idx=0;draw()};
 document.addEventListener('focusin',ev=>start(ev.target));
 document.addEventListener('input',ev=>{if(ev.target===cur){idx=0;moved=false;draw()}else start(ev.target)});
 document.addEventListener('keydown',ev=>{if(ev.target!==cur||!dd)return;
  if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();moved=true;idx=(idx+(ev.key==='ArrowDown'?1:-1)+rows.length)%Math.max(1,rows.length);draw()}
  else if(ev.key==='Enter'&&cur.dataset.esf==='1'&&!moved){close()}else if(ev.key==='Enter'&&rows.length){ev.preventDefault();ev.stopPropagation();choose(idx)}else if(ev.key==='Escape'){ev.stopPropagation();close()}},true);
 document.addEventListener('mousedown',ev=>{const b=ev.target.closest&&ev.target.closest('.es-dd .es-o');if(b){ev.preventDefault();choose(+b.dataset.esi);return}if(dd&&!(ev.target.closest&&ev.target.closest('.es-dd'))&&ev.target!==cur)close()});
 document.addEventListener('focusout',ev=>{if(ev.target===cur)setTimeout(()=>{if(document.activeElement!==cur)close()},150)});
 window.addEventListener('scroll',place,true);window.addEventListener('resize',place);
 /* a datalist refilled from the server (Monthly Salary / THR Editor) redraws the open list */
 new MutationObserver(m=>{if(cur&&dd&&m.some(x=>x.target&&x.target.tagName==='DATALIST'&&x.target.id===cur.dataset.eslist))draw()}).observe(document.body,{childList:true,subtree:true})}

{const st=document.createElement('style');st.textContent=
 '.es-t{flex:1;min-width:0;line-height:1.35}.es-t b{font-weight:600}.es-t small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:inline-block;max-width:100%}'+
 '.ep-o .es-t,.um-eo.es-o .es-t{display:block}.um-eo.es-o{flex-direction:row;align-items:center;gap:10px}.um-eo.es-o span.es-t{font-size:13px;color:inherit}'+
 '.sbox.pdc-s{width:min(560px,100%)}.pdc-s .sugg{min-width:560px;left:auto}.ep-lb{min-width:min(560px,90vw)}input[data-chg][placeholder^=\"Search employee\"]{width:420px!important;max-width:100%!important}.es-dd{position:fixed;z-index:1000;max-height:420px}.es-dd .es-o.on{background:var(--bg)}.es-f{padding:6px 10px;border-top:1px solid var(--line2)}';
 document.head.appendChild(st)}

/* Salary Slip: the four multi-select lists side by side, the boxes of the lists readable */
{const st=document.createElement('style');st.textContent='.sl-ms .msel-b{min-width:180px;max-width:260px}.sl-msp{width:340px}.sl-msp input[type=checkbox]{width:16px;height:16px;flex:none;margin:0}.sl-msp label{font-size:13px}';document.head.appendChild(st)}

/* Monthly Salary, Monthly Salary Editor, THR & Bonus, THR Editor (the user, 15-12-2026): the suggestions of the search come from
   the employees of the chosen payroll (its results on the server, 8 at a time), not from every employee of the database */
function esRun(inp){const c=inp.dataset.chg;try{if(c==='xpq')return xp(inp.dataset.r).run||null;if(c==='xpeq')return xp(XED_R).run||null;if(c==='xteq')return xp(XTE).run||null}catch(e){}return undefined}
const ESRUN={};
function esRunOpts(inp,run){const q=inp.value.trim();if(!run||q.length<2)return [];const k=run+'|'+q.toLowerCase(),c=ESRUN[k];
 if(c)return c==='wait'?[]:c;ESRUN[k]='wait';
 sapi('GET','payroll/runs/'+run+'/results?limit=8&page=1&search='+encodeURIComponent(q)).then(d=>{ESRUN[k]=((d&&d.rows)||[]).map(x=>({v:String(x.employee_no),l:x.full_name||''}))},()=>{ESRUN[k]=[]})
  .then(()=>{if(document.activeElement===inp&&inp.value.trim().toLowerCase()===q.toLowerCase())inp.dispatchEvent(new Event('input',{bubbles:true}))});return []}
/* Current Employee Salary: the suggestions are the employees of the chosen status, from the server (the user, 15-12-2026) */
const ESCS={};
function esCsOpts(inp){const q=inp.value.trim(),st=(xp('/current_salary').cst||'Active');if(q.length<2)return [];const k=st+'|'+q.toLowerCase(),c=ESCS[k];if(c)return c==='wait'?[]:c;ESCS[k]='wait';
 sapi('GET','employees?limit=8&page=1&search='+encodeURIComponent(q)+(st==='All'?'':st==='Active'?'&status=Active':'&status='+'Inactive')).then(d=>{ESCS[k]=((d&&d.rows)||[]).map(x=>({v:String(x.employee_no),l:x.full_name||''}))},()=>{ESCS[k]=[]}).then(()=>{if(document.activeElement===inp&&inp.value.trim().toLowerCase()===q.toLowerCase())inp.dispatchEvent(new Event('input',{bubbles:true}))});return []}
