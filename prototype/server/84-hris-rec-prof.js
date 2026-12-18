/* ===== Recruitment: the profile of a candidate, as in the old recruitment app (the user, 08-12-2026) =====
   lib/modules/recruitment/recruitment_process/widgets/section_profile.dart, dialog_form_candidate_profile.dart and
   shared/widgets/recruitment_record_form.dart: Basic Data (the career-site profile form), Candidate Detail, and the lists Family
   Member, Training, Work Experience and Reference. Used by the edit page of Candidate Personal Data Center and by the steps of
   Recruitment Process. The codes are the ones of Portal 2 (portal candidate-masters). One profile is open at a time. */
{const enc=encodeURIComponent,EDU=['SMA/SMK','D3','D4','S1','S2','S3'],INA='INA';
 {const st=document.createElement('style');st.textContent=
  '.pf-card{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:12px;background:var(--card,#fff)}'+
  '.pf-h{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}.pf-h b{font-size:14px}.pf-h .ic{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:#eff6ff;color:#1d4ed8}'+
  '.pf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 16px}.pf-g>div.w{grid-column:span 2}.pf-g span{display:block;font-size:11.5px;color:var(--mut)}.pf-g b{display:block;font-size:13px;font-weight:500;word-break:break-word;white-space:pre-wrap}'+
  '.pf-gt{font-size:12px;font-weight:700;margin:14px 0 8px}.pf-gt:first-child{margin-top:0}'+
  '.pf-row{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;gap:10px;align-items:flex-start}.pf-row>.pf-g{flex:1}'+
  '.pf-empty{display:flex;gap:8px;align-items:center;color:var(--mut);font-size:12.5px;padding:6px 0}'+
  /* a tall dialog of Recruitment stays inside the window, also when the form is zoomed: its buttons were below the edge (17-12-2026) */
  '.ov.c:has(>.md[style*="92vh"]){padding-top:3vh;padding-bottom:3vh}.ov.c>.md[style*="92vh"]{max-height:calc(92vh / var(--oz,1))!important}'+
  '.pf-f{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}.pf-f .w{grid-column:span 2}.pf-f label>span{display:block;font-size:12.5px;margin-bottom:3px}'+
  '.pf-pk{display:flex;gap:4px;min-width:0;max-width:100%}.pf-pkl{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}label:has(>.pf-pk),div:has(>.pf-pk){min-width:0}.pf-pk button.btn:first-child{flex:1;min-width:0;justify-content:flex-start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
  document.head.appendChild(st)}

 /* ---------- masters (portal candidate-masters) ---------- */
 let MS=null,DOM=null,SRC=null;const LB={};
 const masters=async()=>{if(!MS){try{MS=(await rpApi('GET','candidate-masters')).data||{}}catch(e){MS=null;throw e}}return MS};
 const doms=async()=>{if(!DOM){try{DOM=((await rpApi('GET','provinsi')).data||[]).map(p=>[p.kode,p.nama])}catch(e){DOM=[]}}return DOM};
 const srcs=async()=>{if(!SRC){try{SRC=((await rpApi('GET','sumber-kandidat?aktif=1')).data||[]).map(p=>[p.kode,p.nama])}catch(e){SRC=[]}}return SRC};
 const ml=n=>((MS||{})[n]||[]).map(x=>[x.kode,x.nama]);
 /* the name of a code of a searched list (kota, kecamatan, institusi), asked once */
 const resolve=async(list,kode)=>{if(!kode||LB[list+':'+kode]!=null)return;
  try{const r=((await rpApi('GET','candidate-masters/'+list+'?kode='+enc(kode))).data||[])[0];LB[list+':'+kode]=r?r.nama:kode}catch(e){LB[list+':'+kode]=kode}};
 const nm=(list,kode)=>{if(kode==null||kode==='')return '';if(MS&&MS[list]){const x=MS[list].find(y=>String(y.kode)===String(kode));return x?x.nama:kode}const l=LB[list+':'+kode];return l!=null?l:kode};
 const filt=(rows,q)=>{q=String(q||'').toLowerCase();return rows.filter(r=>!q||(r[0]+' '+r[1]).toLowerCase().includes(q)).slice(0,200)};

 /* ---------- dates and values ---------- */
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const dt=v=>{if(!v)return null;const s=String(v),d=new Date(/T|Z/.test(s)?s:s.slice(0,10)+'T00:00:00');return isNaN(d)?null:d};
 const rD=v=>{if(!v)return '-';const d=dt(v);return d?String(d.getDate()).padStart(2,'0')+' '+MON[d.getMonth()]+' '+d.getFullYear():String(v)};
 const rM=v=>{if(!v)return '-';const m=String(v).match(/^(\d{4})-(\d{2})/);return m?MON[+m[2]-1]+' '+m[1]:String(v)};
 const on=v=>v===true||v===1||v==='1'||v==='true';
 const yn=v=>v==null||v===''?'-':on(v)?'Yes':'No';
 const full=x=>[x&&x.nama_depan,x&&x.nama_belakang].filter(Boolean).join(' ').trim();

 /* ---------- the fields (recruitment_record_form of the old app) ----------
    t: text area date month int dec sel yn tog pick · opts() [[v,l]] · pick {search(q,v)} with list (for the name) · show(v,init) ·
    clr: the fields a change empties · view:false = form only · form:false = view only · w = double width */
 const G=[['L','Male'],['P','Female']],ROLE=[['pemilik','Owner'],['pengelola','Manager'],['mitra','Partner'],['lainnya','Other']];
 const kota=q=>rpApi('GET','candidate-masters/kota?limit=50&search='+enc(q)).then(j=>(j.data||[]).map(x=>[x.kode,x.nama]));
 const addr=(kind,title)=>{const n=k=>k+'_'+kind,ina=v=>v[n('kode_negara')]===INA,set=v=>!!v[n('kode_negara')],ktp=kind==='ktp';
  const vis=f=>v=>(!ktp||String(v.alamat_ktp_sama)==='0')&&f(v);
  return [{g:title},
   ktp?{k:'alamat_ktp_sama',l:'KTP Address Same as Current',t:'yn'}:null,
   {k:'alamat_'+kind+'_lengkap',l:title,t:'area',form:false,w:1,val:d=>ktp&&on(d.alamat_ktp_sama)?'Same as current address':(d['alamat_'+kind+'_lengkap']||d['alamat_'+kind]),show:v=>!ktp||!on(v.alamat_ktp_sama)||true},
   {k:'alamat_'+kind,l:'Address',t:'area',max:1000,req:1,view:false,w:1,show:vis(()=>true)},
   {k:n('kode_negara'),l:'Country',t:'pick',list:'negara',req:1,view:false,show:vis(()=>true),pick:{search:async q=>filt(ml('negara'),q)},
    clr:[n('kode_provinsi'),n('kode_kota'),n('kode_kecamatan'),n('kode_pos'),'provinsi_'+kind+'_lainnya','kota_'+kind+'_lainnya','kecamatan_'+kind+'_lainnya']},
   {k:n('kode_provinsi'),l:'Province',t:'sel',req:1,view:false,opts:()=>ml('provinsi'),show:vis(ina),clr:[n('kode_kota'),n('kode_kecamatan')]},
   {k:'provinsi_'+kind+'_lainnya',l:'Province',t:'text',max:100,view:false,show:vis(v=>set(v)&&!ina(v))},
   {k:n('kode_kota'),l:'City / Regency',t:'pick',list:'kota',req:1,view:false,show:vis(ina),clr:[n('kode_kecamatan')],
    pick:{need:v=>v[n('kode_provinsi')]?'':'Pick the province first',search:async(q,v)=>{const k='kp:'+v[n('kode_provinsi')];
     if(!LB[k])LB[k]=((await rpApi('GET','candidate-masters/kota?provinsi='+enc(v[n('kode_provinsi')]))).data||[]).map(x=>[x.kode,String(x.nama).replace(/ \([A-Z]{2,3}\)$/,'')]);
     LB[k].forEach(r=>{LB['kota:'+r[0]]=r[1]});return filt(LB[k],q)}}},
   {k:'kota_'+kind+'_lainnya',l:'City / Regency',t:'text',max:100,view:false,show:vis(v=>set(v)&&!ina(v))},
   {k:n('kode_kecamatan'),l:'District (Kecamatan)',t:'pick',list:'kecamatan',req:1,view:false,show:vis(ina),
    pick:{need:v=>v[n('kode_kota')]?'':'Pick the city first',search:async(q,v)=>{const k='kk:'+v[n('kode_kota')];
     if(!LB[k])LB[k]=((await rpApi('GET','candidate-masters/kecamatan?kota='+enc(v[n('kode_kota')]))).data||[]).map(x=>[x.kode,x.nama]);
     LB[k].forEach(r=>{LB['kecamatan:'+r[0]]=r[1]});return filt(LB[k],q)}}},
   {k:'kecamatan_'+kind+'_lainnya',l:'District (Kecamatan)',t:'text',max:100,view:false,show:vis(v=>set(v)&&!ina(v))},
   {k:n('kode_pos'),l:'Postal Code',t:'text',max:10,view:false,show:vis(()=>true)}].filter(Boolean)};
 const DETAIL=()=>[
  {g:'Personal'},
  {k:'jenis_kelamin',l:'Gender',t:'sel',opts:()=>G},
  {k:'kewarganegaraan',l:'Nationality',t:'pick',list:'negara',pick:{search:async q=>filt(ml('negara'),q)}},
  {k:'tempat_lahir',l:'Place of Birth',t:'pick',list:'kota',pick:{search:kota}},
  {k:'tempat_lahir_lainnya',l:'Place of Birth (Others, typed by candidate: pick the master code above)',t:'text',max:100,w:1,show:(v,i)=>!v.tempat_lahir&&!!(i||v).tempat_lahir_lainnya},
  {k:'tanggal_lahir',l:'Birth Date',t:'date'},
  {k:'kode_status_pernikahan',l:'Marital Status',t:'sel',opts:()=>ml('status_pernikahan')},
  {k:'kode_agama',l:'Religion',t:'sel',opts:()=>ml('agama')},
  {k:'no_identitas',l:'KTP Number',t:'text',max:30},
  {k:'media_sosial',l:'Social Media',t:'text',max:255},
  {k:'tinggi_badan',l:'Height (cm)',t:'dec'},
  {k:'berat_badan',l:'Weight (kg)',t:'dec'},
  ...addr('saat_ini','Current Address'),...addr('ktp','KTP Address'),
  {g:'Education'},
  {k:'jenjang',l:'Level',t:'sel',opts:()=>EDU.map(e=>[e,e])},
  {k:'kode_institusi_pendidikan',l:'Institution',t:'pick',list:'institusi',pick:{search:q=>rpApi('GET','candidate-masters/institusi?limit=50&search='+enc(q)).then(j=>(j.data||[]).map(x=>[x.kode,x.nama]))}},
  {k:'institusi_pendidikan_lainnya',l:'Institution (Others, typed by candidate: pick the master code above)',t:'text',max:150,w:1,show:(v,i)=>!v.kode_institusi_pendidikan&&!!(i||v).institusi_pendidikan_lainnya},
  {k:'fakultas',l:'Faculty',t:'text',max:150},
  {k:'pendidikan_tertinggi',l:'Highest Education',t:'yn'},
  {k:'kode_jurusan_pendidikan',l:'Major',t:'pick',list:'jurusan',pick:{search:async q=>filt(ml('jurusan'),q)}},
  {k:'jurusan_pendidikan_lainnya',l:'Major (Others, typed by candidate: pick the master code above)',t:'text',max:150,w:1,show:(v,i)=>!v.kode_jurusan_pendidikan&&!!(i||v).jurusan_pendidikan_lainnya},
  {k:'ipk',l:'GPA',t:'dec'},
  {k:'tahun_mulai',l:'Start Year',t:'int'},
  {k:'tahun_selesai',l:'Finish Year',t:'int'},
  {g:'Declarations'},
  {k:'pernah_melamar',l:'Applied here before',t:'tog'},
  {k:'keterangan_pernah_melamar',l:'When / which position',t:'text',max:255,req:1,show:v=>on(v.pernah_melamar)},
  {k:'punya_usaha_sampingan',l:'Has a business outside work (incl. land, plantation)',t:'tog',w:1},
  {k:'jenis_usaha',l:'Type of Business / Ownership',t:'text',max:150,req:1,show:v=>on(v.punya_usaha_sampingan)},
  {k:'lokasi_usaha',l:'Business / Land Location',t:'text',max:255,req:1,show:v=>on(v.punya_usaha_sampingan)},
  {k:'skala_usaha',l:'Land Size / Business Scale (Ha / m² / unit)',t:'text',max:100,req:1,show:v=>on(v.punya_usaha_sampingan)},
  {k:'peran_usaha',l:'Role',t:'sel',opts:()=>ROLE,req:1,show:v=>on(v.punya_usaha_sampingan)},
  {k:'peran_usaha_lainnya',l:'Other Role',t:'text',max:100,req:1,show:v=>on(v.punya_usaha_sampingan)&&v.peran_usaha==='lainnya'},
  {k:'punya_kerabat_di_perusahaan',l:'Has relatives in the company',t:'tog'},
  {k:'nama_kerabat',l:'Relative Name',t:'text',max:100,req:1,show:v=>on(v.punya_kerabat_di_perusahaan)},
  {k:'kode_hubungan_kerabat',l:'Relationship',t:'sel',opts:()=>ml('hubungan'),req:1,show:v=>on(v.punya_kerabat_di_perusahaan)},
  {g:'Emergency Contact'},
  {k:'darurat_nama',l:'Name',t:'text',max:100},
  {k:'darurat_kode_hubungan',l:'Relationship',t:'sel',opts:()=>ml('hubungan_darurat').length?ml('hubungan_darurat'):ml('hubungan')},
  {k:'darurat_no_hp',l:'Phone',t:'text',max:20},
  {k:'darurat_alamat',l:'Address',t:'text',max:255}];
 const thisMonth=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
 const LISTS=[
  {p:'families',d:'families',l:'Family Member',F:()=>[
   {k:'nama',l:'Name',t:'text',max:100,req:1},
   {k:'kode_hubungan',l:'Relationship',t:'sel',opts:(v,x)=>ml('hubungan').filter(h=>!/^(teman|atasan|rekan kerja)$/i.test(String((h&&h[1])||h.nama||h.l||''))),req:1,clr:[]},
   {k:'jenis_kelamin',l:'Gender',t:'sel',opts:()=>G,req:1,show:v=>!['HB01','HB02','HB03','HB04'].includes(v.kode_hubungan)},
   {k:'kode_status_pernikahan',l:'Marital Status',t:'sel',opts:()=>ml('status_pernikahan'),req:1,show:v=>['HB01','HB02','HB05'].includes(v.kode_hubungan)},
   {k:'tanggal_lahir',l:'Birth Date',t:'date'},
   {k:'masih_hidup',l:'Still Living',t:'tog',def:true},
   {k:'pekerjaan',l:'Occupation',t:'text',max:100}]},
  {p:'trainings',d:'trainings',l:'Training',F:()=>[
   {k:'subjek',l:'Subject',t:'text',max:150,req:1},{k:'penyelenggara',l:'Organizer',t:'text',max:150},
   {k:'durasi',l:'Duration',t:'text',max:50},{k:'periode',l:'Period',t:'text',max:50}]},
  {p:'job-experiences',d:'job_experiences',l:'Work Experience',F:()=>[
   {k:'nama_perusahaan',l:'Company',t:'text',max:150,req:1},
   {k:'tanggal_mulai',l:'Start Month',t:'month',req:1,chk:v=>v.tanggal_mulai&&v.tanggal_mulai>thisMonth()?'The start month cannot be after this month':''},
   {k:'tanggal_selesai',l:'End Month',t:'month',empty:'Still working there',chk:v=>v.tanggal_selesai&&v.tanggal_mulai&&v.tanggal_selesai<v.tanggal_mulai?'The end month cannot be before the start month':''},
   {k:'lokasi_kerja',l:'Work Location',t:'text',max:150},
   {k:'posisi_terakhir',l:'Last Position',t:'text',max:100,req:1},
   {k:'posisi_dalam_struktur',l:'Position in Structure',t:'text',max:150},
   {k:'alasan_keluar',l:'Reason for Leaving',t:'text',max:255},
   {k:'tanggung_jawab',l:'Responsibilities',t:'area',max:5000,w:1},
   {k:'periode',l:'Period (old)',t:'text',form:false,show:d=>!!d.periode}]},
  {p:'references',d:'references',l:'Reference',F:()=>[
   {k:'nama',l:'Name',t:'text',max:100,req:1},{k:'kode_hubungan',l:'Relationship',t:'sel',opts:()=>ml('hubungan')},
   {k:'no_hp',l:'Phone',t:'text',max:20},{k:'perusahaan',l:'Company',t:'text',max:150}]}];

 /* the shown value of a field of the data */
 const show=(f,d)=>{const v=f.val?f.val(d):d[f.k];
  if(f.t==='yn'||f.t==='tog')return yn(v);if(v==null||v==='')return f.empty||'-';
  if(f.t==='date')return rD(v);if(f.t==='month')return rM(v);
  if(f.t==='sel'){const o=(f.opts(FM&&FM.v||{})||[]).find(x=>String(x[0])===String(v));return o?o[1]:String(v)}
  if(f.t==='pick')return nm(f.list,v)||String(v);
  if(f.t==='dec'||f.t==='int')return recNumTxt(v);return String(v)};
 const grid=(F,d,o={})=>{let out='',cur='';const flush=()=>{if(cur)out+='<div class="pf-g">'+cur+'</div>';cur=''};
  F.forEach(f=>{if(f.g){flush();if(!o.flat)out+='<div class="pf-gt">'+esc(f.g)+'</div>';return}if(f.view===false)return;
   const v=f.val?f.val(d):d[f.k];if(f.show&&f.show(d,d)===false&&(v==null||v===''))return;
   cur+='<div'+(f.w?' class="w"':'')+'><span>'+esc(f.l)+'</span><b>'+esc(show(f,d))+'</b></div>'});flush();return out};

 /* ---------- the record form (one at a time, over the page or a dialog) ---------- */
 let FM=null;
 const fv=f=>{const v=FM.v[f.k];return v};
 const vis=f=>!f.show||f.show(FM.v,FM.init)!==false;
 const toForm=(F,d)=>{const v={};F.forEach(f=>{if(f.g||f.form===false)return;let x=d?d[f.k]:undefined;
  if(x==null&&f.def!=null&&!d)x=f.def;
  if(f.t==='yn')x=x==null||x===''?'':on(x)?'1':'0';else if(f.t==='tog')x=on(x);else if(f.t==='date')x=x?String(x).slice(0,10):'';
  else if(f.t==='month')x=x?String(x).slice(0,7):'';else if(f.t==='dtl')x=x?String(x).slice(0,16).replace(' ','T'):'';else if(f.t==='file')x='';else if(f.t==='dec'||f.t==='int')x=x==null?'':recNumTxt(x);else x=x==null?'':String(x);v[f.k]=x});return v};
 const fromForm=()=>{const b={},E={};FM.F.forEach(f=>{if(f.g||f.form===false)return;if(!vis(f)){b[f.k]=null;return}
  if(f.t==='file'){const fl=(FM.files||{})[f.k]||null;if(f.req&&(!fl||Array.isArray(fl)&&!fl.length))E[f.k]=f.msg||f.l+' is required';b[f.k]=fl;return}
  let x=FM.v[f.k];const s=typeof x==='string'?x.trim():x,empty=s===''||s==null;
  if(f.req&&f.t!=='tog'&&empty)E[f.k]=f.msg||f.l+' is required';
  if(f.t==='tog')x=!!x;else if(f.t==='yn')x=s===''?null:s==='1';
  else if(f.t==='int'){if(!empty&&!/^\d+$/.test(s))E[f.k]='Use a number';x=empty?null:parseInt(s,10)}
  else if(f.t==='dec'){const n=recNum(s);if(Number.isNaN(n))E[f.k]='Use a number';x=n}
  else x=empty?null:s;
  if(!E[f.k]&&f.chk){const m=f.chk(FM.v);if(m)E[f.k]=m}b[f.k]=x});return [b,E]};
 const frame=(w,body,foot)=>'<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+w+'px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+body+'</div><div class="mf">'+foot+'</div></div></div>';
 const hd=(t,s)=>'<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(t)+'</h2>'+(s?'<p class="mut small" style="margin:2px 0 12px">'+esc(s)+'</p>':'');
 const field=f=>{const v=FM.v[f.k],e=FM.e[f.k],dis=FM.busy?' disabled':'',lab=esc(f.lf?f.lf(FM.v):f.l)+(f.req?' *':(FM.opt&&f.t!=='tog'?' <span class="mut">(Optional)</span>':''));
  /* File picker: the browser's own "No file chosen" text never sees the files kept in FM.files, so it is hidden behind our own button + count. */
  const pfPick=(f,dis,multi,n,name)=>'<label class="pf-pick'+(dis?' off':'')+'"><input type="file"'+(multi?' multiple':'')+' data-chg="pffile" data-k="'+esc(f.k)+'"'+(f.accept?' accept="'+esc(f.accept)+'"':'')+dis+'><span class="pf-pbtn">'+(multi?'Choose files':'Choose file')+'</span><span class="pf-pst'+(n?' on':'')+'">'+esc(name||(n?n+(n>1?' files':' file')+' selected':'No file selected'))+'</span></label>';
  let c;
  if(f.t==='tog')return '<label class="cd-ck'+(f.w?' w':'')+'" style="display:flex;gap:8px;align-items:center;align-self:end;font-size:13px;padding:6px 0"><input type="checkbox" data-act="pfftg" data-id="'+esc(f.k)+'"'+(v?' checked':'')+dis+'> '+esc(f.l)+'</label>';
  if(f.t==='file'&&f.multi){const fl=(FM.files||{})[f.k]||[];
   c=pfPick(f,dis,(f.multi||10)>1,fl.length)+'<span class="mut" style="display:block;font-size:11px">'+esc((f.hint||'')+((f.multi||10)>1?' · up to '+(f.multi||10)+' files, '+(f.maxMb||5)+'MB each':' · one file, max '+(f.maxMb||5)+'MB'))+'</span>'+
    fl.map((x,i)=>'<span class="rec-chip" style="margin:4px 4px 0 0">'+esc(x.name)+'<button type="button" data-act="pffrm" data-id="'+esc(f.k+'|'+i)+'" aria-label="Remove '+esc(x.name)+'">×</button></span>').join('')}
  else if(f.t==='file'){const fl=(FM.files||{})[f.k];c=pfPick(f,dis,false,fl?1:0,fl?fl.name:'')+'<span class="mut" style="display:block;font-size:11px">'+esc(f.hint||'')+'</span>'}
  else if(f.t==='sel'||f.t==='yn'){const o=f.t==='yn'?[['1','Yes'],['0','No']]:(f.opts(FM&&FM.v||{})||[]);
   c='<select data-chg="pffs" data-k="'+esc(f.k)+'" style="width:100%"'+dis+'><option value="">'+(f.req?'Choose':'-')+'</option>'+o.map(([a,b])=>'<option value="'+esc(a)+'"'+(String(v)===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+
    (v&&!o.some(x=>String(x[0])===String(v))?'<option value="'+esc(v)+'" selected>'+esc(v)+'</option>':'')+'</select>'}
  else if(f.t==='pick'){const l=v?(FM.lab[f.k]||nm(f.list,v)||v):'';
   c='<div class="pf-pk"><button type="button" class="btn" data-act="pffpk" data-id="'+esc(f.k)+'" title="'+esc(l)+'"'+dis+'><span class="pf-pkl">'+esc(l||(f.req?'Choose':'-'))+'</span></button>'+(v&&!f.req?'<button type="button" class="btn" data-act="pffclr" data-id="'+esc(f.k)+'" aria-label="Clear" title="Clear"'+dis+'>×</button>':'')+'</div>'}
  else if(f.t==='area')c='<textarea data-recinp="pff" data-k="'+esc(f.k)+'" rows="'+(f.rows||3)+'"'+(f.max?' maxlength="'+f.max+'"':'')+' style="width:100%"'+dis+'>'+esc(v||'')+'</textarea>';
  else c='<input data-recinp="pff" data-k="'+esc(f.k)+'"'+(f.t==='date'?' type="date" min="1950-01-01" max="2100-12-31"':f.t==='month'?' type="month"':f.t==='dtl'?' type="datetime-local"':'')+(f.t==='int'||f.t==='dec'?' inputmode="decimal"':'')+(f.rp?' inputmode="numeric" data-rp="1"':'')+
   (f.max?' maxlength="'+f.max+'"':'')+' value="'+esc(f.rp?rpText(v):v||'')+'" placeholder="'+esc(f.t==='month'&&f.empty?f.empty:(f.ph||''))+'" style="width:100%"'+dis+'>';
  return '<label style="display:block"'+(f.w?' class="w"':'')+'><span>'+lab+'</span>'+c+(e?'<span class="err" style="display:block;font-size:11.5px">'+esc(e)+'</span>':'')+'</label>'};
 {const _m84=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pff'||!FM)return _m84();let body='',cur='';
   const flush=()=>{if(cur)body+='<div class="pf-f">'+cur+'</div>';cur=''};
   FM.F.forEach(f=>{if(f.g){flush();body+='<div class="pf-gt" style="margin-top:14px">'+esc(f.g)+'</div>';return}if(f.form===false||!vis(f))return;cur+=field(f)});flush();
   return frame(FM.w||720,hd(FM.t,FM.sub)+(FM.top&&!FM.load?FM.top(FM.v):'')+(FM.load?'<div class="card empty" role="status" style="min-height:200px">Loading…</div>':body+(FM.extra?FM.extra(FM.v):''))+
    (FM.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(FM.err)+'</div>':''),B('Cancel','pffx',{dis:FM.busy})+B(FM.busy?'Saving…':(FM.ok||'Save'),'pffgo',{p:1,dis:FM.busy||FM.load}))}}
 /* f.rp: an amount shown as "Rp 1.500.000" while typing; the form keeps the digits only. The cursor stays behind the same digit (the user, 16-12-2026) */
 const rpText=v=>{const n=String(v==null?'':v).replace(/\D/g,'').replace(/^0+(?=\d)/,'');return n?'Rp '+n.replace(/\B(?=(\d{3})+$)/g,'.'):''};
 const rpType=el=>{const right=el.value.slice(el.selectionEnd).replace(/\D/g,'').length;el.value=rpText(el.value);let i=el.value.length;for(let n=right;i>3&&n>0;)if(/\d/.test(el.value[--i]))n--;while(i>3&&el.value[i-1]==='.')i--;
  if(document.activeElement===el)el.setSelectionRange(i,i);return el.value.replace(/\D/g,'')};
 RECINP.pff=el=>{if(FM){FM.v[el.dataset.k]=el.dataset.rp?rpType(el):el.value;if(FM.e[el.dataset.k])FM.e[el.dataset.k]=''}};
 const clr=f=>(f.clr||[]).forEach(k=>{FM.v[k]='';delete FM.lab[k]});
 CHG.pffs=el=>{if(!FM)return;const f=FM.F.find(x=>x.k===el.dataset.k);FM.v[el.dataset.k]=el.value;FM.e[el.dataset.k]='';if(f)clr(f);render()};
 CHG.pffile=el=>{if(!FM)return;const f=FM.F.find(x=>x.k===el.dataset.k),fl=el.files&&el.files[0];FM.files=FM.files||{};FM.e[el.dataset.k]='';
  /* several files (multi: the most files, maxMb: the most MB a file), added to the ones chosen before, as the old file picker */
  if(f&&f.multi){const cur=(FM.files[f.k]||[]).slice(),max=(f.maxMb||5)*1048576;let err='';
   Array.from(el.files||[]).forEach(x=>{const ext=String(x.name.split('.').pop()).toLowerCase();
    if(f.ext&&!f.ext.includes(ext))err='Choose a '+f.ext.map(z=>z.toUpperCase()).join(', ')+' file';else if(x.size>max)err=x.name+' is larger than '+(f.maxMb||5)+'MB';
    else if(cur.length>=f.multi)err='Up to '+f.multi+' files';else cur.push(x)});
   FM.files[f.k]=cur;FM.e[f.k]=err;render();return}
  if(fl&&f&&f.ext&&!f.ext.includes(String(fl.name.split('.').pop()).toLowerCase())){FM.files[el.dataset.k]=null;FM.e[el.dataset.k]='Choose a '+f.ext.map(x=>x.toUpperCase()).join(', ')+' file'}else FM.files[el.dataset.k]=fl||null;render()};
 ACT.pffrm=id=>{if(!FM)return;const [k,i]=String(id).split('|');const a=(FM.files||{})[k];if(Array.isArray(a)){a.splice(+i,1);render()}};
 ACT.pfftg=k=>{if(!FM)return;FM.v[k]=!FM.v[k];render()};
 ACT.pffclr=k=>{if(!FM)return;const f=FM.F.find(x=>x.k===k);FM.v[k]='';delete FM.lab[k];if(f)clr(f);render()};
 ACT.pffpk=k=>{const me=FM,f=me&&me.F.find(x=>x.k===k);if(!f)return;const need=f.pick.need&&f.pick.need(me.v);if(need){me.e[k]=need;render();return}
  recPick({t:f.l,search:q=>f.pick.search(q,me.v),done:(v,l)=>{if(FM!==me)return;if(String(me.v[k])!==String(v))clr(f);me.v[k]=v;me.lab[k]=l;if(f.list)LB[f.list+':'+v]=l;me.e[k]='';render()}})};
 ACT.pffx=()=>{if(FM&&FM.busy)return;const b=FM&&FM.back;FM=null;S.modal=b||null;render()};
 ACT.pffgo=()=>{const m=FM;if(!m||m.busy||m.load)return;const [b,E]=fromForm();m.e=E;m.err='';if(Object.keys(E).length){render();/* the first wrong field may be below the fold of a long form */setTimeout(()=>{const e=document.querySelector('.ov.c .md .err');if(e&&e.scrollIntoView)e.scrollIntoView({block:'center'})},30);return}
  m.busy=true;render();(async()=>{try{const j=await m.go(m.body?m.body(m.v,b):b);if(FM!==m)return;FM=null;S.modal=m.stay||null;if(!(j&&j.silent))toast(j&&j.message||'Data saved successfully');
    if(m.after){m.after(j);if(m.stay)render()}else render()}catch(e){if(FM!==m)return;m.busy=false;m.err=e.message;render()}})()};
 /* opens the form: o={t,sub,w,F,d (data, none = add),go(body),after,opt} */
 /* opened from the Application Form panel: Cancel goes back to it; a change of the profile data too once it is saved */
 const form=o=>{const pn=S.modal&&S.modal.k==='rsaf'?S.modal:null;FM=Object.assign({e:{},lab:{}},pn?{back:pn,stay:o.after===after?pn:null}:{},o);FM.init=o.d||null;FM.v=toForm(o.F,o.d);if(o.prep)o.prep(FM.v);S.modal={k:'pff'};render()};
 window.recForm=form;

 /* ---------- the open profile ---------- */
 let PF=null;
 const load=async(me)=>{const k=enc(me.kode);
  const [c]=await Promise.all([rpApi('GET','candidates/'+k).then(j=>j.data||null),masters().catch(()=>null)]);
  if(PF!==me)return;me.c=c;if(!c){me.st='none';return}
  const opt=p=>rpApi('GET',p).then(j=>j.data||null,e=>{if(/not been filled|not found|404/i.test(e.message))return null;throw e});
  const [app,det,fam,trn,exp,ref]=await Promise.all([c.kode_applied_candidate?opt('applied-candidates/'+enc(c.kode_applied_candidate)):null,opt('candidates/'+k+'/detail'),
   ...LISTS.map(L=>rpApi('GET','candidates/'+k+'/'+L.p).then(j=>j.data||[]))]);
  if(PF!==me)return;Object.assign(me,{app,det,families:fam,trainings:trn,job_experiences:exp,references:ref});
  const d=det||{},w=[];[['kota',d.tempat_lahir],['institusi',d.kode_institusi_pendidikan],['kota',d.kode_kota_saat_ini],['kota',d.kode_kota_ktp],
   ['kecamatan',d.kode_kecamatan_saat_ini],['kecamatan',d.kode_kecamatan_ktp]].forEach(([l,v])=>{if(v)w.push(resolve(l,v))});
  await Promise.all([...w,doms(),srcs()]);me.st='ok'};
 const go=me=>{me.st='load';const t=me.redraw||render;load(me).then(()=>{if(PF===me)t()},e=>{if(PF!==me)return;me.st='err';me.err=e.message;t()})};
 window.recProf={
  /* opens the profile of a candidate: o={can (may edit), redraw()} */
  open:(kode,o={})=>{if(PF&&PF.kode===kode){Object.assign(PF,o);return PF}PF=Object.assign({kode,st:'load'},o);go(PF);return PF},
  reload:()=>{if(PF)go(PF)},
  get:()=>PF,
  close:()=>{PF=null},
  full,rD,
  /* Basic Data card (CPDC edit page) */
  basic:()=>{const c=PF.c||{};return '<div class="pf-card"><div class="pf-h"><span class="ic">'+ic('users',15)+'</span><b>Basic Data</b><span style="flex:1"></span>'+(PF.can?B('Edit','pfbe',{sm:1,i:'edit'}):'')+'</div>'+
   '<div class="pf-g">'+[['First Name',c.nama_depan],['Last Name',c.nama_belakang],['Email',c.email],['Phone Number',c.no_hp],
    ['Experience',c.is_fresh_graduate?'Fresh graduate':recNumTxt(c.tahun_pengalaman==null?0:c.tahun_pengalaman)+' years']].map(([l,v])=>'<div><span>'+l+'</span><b>'+esc(v==null||v===''?'-':String(v))+'</b></div>').join('')+'</div></div>'},
  /* the Profile Form (read only; the career-site form) */
  formView:()=>{const a=PF.app;if(!a)return '<p class="mut small">No profile form data.</p>';const c=PF.c||{},v=Object.assign({},a);
   ['nama_depan','nama_belakang','no_hp','email','kode_domisili','is_fresh_graduate','tahun_pengalaman'].forEach(k=>{if(c[k]!==undefined)v[k]=c[k]});
   const dn=(DOM||[]).find(x=>x[0]===v.kode_domisili),sn=(SRC||[]).find(x=>x[0]===v.kode_sumber_kandidat);
   return '<div class="pf-g">'+[['First Name',v.nama_depan],['Last Name',v.nama_belakang],['Email',v.email],['Phone',v.no_hp],['Birth Date',v.tanggal_lahir?rD(v.tanggal_lahir):''],
    ['Domicile',dn?dn[1]:v.kode_domisili],['Source Info',sn?sn[1]:v.kode_sumber_kandidat],['Fresh Graduate',v.is_fresh_graduate==null?'':on(v.is_fresh_graduate)?'Yes':'No'],
    ['Last Education',v.pendidikan_terakhir],['Years of Experience',v.tahun_pengalaman==null?'':recNumTxt(v.tahun_pengalaman)],['Last Position',v.posisi_pengalaman||(v.posisi||{}).nama||v.kode_posisi],
    ['Last Company',v.perusahaan_terakhir],['Applied On',v.created_at?rD(v.created_at):'']].map(([l,x])=>'<div><span>'+l+'</span><b>'+esc(x==null||x===''?'-':String(x))+'</b></div>').join('')+'</div>'},
  /* Candidate Detail and the four lists */
  detail:()=>{const d=PF.det,F=DETAIL();
   return '<div class="pf-card"><div class="pf-h"><span class="ic">'+ic('key',15)+'</span><b>Candidate Detail</b><span style="flex:1"></span>'+
    (PF.can?(d?B('Clear','pfdclr',{sm:1,d:1,i:'trash'}):'')+B(d?'Edit':'Fill In','pfde',{sm:1,i:'edit'}):'')+'</div>'+
    (d?grid(F,d):'<div class="pf-empty">'+ic('info',16)+'Not filled in yet. The candidate fills it in Portal 2, or HR can fill it in here.</div>')+'</div>'},
  lists:()=>LISTS.map((L,i)=>{const rows=PF[L.d]||[],F=L.F();
   return '<div class="pf-card"><div class="pf-h"><span class="ic">'+ic('book',15)+'</span><b>'+esc(L.l)+' ('+rows.length+')</b><span style="flex:1"></span>'+(PF.can?B('Add','pfla',{sm:1,i:'plus',id:String(i)}):'')+'</div>'+
    (rows.length?rows.map(r=>'<div class="pf-row">'+grid(F,r,{flat:1})+(PF.can?'<div class="row" style="gap:4px;flex:none">'+B('Edit','pfle',{sm:1,id:i+'|'+r.id})+B('Delete','pfld',{sm:1,d:1,id:i+'|'+r.id})+'</div>':'')+'</div>').join(''):
     '<div class="pf-empty">'+ic('info',16)+'No '+esc(L.l.toLowerCase())+' yet</div>')+'</div>'}).join(''),
  state:()=>PF&&PF.st};
 const after=()=>{if(PF){if(PF.onSaved)PF.onSaved();window.recProf.reload()}};
 const base=()=>'candidates/'+enc(PF.kode);

 /* Basic Data: Edit Candidate · {kode} */
 ACT.pfbe=()=>{if(!PF||!PF.c)return;const me=PF,c=me.c;
  const F=a=>[{k:'nama_depan',l:'First Name',t:'text',max:100,req:1,msg:'First name is required'},{k:'nama_belakang',l:'Last Name',t:'text',max:100},
   {k:'email',l:'Email',t:'text',req:1,msg:'Email is required'},{k:'no_hp',l:'Phone',t:'text',max:20,req:1,msg:'Phone is required'},
   a?{k:'tanggal_lahir',l:'Birth Date',t:'date'}:null,
   {k:'kode_domisili',l:'Domicile (Province)',t:'sel',opts:()=>DOM||[],req:1},
   a?{k:'kode_sumber_kandidat',l:'Source Info',t:'sel',opts:()=>SRC||[]}:null,
   {k:'is_fresh_graduate',l:'Fresh Graduate',t:'tog'},
   a?{k:'pendidikan_terakhir',l:'Last Education',t:'sel',opts:()=>EDU.map(e=>[e,e])}:null,
   {k:'tahun_pengalaman',l:'Years of Experience',t:'dec',show:v=>!v.is_fresh_graduate},
   a?{k:'kode_posisi_terakhir',l:'Last Position',t:'pick',show:v=>!v.is_fresh_graduate,pick:{search:async q=>[['__others__','Others (type manually)']].concat(((await rpApi('GET','posisi/dropdown?search='+enc(q))).data||[]).map(p=>[p.kode,'('+p.kode+') '+p.nama]))}}:null,
   a?{k:'posisi_pengalaman',l:'Last Position (Others)',t:'text',max:100,ph:'Type the position',show:v=>!v.is_fresh_graduate&&v.kode_posisi_terakhir==='__others__'}:null,
   a?{k:'perusahaan_terakhir',l:'Last Company',t:'text',max:150,show:v=>!v.is_fresh_graduate}:null].filter(Boolean);
  const open=a=>{if(PF!==me)return;const d=Object.assign({},a?{tanggal_lahir:a.tanggal_lahir,kode_sumber_kandidat:a.kode_sumber_kandidat,pendidikan_terakhir:EDU.includes(a.pendidikan_terakhir)?a.pendidikan_terakhir:'',
     kode_posisi_terakhir:a.kode_posisi||(a.posisi_pengalaman?'__others__':''),posisi_pengalaman:a.kode_posisi?'':a.posisi_pengalaman,perusahaan_terakhir:a.perusahaan_terakhir}:{},
    {nama_depan:c.nama_depan,nama_belakang:c.nama_belakang,email:c.email,no_hp:c.no_hp,kode_domisili:c.kode_domisili,is_fresh_graduate:c.is_fresh_graduate,tahun_pengalaman:c.tahun_pengalaman});
   form({t:'Edit Candidate · '+c.kode,sub:'The profile form the candidate filled in on the career site',w:820,F:F(a),d,
    prep:v=>{if(a&&a.kode_posisi)FM.lab.kode_posisi_terakhir='('+a.kode_posisi+') '+((a.posisi||{}).nama||a.nama_posisi||a.kode_posisi);if(v.kode_posisi_terakhir==='__others__')FM.lab.kode_posisi_terakhir='Others (type manually)'},
    body:(v,b)=>{const t=k=>{const x=String(v[k]==null?'':v[k]).trim();return x===''?null:x},fr=!!v.is_fresh_graduate,n=recNum(v.tahun_pengalaman);
     const o={nama_depan:t('nama_depan'),nama_belakang:t('nama_belakang'),no_hp:t('no_hp'),email:t('email'),kode_domisili:t('kode_domisili'),is_fresh_graduate:fr,tahun_pengalaman:fr||n==null||Number.isNaN(n)?0:n};
     if(a){const oth=v.kode_posisi_terakhir==='__others__';Object.assign(o,{tanggal_lahir:t('tanggal_lahir'),kode_sumber_kandidat:t('kode_sumber_kandidat'),pendidikan_terakhir:t('pendidikan_terakhir'),
      kode_posisi_terakhir:fr||oth?null:t('kode_posisi_terakhir'),posisi_pengalaman:fr||!oth?null:t('posisi_pengalaman'),perusahaan_terakhir:fr?null:t('perusahaan_terakhir')})}return o},
    go:async b=>{const j=await rpApi('PUT',base(),b);if(c.account&&String(b.email||'').toLowerCase()!==String(c.email||'').toLowerCase())setTimeout(()=>toast('Portal login: The Portal 2 login still uses the old email; the candidate keeps signing in with it.','warn'),600);return j},
    after})};
  if(!c.kode_applied_candidate)return open(null);
  form({t:'Edit Candidate · '+c.kode,sub:'The profile form the candidate filled in on the career site',w:820,F:[],load:1,go:async()=>{}});const fm=FM;
  Promise.all([rpApi('GET','applied-candidates/'+enc(c.kode_applied_candidate)).then(j=>j.data||null,()=>null),doms(),srcs()]).then(([a])=>{if(FM===fm)open(a)})};

 /* Candidate Detail */
 const detailForm=(me,x={})=>{const d=me.det;
  form(Object.assign({t:'Candidate Detail',sub:full(me.c),w:820,F:DETAIL(),d:d||{},opt:1,prep:v=>{if(!v.kode_negara_saat_ini)v.kode_negara_saat_ini=INA;if(!v.kode_negara_ktp)v.kode_negara_ktp=INA},
   go:b=>rpApi('PUT',base()+'/detail',b),after},x))};
 ACT.pfde=()=>{if(!PF)return;const me=PF;masters().then(()=>{if(PF===me)detailForm(me)},e=>toast(e.message,'err'))};
 /* the Candidate Detail form over another dialog (Confirmation Data): Cancel goes back to it, after a save o.saved() runs; o.focus =
    the field shown first (the user, 15-12-2026) */
 window.recProf.editDetail=(kode,o={})=>{const me=PF;if(!me||me.kode!==kode||me.st!=='ok')return toast('Data kandidat masih dimuat. Coba lagi sebentar.','err');
  masters().then(()=>{if(PF!==me)return;detailForm(me,{back:o.back,after:()=>{after();if(o.saved)o.saved()}});
   if(o.focus)setTimeout(()=>{const el=document.querySelector('.md [data-act="pffpk"][data-id="'+o.focus+'"],.md [data-k="'+o.focus+'"]');if(el){el.scrollIntoView({block:'center'});el.focus()}},60)},e=>toast(e.message,'err'))};
 ACT.pfdclr=()=>{if(!PF)return;recAsk({t:'Delete Detail',ok:'Yes',d:1,msg:'Clear the candidate detail of '+esc(full(PF.c))+'?',
  go:()=>srvWork('Deleting…',async()=>{try{const j=await rpApi('DELETE',base()+'/detail');toast(j.message||'Data saved successfully');after()}catch(e){toast(e.message,'err')}})})};
 /* the lists */
 const row=v=>{const [i,id]=String(v).split('|'),L=LISTS[+i];return [L,L&&(PF[L.d]||[]).find(r=>String(r.id)===id)]};
 ACT.pfla=i=>{const L=LISTS[+i];if(!L||!PF)return;masters().then(()=>form({t:'Add '+L.l,sub:full(PF.c),F:L.F(),opt:1,go:b=>rpApi('POST',base()+'/'+L.p,b),after}),e=>toast(e.message,'err'))};
 ACT.pfle=v=>{const [L,r]=row(v);if(!r)return;form({t:'Edit '+L.l,sub:full(PF.c),F:L.F(),d:r,opt:1,go:b=>rpApi('PUT',base()+'/'+L.p+'/'+enc(r.id),b),after})};
 ACT.pfld=v=>{const [L,r]=row(v);if(!r)return;recAsk({t:'Delete '+L.l,ok:'Yes',d:1,msg:'Delete this '+esc(L.l.toLowerCase())+'?',
  go:()=>srvWork('Deleting…',async()=>{try{const j=await rpApi('DELETE',base()+'/'+L.p+'/'+enc(r.id));toast(j.message||'Data saved successfully');after()}catch(e){toast(e.message,'err')}})})};
}
