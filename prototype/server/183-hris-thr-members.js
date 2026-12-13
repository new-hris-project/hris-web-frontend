/* ===== THR Member List by values (the user, 13-12-2026: "bgmn bisa idulfitri tp ada agama selain islam? ... buat lbh user friendly") =====
 * Instead of a grid of every combination, each chosen criterion shows its master values to tick: e.g. Religion = Islam and Business
 * Group = all but Sugarcane. An employee gets the THR when each of his values is ticked. The server still keeps the combinations
 * (every ticked value of one criterion with every ticked value of the others), so the payroll reads it as before. */
const x183Vals=(by,members)=>{const o={};by.forEach(k=>o[k]=new Set());members.forEach(m=>String(m).split(';').forEach((v,i)=>{if(by[i])o[by[i]].add(String(v).toUpperCase())}));return o};
const x183Prod=(by,vals)=>by.reduce((acc,k)=>acc.flatMap(a=>[...vals[k]].map(v=>a.concat([v]))),[[]]).map(a=>a.join(';'));
const x183Rows=k=>{const m=(THRCR.find(c=>c[0]===k)||[])[1];return refRows(m).filter(r=>r.kode&&r.aktif!=='Inactive').map(r=>[String(r.kode).toUpperCase(),r.nama||''])};
/* the list of the THR Name: "Religion: Islam · Business Group: all except SGN" */
function x183Who(d){const by=String(d.member_by||'').split(',').map(v=>v.trim()).filter(Boolean),V=x183Vals(by,thrJs(d.members));
 return by.map(k=>{const all=x183Rows(k),on=all.filter(r=>V[k].has(r[0])),off=all.filter(r=>!V[k].has(r[0])),nm=r=>r[1]||r[0];
  return k+': '+(!on.length?'none':!off.length?'all':off.length<on.length&&off.length<=3?'all except '+off.map(nm).join(', '):on.map(nm).join(', '))}).join(' · ')||'-'}
thrMem=function(P){const x=P.rows.find(z=>z.id===P.nm),d=x?x.data:{},may=x&&x.status==='Open'&&(XMOD[XTHR]||{buttons:[]}).buttons.includes('Edit');
 const pick='<label class="row small" style="gap:6px">THR Name <select data-chg="thrnm" aria-label="THR Name" style="width:auto">'+P.rows.map(z=>'<option value="'+z.id+'"'+(z.id===P.nm?' selected':'')+'>'+esc(z.data.kode+' - '+(z.data.nama||''))+' ('+esc(z.status)+')</option>').join('')+'</select></label>';
 if(!x)return thrCard('Member List','Make a THR Name first.','','');
 if(d.member!=='Criteria')return thrCard('Member List','The Member Type of '+esc(d.kode)+' is '+esc(d.member||'All Employee')+'. Choose Member Type Criteria in the THR Name tab to choose the members by Company, Organization, Job Level, Job Title, Location, Employment Type, Religion or Business Group.',pick,'');
 if(P.mfor!==x.id){P.mfor=x.id;P.mby=String(d.member_by||'').split(',').map(v=>v.trim()).filter(Boolean);P.mval=x183Vals(THRCR.map(c=>c[0]).filter(k=>P.mby.includes(k)),thrJs(d.members))}
 const by=THRCR.map(c=>c[0]).filter(k=>P.mby.includes(k));by.forEach(k=>{if(!P.mval[k])P.mval[k]=new Set()});
 const crit='<div class="mut small" style="margin-bottom:6px">1. Choose the criteria</div><div class="cks" role="group" aria-label="Criteria" style="margin:0 0 14px">'+THRCR.map(([k])=>'<label><input type="checkbox" data-chg="x183by" value="'+esc(k)+'"'+(by.includes(k)?' checked':'')+(may?'':' disabled')+'> '+esc(k)+'</label>').join('')+'</div>';
 const blocks=by.map(k=>{const R=x183Rows(k),n=R.filter(r=>P.mval[k].has(r[0])).length;
  return '<div style="border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin-bottom:12px"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>'+esc(k)+'</b><span class="row small" style="gap:8px"><span class="mut">'+n+' of '+R.length+' ticked</span>'+(may?B('Tick all','x183all',{sm:1,id:k+'|1'})+B('Untick all','x183all',{sm:1,id:k+'|0'}):'')+'</span></div><div class="cks" role="group" aria-label="'+esc(k)+'">'+
   R.map(r=>'<label><input type="checkbox" data-chg="x183v" data-c="'+esc(k)+'" value="'+esc(r[0])+'"'+(P.mval[k].has(r[0])?' checked':'')+(may?'':' disabled')+'> '+esc(r[1]&&r[1]!==r[0]?r[0]+' - '+r[1]:r[0])+'</label>').join('')+'</div></div>'}).join('');
 const sum=by.length?'<p style="margin:4px 0 0"><b>Gets this THR:</b> '+esc(x183Who({member_by:by.join(','),members:JSON.stringify(x183Prod(by,P.mval))}))+'</p>':'';
 const inner=crit+(by.length?'<div class="mut small" style="margin-bottom:6px">2. Tick the values that get this THR</div>'+blocks+sum:'<p class="mut">Choose at least one criterion.</p>');
 return thrCard('Member List',(may?'':'Only an Open THR Name can be changed: Unpost and Unapprove it first. ')+'An employee gets this THR when each of his values is ticked.',pick+(may?B('Save','x183save',{sm:1,p:1,i:'check'}):''),'<div style="padding:12px 16px">'+inner+'</div>')};
CHG.x183by=el=>{const P=xp(XTHR);P.mby=P.mby.filter(v=>v!==el.value).concat(el.checked?[el.value]:[]);if(el.checked&&!P.mval[el.value])P.mval[el.value]=new Set();render()};
CHG.x183v=el=>{const P=xp(XTHR),k=el.dataset.c;(P.mval[k]||(P.mval[k]=new Set()))[el.checked?'add':'delete'](el.value);render()};
ACT.x183all=id=>{const P=xp(XTHR),[k,on]=String(id).split('|');P.mval[k]=new Set(on==='1'?x183Rows(k).map(r=>r[0]):[]);render()};
ACT.x183save=()=>{const P=xp(XTHR),x=P.rows.find(z=>z.id===P.nm);if(!x)return;const by=THRCR.map(c=>c[0]).filter(k=>P.mby.includes(k));
 const empty=by.filter(k=>!(P.mval[k]&&P.mval[k].size));if(!by.length||empty.length){srvInfo('Member List',[!by.length?'Choose at least one criterion.':'Tick at least one value of '+empty.join(', ')+'.']);return}
 const members=x183Prod(by,P.mval);thrSave('Saving…',async()=>{const r=await sapi('PUT','modules/records/'+x.id,{version:x.version,data:{member:'Criteria',member_by:by.join(','),members:JSON.stringify(members)}});P.mfor=null;return r},'Member List saved.')};
/* Employee Types of the THR Name list: the ticked employment types of the Member List, else the Employee Types field */
function x183Types(d){const by=String(d.member_by||'').split(',').map(v=>v.trim()).filter(Boolean);
 if(d.member==='Criteria'&&by.includes('Employment Type')){const V=x183Vals(by,thrJs(d.members))['Employment Type'],R=x183Rows('Employment Type'),on=R.filter(r=>V.has(r[0]));return on.length===R.length?'All':on.map(r=>r[1]||r[0]).join(', ')||'None'}
 return String(d.tipe||'').split(',').filter(Boolean).map(c=>nmOf('/tipe_karyawan',c)||c).join(', ')||'All'}
