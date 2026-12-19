/* ===== Medical · Configuration: Medical Template, Medical Template Assignment, Generate Medical Balance, Generate Medical Log
   as in the old HRIS app (the user, 10-12-2026) =====
   Old app: lib/modules/ess/configuration/{medical_template, medical_template_assignment, generate_medical, log_generate_medical}.
   API (old routes of hris-backend through /hris-api/medical-ess/): GET ess_medical_template[?kode], GET ess_medical_template_template (lookup),
   POST ess_medical_template_return (preview), POST ess_medical_template (save), PUT ess_medical_template_status {kode,aktif},
   GET|POST|DELETE ess_medical_template_assignment, GET ess_medical_template_match?nik, POST generate_medical {tahun}, GET saldo_medical?tahun,
   POST regenerate_medical {nik,tanggal_ubah,jenis,regenerate_medical?,referensi?}, GET log_generate_medical.
   Rights: /ess_medical_template view + Add (save) / Edit (activate, deactivate); /ess_medical_template_assignment view + Add / Delete;
   /generate_medical view + Add (generate, re-generate) / Export; /log_generate_medical view.
   Generate Medical Balance of 46 (the HRIS medical) is replaced by this one, the API of the ESS. Texts are those of the old screens. */
{const MT='/ess_medical_template',MA='/ess_medical_template_assignment',MG='/generate_medical',ML='/log_generate_medical',enc=encodeURIComponent;
 [MT,MA,MG,ML].forEach(r=>LIVE.add(r));
 const int=v=>Math.round(+v||0),rp=v=>v==null||v===''?'-':'Rp '+int(v).toLocaleString('id-ID'),yes=v=>+v===1||v===true;
 const tbl=(H,R,e)=>xTable(H.map(h=>Array.isArray(h)?h:[h]),R,e);
 const dmy=v=>{if(!v)return '-';const s=String(v).slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4):String(v)};
 const FIELDS=[['lokasi','Location'],['jenis_kelamin','Gender'],['status_pernikahan','Marital Status'],['grup_tingkat_jabatan','Golongan'],['tipe_karyawan','Employment Type'],['kewarganegaraan','Nationality']];
 const KLAIM={laki_laki:'Male employees only',perempuan:'Female employees only',semua:'All employees'},PASANGAN={suami:'Husband',istri:'Wife',masing_masing:'Each spouse'};
 const LK={p:null};const lookup=()=>LK.p||(LK.p=medApi('GET','ess_medical_template_template').catch(e=>{LK.p=null;throw e}));
 const labelOf=(L,f,v)=>v==='*'?'All':(((L&&L.assignment&&L.assignment[f])||[]).find(o=>String(o.kode)===String(v))||{}).nama||v;
 const pager=(r,res,act)=>{const pg=+res.current_page||1,pages=Math.max(1,+res.total_page||1);return '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px;align-items:center">'+(pg>1?B('Previous',act,{sm:1,id:r+'|'+(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next',act,{sm:1,id:r+'|'+(pg+1)}):'')+'</div>'};
 const listLoad=(r,path)=>{const P=xp(r);P.busy=1;render();return medApi('GET',path).then(j=>{P.res=j;P.err=''},e=>{P.err=e.message;P.res=P.res||{data:[]}}).then(()=>{P.busy=0;if(S.v===r)render()})};
 const search=(r,ph0)=>'<input type="search" placeholder="'+esc(ph0)+'" value="'+esc(xp(r).q||'')+'" data-recinp="mcfq" data-r="'+r+'" aria-label="Search" style="min-width:260px">';
 const LOADERS={};
 RECINP.mcfq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;LOADERS[r]()},400)};
 ACT.mcfpg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;LOADERS[r]()};
 ACT.mcfref=r=>LOADERS[r]();
 const errBox=P=>P.err?'<div class="err" role="alert" style="margin-bottom:10px">'+esc(P.err)+'</div>':'';

 /* ---------- Medical Template (screen_medical_template.dart) ---------- */
 LOADERS[MT]=()=>{const P=xp(MT);return listLoad(MT,'ess_medical_template?page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):''))};
 const tplView=()=>{const P=xp(MT);if(!P.res&&!P.busy)LOADERS[MT]();
  const head=ph('Medical Template','The medical balance per medical type and who it applies to; Generate Medical Balance uses the active templates');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">'+search(MT,'Search medical template...')+'<span style="flex:1"></span>'+B('Refresh','mcfref',{i:'refresh',id:MT})+(xBtn(MT,'Add')?' '+B('Add Medical Template','mtadd',{p:1,i:'plus'}):'')+'</div>';
  if(!P.res)return head+bar+'<div class="card" style="padding:18px">Loading…</div>';
  const rows=P.res.data||[];
  return head+errBox(P)+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'">'+tbl(['Kode','Name','Effective Date',['Validity',1],['Medical Types',1],['NIK List',1],'Re-generate after PCN','Re-generate after Family','Status','Updated',''],rows.map(x=>
   '<tr><td><b>'+esc(x.kode)+'</b></td><td>'+esc(x.nama)+'</td><td>'+dmy(x.tanggal_efektif)+'</td><td class="r">'+int(x.masa_berlaku_tahun)+' yr</td><td class="r">'+int(x.jumlah_detail)+'</td><td class="r">'+int(x.jumlah_karyawan_nik)+'</td><td>'+(yes(x.regenerate_pcn)?'Yes':'No')+'</td><td>'+(yes(x.regenerate_keluarga)?'Yes':'No')+'</td>'+
   '<td>'+btChip(yes(x.aktif)?'Active':'Inactive',yes(x.aktif)?'c-ok':'c-ba')+'</td><td class="mut small">'+esc(btDT(x.updated_at))+(x.updated_by?'<br>'+esc(x.updated_by):'')+'</td><td style="white-space:nowrap">'+B('Detail','mtdet',{sm:1,id:x.kode})+
   (xBtn(MT,'Add')?' '+B('Edit','medtpledit',{sm:1,id:x.kode}):'')+(xBtn(MT,'Edit')?' '+B(yes(x.aktif)?'Deactivate':'Activate','medtplact',{sm:1,d:yes(x.aktif),id:x.kode+'|'+(yes(x.aktif)?0:1)}):'')+'</td></tr>'),P.q?'No medical template matches the search.':'No medical template yet.')+'</section>'+pager(MT,P.res,'mcfpg')};
 ACT.medtplact=id=>{const [kode,a]=id.split('|');recAsk({t:+a?'Activate Medical Template':'Deactivate Medical Template',d:!+a,ok:+a?'Activate':'Deactivate',
  msg:+a?'Activate medical template '+esc(kode)+'? Every version of this kode becomes active.':'Deactivate medical template '+esc(kode)+'? Every version of this kode is retired and generate will not use it.',
  go:()=>srvWork('Saving…',async()=>{try{const j=await medApi('PUT','ess_medical_template_status',{kode,aktif:+a});toast(j.message||'Data updated successfully');LOADERS[MT]()}catch(e){toast(e.message,'err')}})})};
 const lineText=(d,L)=>{const t=((L&&L.medical_type)||[]).find(z=>z.kode===d.kode_medical)||{};const who=[yes(d.allow_self)&&'Employee',yes(d.allow_spouse)&&'Spouse',yes(d.allow_child)&&'Child'].filter(Boolean).join(', ');
  const kv=[['Formula',d.formula],['Max Amount',d.max_amount==null?'No cap':rp(d.max_amount)]].concat(+t.is_propotional?[['Max. Room / Day',d.batas_biaya_kamar==null?'No limit':rp(d.batas_biaya_kamar)]]:[])
   .concat([['Min. Service',int(d.min_masa_kerja_bulan)+' month(s)'],['Prorate',yes(d.prorate)?'Yes':'No'],['Sharing',d.mode_sharing==='per_person'?'Per person':'Pooled'],['Who',who||'-'],
    ['Family Claims By',KLAIM[d.klaim_keluarga_oleh]||d.klaim_keluarga_oleh],['Family Claims For',d.tipe_karyawan_keluarga?String(d.tipe_karyawan_keluarga).split(',').map(v=>labelOf(L,'tipe_karyawan',v)).join(', '):'All employee types'],
    ['Both Spouses Employees',PASANGAN[d.pasangan_karyawan]||d.pasangan_karyawan],['Maternity',d.max_anak==null?'No child limit':'Up to child number '+d.max_anak]])
   .concat(yes(d.allow_child)?[['Child Rules',[d.max_umur_anak!=null&&'max age '+d.max_umur_anak,yes(d.anak_belum_menikah)&&'not married',yes(d.anak_tidak_bekerja)&&'not working',yes(d.anak_pelajar)&&'student'].filter(Boolean).join(', ')||'-']]:[])
   .concat([['Max Claims',d.max_klaim==null?'No limit':d.max_klaim+' per period'],['Claim Interval',d.interval_bulan==null?'-':d.interval_bulan+' month(s)'],['Claim Deadline',d.batas_hari_klaim==null?'-':d.batas_hari_klaim+' days from kwitansi']]);
  const ex=(d.expense||[]);const exN=k=>((t.expense||[]).find(e=>e.kode===k)||{}).nama||k;
  return '<div class="mc-p"><h3>'+esc(t.medical_type||d.kode_medical)+'</h3><div class="mc-kv">'+kv.map(([a,b])=>'<span>'+esc(a)+'</span><span>'+esc(String(b??'-'))+'</span>').join('')+'</div>'+
   (ex.length?tbl(['Expense','Cap'],ex.map(e=>'<tr><td>'+esc(exN(e.kode_expense))+'</td><td>'+(e.max_amount==null?'No cap':esc(rp(e.max_amount)+' '+(e.tipe_cap==='per_day'?'per day':'per claim')))+'</td></tr>'),''):'<div class="mut small" style="margin-top:6px">Expenses: all expenses of this type are covered</div>')+'</div>'};
 ACT.mtdet=async kode=>{try{const [j,L]=await Promise.all([medApi('GET','ess_medical_template?kode='+enc(kode)),lookup()]);openModal({k:'mtdet',v:j.data,L})}catch(e){toast(e.message,'err')}};
 /* the form (dialog_form_medical_template.dart + medical_template_line_card.dart) */
 const blank=(L,kode)=>Object.assign(JSON.parse(JSON.stringify((L.default||{}).detail||{})),{kode_medical:kode,expense:[]});
 ACT.mtadd=async()=>{try{const L=await lookup(),D=L.default||{};openModal({k:'mtf',L,edit:false,v:{kode:'',nama:'',tahun:+String(D.tanggal_efektif||TODAY).slice(0,4),masa:D.masa_berlaku_tahun||1,rpcn:D.regenerate_pcn||0,rkel:D.regenerate_keluarga||0},
  asg:Object.fromEntries(FIELDS.map(f=>[f[0],f[0]==='kewarganegaraan'?['*']:[]])),lines:[],open:'',oq:'',prev:null,err:''})}catch(e){toast(e.message,'err')}};
 ACT.medtpledit=async kode=>{try{const [j,L]=await Promise.all([medApi('GET','ess_medical_template?kode='+enc(kode)),lookup()]),x=j.data;
  openModal({k:'mtf',L,edit:true,v:{kode:x.kode,nama:x.nama,tahun:+String(x.tanggal_efektif).slice(0,4),masa:x.masa_berlaku_tahun,rpcn:+x.regenerate_pcn,rkel:+x.regenerate_keluarga},
   asg:Object.fromEntries(FIELDS.map(f=>[f[0],((x.assignment||{})[f[0]]||[]).map(String)])),lines:(x.detail||[]).map(d=>Object.assign({},d,{expense:(d.expense||[]).map(e=>({kode_expense:e.kode_expense,max_amount:e.max_amount,tipe_cap:e.tipe_cap||'per_claim'}))})),open:'',oq:'',prev:null,err:''})}catch(e){toast(e.message,'err')}};
 RECINP.mtv=el=>{const M=S.modal;if(M&&M.k==='mtf')M.v[el.dataset.k]=el.value};
 CHG.mtb=el=>{const M=S.modal;M.v[el.dataset.k]=el.checked?1:0};
 ACT.mtyr=d=>{const M=S.modal;M.v.tahun=+M.v.tahun+(+d);render()};
 ACT.medtplopen=f=>{const M=S.modal;M.open=M.open===f?'':f;M.oq='';render()};
 RECINP.mtoq=el=>{const M=S.modal;M.oq=el.value;clearTimeout(M.tq);M.tq=setTimeout(()=>{const p=el.selectionStart;render();const n=document.querySelector('[data-recinp="mtoq"]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}},250)};
 CHG.mtasg=el=>{const M=S.modal,f=el.dataset.k,v=el.value;let A=M.asg[f].filter(z=>z!=='*');if(v==='*')A=el.checked?['*']:[];else{const s=new Set(A);el.checked?s.add(v):s.delete(v);A=[...s]}M.asg[f]=A;M.prev=null};
 ACT.mtaddline=()=>{const M=S.modal,used=new Set(M.lines.map(l=>l.kode_medical));
  recPick({t:'Add Medical Type',search:async q=>(M.L.medical_type||[]).filter(t=>!used.has(t.kode)&&(!q||(t.medical_type+' '+t.kode).toLowerCase().includes(q.toLowerCase()))).map(t=>[t.kode,t.medical_type+' ('+t.kode+')']),
   done:v=>{M.lines.push(blank(M.L,v));M.prev=null;render()}})};
 ACT.mtdelline=i=>{const M=S.modal;M.lines.splice(+i,1);M.prev=null;render()};
 const LV=(el)=>{const M=S.modal;return [M,M.lines[+el.dataset.i],el.dataset.k]};
 RECINP.mtl=el=>{const [M,l,k]=LV(el);if(!l)return;const v=el.value.trim();l[k]=k==='formula'?el.value:v===''?null:(/^\d+$/.test(v)?+v:v);M.prev=null};
 CHG.mtlb=el=>{const [M,l,k]=LV(el);l[k]=el.checked?1:0;M.prev=null;if(k==='allow_child'||k==='allow_spouse')render()};
 CHG.mtls=el=>{const [M,l,k]=LV(el);l[k]=el.value;M.prev=null};
 CHG.mtltk=el=>{const [M,l]=LV(el);const s=new Set(String(l.tipe_karyawan_keluarga||'').split(',').filter(Boolean));el.checked?s.add(el.value):s.delete(el.value);l.tipe_karyawan_keluarga=[...s].join(',');M.prev=null;render()};
 CHG.mtlex=el=>{const [M,l]=LV(el),k=el.value;if(el.checked){if(!l.expense.some(e=>e.kode_expense===k))l.expense.push({kode_expense:k,max_amount:null,tipe_cap:'per_claim'})}else l.expense=l.expense.filter(e=>e.kode_expense!==k);M.prev=null;render()};
 RECINP.mtlexa=el=>{const [M,l]=LV(el),e=l.expense.find(z=>z.kode_expense===el.dataset.e);if(e){const v=el.value.replace(/[^0-9]/g,'');e.max_amount=v===''?null:+v}M.prev=null};
 CHG.mtlexc=el=>{const [M,l]=LV(el),e=l.expense.find(z=>z.kode_expense===el.dataset.e);if(e)e.tipe_cap=el.value;M.prev=null};
 ACT.mtvar=id=>{const [i,v]=id.split('|'),M=S.modal,l=M.lines[+i],el=document.querySelector('[data-recinp="mtl"][data-k="formula"][data-i="'+i+'"]');const cur=el?el.value:(l.formula||''),p=el?el.selectionStart:cur.length;l.formula=cur.slice(0,p)+'{'+v+'}'+cur.slice(p);M.prev=null;render()};
 const sync=()=>{document.querySelectorAll('[data-recinp="mtv"]').forEach(el=>RECINP.mtv(el));document.querySelectorAll('[data-recinp="mtl"]').forEach(el=>RECINP.mtl(el));document.querySelectorAll('[data-recinp="mtlexa"]').forEach(el=>RECINP.mtlexa(el))};
 const validate=M=>{const v=M.v,k=String(v.kode||'').trim(),n=String(v.nama||'').trim(),vars=M.L.formula_variables||[];
  if(!k)return 'Kode is required';if(k.length>10)return 'Kode must be at most 10 characters';if(!/^[A-Za-z0-9._-]+$/.test(k))return 'Kode may only contain letters, numbers, - _ . (no spaces)';
  if(!n)return 'Name is required';if(n.length>100)return 'Name must be at most 100 characters';if(!(+v.masa>=1))return 'Validity must be at least 1 year';
  if(!M.lines.length)return 'Add at least one medical type line';
  for(const l of M.lines){const t=((M.L.medical_type||[]).find(z=>z.kode===l.kode_medical)||{}).medical_type||l.kode_medical,f=String(l.formula||'').trim();
   if(!f)return t+': Formula is required';if(f.length>255)return t+': Formula must be at most 255 characters';
   const unk=[...f.matchAll(/\{([^}]*)\}/g)].map(m=>m[1]).filter(x=>!vars.includes(x));if(unk.length)return t+': Unknown variable: {'+unk[0]+'}';
   if(!/^[0-9+\-*/().\s]*$/.test(f.replace(/\{[^}]*\}/g,'0')))return t+': Only numbers, + - * / ( ) and the variables are allowed';
   if(!yes(l.allow_self)&&!yes(l.allow_spouse)&&!yes(l.allow_child))return t+': Who may claim: pick at least one';
   for(const [kk,lab,min] of [['max_amount','Max Amount',0],['batas_biaya_kamar','Max. Room Cost / Day',0],['min_masa_kerja_bulan','Min. Service (Months)',0],['max_klaim','Max. Claims per Period',1],['interval_bulan','Months Between Claims',1],['batas_hari_klaim','Max. Days from Kwitansi',1],['max_anak','Max. Children (maternity)',1],['max_umur_anak','Max. Child Age',0]]){
    const x=l[kk];if(x==null||x==='')continue;if(!/^\d+$/.test(String(x))||+x<min)return t+': '+lab+': Must be a whole number ≥ '+min}}
  return ''};
 const body=M=>({kode:String(M.v.kode).trim(),nama:String(M.v.nama).trim(),tanggal_efektif:M.v.tahun+'-01-01',masa_berlaku_tahun:+M.v.masa,regenerate_pcn:+M.v.rpcn||0,regenerate_keluarga:+M.v.rkel||0,
  assignment:Object.fromEntries(FIELDS.map(f=>[f[0],M.asg[f[0]]||[]])),detail:M.lines.map(l=>{const o={};['kode_medical','formula','max_amount','batas_biaya_kamar','min_masa_kerja_bulan','prorate','max_klaim','interval_bulan','batas_hari_klaim','mode_sharing','allow_self','allow_spouse','allow_child','klaim_keluarga_oleh','tipe_karyawan_keluarga','pasangan_karyawan','max_anak','max_umur_anak','anak_belum_menikah','anak_tidak_bekerja','anak_pelajar'].forEach(k=>o[k]=l[k]??null);
   o.formula=String(o.formula||'').trim();o.tipe_karyawan_keluarga=o.tipe_karyawan_keluarga||'';o.min_masa_kerja_bulan=+o.min_masa_kerja_bulan||0;['prorate','allow_self','allow_spouse','allow_child','anak_belum_menikah','anak_tidak_bekerja','anak_pelajar'].forEach(k=>o[k]=+o[k]||0);
   if(!o.allow_child){o.max_umur_anak=null;o.anak_belum_menikah=0;o.anak_tidak_bekerja=0;o.anak_pelajar=0}o.expense=(l.expense||[]).map(e=>e.max_amount==null?{kode_expense:e.kode_expense}:{kode_expense:e.kode_expense,max_amount:e.max_amount,tipe_cap:e.tipe_cap||'per_claim'});return o})});
 ACT.mtprev=()=>{const M=S.modal;sync();const e=validate(M);if(e){M.err=e;render();return}M.err='';
  srvWork('Preview…',async()=>{try{M.prev=await medApi('POST','ess_medical_template_return',body(M))}catch(x){M.err=x.message}render()})};
 ACT.medtplsave=()=>{const M=S.modal;sync();const e=validate(M);if(e){M.err=e;render();return}
  srvWork('Saving…',async()=>{try{const j=await medApi('POST','ess_medical_template',body(M));S.modal=null;LK.p=null;toast(j.message||'Data saved successfully');LOADERS[MT]()}catch(x){M.err=x.message;if(x.data&&(x.data.overlap||x.data.nik_konflik))M.prev=x.data;render()}})};
 const lineCard=(M,l,i)=>{const L=M.L,t=(L.medical_type||[]).find(z=>z.kode===l.kode_medical)||{},n=(k,lab,hint)=>'<label class="lbl"><span>'+esc(lab)+'</span><input inputmode="numeric" data-recinp="mtl" data-i="'+i+'" data-k="'+k+'" value="'+esc(l[k]??'')+'" placeholder="'+esc(hint||'Empty = no limit')+'"></label>';
  const cb=(k,lab)=>'<label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-chg="mtlb" data-i="'+i+'" data-k="'+k+'"'+(yes(l[k])?' checked':'')+'> '+esc(lab)+'</label>';
  const sel=(k,lab,opts)=>'<label class="lbl"><span>'+esc(lab)+'</span><select data-chg="mtls" data-i="'+i+'" data-k="'+k+'">'+opts.map(([v,t2])=>'<option value="'+esc(v)+'"'+(String(l[k])===v?' selected':'')+'>'+esc(t2)+'</option>').join('')+'</select></label>';
  const tk=new Set(String(l.tipe_karyawan_keluarga||'').split(',').filter(Boolean)),exl=t.expense||[];
  return '<div class="mc-p" style="border-color:#BFD3FE"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">'+esc(t.medical_type||l.kode_medical)+' <span class="mut small">'+esc(l.kode_medical)+'</span></h3>'+B('Remove line','mtdelline',{sm:1,d:1,id:i})+'</div>'+
   '<label class="lbl"><span>Formula <span class="req" aria-hidden="true">*</span></span><input data-recinp="mtl" data-i="'+i+'" data-k="formula" value="'+esc(l.formula||'')+'" placeholder="e.g. 4000000, 2 * {gaji_pokok}"></label>'+
   '<div class="row small" style="gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0 8px"><span class="mut">Insert variable:</span>'+(L.formula_variables||[]).map(v=>B('{'+v+'}','mtvar',{sm:1,id:i+'|'+v})).join('')+'</div>'+
   '<div class="fg">'+n('max_amount','Max Amount','Cap on the formula result, empty = no cap')+(+t.is_propotional?n('batas_biaya_kamar','Max. Room Cost / Day'):'')+n('min_masa_kerja_bulan','Min. Service (Months)','Months of service before the balance is given')+
   sel('mode_sharing','Balance sharing',[['pooled','Pooled (one amount for employee + family)'],['per_person','Per person (each their own)']])+n('max_klaim','Max. Claims per Period')+n('interval_bulan','Months Between Claims')+n('batas_hari_klaim','Max. Days from Kwitansi','Days from kwitansi date to submission')+
   n('max_anak','Max. Children (maternity)','Covered up to child number N, empty = no limit')+'</div>'+
   (+t.is_propotional?'<div class="mut small">A room above it pays claim × limit / room cost.</div>':'')+
   '<div style="margin:8px 0">'+cb('prorate','Prorate when the balance starts mid-period (new eligibility)')+'</div>'+
   '<div class="lbl"><span>Who may claim</span><div class="row" style="gap:14px">'+cb('allow_self','Employee')+cb('allow_spouse','Spouse')+cb('allow_child','Child')+'</div></div>'+
   (yes(l.allow_child)?'<div class="fg">'+n('max_umur_anak','Max. Child Age')+'</div><div class="row" style="gap:14px;flex-wrap:wrap;margin:6px 0">'+cb('anak_belum_menikah','Child not married')+cb('anak_tidak_bekerja','Child not working')+cb('anak_pelajar','Child is a student')+'</div>':'')+
   (yes(l.allow_spouse)||yes(l.allow_child)?'<div class="fg">'+sel('klaim_keluarga_oleh','Who may claim for the family (spouse and children)',Object.entries(KLAIM).map(([a,b])=>[a,a==='laki_laki'?'Male employees only (female employees claim only for themselves)':a==='perempuan'?'Female employees only (male employees claim only for themselves)':b]))+
    sel('pasangan_karyawan','When husband and wife both work here, who claims for the family',[['suami','Husband only (wife claims only for herself)'],['istri','Wife only (husband claims only for himself)'],['masing_masing','Each spouse (no special rule)']])+'</div>'+
    '<div class="lbl"><span>Employee types that may claim for the family</span><div class="row" style="gap:6px 14px;flex-wrap:wrap">'+((L.assignment||{}).tipe_karyawan||[]).map(o=>'<label style="display:inline-flex;gap:6px"><input type="checkbox" data-chg="mtltk" data-i="'+i+'" value="'+esc(o.kode)+'"'+(tk.has(String(o.kode))?' checked':'')+'> '+esc(o.nama)+'</label>').join('')+'</div>'+
    '<span class="mut small">'+(tk.size?'Other employee types claim for themselves only.':'None picked: every employee type may claim for the family.')+'</span></div>':'')+
   '<div class="lbl" style="margin-top:8px"><span>'+(l.expense.length?'Covered expenses':'Covered expenses: none ticked = every expense of this type is allowed')+'</span>'+(!exl.length?'<span class="mut small">This medical type has no expense items.</span>':exl.map(e=>{const on=l.expense.find(z=>z.kode_expense===e.kode);
    return '<div class="row" style="gap:8px;align-items:center;padding:2px 0;flex-wrap:wrap"><label style="display:inline-flex;gap:6px;min-width:200px"><input type="checkbox" data-chg="mtlex" data-i="'+i+'" value="'+esc(e.kode)+'"'+(on?' checked':'')+'> '+esc(e.nama)+'</label>'+
     (on?'<input style="width:170px" inputmode="numeric" placeholder="Max amount (optional)" data-recinp="mtlexa" data-i="'+i+'" data-e="'+esc(e.kode)+'" value="'+esc(on.max_amount??'')+'"><select data-chg="mtlexc" data-i="'+i+'" data-e="'+esc(e.kode)+'"><option value="per_claim"'+(on.tipe_cap!=='per_day'?' selected':'')+'>Per claim</option><option value="per_day"'+(on.tipe_cap==='per_day'?' selected':'')+'>Per day</option></select>':'')+'</div>'}).join(''))+'</div></div>'};
 const _m104=modalHtml;modalHtml=function(){const M=S.modal;if(!M||!/^(mtf|mtdet|maf|mgr|mgd|mld)$/.test(M.k))return _m104();
  const box=(t,sub,b,foot,w)=>'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+(w||640)+'px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(t)+'</h2>'+(sub?'<p class="mut small" style="margin:4px 0 12px">'+sub+'</p>':'')+b+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+foot+'</div></div></div>';
  if(M.k==='mtdet'){const v=M.v,L=M.L;
   return box('Medical Template Detail',esc(v.kode+' · '+v.nama),'<div class="mc-kv"><span>Kode</span><span>'+esc(v.kode)+'</span><span>Name</span><span>'+esc(v.nama)+'</span><span>Effective Date</span><span>'+dmy(v.tanggal_efektif)+'</span><span>Status</span><span>'+(yes(v.aktif)?'Active':'Inactive')+'</span><span>Validity</span><span>'+int(v.masa_berlaku_tahun)+' year(s)</span><span>Re-generate after PCN</span><span>'+(yes(v.regenerate_pcn)?'Yes':'No')+'</span><span>Re-generate after Family</span><span>'+(yes(v.regenerate_keluarga)?'Yes':'No')+'</span></div>'+
    '<h3 style="font-size:14px;margin:14px 0 6px">Applies To</h3>'+tbl(['Field','Values'],FIELDS.map(([f,l])=>'<tr><td>'+esc(l)+'</td><td>'+esc(((v.assignment||{})[f]||[]).map(x=>labelOf(L,f,x)).join(', ')||'-')+'</td></tr>').concat((v.karyawan||[]).length?['<tr><td>Extra NIK</td><td>'+esc((v.karyawan||[]).map(k=>k.nik||k).join(', '))+'</td></tr>']:[]),'')+
    '<h3 style="font-size:14px;margin:14px 0 6px">Medical Types ('+(v.detail||[]).length+')</h3>'+(v.detail||[]).map(d=>lineText(d,L)).join(''),B('Close','mclose'),820)}
  if(M.k==='mtf'){const v=M.v,L=M.L;
   const asg=FIELDS.map(([f,lab])=>{const sel=M.asg[f]||[],opts=(L.assignment||{})[f]||[],q=M.oq.toLowerCase();
    return '<div class="lbl"><span>'+esc(lab)+'</span><button type="button" class="btn" style="justify-content:flex-start;min-width:0" data-act="medtplopen" data-id="'+f+'" aria-expanded="'+(M.open===f)+'"><span class="pf-pkl">'+(sel.length?esc(sel.map(x=>labelOf(L,f,x)).join(', ')):'<span class="mut">Select...</span>')+'</span></button>'+
     (M.open===f?'<div class="card" style="padding:8px;max-height:240px;overflow:auto;margin-top:4px"><input type="search" placeholder="Search..." data-recinp="mtoq" value="'+esc(M.oq)+'" aria-label="Search '+esc(lab)+'" style="width:100%;margin-bottom:6px">'+
      '<label style="display:flex;gap:6px;font-weight:700"><input type="checkbox" data-chg="mtasg" data-k="'+f+'" value="*"'+(sel.includes('*')?' checked':'')+'> All</label><div class="mut small" style="margin-bottom:4px">All also includes values added later</div>'+
      opts.filter(o=>!q||(o.nama+' '+o.kode).toLowerCase().includes(q)).map(o=>'<label style="display:flex;gap:6px"><input type="checkbox" data-chg="mtasg" data-k="'+f+'" value="'+esc(o.kode)+'"'+(sel.includes(String(o.kode))?' checked':'')+(sel.includes('*')?' disabled':'')+'> '+esc(o.nama)+' <span class="mut small">'+esc(o.kode)+'</span></label>').join('')+'</div>':'')+'</div>'}).join('');
   const P=M.prev,conf=P?(P.overlap||[]).length?['These templates already cover the same employees: '+P.overlap.join(', ')]:[]:[];if(P&&P.nik_konflik&&!Array.isArray(P.nik_konflik))Object.entries(P.nik_konflik).forEach(([a,b])=>conf.push('NIK '+a+' is already on template '+b));(P&&P.error||[]).forEach(e=>conf.push(e));
   const prev=!P?'':'<h3 style="font-size:14px;margin:14px 0 6px">Preview</h3>'+(conf.length?'<div class="err" role="alert">'+conf.concat(['Save will be rejected.']).map(esc).join('<br>')+'</div>':'')+
    '<div class="mut small" style="margin:6px 0">'+int(P.total_karyawan)+' employees</div>'+tbl(['NIK','Name','Matched By','Balances','Skipped'],(P.karyawan||[]).slice(0,200).map(k=>'<tr><td>'+esc(k.nik)+'</td><td>'+esc(k.nama||'-')+'</td><td>'+(k.melalui==='nik'?'NIK list':'Assignment')+'</td><td class="small">'+((k.saldo||[]).map(s=>esc(s.kode_medical+' '+rp(s.amount))).join('<br>')||'-')+'</td><td class="small">'+((k.skipped||[]).map(s=>esc(s.kode_medical+': '+s.reason)).join('<br>')||'-')+'</td></tr>'),'No employee matches.');
   const b0='<h3 style="font-size:14px;margin:0 0 6px">Template</h3><div class="fg"><label class="lbl"><span>Kode <span class="req" aria-hidden="true">*</span></span><input data-recinp="mtv" data-k="kode" maxlength="10" value="'+esc(v.kode)+'"'+(M.edit?' readonly':'')+'></label><label class="lbl"><span>Name <span class="req" aria-hidden="true">*</span></span><input data-recinp="mtv" data-k="nama" maxlength="100" value="'+esc(v.nama)+'"></label>'+
    '<div class="lbl"><span>Effective from 1 January</span><div class="row" style="gap:6px;align-items:center">'+B('‹','mtyr',{sm:1,id:-1})+'<b style="min-width:48px;text-align:center">'+int(v.tahun)+'</b>'+B('›','mtyr',{sm:1,id:1})+'</div></div>'+
    '<label class="lbl"><span>Validity (Years) <span class="req" aria-hidden="true">*</span></span><input inputmode="numeric" data-recinp="mtv" data-k="masa" value="'+esc(v.masa)+'"></label>'+
    '<label class="lbl" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" data-chg="mtb" data-k="rpcn"'+(+v.rpcn?' checked':'')+'> Re-generate after PCN</label><label class="lbl" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" data-chg="mtb" data-k="rkel"'+(+v.rkel?' checked':'')+'> Re-generate after family change</label></div>'+
    '<h3 style="font-size:14px;margin:14px 0 2px">Applies To</h3><div class="mut small" style="margin-bottom:6px">An employee matches when all 6 fields match. "All" also includes values added later.</div><div class="fg">'+asg+'</div>'+
    '<div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 6px"><h3 style="font-size:14px;margin:0">Medical Types</h3>'+B('Add Medical Type','mtaddline',{sm:1,i:'plus'})+'</div>'+
    (M.lines.length?M.lines.map((l,i)=>lineCard(M,l,i)).join(''):'<div class="mut small">No medical type yet. Each type can be added once.</div>')+prev;
   return box(M.edit?'Edit Medical Template':'Add Medical Template',M.edit?'Same effective year replaces that version (balances in force are re-generated from today), a later year creates a new version':'Create a new medical template',b0,
    B('Cancel','mclose')+B(P?'Refresh Preview':'Preview','mtprev',{i:'eye'})+B(M.edit?'Save Changes':'Save','medtplsave',{p:1,i:'check'}),980)}
  if(M.k==='maf'){const m=M.match,L=M.L;
   const b0='<div class="lbl"><span>Employee <span class="req" aria-hidden="true">*</span></span><button type="button" class="btn" style="justify-content:flex-start" data-act="maemp">'+(M.emp?esc(M.emp.nama+' ('+M.emp.nik+')'):'<span class="mut">Employee (type at least 2 characters)</span>')+'</button></div>'+
    (M.emp&&!m?'<div class="mut" style="margin-top:8px">Loading…</div>':'')+
    (m?'<h3 style="font-size:14px;margin:14px 0 6px">Employee Category</h3>'+tbl(['Field','Value'],FIELDS.map(([f,l])=>'<tr><td>'+esc(l)+'</td><td>'+esc(m.atribut&&m.atribut[f]!=null?labelOf(L,f,m.atribut[f]):'-')+'</td></tr>'),'')+
     ((m.assigned||[]).length?'<div class="err" role="alert" style="margin-top:8px">Already assigned to '+esc(m.assigned.map(t=>'('+t.kode+') '+t.nama).join(', '))+'. Remove it from the table first to move this employee.</div>':
      !(m.template||[]).length?'<div class="small" style="margin-top:8px;color:#92400E">No active template matches this category. Pick one manually.</div>':(m.template.length>1?'<div class="small" style="margin-top:8px;color:#92400E">More than one template matches: '+esc(m.template.map(t=>t.kode).join(', '))+'. Pick one.</div>':''))+
     '<div class="lbl" style="margin-top:10px"><span>Medical Template <span class="req" aria-hidden="true">*</span></span><button type="button" class="btn" style="justify-content:flex-start" data-act="matpl"'+((m.assigned||[]).length?' disabled':'')+'>'+(M.tpl?esc('('+M.tpl.kode+') '+M.tpl.nama):'<span class="mut">Select medical template</span>')+'</button></div>'+
     '<div class="mut small" style="margin-top:8px">Balances that were already generated do not change. Run Generate Medical Balance again to apply the template.</div>':'');
   return box('Assign Medical Template','Pick an employee, the template that fits their category is selected for you',b0,B('Cancel','mclose')+B('Assign','maok',{p:1,i:'check'}),640)}
  if(M.k==='mgr'){const R=M.res;
   const b0='<div class="lbl"><span>Employee <span class="req" aria-hidden="true">*</span></span><button type="button" class="btn" style="justify-content:flex-start" data-act="mgemp">'+(M.emp?esc(M.emp.nama+' ('+M.emp.nik+')'):'<span class="mut">Select employee</span>')+'</button></div>'+
    '<div class="fg"><label class="lbl"><span>Change Date <span class="req" aria-hidden="true">*</span></span><input type="date" data-chg="mgv" data-k="tgl" value="'+esc(M.tgl)+'"></label><label class="lbl"><span>Change Type <span class="req" aria-hidden="true">*</span></span><select data-chg="mgv" data-k="jenis"><option value="pcn"'+(M.jenis==='pcn'?' selected':'')+'>PCN</option><option value="keluarga"'+(M.jenis==='keluarga'?' selected':'')+'>Family change</option></select></label>'+
    '<label class="lbl"><span>Re-generate</span><select data-chg="mgv" data-k="mode"><option value=""'+(M.mode===''?' selected':'')+'>Follow template setting</option><option value="1"'+(M.mode==='1'?' selected':'')+'>Re-generate medical</option><option value="0"'+(M.mode==='0'?' selected':'')+'>Keep current medical until year end</option></select></label>'+
    (M.jenis==='pcn'?'<label class="lbl"><span>PCN ID (optional)</span><input data-recinp="mgref" value="'+esc(M.ref||'')+'" placeholder="Links it to the PCN, so un-posting undoes it"></label>':'')+'</div>'+
    (R?'<div class="mc-p" style="margin-top:12px"><b>'+(R.status==='regenerated'||(R.saldo||[]).length?'Re-generated from '+esc(dmy(R.tanggal_ubah))+' with '+esc(R.kode_template||'-'):'Not generated')+'</b>'+(R.message||R.reason?'<div class="small">'+esc(R.message||R.reason)+'</div>':'')+
     ((R.saldo||[]).length?'<div class="mut small" style="margin:8px 0 4px">New balances (amount = new amount − used this period)</div>'+tbl(['Medical Type','Holder',['Amount',1],['Used (deducted)',1],'Start Date','Expired Date'],R.saldo.map(s=>'<tr><td>'+esc(s.kode_medical)+'</td><td>'+(s.id_keluarga?'Family #'+esc(s.id_keluarga):'Employee')+'</td><td class="r">'+rp(s.amount)+'</td><td class="r">'+rp(s.used)+'</td><td>'+dmy(s.start_date)+'</td><td>'+dmy(s.exp_date)+'</td></tr>'),''):'')+
     ((R.skipped||[]).length?'<div class="mut small" style="margin:8px 0 4px">Skipped lines</div>'+tbl(['Medical Type','Reason'],R.skipped.map(s=>'<tr><td>'+esc(s.kode_medical||'All')+'</td><td>'+esc(s.reason)+'</td></tr>'),''):'')+'</div>':'');
   return box('Re-generate Medical','Re-generate one employee\'s medical balance from a change date (after a PCN or a family change).',b0,B('Close','mclose')+B('Re-generate','mgrok',{p:1,i:'refresh'}),760)}
  if(M.k==='mgd'){const k=M.x;
   return box('Medical Balance '+M.tahun,esc(k.nama+' · '+k.nik),'<div class="mc-kv"><span>Template</span><span>'+esc((k.template||[]).map(t=>t.kode+' '+t.nama).join(', ')||'-')+'</span><span>Total Limit</span><span>'+rp(k.total_amount)+'</span><span>Used</span><span>'+rp(k.total_used)+'</span><span>Remaining</span><span>'+rp(k.total_sisa)+'</span></div>'+
    '<h3 style="font-size:14px;margin:14px 0 6px">Balances</h3>'+tbl(['Medical Type','Holder',['Limit',1],['Used',1],['Remaining',1],'Period','Source'],(k.saldo||[]).map(s=>'<tr><td>'+esc(s.medical_type||s.kode_medical)+'</td><td>'+(s.id_keluarga?esc((s.nama_keluarga||'Family #'+s.id_keluarga)+(s.relasi?' ('+s.relasi+')':'')):'Employee')+'</td><td class="r">'+rp(s.amount)+'</td><td class="r">'+rp(s.used)+'</td><td class="r">'+rp(s.sisa)+'</td><td>'+dmy(s.start_date)+' – '+dmy(s.exp_date)+'</td><td>'+esc(s.sumber||'-')+(s.kode_template?' · '+esc(s.kode_template):'')+'</td></tr>'),'')+
    '<div class="mut small" style="margin-top:8px">An employee balance (Holder = Employee) of a pooled line is shared with the family members the template allows.</div>',B('Close','mclose'),820)}
  if(M.k==='mld'){const l=M.x;
   return box('Generate Run #'+(l.id??'-'),'Year '+esc(l.tahun??'-')+' • '+esc(l.trigger||'-'),'<div class="mc-kv"><span>Status</span><span>'+esc(l.status||'-')+'</span><span>Reference</span><span>'+esc(l.referensi||'-')+'</span><span>Run At</span><span>'+esc(btDT(l.created_at)||'-')+'</span><span>Run By</span><span>'+esc(l.created_by||'-')+'</span><span>Created</span><span>'+int(l.generated)+'</span><span>Already Had</span><span>'+int(l.skipped_existing)+'</span><span>Skipped</span><span>'+int(l.skipped_invalid)+'</span><span>No Template</span><span>'+int(l.no_template)+'</span>'+
    (l.unposted_at?'<span>Unposted At</span><span>'+esc(btDT(l.unposted_at))+'</span><span>Unposted By</span><span>'+esc(l.unposted_by||'-')+'</span>':'')+(l.pesan?'<span>Message</span><span>'+esc(l.pesan)+'</span>':'')+'</div>'+
    '<h3 style="font-size:14px;margin:14px 0 6px">Templates Used</h3>'+tbl(['Template','Effective Date',['Employees',1],['Balances',1]],(l.template||[]).map(t=>'<tr><td>'+esc(t.kode||t.kode_template)+'</td><td>'+dmy(t.tanggal_efektif)+'</td><td class="r">'+int(t.jumlah_karyawan)+'</td><td class="r">'+int(t.jumlah_saldo)+'</td></tr>'),'No template recorded.')+
    ((l.lanjutan||[]).length?'<h3 style="font-size:14px;margin:14px 0 6px">Balance Changes</h3>'+tbl(['Old Balance','New Balance','Old Expired Date',['Usage Deducted',1],'Updated In Place'],l.lanjutan.map(x=>'<tr><td>'+esc(x.id_saldo_lama??'-')+'</td><td>'+(+x.id_saldo_baru===0?'Closed':esc(x.id_saldo_baru??'-'))+'</td><td>'+dmy(x.exp_date_lama)+'</td><td class="r">'+rp(x.dipotong)+'</td><td>'+(x.diganti_di_tempat===true||+x.diganti_di_tempat===1?'Yes':'No')+'</td></tr>'),''):''),B('Close','mclose'),760)}
  return _m104()};

 /* ---------- Medical Template Assignment ---------- */
 LOADERS[MA]=()=>{const P=xp(MA);return listLoad(MA,'ess_medical_template_assignment?page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):''))};
 const asgView=()=>{const P=xp(MA);if(!P.res&&!P.busy)LOADERS[MA]();
  const head=ph('Medical Template Assignment','Employees put on a medical template by NIK, ahead of the 6-field match');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">'+search(MA,'Search NIK, name or template...')+'<span style="flex:1"></span>'+B('Refresh','mcfref',{i:'refresh',id:MA})+(xBtn(MA,'Add')?' '+B('Assign Medical Template','maadd',{p:1,i:'plus'}):'')+'</div>';
  if(!P.res)return head+bar+'<div class="card" style="padding:18px">Loading…</div>';
  return head+errBox(P)+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'">'+tbl(['NIK','Name','Template','Effective Date','Status','Created',''],(P.res.data||[]).map(x=>'<tr><td>'+esc(x.nik)+'</td><td>'+esc(x.nama||'-')+'</td><td><b>'+esc(x.kode)+'</b> '+esc(x.nama_template||'')+'</td><td>'+dmy(x.tanggal_efektif)+'</td><td>'+btChip(yes(x.aktif)?'Active':'Inactive',yes(x.aktif)?'c-ok':'c-ba')+'</td><td class="mut small">'+esc(btDT(x.created_at))+(x.created_by?'<br>'+esc(x.created_by):'')+'</td>'+
   '<td>'+(xBtn(MA,'Delete')?B('Remove','madel',{sm:1,d:1,id:x.kode+'|'+x.nik+'|'+(x.nama||'')}):'')+'</td></tr>'),P.q?'No assignment matches the search.':'No employee is assigned by NIK yet.')+'</section>'+pager(MA,P.res,'mcfpg')};
 ACT.madel=id=>{const [kode,nik,nama]=id.split('|');recAsk({t:'Remove',d:1,ok:'Remove',msg:'Remove '+esc(nik)+(nama?' ('+esc(nama)+')':'')+' from medical template '+esc(kode)+'? The employee falls back to the template that matches their 6 fields.',
  go:()=>srvWork('Removing…',async()=>{try{const j=await medApi('DELETE','ess_medical_template_assignment',{kode,nik:[nik]});toast(j.message||'Data deleted successfully');LOADERS[MA]()}catch(e){toast(e.message,'err')}})})};
 ACT.maadd=async()=>{try{openModal({k:'maf',L:await lookup(),emp:null,match:null,tpl:null,err:''})}catch(e){toast(e.message,'err')}};
 const empPick=(t,done)=>recPick({t,search:async q=>q.length<2?[]:((await medApi('GET','employees?search='+enc(q))).data||[]).map(x=>[x.nik,x.nama+' ('+x.nik+')']),done:(v,l)=>done({nik:v,nama:l.replace(/\s*\([^)]*\)$/,'')})});
 ACT.maemp=()=>{const M=S.modal;empPick('Employee (type at least 2 characters)',e=>{M.emp=e;M.match=null;M.tpl=null;M.err='';render();
  medApi('GET','ess_medical_template_match?nik='+enc(e.nik)).then(m=>{M.match=m;if(!(m.assigned||[]).length&&(m.template||[]).length===1)M.tpl=m.template[0];if(S.modal===M)render()},x=>{M.err=x.message;M.match={};render()})})};
 ACT.matpl=()=>{const M=S.modal;recPick({t:'Medical Template',search:async q=>((await medApi('GET','ess_medical_template?page=1&limit=20'+(q?'&text='+enc(q):''))).data||[]).filter(t=>yes(t.aktif)).map(t=>[t.kode,'('+t.kode+') '+t.nama]),
  done:(v,l)=>{M.tpl={kode:v,nama:l.replace(/^\([^)]*\)\s*/,'')};render()}})};
 ACT.maok=()=>{const M=S.modal;if(!M.emp){M.err='Employee is required';render();return}if(M.match&&(M.match.assigned||[]).length){M.err='This employee is already assigned to a template';render();return}if(!M.tpl){M.err='Medical Template is required';render();return}
  srvWork('Saving…',async()=>{try{const j=await medApi('POST','ess_medical_template_assignment',{kode:M.tpl.kode,nik:[M.emp.nik]});S.modal=null;toast(j.message||'Data saved successfully');LOADERS[MA]()}catch(e){M.err=e.message;render()}})};

 /* ---------- Generate Medical Balance (screen_generate_medical.dart) ---------- */
 const TABS=[['balances','Balances'],['generated','Created'],['existing','Already Had a Balance'],['skipped','Skipped'],['noTemplate','Without Template']];
 LOADERS[MG]=()=>{const P=xp(MG);P.tahun=P.tahun||+TODAY.slice(0,4);return listLoad(MG,'saldo_medical?tahun='+P.tahun+'&page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):''))};
 const holder=s=>s.id_keluarga?'Family #'+s.id_keluarga:'Employee';
 const genRows=(P,tab)=>{const R=P.gen||{};return tab==='generated'?(R.success_list||[]):tab==='existing'?(R.skipped_existing_list||[]):tab==='skipped'?(R.skipped_invalid||[]):tab==='noTemplate'?(R.no_template||[]):[]};
 const genCols={generated:[['NIK','nik'],['Medical Type','kode_medical'],['Holder',holder],['Template','kode_template'],['Amount',s=>rp(s.amount),1],['Start Date',s=>dmy(s.start_date)],['Expired Date',s=>dmy(s.exp_date)]],
  existing:[['NIK','nik'],['Medical Type','kode_medical'],['Holder',holder],['Amount',s=>rp(s.amount),1],['Used',s=>rp(s.used),1],['Start Date',s=>dmy(s.start_date)],['Expired Date',s=>dmy(s.exp_date)]],
  skipped:[['NIK','nik'],['Medical Type',s=>s.kode_medical||'All'],['Reason','reason']],noTemplate:[['NIK','nik'],['Reason','reason']]};
 const cv=(c,s)=>typeof c[1]==='function'?c[1](s):s[c[1]]??'-';
 const genView=()=>{const P=xp(MG);P.tab=P.tab||'balances';if(!P.res&&!P.busy)LOADERS[MG]();const y=+P.tahun||+TODAY.slice(0,4),now=+TODAY.slice(0,4),canGen=xBtn(MG,'Add');
  const head=ph('Generate Medical Balance','Create the medical balance of every active employee from their medical template. Safe to run again; it also runs automatically on 1 January');
  const tools='<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><div class="row" style="gap:6px;align-items:center">'+B('‹','mgyr',{sm:1,id:-1})+'<b style="min-width:48px;text-align:center">'+y+'</b>'+(y<now+1?B('›','mgyr',{sm:1,id:1}):'')+
   (P.gen||(P.res&&int(P.res.total_karyawan)>0)?' '+btPill('Generated','green'):'')+'</div><span style="flex:1"></span>'+(canGen?B('Re-generate Employee','mgre',{i:'refresh'})+' '+B('Generate','mggo',{p:1,i:'play'}):'')+'</div>';
  const R=P.gen,cnt={balances:P.res?int(P.res.total_karyawan):0,generated:R?int(R.generated):null,existing:R?int(R.skipped_existing):null,skipped:R?genRows(P,'skipped').length:null,noTemplate:R?genRows(P,'noTemplate').length:null};
  const tabs='<div class="btd-tab" role="tablist" style="margin-bottom:10px;flex-wrap:wrap">'+TABS.filter(([k])=>k==='balances'||R).map(([k,l])=>'<button type="button" role="tab" aria-selected="'+(P.tab===k)+'" class="'+(P.tab===k?'on':'')+'" data-act="mgtab" data-id="'+k+'">'+esc(l)+(cnt[k]!=null?' · '+cnt[k]:'')+'</button>').join('')+'</div>';
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">'+(P.tab==='balances'?search(MG,'Search NIK or name...'):'')+'<span style="flex:1"></span>'+B('Refresh','mcfref',{i:'refresh',id:MG})+(xBtn(MG,'Export')?' '+B('Export','mgx',{i:'download'}):'')+'</div>';
  let body;
  if(P.tab==='balances'){if(!P.res)body='<div class="card" style="padding:18px">Loading…</div>';else body='<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'">'+tbl(['NIK','Name','Template',['Total Limit',1],['Used',1],['Remaining',1],''],(P.res.data||[]).map((k,i)=>'<tr><td>'+esc(k.nik)+'</td><td>'+esc(k.nama||'-')+'</td><td>'+esc((k.template||[]).map(t=>t.kode).join(', ')||'-')+'</td><td class="r">'+rp(k.total_amount)+'</td><td class="r">'+rp(k.total_used)+'</td><td class="r">'+rp(k.total_sisa)+'</td><td>'+B('Detail','mgdet',{sm:1,id:i})+'</td></tr>'),'No medical balance for '+y+' yet. Press Generate.')+'</section>'+pager(MG,P.res,'mcfpg')}
  else{const C=genCols[P.tab];body='<section class="card" style="overflow:auto">'+tbl(C.map(c=>[c[0],c[2]]),genRows(P,P.tab).map(s=>'<tr>'+C.map(c=>'<td'+(c[2]?' class="r"':'')+'>'+esc(String(cv(c,s)))+'</td>').join('')+'</tr>'),'Nothing in this list.')+'</section>'}
  return head+errBox(P)+tools+(R?'<div class="mut small" style="margin-bottom:8px">Last run '+esc(R.tahun||y)+': created '+int(R.generated)+', already had '+int(R.skipped_existing)+'.</div>':'')+tabs+bar+body};
 ACT.mgyr=d=>{const P=xp(MG);P.tahun=(+P.tahun||+TODAY.slice(0,4))+(+d);P.pg=1;P.gen=null;P.tab='balances';LOADERS[MG]()};
 ACT.mgtab=k=>{xp(MG).tab=k;render()};
 ACT.mggo=()=>{const P=xp(MG),y=+P.tahun||+TODAY.slice(0,4);recAsk({t:'Generate Medical Balance',ok:'Generate',msg:'Generate medical balance for '+y+'? Employees that already have a balance for a medical type in this period are skipped for that type.',
  go:()=>srvWork('Generating…',async()=>{try{const j=await medApi('POST','generate_medical',{tahun:y});P.gen=j.data||j;P.tab='generated';toast(j.message||'Medical balance generated');LOADERS[MG]()}catch(e){toast(e.message,'err')}})})};
 ACT.mgdet=i=>{const P=xp(MG),k=((P.res||{}).data||[])[+i];if(k)openModal({k:'mgd',x:k,tahun:P.tahun})};
 ACT.mgre=()=>openModal({k:'mgr',emp:null,tgl:TODAY,jenis:'pcn',mode:'',ref:'',res:null,err:''});
 ACT.mgemp=()=>{const M=S.modal;empPick('Employee',e=>{M.emp=e;M.res=null;render()})};
 CHG.mgv=el=>{const M=S.modal;M[el.dataset.k]=el.value;M.res=null};
 RECINP.mgref=el=>{S.modal.ref=el.value};
 ACT.mgrok=()=>{const M=S.modal;if(!M.emp){M.err='Employee is required';render();return}if(!M.tgl){M.err='Change Date is required';render();return}M.err='';
  const b={nik:M.emp.nik,tanggal_ubah:M.tgl,jenis:M.jenis};if(M.mode!=='')b.regenerate_medical=+M.mode;if(M.jenis==='pcn'&&String(M.ref||'').trim())b.referensi=String(M.ref).trim();
  srvWork('Re-generating…',async()=>{try{const j=await medApi('POST','regenerate_medical',b);M.res=Object.assign({message:j.message},j.data||j);toast(j.message||'Done');delete xp(MG).res}catch(e){M.err=e.message}render()})};
 ACT.mgx=async()=>{const P=xp(MG),y=+P.tahun||+TODAY.slice(0,4),tab=P.tab,hd=v=>({v,s:XS.hd});let rows;
  if(tab==='balances'){try{const j=await medApi('GET','saldo_medical?tahun='+y+'&page=1&limit=5000'+(P.q?'&text='+enc(P.q):''));
    rows=[['NIK','Name','Template','Medical Type','Holder','Limit','Used','Remaining','Start Date','Expired Date','Source'].map(hd)];(j.data||[]).forEach(k=>(k.saldo||[]).forEach(s=>rows.push([k.nik,k.nama||'',(k.template||[]).map(t=>t.kode).join(', '),s.medical_type||s.kode_medical,s.id_keluarga?(s.nama_keluarga||'Family #'+s.id_keluarga):'Employee',{v:int(s.amount),s:XS.num},{v:int(s.used),s:XS.num},{v:int(s.sisa),s:XS.num},s.start_date||'',s.exp_date||'',s.sumber||''])))}catch(e){toast(e.message,'err');return}}
  else{const C=genCols[tab];rows=[C.map(c=>hd(c[0]))].concat(genRows(P,tab).map(s=>C.map(c=>typeof c[1]==='string'?(s[c[1]]??''):c[0]==='Amount'||c[0]==='Used'?{v:int(s[c[0].toLowerCase()]),s:XS.num}:String(cv(c,s)))))}
  if(rows.length<2){toast('Nothing to export.','warn');return}
  saveXlsx('generate_medical_'+y+'_'+tab,xlsxBook([{name:(TABS.find(t=>t[0]===tab)||[0,'Sheet'])[1].slice(0,31),rows,opt:{freezeRow:1}}]))};

 /* ---------- Generate Medical Log ---------- */
 LOADERS[ML]=()=>{const P=xp(ML);return listLoad(ML,'log_generate_medical?page='+(P.pg||1)+'&limit=10')};
 const logView=()=>{const P=xp(ML);if(!P.res&&!P.busy)LOADERS[ML]();
  const head=ph('Generate Medical Log','Every run of Generate Medical Balance: by hand, the 1 January schedule, a PCN or a family change');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px"><span style="flex:1"></span>'+B('Refresh','mcfref',{i:'refresh',id:ML})+'</div>';
  if(!P.res)return head+bar+'<div class="card" style="padding:18px">Loading…</div>';
  const st=s=>btPill(s||'-',/success|ok|done/i.test(s||'')?'green':/fail|error/i.test(s||'')?'red':/unpost/i.test(s||'')?'grey':'amber');
  return head+errBox(P)+bar+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'">'+tbl([['Run',1],'Year','Trigger','Status',['Created',1],['Already Had',1],['Skipped',1],['No Template',1],'Reference','Run At',''],(P.res.data||[]).map((l,i)=>'<tr><td class="r">#'+esc(l.id)+'</td><td>'+esc(l.tahun??'-')+'</td><td>'+esc(l.trigger||'-')+'</td><td>'+st(l.status)+'</td><td class="r">'+int(l.generated)+'</td><td class="r">'+int(l.skipped_existing)+'</td><td class="r">'+int(l.skipped_invalid)+'</td><td class="r">'+int(l.no_template)+'</td><td>'+esc(l.referensi||'-')+'</td><td class="mut small">'+esc(btDT(l.created_at))+(l.created_by?'<br>'+esc(l.created_by):'')+'</td><td>'+B('Detail','mldet',{sm:1,id:i})+'</td></tr>'),'No generate run yet.')+'</section>'+pager(ML,P.res,'mcfpg')};
 ACT.mldet=i=>{const l=((xp(ML).res||{}).data||[])[+i];if(l)openModal({k:'mld',x:l})};

 const V={[MT]:tplView,[MA]:asgView,[MG]:genView,[ML]:logView};
 const _page104=page;page=function(){const r=S.v;if(V[r]&&SRV.ready&&S.auth&&canMenu(r))return V[r]();return _page104.apply(this,arguments)};
 const _go104=go;go=function(r){if(V[r]){const P=xp(r);delete P.res;P.err='';P.busy=0}return _go104.apply(this,arguments)}}
