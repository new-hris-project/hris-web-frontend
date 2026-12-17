/* BPJS TK settings (the user, 11-12-2026):
   - JP Wage Cap has its own list (Start Date, End Date, Amount), one for every setting; empty = the old cap of each setting
   - Formula is a choice; Wage Base per Job Level is used only by the formula Job Level
   - saved rates are locked: New Rates gives them a later start date, the rates before stay in the Rate History (Inactive) */
{const c=CFG['/bpjs_tk'];
 if(c){const OPT='Salary Template,Job Level,Highest UMP vs Salary,Minimum Wage (UMK)';
  const i=c.F.findIndex(f=>f.k==='formula'),nf=pform('Wage Base Formula#formula:sel='+OPT)[0];if(i<0)c.F.push(nf);else c.F[i]=nf;
  c.F=c.F.filter(f=>!['jp_cap_hist','maks_gaji_jp','rate_hist'].includes(f.k));
  const lb=c.F.find(f=>f.k==='level_base');if(lb)lb.l='Wage Base per Job Level (only for the formula Job Level: LEVEL=amount; ...)';
  c.C=(c.C||[]).filter(x=>x.k!=='maks_gaji_jp');c._D=null}
 L('/jp_wage_cap',{ti:'JP Wage Cap',su:'The JP (pension) wage cap set by the government, for every BPJS TK setting',add:'Add JP Wage Cap',q:'Search JP Wage Cap...',st:1,
  c:'Start Date|End Date|Amount|Created|Updated',f:'Start Date*#start_date:date|End Date#end_date:date|Amount*#amount:money'});
 (function put(z){for(let j=0;j<z.length;j++){const x=z[j];if(x&&x.r==='/bpjs_tk'){if(!z.some(y=>y&&y.r==='/jp_wage_cap'))z.splice(j+1,0,I('JP Wage Cap','/jp_wage_cap',x.o,x.os,x.ol));return true}if(x&&x.k&&put(x.k))return true}return false})(NAV);
 const RATES=['jkk','jk','jpk','jht_p','jht_tk','jp_p','jp_tk'],LOCK=RATES.concat(['start_date','effective_date']);
 const hist=r=>{let h=[];try{h=JSON.parse(r.rate_hist||'[]')}catch(e){}return Array.isArray(h)?h:[]};
 const pc=v=>esc(v==null||v===''?'—':String(v));
 const _dh=drawerHtml;drawerHtml=function(){let h=_dh.apply(this,arguments);const D=S.drawer;
  if(!D||D.r!=='/bpjs_tk'||!D.id||D.edit||typeof h!=='string')return h;const r=rowOf('/bpjs_tk',D.id);if(!r)return h;
  const rows=[Object.assign({st:'Active',end_date:''},r)].concat(hist(r).slice().reverse().map(x=>Object.assign({st:'Inactive'},x)));
  const tbl='<div class="card" style="margin-top:16px;overflow:hidden"><div class="tbar"><b style="flex:1">Rate History</b>'+(xBtn('/bpjs_tk','Edit')&&(r.status||r.aktif)==='Active'?B('New Rates','bpnew',{p:1,i:'plus',id:r.id}):'')+'</div>'
   +'<div style="overflow:auto"><table class="tbl"><thead><tr><th>Start</th><th>End</th>'+RATES.map(k=>'<th>'+esc((c.F.find(f=>f.k===k)||{l:k}).l)+'</th>').join('')+'<th>Status</th></tr></thead><tbody>'
   +rows.map(x=>'<tr><td>'+esc(dfmt(x.start_date))+'</td><td>'+(x.end_date?esc(dfmt(x.end_date)):'<span class="mut">—</span>')+'</td>'+RATES.map(k=>'<td>'+pc(x[k])+'</td>').join('')+'<td>'+chipFor(x.st)+'</td></tr>').join('')+'</tbody></table></div>'
   +'<p class="mut small" style="margin:8px 14px 12px">Saved rates cannot be changed. New Rates start on a later date; the months before keep their rates.</p></div>';
  const i=h.indexOf('</dl>');return i<0?h:h.slice(0,i+5)+tbl+h.slice(i+5)};
 const _rd=render;render=function(){_rd.apply(this,arguments);const D=S.drawer;if(!D||D.r!=='/bpjs_tk'||!D.id||!(D.id>0))return;const fm=document.getElementById('frm');if(!fm||!fm.elements)return;
  LOCK.forEach(k=>{const el=fm.elements[k];if(!el||el.dataset.lk)return;el.readOnly=true;el.classList.add('lk');el.dataset.lk='1';el.title='Saved rates cannot be changed. Use New Rates.';
   const lb=el.closest&&el.closest('label');if(lb&&!lb.querySelector('.lkn'))lb.insertAdjacentHTML('beforeend','<span class="lkn">'+ic('key',12)+'Locked — use New Rates</span>')})};
 ACT.bpnew=id=>{const r=rowOf('/bpjs_tk',id)||{},v={};RATES.forEach(k=>v[k]=r[k]);
  openModal({k:'pmf',t:'New Rates — '+esc(r.kode||''),sub:'Now from '+esc(dfmt(r.start_date))+'. The rates now stay in the history and are used for the months before the new start.',
   fs:'Start Date*#start_date:date|'+RATES.map(k=>(c.F.find(f=>f.k===k)||{l:k}).l+'*#'+k+':pct').join('|'),vals:v,act:'bpnew',ctx:{id},ok:'Save New Rates',i:'plus'})};
 PMOK.bpnew_v=o=>{const E={};if(!o.start_date)E.start_date='Choose the start date.';RATES.forEach(k=>{if(o[k]===''||o[k]==null||isNaN(+o[k]))E[k]='Fill in a number.'});return E};
 PMOK.bpnew=async(o,M)=>{const r=rowOf('/bpjs_tk',M.ctx.id)||{},b={version:r.__v,start_date:o.start_date};RATES.forEach(k=>b[k]=String(o[k]));
  try{await sapi('POST','masters/'+encodeURIComponent(M.ctx.id)+'/rates',b);S.modal=null;await srvLoad('/bpjs_tk');render();toast('New rates are saved from '+dfmt(o.start_date)+'.')}
  catch(x){M.err={start_date:x.message||'The rates could not be saved.'};M.vals=o;render()}}}
/* Business Unit of a Business Group (the user, 11-12-2026): criteria such as I10 (spare part) use it; it had no field on the form */
addF('/group_bisnis','Business Unit#kode_unit_bisnis:ref=/unit_bisnis','nama');
{const c=CFG['/group_bisnis'];if(c&&!(c.C||[]).some(x=>x.k==='kode_unit_bisnis')){const i=(c.C||[]).findIndex(x=>x.k==='nama');c.C.splice(i<0?c.C.length:i+1,0,{l:'Business Unit',k:'kode_unit_bisnis'});c._D=null}}
/* UAT 16-12-2026 (the user): a BPJS TK Template is made inactive with its End Date, which may be filled now for a later day (not
   in a month whose payroll is processed: the server says so). It stays Active up to that day; the payroll does not use it from the
   month after the End Date (no JHT, JKK/JKM, JP for the employees still on it). Inactive needs the End Date. */
addF('/bpjs_tk','End Date (inactive after this day)#end_date:date','start_date');
{const _v=validate;validate=function(route,vals,id){const E=_v.apply(this,arguments)||{};if(route!=='/bpjs_tk')return E;
  const st=vals[srvStat(CFG[route])],end=vals.end_date||'';
  if(st==='Inactive'&&!end&&!E.end_date)E.end_date='Fill the End Date: the last day this template is used. It may be a later day; the payroll does not use the template from the month after it.';
  if(end&&vals.start_date&&end<vals.start_date&&!E.end_date)E.end_date='The End Date is before the Start Date.';
  return E}}
