/* ---------- Exit Clearance Setup: the Form Check List Karyawan Berhenti of the user (05-12-2026) ----------
   Termination › Setup › Exit Clearance Setup has the forms. A form has activities in order (Serah Terima Dengan Atasan
   Langsung, Bagian HRD, IT, ...), each with its PIC (the direct superior, a job title, an organization or one employee) and
   the companies, locations, location types and employee types it is for (Estate only for the plantation), and the items of
   each activity, required or "jika ada". Posting a termination makes the checklist of the employee from the form of the
   company. The checklist is signed per item (Done, or Not applicable for a "jika ada" item, with the date); HRD fills the
   dates the resignation letter and the exit interview form came in. Until no item is Pending the final salary is held at the
   payment and the Surat Keterangan Kerja is not printed. The form prints as the paper form. The plain Clearance Items of
   04-12-2026 leave the menu (still used by the server when no form is Active). */
const XCS='/clearance_setup',XCS_PIC=['Direct superior','Job title','Organization','Employee'];
const XCS_NOTE='Form ini harus ditandatangani oleh Atasan Langsung dan semua Bagian terkait yang tercantum dibawah sebelum diberikan ke Bagian HRD, paling lambat 7 (tujuh) hari sebelum Tanggal Kerja Terakhir. Form yang tidak terisi dengan benar dan tepat waktu mengakibatkan TIDAK diprosesnya Penggajian dan pembuatan Surat Keterangan Kerja.';
const XCS_SAMPLE=[
 ['Serah Terima Dengan Atasan Langsung','Direct superior',['Daftar Pekerjaan yang dilakukan','Daftar Status Pekerjaan Terakhir','Progress Sasaran Kerja','Daftar Contact Person pihak luar','Daftar Penyimpanan Hard File','Daftar Penyimpanan Soft File','Daftar Password File','Pengembalian Laptop (jika ada)']],
 ['Serah Terima Dengan Bagian HRD','Organization',['Pengembalian ID-Card','Penghapusan Data Finger Scan','Pengembalian Buku PKB','Pengembalian Kartu Nama (jika ada)','List ATK & Peralatan Kerja','Pengembalian Alat Komunikasi (jika ada)','Pengembalian Kartu Askes']],
 ['Serah Terima Dengan Bagian IT','Organization',['Penghapusan Email Account','Penghapusan Akses Jaringan','Penghapusan Internet Account','Penghapusan Akses ERP/HRIS/System Informasi lainnya']],
 ['Serah Terima Dengan Bagian Umum','Organization',['Pengembalian Kartu Parkir (jika ada)','Pengembalian Kendaraan Operasional (jika ada)','Penghapusan Password Telpon']],
 ['Serah Terima Dengan Bagian Accounting','Organization',['Clearance Loan (jika ada)','Clearance Advance SPD (jika ada)','Clearance Klaim (jika ada)']],
 ['Serah Terima Dengan Bagian Koperasi','Organization',['Clearance Iuran Anggota (jika ada)','Clearance Loan (jika ada)']],
 ['Serah Terima Dengan Bagian Estate (bagi yang dikebun)','Organization',['Serah terima fasilitas perumahan/mess (perabotan & kunci)']]];
L(XCS,{ti:'Exit Clearance Setup',c:'',f:''});navAdd30('trm-s',N('Exit Clearance Setup',XCS));XNEW.push(XCS);
{const p=IDX['/clearance_item'];if(p){p[p.length-1].hid=1}}
const xcsRp=(key,attrs,v,opts,ph)=>{RPOPT[key]=opts;const cur=opts.find(o=>String(o[0])===String(v));
 return '<div class="rp" data-rp="'+key+'" style="min-width:260px;flex:1"><input type="hidden" id="f_'+key+'"'+attrs+' value="'+esc(v||'')+'"><div class="rp-box">'+ic('srch',16)+
  '<input class="rp-q" id="f_'+key+'_q" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="f_'+key+'_lb" autocomplete="off" placeholder="'+esc(ph)+'" value="'+esc(cur?cur[1]:(v||''))+'" aria-label="'+esc(ph)+'">'+
  (v?'<button type="button" class="rp-x" data-rpclr="'+key+'" aria-label="Clear">'+ic('x',14)+'</button>':'')+'</div><div class="rp-lb" id="f_'+key+'_lb" role="listbox" hidden></div></div>'};
const xcsM=route=>(DB[route]||[]).filter(m=>m.kode&&m.aktif!=='Inactive').map(m=>[m.kode,m.kode+' · '+(m.nama||'')]);
const xcsEmps=()=>EMP().filter(e=>e.status==='Active').map(e=>[e.nik,e.nik+' · '+e.nama]);
const XCS_FR={perusahaan:'/perusahaan',lokasi:'/lokasi',tipe_lokasi:'/tipe_lokasi',tipe_karyawan:'/tipe_karyawan'};
/* codes of a filter: chips with a remove button, and a search box that adds one */
const xcsCodes=(key,route,list,chg,attrs,ro)=>{const C=String(list||'').split(',').map(x=>x.trim()).filter(Boolean);
 return '<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">'+(C.length?C.map(c=>'<span class="chip">'+esc(c+' · '+(nmOf(route,c)||''))+(ro?'':' <button type="button" class="lnk" data-act="xcsrm" data-id="'+esc(key+'|'+c)+'" aria-label="Remove '+esc(c)+'">×</button>')+'</span>').join(''):'<span class="mut small">All</span>')+
  (ro?'':xcsRp(key,' data-chg="'+chg+'"'+attrs,'',xcsM(route).filter(o=>!C.includes(o[0])),'Type to add…'))+'</div>'};
const xcsJ=s=>{try{const v=JSON.parse(s||'[]');return Array.isArray(v)?v:[]}catch(e){return []}};
const xcsOpts=(route,v)=>'<option value="">—</option>'+(DB[route]||[]).filter(m=>m.kode).map(m=>'<option value="'+esc(m.kode)+'"'+(m.kode===v?' selected':'')+'>'+esc(m.kode+' · '+(m.nama||''))+'</option>').join('');
function xcsPage(r){const P=xp(r);
 if(!xLoad(r,async p=>{p.rows=await srvAll('modules/records?collection='+encodeURIComponent(r))}))return xWait(r,'Exit Clearance Setup');
 const can=k=>xBtn(r,k);
 return ph('Exit Clearance Setup','The Form Check List Karyawan Berhenti: the activities with their PIC and items. Posting a termination makes the checklist of the employee from the Active form of the company (else the form for all companies). Until the checklist is complete the final salary is held and the Surat Keterangan Kerja is not printed.',
   can('Add')?B('Add form','xcsnew',{p:1,i:'plus'}):'')+
  '<section class="card" style="overflow:hidden">'+xTable([['Code'],['Name'],['Companies'],['Days before last working day',1],['Activities',1],['Status'],['']],
   P.rows.map(x=>'<tr><td class="mut">'+esc(x.data.kode||'')+'</td><td>'+esc(x.data.nama||'')+'</td><td>'+esc(x.data.perusahaan||'All')+'</td><td class="r">'+esc(x.data.batas_hari===''||x.data.batas_hari==null?'7':x.data.batas_hari)+'</td><td class="r">'+xcsJ(x.data.kegiatan).length+'</td><td>'+xcsChip(x.status)+'</td><td>'+
    xcsBtns(r,x,'xcs')+'</td></tr>'),'No form yet. Add one, then Fill from the paper form.')+'</section>'+(P.ed?xcsForm(r):'')}
function xcsForm(r){const P=xp(r),E=P.ed,ro=!xBtn(r,E.id?'Edit':'Add')||E.posted;
 const inp=(k,l,t)=>'<label class="lbl"><span>'+l+'</span><input id="xcs_'+k+'"'+(t?' type="'+t+'"':'')+' data-chg="xcsh" data-k="'+k+'" value="'+esc(E[k]||'')+'"'+(ro||(k==='kode'&&E.id)?' disabled':'')+'></label>';
 const flt=(a,i,k,l)=>'<div class="lbl"><span>'+l+'</span>'+xcsCodes('xcsf_'+i+'_'+k,XCS_FR[k],a[k],'xcsadd',' data-i="'+i+'" data-k="'+k+'"',ro)+'</div>';
 const acts=E.acts.map((a,i)=>{const pv=a.pic_type==='Job title'?xcsRp('xcsp_'+i,' data-chg="xcsa" data-i="'+i+'" data-k="pic"',a.pic,xcsM('/posisi'),'Type a job title…')
   :a.pic_type==='Organization'?xcsRp('xcsp_'+i,' data-chg="xcsa" data-i="'+i+'" data-k="pic"',a.pic,xcsM('/department'),'Type an organization…')
   :a.pic_type==='Employee'?xcsRp('xcsp_'+i,' data-chg="xcsa" data-i="'+i+'" data-k="pic"',a.pic,xcsEmps(),'Type an employee ID or name…'):'<span class="mut small">the direct superior of the leaving employee</span>';
  return '<div class="card" style="padding:12px;margin:10px 0"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><b>'+(i+1)+'.</b><input style="flex:1;min-width:260px" data-chg="xcsa" data-i="'+i+'" data-k="nama" value="'+esc(a.nama||'')+'" aria-label="Activity name">'+
   '<select data-chg="xcsa" data-i="'+i+'" data-k="pic_type" aria-label="PIC type">'+XCS_PIC.map(t=>'<option'+(t===a.pic_type?' selected':'')+'>'+t+'</option>').join('')+'</select>'+pv+
   '<label class="small"><input type="checkbox" data-chg="xcsa" data-i="'+i+'" data-k="aktif"'+(a.aktif!==false?' checked':'')+'> Active</label>'+
   (ro?'':B('↑','xcsmv',{sm:1,id:i+':-1'})+B('↓','xcsmv',{sm:1,id:i+':1'})+B('Remove','xcsdel',{sm:1,id:i}))+'</div>'+
   '<div class="fg" style="margin-top:8px">'+flt(a,i,'perusahaan','For companies')+flt(a,i,'lokasi','For locations')+flt(a,i,'tipe_lokasi','For location types')+flt(a,i,'tipe_karyawan','For employee types')+'</div>'+
   '<table style="width:100%;margin-top:6px"><tbody>'+(a.items||[]).map((it,j)=>'<tr><td style="width:30px" class="mut">'+(i+1)+'.'+(j+1)+'</td><td><input style="width:100%" data-chg="xcsi" data-i="'+i+'" data-j="'+j+'" data-k="nama" value="'+esc(it.nama||'')+'" aria-label="Item"></td>'+
    '<td style="width:150px"><select data-chg="xcsi" data-i="'+i+'" data-j="'+j+'" data-k="wajib" aria-label="Required">'+[['1','Required'],['0','If any (jika ada)']].map(([v,l])=>'<option value="'+v+'"'+((it.wajib!==false)===(v==='1')?' selected':'')+'>'+l+'</option>').join('')+'</select></td>'+
    '<td style="width:80px">'+(ro?'':B('Remove','xcsidel',{sm:1,id:i+':'+j}))+'</td></tr>').join('')+'</tbody></table>'+(ro?'':B('Add item','xcsiadd',{sm:1,id:i,i:'plus'}))+'</div>'}).join('');
 return '<section class="card" style="padding:16px;margin-top:16px"><div class="tbar"><b>'+(E.id?'Form '+esc(E.kode):'New form')+'</b>'+(E.posted?'<span class="mut small">Posted: read only. Copy it to a new draft to change it.</span>':E.id?'<span class="mut small">Draft: not used until it is posted.</span>':'')+'<span style="flex:1"></span>'+(ro?'':B('Fill from the paper form','xcssample',{sm:1}))+'</div>'+
  '<fieldset style="border:0;padding:0;margin:0;min-width:0"'+(ro?' disabled':'')+'>'+'<div class="fg">'+inp('kode','Code')+inp('nama','Name')+inp('judul','Form title (empty = FORM CHECK LIST KARYAWAN BERHENTI)')+inp('batas_hari','Days before the last working day (empty = 7)','number')+
  '<div class="lbl"><span>For companies (none = all)</span>'+xcsCodes('xcsco','/perusahaan',E.perusahaan,'xcsadd',' data-i="h"',ro)+'</div></div>'+
  '<label class="lbl" style="display:block;margin-top:8px"><span>Note of the form</span><textarea rows="3" style="width:100%" data-chg="xcsh" data-k="catatan"'+(ro?' disabled':'')+'>'+esc(E.catatan||'')+'</textarea></label>'+
  '<datalist id="xcsemp">'+EMP().filter(e=>e.status==='Active').map(e=>'<option value="'+esc(e.nik)+'">'+esc(e.nama)+'</option>').join('')+'</datalist>'+
  '<h4 style="margin:14px 0 4px">Activities</h4>'+(acts||'<p class="mut">No activity yet.</p>')+(ro?'':B('Add activity','xcsaadd',{sm:1,i:'plus'}))+
  '</fieldset><div class="tbar" style="margin-top:12px">'+(ro?'':B('Save','xcssave',{p:1,i:'check'}))+B('Close','xcsclose')+'</div></section>'}
const xcsE=()=>xp(XCS).ed;
/* A form is a Draft until it is posted (the user, 05-12-2026): a draft is edited, posted or deleted; a posted form is never
   changed, so what was used stays as it was. It is viewed, copied to a new draft, or made Inactive / Active. */
const xcsChip=st=>st==='Open'?'<span class="chip c-warn"><i></i>Draft</span>':chipFor(st);
function xcsBtns(r,x,pre){const id={sm:1,id:x.id};
 return x.status==='Open'?B('Edit',pre+'open',id)+(xBtn(r,'Post')?' '+B('Post',pre+'post',Object.assign({p:1},id)):'')+(xBtn(r,'Delete')?' '+B('Delete',pre+'fdel',id):'')
  :B('View',pre+'open',id)+(xBtn(r,'Add')?' '+B('Copy',pre+'copy',id):'')+(xBtn(r,'Edit')?' '+B(x.status==='Active'?'Make inactive':'Make active',pre+'st',id):'')}
const xcsSt=(r,x,status,done)=>srvWork('Saving…',async()=>{try{await sapi('POST','modules/records/'+x.id+'/status',{version:x.version,status});return ()=>{xp(r).ed=null;xAgain(r);toast(done)}}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f());
const xcsDel=(r,x)=>{if(!confirm('Delete the draft '+(x.data.kode||'')+'? It was never used.'))return;
 srvWork('Deleting…',async()=>{try{await sapi('POST','modules/records/'+x.id+'/delete',{version:x.version});return ()=>{xp(r).ed=null;xAgain(r);toast('The draft is deleted.')}}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
const xcsRow=(r,id)=>xp(r).rows.find(z=>String(z.id)===String(id));
ACT.xcspost=id=>{const x=xcsRow(XCS,id);if(x&&confirm('Post '+(x.data.kode||'')+'? Posted, it is used for the terminations from now on and cannot be changed any more.'))xcsSt(XCS,x,'Active','Posted. The next posted termination uses it.')};
ACT.xispost=id=>{const x=xcsRow(XIS,id);if(x&&confirm('Post '+(x.data.kode||'')+'? Posted, it is used for the terminations from now on and cannot be changed any more.'))xcsSt(XIS,x,'Active','Posted. The next posted termination uses it.')};
ACT.xcsfdel=id=>{const x=xcsRow(XCS,id);if(x)xcsDel(XCS,x)};
ACT.xisfdel=id=>{const x=xcsRow(XIS,id);if(x)xcsDel(XIS,x)};
ACT.xcscopy=id=>{ACT.xcsopen(id);const E=xcsE();Object.assign(E,{id:null,version:null,posted:false,kode:'',nama:E.nama+' (copy)'});render();toast('A new draft from '+xcsRow(XCS,id).data.kode+'. Give it a new code, change it, Save and Post.')};
ACT.xiscopy=id=>{ACT.xisopen(id);const E=xisE();Object.assign(E,{id:null,version:null,posted:false,kode:'',nama:E.nama+' (copy)'});render();toast('A new draft from '+xcsRow(XIS,id).data.kode+'. Give it a new code, change it, Save and Post.')};
/* a refused save names the field and puts the cursor in it (the user, 05-12-2026: "This field is required" did not say which) */
const XCS_LBL={kode:'Code',nama:'Name',judul:'Form title',catatan:'Note of the form',batas_hari:'Days before the last working day',perusahaan:'For companies',kegiatan:'Activities',pengantar:'Opening text',bagian:'Sections'};
function xcsErr(e,pre){const E=e.errors||{},k=Object.keys(E)[0],m=k&&E[k][0];toast(esc(m?(XCS_LBL[k]||k)+' — '+m:e.message),'err');
 const el=k&&document.getElementById(pre+k);if(el){el.scrollIntoView({block:'center'});el.focus()}}
ACT.xcsnew=()=>{xp(XCS).ed={kode:'',nama:'Form Check List Karyawan Berhenti',judul:'',catatan:XCS_NOTE,batas_hari:'7',perusahaan:'',acts:[]};render()};
ACT.xcsopen=id=>{const x=xp(XCS).rows.find(z=>String(z.id)===String(id));if(!x)return;const d=x.data;
 xp(XCS).ed={posted:x.status!=='Open',id:x.id,version:x.version,kode:d.kode||'',nama:d.nama||'',judul:d.judul||'',catatan:d.catatan||'',batas_hari:d.batas_hari==null?'':String(d.batas_hari),perusahaan:d.perusahaan||'',acts:xcsJ(d.kegiatan)};render()};
ACT.xcsclose=()=>{xp(XCS).ed=null;render()};
ACT.xcssample=()=>{const E=xcsE();if(E.acts.length&&!confirm('Replace the activities with those of the paper form?'))return;
 E.acts=XCS_SAMPLE.map(([n,t,its])=>({nama:n,pic_type:t,pic:'',perusahaan:'',lokasi:'',tipe_lokasi:'',tipe_karyawan:'',aktif:true,items:its.map(x=>({nama:x,wajib:!/\(jika ada\)/i.test(x)}))}));
 if(!E.catatan)E.catatan=XCS_NOTE;render();toast('Filled. Choose the PIC organization of activities 2–7, and the location type of the plantation for Estate.')};
/* a filter code added or removed: data-i is the activity, or h for the form */
const xcsTarget=i=>i==='h'?xcsE():xcsE().acts[+i];
CHG.xcsadd=el=>{if(!el.value)return;const t=xcsTarget(el.dataset.i),k=el.dataset.k||'perusahaan',C=String(t[k]||'').split(',').map(x=>x.trim()).filter(Boolean);if(!C.includes(el.value))C.push(el.value);t[k]=C.join(',')};
ACT.xcsrm=v=>{const [key,code]=String(v).split('|'),m=key.match(/^xcsf_([0-9]+)_(.+)$/),t=m?xcsE().acts[+m[1]]:key==='xisco'?xisE():xcsE(),k=m?m[2]:'perusahaan';
 t[k]=String(t[k]||'').split(',').map(x=>x.trim()).filter(x=>x&&x!==code).join(',');render()};
CHG.xcsh=el=>{xcsE()[el.dataset.k]=el.value;if(el.dataset.k==='perusahaan')render()};
CHG.xcsa=el=>{const a=xcsE().acts[+el.dataset.i],k=el.dataset.k;a[k]=el.type==='checkbox'?el.checked:el.value;if(k==='pic_type'){a.pic='';render()}};
CHG.xcsi=el=>{const it=xcsE().acts[+el.dataset.i].items[+el.dataset.j];it[el.dataset.k]=el.dataset.k==='wajib'?el.value==='1':el.value};
ACT.xcsaadd=()=>{xcsE().acts.push({nama:'',pic_type:'Organization',pic:'',aktif:true,items:[{nama:'',wajib:true}]});render()};
ACT.xcsdel=i=>{xcsE().acts.splice(+i,1);render()};
ACT.xcsmv=v=>{const [i,d]=String(v).split(':').map(Number),A=xcsE().acts,j=i+d;if(j<0||j>=A.length)return;[A[i],A[j]]=[A[j],A[i]];render()};
ACT.xcsiadd=i=>{xcsE().acts[+i].items.push({nama:'',wajib:true});render()};
ACT.xcsidel=v=>{const [i,j]=String(v).split(':').map(Number);xcsE().acts[i].items.splice(j,1);render()};
ACT.xcssave=()=>{const E=xcsE();{const miss=['kode','nama'].find(k=>!E.id&&!String(E[k]||'').trim()||k==='nama'&&!String(E.nama||'').trim());if(miss)return xcsErr({errors:{[miss]:['Fill this in first.']}},'xcs_')}
 const data={nama:E.nama,judul:E.judul,catatan:E.catatan,batas_hari:E.batas_hari,perusahaan:E.perusahaan,kegiatan:JSON.stringify(E.acts.map(a=>Object.assign({},a,{items:(a.items||[]).filter(it=>String(it.nama||'').trim())})))};
 if(!E.id)data.kode=E.kode;
 srvWork('Saving…',async()=>{try{await (E.id?sapi('PUT','modules/records/'+E.id,{version:E.version,data}):sapi('POST','modules/records',{collection:XCS,request_id:crypto.randomUUID(),data}));
   return ()=>{xp(XCS).ed=null;xAgain(XCS);toast('The form is saved.')}}
  catch(e){return ()=>xcsErr(e,'xcs_')}}).then(f=>f&&f())};
ACT.xcsst=id=>{const x=xcsRow(XCS,id);if(!x)return;if(x.status==='Open')return;
 srvWork('Saving…',async()=>{try{await sapi('POST','modules/records/'+id+'/status',{version:x.version,status:x.status==='Active'?'Inactive':'Active'});return ()=>xAgain(XCS)}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
SRVX[XCS]=xcsPage;
{const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);SRVX[XCS]=xcsPage;return out}}

/* the checklist of a leaving employee, made from the form: grouped by activity, signed per item with the date */
{const _form=xObForm,_save=ACT.xobsave,isNew=x=>xObJ(x.data.items).some(it=>'wajib' in it);
 xObForm=function(r,x){if(!isNew(x))return _form(r,x);const P=xp(r),ed=P.ed||(P.ed={}),hd=P.hd||(P.hd={}),edit=(x.status==='Open'||x.status==='Closed')&&xBtn(r,'Edit'),items=xObJ(x.data.items),d=x.data;
  const hv=k=>hd[k]!=null?hd[k]:(d[k]||''),late=d.deadline&&d.deadline<TODAY&&x.status==='Open';
  // the PIC writes the comment of the activity and submits it: the activity is Done, dated the day of the submit (the user, 05-12-2026)
  const acts=[];items.forEach(it=>{let g=acts.find(z=>z.no===it.kegiatan_no);if(!g)acts.push(g={no:it.kegiatan_no,nama:it.kegiatan,pic:[it.pic_role,it.pic_name].filter(Boolean).join(' · '),its:[]});g.its.push(it)});
  const rows=acts.map(g=>{const done=g.its.every(i=>i.status!=='Pending'),f=g.its[0],cm=(P.cm||{})[g.no]||'';
   return '<tr style="background:rgba(79,70,229,.06)"><td><b>'+g.no+'.</b></td><td colspan="3"><b>'+esc(g.nama)+'</b> <span class="mut small">PIC '+esc(g.pic||'—')+'</span></td><td>'+chipFor(done?'Done':'Pending')+'</td></tr>'+
    g.its.map(it=>'<tr><td class="mut small">'+esc(it.kode)+'</td><td colspan="3">'+esc(it.nama)+(it.wajib||/jika ada|if any/i.test(it.nama||'')?'':' <span class="mut small">(jika ada)</span>')+'</td><td></td></tr>').join('')+
    '<tr><td></td><td colspan="4">'+(done?'<div class="small"><b>Comment:</b> '+esc(f.note||'')+'</div><div class="mut small">Submitted '+esc(dfmt(f.tanggal||''))+' by '+esc(f.signed_name||f.done_by||'')+(f.via?' ('+esc(f.via)+')':'')+'</div>'
     :edit?'<div class="row" style="gap:8px;align-items:flex-start"><textarea rows="2" style="flex:1" data-inp="xobcm" data-r="'+r+'" data-k="'+g.no+'" aria-label="Comment of activity '+g.no+'" placeholder="Comment or description of the PIC">'+esc(cm)+'</textarea>'+B('Submit','xobsub',{sm:1,p:1,id:x.id+':'+g.no,r})+'</div><div class="mut small">The PIC submits in ESS, or HR submits here for the PIC. The date is the day of the submit.</div>'
     :'<span class="mut small">Waiting for the PIC.</span>')+'</td></tr>'}).join('');
  const dt=(k,l)=>'<label class="lbl"><span>'+l+'</span><input type="date" data-chg="xeihd" data-r="'+r+'" data-k="'+k+'" value="'+esc(hv(k))+'"'+(edit?'':' disabled')+'></label>';
  return '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>'+esc(d.judul||'FORM CHECK LIST KARYAWAN BERHENTI')+'</b><span class="mut small">'+esc(d.progress||'')+' done</span>'+
   (x.status==='Open'?'<span class="chip c-warn"><i></i>Final salary and Surat Keterangan Kerja held</span>':'')+(late?'<span class="chip c-bad"><i></i>Past the due date '+esc(dfmt(d.deadline))+'</span>':'')+'<span style="flex:1"></span>'+B('Print form','xobprint',{sm:1,id:x.id,r,i:'dl'})+'</div>'+
   '<div class="fg" style="padding:0 16px 8px"><div><span class="mut small">Nama</span><br>'+esc(x.full_name||'')+'</div><div><span class="mut small">NIK</span><br>'+esc(x.employee_no||'')+'</div><div><span class="mut small">Tanggal</span><br>'+esc(dfmt(d.form_date||''))+'</div>'+
   '<div><span class="mut small">Bagian</span><br>'+esc(d.bagian||'')+'</div><div><span class="mut small">Posisi</span><br>'+esc(d.posisi||'')+'</div><div><span class="mut small">Tanggal Kerja Terakhir</span><br>'+esc(dfmt(d.last_working_date||''))+(d.deadline?' <span class="mut small">(due '+esc(dfmt(d.deadline))+')</span>':'')+'</div></div>'+
   xTable([['No.'],['Activity and items'],[''],[''],['Status']],[rows],'No items.')+
   '<div class="fg" style="padding:8px 16px">'+dt('resign_letter_date','Surat Pengunduran Diri diterima tanggal')+dt('exit_form_date','Form Exit Interview diterima tanggal')+dt('completion_date','Tanggal penyelesaian (atasan)')+
   (d.confirmed_name?'<div class="small mut" style="align-self:end">Completion filled by '+esc(d.confirmed_name)+' ('+esc(d.confirmed_via||'')+')</div>':'')+'</div>'+
   (x.status==='Open'&&items.length&&!items.some(it=>it.status==='Pending')&&!hv('completion_date')?'<p class="small" style="padding:0 16px">Every activity is submitted. The direct superior fills the completion date in ESS (or HR fills it here); then the clearance is Closed.</p>':'')+
   '<div class="tbar">'+(edit?B('Save dates','xobsave',{p:1,i:'check',id:x.id,r}):'')+B('Close','xobcur',{id:'',r})+'</div></section>'};
 ACT.xobsave=(id,b)=>{const r=b.dataset.r,P=xp(r),x=(P.rows||[]).find(z=>String(z.id)===String(id));if(!x||!isNew(x))return _save(id,b);const hd=P.hd||{};
  const items=xObJ(x.data.items).map(it=>{const e=P.ed[it.kode]||{};return {kode:it.kode,status:e.status||it.status,note:e.note!=null?e.note:it.note,tanggal:(e.tanggal!=null?e.tanggal:it.tanggal)||null}});
  const body={version:x.version,items};['resign_letter_date','exit_form_date','completion_date'].forEach(k=>{if(hd[k]!=null)body[k]=hd[k]||null});
  srvWork('Saving…',async()=>{try{const d=await sapi('POST','offboarding/'+id+'/items',body);return ()=>{P.ed={};P.hd={};xAgain(r);toast(d.status==='Closed'?'The checklist is complete: the final salary and the Surat Keterangan Kerja are released.':'Saved: '+d.progress+' done.')}}
   catch(e){const m=Object.values(e.errors||{}).flat()[0];return ()=>toast(esc(m||e.message),'err')}}).then(f=>f&&f())};
 /* the paper form: header, note, the table NO | KEGIATAN | ITEM | PIC | TTD | TANGGAL, and the box of HRD */
 ACT.xobprint=(id,b)=>{const x=(xp(b.dataset.r).rows||[]).find(z=>String(z.id)===String(id));if(!x)return;const d=x.data,items=xObJ(d.items),g=[];
  items.forEach(it=>{let a=g[g.length-1];if(!a||a.no!==it.kegiatan_no)g.push(a={no:it.kegiatan_no,nama:it.kegiatan,pic:[it.pic_role,it.pic_name].filter(Boolean).join('<br>'),items:[]});a.items.push(it)});
  const w=window.open('','_blank');if(!w){toast('Allow pop-ups to see the form.','err');return}
  const f=v=>v?dfmt(v):'',ln=(l,v)=>'<td class="h"><span>'+l+':</span><b>'+esc(v||'')+'</b></td>';
  const body=g.map(a=>{const done=a.items.every(i=>i.status!=='Pending'),tg=done?a.items.map(i=>i.tanggal||'').sort().pop():'';
   return '<tr><td class="c">'+a.no+'.</td><td>'+esc(a.nama)+'</td><td>'+a.items.map(i=>'- '+esc(i.nama)).join('<br>')+'</td><td>'+a.pic+'</td><td></td><td class="c">'+esc(f(tg))+'</td></tr>'}).join('');
  const box=(k,l)=>'<div class="cb"><span class="sq">'+(d[k]?'✓':'')+'</span>'+l+' : <span class="u">'+esc(f(d[k]))+'</span></div>';
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc((d.judul||'Form Check List Karyawan Berhenti')+' '+x.employee_no)+'</title><style>'+
   'body{font:14px/1.5 Calibri,Arial,sans-serif;max-width:800px;margin:24px auto;color:#000}h1{text-align:center;font-size:24px;margin:0 0 18px}'+
   '.dl{border-top:3px double #000;border-bottom:1px solid #000;height:3px;margin:4px 0}table{border-collapse:collapse;width:100%}.hd td{padding:10px 8px 2px 0;width:33%}'+
   '.h span{margin-right:6px}.h b{font-weight:400;display:inline-block;min-width:60%;border-bottom:1px solid #000}.note{font-size:11.5px;margin:6px 0 14px}'+
   '.t th{background:#daeef3;border:1px solid #000;padding:3px;font-size:15px}.t td{border:1px solid #000;padding:4px 4px 18px;vertical-align:top}.c{text-align:center}'+
   '.t th:nth-child(1){width:4%}.t th:nth-child(2){width:27%}.t th:nth-child(3){width:33%}.t th:nth-child(4){width:16%}.t th:nth-child(5){width:10%}.t th:nth-child(6){width:10%}'+
   '.hrd{border:1px solid #000;margin-top:24px;padding:6px 8px}.cb{margin:4px 0}.sq{display:inline-block;width:18px;height:18px;border:2px solid #4bacc6;margin-right:10px;text-align:center;line-height:18px;vertical-align:middle}.u{display:inline-block;min-width:190px;border-bottom:1px solid #000}'+
   '@media print{button{display:none}body{margin:0 auto}}</style></head><body><button onclick="print()">Print / Save as PDF</button>'+
   '<h1>'+esc(d.judul||'FORM CHECK LIST KARYAWAN BERHENTI')+'</h1><div class="dl"></div><table class="hd"><tr>'+ln('Nama',x.full_name)+ln('NIK',x.employee_no)+ln('Tanggal',f(d.form_date))+'</tr><tr>'+ln('Bagian',d.bagian)+ln('Posisi',d.posisi)+ln('Tanggal Kerja Terakhir',f(d.last_working_date))+'</tr></table>'+
   '<div class="dl" style="margin-top:10px"></div><div class="note">'+(d.catatan?'Catatan : '+esc(d.catatan):'')+'</div>'+
   '<table class="t"><thead><tr><th>NO</th><th>KEGIATAN</th><th>ITEM</th><th>PIC</th><th>TTD</th><th>TANGGAL</th></tr></thead><tbody>'+body+'</tbody></table>'+
   '<div class="hrd">Di isi oleh Bagian HRD:'+box('resign_letter_date','Surat Pengunduran Diri diterima tanggal')+box('exit_form_date','Form Exit Interview diterima tanggal')+'</div></body></html>');w.document.close()}}

/* the Surat Keterangan Kerja and the Paklaring of a leaver wait for the exit clearance (the user, 05-12-2026) */
{const _p=ACT.xltprev;ACT.xltprev=function(){const a=arguments,P=xp(XLT),e=(DB[SRVPDC]||[]).find(x=>x.nik===P.e);
 if(!e||!e.tanggal_resign||!(P.k==='skk'||P.k==='pkl'))return _p.apply(this,a);
 sapi('GET','offboarding/hold?employee_no='+encodeURIComponent(e.nik)).then(h=>{if(h&&h.held)toast('The exit clearance of this employee is not complete ('+esc(h.progress||'')+' done). Finish the Offboarding Clearance first.','err');else _p.apply(this,a)},err=>toast(esc(err.message),'err'))}}

/* ---------- Exit Interview Setup: the Form Exit Interview of the user (05-12-2026) ----------
   Termination › Setup › Exit Interview Setup has the forms: sections (I. Alasan Pengunduran Diri, II. Kesan Pribadi) with
   questions in order: one choice, ticks, a text or Ya/Tidak, required or not, active or not, with a follow-up question asked
   on an answer ("Sebutkan alasan anda?"). A question marked "resign reason" counts in the recap of the reasons on the Exit
   Interview page. {company} and {group} in a text are the names of the company and the business group of the employee.
   Posting a termination makes the interview from the Active form of the company; saving it fills the date "Form Exit
   Interview diterima" of the clearance. The plain Exit Interview Questions of 04-12-2026 leave the menu. */
const XIS='/exit_interview_setup',XIS_T=['Single choice','Checkboxes','Text','Yes/No'];
const XIS_SAMPLE=[{judul:'Alasan Pengunduran Diri',pertanyaan:[{teks:'Apakah alasan anda mengundurkan diri dari {group}?',jenis:'Checkboxes',wajib:true,aktif:true,alasan:true,pilihan:'Pengembangan karir\nKeluarga\nMelanjutkan pendidikan\nAtasan\nLingkungan kerja\nKesehatan'}]},
 {judul:'Kesan Pribadi',pertanyaan:[{teks:'Hal positif apa yang anda rasakan selama bekerja di {group} dan menurut anda perlu dipertahankan?',jenis:'Text',wajib:true,aktif:true},
  {teks:'Jika ada kesempatan di masa mendatang, apakah anda bersedia kembali bekerja di {group}?',jenis:'Yes/No',wajib:true,aktif:true,lanjutan:{teks:'Sebutkan alasan anda?',jenis:'Text',kapan:'',wajib:true}}]}];
L(XIS,{ti:'Exit Interview Setup',c:'',f:''});navAdd30('trm-s',N('Exit Interview Setup',XIS));XNEW.push(XIS);
{const p=IDX['/exit_question'];if(p){p[p.length-1].hid=1}}
const xisOpts=q=>q.jenis==='Yes/No'?['Ya','Tidak']:String(q.pilihan||'').split(/[\r\n;]+/).map(s=>s.trim()).filter(Boolean);
function xisPage(r){const P=xp(r);
 if(!xLoad(r,async p=>{p.rows=await srvAll('modules/records?collection='+encodeURIComponent(r))}))return xWait(r,'Exit Interview Setup');
 return ph('Exit Interview Setup','The Form Exit Interview: sections and questions. Posting a termination makes the interview of the employee from the Active form of the company (else the form for all companies). Write {company} or {group} for the name of the company or the business group.',
   xBtn(r,'Add')?B('Add form','xisnew',{p:1,i:'plus'}):'')+
  '<section class="card" style="overflow:hidden">'+xTable([['Code'],['Name'],['Companies'],['Sections',1],['Questions',1],['Status'],['']],
   P.rows.map(x=>{const S=xcsJ(x.data.bagian);return '<tr><td class="mut">'+esc(x.data.kode||'')+'</td><td>'+esc(x.data.nama||'')+'</td><td>'+esc(x.data.perusahaan||'All')+'</td><td class="r">'+S.length+'</td><td class="r">'+S.reduce((n,s)=>n+(s.pertanyaan||[]).length,0)+'</td><td>'+xcsChip(x.status)+'</td><td>'+
    xcsBtns(r,x,'xis')+'</td></tr>'}),'No form yet. Add one, then Fill from the paper form.')+'</section>'+(P.ed?xisForm(r):'')}
function xisQ(q,at,ro,fu){const a=' data-at="'+at+'"',dis=ro?' disabled':'',ch=q.jenis==='Single choice'||q.jenis==='Checkboxes';
 return '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-start"><textarea rows="2" style="flex:1;min-width:300px" data-chg="xisq"'+a+' data-k="teks" aria-label="Question"'+dis+'>'+esc(q.teks||'')+'</textarea>'+
  '<select data-chg="xisq"'+a+' data-k="jenis" aria-label="Answer type"'+dis+'>'+XIS_T.map(t=>'<option'+(t===q.jenis?' selected':'')+'>'+t+'</option>').join('')+'</select>'+
  (ch?'<textarea rows="3" style="width:220px" data-chg="xisq"'+a+' data-k="pilihan" placeholder="one choice per line" aria-label="Choices"'+dis+'>'+esc(q.pilihan||'')+'</textarea>':'')+
  '<label class="small"><input type="checkbox" data-chg="xisq"'+a+' data-k="wajib"'+(q.wajib?' checked':'')+dis+'> Required</label>'+
  (fu?'':'<label class="small"><input type="checkbox" data-chg="xisq"'+a+' data-k="aktif"'+(q.aktif!==false?' checked':'')+dis+'> Active</label><label class="small"><input type="checkbox" data-chg="xisq"'+a+' data-k="alasan"'+(q.alasan?' checked':'')+dis+'> Resign reason (recap)</label>')+'</div>'}
function xisForm(r){const P=xp(r),E=P.ed,ro=!xBtn(r,E.id?'Edit':'Add')||E.posted;
 const inp=(k,l)=>'<label class="lbl"><span>'+l+'</span><input id="xis_'+k+'" data-chg="xish" data-k="'+k+'" value="'+esc(E[k]||'')+'"'+(ro||(k==='kode'&&E.id)?' disabled':'')+'></label>';
 const secs=E.secs.map((s,i)=>'<div class="card" style="padding:12px;margin:10px 0"><div class="row" style="gap:8px;align-items:center"><b>'+['I','II','III','IV','V','VI','VII','VIII','IX','X'][i]+'.</b>'+
   '<input style="flex:1" data-chg="xiss" data-i="'+i+'" value="'+esc(s.judul||'')+'" aria-label="Section title"'+(ro?' disabled':'')+'>'+(ro?'':B('↑','xissmv',{sm:1,id:i+':-1'})+B('↓','xissmv',{sm:1,id:i+':1'})+B('Remove','xissdel',{sm:1,id:i}))+'</div>'+
   (s.pertanyaan||[]).map((q,j)=>'<div style="border-top:1px solid var(--line,#e5e7eb);margin-top:8px;padding-top:8px"><div class="row" style="gap:6px"><b>'+(j+1)+'.</b><span style="flex:1"></span>'+(ro?'':B('↑','xisqmv',{sm:1,id:i+':'+j+':-1'})+B('↓','xisqmv',{sm:1,id:i+':'+j+':1'})+B(q.lanjutan?'No follow-up':'Add follow-up','xisfu',{sm:1,id:i+':'+j})+B('Remove','xisqdel',{sm:1,id:i+':'+j}))+'</div>'+xisQ(q,i+':'+j,ro)+
    (q.lanjutan?'<div style="margin:6px 0 0 28px"><div class="small mut">Follow-up, asked when the answer is <select data-chg="xisq" data-at="'+i+':'+j+':f" data-k="kapan" aria-label="Asked on"'+(ro?' disabled':'')+'><option value="">any answer</option>'+xisOpts(q).map(o=>'<option'+(o===q.lanjutan.kapan?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></div>'+xisQ(q.lanjutan,i+':'+j+':f',ro,1)+'</div>':'')+'</div>').join('')+
   (ro?'':'<div style="margin-top:8px">'+B('Add question','xisqadd',{sm:1,id:i,i:'plus'})+'</div>')+'</div>').join('');
 return '<section class="card" style="padding:16px;margin-top:16px"><div class="tbar"><b>'+(E.id?'Form '+esc(E.kode):'New form')+'</b>'+(E.posted?'<span class="mut small">Posted: read only. Copy it to a new draft to change it.</span>':E.id?'<span class="mut small">Draft: not used until it is posted.</span>':'')+'<span style="flex:1"></span>'+(ro?'':B('Fill from the paper form','xissample',{sm:1}))+'</div>'+
  '<fieldset style="border:0;padding:0;margin:0;min-width:0"'+(ro?' disabled':'')+'>'+'<div class="fg">'+inp('kode','Code')+inp('nama','Name')+inp('judul','Form title (empty = FORM EXIT INTERVIEW)')+'<div class="lbl"><span>For companies (none = all)</span>'+xcsCodes('xisco','/perusahaan',E.perusahaan,'xisadd','',ro)+'</div></div>'+
  '<div class="fg" style="margin-top:8px"><label class="lbl"><span>Answered by</span><select data-chg="xishr" data-k="responden">'+['Employee only','Employee and HRD'].map(o=>'<option'+(o===(E.responden||'Employee only')?' selected':'')+'>'+o+'</option>').join('')+'</select></label>'+
   (E.responden==='Employee and HRD'?'<label class="lbl"><span>HRD PIC type</span><select id="xis_hrd_pic_type" data-chg="xishr" data-k="hrd_pic_type"><option value="">Choose…</option>'+['Job title','Organization','Employee'].map(o=>'<option'+(o===E.hrd_pic_type?' selected':'')+'>'+o+'</option>').join('')+'</select></label>'+
    (E.hrd_pic_type?'<div class="lbl" id="xis_hrd_pic"><span>HRD PIC</span>'+xcsRp('xis_hp',' data-chg="xish" data-k="hrd_pic"',E.hrd_pic||'',E.hrd_pic_type==='Job title'?xcsM('/posisi'):E.hrd_pic_type==='Organization'?xcsM('/department'):xcsEmps(),'Type to search…')+'</div>':''):'')+'</div>'+
  '<label class="lbl" style="display:block;margin-top:8px"><span>Opening text (optional)</span><textarea rows="2" style="width:100%" data-chg="xish" data-k="pengantar"'+(ro?' disabled':'')+'>'+esc(E.pengantar||'')+'</textarea></label>'+
  '<h4 style="margin:14px 0 4px">Sections</h4>'+(secs||'<p class="mut">No section yet.</p>')+(ro?'':B('Add section','xissadd',{sm:1,i:'plus'}))+
  '</fieldset><div class="tbar" style="margin-top:12px">'+(ro?'':B('Save','xissave',{p:1,i:'check'}))+B('Close','xisclose')+'</div></section>'}
const xisE=()=>xp(XIS).ed,xisAt=at=>{const [i,j,f]=String(at).split(':'),q=xisE().secs[+i].pertanyaan[+j];return f?q.lanjutan:q},xisCp=o=>JSON.parse(JSON.stringify(o));
const xisIn=S=>S.map(s=>Object.assign({},s,{pertanyaan:(s.pertanyaan||[]).map(q=>Object.assign({},q,{pilihan:Array.isArray(q.pilihan)?q.pilihan.join('\n'):(q.pilihan||'')},q.lanjutan?{lanjutan:Object.assign({},q.lanjutan,{pilihan:Array.isArray(q.lanjutan.pilihan)?q.lanjutan.pilihan.join('\n'):(q.lanjutan.pilihan||'')})}:{}))}));
ACT.xisnew=()=>{xp(XIS).ed={kode:'',nama:'Form Exit Interview',judul:'',pengantar:'',perusahaan:'',secs:[]};render()};
ACT.xisopen=id=>{const x=xp(XIS).rows.find(z=>String(z.id)===String(id));if(!x)return;const d=x.data;xp(XIS).ed={posted:x.status!=='Open',id:x.id,version:x.version,kode:d.kode||'',nama:d.nama||'',judul:d.judul||'',pengantar:d.pengantar||'',perusahaan:d.perusahaan||'',responden:d.responden||'Employee only',hrd_pic_type:d.hrd_pic_type||'',hrd_pic:d.hrd_pic||'',secs:xisIn(xcsJ(d.bagian))};render()};
ACT.xisclose=()=>{xp(XIS).ed=null;render()};
ACT.xissample=()=>{const E=xisE();if(E.secs.length&&!confirm('Replace the sections with those of the paper form?'))return;E.secs=xisCp(XIS_SAMPLE);render();toast('Filled. {group} prints the name of the business group of the employee.')};
CHG.xisadd=el=>{if(!el.value)return;const E=xisE(),C=String(E.perusahaan||'').split(',').map(x=>x.trim()).filter(Boolean);if(!C.includes(el.value))C.push(el.value);E.perusahaan=C.join(',')};
CHG.xish=el=>{xisE()[el.dataset.k]=el.value};
CHG.xishr=el=>{const E=xisE();E[el.dataset.k]=el.value;if(el.dataset.k!=='hrd_pic')E.hrd_pic='';if(el.dataset.k==='responden'&&el.value!=='Employee and HRD')E.hrd_pic_type='';render()};
CHG.xiss=el=>{xisE().secs[+el.dataset.i].judul=el.value};
CHG.xisq=el=>{const q=xisAt(el.dataset.at),k=el.dataset.k;q[k]=el.type==='checkbox'?el.checked:el.value;if(k==='jenis'||k==='pilihan')render()};
ACT.xissadd=()=>{xisE().secs.push({judul:'',pertanyaan:[{teks:'',jenis:'Text',wajib:false,aktif:true}]});render()};
ACT.xissdel=i=>{xisE().secs.splice(+i,1);render()};
ACT.xissmv=v=>{const [i,d]=String(v).split(':').map(Number),A=xisE().secs,j=i+d;if(j<0||j>=A.length)return;[A[i],A[j]]=[A[j],A[i]];render()};
ACT.xisqadd=i=>{xisE().secs[+i].pertanyaan.push({teks:'',jenis:'Text',wajib:false,aktif:true});render()};
ACT.xisqdel=v=>{const [i,j]=String(v).split(':').map(Number);xisE().secs[i].pertanyaan.splice(j,1);render()};
ACT.xisqmv=v=>{const [i,j,d]=String(v).split(':').map(Number),A=xisE().secs[i].pertanyaan,k=j+d;if(k<0||k>=A.length)return;[A[j],A[k]]=[A[k],A[j]];render()};
ACT.xisfu=v=>{const q=xisAt(v);if(q.lanjutan)delete q.lanjutan;else q.lanjutan={teks:'Sebutkan alasan anda?',jenis:'Text',kapan:'',wajib:false};render()};
ACT.xissave=()=>{const E=xisE();{const miss=['kode','nama'].find(k=>!E.id&&!String(E[k]||'').trim()||k==='nama'&&!String(E.nama||'').trim());if(miss)return xcsErr({errors:{[miss]:['Fill this in first.']}},'xis_')}
 const data={nama:E.nama,judul:E.judul,pengantar:E.pengantar,perusahaan:E.perusahaan,responden:E.responden||'Employee only',hrd_pic_type:E.responden==='Employee and HRD'?E.hrd_pic_type||'':'',hrd_pic:E.responden==='Employee and HRD'?E.hrd_pic||'':'',bagian:JSON.stringify(E.secs)};if(!E.id)data.kode=E.kode;
 srvWork('Saving…',async()=>{try{await (E.id?sapi('PUT','modules/records/'+E.id,{version:E.version,data}):sapi('POST','modules/records',{collection:XIS,request_id:crypto.randomUUID(),data}));
   return ()=>{xp(XIS).ed=null;xAgain(XIS);toast('The form is saved.')}}
  catch(e){return ()=>xcsErr(e,'xis_')}}).then(f=>f&&f())};
ACT.xisst=id=>{const x=xcsRow(XIS,id);if(!x)return;if(x.status==='Open')return;
 srvWork('Saving…',async()=>{try{await sapi('POST','modules/records/'+id+'/status',{version:x.version,status:x.status==='Active'?'Inactive':'Active'});return ()=>xAgain(XIS)}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
SRVX[XIS]=xisPage;
{const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);SRVX[XIS]=xisPage;return out}}

/* the interview of a leaving employee, made from the form: sections, ticks, Ya/Tidak and follow-ups; printed as the paper form */
{const _form=xEiForm,_save=ACT.xeisave,isNew=x=>xObJ(x.data.answers).some(q=>'bagian_no' in q),two=x=>x.data.responden==='Employee and HRD',
  part=(P,x)=>two(x)&&P.part!=='employee'?'hrd':'employee',ak=(P,x)=>part(P,x)==='hrd'?'answers_hrd':'answers',done=(P,x)=>two(x)&&!!x.data[part(P,x)==='hrd'?'hrd_done':'employee_done'];
 const val=(P,q)=>P.ed[q.kode]!=null?P.ed[q.kode]:q.jawaban,asked=(P,qs,q)=>{if(!q.parent)return true;const p=val(P,qs.find(z=>z.kode===q.parent)||{});return Array.isArray(p)?(q.kapan?p.includes(q.kapan):p.length>0):(p!==''&&p!=null&&(!q.kapan||p===q.kapan))};
 xEiForm=function(r,x){if(!isNew(x))return _form(r,x);const P=xp(r);P.ed=P.ed||{};const open=x.status==='Open'&&!done(P,x),qs=xObJ(x.data[ak(P,x)]),d=x.data,pt=part(P,x);let sec=0;
  const tabs=two(x)?'<div class="tbar">'+B('Employee answers'+(d.employee_done?' ✓':''),'xeipart',{sm:1,id:'employee',r,p:pt==='employee'?1:0})+B('HRD interview'+(d.hrd_done?' ✓':''),'xeipart',{sm:1,id:'hrd',r,p:pt==='hrd'?1:0})+
   '<span class="mut small">'+(pt==='hrd'?'HRD PIC: '+esc(d.hrd_role||d.hrd_pic||'')+(d.hrd_done?' · done '+esc(dfmt(d.hrd_done)):''):(d.employee_done?'Answered '+esc(dfmt(d.employee_done))+(d.employee_by?' by '+esc(d.employee_by):''):'The employee answers in ESS, or HR fills it here.'))+'</span></div>':'';
  const head=open?'<div class="fg" style="padding:12px 16px"><label class="lbl"><span>Interview Date</span><input type="date" data-chg="xeihd" data-r="'+r+'" data-k="interview_date" value="'+esc(P.hd&&P.hd.interview_date||d.interview_date||'')+'"></label><label class="lbl"><span>Interviewer</span><input data-chg="xeihd" data-r="'+r+'" data-k="interviewer" value="'+esc(P.hd&&P.hd.interviewer||(two(x)&&pt==='employee'?x.full_name:d.interviewer)||'')+'"></label></div>'
   :'<p class="mut small" style="padding:0 16px">'+esc(dfmt(d.interview_date||''))+' · '+esc(d.interviewer||'')+'</p>';
  const body=qs.map(q=>{let h='';if(q.bagian_no!==sec){sec=q.bagian_no;h='<h4 style="margin:16px 0 4px">'+['I','II','III','IV','V','VI','VII','VIII','IX','X'][sec-1]+'. '+esc(q.bagian)+'</h4>'}
   const a=val(P,q),on=asked(P,qs,q),at=' data-r="'+r+'" data-k="'+esc(q.kode)+'" aria-label="'+esc(q.pertanyaan)+'"';
   let c;if(!open)c='<div>'+esc(Array.isArray(a)?a.join(', '):a||'—')+'</div>';
   else if(q.jenis==='Checkboxes')c='<div class="row" style="gap:14px;flex-wrap:wrap">'+q.pilihan.map(o=>'<label class="small"><input type="checkbox" data-chg="xeick"'+at+' value="'+esc(o)+'"'+((a||[]).includes(o)?' checked':'')+'> '+esc(o)+'</label>').join('')+'</div>';
   else if(q.jenis==='Text')c='<textarea rows="3" style="width:100%" data-chg="xeied"'+at+(on?'':' disabled')+'>'+esc(a||'')+'</textarea>';
   else c='<div class="row" style="gap:14px;flex-wrap:wrap">'+q.pilihan.map(o=>'<label class="small"><input type="radio" name="eq_'+esc(q.kode)+'" data-chg="xeied1"'+at+' value="'+esc(o)+'"'+(o===a?' checked':'')+(on?'':' disabled')+'> '+esc(o)+'</label>').join('')+'</div>';
   return h+'<div style="margin:10px 0'+(q.parent?';padding-left:28px':'')+(on?'':';opacity:.5')+'"><div><b>'+esc(q.pertanyaan)+(q.wajib?' (required)':'')+'</b></div>'+c+'</div>'}).join('');
  return '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>'+esc(d.judul||'FORM EXIT INTERVIEW')+' · '+esc(x.full_name||'')+'</b><span style="flex:1"></span>'+B('Print form','xeiprint',{sm:1,id:x.id,r,i:'dl'})+'</div>'+
   '<div class="fg" style="padding:0 16px">'+[['NIK',x.employee_no],['Nama',x.full_name],['Jabatan',d.jabatan],['Atasan',d.atasan],['Tanggal Join',dfmt(d.join_date||'')],['Tanggal Resign',dfmt(d.resign_date||'')]].map(([l,v])=>'<div><span class="mut small">'+l+'</span><br>'+esc(v||'')+'</div>').join('')+'</div>'+
   tabs+head+(d.pengantar?'<p style="padding:0 16px">'+esc(d.pengantar)+'</p>':'')+'<div style="padding:0 16px 8px">'+body+'</div>'+
   '<div class="tbar">'+(open?B('Save','xeisave',{p:1,i:'check',id:x.id,r}):'')+B('Close','xobcur',{id:'',r})+'</div></section>'};
 CHG.xeick=el=>{const P=xp(el.dataset.r),x=(P.rows||[]).find(z=>String(z.id)===String(P.cur)),q=x&&xObJ(x.data[ak(P,x)]).find(z=>z.kode===el.dataset.k);if(!q)return;
  const s=new Set(val(P,q)||[]);el.checked?s.add(el.value):s.delete(el.value);P.ed[q.kode]=q.pilihan.filter(o=>s.has(o));render()};
 CHG.xeied1=el=>{xp(el.dataset.r).ed[el.dataset.k]=el.value;render()};
 ACT.xeisave=(id,b)=>{const r=b.dataset.r,P=xp(r),x=(P.rows||[]).find(z=>String(z.id)===String(id));if(!x||!isNew(x))return _save(id,b);const hd=P.hd||{},qs=xObJ(x.data[ak(P,x)]),answers={},pt=part(P,x);
  qs.forEach(q=>{answers[q.kode]=asked(P,qs,q)?val(P,q):(q.jenis==='Checkboxes'?[]:'')});
  srvWork('Saving…',async()=>{try{const d=await sapi('POST','exit-interview/'+id+'/answers',{version:x.version,interview_date:hd.interview_date||x.data.interview_date||'',interviewer:hd.interviewer||(two(x)&&pt==='employee'?x.full_name:x.data.interviewer)||'',answers,part:pt});
    return ()=>{P.ed={};P.hd={};P.cur='';xAgain(r);xAgain(XOB);toast(d.status==='Closed'?'The exit interview is saved and Closed.':'Saved. The other part of the interview is still open.')}}
   catch(e){const E=e.errors||{},k=Object.keys(E)[0],q=k&&qs.find(z=>'answers.'+z.kode===k),m=k&&E[k][0];return ()=>toast(esc(m?(q?q.pertanyaan+' — ':'')+m:e.message),'err')}}).then(f=>f&&f())};
 ACT.xeiprint=(id,b)=>{const x=(xp(b.dataset.r).rows||[]).find(z=>String(z.id)===String(id));if(!x)return;const d=x.data,qs=xObJ(d.answers);
  const w=window.open('','_blank');if(!w){toast('Allow pop-ups to see the form.','err');return}
  const box=on=>'<span class="sq">'+(on?'✓':'')+'</span>',f=v=>v?dfmt(v):'';let sec=0,n=0;
  const body=qs.map(q=>{let h='';if(q.bagian_no!==sec){sec=q.bagian_no;n=0;h='<h3>'+['I','II','III','IV','V','VI','VII','VIII','IX','X'][sec-1]+'. '+esc(q.bagian).toUpperCase()+'</h3>'}
   const a=q.jawaban,many=qs.filter(z=>z.bagian_no===sec&&!z.parent).length>1,no=!q.parent&&many?(++n)+'. ':'';
   const c=q.jenis==='Text'?'<div class="ln">'+esc(a||'')+'</div>':'<div class="ch">'+q.pilihan.map(o=>'<span class="op">'+box(Array.isArray(a)?a.includes(o):a===o)+esc(o)+'</span>').join('')+'</div>';
   return h+'<div class="q'+(q.parent?' f':'')+'"><p>'+no+esc(q.pertanyaan)+'</p>'+c+'</div>'}).join('');
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc((d.judul||'Form Exit Interview')+' '+x.employee_no)+'</title><style>'+
   'body{font:14px/1.5 Calibri,Arial,sans-serif;max-width:800px;margin:24px auto;color:#000}h1{text-align:center;font-size:22px;margin:0 0 16px}h3{font-size:15px;margin:20px 0 6px}'+
   '.hd{border-collapse:collapse;width:100%;border-top:3px double #000;border-bottom:3px double #000}.hd td{padding:6px 4px;width:16%}.hd td.v{width:34%;border-bottom:1px solid #000}'+
   '.q{margin:6px 0 10px 18px}.q.f{margin-left:36px}.q p{margin:2px 0 4px}.ch{display:flex;flex-wrap:wrap;gap:6px 28px}.op{display:inline-flex;align-items:center;width:30%}'+
   '.sq{display:inline-block;width:16px;height:16px;border:1.5px solid #000;margin-right:8px;text-align:center;line-height:16px}.ln{min-height:54px;border-bottom:1px solid #000;background:repeating-linear-gradient(transparent 0 26px,#000 26px 27px);white-space:pre-wrap}'+
   '.sig{display:flex;justify-content:space-between;margin-top:40px}.sig div{width:40%;text-align:center}@media print{button{display:none}body{margin:0 auto}}</style></head><body><button onclick="print()">Print / Save as PDF</button>'+
   '<h1>'+esc(d.judul||'FORM EXIT INTERVIEW')+'</h1><table class="hd"><tr><td>NIK</td><td class="v">'+esc(x.employee_no||'')+'</td><td>Tanggal Join</td><td class="v">'+esc(f(d.join_date))+'</td></tr>'+
   '<tr><td>Nama</td><td class="v">'+esc(x.full_name||'')+'</td><td>Tanggal Resign</td><td class="v">'+esc(f(d.resign_date))+'</td></tr><tr><td>Jabatan</td><td class="v">'+esc(d.jabatan||'')+'</td><td>Atasan</td><td class="v">'+esc(d.atasan||'')+'</td></tr></table>'+
   (d.pengantar?'<p>'+esc(d.pengantar)+'</p>':'')+body+
   '<div class="sig"><div>Karyawan<br><br><br><br>( '+esc(x.full_name||'')+' )</div><div>Pewawancara'+(d.interview_date?', '+esc(f(d.interview_date)):'')+'<br><br><br><br>( '+esc(d.interviewer||'____________________')+' )</div></div></body></html>');w.document.close()}}

/* the recap of the resign reasons for HR, on the Exit Interview page */
{const _pg=xObPage,XRS='/exit_reasons';
 xObPage=function(r){const h=_pg(r);if(r!==XEI)return h;const P=xp(XRS);P.from=P.from||TODAY.slice(0,4)+'-01-01';P.to=P.to||TODAY;
  const res=P.res,tbl=res?(res.rows.length?xTable([['Question'],['Reason'],['Employees',1],['% of interviews',1]],res.rows.map(x=>'<tr><td class="mut small">'+esc(x.question)+'</td><td>'+esc(x.reason)+'</td><td class="r">'+x.count+'</td><td class="r">'+x.percent+'%</td></tr>')):'<p class="mut" style="padding:0 16px">No reason answered in this period.</p>'):'';
  return h+'<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar" style="gap:10px;flex-wrap:wrap"><b>Resign reasons recap</b><label class="small">From <input type="date" data-chg="xrsf" data-k="from" value="'+P.from+'"></label><label class="small">To <input type="date" data-chg="xrsf" data-k="to" value="'+P.to+'"></label>'+
   B('Show','xrsgo',{sm:1,p:1})+(res?'<span class="mut small">'+res.interviews+' interview(s) done</span>'+B('Excel','xrsxl',{sm:1}):'')+'</div>'+tbl+'</section>'};
 CHG.xrsf=el=>{xp(XRS)[el.dataset.k]=el.value};
 ACT.xrsgo=()=>{const P=xp(XRS);srvWork('Loading…',async()=>{try{P.res=await sapi('GET','exit-interview/reasons?from='+P.from+'&to='+P.to);return render}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
 ACT.xrsxl=()=>{const P=xp(XRS),hd=v=>({v,s:XS.hd});saveXlsx('Resign reasons '+P.from+' '+P.to,xlsxBook([{name:'Reasons',rows:[['Question','Reason','Employees','% of interviews'].map(hd)].concat(P.res.rows.map(x=>[x.question,x.reason,x.count,x.percent]))}]))};
 {const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);[XOB,XEI].forEach(r=>{if(XMOD[r])SRVX[r]=xObPage});return out}}}

/* ---------- Posted terminations without a clearance or an exit interview (the user, 05-12-2026) ----------
   Only posting makes them, so a termination imported as Posted from the old HRIS, uploaded and posted before the setup
   existed, or posted while no setup was Active has none. Both pages list those from a date (old leavers need none); HR ticks
   the ones to make and Make makes them from the setups of now. */
{const _pg=xObPage,XMS='/offboarding_missing';
 const card=r=>{const P=xp(XMS);if(P.from==null){const d=new Date(TODAY);d.setMonth(d.getMonth()-1);P.from=d.toISOString().slice(0,7)+'-01'}P.sel=P.sel||new Set();const res=P.res,can=xBtn(XOB,'Edit');
  const warn=res&&!res.ready.clearance&&!res.ready.interview?'<p class="small" style="padding:0 16px;color:#b45309">There is no Active Exit Clearance Setup or Exit Interview Setup yet, so nothing can be made. Make one first in Termination › Setup.</p>':'';
  const tbl=res?(res.rows.length?xTable([[can?'<input type="checkbox" data-chg="xmsall" aria-label="All"'+(res.rows.every(x=>P.sel.has(x.id))?' checked':'')+'>':''],['Emp ID'],['Name'],['Termination No'],['Effective Date'],['Clearance'],['Exit Interview']],
    res.rows.map(x=>'<tr><td>'+(can?'<input type="checkbox" data-chg="xmsone" data-id="'+x.id+'" aria-label="Choose '+esc(x.employee_no)+'"'+(P.sel.has(x.id)?' checked':'')+'>':'')+'</td><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.number||'')+'</td><td>'+esc(dfmt(x.effective_date))+'</td><td>'+(x.has_sheet?'Made':'<span class="mut">None</span>')+'</td><td>'+(x.has_interview?'Made':'<span class="mut">None</span>')+'</td></tr>'))
    +(res.total>res.rows.length?'<p class="mut small" style="padding:0 16px">The first '+res.rows.length+' of '+res.total+' are shown. Make these, then Show again.</p>':''):'<p class="mut" style="padding:0 16px">Every posted termination from this date has its clearance and exit interview.</p>'):'';
  return '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar" style="gap:10px;flex-wrap:wrap"><b>Posted terminations without a checklist</b><label class="small">Leaving from <input type="date" data-chg="xmsf" value="'+esc(P.from)+'"></label>'+
   B('Show','xmsgo',{sm:1,p:1})+(res?'<span class="mut small">'+res.total+' termination(s)</span>':'')+(res&&res.rows.length&&can?B('Make for '+P.sel.size+' chosen','xmsmake',{sm:1,p:1,dis:!P.sel.size}):'')+'</div>'+
   '<p class="mut small" style="padding:0 16px">Imported or uploaded terminations, and those posted before a setup existed, have none. Choose the leavers who still need one; a new checklist holds the final salary and the Surat Keterangan Kerja until it is complete.</p>'+warn+tbl+'</section>'};
 xObPage=function(r){const h=_pg(r);return r===XOB||r===XEI?h+card(r):h};
 CHG.xmsf=el=>{const P=xp(XMS);P.from=el.value;P.res=null;P.sel=new Set();render()};
 CHG.xmsone=el=>{const P=xp(XMS),id=+el.dataset.id;el.checked?P.sel.add(id):P.sel.delete(id);render()};
 CHG.xmsall=el=>{const P=xp(XMS);P.sel=new Set(el.checked?P.res.rows.map(x=>x.id):[]);render()};
 ACT.xmsgo=()=>{const P=xp(XMS);srvWork('Loading…',async()=>{try{P.res=await sapi('GET','offboarding/missing?limit=500'+(P.from?'&from='+P.from:''));P.sel=new Set();return render}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
 ACT.xmsmake=()=>{const P=xp(XMS),ids=[...P.sel];if(!ids.length)return;
  srvWork('Making…',async()=>{try{const d=await sapi('POST','offboarding/make',{ids});return ()=>{toast('Made '+d.sheets+' clearance(s) and '+d.interviews+' exit interview(s).');P.sel=new Set();xAgain(XOB);xAgain(XEI);ACT.xmsgo()}}
   catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
 {const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);[XOB,XEI].forEach(r=>{if(XMOD[r])SRVX[r]=xObPage});return out}}}

/* ---------- A chosen checklist or interview opens at the top, in place of the list (the user, 05-12-2026) ----------
   It was drawn under the list and the paging, so "Check items" seemed to do nothing. Back to the list returns. The page
   texts name the setups of now. */
{const _pg=xObPage;
 xObPage=function(r){const P=xp(r),iv=r===XEI;
  // after a Submit or Save (xAgain) the list is read again first; before (QA, 08-12-2026) the open sheet kept the old rows
  // until the page was reloaded, so a submitted activity still showed Pending and the next submit sent an old version
  if((r===XOB||r===XEI)&&P.cur&&P.st!=='ok'){const h=_pg(r);if(P.st!=='ok')return h}
  const cur=(P.rows||[]).find(x=>String(x.id)===String(P.cur));
  if(!cur||(r!==XOB&&r!==XEI))return _pg(r).replace('Termination › Setup › Clearance Items','Termination › Setup › Exit Clearance Setup').replace('Termination › Setup › Exit Interview Questions','Termination › Setup › Exit Interview Setup');
  return ph(iv?'Exit Interview':'Offboarding Clearance',esc(cur.employee_no+' · '+(cur.full_name||'')+' · '+(cur.data.termination_no||'')),B('Back to the list','xobcur',{id:'',r,i:'undo'}))+(iv?xEiForm(r,cur):xObForm(r,cur))};
 const _cur=ACT.xobcur;ACT.xobcur=function(){const out=_cur.apply(this,arguments);window.scrollTo(0,0);return out};
 {const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);[XOB,XEI].forEach(r=>{if(XMOD[r])SRVX[r]=xObPage});return out}}}

/* ---------- Exit Analysis: dashboard and Excel report of the leavers (the user, 05-12-2026) ----------
   Not only administration: the leavers of a period with the reason of their termination, the reasons they gave in the exit
   interview (the questions marked "Resign reason"), the Ya/Tidak answers (e.g. would come back), counted by organization,
   job level and length of service, and the clearance (complete, open, overdue, the activities still open). Excel has every
   table and one row per leaver with every answer. */
const XEA='/exit_analysis';
L(XEA,{ti:'Exit Analysis',c:'',f:''});LIVE.add(XEA);navAdd30('trm-a',N('Exit Analysis',XEA));XNEW.push(XEA);
const xeaLos=(j,r)=>{if(!j||!r)return 'Not known';const y=(new Date(r)-new Date(j))/31557600000;return y<1?'< 1 year':y<3?'1 - 3 years':y<5?'3 - 5 years':y<10?'5 - 10 years':'10 years +'};
const XEA_LOS=['< 1 year','1 - 3 years','3 - 5 years','5 - 10 years','10 years +','Not known'];
function xeaCalc(R){const reasons=x=>x.interview&&x.interview.status==='Closed'?[].concat(...x.interview.answers.filter(q=>q.alasan).map(q=>[].concat(q.jawaban||[]))).filter(Boolean):[];
 const done=R.filter(x=>x.interview&&x.interview.status==='Closed'),cnt=(L,f)=>{const m={};L.forEach(x=>[].concat(f(x)).forEach(k=>{m[k]=(m[k]||0)+1}));return Object.entries(m).sort((a,b)=>b[1]-a[1])};
 const group=f=>{const g={};R.forEach(x=>{const k=f(x);(g[k]=g[k]||[]).push(x)});return Object.entries(g).map(([k,L])=>{const top=cnt(L,reasons);return {k,n:L.length,iv:L.filter(x=>x.interview&&x.interview.status==='Closed').length,top:top.slice(0,3).map(t=>t[0]+' ('+t[1]+')').join(', ')}}).sort((a,b)=>b.n-a.n)};
 const yn={};done.forEach(x=>x.interview.answers.filter(q=>q.jenis==='Yes/No'&&q.jawaban).forEach(q=>{const o=yn[q.pertanyaan]=yn[q.pertanyaan]||{Ya:0,Tidak:0};o[q.jawaban]=(o[q.jawaban]||0)+1}));
 const cl=R.filter(x=>x.clearance),open=cl.filter(x=>x.clearance.status==='Open');
 return {R,done,reasons,byReason:cnt(done,reasons),byTerm:group(x=>nmOf('/__terminasi',x.reason_code)||x.reason_code||'Not filled'),byOrg:group(x=>nmOf('/department',x.department_code)||x.department_code||'-'),
  byLevel:group(x=>nmOf('/tingkat_jabatan',x.job_level_code)||x.job_level_code||'-'),byLos:group(x=>xeaLos(x.join_date,x.effective_date)).sort((a,b)=>XEA_LOS.indexOf(a.k)-XEA_LOS.indexOf(b.k)),
  yn:Object.entries(yn),cl,closed:cl.filter(x=>x.clearance.status==='Closed'),open,late:open.filter(x=>x.clearance.deadline&&x.clearance.deadline<TODAY),pend:cnt(open,x=>x.clearance.pending)}}
/* the highlights of Exit Analysis: leavers per month, why they left, the kind of termination, how long they stayed (the user, 05-12-2026) */
const XEA_COL=['#4f46e5','#0ea5e9','#f59e0b','#10b981','#ef4444','#8b5cf6','#94a3b8'];
function xeaHi(A){const pc=(a,b)=>b?Math.round(a*100/b):0,top=(L,n)=>{const t=L.slice(0,n),rest=L.slice(n).reduce((a,x)=>a+x[1],0);return rest?t.concat([['Other',rest]]):t};
 const card=(t,h)=>'<div class="card" style="padding:12px 14px;min-width:0"><div class="small" style="font-weight:600;margin-bottom:6px">'+t+'</div>'+h+'</div>',none='<p class="mut small">No data in this period.</p>';
 // leavers per month: columns
 const m={};A.R.forEach(x=>{const k=String(x.effective_date||'').slice(0,7);if(k)m[k]=(m[k]||0)+1});const ms=Object.keys(m).sort(),mx=Math.max(1,...Object.values(m)),W=Math.max(1,ms.length),bw=Math.min(36,260/W);
 const cols=ms.length?'<svg viewBox="0 0 300 150" style="width:100%;height:170px" role="img" aria-label="Leavers per month">'+ms.map((k,i)=>{const h=Math.round(m[k]*105/mx),x=20+i*(260/W)+(260/W-bw)/2;
   return '<g><title>'+esc(k)+': '+m[k]+'</title><rect x="'+x+'" y="'+(120-h)+'" width="'+bw+'" height="'+h+'" rx="3" fill="#4f46e5"></rect><text x="'+(x+bw/2)+'" y="'+(116-h)+'" font-size="9" text-anchor="middle" fill="currentColor">'+m[k]+'</text>'+
   (W<=12||i%Math.ceil(W/12)===0?'<text x="'+(x+bw/2)+'" y="134" font-size="8" text-anchor="middle" fill="currentColor" opacity=".7">'+esc(k.slice(2).replace('-','/'))+'</text>':'')+'</g>'}).join('')+'<line x1="16" y1="120" x2="290" y2="120" stroke="currentColor" opacity=".25"></line></svg>':none;
 // a donut with its legend
 const donut=(L,label)=>{const tot=L.reduce((a,x)=>a+x[1],0);if(!tot)return none;let a0=-Math.PI/2;
   const arcs=L.map(([k,n],i)=>{const a1=a0+2*Math.PI*n/tot,big=a1-a0>Math.PI?1:0,p=(a,r)=>(60+r*Math.cos(a)).toFixed(2)+' '+(60+r*Math.sin(a)).toFixed(2);
    const d=L.length===1?'M60 8 A52 52 0 1 1 59.99 8 L59.99 30 A30 30 0 1 0 60 30 Z':'M'+p(a0,52)+' A52 52 0 '+big+' 1 '+p(a1,52)+' L'+p(a1,30)+' A30 30 0 '+big+' 0 '+p(a0,30)+' Z';a0=a1;
    return '<path d="'+d+'" fill="'+XEA_COL[i%XEA_COL.length]+'"><title>'+esc(k)+': '+n+' ('+pc(n,tot)+'%)</title></path>'}).join('');
   return '<div style="display:flex;gap:12px;align-items:center"><svg viewBox="0 0 120 120" style="width:120px;height:120px;flex:none" role="img" aria-label="'+esc(label)+'">'+arcs+'<text x="60" y="64" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor">'+tot+'</text></svg>'+
    '<div class="small" style="min-width:0">'+L.map(([k,n],i)=>'<div style="display:flex;gap:6px;align-items:center;margin:3px 0"><i style="width:10px;height:10px;border-radius:2px;flex:none;background:'+XEA_COL[i%XEA_COL.length]+'"></i><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(k)+'</span><b style="margin-left:auto;padding-left:6px">'+pc(n,tot)+'%</b></div>').join('')+'</div></div>'};
 const kind={};A.R.forEach(x=>{const k=(refFind('/__terminasi',x.reason_code)||{}).kategori||'Not set';kind[k]=(kind[k]||0)+1});
 const los=A.byLos.map(g=>[g.k,g.n]),lmx=Math.max(1,...los.map(x=>x[1]));
 const losH=los.length?los.map(([k,n])=>'<div style="display:grid;grid-template-columns:90px 1fr 34px;gap:8px;align-items:center;margin:5px 0" class="small"><span>'+esc(k)+'</span><div style="background:rgba(99,102,241,.12);border-radius:4px;height:12px"><div style="width:'+pc(n,lmx)+'%;background:#0ea5e9;height:12px;border-radius:4px"></div></div><span class="r">'+n+'</span></div>').join(''):none;
 // the sentences: what stands out
 const r1=A.byReason[0],o1=A.byOrg[0],l1=A.byLos.slice().sort((a,b)=>b.n-a.n)[0],vol=kind.Voluntary||0;
 const said=[r1&&'Top resign reason: <b>'+esc(r1[0])+'</b> ('+pc(r1[1],A.done.length)+'% of the interviews).',o1&&'Most leavers from <b>'+esc(o1.k)+'</b>: '+o1.n+' of '+A.R.length+'.',
  l1&&'Most left after <b>'+esc(l1.k)+'</b> of service ('+pc(l1.n,A.R.length)+'%).',A.R.length&&'<b>'+pc(vol,A.R.length)+'%</b> left voluntarily.',A.late.length&&'<b>'+A.late.length+'</b> clearance(s) past the due date.'].filter(Boolean);
 return (said.length?'<div class="card" style="padding:10px 14px;margin-top:12px;border-left:4px solid #4f46e5"><div class="small" style="font-weight:600">Highlights</div><ul class="small" style="margin:4px 0 0 18px;padding:0">'+said.map(t=>'<li>'+t+'</li>').join('')+'</ul></div>':'')+
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:12px">'+card('Leavers per month',cols)+card('Why they left (exit interview)',donut(top(A.byReason,5),'Resign reasons'))+
  card('Kind of termination',donut(Object.entries(kind).sort((a,b)=>b[1]-a[1]),'Kind of termination'))+card('Length of service',losH)+'</div>'}
SRVX[XEA]=r=>{const P=xp(r);P.from=P.from||TODAY.slice(0,4)+'-01-01';P.to=P.to||TODAY;
 if(!xLoad(r,async p=>{p.rows=await sapi('GET','exit-interview/analysis?from='+p.from+'&to='+p.to)}))return xWait(r,'Exit Analysis');
 /* Business Group beside Company (the user, 15-12-2026): the companies of the group; rows of other groups are left out */
 /* Business Group and Company, several of each (the user, 15-12-2026); the companies offered follow the chosen groups */
 const bgs=DB['/group_bisnis']||[];
 const A=xeaCalc(xeaRows(P)),pct=(a,b)=>b?Math.round(a*1000/b)/10:0,cos=xeaCos(P);
 const kpi=(l,v,s)=>'<div class="card" style="padding:14px 16px;flex:1;min-width:170px"><div class="mut small">'+l+'</div><div style="font-size:26px;font-weight:700">'+v+'</div><div class="mut small">'+(s||'')+'</div></div>';
 const bar=(l,n,tot)=>'<div style="display:grid;grid-template-columns:minmax(160px,260px) 1fr 90px;gap:10px;align-items:center;margin:6px 0"><span>'+esc(l)+'</span><div style="background:rgba(99,102,241,.12);border-radius:6px;height:14px"><div style="width:'+pct(n,tot)+'%;background:#6366f1;height:14px;border-radius:6px"></div></div><span class="r">'+n+' · '+pct(n,tot)+'%</span></div>';
 const card=(t,h,note)=>'<section class="card" style="overflow:hidden;margin-top:14px"><div class="tbar"><b>'+t+'</b>'+(note?'<span class="mut small">'+note+'</span>':'')+'</div>'+h+'</section>';
 /* a group table with a key shows one page of its groups (200+ organizations, 09-12-2026); the Excel keeps all */
 const gt=(L,h,k)=>{const p=k?pager(r+'#'+k,L.length):{s:0,n:L.length,html:''};return xTable([[h],['Leavers',1],['Interviewed',1],['Top interview reasons']],L.slice(p.s,p.s+p.n).map(g=>'<tr><td>'+esc(g.k)+'</td><td class="r">'+g.n+'</td><td class="r">'+g.iv+'</td><td>'+esc(g.top||'—')+'</td></tr>'),'No leaver.')+p.html};
 const pg=pager(r,A.R.length);
 return ph('Exit Analysis','The leavers of a period by their posted termination: why they left (the termination reason and the reasons in the exit interview), where from, and how the clearance goes. Download everything as Excel.')+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="small">Leaving from <input type="date" data-chg="xeaf" data-k="from" value="'+P.from+'"></label><label class="small">To <input type="date" data-chg="xeaf" data-k="to" value="'+P.to+'"></label>'+
  xeaMulti('bgs','Business Group','All business groups',bgs.map(g=>[String(g.kode||''),g.nama||'']),P)+
  xeaMulti('cos','Company','All companies',cos.map(c=>[String(c.kode||''),c.nama||'']),P)+'<span style="flex:1"></span>'+B('Download Excel','xeaxl',{p:1,i:'dl',dis:!A.R.length})+'</div>'+
  '<div class="row" style="gap:12px;flex-wrap:wrap">'+kpi('Leavers',A.R.length,'posted terminations')+kpi('Exit interviews done',A.done.length,pct(A.done.length,A.R.length)+'% of the leavers')+
   kpi('Clearance complete',A.closed.length,A.cl.length?pct(A.closed.length,A.cl.length)+'% of '+A.cl.length+' checklists':'no checklist yet')+kpi('Clearance overdue',A.late.length,'open after the due date')+'</div>'+xeaHi(A)+
  card('Why they left — exit interview',A.byReason.length?'<div style="padding:4px 16px 12px">'+A.byReason.map(([k,n])=>bar(k,n,A.done.length)).join('')+'</div>':'<p class="mut" style="padding:0 16px">No reason answered yet. Mark the reason question as "Resign reason" in Exit Interview Setup.</p>','% of the interviews done; one person may give several reasons')+
  (A.yn.length?card('Ya / Tidak answers','<div style="padding:4px 16px 12px">'+A.yn.map(([q,o])=>'<div style="margin:8px 0"><div class="small">'+esc(q)+'</div>'+bar('Ya',o.Ya||0,(o.Ya||0)+(o.Tidak||0))+bar('Tidak',o.Tidak||0,(o.Ya||0)+(o.Tidak||0))+'</div>').join('')+'</div>'):'')+
  card('Termination reason and what they said',gt(A.byTerm,'Termination reason','trm'),'the reason of the posted termination against the reasons of the interview')+
  '<div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:0 14px">'+card('By organization',gt(A.byOrg,'Organization','org'))+card('By job level',gt(A.byLevel,'Job level','lvl'))+'</div>'+
  card('By length of service',gt(A.byLos,'Length of service'))+
  card('Clearance still open',A.pend.length?xTable([['Activity'],['Leavers waiting',1]],A.pend.map(([k,n])=>'<tr><td>'+esc(k)+'</td><td class="r">'+n+'</td></tr>')):'<p class="mut" style="padding:0 16px">Nothing open.</p>','the activities not signed yet')+
  card('Leavers',xTable([['Emp ID'],['Name'],['Organization'],['Level'],['Leaving'],['Service'],['Termination reason'],['Interview reasons'],['Interview'],['Clearance']],
   A.R.slice(pg.s,pg.s+pg.n).map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(nmOf('/department',x.department_code)||x.department_code||'')+'</td><td>'+esc(nmOf('/tingkat_jabatan',x.job_level_code)||x.job_level_code||'')+'</td><td>'+esc(dfmt(x.effective_date))+'</td><td>'+esc(xeaLos(x.join_date,x.effective_date))+'</td><td>'+esc(nmOf('/__terminasi',x.reason_code)||x.reason_code||'')+'</td><td>'+esc(A.reasons(x).join(', '))+'</td><td>'+(x.interview?xcsChip(x.interview.status):'<span class="mut">None</span>')+'</td><td>'+(x.clearance?esc(x.clearance.progress)+' '+xcsChip(x.clearance.status):'<span class="mut">None</span>')+'</td></tr>'),'No leaver in this period.')+pg.html)};
CHG.xeaf=el=>{const P=xp(XEA);P[el.dataset.k]=el.value;pst(XEA).pg=1;['org','lvl','trm'].forEach(k=>{pst(XEA+'#'+k).pg=1});xAgain(XEA)};
/* a list of checkboxes in a drop-down: nothing ticked = all */
const xeaBg=c=>{const x=(DB['/perusahaan']||[]).find(y=>y.kode===c);return x?String(x.kode_grup_bisnis||''):''};
const xeaCos=P=>(DB['/perusahaan']||[]).filter(c=>!(P.bgs||[]).length||(P.bgs||[]).includes(String(c.kode_grup_bisnis||'')));
const xeaRows=P=>(P.rows||[]).filter(x=>(!(P.bgs||[]).length||P.bgs.includes(xeaBg(x.company_code)))&&(!(P.cos||[]).length||P.cos.includes(String(x.company_code))));
/* a list of checkboxes in a drop-down with a search box, nothing ticked = all; shared by Exit Analysis and the payroll
 * reports (201-hris-pay-reports.js). o: {k, lab, all, opts [[code,name]], sel, open, plural, chg, clr, attr (more attributes
 * of the checkboxes and Clear), q (always a search box; else from 13 values)} */
function xMulti(o){const sel=o.sel||[],opts=o.opts,at=o.attr||'',txt=!sel.length?o.all:sel.length===1?((opts.find(x=>x[0]===sel[0])||[])[1]||sel[0]):sel.length+' '+o.plural;
 return '<details class="xea-ms" data-k="'+o.k+'"'+(o.open?' open':'')+'><summary class="input" aria-label="'+esc(o.lab)+'">'+esc(txt)+'</summary><div class="xea-ml">'+(o.q||opts.length>12?'<input class="xea-q" type="search" placeholder="Search '+esc(o.lab.toLowerCase())+'..." aria-label="Search '+esc(o.lab)+'">':'')+
  (sel.length?'<button type="button" class="lnk small" data-act="'+o.clr+'" data-k="'+o.k+'"'+at+'>Clear</button>':'')+
  opts.map(x=>'<label class="row small" style="gap:8px"><input type="checkbox" data-chg="'+o.chg+'" data-k="'+o.k+'"'+at+' value="'+esc(x[0])+'"'+(sel.includes(x[0])?' checked':'')+'><span>'+esc(x[1])+'</span></label>').join('')+'</div></details>'}
const xeaMulti=(k,lab,all,opts,P)=>xMulti({k,lab,all,opts,sel:P[k]||[],open:XEA_OPEN===k,plural:k==='bgs'?'business groups':'companies',chg:'xeams',clr:'xeaclr'});
let XEA_OPEN='';
CHG.xeams=el=>{const P=xp(XEA),k=el.dataset.k,s=new Set(P[k]||[]);el.checked?s.add(el.value):s.delete(el.value);P[k]=[...s];
 if(k==='bgs'&&(P.cos||[]).length){const ok=new Set(xeaCos(P).map(c=>String(c.kode)));P.cos=P.cos.filter(c=>ok.has(c))}XEA_OPEN=k;pst(XEA).pg=1;['org','lvl','trm'].forEach(x=>{pst(XEA+'#'+x).pg=1});render()};
ACT.xeaclr=(id,b)=>{const P=xp(XEA);P[b.dataset.k]=[];if(b.dataset.k==='bgs')P.cos=P.cos||[];XEA_OPEN=b.dataset.k;render()};
document.addEventListener('click',e=>{if(XEA_OPEN&&!(e.target.closest&&e.target.closest('.xea-ms'))){XEA_OPEN='';document.querySelectorAll('.xea-ms[open]').forEach(d=>d.open=false)}},true);
{const st=document.createElement('style');st.textContent='.xea-ms{position:relative;min-width:220px}.xea-ms>summary{list-style:none;cursor:pointer;display:flex;align-items:center;min-height:38px;padding:6px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surf,#fff)}.xea-ms>summary::-webkit-details-marker{display:none}.xea-ml{position:absolute;z-index:30;top:calc(100% + 4px);left:0;min-width:100%;max-height:320px;overflow:auto;background:var(--surf,#fff);border:1px solid var(--line);border-radius:10px;box-shadow:var(--sh);padding:8px 12px;display:grid;gap:6px;white-space:nowrap}.xea-ml label{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:8px;margin:0}.xea-ml label input{flex:none;margin:0}.xea-ml{max-width:min(460px,92vw);white-space:normal!important}.xea-ml label span{white-space:normal;line-height:1.3}.xea-ml.rt{left:auto;right:0}.xea-q{width:100%;margin:0 0 4px}.xea-ml label.xh{display:none!important}';document.head.appendChild(st)}
ACT.xeaxl=()=>{const P=xp(XEA),A=xeaCalc(xeaRows(P)),hd=v=>({v,s:XS.hd}),pc=(a,b)=>b?Math.round(a*1000/b)/10:0;
 const gs=(name,L,h)=>({name,rows:[[h,'Leavers','Interviewed','Top interview reasons'].map(hd)].concat(L.map(g=>[g.k,g.n,g.iv,g.top]))});
 const Q=[];A.done.forEach(x=>x.interview.answers.forEach(q=>{if(!Q.includes(q.pertanyaan))Q.push(q.pertanyaan)}));
 const ans=(x,q)=>{const a=x.interview&&x.interview.answers.find(z=>z.pertanyaan===q);return a?[].concat(a.jawaban||[]).join(', '):''};
 saveXlsx('Exit Analysis '+P.from+' '+P.to,xlsxBook([
  {name:'Summary',rows:[['Item','Value'].map(hd),['Period',P.from+' to '+P.to],['Business Group',(P.bgs||[]).length?P.bgs.map(g=>nmOf('/group_bisnis',g)||g).join(', '):'All'],['Company',(P.cos||[]).length?P.cos.map(c=>nmOf('/perusahaan',c)||c).join(', '):'All'],['Leavers',A.R.length],['Exit interviews done',A.done.length],['% interviewed',pc(A.done.length,A.R.length)],
   ['Clearance checklists',A.cl.length],['Clearance complete',A.closed.length],['Clearance open',A.open.length],['Clearance overdue',A.late.length]]},
  {name:'Interview reasons',rows:[['Reason','Employees','% of interviews done'].map(hd)].concat(A.byReason.map(([k,n])=>[k,n,pc(n,A.done.length)]))},
  {name:'Ya Tidak',rows:[['Question','Ya','Tidak','% Ya'].map(hd)].concat(A.yn.map(([q,o])=>[q,o.Ya||0,o.Tidak||0,pc(o.Ya||0,(o.Ya||0)+(o.Tidak||0))]))},
  gs('Termination reason',A.byTerm,'Termination reason'),gs('Organization',A.byOrg,'Organization'),gs('Job level',A.byLevel,'Job level'),gs('Length of service',A.byLos,'Length of service'),
  {name:'Clearance open',rows:[['Activity','Leavers waiting'].map(hd)].concat(A.pend)},
  {name:'Leavers',rows:[['Emp ID','Name','Company','Organization','Job title','Level','Location','Join date','Leaving date','Service','Termination No','Termination reason','Interview status','Interview date','Interviewer','Clearance status','Clearance progress','Clearance due','Clearance done','Activities open'].concat(Q).map(hd)]
   .concat(A.R.map(x=>[x.employee_no,x.full_name,nmOf('/perusahaan',x.company_code)||x.company_code,nmOf('/department',x.department_code)||x.department_code,nmOf('/posisi',x.job_title_code)||x.job_title_code,nmOf('/tingkat_jabatan',x.job_level_code)||x.job_level_code,
    nmOf('/lokasi',x.location_code)||x.location_code,x.join_date,x.effective_date,xeaLos(x.join_date,x.effective_date),x.termination_no||'',nmOf('/__terminasi',x.reason_code)||x.reason_code||'',
    x.interview?x.interview.status:'None',x.interview?x.interview.interview_date:'',x.interview?x.interview.interviewer:'',x.clearance?x.clearance.status:'None',x.clearance?x.clearance.progress:'',x.clearance?x.clearance.deadline:'',x.clearance?x.clearance.done_date:'',x.clearance?x.clearance.pending.join(', '):''].concat(Q.map(q=>ans(x,q)))))}]))};

// Termination Reason: does it need an exit clearance and an exit interview? Empty = Yes (PHK needs no interview, the user 05-12-2026)
addF('/__terminasi','Needs Exit Clearance#perlu_clearance:sel=Yes,No|Needs Exit Interview#perlu_interview:sel=Yes,No','rehire_ok');
(function(){const c=CFG['/__terminasi'];if(c&&c.C&&!c.C.some(x=>x.k==='perlu_clearance')){const i=c.C.findIndex(x=>x.k==='rehire_ok');c.C.splice(i<0?c.C.length:i+1,0,{k:'perlu_clearance',l:'Exit Clearance'},{k:'perlu_interview',l:'Exit Interview'})}})();
ACT.xeipart=(v,b)=>{const P=xp(b.dataset.r);P.part=v;P.ed={};render()};
CHG.xobcm=el=>{const P=xp(el.dataset.r);(P.cm=P.cm||{})[el.dataset.k]=el.value};
// the comment is kept while it is typed, without drawing the page again: with data-chg the change on leaving the box drew the
// page under the mouse, so the first click on Submit was lost and HR had to click twice (QA, 08-12-2026)
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.inp==='xobcm')CHG.xobcm(el)});
ACT.xobsub=(v,b)=>{const r=b.dataset.r,P=xp(r),[id,no]=String(v).split(':'),x=(P.rows||[]).find(z=>String(z.id)===String(id));if(!x)return;const box=document.querySelector('[data-inp="xobcm"][data-k="'+no+'"]'),c=String((P.cm||{})[no]||(box&&box.value)||'').trim();
 if(!c){toast('Write the comment of activity '+no+' first.','err');if(box)box.focus();return}
 srvWork('Submitting…',async()=>{try{const d=await sapi('POST','offboarding/'+id+'/submit',{version:x.version,kegiatan_no:+no,comment:c});return ()=>{delete P.cm[no];xAgain(r);toast('Activity '+no+' is done: '+d.progress+' items done.')}}
  catch(e){const m=Object.values(e.errors||{}).flat()[0];return ()=>toast(esc(m||e.message),'err')}}).then(f=>f&&f())};
/* the list of a drop-down near the right edge opens to the left; the search box narrows the list (the user, 15-12-2026) */
document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('xea-ms')||!d.open)return;const m=d.querySelector('.xea-ml');m.classList.remove('rt');if(m.getBoundingClientRect().right>innerWidth-8)m.classList.add('rt');const q=m.querySelector('.xea-q');if(q)q.focus()},true);
document.addEventListener('input',e=>{const q=e.target;if(!q.classList||!q.classList.contains('xea-q'))return;const t=q.value.toLowerCase().trim();q.closest('.xea-ml').querySelectorAll('label').forEach(l=>{l.classList.toggle('xh',!!t&&!l.textContent.toLowerCase().includes(t))})});
