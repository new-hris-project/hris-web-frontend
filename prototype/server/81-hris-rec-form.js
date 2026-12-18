/* ===== Recruitment · Configuration: Form Template, as in the old recruitment app (the user, 08-12-2026) =====
   Old app: lib/modules/recruitment/form_template (screen_form_template, screen_form_template_detail, screen_form_builder,
   dialog_form_form_template, dialog_form_section, dialog_form_field, form_preview). One menu, three views as in the old app:
   the list of form templates, the forms of one template, and the builder of one form (sections → fields → options).
   Data: /recruitment-form-templates and /recruitment-forms of the recruitment portal (talent_recruitment). */
let RFCAT=null;
const recFormCat=async()=>RFCAT||(RFCAT=(await rpApi('GET','recruitment-form-templates/catalog')).data||{});
{const RFT='/recruitment_form_template',API='recruitment-form-templates';
 const NEWCNB='cnb_item.__new__';
 const CNB={amount:['Amount (Rp) + Nett/Gross','currency_basis'],ya_tidak:['Yes / No','yes_no'],hari:['Days','number'],teks:['Text','text'],
  ya_tidak_teks:['Yes / No + description','yes_no'],ya_tidak_amount_tenor:['Yes / No + plafon + tenor','yes_no']};
 const cnbOfType=t=>t==='yes_no'?'ya_tidak':t==='number'?'hari':(t==='text'||t==='textarea')?'teks':'amount';
 const dash='<span class="mut">—</span>',req=' <span class="req" aria-hidden="true">*</span>';
 const yn=v=>recTone(v?'Yes':'No',v?'c-in':'');
 const lab=(list,k)=>((list||[]).find(i=>i.kode===k)||{}).nama||k||'-';
 const kindOf=(cat,j)=>(cat.jenis_form||[]).find(k=>k.jenis_form===j)||null;
 const bindingsOf=(cat,j)=>(kindOf(cat,j)||{}).bindings||[];
 const defKey=b=>b.binding.slice(b.binding.indexOf('.')+1);
 const isCnb=f=>String(f.binding||'').startsWith('cnb_item.');
 const isChoice=(cat,t)=>(cat.choice_types||[]).includes(t);
 const sv=v=>v==null?'':String(v);
 const fromBinding=b=>({kode_field:defKey(b),label:b.label,tipe:b.tipe||'text',wajib:!!b.sistem,sistem:!!b.sistem,binding:b.binding,sumber_opsi:b.sumber_opsi||null,
  placeholder:null,bantuan:null,lebar:(b.tipe==='textarea'||b.tipe==='file')?'full':'half',max_panjang:null,min_nilai:null,max_nilai:null,
  file_tipe:b.tipe==='file'?'pdf,jpg,jpeg,png':null,file_max_kb:b.tipe==='file'?2048:null,tampil_jika:null,aktif:true,options:[]});
 const nField=f=>Object.assign({},f,{wajib:recYes(f.wajib),sistem:recYes(f.sistem),aktif:f.aktif==null?true:recYes(f.aktif),lebar:f.lebar||'full',tipe:f.tipe||'text',
  cnb_berulang:recYes(f.cnb_berulang),options:(f.options||[]).map(o=>({nilai:sv(o.nilai),label:sv(o.label)})),tampil_jika:f.tampil_jika&&typeof f.tampil_jika==='object'?Object.assign({},f.tampil_jika):null});
 const nSection=s=>Object.assign({},s,{berulang:recYes(s.berulang),tampilan:s.tampilan||'fields',kolom:(s.kolom||[]).map(k=>({kode:sv(k.kode),label:sv(k.label)})),
  tampil_jika:s.tampil_jika&&typeof s.tampil_jika==='object'?Object.assign({},s.tampil_jika):null,fields:(s.fields||[]).map(nField)});
 const nForm=d=>Object.assign({},d,{aktif:d.aktif==null?true:recYes(d.aktif),digunakan:recYes(d.digunakan),dikunci_oleh:d.dikunci_oleh||[],diisi_di:d.diisi_di||'portal_2',
  tahapan_diizinkan:Array.isArray(d.tahapan_diizinkan)?d.tahapan_diizinkan.slice():null,sections:(d.sections||[]).map(nSection)});
 const condOut=c=>c?{field:c.field,operator:c.operator||'=',nilai:c.operator==='filled'?null:(c.nilai??null)}:null;
 const fieldOut=f=>{const o={kode_field:f.kode_field,label:f.label,tipe:f.tipe,wajib:!!f.wajib,binding:f.binding||null,sumber_opsi:f.sumber_opsi||null,placeholder:f.placeholder||null,
   bantuan:f.bantuan||null,lebar:f.lebar||'full',max_panjang:f.max_panjang??null,min_nilai:f.min_nilai??null,max_nilai:f.max_nilai??null,file_tipe:f.file_tipe||null,
   file_max_kb:f.file_max_kb??null,tampil_jika:condOut(f.tampil_jika),aktif:f.aktif!==false,options:(f.options||[]).map(x=>({nilai:x.nilai,label:x.label}))};
  if(isCnb(f))Object.assign(o,{kode_komponen_gaji:f.kode_komponen_gaji||null,cnb_isian:f.cnb_isian||cnbOfType(f.tipe),cnb_berulang:!!f.cnb_berulang,cnb_basis_default:f.cnb_basis_default??null});
  return o};
 const secOut=s=>({judul:s.judul,deskripsi:s.deskripsi||null,berulang:!!s.berulang,min_baris:s.berulang?(s.min_baris??null):null,max_baris:s.berulang?(s.max_baris??null):null,
  binding:s.berulang?(s.binding||null):null,tampilan:s.tampilan||'fields',kolom:s.tampilan==='table'?s.kolom.map(k=>({kode:k.kode,label:k.label})):null,
  tampil_jika:condOut(s.tampil_jika),fields:s.fields.map(fieldOut)});
 const condTxt=(cat,c)=>'if '+c.field+' '+lab(cat.condition_operators,c.operator)+(c.operator==='filled'?'':' '+(c.nilai??''));

 /* ---------- the list (the master list of 77) ---------- */
 RMS[RFT]={api:API,l:'Form Template',sub:'Sets of candidate forms, picked by recruitment templates',
  use:"A recruitment template picks one form template, and its steps use that template's forms. The default is preselected for new recruitment templates. Once a PTK used it, its forms are frozen: duplicate it to change them.",
  delMsg:n=>'Delete "'+n+'" and all its forms?<br><br>Only a template that is not the default and that no recruitment template uses can be deleted; otherwise set it to Inactive.',
  canDel:x=>!recYes(x.is_default)&&!(x.recruitment_templates||[]).length,
  f:[['code','Code',{gen:1,api:'kode'}],['name','Template',{api:'nama'}],['is_default','Default',{fmt:x=>yn(recYes(x.is_default))}],
   ['forms','Forms',{fmt:x=>'<span style="display:inline-block;min-width:220px">'+(esc((x.forms||[]).map(f=>f.nama).join(', '))||dash)+'</span>'}],
   ['rts','Recruitment Templates',{fmt:x=>esc((x.recruitment_templates||[]).map(t=>t.nama).join(', '))||dash}],
   ['used','Frozen',{fmt:x=>yn(recYes(x.digunakan))}]],
  rowPre:(r,x)=>B('Open Forms','rfopen',{sm:1,id:String(x.kode)})+' ',
  rowAct:(r,x)=>xBtn(r,'Add')?' '+B('Duplicate','rfdup',{sm:1,i:'copy',id:String(x.kode)}):'',
  page:(r,P)=>P.ed.v==='builder'?builder(P.ed):detail(P.ed)};
 LIVE.add(RFT);if(IDX_R[RFT])IDX_R[RFT].hid=0;
 const P_=()=>xp(RFT);
 /* opening the menu again starts from the list */
 {const _go81=go;go=function(r){if(r===RFT)P_().ed=null;return _go81.apply(this,arguments)}}

 /* ---------- Add / Edit form template (DialogFormFormTemplate) ---------- */
 let FTM=null;
 const openTpl=(x,from)=>{FTM={x,from,d:{nama:x?x.nama||'':'',deskripsi:x?x.deskripsi||'':'',aktif:x?recYes(x.aktif):true,is_default:x?recYes(x.is_default):false},err:''};
  FTM.lock=FTM.d.is_default;openModal({k:'rftm'})};
 RMS[RFT].open=(r,x)=>openTpl(x,'list');
 const _mA=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rftm'||!FTM)return _mA();const e=FTM,d=e.d,x=e.x;
  const notes=['Active: recruitment templates can pick it. Default: preselected for new recruitment templates.'].concat(e.lock?['This is the default; to change it, make another form template the default.']:[],
   !x?['The template starts empty: add its forms next, or duplicate an existing template to start from its forms.']:[]);
  return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(640px,100%)"><div class="mh">'+
   '<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(x?'Form Template · '+x.kode:'Add Form Template')+'</h2><p class="mut small" style="margin:2px 0 14px">A set of candidate forms that recruitment templates pick</p>'+
   '<div class="fg"><label class="lbl" for="ft_tn" style="grid-column:1/-1"><span>Template Name'+req+'</span><input id="ft_tn" maxlength="150" value="'+esc(d.nama)+'">'+(e.chk&&!d.nama.trim()?'<span class="err">Template name is required</span>':'')+'</label>'+
   '<label class="lbl" for="ft_td" style="grid-column:1/-1"><span>Description</span><textarea id="ft_td" rows="3" maxlength="1000">'+esc(d.deskripsi)+'</textarea></label>'+
   '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="ft_ta"'+(d.aktif?' checked':'')+'> Active</label>'+
   '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="ft_tdf"'+(d.is_default?' checked':'')+(e.lock?' disabled':'')+'> Default</label></div>'+
   recNote(notes.map(esc).join('<br>'))+(e.err?'<div class="err" role="alert">'+esc(e.err)+'</div>':'')+'</div>'+
   '<div class="mf">'+B('Cancel','rftmno')+B(x?'Save Changes':'Save','rftmok',{p:1,i:'check'})+'</div></div></div>'};
 ACT.rftmno=()=>{FTM=null;S.modal=null;render()};
 ACT.rftmok=()=>{const e=FTM,d=e.d,g=id=>document.getElementById(id);d.nama=g('ft_tn').value;d.deskripsi=g('ft_td').value;d.aktif=g('ft_ta').checked;if(!e.lock)d.is_default=g('ft_tdf').checked;
  e.chk=1;e.err='';if(!d.nama.trim()){render();return}
  const b={nama:d.nama.trim(),deskripsi:d.deskripsi.trim()||null,aktif:d.aktif};if(d.is_default)b.is_default=true;
  srvWork('Saving…',async()=>{try{const j=await rpApi(e.x?'PUT':'POST',API+(e.x?'/'+encodeURIComponent(e.x.kode):''),b);toast(j.message||'Data saved successfully');FTM=null;S.modal=null;
    const P=P_();P.st='';
    // a new template is still empty: open it to add its forms
    if(!e.x){const k=(j.data||{}).kode;if(k)return openDetail(String(k))}
    if(e.from==='detail')return openDetail(e.x.kode);render()}catch(x2){e.err=x2.message;render()}})};
 ACT.rfdup=k=>{const x=((P_().res||{}).data||[]).find(z=>String(z.kode)===k)||{};
  recAsk({t:'Duplicate Form Template',ok:'Duplicate',msg:'Copy every form of "'+esc(x.nama||k)+'" with its sections and fields into a new active template? The copy is not the default and no recruitment template uses it yet.',
   go:()=>srvWork('Copying…',async()=>{try{const j=await rpApi('POST',API+'/'+encodeURIComponent(k)+'/duplicate',{});toast(j.message||'Data saved successfully');P_().st='';
    const c=(j.data||{}).kode;if(c)openDetail(String(c));else render()}catch(e2){toast(e2.message,'err');render()}})})};
 ACT.rfopen=k=>openDetail(k);

 /* ---------- the forms of one template (ScreenFormTemplateDetail) ---------- */
 const openDetail=async tk=>{const P=P_(),e={v:'detail',tk,t:null,cat:null,err:''};P.ed=e;render();
  try{const [t,cat]=await Promise.all([rpApi('GET',API+'/'+encodeURIComponent(tk)),recFormCat()]);if(P.ed!==e)return;e.t=t.data||{};e.cat=cat}catch(x){if(P.ed===e)e.err=x.message}render()};
 const back=()=>{P_().ed=null;P_().st='';render()};
 const detail=e=>{const head=t=>'<div class="row" style="gap:10px;align-items:center;margin-bottom:6px">'+B('Back','rfback',{sm:1})+t+'</div>';
  if(e.err)return head('')+'<div class="card empty">'+esc(e.err)+'</div>';
  if(!e.t)return head('')+'<div class="card empty">Loading…</div>';
  const t=e.t,frozen=recYes(t.digunakan),cat=e.cat||{},rts=(t.recruitment_templates||[]).map(x=>x.nama);
  const card=f=>{const steps=Array.isArray(f.tahapan_diizinkan)?f.tahapan_diizinkan.map(recStepLabel).join(', '):'Any step',on=f.aktif==null||recYes(f.aktif);
   return '<div class="card" style="padding:14px;width:380px;max-width:100%;display:flex;flex-direction:column;gap:8px"><div class="row" style="gap:8px;align-items:center"><b style="flex:1;font-size:14px">'+esc(f.nama)+'</b>'+recTone(on?'Active':'Inactive',on?'c-ok':'c-ba')+'</div>'+
    '<div class="row" style="gap:6px;flex-wrap:wrap">'+recTone(f.jenis_form_nama||'Custom form','c-pr')+recTone(lab(cat.filled_in,f.diisi_di))+'</div>'+
    '<div class="mut small">'+esc((f.jumlah_section??0)+' section(s) · '+(f.jumlah_field??0)+' field(s) · '+steps)+'</div>'+
    (f.deskripsi?'<div class="small" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">'+esc(f.deskripsi)+'</div>':'')+
    '<div class="row" style="gap:6px;align-items:center;margin-top:auto">'+B(frozen||!xBtn(RFT,'Edit')?'View':'Open Builder','rfbuild',{sm:1,i:frozen?'eye':'edit',id:String(f.kode)})+B('Preview','rfprevf',{sm:1,i:'eye',id:String(f.kode)})+
    '<span style="flex:1"></span>'+(!frozen&&xBtn(RFT,'Delete')?B('Delete','rffdel',{sm:1,d:1,i:'trash',id:String(f.kode)}):'')+'</div></div>'};
  const def=recYes(t.is_default),act=recYes(t.aktif);
  return head('<div style="flex:1;min-width:0"><h1 style="font-size:22px;font-weight:700;margin:0">'+esc(t.nama+' · '+t.kode)+'</h1><p class="mut small" style="margin:2px 0 0">'+esc(t.deskripsi||'Candidate forms of this template')+'</p></div>'+
    (def?recTone('Default','c-in'):'')+recTone(act?'Active':'Inactive',act?'c-ok':'c-ba')+(xBtn(RFT,'Edit')?B('Edit','rftedit',{i:'edit'}):'')+(!frozen&&xBtn(RFT,'Add')?B('Add Form','rffadd',{p:1,i:'plus'}):''))+
   (frozen?'<div class="card" style="padding:10px 14px;margin:10px 0;border-color:#f59e0b;background:#fffbeb">'+ic('lock',14)+' A candidate already uses a form of this form template, so its forms are locked (name, description and active still change). To change the content, duplicate the form template, edit the copy and pick it on the recruitment template.</div>':'')+
   recNote(esc(rts.length?'Used by recruitment templates: '+rts.join(', ')+'.':'No recruitment template uses this form template yet.'))+
   ((t.forms||[]).length?'<div class="row" style="gap:12px;flex-wrap:wrap;align-items:stretch">'+t.forms.map(card).join('')+'</div>':'<div class="card empty">No forms yet. Use Add Form to build the first one.</div>')};
 ACT.rfback=()=>back();
 ACT.rftedit=()=>{const e=P_().ed;if(e&&e.t)openTpl(e.t,'detail')};
 /* Add Form: a custom form, or a kind of form the template does not have yet (its system fields come ready in the builder) */
 ACT.rffadd=()=>{const e=P_().ed,have=new Set((e.t.forms||[]).map(f=>f.jenis_form));const kinds=(e.cat.jenis_form||[]).filter(k=>!have.has(k.jenis_form));
  recPick({t:'Add Form',search:async q=>[['_custom','Custom form (answers are only stored)']].concat(kinds.map(k=>[k.jenis_form,k.nama])).filter(o=>!q||o[1].toLowerCase().includes(q.toLowerCase())),
   done:v=>openBuilder(e.tk,null,v==='_custom'?null:v)})};
 ACT.rffdel=k=>{const e=P_().ed,f=(e.t.forms||[]).find(z=>String(z.kode)===k)||{};
  recAsk({t:'Delete Form',ok:'Delete',d:1,msg:'Delete "'+esc(f.nama||k)+'" with its sections and fields?<br><br>A form on a recruitment template step cannot be deleted: remove it there first, or set it to Inactive.',
   go:()=>srvWork('Deleting…',async()=>{try{const j=await rpApi('DELETE','recruitment-forms/'+encodeURIComponent(k));toast(j.message||'Deleted');openDetail(e.tk)}catch(x){toast(x.message,'err');render()}})})};
 ACT.rfbuild=k=>openBuilder(P_().ed.tk,k,null);
 ACT.rfprevf=k=>recFormPreview(k);

 /* ---------- the builder (ScreenFormBuilder + ControllerFormBuilder) ---------- */
 const openBuilder=async(tk,kode,jenis)=>{const P=P_(),e={v:'builder',tk,kode,F:null,cat:null,dirty:false,err:''};P.ed=e;render();
  try{const cat=await recFormCat();let F;
   if(kode)F=nForm((await rpApi('GET','recruitment-forms/'+encodeURIComponent(kode))).data||{});
   else{const t=(await rpApi('GET',API+'/'+encodeURIComponent(tk))).data||{},k=kindOf(cat,jenis);
    // a new form of a kind starts with one section holding its system fields
    F=nForm({kode_form_template:tk,nama:k?k.nama:'',jenis_form:k?k.jenis_form:null,jenis_form_nama:k?k.nama:'Custom form',diisi_di:k?k.diisi_di:'portal_2',
     tahapan_diizinkan:k?k.tahapan_diizinkan:null,urutan:1,aktif:true,digunakan:recYes(t.digunakan),sections:[{judul:'Section 1',fields:(k?k.bindings:[]).filter(b=>recYes(b.sistem)&&!b.group).map(fromBinding)}]})}
   if(P.ed!==e)return;e.cat=cat;e.F=F}catch(x){if(P.ed===e)e.err=x.message}render()};
 const B_=()=>P_().ed;
 const frozenOf=e=>!!(e.F&&e.F.digunakan)||!xBtn(RFT,'Edit');
 const used=(F,ex)=>{const s=new Set();F.sections.forEach(z=>z.fields.forEach(f=>{if(f!==ex&&f.binding)s.add(f.binding)}));return s};
 /* a key is unique per group: the rows of Family and References have their own "nama" */const usedKeys=(F,ex,sec)=>{const s=new Set(),g=(sec&&sec.binding)||'';F.sections.filter(z=>(z.binding||'')===g).forEach(z=>z.fields.forEach(f=>{if(f!==ex)s.add(f.kode_field)}));return s};
 const avail=(e,s,ex)=>{const u=used(e.F,ex);return bindingsOf(e.cat,e.F.jenis_form).filter(b=>!u.has(b.binding)&&(s.berulang?(b.group&&b.group===s.binding):!b.group))};
 const missing=e=>{const u=used(e.F);return bindingsOf(e.cat,e.F.jenis_form).filter(b=>recYes(b.sistem)&&!u.has(b.binding))};
 RECINP.bfd=()=>{const e=B_();if(e&&e.F&&!e.dirty){e.dirty=true;const s=document.getElementById('bf_sub');if(s)s.innerHTML=subTxt(e)}};
 const subTxt=e=>esc((e.F.jenis_form_nama||'Custom form')+' · '+lab(e.cat.filled_in,e.F.diisi_di))+(e.dirty?' · <span style="color:#b45309">unsaved changes</span>':'');
 const bHarvest=()=>{const e=B_();if(!e||!e.F)return;const g=id=>document.getElementById(id);
  if(g('bf_nama'))e.F.nama=g('bf_nama').value;if(g('bf_desc'))e.F.deskripsi=g('bf_desc').value;if(g('bf_aktif'))e.F.aktif=g('bf_aktif').checked};
 const touch=()=>{B_().dirty=true};
 const builder=e=>{const head=t=>'<div class="row" style="gap:10px;align-items:center;margin-bottom:12px">'+B('Back','rbback',{sm:1})+t+'</div>';
  if(e.err&&!e.F)return head('')+'<div class="card empty">'+esc(e.err)+'</div>';
  if(!e.F)return head('')+'<div class="card empty">Loading…</div>';
  const F=e.F,cat=e.cat,fz=frozenOf(e),miss=fz?[]:missing(e),kind=kindOf(cat,F.jenis_form),limited=kind?kind.tahapan_diizinkan:null,steps=limited||cat.steps||[];
  const top=head('<div style="flex:1;min-width:0"><h1 style="font-size:22px;font-weight:700;margin:0">'+esc(F.kode?F.nama+' · '+F.kode:'New Form')+'</h1><p class="mut small" id="bf_sub" style="margin:2px 0 0">'+subTxt(e)+'</p></div>'+
   B('Preview','rbprev',{i:'eye'})+(xBtn(RFT,'Edit')?B('Save','rbsave',{p:1,i:'check'}):''));
  const lockNote=F.digunakan?'<div class="card" style="padding:10px 14px;margin-bottom:12px;border-color:#f59e0b;background:#fffbeb">'+ic('lock',14)+' '+esc(F.jenis_form==='cnb_form'?
    'The C&B form is locked while candidates using it are in offering or have sent it: '+F.dikunci_oleh.join(', ')+'. It can change again once they finish.':
    'A candidate already uses this form template, so its sections and fields are locked. Name, description and active still change. To change the content, duplicate the form template, edit the copy and pick it on the recruitment template.')+'</div>':'';
  const tick=s=>{const on=Array.isArray(F.tahapan_diizinkan)&&F.tahapan_diizinkan.includes(s),dis=fz||!!limited;
   return '<button type="button" class="chip'+(on?' c-in':'')+'" aria-pressed="'+on+'"'+(dis?' disabled':'')+' data-act="rbstep" data-id="'+esc(s)+'" style="cursor:'+(dis?'default':'pointer')+';border:1px solid var(--line)">'+(on?'✓ ':'')+esc(recStepLabel(s))+'</button>'};
  const settings='<section class="card" style="padding:14px;margin-bottom:12px"><b style="font-size:13px">Form Settings</b><div class="fg" style="margin-top:8px">'+
   '<label class="lbl" for="bf_nama"><span>Form Name'+req+'</span><input id="bf_nama" maxlength="150" data-recinp="bfd" value="'+esc(F.nama||'')+'">'+(e.chk&&!String(F.nama||'').trim()?'<span class="err">Form name is required</span>':'')+'</label>'+
   '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px;padding-top:22px"><input type="checkbox" id="bf_aktif" data-recinp="bfd"'+(F.aktif?' checked':'')+'> Active</label>'+
   '<label class="lbl" for="bf_desc" style="grid-column:1/-1"><span>Description / instructions for the candidate</span><textarea id="bf_desc" rows="2" maxlength="2000" data-recinp="bfd">'+esc(F.deskripsi||'')+'</textarea></label></div>'+
   '<div class="mut small" style="margin:10px 0 6px">'+(limited?'Allowed steps (this kind of form is limited)':'Allowed steps (none ticked = any step)')+'</div><div class="row" style="gap:6px;flex-wrap:wrap">'+steps.map(tick).join('')+'</div></section>';
  const missNote=miss.length?'<div class="card" style="padding:10px 14px;margin-bottom:12px;border-color:#dc2626;background:#fef2f2;color:#991b1b">'+esc('Missing system field(s): '+miss.map(b=>b.label).join(', ')+'. Add them with "System column" before saving.')+'</div>':'';
  const n=F.sections.length;
  const sec=(s,i)=>{const chips=[];if(s.berulang)chips.push(recTone('Repeatable '+(s.min_baris??0)+'–'+(s.max_baris??'∞')+(s.binding?' · '+lab(cat.groups,s.binding):''),'c-pr'));
   if(s.tampilan==='table')chips.push(recTone('Table: '+s.kolom.map(k=>k.label).join(' / '),'c-pr'));if(s.tampil_jika)chips.push(recTone(condTxt(cat,s.tampil_jika),'c-wa'));
   const rows=s.fields.map((f,j)=>{const type=lab(cat.field_types,f.tipe)+(f.sumber_opsi?' · '+lab(cat.option_sources,f.sumber_opsi):'');
    const tags=[];if(f.binding)tags.push(recTone(f.binding,f.sistem?'c-wa':'c-in'));if(isCnb(f))tags.push(recTone(f.kode_komponen_gaji?'Payroll '+f.kode_komponen_gaji:'No payroll component',f.kode_komponen_gaji?'c-ok':''));
    if(f.tampil_jika)tags.push(recTone(condTxt(cat,f.tampil_jika),'c-wa'));
    return '<tr><td>'+(f.sistem?'<span title="System field" style="color:#b45309">'+ic('lock',13)+'</span> ':'')+'<span'+(f.aktif?'':' class="mut"')+'>'+esc(f.label)+'</span></td><td class="mut small">'+esc(f.kode_field)+'</td><td class="small">'+esc(type)+'</td>'+
     '<td>'+(f.wajib?'Yes':'-')+'</td><td><div class="row" style="gap:4px;flex-wrap:wrap">'+tags.join('')+'</div></td><td style="white-space:nowrap">'+(fz?'':
      B('↑','rbfmv',{sm:1,id:i+'|'+j+'|-1',dis:j===0})+B('↓','rbfmv',{sm:1,id:i+'|'+j+'|1',dis:j===s.fields.length-1})+B('Edit','rbfed',{sm:1,id:i+'|'+j})+B('Remove','rbfrm',{sm:1,d:1,id:i+'|'+j,dis:f.sistem}))+'</td></tr>'});
   return '<section class="card" style="margin-bottom:12px;overflow:hidden"><div class="row" style="gap:8px;align-items:flex-start;padding:12px 14px"><div style="flex:1"><b>'+esc(s.judul)+'</b>'+
     (chips.length?'<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">'+chips.join('')+'</div>':'')+'</div>'+(fz?'':
     B('↑','rbsmv',{sm:1,id:i+'|-1',dis:i===0})+B('↓','rbsmv',{sm:1,id:i+'|1',dis:i===n-1})+B('Edit','rbsed',{sm:1,id:String(i)})+B('Delete','rbsdel',{sm:1,d:1,id:String(i)}))+'</div>'+
    (s.fields.length?xTable([['Label'],['Key'],['Type'],['Required'],['System column / condition'],['']],rows).replace('<table>','<table class="nogrid">'):'<p class="mut small" style="padding:0 14px 10px">No fields yet.</p>')+
    (fz?'':'<div class="row" style="gap:8px;padding:10px 14px;border-top:1px solid var(--line)">'+B('Add Field','rbfadd',{sm:1,i:'plus',id:String(i)})+
     (F.jenis_form&&avail(e,s).length?B('System column','rbsys',{sm:1,i:'link',id:String(i)}):'')+'</div>')+'</section>'};
  return top+lockNote+settings+missNote+F.sections.map(sec).join('')+(fz?'':B('Add Section','rbsadd',{i:'plus'}))+
   (e.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(e.err)+'</div>':'')};
 ACT.rbback=()=>{bHarvest();const e=B_();if(e.dirty)return recAsk({t:'Leave Form Builder',msg:'You have unsaved changes. Leave without saving?',ok:'Leave',go:()=>openDetail(e.tk)});openDetail(e.tk)};
 ACT.rbstep=s=>{bHarvest();const F=B_().F,l=(F.tahapan_diizinkan||[]).slice(),i=l.indexOf(s);i<0?l.push(s):l.splice(i,1);F.tahapan_diizinkan=l.length?l:null;touch();render()};
 const mv=(l,i,d)=>{const j=i+d;if(j<0||j>=l.length)return;const [x]=l.splice(i,1);l.splice(j,0,x)};
 ACT.rbsmv=id=>{bHarvest();const [i,d]=id.split('|').map(Number);mv(B_().F.sections,i,d);touch();render()};
 ACT.rbfmv=id=>{bHarvest();const [i,j,d]=id.split('|').map(Number);mv(B_().F.sections[i].fields,j,d);touch();render()};
 ACT.rbfrm=id=>{bHarvest();const [i,j]=id.split('|').map(Number);const s=B_().F.sections[i];if(s.fields[j]&&!s.fields[j].sistem){s.fields.splice(j,1);touch();render()}};
 ACT.rbsdel=i=>{bHarvest();const F=B_().F,s=F.sections[+i];if(!s)return;
  if(s.fields.some(f=>f.sistem))return toast('Move or keep the system fields of "'+s.judul+'" before deleting it.','err');
  recAsk({t:'Delete Section',ok:'Delete',d:1,msg:esc('Delete "'+s.judul+'" and its '+s.fields.length+' field(s)?'),go:()=>{F.sections.splice(F.sections.indexOf(s),1);touch();render()}})};
 /* System column: a field from a system column not used yet, ready at once */
 ACT.rbsys=i=>{bHarvest();const e=B_(),s=e.F.sections[+i],opts=avail(e,s);
  recPick({t:'Add System Column to '+s.judul,search:async q=>opts.filter(b=>!q||b.label.toLowerCase().includes(q.toLowerCase())||b.binding.includes(q)).map(b=>[b.binding,b.label+(recYes(b.sistem)?'  (system)':'')+'  ·  '+b.binding]),
   done:v=>{const b=opts.find(z=>z.binding===v);if(!b)return;const f=fromBinding(b),u=usedKeys(e.F,null,s);for(let n=2;u.has(f.kode_field);n++)f.kode_field=defKey(b)+'_'+n;s.fields.push(f);touch();render()}})};
 ACT.rbprev=()=>{bHarvest();const e=B_();recPreviewOpen(e.F,e.cat)};
 ACT.rbsave=()=>{bHarvest();const e=B_(),F=e.F;e.chk=1;e.err='';
  if(!String(F.nama||'').trim()){render();return}
  const fz=!!F.digunakan;let bad=null;
  if(!fz){if(!F.sections.length)bad='Add at least one section';
   else for(const s of F.sections){if(!s.fields.length){bad='Section "'+s.judul+'" has no fields';break}if(s.tampilan==='table'&&!s.kolom.length){bad='Table section "'+s.judul+'" needs at least one column';break}}
   const m=missing(e);if(!bad&&m.length)bad='Add the system field(s): '+m.map(b=>b.label).join(', ')}
  if(bad){toast('Cannot save yet: '+bad,'err');render();return}
  const b={nama:F.nama.trim(),deskripsi:String(F.deskripsi||'').trim()||null,aktif:!!F.aktif};
  if(!F.kode&&F.jenis_form)b.jenis_form=F.jenis_form;
  if(!fz)Object.assign(b,{tahapan_diizinkan:F.tahapan_diizinkan,urutan:F.urutan||1,sections:F.sections.map(secOut)});
  srvWork('Saving…',async()=>{try{const j=F.kode?await rpApi('PUT','recruitment-forms/'+encodeURIComponent(F.kode),b):await rpApi('POST',API+'/'+encodeURIComponent(e.tk)+'/forms',b);
    toast(j.message||'Data saved successfully');openBuilder(e.tk,F.kode||String((j.data||{}).kode||''),null)}catch(x){e.err=x.message;toast('Not saved: '+x.message,'err');render()}})};

 /* ---------- Section dialog (DialogFormSection) ---------- */
 let RFS=null;
 const clone=o=>JSON.parse(JSON.stringify(o));
 ACT.rbsadd=()=>{bHarvest();RFS={si:null,s:nSection({judul:'',fields:[]}),err:''};openModal({k:'rfsec'})};
 ACT.rbsed=i=>{bHarvest();const s=B_().F.sections[+i];RFS={si:+i,s:Object.assign(nSection(clone(s)),{fields:s.fields}),err:''};
  RFS.s._min=sv(s.min_baris);RFS.s._max=sv(s.max_baris);openModal({k:'rfsec'})};
 const sHarvest=()=>{const r=RFS;if(!r)return;const s=r.s,g=id=>document.getElementById(id);
  if(g('ft_sj'))s.judul=g('ft_sj').value;if(g('ft_sd'))s.deskripsi=g('ft_sd').value;if(g('ft_smin'))s._min=g('ft_smin').value;if(g('ft_smax'))s._max=g('ft_smax').value;
  document.querySelectorAll('[data-colk]').forEach(el=>{const k=s.kolom[+el.dataset.colk];if(k)k.kode=el.value});document.querySelectorAll('[data-coll]').forEach(el=>{const k=s.kolom[+el.dataset.coll];if(k)k.label=el.value});
  if(s.tampil_jika&&g('ft_scv'))s.tampil_jika.nilai=g('ft_scv').value};
 const condHtml=(cat,c,others,pre)=>'<div class="fg">'+
   '<label class="lbl" for="'+pre+'cf"><span>Field</span><select id="'+pre+'cf" data-chg="'+pre+'cf"><option value="">Always shown</option>'+others.map(f=>'<option value="'+esc(f.kode_field)+'"'+(c&&c.field===f.kode_field?' selected':'')+'>'+esc('('+f.kode_field+') '+f.label)+'</option>').join('')+'</select></label>'+
   (c?'<label class="lbl" for="'+pre+'co"><span>Condition</span><select id="'+pre+'co" data-chg="'+pre+'co">'+(cat.condition_operators||[]).map(o=>'<option value="'+esc(o.kode)+'"'+(c.operator===o.kode?' selected':'')+'>'+esc(o.nama)+'</option>').join('')+'</select></label>'+
    (c.operator!=='filled'?'<label class="lbl" for="'+pre+'cv"><span>Value'+req+'</span><input id="'+pre+'cv" placeholder="Yes/No: 1 or 0; dropdown: the option value" value="'+esc(c.nilai??'')+'"></label>':''):'')+'</div>';
 const tit=t=>'<div style="font-weight:600;font-size:13px;margin:14px 0 6px">'+esc(t)+'</div>';
 const _mB=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rfsec'||!RFS)return _mB();const e=B_(),cat=e.cat,s=RFS.s,bound=s.fields.some(f=>f.binding);
  const others=[];e.F.sections.forEach((z,i)=>{if(i!==RFS.si)others.push(...z.fields)});
  const h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(RFS.si!=null?'Edit Section · '+s.judul:'Add Section')+'</h2><p class="mut small" style="margin:2px 0 12px">Title, layout, repeatable rows and when it is shown</p>'+
   '<div class="fg"><label class="lbl" for="ft_sj" style="grid-column:1/-1"><span>Title'+req+'</span><input id="ft_sj" maxlength="150" value="'+esc(s.judul||'')+'">'+(RFS.chk&&!String(s.judul||'').trim()?'<span class="err">Title is required</span>':'')+'</label>'+
   '<label class="lbl" for="ft_sd" style="grid-column:1/-1"><span>Description</span><textarea id="ft_sd" rows="2" maxlength="1000">'+esc(s.deskripsi||'')+'</textarea></label>'+
   '<label class="lbl" for="ft_sl"><span>Layout</span><select id="ft_sl" data-chg="rfsl"><option value="fields"'+(s.tampilan!=='table'?' selected':'')+'>Fields</option><option value="table"'+(s.tampilan==='table'?' selected':'')+'>Table (each field is a row)</option></select></label>'+
   '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px;padding-top:22px"><input type="checkbox" id="ft_sr" data-chg="rfsr"'+(s.berulang?' checked':'')+(bound?' disabled':'')+'> Repeatable</label></div>'+
   (bound?recNote('This section has fields bound to system columns, so Repeatable and its group cannot change. Remove those fields first.'):'')+
   (s.berulang?tit('Rows')+'<div class="fg"><label class="lbl" for="ft_smin"><span>Minimum rows</span><input id="ft_smin" inputmode="numeric" placeholder="0" value="'+esc(s._min??sv(s.min_baris))+'"></label>'+
    '<label class="lbl" for="ft_smax"><span>Maximum rows</span><input id="ft_smax" inputmode="numeric" placeholder="No limit" value="'+esc(s._max??sv(s.max_baris))+'"></label>'+
    (e.F.jenis_form?'<label class="lbl" for="ft_sg" style="grid-column:1/-1"><span>System group (rows fill)</span><select id="ft_sg" data-chg="rfsg"'+(bound?' disabled':'')+'><option value="">None (answers only stored)</option>'+(cat.groups||[]).map(g=>'<option value="'+esc(g.kode)+'"'+(s.binding===g.kode?' selected':'')+'>'+esc(g.nama)+'</option>').join('')+'</select></label>':'')+'</div>':'')+
   (s.tampilan==='table'?tit('Columns')+s.kolom.map((k,i)=>'<div class="row" style="gap:8px;align-items:flex-end;margin-bottom:6px"><label class="lbl" style="flex:1"><span>Key</span><input maxlength="30" placeholder="current" data-colk="'+i+'" value="'+esc(k.kode)+'"></label>'+
     '<label class="lbl" style="flex:2"><span>Label</span><input maxlength="50" data-coll="'+i+'" value="'+esc(k.label)+'"></label>'+B('Remove','rfscrm',{sm:1,d:1,id:String(i)})+'</div>').join('')+B('Add column','rfscadd',{sm:1,i:'plus'}):'')+
   tit('Show only when')+condHtml(cat,s.tampil_jika,others,'ft_s')+(RFS.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(RFS.err)+'</div>':'');
  return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(760px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+h+'</div><div class="mf">'+B('Cancel','rfsno')+B('Apply','rfsok',{p:1,i:'check'})+'</div></div></div>'};
 CHG.rfsl=el=>{sHarvest();RFS.s.tampilan=el.value};
 CHG.rfsr=el=>{sHarvest();RFS.s.berulang=el.checked};
 CHG.rfsg=el=>{sHarvest();RFS.s.binding=el.value||null};
 CHG.ft_scf=el=>{sHarvest();const s=RFS.s;s.tampil_jika=el.value?Object.assign(s.tampil_jika||{operator:'=',nilai:null},{field:el.value}):null};
 CHG.ft_sco=el=>{sHarvest();RFS.s.tampil_jika.operator=el.value};
 ACT.rfscadd=()=>{sHarvest();RFS.s.kolom.push({kode:'',label:''});render()};
 ACT.rfscrm=i=>{sHarvest();RFS.s.kolom.splice(+i,1);render()};
 ACT.rfsno=()=>{RFS=null;S.modal=null;render()};
 /* a document of the Administration Form keeps its master code as the key (KTP, AKTA_LAHIR …) */const keyOk=(v,f)=>/^[a-z][a-z0-9_]*$/.test(v)||!!(f&&f.binding==='document.'+v);
 const numOk=v=>String(v??'').trim()===''||!isNaN(+String(v).trim());
 ACT.rfsok=()=>{sHarvest();const r=RFS,s=r.s;r.chk=1;r.err='';
  if(!String(s.judul||'').trim()){render();return}
  if(s.berulang&&(!numOk(s._min)||!numOk(s._max))){r.err='Rows: enter a number.';render();return}
  const cols=s.kolom.map(k=>({kode:k.kode.trim(),label:k.label.trim()}));
  if(cols.some(k=>k.kode&&!keyOk(k.kode))){r.err='Column key: use lowercase letters, digits and _, starting with a letter.';render();return}
  const min=String(s._min??'').trim()===''?null:parseInt(s._min,10),max=String(s._max??'').trim()===''?null:parseInt(s._max,10);
  if(s.tampilan==='table'&&!cols.some(k=>k.kode)){r.err='Add at least one column.';render();return}
  if(s.berulang&&min!=null&&max!=null&&min>max){r.err='The maximum rows cannot be below the minimum.';render();return}
  if(s.tampil_jika&&s.tampil_jika.operator!=='filled'&&!String(s.tampil_jika.nilai??'').trim()){r.err='Value is required.';render();return}
  const out={judul:s.judul.trim(),deskripsi:String(s.deskripsi||'').trim()||null,berulang:!!s.berulang,min_baris:s.berulang?(min??0):null,max_baris:s.berulang?max:null,
   binding:s.berulang?(s.binding||null):null,tampilan:s.tampilan,kolom:s.tampilan==='table'?cols.filter(k=>k.kode).map(k=>({kode:k.kode,label:k.label||k.kode})):[],
   tampil_jika:s.tampil_jika?{field:s.tampil_jika.field,operator:s.tampil_jika.operator,nilai:s.tampil_jika.operator==='filled'?null:String(s.tampil_jika.nilai).trim()}:null,fields:s.fields};
  const F=B_().F;if(r.si==null)F.sections.push(out);else F.sections[r.si]=out;RFS=null;S.modal=null;touch();render()};

 /* ---------- Field dialog (DialogFormField) ---------- */
 let RFF=null;
 const blankField=()=>({kode_field:'',label:'',tipe:'text',wajib:false,sistem:false,binding:null,sumber_opsi:null,placeholder:null,bantuan:null,lebar:'full',max_panjang:null,
  min_nilai:null,max_nilai:null,file_tipe:null,file_max_kb:null,tampil_jika:null,aktif:true,options:[]});
 const openField=(si,fi)=>{bHarvest();const s=B_().F.sections[si],orig=fi==null?null:s.fields[fi];const f=orig?nField(clone(orig)):blankField();
  ['max_panjang','min_nilai','max_nilai','file_max_kb'].forEach(k=>f['_'+k]=sv(f[k]));RFF={si,fi,orig,f,autoKey:!orig,err:''};openModal({k:'rffld'})};
 ACT.rbfadd=i=>openField(+i,null);
 ACT.rbfed=id=>{const [i,j]=id.split('|').map(Number);openField(i,j)};
 const fHarvest=()=>{const r=RFF;if(!r)return;const f=r.f,g=id=>document.getElementById(id),v=id=>g(id)?g(id).value:undefined;
  [['ft_fl','label'],['ft_fk','kode_field'],['ft_fph','placeholder'],['ft_fh','bantuan'],['ft_fml','_max_panjang'],['ft_fmin','_min_nilai'],['ft_fmax','_max_nilai'],['ft_fft','file_tipe'],['ft_fkb','_file_max_kb'],['ft_fw','lebar']]
   .forEach(([id,k])=>{const x=v(id);if(x!==undefined)f[k]=x});
  if(g('ft_freq')&&!g('ft_freq').disabled)f.wajib=g('ft_freq').checked;if(g('ft_fact')&&!g('ft_fact').disabled)f.aktif=g('ft_fact').checked;if(g('ft_fcr')&&!g('ft_fcr').disabled)f.cnb_berulang=g('ft_fcr').checked;
  document.querySelectorAll('[data-opv]').forEach(el=>{const o=f.options[+el.dataset.opv];if(o)o.nilai=el.value});document.querySelectorAll('[data-opl]').forEach(el=>{const o=f.options[+el.dataset.opl];if(o)o.label=el.value});
  if(f.tampil_jika&&g('ft_fcv'))f.tampil_jika.nilai=g('ft_fcv').value};
 const slug=t=>{const s=String(t).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');return !s?'':(/^[a-z]/.test(s)?s:'f_'+s)};
 RECINP.ffl=el=>{const r=RFF;if(r&&r.autoKey&&!r.f.binding){const k=document.getElementById('ft_fk');if(k)k.value=slug(el.value)}};
 RECINP.ffk=()=>{if(RFF)RFF.autoKey=false};
 const _mC=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rffld'||!RFF)return _mC();const e=B_(),cat=e.cat,F=e.F,r=RFF,f=r.f,s=F.sections[r.si];
  const binds=avail(e,s,r.orig),choice=isChoice(cat,f.tipe),isText=['text','textarea','email','phone'].includes(f.tipe),isNum=['number','currency','currency_basis'].includes(f.tipe);
  const others=[];F.sections.forEach(z=>z.fields.forEach(x=>{if(x!==r.orig)others.push(x)}));
  const inp=(id,l,val,o)=>{o=o||{};return '<label class="lbl" for="'+id+'"'+(o.full?' style="grid-column:1/-1"':'')+'><span>'+esc(l)+(o.req?req:'')+'</span><input id="'+id+'" value="'+esc(val??'')+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.num?' inputmode="decimal"':'')+(o.ri?' data-recinp="'+o.ri+'"':'')+'>'+(o.err?'<span class="err">'+esc(o.err)+'</span>':'')+'</label>'};
  const chk=(id,l,on,dis)=>'<label class="lbl" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="'+id+'"'+(on?' checked':'')+(dis?' disabled':'')+'> '+esc(l)+'</label>';
  const keyErr=r.chk?(()=>{const k=String(f.kode_field||'').trim();if(!k)return 'Key is required';if(!keyOk(k,f))return 'Use lowercase letters, digits and _, starting with a letter';if(usedKeys(F,r.orig,s).has(k))return 'This key is already used in the form';return ''})():'';
  let h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(r.orig?'Edit Field · '+r.orig.label:'Add Field')+'</h2><p class="mut small" style="margin:2px 0 12px">'+esc('Section "'+s.judul+'"')+'</p>'+
   (f.sistem?'<div class="card" style="padding:10px 14px;margin-bottom:8px;border-color:#f59e0b;background:#fffbeb">'+ic('lock',14)+' System field: a later step reads it, so it stays active and required, and its system column cannot change.</div>':'')+
   tit('Basic')+'<div class="fg">'+
   (F.jenis_form?'<label class="lbl" for="ft_fb" style="grid-column:1/-1"><span>System column (binding)</span><select id="ft_fb" data-chg="rffb"'+(f.sistem?' disabled':'')+'><option value="">None (answer only stored)</option>'+
     binds.map(b=>'<option value="'+esc(b.binding)+'"'+(f.binding===b.binding?' selected':'')+'>'+esc(b.label+'  ·  '+b.binding+(recYes(b.sistem)?'  (system)':''))+'</option>').join('')+
     (F.jenis_form==='cnb_form'&&!r.orig?'<option value="'+NEWCNB+'"'+(f.binding===NEWCNB?' selected':'')+'>New C&amp;B line (bound to the key below)</option>':'')+
     (f.binding&&f.binding!==NEWCNB&&!binds.some(b=>b.binding===f.binding)?'<option value="'+esc(f.binding)+'" selected>'+esc(f.binding)+'</option>':'')+'</select></label>':'')+
   inp('ft_fl','Label',f.label,{req:1,max:150,ri:'ffl',err:r.chk&&!String(f.label||'').trim()?'Label is required':''})+
   inp('ft_fk','Key',f.kode_field,{req:1,max:50,ph:'e.g. ukuran_seragam',ri:'ffk',err:keyErr})+
   '<label class="lbl" for="ft_ft"><span>Type</span><select id="ft_ft" data-chg="rfft"'+(f.binding?' disabled':'')+'>'+(cat.field_types||[]).map(t=>'<option value="'+esc(t.kode)+'"'+(f.tipe===t.kode?' selected':'')+'>'+esc(t.nama)+'</option>').join('')+'</select></label>'+
   '<label class="lbl" for="ft_fw"><span>Width</span><select id="ft_fw">'+[['full','Full row'],['half','Half row'],['third','One third']].map(([v,l])=>'<option value="'+v+'"'+(f.lebar===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'+
   chk('ft_freq','Required',f.wajib,f.sistem)+chk('ft_fact','Active',f.aktif,f.sistem)+
   inp('ft_fph','Placeholder',f.placeholder,{max:150})+inp('ft_fh','Help text',f.bantuan,{max:255})+'</div>';
  if(isCnb(f))h+=tit('C&B line')+'<div class="fg"><div class="lbl"><span>Payroll component</span><div class="row" style="gap:6px;align-items:center">'+B(f.kode_komponen_gaji?esc(f.kode_komponen_gaji+(f._kkg?' · '+f._kkg:'')):'Choose…','rffpc',{sm:1})+
    (f.kode_komponen_gaji?B('Clear','rffpcx',{sm:1}):'')+'</div></div>'+
   '<label class="lbl" for="ft_fci"><span>Filled in as</span><select id="ft_fci" data-chg="rffci">'+Object.keys(CNB).map(k=>'<option value="'+k+'"'+((f.cnb_isian||cnbOfType(f.tipe))===k?' selected':'')+'>'+esc(CNB[k][0])+'</option>').join('')+'</select></label>'+
   chk('ft_fcr','Other line (candidate names it, up to 7)',f.cnb_berulang,f.sistem)+'</div>'+recNote('The payroll component links this line to the salary template in the C&amp;B proposal. Leave it empty for benefits and other lines.');
  if(choice){const none=!f.sumber_opsi&&!f.options.some(o=>String(o.nilai).trim());
   h+=tit('Options')+'<label class="lbl" for="ft_fso"><span>Option source</span><select id="ft_fso" data-chg="rffso"'+(f.binding?' disabled':'')+'><option value="">Manual options (below)</option>'+
    (cat.option_sources||[]).map(o=>'<option value="'+esc(o.kode)+'"'+(f.sumber_opsi===o.kode?' selected':'')+'>'+esc('Master: '+o.nama)+'</option>').join('')+'</select></label>'+
    (!f.sumber_opsi?f.options.map((o,i)=>'<div class="row" style="gap:8px;align-items:flex-end;margin-top:6px"><label class="lbl" style="flex:1"><span>Value</span><input maxlength="50" data-opv="'+i+'" value="'+esc(o.nilai)+'"></label>'+
     '<label class="lbl" style="flex:2"><span>Label</span><input maxlength="150" data-opl="'+i+'" value="'+esc(o.label)+'"></label>'+B('Remove','rfform',{sm:1,d:1,id:String(i)})+'</div>').join('')+
     '<div style="margin-top:6px">'+B('Add option','rffoadd',{sm:1,i:'plus'})+'</div>'+(none?'<span class="err">Add at least one option, or pick a master list.</span>':''):'')}
  if(isText||isNum||f.tipe==='file')h+=tit('Validation')+'<div class="fg">'+(isText?inp('ft_fml','Max length',f._max_panjang,{num:1}):'')+
   (isNum?inp('ft_fmin','Minimum',f._min_nilai,{num:1})+inp('ft_fmax','Maximum',f._max_nilai,{num:1}):'')+
   (f.tipe==='file'?inp('ft_fft','Allowed types',f.file_tipe,{max:100,ph:'pdf,jpg,png'})+inp('ft_fkb','Max size (KB)',f._file_max_kb,{num:1}):'')+'</div>';
  h+=tit('Show only when')+condHtml(cat,f.tampil_jika,others,'ft_f')+(r.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(r.err)+'</div>':'');
  return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(820px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+h+'</div><div class="mf">'+B('Cancel','rffno')+B('Apply','rffok',{p:1,i:'check'})+'</div></div></div>'};
 /* a system column sets the type, option list, and the label and key while they are empty */
 CHG.rffb=el=>{fHarvest();const r=RFF,f=r.f,v=el.value||null,e=B_();f.binding=v;
  if(v===NEWCNB){f.sistem=false;f.cnb_isian=f.cnb_isian||'amount';f.tipe=(CNB[f.cnb_isian]||CNB.amount)[1];return}
  const t=bindingsOf(e.cat,e.F.jenis_form).find(b=>b.binding===v);if(!t){f.sistem=false;return}
  f.tipe=t.tipe;f.sumber_opsi=t.sumber_opsi||null;f.sistem=recYes(t.sistem);if(f.sistem)f.wajib=true;
  if(!String(f.label||'').trim())f.label=t.label;if(r.autoKey||!String(f.kode_field||'').trim())f.kode_field=defKey(t)};
 CHG.rfft=el=>{fHarvest();RFF.f.tipe=el.value};
 CHG.rffso=el=>{fHarvest();RFF.f.sumber_opsi=el.value||null};
 CHG.rffci=el=>{fHarvest();const f=RFF.f;f.cnb_isian=el.value;f.tipe=CNB[el.value][1]};
 CHG.ft_fcf=el=>{fHarvest();const f=RFF.f;f.tampil_jika=el.value?Object.assign(f.tampil_jika||{operator:'=',nilai:null},{field:el.value}):null};
 CHG.ft_fco=el=>{fHarvest();RFF.f.tampil_jika.operator=el.value};
 ACT.rffoadd=()=>{fHarvest();RFF.f.options.push({nilai:'',label:''});render()};
 ACT.rfform=i=>{fHarvest();RFF.f.options.splice(+i,1);render()};
 let PCOMP=null;
 ACT.rffpc=()=>{fHarvest();const f=RFF.f;
  recPick({t:'Payroll component',search:async q=>{PCOMP=PCOMP||((await rpApi('GET',API+'/payroll-components')).data||[]);const n=q.toLowerCase();
    return PCOMP.filter(r=>!n||(r.kode+' '+r.nama).toLowerCase().includes(n)).map(r=>[String(r.kode),r.kode+' · '+r.nama])},
   done:(v,l)=>{f.kode_komponen_gaji=v;f._kkg=l.replace(v+' · ','');render()}})};
 ACT.rffpcx=()=>{fHarvest();RFF.f.kode_komponen_gaji=null;render()};
 ACT.rffno=()=>{RFF=null;S.modal=null;render()};
 ACT.rffok=()=>{fHarvest();const r=RFF,f=r.f,e=B_(),cat=e.cat;r.chk=1;r.err='';
  const k=String(f.kode_field||'').trim();
  if(!String(f.label||'').trim()||!k||!keyOk(k,f)||usedKeys(e.F,r.orig,e.F.sections[r.si]).has(k)){render();return}
  const choice=isChoice(cat,f.tipe),isText=['text','textarea','email','phone'].includes(f.tipe),isNum=['number','currency','currency_basis'].includes(f.tipe);
  if(choice&&!f.sumber_opsi&&!f.options.some(o=>String(o.nilai).trim())){render();return}
  for(const [x,l] of [[isText&&f._max_panjang,'Max length'],[isNum&&f._min_nilai,'Minimum'],[isNum&&f._max_nilai,'Maximum'],[f.tipe==='file'&&f._file_max_kb,'Max size (KB)']])
   if(x&&!numOk(x)){r.err=l+': enter a number';render();return}
  if(f.tampil_jika&&f.tampil_jika.operator!=='filled'&&!String(f.tampil_jika.nilai??'').trim()){r.err='Value is required';render();return}
  const t=x=>{x=String(x??'').trim();return x===''?null:x},int=x=>{x=t(x);return x==null?null:parseInt(x,10)},num=x=>{x=t(x);return x==null?null:+x};
  const out=Object.assign({},f,{label:f.label.trim(),kode_field:k,placeholder:t(f.placeholder),bantuan:t(f.bantuan),max_panjang:isText?int(f._max_panjang):null,
   min_nilai:isNum?num(f._min_nilai):null,max_nilai:isNum?num(f._max_nilai):null,file_tipe:f.tipe==='file'?(t(f.file_tipe)||'').replace(/ /g,'').toLowerCase()||null:null,
   file_max_kb:f.tipe==='file'?int(f._file_max_kb):null,sumber_opsi:choice?f.sumber_opsi:null,
   options:choice&&!f.sumber_opsi?f.options.filter(o=>String(o.nilai).trim()).map(o=>({nilai:o.nilai.trim(),label:String(o.label).trim()||o.nilai.trim()})):[],
   tampil_jika:f.tampil_jika?{field:f.tampil_jika.field,operator:f.tampil_jika.operator,nilai:f.tampil_jika.operator==='filled'?null:t(f.tampil_jika.nilai)}:null});
  ['_max_panjang','_min_nilai','_max_nilai','_file_max_kb','_kkg'].forEach(x=>delete out[x]);
  // a new C&B line binds its own key
  if(out.binding===NEWCNB)out.binding='cnb_item.'+out.kode_field;
  if(isCnb(out)&&!out.cnb_isian)out.cnb_isian=cnbOfType(out.tipe);
  const s=e.F.sections[r.si];if(r.fi==null)s.fields.push(out);else s.fields[r.fi]=out;RFF=null;S.modal=null;touch();render()};

 /* ---------- Preview (showFormPreviewDialog): the form as the candidate sees it; answers only show the conditions ---------- */
 let RFP=null;
 window.recPreviewOpen=(F,cat)=>{RFP={F,cat,v:{},back:S.modal&&S.modal.k!=='rfprev'?S.modal:null};openModal({k:'rfprev'})};
 window.recFormPreview=async kode=>{try{const [f,cat]=await Promise.all([rpApi('GET','recruitment-forms/'+encodeURIComponent(kode)),recFormCat()]);recPreviewOpen(nForm(f.data||{}),cat)}catch(x){toast(x.message,'err')}};
 const vis=c=>{if(!c)return true;const v=RFP.v[c.field];if(c.operator==='filled')return String(v??'')!=='';const a=v??null,b=c.nilai??null;return c.operator==='!='?a!==b:a===b};
 const opts=f=>f.sumber_opsi?[['','Options from '+lab(RFP.cat.option_sources,f.sumber_opsi)]]:f.options.map(o=>[o.nilai,o.label]);
 const pin=(f,k)=>{const v=RFP.v[k]??'',ch='data-chg="rfpv" data-k="'+esc(k)+'"',ph=f.placeholder?' placeholder="'+esc(f.placeholder)+'"':'';
  switch(f.tipe){
   case 'textarea':return '<textarea rows="3" '+ch+ph+'>'+esc(v)+'</textarea>';
   case 'date':return '<input type="date" '+ch+' value="'+esc(v)+'">';
   case 'currency_basis':return '<div class="row" style="gap:6px"><select style="width:96px" aria-label="Nett or Gross"><option>Nett</option><option>Gross</option></select><input data-money style="flex:1" placeholder="Rp" '+ch+' value="'+esc(v)+'"></div>';
   case 'select':return '<select '+ch+'><option value=""></option>'+opts(f).map(([a,b])=>'<option value="'+esc(a)+'"'+(v===a&&a!==''?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select>';
   case 'radio':return '<div class="row" style="gap:12px;flex-wrap:wrap">'+opts(f).map(([a,b])=>'<label style="display:flex;gap:6px;align-items:center"><input type="radio" name="rp_'+esc(k)+'" value="'+esc(a)+'" '+ch+(v===a?' checked':'')+'> '+esc(b)+'</label>').join('')+'</div>';
   case 'checkbox':return '<div class="row" style="gap:12px;flex-wrap:wrap">'+opts(f).map(([,b])=>'<label style="display:flex;gap:6px;align-items:center"><input type="checkbox"> '+esc(b)+'</label>').join('')+'</div>';
   case 'yes_no':return '<div class="row" style="gap:8px">'+[['1','Yes'],['0','No']].map(([a,b])=>'<button type="button" class="chip'+(v===a?' c-in':'')+'" aria-pressed="'+(v===a)+'" style="border:1px solid var(--line);cursor:pointer" data-act="rfpset" data-id="'+esc(k+'|'+a)+'">'+b+'</button>').join('')+'</div>';
   case 'file':{const rule=[f.file_tipe?String(f.file_tipe).replace(/,/g,', '):'',f.file_max_kb!=null?'max '+f.file_max_kb+' KB':''].filter(Boolean).join(' · ');
    return '<div class="row" style="gap:10px;align-items:center">'+B('Choose file','',{sm:1,i:'upload',dis:1})+'<span class="mut small">'+esc(rule)+'</span></div>'}
   default:return '<input '+(f.tipe==='currency'?'data-money ':'')+ch+' value="'+esc(v)+'"'+(f.placeholder?ph:f.tipe==='currency'?' placeholder="Rp"':'')+(['number','currency'].includes(f.tipe)?' inputmode="decimal"':f.tipe==='email'?' type="email"':f.tipe==='phone'?' type="tel"':'')+'>'}};
 const grid=fs=>'<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px 12px">'+fs.map(f=>'<div style="grid-column:span '+(f.lebar==='half'?3:f.lebar==='third'?2:6)+';display:flex;flex-direction:column;gap:4px">'+
  '<span style="font-size:12.5px;font-weight:600">'+esc(f.label)+(f.wajib?' <span style="color:#dc2626">*</span>':'')+'</span>'+pin(f,f.kode_field)+(f.bantuan?'<span class="mut small">'+esc(f.bantuan)+'</span>':'')+'</div>').join('')+'</div>';
 const prevBody=()=>{const F=RFP.F;return (F.deskripsi?'<p class="mut" style="margin:0 0 12px">'+esc(F.deskripsi)+'</p>':'')+(F.sections.length?F.sections.filter(s=>vis(s.tampil_jika)).map(s=>{const fs=s.fields.filter(f=>f.aktif!==false&&vis(f.tampil_jika));
   let inner;if(s.tampilan==='table')inner='<table class="tbl" style="width:100%"><thead><tr><th></th>'+s.kolom.map(k=>'<th>'+esc(k.label)+'</th>').join('')+'</tr></thead><tbody>'+fs.map(f=>'<tr><td>'+esc(f.label)+(f.wajib?' <span style="color:#dc2626">*</span>':'')+'</td>'+s.kolom.map(k=>'<td>'+pin(f,f.kode_field+'.'+k.kode)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
   else if(s.berulang){const lim=[(s.min_baris||0)>0?'min '+s.min_baris:'',s.max_baris!=null?'max '+s.max_baris:''].filter(Boolean).join(', ');
    inner='<div class="rec-sec"><div class="mut small" style="font-weight:600;margin-bottom:8px">Row 1</div>'+grid(fs)+'</div><div style="margin-top:8px">'+B('Add row'+(lim?' ('+lim+')':''),'',{sm:1,i:'plus',dis:1})+'</div>'}
   else inner=grid(fs);
   return '<section class="card" style="padding:14px;margin-bottom:16px"><b style="font-size:15px">'+esc(s.judul)+'</b>'+(s.deskripsi?'<p class="mut small" style="margin:4px 0 0">'+esc(s.deskripsi)+'</p>':'')+'<div style="margin-top:12px">'+inner+'</div></section>'}).join(''):'<p class="mut">No sections yet.</p>')};
 const _mD=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rfprev'||!RFP)return _mD();
  let under='';if(RFP.back){S.modal=RFP.back;try{under=modalHtml()}finally{S.modal=M}under=under.replace(/ id="mdt"/g,'').replace(/ data-close="1"/,'').replace(/ (id|for)="(tp_|rt_|rmf_|rpk_|ft_)[^"]*"/g,'')}
  return under+'<div class="ov c" style="'+(RFP.back?'background:rgba(15,23,42,.25)':'')+'"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(860px,100%);max-height:92vh;display:flex;flex-direction:column">'+
   '<div class="mh" style="border-bottom:1px solid var(--line)"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc('Preview · '+RFP.F.nama)+'</h2></div><div class="mh" style="overflow:auto;background:var(--bg,#f8fafc)">'+prevBody()+'</div>'+
   '<div class="mf">'+B('Close','rfpclose')+'</div></div></div>'};
 CHG.rfpv=el=>{if(RFP)RFP.v[el.dataset.k]=el.value};
 ACT.rfpset=id=>{const i=id.lastIndexOf('|'),k=id.slice(0,i),v=id.slice(i+1);RFP.v[k]=RFP.v[k]===v?null:v;render()};
 ACT.rfpclose=()=>{const b=RFP&&RFP.back;RFP=null;S.modal=b||null;render()}}
