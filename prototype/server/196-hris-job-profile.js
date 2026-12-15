/* ===== Job Profile Criteria (the user, 15-12-2026: "kriteria untuk job profile itu user bisa define apa saja kriteria. Bisa gender,
 * bisa pendidikan, bisa skill khusus dsb") =====
 * - The master /job_profile_criteria (Job Title Design › Job Profile Criteria): code, name, section, input type (Text, Long Text,
 *   Number, Yes/No, a Choice list typed by the user, or a Master list = the values of an HRIS master), unit and order.
 * - The Job Title form, the Job Profile window and the Job Title page show the active criteria, by section and order, each with
 *   its own input (a master list is a dropdown of the active values of that master, or check boxes when the criteria takes
 *   several values; the code is kept and the name is shown; the user, 15-12-2026: "pakai master kita ya"). The values are kept by the server in the field "criteria" of the job title
 *   ({"CODE":"value"}) and checked there by the input type; the old fixed fields are the starting criteria (JobProfile.php). */
(function(){
 const JPC='/job_profile_criteria',POS='/posisi',SECS=['Job Description','Job Specification'];
 const OLD=['jd_purpose','jd_resp','jd_auth','js_edu','js_major','js_exp','js_skill','js_cert','js_age','js_gender'];
 const lines=s=>String(s==null?'':s).split(/\r\n|\r|\n/).map(x=>x.trim()).filter(Boolean);
 const title=r=>((typeof SRV!=='undefined'&&SRV.cols&&SRV.cols[r])||{}).title||(CFG[r]&&en(CFG[r].ti))||r;

 /* 1. the master */
 if(!CFG[JPC])MS(JPC,'Job Profile Criteria','What the job profile of a job title asks for, e.g. education, experience, gender or a special skill. Each active criteria is a field of the Job Title form. Codes cannot be changed after creation.',
  'Add Criteria','Search criteria...','Section|Input Type#input_type|Unit|Order#urutan',
  'Section*#section:sel=Job Description,Job Specification|Input Type*#input_type:sel=Text,Long Text,Number,Yes/No,Choice list,Master list|Choices (one per line)#choices:area|Master List#master_list:sel=|Several Values#multiple:bool|Unit#unit|Order*#urutan:num',[]);
 if(typeof LIVE!=='undefined')LIVE.add(JPC);
 const mf=CFG[JPC].F.find(f=>f.k==='master_list');
 // the masters the server offers (schema), shown by their title
 if(mf)mf.pairs=()=>((((typeof SRV!=='undefined'&&SRV.cols&&SRV.cols[JPC])||{}).fields||{}).master_list||{options:[]}).options.map(r=>[r,title(r)]);
 const _optsFor196=optsFor;optsFor=function(f,cur){if(f&&f.pairs){const o=f.pairs().slice();if(cur!==''&&cur!=null&&!o.some(x=>String(x[0])===String(cur)))o.unshift([cur,String(cur)]);return o}return _optsFor196.apply(this,arguments)};
 const _validate196=validate;validate=function(route,vals){const E=_validate196.apply(this,arguments)||{};
  if(route===JPC){if(vals.input_type==='Choice list'&&!lines(vals.choices).length)E.choices=E.choices||'Type the choices, one per line.';
   if(vals.input_type==='Master list'&&!vals.master_list)E.master_list=E.master_list||'Choose the master of the list.';
   if(vals.urutan!==''&&vals.urutan!=null&&+vals.urutan<0)E.urutan=E.urutan||'Use an order of 0 or more.'}
  return E};
 // a hidden menu next to Job Title (for the access rights), and a task of Job Title Design
 const g=typeof IDX!=='undefined'&&IDX[POS],grp=g&&g[g.length-2];
 if(grp&&grp.k&&!grp.k.some(x=>x.r===JPC)){const n=H('Job Profile Criteria',JPC);grp.k.push(n);n.top=g[0];IDX[JPC]=g.slice(0,-1).concat([n]);IDX_R[JPC]=n;LEAVES.push(n)}
 const w=typeof BWS!=='undefined'&&BWS['/job_title_design'];
 if(w&&w.tasks&&!w.tasks.some(t=>t[1]===JPC)){const i=w.tasks.findIndex(t=>t[0]==='Job Title');w.tasks.splice(i<0?w.tasks.length:i+1,0,['Job Profile Criteria',JPC])}

 /* 2. the criteria and the values of a job title */
 const list=()=>(DB[JPC]||[]).filter(x=>x.status!=='Inactive'&&x.aktif!=='Inactive'&&x.kode)
  .sort((a,b)=>(SECS.indexOf(a.section)-SECS.indexOf(b.section))||((+a.urutan||0)-(+b.urutan||0))||String(a.kode).localeCompare(String(b.kode)));
 const vals=r=>{let o={};try{o=r&&r.criteria?JSON.parse(r.criteria):{}}catch(x){o={}}return o&&typeof o==='object'&&!Array.isArray(o)?o:{}};
 const field=x=>{const t=x.input_type,f={l:x.nama+(x.unit?' ('+x.unit+')':''),k:'jpc_'+x.kode,jpc:x.kode,req:false,arg:'',map:[],type:'text'};
  if(t==='Long Text')f.type='area';else if(t==='Number')f.type='num';else if(t==='Yes/No')f.type='bool';
  else if(t==='Choice list'){f.type='sel';f.opts=lines(x.choices)}else if(t==='Master list'){f.type='sel';f.opts=[];f.pairs=()=>mRows(x.master_list).map(r=>[r[0],r[1]+' ('+r[0]+')']);if(x.multiple==='Yes')f.jpm=x.master_list}
  return f};
 // the active values of a master: [code, name], by name
 const mRows=m=>!m?[]:refRows(m).filter(r=>r[rk(m)]).map(r=>[String(r[rk(m)]),String(r[rn(m)]||r[rk(m)])]).sort((a,b)=>a[1].localeCompare(b[1]));
 // a kept code is shown by its name (an old text that is in no master value stays as it is)
 const mName=(m,v)=>String(v).split(',').map(c=>c.trim()).filter(Boolean).map(c=>{const r=(DB[m]||[]).find(y=>String(y[rk(m)])===c);return r&&r[rn(m)]?r[rn(m)]:c}).join(', ');
 // several values: check boxes that fill one hidden field (codes, comma separated), as the server keeps them
 const _inp196=inp;inp=function(f,v,err){if(!f||!f.jpm)return _inp196.apply(this,arguments);v=v==null?'':String(v);const id='f_'+f.k,sel=v.split(',').map(c=>c.trim()).filter(Boolean),o=mRows(f.jpm);
  sel.filter(c=>!o.some(x=>x[0]===c)).forEach(c=>o.unshift([c,c]));
  return '<label class="lbl full" for="'+id+'"><span>'+esc(en(f.l))+'</span><input type="hidden" id="'+id+'" name="'+esc(f.k)+'" value="'+esc(sel.join(','))+'">'+
   '<div class="cks" role="group" aria-label="'+esc(en(f.l))+'" style="max-height:180px;overflow:auto">'+o.map(x=>'<label><input type="checkbox" data-jpm196="'+esc(f.k)+'" value="'+esc(x[0])+'"'+(sel.includes(x[0])?' checked':'')+'> '+esc(x[1])+'</label>').join('')+'</div>'+
   (err?'<span class="err" id="'+id+'_e">'+err+'</span>':'')+'</label>'};
 document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.jpm196)return;const k=el.dataset.jpm196,fm=el.closest('form')||document,h=fm.querySelector('#f_'+CSS.escape(k));if(!h)return;
  h.value=[...fm.querySelectorAll('input[data-jpm196="'+CSS.escape(k)+'"]:checked')].map(x=>x.value).join(',')});
 const status=r=>{const L=list(),v=vals(r),n=L.filter(x=>String(v[x.kode]==null?'':v[x.kode]).trim()!=='').length;return !L.length||!n?'Not set':n===L.length?'Complete':'Partial'};
 const live=r=>{Object.defineProperty(r,'jp_status',{configurable:true,enumerable:true,get(){return status(r)},set(){}});return r};
 window.jpCriteria196={list,vals,status};

 const c=CFG[POS];if(!c)return;
 const base=c.F.filter(f=>!OLD.includes(f.k)&&!f.jpc),sec0=c.sec||{};
 Object.defineProperty(c,'F',{configurable:true,enumerable:true,get(){return base.concat(list().map(field))},set(v){base.length=0;(v||[]).filter(f=>!f.jpc&&!OLD.includes(f.k)).forEach(f=>base.push(f))}});
 Object.defineProperty(c,'sec',{configurable:true,enumerable:true,get(){const s=Object.assign({},sec0),seen={};list().forEach(x=>{if(!seen[x.section]){seen[x.section]=1;s['jpc_'+x.kode]=esc(x.section)}});return s},set(v){Object.assign(sec0,v||{})}});
 const _fieldVal196=fieldVal;fieldVal=function(f,r){if(f&&f.jpc){const v=vals(r)[f.jpc];return v==null?'':v}return _fieldVal196.apply(this,arguments)};
 // the form values go into "criteria"; a value of an inactive criteria stays as it was
 const calc0=c.calc;c.calc=r=>{if(Object.keys(r).some(k=>k.slice(0,4)==='jpc_')){const o=vals(r);list().forEach(x=>{const k='jpc_'+x.kode;if(k in r)o[x.kode]=r[k]==null?'':String(r[k])});
   Object.keys(r).forEach(k=>{if(k.slice(0,4)==='jpc_')delete r[k]});r.criteria=JSON.stringify(o)}
  if(calc0)try{calc0(r)}catch(x){}live(r)};
 const _srvMaster196=srvMaster;srvMaster=function(route){const r=_srvMaster196.apply(this,arguments);return route===POS?live(r):r};
 // the server names a wrong value "criteria.CODE": it is shown under that field
 const _srvSend196=srvSend;srvSend=async function(route){try{return await _srvSend196.apply(this,arguments)}catch(e){if(route===POS&&e&&e.errors)Object.keys(e.errors).forEach(k=>{if(k.slice(0,9)==='criteria.')e.errors['jpc_'+k.slice(9)]=e.errors[k]});throw e}};

 /* 3. the Job Profile window (Edit job profile opens the form) and the Job Title page */
 const shown=(x,v)=>{v=v==null?'':String(v);if(v.trim()==='')return '<span class="mut">—</span>';if(x.input_type==='Master list'&&x.master_list)v=mName(x.master_list,v);return x.input_type==='Long Text'?esc(v).replace(/\n/g,'<br>'):esc(v)+(x.unit?' '+esc(x.unit):'')};
 const bySec=p=>{const v=vals(p),out=[];list().forEach(x=>{let s=out.find(y=>y[0]===x.section);if(!s)out.push(s=[x.section,[]]);s[1].push([x,v[x.kode]])});return out};
 const none='<p class="mut small" style="margin:0">No job profile criteria are set up yet (Job Title Design › Job Profile Criteria).</p>';
 jobProfileHtml=function(p){if(!p)return '<p class="mut">Job title not found in the master.</p>';const S_=bySec(p);
  return '<div class="jp"><div class="row" style="gap:6px;margin-bottom:10px"><span class="chip">'+esc(p.kode)+'</span><span class="chip">'+esc(p.nama_tingkat_jabatan||'Job level not set')+'</span></div>'+
   (S_.length?S_.map(s=>'<h3>'+esc(s[0])+'</h3><dl class="kv">'+s[1].map(([x,v])=>'<dt>'+esc(x.nama)+'</dt><dd>'+shown(x,v)+'</dd>').join('')+'</dl>').join(''):none)+'</div>'};
 jtDetail37=function(route,p){const P=pst(route),S_=bySec(p),tabs=S_.map(s=>s[0]);if(!tabs.includes(P.jtt))P.jtt=tabs[0]||'';const tab=P.jtt,orgs=[...new Set((DB['/trn_posisi']||[]).filter(x=>x.kode_posisi===p.kode).map(x=>x.kode_department))];
  const s=S_.find(y=>y[0]===tab),body=!s?none:'<dl class="kv">'+s[1].map(([x,v])=>'<dt>'+esc(x.nama)+'</dt><dd>'+(x.input_type==='Long Text'&&String(v||'').trim()?'<div style="white-space:pre-wrap">'+esc(v)+'</div>':shown(x,v))+'</dd>').join('')+'</dl>';
  return '<div class="row jb" style="margin-bottom:12px"><button class="btn" data-act="jtback37" data-r="'+route+'">'+ic('left',16)+'Back to list</button>'+B('Edit','bwsedit',{i:'edit',id:p.id,r:POS})+'</div>'+
   card(p.nama,p.kode+' · parent '+(nmOf(POS,p.kode_parent)||'—')+' · level '+lvlName37(p.level_start||p.kode_tingkat_jabatan)+(p.level_end?' to '+lvlName37(p.level_end):'')+' · in '+orgs.length+' organization(s)',
    '<div style="padding:12px 16px">'+(tabs.length?'<div class="seg" style="margin-bottom:12px">'+tabs.map(t=>'<button class="'+(tab===t?'on':'')+'" data-act="jttab37" data-r="'+route+'" data-id="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>':'')+body+'</div>')};
})();
