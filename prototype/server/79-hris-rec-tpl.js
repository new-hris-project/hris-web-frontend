/* ===== Recruitment · Configuration: Interview Template and MCU Template, as in the old recruitment app (the user, 08-12-2026) =====
   Old app: recruitment_setup/widgets/dialog_form_interview_template.dart and dialog_form_mcu_template.dart. The list is the master
   list of 77; the template opens as an editor page with the tabs of the old dialog (HRIS shows one modal at a time, and the pickers
   are modals). Data: /interview-template and /mcu-template of the recruitment portal. */
{const IT='/recruitment_config/process_template',MT='/recruitment_config/mcu_template';
 const names=a=>(a||[]).map(x=>x.nama||x.nik||x.kode||x).filter(Boolean).join(', ');
 const yes=x=>recTone(recYes(x.is_default)?'Yes':'No',recYes(x.is_default)?'c-in':'');
 const asg=p=>({kode:String(p.kode),nama:[(p.posisi||{}).nama,(p.department||{}).nama].filter(Boolean).join(' · ')});
 const asr=r=>({kode:String(r.nik),nama:r.nama||''});
 const alab=a=>a.nama?a.kode+' · '+a.nama:a.kode;
 RMS[IT]={api:'interview-template',l:'Interview Template',sub:'Interview criteria and scoring rules per PTK or recruiter, plus the default',noStatus:1,key:'id',
  use:'When an interviewer is added, they get the template of the PTK slot (or the default template) as an empty score sheet.',
  delMsg:n=>'Are you sure you want to delete "'+n+'"?<br><br>Interview sessions keep the criteria already pre-filled.',
  f:[['code','ID',{gen:1,api:'id'}],['name','Template',{api:'nama'}],['scale','Scale',{fmt:x=>esc((x.skor_min??'-')+'–'+(x.skor_max??'-'))}],
   ['ptk','PTK',{fmt:x=>esc((x.ptk||[]).map(p=>p.kode||p).join(', '))||'<span class="mut">—</span>'}],['recruiters','Recruiters',{fmt:x=>esc(names(x.recruiters))||'<span class="mut">—</span>'}],
   ['criteria_count','Criteria',{fmt:x=>esc(String(x.jumlah_kriteria??0))}],['is_default','Default',{fmt:yes}]]};
 RMS[MT]={api:'mcu-template',l:'MCU Template',sub:'Examinations on the MCU cover letter per PTK or recruiter, plus the default',noStatus:1,key:'id',
  use:"The MCU cover letter lists the examinations of the PTK's template, else of its recruiter, else the default. An examination with an age limit is listed only for an older candidate.",
  delMsg:n=>'Delete "'+n+'"?<br><br>The default template cannot be deleted. Its PTKs and recruiters then use the default.',
  f:[['code','ID',{gen:1,api:'id'}],['name','Template',{api:'nama'}],['ptk','PTK',{fmt:x=>esc((x.ptk||[]).map(p=>p.kode||p).join(', '))||'<span class="mut">—</span>'}],
   ['recruiters','Recruiters',{fmt:x=>esc(names(x.recruiters))||'<span class="mut">—</span>'}],['items_count','Examinations',{fmt:x=>esc(String(x.jumlah_item??0))}],['is_default','Default',{fmt:yes}]]};
 [IT,MT].forEach(r=>{LIVE.add(r);if(IDX_R[r])IDX_R[r].hid=0});

 /* ---------- the editor (one per page; E = xp(r).ed) ---------- */
 const blankIt=()=>({nama:'',is_default:false,skor_min:1,skor_max:4,panduan_skor:[],batas_lanjut:null,batas_pertimbangkan:null,min_karakter_catatan:0,kriteria:[],ptk:[],recruiters:[]});
 const blankMt=()=>({nama:'',is_default:false,items:[],ptk:[],recruiters:[]});
 const fromApi=(r,d)=>Object.assign(r===IT?blankIt():blankMt(),d,{ptk:(d.ptk||[]).map(p=>typeof p==='object'?asg(p):{kode:String(p),nama:''}),recruiters:(d.recruiters||[]).map(x=>typeof x==='object'?asr(x):{kode:String(x),nama:''})});
 const open=async(r,x)=>{const P=xp(r);P.ed={r,id:x?x.id:null,tab:r===IT?'scoring':'exams',d:null,err:''};openModal({k:'rectpl',r});
  if(!x){P.ed.d=r===IT?blankIt():blankMt();render();return}
  try{P.ed.d=fromApi(r,(await rpApi('GET',RMS[r].api+'/'+x.id)).data||{})}catch(e){P.ed=null;S.modal=null;toast(e.message,'err')}render()};
 RMS[IT].open=open;RMS[MT].open=open;
 const E=r=>xp(r).ed;
 /* what is typed is read from the page before anything else happens (tab, add, move, save) */
 const harvest=r=>{const e=E(r);if(!e||!e.d)return;const d=e.d,g=id=>document.getElementById(id);
  if(g('tp_nama'))d.nama=g('tp_nama').value;if(g('tp_def'))d.is_default=g('tp_def').checked;
  if(r===IT){if(g('tp_min'))d._min=g('tp_min').value;if(g('tp_max'))d._max=g('tp_max').value;if(g('tp_bl'))d._bl=g('tp_bl').value;if(g('tp_bp'))d._bp=g('tp_bp').value;if(g('tp_mk'))d._mk=g('tp_mk').value;
   document.querySelectorAll('[data-gs]').forEach(el=>{const s=+el.dataset.gs;d._g=d._g||{};d._g[s]=d._g[s]||{};d._g[s][el.dataset.gk]=el.value});
   document.querySelectorAll('[data-kb]').forEach(el=>{const k=d.kriteria.find(z=>String(z.id)===el.dataset.kb);if(k)k._b=el.value})}
  else document.querySelectorAll('[data-mi]').forEach(el=>{const it=d.items[+el.dataset.mi];if(it)it[el.dataset.mk==='n'?'nama':'_u']=el.value})};
 const num=(v,def)=>v===undefined?def:v;
 const scale=d=>{const mn=parseInt(num(d._min,d.skor_min),10),mx=parseInt(num(d._max,d.skor_max),10);return [mn,mx,Number.isInteger(mn)&&Number.isInteger(mx)&&mx>mn]};
 const guide=(d,s)=>{const g=(d._g||{})[s],o=(d.panduan_skor||[]).find(z=>+z.skor===s)||{};return {label:g&&g.l!==undefined?g.l:(o.label||''),deskripsi:g&&g.d!==undefined?g.d:(o.deskripsi||'')}};
 const inp=(id,label,v,o)=>{o=o||{};return '<label class="lbl" for="'+id+'"'+(o.full?' style="grid-column:1/-1"':'')+'><span>'+esc(label)+(o.req?' <span class="req" aria-hidden="true">*</span>':'')+'</span><input id="'+id+'" value="'+esc(v??'')+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.max?' maxlength="'+o.max+'"':'')+(o.num?' inputmode="decimal"':'')+'>'+(o.err?'<span class="err">'+esc(o.err)+'</span>':'')+'</label>'};
 const assigned=(r,d)=>{const L=(k,t,empty,rows)=>recHead(t+' ('+rows.length+')',B('Add','tpasg',{sm:1,i:'plus',id:r+'|'+k}))+
   (rows.length?'<div class="row" style="gap:8px;flex-wrap:wrap">'+rows.map((a,i)=>'<span class="rec-chip">'+esc(alab(a))+'<button type="button" aria-label="Remove '+esc(alab(a))+'" data-act="tpunasg" data-id="'+esc(r+'|'+k+'|'+i)+'">×</button></span>').join('')+'</div>':recNote(esc(empty)));
  return L('ptk','PTK',"No PTK. A PTK without its own template uses its recruiter's.",d.ptk)+L('recruiters','Recruiters','No recruiter. A recruiter without a template uses the default.',d.recruiters)+
   recNote('A PTK or recruiter already on another template moves to this one when saved.')};
 const itBody=(r,e)=>{const d=e.d,[mn,mx,ok]=scale(d);
  if(e.tab==='scoring'){const s=(v,lo,hi)=>{const n=parseInt(v,10);return Number.isInteger(n)&&n>=lo&&n<=hi?'':'Use '+lo+' to '+hi};
   return '<div class="fg">'+inp('tp_min','Lowest Score',num(d._min,d.skor_min),{req:1,num:1,err:e.chk?s(num(d._min,d.skor_min),0,20):''})+
    inp('tp_max','Highest Score',num(d._max,d.skor_max),{req:1,num:1,err:e.chk?(s(num(d._max,d.skor_max),1,20)||(ok?'':'Must be above the lowest score')):''})+
    inp('tp_bl','Suggest "Pass" when the average is above',num(d._bl,recNumTxt(d.batas_lanjut)),{ph:'Empty = no suggestion',num:1})+
    inp('tp_bp','Suggest "Keep In View" when the average is above',num(d._bp,recNumTxt(d.batas_pertimbangkan)),{ph:'Below both = "Not Pass"',num:1})+
    inp('tp_mk','Note length when the decision differs from the suggestion',num(d._mk,d.min_karakter_catatan),{req:1,num:1,ph:'Minimum characters'})+'</div>'+
    recHead('Scoring Guide')+(!ok?recNote('Set a valid scale first.'):recBox(Array.from({length:mx-mn+1},(_,i)=>mn+i).map((s,i)=>{const g=guide(d,s);
     return '<div class="row" style="gap:10px;align-items:flex-start;padding:6px 0'+(i?';border-top:1px solid var(--line)':'')+'"><b style="width:28px;padding-top:26px">'+s+'</b>'+
      '<label class="lbl" style="width:180px"><span>Label</span><input maxlength="50" data-gs="'+s+'" data-gk="l" value="'+esc(g.label)+'"></label>'+
      '<label class="lbl" style="flex:1"><span>Description</span><textarea rows="2" maxlength="1000" data-gs="'+s+'" data-gk="d">'+esc(g.deskripsi)+'</textarea></label></div>'}).join('')))}
  if(e.tab==='criteria')return recHead('Criteria ('+d.kriteria.length+')',B('Add Criterion','itkadd',{sm:1,i:'plus',id:r}))+
   recNote('Weight: how much a criterion counts in the average. Leave it empty to count it the same as the others. Interviewers do not see the weights.')+
   (d.kriteria.length?recBox(d.kriteria.map((k,i)=>'<div class="row" style="gap:10px;align-items:center;padding:8px 0'+(i?';border-top:1px solid var(--line)':'')+'"><span class="mut" style="width:22px">'+(i+1)+'</span>'+
     '<div style="flex:1"><b>'+esc(k.header+(k.subheader?' · '+k.subheader:''))+'</b>'+(k.aktif===false?' '+recTone('Inactive','c-ba'):'')+(k.deskripsi?'<div class="mut small">'+esc(k.deskripsi)+'</div>':'')+'</div>'+
     '<label class="lbl" style="width:110px"><span>Weight</span><input inputmode="decimal" placeholder="Same" data-kb="'+k.id+'" value="'+esc(k._b!==undefined?k._b:recNumTxt(k.bobot))+'"></label>'+
     B('↑','itkmv',{sm:1,id:r+'|'+i+'|-1',dis:i===0})+B('↓','itkmv',{sm:1,id:r+'|'+i+'|1',dis:i===d.kriteria.length-1})+B('Remove','itkrm',{sm:1,d:1,id:r+'|'+i})+'</div>').join('')):recNote('No criteria yet. Interviewers start with an empty score sheet.'));
  return assigned(r,d)};
 const mtBody=(r,e)=>{const d=e.d;
  if(e.tab==='exams')return recHead('Examinations ('+d.items.length+')',B('Add Examination','mtiadd',{sm:1,i:'plus',id:r}))+
   recNote('Only above age: the examination is listed only for a candidate older than this (e.g. EKG above 40). Leave it empty for every candidate.')+
   (d.items.length?recBox(d.items.map((it,i)=>'<div class="row" style="gap:10px;align-items:flex-end;padding:6px 0'+(i?';border-top:1px solid var(--line)':'')+'"><span class="mut" style="width:22px;padding-bottom:10px">'+(i+1)+'</span>'+
     '<label class="lbl" style="flex:1"><span>Examination <span class="req" aria-hidden="true">*</span></span><input maxlength="150" data-mi="'+i+'" data-mk="n" value="'+esc(it.nama||'')+'"></label>'+
     '<label class="lbl" style="width:140px"><span>Only above age</span><input inputmode="numeric" placeholder="All ages" data-mi="'+i+'" data-mk="u" value="'+esc(it._u!==undefined?it._u:(it.usia_di_atas??''))+'"></label>'+
     B('↑','mtimv',{sm:1,id:r+'|'+i+'|-1',dis:i===0})+B('↓','mtimv',{sm:1,id:r+'|'+i+'|1',dis:i===d.items.length-1})+B('Remove','mtirm',{sm:1,d:1,id:r+'|'+i})+'</div>').join('')):recNote('No examinations yet. The letter then lists none.'));
  return assigned(r,d)};
 const page=(r,P)=>{const e=P.ed,D=RMS[r],isIt=r===IT,title=e.id?D.l+' · '+e.id:'Add '+D.l;
  const head='<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(title)+'</h2><p class="mut small" style="margin:2px 0 14px">'+(isIt?'Criteria, scale and scoring rules, assigned to PTKs and recruiters':'Examinations on the MCU cover letter, assigned to PTKs and recruiters')+'</p>';
  if(!e.d)return head+'<div class="card empty">Loading…</div>';const d=e.d;
  const top='<div class="fg">'+inp('tp_nama','Template Name',d.nama,{req:1,max:100,err:e.chk&&!String(d.nama||'').trim()?'Template name is required':''})+
   '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px;padding-top:22px"><input type="checkbox" id="tp_def"'+(d.is_default?' checked':'')+'> Default Template</label>'+
   (!e.id?'<div class="lbl"><span>Copy From</span><div class="row" style="gap:8px;align-items:center">'+B(e.copyName?esc(e.copyName):'Choose a template…','tpcopy',{sm:1,i:'copy',id:r})+'</div></div>':'')+'</div>'+
   recNote(isIt?"An interviewer gets the template of the PTK, else of the PTK's recruiter, else the default. Changes apply to interviewers added from now on; interviewers already added keep theirs.":
    "The MCU cover letter lists the template of the PTK, else of the PTK's recruiter, else the default. Letters read the template when they are generated, so changes apply to the next letter.");
  const tabs=isIt?[['scoring','Scale & Rules'],['criteria','Criteria'],['assignment','Assigned To']]:[['exams','Examinations'],['assignment','Assigned To']];
  return head+'<div>'+top+recTabs(e.tab,tabs,'rtptab',r)+(isIt?itBody(r,e):mtBody(r,e))+
   (e.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(e.err)+'</div>':'')+'</div>'};
 /* the template opens as a dialog over the list, as in the old app (not closed by a click outside) */
 const _m79=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rectpl')return _m79();const P=xp(M.r);if(!P.ed)return '';
  return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(900px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+page(M.r,P)+'</div><div class="mf">'+B('Cancel','tpback',{id:M.r})+(xBtn(M.r,P.ed.id?'Edit':'Add')?B(P.ed.id?'Save Changes':'Save','tpsave',{p:1,i:'check',id:M.r}):'')+'</div></div></div>'};
 ACT.tpback=r=>{xp(r).ed=null;S.modal=null;render()};
 /* not tptab: that is the tabs of Salary Template (37q) */ACT.rtptab=id=>{const [r,t]=id.split('|');harvest(r);E(r).tab=t;E(r).err='';render()};
 /* Copy From (only for a new template): the scale, rules, guide and the active criteria; for MCU the examinations */
 ACT.tpcopy=r=>{harvest(r);recPick({t:'Copy From',search:async q=>((await rpApi('GET',RMS[r].api+'/dropdown')).data||[]).filter(t=>!q||String(t.nama).toLowerCase().includes(q.toLowerCase())).map(t=>[String(t.id),t.nama+(recYes(t.is_default)?' (Default)':'')]),
  done:async(v,l)=>{try{const s=(await rpApi('GET',RMS[r].api+'/'+v)).data||{},e=E(r),d=e.d;e.copyId=+v;e.copyName=l;
   if(r===IT){Object.assign(d,{skor_min:s.skor_min,skor_max:s.skor_max,panduan_skor:s.panduan_skor||[],batas_lanjut:s.batas_lanjut,batas_pertimbangkan:s.batas_pertimbangkan,min_karakter_catatan:s.min_karakter_catatan,kriteria:(s.kriteria||[]).filter(k=>k.aktif!==false)});['_min','_max','_bl','_bp','_mk','_g'].forEach(k=>delete d[k])}
   else d.items=(s.items||[]).map(i=>({nama:i.nama,usia_di_atas:i.usia_di_atas}));render()}catch(e){toast(e.message,'err')}}})};
 ACT.tpasg=id=>{const [r,k]=id.split('|');harvest(r);const d=E(r).d,chosen=new Set(d[k].map(a=>a.kode));
  recPick({t:k==='ptk'?'Add PTK':'Add Recruiter',search:async q=>(await (k==='ptk'?recLook.ptks:recLook.employees)(q)).filter(x=>!chosen.has(x[0])),
   done:(v,l)=>{d[k].push({kode:v,nama:k==='ptk'?l.replace(v+' · ',''):l.replace(/\s*\([^)]*\)$/,'')});render()}})};
 ACT.tpunasg=id=>{const [r,k,i]=id.split('|');harvest(r);E(r).d[k].splice(+i,1);render()};
 ACT.itkadd=r=>{harvest(r);const d=E(r).d,used=new Set(d.kriteria.map(k=>k.id));
  recPick({t:'Add Criterion',search:async q=>{const all=(await rpApi('GET','interview-kriteria/dropdown')).data||[];E(r)._kr=all;
    return all.filter(k=>!used.has(k.id)).map(k=>[String(k.id),k.header+(k.subheader?' · '+k.subheader:'')]).filter(x=>!q||x[1].toLowerCase().includes(q.toLowerCase()))},
   done:v=>{const k=(E(r)._kr||[]).find(z=>String(z.id)===v);if(k){d.kriteria.push(Object.assign({aktif:true,bobot:null},k));render()}}})};
 const mv=(list,i,dl)=>{const j=i+dl;if(j<0||j>=list.length)return;const [x]=list.splice(i,1);list.splice(j,0,x)};
 ACT.itkmv=id=>{const [r,i,dl]=id.split('|');harvest(r);mv(E(r).d.kriteria,+i,+dl);render()};
 ACT.itkrm=id=>{const [r,i]=id.split('|');harvest(r);E(r).d.kriteria.splice(+i,1);render()};
 ACT.mtiadd=r=>{harvest(r);E(r).d.items.push({nama:'',usia_di_atas:null});render()};
 ACT.mtimv=id=>{const [r,i,dl]=id.split('|');harvest(r);mv(E(r).d.items,+i,+dl);render()};
 ACT.mtirm=id=>{const [r,i]=id.split('|');harvest(r);E(r).d.items.splice(+i,1);render()};
 ACT.tpsave=r=>{harvest(r);const e=E(r),d=e.d;e.chk=1;e.err='';
  if(!String(d.nama||'').trim()){e.err='Template name is required';render();return}
  let body;
  if(r===IT){const [mn,mx,ok]=scale(d),wn=(v,lo,hi)=>{const n=parseInt(v,10);return Number.isInteger(n)&&String(n)===String(v).trim()&&n>=lo&&n<=hi};
   if(!wn(num(d._min,d.skor_min),0,20)||!wn(num(d._max,d.skor_max),1,20)||!ok){e.tab='scoring';e.err='Check the scale: lowest 0 to 20, highest 1 to 20 and above the lowest.';render();return}
   const th=v=>{const n=recNum(v);return n};const bl=th(num(d._bl,recNumTxt(d.batas_lanjut))),bp=th(num(d._bp,recNumTxt(d.batas_pertimbangkan))),mk=num(d._mk,d.min_karakter_catatan);
   for(const [n,l] of [[bl,'Pass'],[bp,'Keep In View']])if(n!==null&&(isNaN(n)||n<mn||n>mx)){e.tab='scoring';e.err='Suggest "'+l+'": use '+mn+' to '+mx+'.';render();return}
   if(!wn(mk,0,1000)){e.tab='scoring';e.err='Note length: use 0 to 1000.';render();return}
   const kr=[];for(const k of d.kriteria){const b=recNum(k._b!==undefined?k._b:recNumTxt(k.bobot));if(b!==null&&(isNaN(b)||b<0)){e.tab='criteria';e.err='Weight: leave it empty or use a number from 0.';render();return}kr.push({id:k.id,bobot:b})}
   const pan=[];for(let s=mn;s<=mx;s++){const g=guide(d,s);if(g.label.trim())pan.push({skor:s,label:g.label.trim(),deskripsi:g.deskripsi.trim()||null})}
   body={nama:d.nama.trim(),is_default:!!d.is_default,skor_min:mn,skor_max:mx,panduan_skor:pan,batas_lanjut:bl,batas_pertimbangkan:bp,min_karakter_catatan:parseInt(mk,10),kriteria:kr,
    ptk:d.ptk.map(a=>a.kode),recruiters:d.recruiters.map(a=>a.kode)};if(!e.id&&e.copyId)body.copy_from=e.copyId}
  else{const items=[];for(const it of d.items){const n=String(it.nama||'').trim(),u=String(it._u!==undefined?it._u:(it.usia_di_atas??'')).trim();
    if(!n){e.tab='exams';e.err='Every examination needs a name.';render();return}
    if(u!==''&&!(/^\d+$/.test(u)&&+u>=1&&+u<=99)){e.tab='exams';e.err='Only above age: use 1 to 99.';render();return}
    items.push({nama:n,usia_di_atas:u===''?null:+u})}
   body={nama:d.nama.trim(),is_default:!!d.is_default,items,ptk:d.ptk.map(a=>a.kode),recruiters:d.recruiters.map(a=>a.kode)}}
  srvWork('Saving…',async()=>{try{const j=await rpApi(e.id?'PUT':'POST',RMS[r].api+(e.id?'/'+e.id:''),body);toast(j.message||'Data saved successfully');rmReload(r)}catch(x){e.err=x.message;render()}})}}
