/* ===== Findings A5-21..A5-35 (the user, 19-12-2026): PPh masters and PPh-21 Employee Define =====
 * MPICK (A5-22): the shared Add Member picker. Three steps, Company -> Location -> Employment Type (or Job Level), each a
 *   search box and a checklist (not one long list of ticks). Used by PPh 21 Template › Members and KPP Master; other member
 *   screens use it the same way:
 *     MPICK.open({t:'Add Member · X', sub:'…', steps:MPICK.std({loc:'Payroll Location', last:'typ'}), done:sel=>{…}})
 *   sel = {co:[codes], loc:[codes], typ:[codes]|lvl:[codes]}; an empty list of a step with any:true means "any".
 *   MPICK.combos(sel,['co','loc','typ']) gives one row per company × location of that company × type ({co,loc,typ}; '' = any).
 *   A step is {k, l (label), rows:sel=>[[code,label]], any:bool}; MPICK.co(), MPICK.loc(cos), MPICK.typ(), MPICK.lvl() give the rows.
 * A5-21: PPh 21 Template › Members = rows of company + payroll location + employment type (setting pphTplMem, the server checks it).
 * A5-23/24: KPP Master › Company · Location · Level: the company is searched, the KPPs of the company are listed; Edit adds a
 *   member with the picker. A5-25/28: Company NPWP without ID NPWP; responsible person from the Employee ID or typed.
 * A5-26/27: PTKP Master (/tipe_ptkp) and TER Category per PTKP (/ptkp_ter); the old PTKP menu is PTKP / Taxpayer Configuration.
 * A5-29/30/33: PPh-21 Employee Define: KPP by name, PPh template and KPP from the mappings, PTKP / template locked after a
 *   processed payroll or Income Master (the server refuses it too). */
const MPICK=(()=>{
 const act=r=>refRows(r).filter(x=>(x.aktif||x.status||'Active')!=='Inactive');
 const lab=x=>[x.kode,x.kode+' · '+(x.nama||'')];
 const co=()=>act('/perusahaan').map(lab),typ=()=>act('/tipe_karyawan').map(lab),lvl=()=>act('/tingkat_jabatan').map(lab);
 /* the locations of the chosen companies (Company Detail = /detail_perusahaan); a company without links: every location */
 const loc=cos=>{const L=act('/lokasi'),D=DB['/detail_perusahaan']||[];if(SRV&&SRV.ready&&!SRV.loaded['/detail_perusahaan']&&!MPICK._ld){MPICK._ld=1;srvLoad('/detail_perusahaan').then(()=>{if(S.modal&&S.modal.k==='mpick')render()},()=>{})}
  if(!cos||!cos.length||!D.length)return L.map(lab);const on=new Set(),free=cos.some(c=>!D.some(d=>d.kode_perusahaan===c));
  D.forEach(d=>{if(cos.includes(d.kode_perusahaan))on.add(d.kode_lokasi)});return (free?L:L.filter(x=>on.has(x.kode))).map(lab)};
 const std=o=>{o=o||{};const last=o.last||'typ';return [{k:'co',l:'Company',rows:()=>co()},{k:'loc',l:o.loc||'Location',rows:s=>loc(s.co),any:true},
  last==='lvl'?{k:'lvl',l:'Job Level',rows:()=>lvl(),any:true}:{k:'typ',l:'Employment Type',rows:()=>typ(),any:true}]};
 const open=o=>{const sel={};o.steps.forEach(s=>sel[s.k]=((o.pre||{})[s.k]||[]).slice());openModal({k:'mpick',w:640,o,i:0,sel,q:''})};
 const combos=(sel,keys)=>{const D=DB['/detail_perusahaan']||[],out=[];const [a,b,c]=keys;
  (sel[a]||[]).forEach(x=>{const own=new Set(D.filter(d=>d.kode_perusahaan===x).map(d=>d.kode_lokasi));const L=(sel[b]||[]).length?(own.size?sel[b].filter(l=>own.has(l)):sel[b]):[''];
   (L.length?L:[]).forEach(y=>((sel[c]||[]).length?sel[c]:['']).forEach(z=>out.push({[a]:x,[b]:y,[c]:z})))});return out};
 return {open,combos,std,co,loc,typ,lvl};
})();
{
 /* ---------- the picker dialog ---------- */
 const mpBody=M=>{const st=M.o.steps[M.i],R=st.rows(M.sel),on=new Set(M.sel[st.k]),q=(M.q||'').toLowerCase();
  const list=R.map(x=>'<label data-mpt="'+esc(x[1].toLowerCase())+'"'+(q&&!x[1].toLowerCase().includes(q)?' style="display:none"':'')+'><input type="checkbox" data-chg="mpk" value="'+esc(x[0])+'"'+(on.has(x[0])?' checked':'')+'> '+esc(x[1])+'</label>').join('');
  const steps=M.o.steps.map((s,i)=>'<span class="chip"'+(i===M.i?' style="background:var(--pb,#E0E7FF);font-weight:600"':'')+'>'+(i+1)+'. '+esc(s.l)+((M.sel[s.k]||[]).length?' ('+M.sel[s.k].length+')':s.any&&i<M.i?' (any)':'')+'</span>').join(' › ');
  return '<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(M.o.t||'Add Member')+'</h2>'+(M.o.sub?'<p class="mut small" style="margin:4px 0 8px">'+esc(M.o.sub)+'</p>':'')+
   '<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 10px">'+steps+'</div>'+
   '<div class="row" style="gap:8px;align-items:center;margin-bottom:8px"><div class="sin" style="flex:1">'+ic('srch',16)+'<input id="mpkq" placeholder="Search '+esc(st.l.toLowerCase())+' code or name" value="'+esc(M.q||'')+'" aria-label="Search"></div>'+
   B('Tick shown','mpkall',{sm:1})+B('Untick all','mpknone',{sm:1})+'</div>'+
   '<div class="mut small" style="margin-bottom:6px">'+on.size+' of '+R.length+' ticked'+(st.any?' · none ticked = any '+esc(st.l.toLowerCase()):'')+'</div>'+
   '<div class="cks" style="max-height:340px;overflow:auto;display:grid;grid-template-columns:1fr;gap:2px">'+(list||'<span class="mut">Nothing to choose.</span>')+'</div>'+
   (M.err?'<div class="err small" role="alert" style="margin-top:8px">'+esc(M.err)+'</div>':'')};
 const mpFoot=M=>B('Cancel','mclose')+(M.i>0?B('Back','mpkback',{i:'left'}):'')+(M.i<M.o.steps.length-1?B('Next','mpknext',{p:1,i:'right'}):B(M.o.ok||'Add','mpkdone',{p:1,i:'check'}));
 const _mh=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='mpick')return _mh.apply(this,arguments);
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+(M.w||640)+'px,100%)"><div class="mh">'+mpBody(M)+'</div><div class="mf">'+mpFoot(M)+'</div></div></div>'};
 CHG.mpk=el=>{const M=S.modal;if(!M||M.k!=='mpick')return;const k=M.o.steps[M.i].k,s=new Set(M.sel[k]);el.checked?s.add(el.value):s.delete(el.value);M.sel[k]=[...s];M.err=''};
 document.addEventListener('input',e=>{const el=e.target;if(!el||el.id!=='mpkq'||!S.modal||S.modal.k!=='mpick')return;const q=el.value.toLowerCase();S.modal.q=el.value;
  document.querySelectorAll('[data-mpt]').forEach(l=>{l.style.display=!q||l.dataset.mpt.includes(q)?'':'none'})});
 const shown=()=>[...document.querySelectorAll('[data-mpt]')].filter(l=>l.style.display!=='none').map(l=>l.querySelector('input').value);
 ACT.mpkall=()=>{const M=S.modal,k=M.o.steps[M.i].k;M.sel[k]=[...new Set(M.sel[k].concat(shown()))];render()};
 ACT.mpknone=()=>{const M=S.modal;M.sel[M.o.steps[M.i].k]=[];render()};
 const ok=M=>{const st=M.o.steps[M.i];if(!st.any&&!(M.sel[st.k]||[]).length){M.err='Tick at least one '+st.l.toLowerCase()+'.';render();return false}
  /* a later step keeps only what is still offered (e.g. locations of the chosen companies) */
  return true};
 ACT.mpknext=()=>{const M=S.modal;if(!ok(M))return;M.i++;M.q='';const st=M.o.steps[M.i],R=new Set(st.rows(M.sel).map(x=>x[0]));M.sel[st.k]=(M.sel[st.k]||[]).filter(c=>R.has(c));render()};
 ACT.mpkback=()=>{const M=S.modal;M.i--;M.q='';M.err='';render()};
 ACT.mpkdone=()=>{const M=S.modal;if(!ok(M))return;const sel=M.sel,done=M.o.done;S.modal=null;render();done&&done(sel)};

 /* ---------- A5-21: PPh 21 Template › Members (company + payroll location + employment type) ---------- */
 const PT='/pph_template',KEY='pphTplMem',PER=50;
 XSET[PT]=[KEY];
 const rows=()=>DB[KEY]=Array.isArray(DB[KEY])?DB[KEY]:[];
 const one=v=>(Array.isArray(v)?v:[]).join(', ');
 const nm=(r,c)=>c?c+(nmOf(r,c)?' · '+nmOf(r,c):''):'<any>';
 const comboKey=m=>[(m.co||[])[0]||'',(m.ploc||[])[0]||'',(m.typ||[])[0]||''].join('|');
 const ptCard=route=>{const st=xSetLoad(PT);if(st==='wait')return '<div class="mut" style="padding:12px">Loading the members…</div>';if(st==='err')return '<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>';
  const P=pst(route),T=(DB[PT]||[]).filter(t=>(t.aktif||t.status||'Active')!=='Inactive');if(!T.length)return '<div class="mut">No PPh 21 template yet.</div>';
  const key=t=>t.kode||t.nama,sel=T.some(t=>key(t)===P.pak)?P.pak:key(T[0]);P.pak=sel;const t=T.find(x=>key(x)===sel)||{},ed=canBtn(PT,'Edit'),q=(P.paq||'').toLowerCase();
  P.pax=P.pax||new Set();
  const mine=rows().map((m,i)=>[m,i]).filter(([m])=>m.tpl===sel).filter(([m])=>!q||[nm('/perusahaan',(m.co||[])[0]),nm('/lokasi',(m.ploc||[])[0]),nm('/tipe_karyawan',(m.typ||[])[0])].join(' ').toLowerCase().includes(q))
   .sort((a,b)=>comboKey(a[0]).localeCompare(comboKey(b[0])));
  const pages=Math.max(1,Math.ceil(mine.length/PER));P.pap=Math.min(Math.max(1,+P.pap||1),pages);const at=(P.pap-1)*PER;
  const old=String(t.companies||'').split(',').map(s=>s.trim()).filter(Boolean),allMine=rows().filter(m=>m.tpl===sel).length;
  const pick='<label class="row small" style="gap:6px"><b>Template</b><select data-chg="pa241sel" data-keep>'+T.map(x=>'<option value="'+esc(key(x))+'"'+(key(x)===sel?' selected':'')+'>'+esc(key(x)+' · '+(x.nama||''))+'</option>').join('')+'</select></label>';
  const bar='<div class="tbar"><div class="sin">'+ic('srch',16)+'<input data-chg="pa241q" value="'+esc(P.paq||'')+'" placeholder="Search company, location or type"></div>'+
   (ed?B('Add Member','pa241add',{sm:1,p:1,i:'plus'})+B('Remove ticked','pa241del',{sm:1,i:'trash',dis:!P.pax.size})+B('Save members','pa241save',{sm:1,i:'check'}):'')+
   '<span class="mut small">'+mine.length+' row(s)'+(pages>1?' · page '+P.pap+' of '+pages:'')+'</span>'+(pages>1?B('Previous','pa241pg',{sm:1,id:P.pap-1,dis:P.pap<=1})+B('Next','pa241pg',{sm:1,id:P.pap+1,dis:P.pap>=pages}):'')+'</div>';
  const tb=xTable([[ed?'':'#'],['Company'],['Payroll Location'],['Employment Type']],mine.slice(at,at+PER).map(([m,i],n)=>'<tr><td>'+(ed?'<input type="checkbox" data-chg="pa241x" value="'+i+'"'+(P.pax.has(i)?' checked':'')+' aria-label="Tick">':(at+n+1))+'</td><td>'+esc(nm('/perusahaan',(m.co||[])[0]))+'</td><td>'+esc(nm('/lokasi',(m.ploc||[])[0]))+'</td><td>'+esc(nm('/tipe_karyawan',(m.typ||[])[0]))+'</td></tr>'),
   q?'No member matches.':'No member yet. Add Member: choose companies, then payroll locations, then employment types.');
  const note=!allMine&&old.length?'<div class="banner" style="margin:12px 16px">This template has no member rows yet; it still serves '+old.length+' company(ies) by company only (members of 11-12-2026). A company that has member rows uses them.</div>':'';
  return card('Members of '+(t.nama||sel),'Company + Payroll Location + Employment Type (as the old HRIS) · '+allMine+' row(s) · New Employee and PCN take the template of the row that matches the most; <any> = every location or type; another template for one employee is a C&B Diary exception',note+bar+tb,pick)};
 CHG.pa241sel=el=>{const P=pst(PT);P.pak=el.value;P.pap=1;P.pax=new Set()};
 CHG.pa241q=el=>{const P=pst(PT);P.paq=el.value;P.pap=1};
 CHG.pa241x=el=>{const P=pst(PT);P.pax=P.pax||new Set();el.checked?P.pax.add(+el.value):P.pax.delete(+el.value)};
 ACT.pa241pg=id=>{pst(PT).pap=+id;render()};
 ACT.pa241del=()=>{const P=pst(PT);if(!P.pax||!P.pax.size)return;const n=P.pax.size;DB[KEY]=rows().filter((m,i)=>!P.pax.has(i));P.pax=new Set();render();toast(n+' row(s) removed. Save members to keep it.')};
 ACT.pa241add=()=>{const P=pst(PT),sel=P.pak;MPICK.open({t:'Add Member · '+sel,sub:'Choose the companies, then their payroll locations (none = any), then the employment types (none = any).',steps:MPICK.std({loc:'Payroll Location'}),
  done:s=>{const C=MPICK.combos(s,['co','loc','typ']),have={};rows().forEach(m=>have[comboKey(m)]=m.tpl);let n=0;const other=[];
   C.forEach(c=>{const m={tpl:sel,co:[c.co],ploc:c.loc?[c.loc]:[],typ:c.typ?[c.typ]:[]},k=comboKey(m);if(have[k]){if(have[k]!==sel)other.push(c.co+(c.loc?'/'+c.loc:'')+(c.typ?'/'+c.typ:'')+' ('+have[k]+')');return}have[k]=sel;rows().push(m);n++});
   render();toast(n+' member row(s) added'+(other.length?'; already in another template: '+other.slice(0,5).join(', ')+(other.length>5?' …':''):'')+'. Save members to keep it.',other.length?'err':undefined)}})};
 ACT.pa241save=()=>{save();render()};
 /* the card of 172 (companies only) is replaced by this one */
 const _pg=page;page=function(){const h=_pg.apply(this,arguments),r=S.v;if(r!==PT||S.drawer||typeof h!=='string')return h;
  const a=h.indexOf('data-chg="pm172sel"');if(a<0)return h;const b=h.lastIndexOf('<div style="margin-top:16px">',a);if(b<0)return h;return h.slice(0,b)+'<div style="margin-top:16px">'+ptCard(r)+'</div>'};

 /* ---------- A5-23/24: KPP Master › Company · Location · Level ---------- */
 const KP='/kpp';
 const _k=V.kpp37;if(_k)V.kpp37=function(route){let h=_k.apply(this,arguments);const P=pst(route);if((P.kt||'mst')!=='mem'||typeof h!=='string')return h;
  const CO=refRows('/perusahaan'),co=P.kco&&CO.some(c=>c.kode===P.kco)?P.kco:(CO[0]&&CO[0].kode)||'';
  /* the company is searched (type a code or a name) in place of a drop-down of 100+ companies */
  h=h.replace(/<label class="row small" style="gap:6px">Company<select data-chg="kmco">[\s\S]*?<\/select><\/label>/,()=>'<label class="row small" style="gap:6px">Company<input list="km241" data-chg="km241" value="'+esc(co?co+' · '+(nmOf('/perusahaan',co)||''):'')+'" placeholder="Search company code or name" style="width:280px" aria-label="Company"><datalist id="km241">'+CO.map(c=>'<option value="'+esc(c.kode+' · '+(c.nama||''))+'">').join('')+'</datalist></label>');
  /* the KPPs of the company */
  const M=Array.isArray(DB.kppMem)?DB.kppMem:[],K={};M.forEach(m=>{if(!(m.co||[]).length||(m.co||[]).includes(co))K[m.kpp]=(K[m.kpp]||0)+1});
  const ks=Object.keys(K).sort(),sum='<div class="tbar" style="flex-wrap:wrap;gap:6px"><b>KPPs of '+esc(co)+'</b>'+(ks.length?ks.map(k=>'<span class="chip">'+esc(k+' · '+(nmOf(KP,k)||''))+' ('+K[k]+' combination'+(K[k]>1?'s':'')+')</span>').join(''):'<span class="mut small">none</span>')+'</div>';
  h=h.replace('<section class="card" style="overflow:hidden;margin-bottom:14px"><div class="tbar"><b>Member List</b>',m=>'<section class="card" style="overflow:hidden;margin-bottom:14px">'+sum+'<div class="tbar"><b>Member List</b>');
  /* Edit: a member is added with the picker (Company -> Location -> Job Level) */
  if(P.__ed)h=h.replace(/(<button[^>]*data-act="kpm59add"[^>]*>[\s\S]*?<\/button>)/,m=>B('Add member (Company › Location › Job Level)','kp241add',{sm:1,p:1,i:'plus'})+m);
  return h};
 CHG.km241=el=>{const v=String(el.value||''),c=v.split(' · ')[0].trim(),hit=refRows('/perusahaan').find(x=>x.kode===c)||refRows('/perusahaan').find(x=>(x.nama||'').toLowerCase()===v.toLowerCase());if(hit)pst(KP).kco=hit.kode};
 ACT.kp241add=()=>{const P=pst(KP),kpp=P.kk;if(!kpp)return;MPICK.open({t:'Add Member · KPP '+kpp+' · '+(nmOf(KP,kpp)||''),sub:'Choose the companies, their work locations (none = any) and the job levels (none = any). They become one combination of this KPP.',steps:MPICK.std({loc:'Work Location',last:'lvl'}),
  done:s=>{DB.kppMem=Array.isArray(DB.kppMem)?DB.kppMem:[];DB.kppMem.push({kpp,co:s.co.slice(),loc:s.loc.slice(),ploc:[],lvl:s.lvl.slice()});render();toast('Combination added. Save to keep it.')}})};

 /* ---------- A5-25/28: Company NPWP ---------- */
 const NP='/npwp_perusahaan';
 {const c=CFG[NP];if(c){c.F=c.F.filter(f=>f.k!=='id_npwp');const L={nik_penganggung_jawab:'Responsible Person Employee ID (filled: the name and NPWP come from the employee)',nama_penganggung_jawab:'Responsible Person Name',npwp_penanggung_jawab:'Responsible Person NPWP'};
  if(!c.F.some(f=>f.k==='npwp_penanggung_jawab'))c.F=c.F.concat(pform('Responsible Person NPWP#npwp_penanggung_jawab'));
  c.F.forEach(f=>{if(L[f.k]){f.l=L[f.k];f.req=false}if(f.k==='registration_date')f.l='Registration Date'});
  c.C=c.C.filter(x=>x.k!=='id_npwp');if(!c.C.some(x=>x.k==='npwp_penanggung_jawab')){const i=c.C.findIndex(x=>x.k==='nama_penganggung_jawab');c.C.splice(i+1,0,{k:'npwp_penanggung_jawab',l:'Responsible Person NPWP'})}
  c.C.forEach(x=>{if(x.k==='nik_penganggung_jawab')x.l='Responsible Person Employee ID';if(x.k==='nama_penganggung_jawab')x.l='Responsible Person'});c.dk=c.C.map(x=>x.k).filter(k=>!AUTOK.includes(k));c._D=null}}
 const npEmp=nik=>nik?(DB[SRVPDC]||[]).find(e=>String(e.nik)===String(nik).trim()):null;
 const npFix=()=>{const n=document.getElementById('f_nik_penganggung_jawab');if(!n)return;const e=npEmp(n.value),nm=document.getElementById('f_nama_penganggung_jawab'),np=document.getElementById('f_npwp_penanggung_jawab'),v=String(n.value||'').trim();
  [nm,np].forEach(x=>{if(x){x.readOnly=!!v;x.style.background=v?'var(--bg2,#F1F5F9)':''}});
  if(nm&&v)nm.value=e?e.nama:'';if(np&&v){np.value='';np.placeholder=e?(e.npwp?'From the employee: '+e.npwp:'The employee has no NPWP: fill it in Personal Data Center'):'Employee ID not found'}else if(np)np.placeholder='15 or 16 digits'};
 const _dh=drawerHtml;drawerHtml=function(){const h=_dh.apply(this,arguments);if(S.drawer&&S.drawer.r===NP)setTimeout(npFix,0);return h};
 document.addEventListener('input',e=>{if(e.target&&e.target.id==='f_nik_penganggung_jawab')npFix()});
 const _val=validate;validate=function(route,vals){const E=_val.apply(this,arguments)||{};if(route!==NP||!vals)return E;
  if(!String(vals.nik_penganggung_jawab||'').trim()){if(!String(vals.nama_penganggung_jawab||'').trim())E.nama_penganggung_jawab='Type the name (no Employee ID).';
   const n=String(vals.npwp_penanggung_jawab||'').replace(/[.\-\s]/g,'');if(!/^•/.test(n)&&n!==''&&!/^\d{15,16}$/.test(n))E.npwp_penanggung_jawab='The NPWP has 15 or 16 digits.'}
  else if(!npEmp(vals.nik_penganggung_jawab))E.nik_penganggung_jawab='This Employee ID is not found.';return E};

 /* ---------- A5-26/27: PTKP Master, TER Category per PTKP; the old PTKP menu is the taxpayer configuration ---------- */
 const TP='/tipe_ptkp',TT='/ptkp_ter',PK='/ptkp';
 L(TP,{ti:'PTKP Master',su:'The PTKP statuses (as mst_tipe_ptkp of the old HRIS): the choices of PTKP in PPh-21 Employee Define, PTKP Changes and New Employee.',add:'Add PTKP',q:'Search PTKP...',st:1,c:'Code#kode|Name#nama|Created|Updated',f:'Code*#kode|Name*#nama',rk:'kode',rn:'nama',key:'kode'});
 L(TT,{ti:'TER Category per PTKP',su:'The TER category of each PTKP status (as trn_ptkp_ter of the old HRIS). The monthly PPh 21 (TER) takes the rate table of this category.',add:'Add Mapping',q:'Search PTKP...',st:1,c:'PTKP#kode_ptkp|TER Category#kode_ter|Created|Updated',f:'PTKP*:ref='+TP+'>kode_ptkp|TER Category*#kode_ter:sel=TER A,TER B,TER C',rk:'kode_ptkp',key:'kode_ptkp'});
 if(CFG[PK]){CFG[PK].ti='PTKP / Taxpayer Configuration';CFG[PK].su='The PTKP amounts per year: taxpayer, married and per dependent. The PTKP statuses are in PTKP Master.'}
 (function(){const p=IDX[PK];if(!p)return;const n=p[p.length-1],grp=p[p.length-2];n.l='PTKP / Taxpayer Configuration';
  [[TP,'PTKP Master'],[TT,'TER Category per PTKP']].forEach(([r,l],j)=>{if(grp.k.some(x=>x.r===r))return;const nn=N(l,r);nn.top=p[0];const at=grp.k.indexOf(n);grp.k.splice(at+1+j,0,nn);IDX[r]=p.slice(0,-1).concat([nn]);IDX_R[r]=nn;if(typeof LEAVES!=='undefined')LEAVES.push(nn)})})();
 /* the PTKP choices come from PTKP Master once it has rows */
 const ptkpCodes=()=>refRows(TP).map(x=>x.kode).filter(Boolean);

 /* ---------- A5-29/30/33: PPh-21 Employee Define ---------- */
 const pmfField=(fs,k)=>fs.split('|').filter(x=>x.split(':')[0].split('#')[1]!==k).join('|');
 /* the form may open after a read of the waiting change: wait for it (at most 5 s) */
 const waitForm=async nik=>{for(let i=0;i<25;i++){const M=S.modal;if(M&&M.act==='xedsave'&&M.ctx&&M.ctx.nik===nik)return M;await new Promise(r=>setTimeout(r,200))}return null};
 const _open=ACT.xedopen;ACT.xedopen=function(nik){const ret=_open.apply(this,arguments),e=empBy(nik);if(!e)return ret;const cur=xp(XED).cur||{},has=k=>!!(cur[k]||{})[nik];
  Promise.all([waitForm(nik),sapi('GET','employees/'+e.id+'/records/PPH_TEMPLATE/mapping')]).then(([M,m])=>{if(!M||S.modal!==M||M.ctx.inactive)return;const add=[];
   /* A5-30: a value already registered is locked; a missing one can still be registered */
   if(m.locked){M.ctx.locked=1;if(has('PTKP'))M.fs=pmfField(M.fs,'ptkp');if(has('PPH_TEMPLATE'))M.fs=pmfField(M.fs,'pph_template');add.push('<span class="err">'+esc(m.locked)+'</span>')}
   if(!has('PPH_TEMPLATE')&&m.code){M.vals=Object.assign({},M.vals,{pph_template:m.code});add.push('<b>PPh Method:</b> '+esc(xEdName('PPH_TEMPLATE',m.code))+' (from PPh 21 Template › Members)')}
   if(!has('KPP')&&m.kpp){M.ctx.kpp=m.kpp;add.push('<b>KPP to register:</b> '+esc(xEdName('KPP',m.kpp))+' (from KPP Master › Members)')}
   if(m.message&&(!has('PPH_TEMPLATE')||!has('KPP')))add.push('<span class="err">'+esc(m.message)+'</span>');
   if(add.length){M.sub=add.join('<br>')+'<br>'+(M.sub||'');render()}}).catch(()=>{})};
 const _ok=PMOK.xedsave;PMOK.xedsave=function(o,M){const nik=M.ctx.nik,cur=xp(XED).cur||{};
  if(M.ctx.locked){const k={};if((cur.PTKP||{})[nik])k.ptkp=cur.PTKP[nik].code;if((cur.PPH_TEMPLATE||{})[nik])k.pph_template=cur.PPH_TEMPLATE[nik].code;o=Object.assign({},o,k)}
  const r=_ok.call(this,o,M);
  /* the KPP of the mapping for an employee without KPP (A5-33): its own change, after the form passed its checks */
  if(M.ctx.kpp&&!M.err&&!(cur.KPP||{})[nik]){const e=empBy(nik);sapi('POST','employees/'+e.id+'/records/KPP',{data:{code:M.ctx.kpp,effective_from:o.pph_start||o.start||TODAY}}).then(()=>toast('KPP '+M.ctx.kpp+' registered: waiting for approval in Personal Data Change.'),x=>toast(esc(x.message||'The KPP was not saved.'),'err'))}
  return r};
}
