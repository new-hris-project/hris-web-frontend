/* ===== Candidate Personal Data Center and Failed Candidates, made like the old recruitment app (the user, 09-12-2026) =====
   lib/modules/recruitment/candidate_personal_data_center (list, detail dialog, edit page) and failed_candidate. The look is HRIS.
   Rights: CPDC view (menu), view_all (Export), edit (Edit Data); Open Recruitment Process needs recruitment_process.view. */
{const R='/recruitment_candidate_personal_data_center',RF='/recruitment_failed_candidate',PROC='/recruitment_process',enc=encodeURIComponent;
 ['/recruitment_candidate_personal_data_center','/recruitment_failed_candidate'].forEach(r=>RECTODO.delete(r));
 {const st=document.createElement('style');st.textContent=
  '.cp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}.cp-bar select,.cp-bar input[type=date]{height:32px}.cp-bar .grp{display:flex;gap:4px;align-items:center;font-size:12px;color:var(--mut)}'+
  '.cp-tw{overflow:auto;border:1px solid var(--line);border-radius:12px}.cp-tw table{border-collapse:collapse;width:max-content;min-width:100%}.cp-tw th,.cp-tw td{padding:8px 10px;border-bottom:1px solid var(--line);font-size:12.5px;text-align:left;vertical-align:top}'+
  '.cp-tw th{background:var(--bg);font-weight:600;position:sticky;top:0;white-space:nowrap}.cp-tw td .cl{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cp-tw td.a{position:sticky;right:0;width:1%;background:var(--card,#fff);white-space:nowrap;box-shadow:-6px 0 6px -6px rgba(0,0,0,.15)}'+
  '.cp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600;white-space:nowrap}.cp-chip:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}.cp-chip.noi:before{display:none}'+
  '.cp-pg{display:flex;align-items:center;gap:8px;justify-content:flex-end;margin-top:10px;font-size:12.5px}.cp-hd{display:flex;align-items:baseline;justify-content:space-between;margin:4px 0 8px}.cp-hd b{font-size:14px}'+
  '.cp-sec{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:10px}.cp-sec h3{font-size:13px;margin:0 0 10px;display:flex;gap:8px;align-items:center}.cp-sec h3 i{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:#eff6ff;color:#1d4ed8;font-style:normal}'+
  '.cp-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 14px}.cp-g span{display:block;font-size:11px;color:var(--mut)}.cp-g b{display:block;font-size:12.5px;font-weight:600;word-break:break-word;white-space:pre-wrap}'+
  '.cp-it+.cp-it{border-top:1px solid var(--line);margin-top:10px;padding-top:10px}.cp-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}'+
  '.cp-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.cp-tabs button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:20px;border:1px solid var(--line);background:#fff;font-size:12.5px}'+
  '.cp-tabs button.on{background:#2563eb;border-color:#2563eb;color:#fff}.cp-tabs button .n{font-size:11px;padding:0 6px;border-radius:99px;background:var(--bg);color:var(--mut)}.cp-tabs button.on .n{background:rgba(255,255,255,.22);color:#fff}'+
  '.cp-tabs button .x{color:#dc2626}.cp-tabs button.on .x{color:#fff}';
  document.head.appendChild(st)}

 /* ---------- helpers ---------- */
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const dt=v=>{if(!v)return null;let s=String(v);if(/^\d{4}-\d{2}-\d{2} \d/.test(s))s=s.replace(' ','T');else if(/^\d{4}-\d{2}-\d{2}$/.test(s))s+='T00:00:00';const d=new Date(s);return isNaN(d)?null:d};
 const p2=n=>String(n).padStart(2,'0');
 const rD=(v,t)=>{if(v==null||v==='')return '-';const d=dt(v);if(!d)return String(v);return p2(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()+(t?', '+p2(d.getHours())+':'+p2(d.getMinutes()):'')};
 const rM=v=>{if(!v)return '-';const m=String(v).match(/^(\d{4})-(\d{2})/);return m?MON[+m[2]-1]+' '+m[1]:String(v)};
 const full=x=>[x&&x.nama_depan,x&&x.nama_belakang].filter(Boolean).join(' ').trim();
 const num=v=>v==null||v===''?'':recNumTxt(v);
 const sex=v=>v==='L'?'Male':v==='P'?'Female':(v||'');
 const yn=v=>v===true||v===1||v==='1'?'Yes':v==null||v===''?'-':'No';
 const STAGE={candidate:['Candidate','#4F46E5'],shortlisted:['Prescreen','#16A34A'],applicant:['Applicant','#2563EB'],talent_pool:['Candidate Pool','#B45309']};
 const SRCT={job_portal:'E-Portal',talent_search:'Talent Search',talent_pool:'Candidate Pool'};
 const chip=(t,c,noi)=>'<span class="cp-chip'+(noi?' noi':'')+'" style="color:'+c+';background:'+c+'14;border:1px solid '+c+'38">'+t+'</span>';
 const stageChip=x=>{const s=STAGE[x.stage];return (s?chip(esc(s[0]),s[1]):'')+(x.blacklisted===true?' <span title="Blacklisted" aria-label="Blacklisted" style="color:#DC2626">'+ic('ban',14)+'</span>':'')};
 const nat=x=>x.kewarganegaraan_nama||x.kewarganegaraan;const pob=x=>x.tempat_lahir_nama||x.tempat_lahir||(x.tempat_lahir_lainnya?x.tempat_lahir_lainnya+' (Others)':'');
 const edu=x=>{const e=x.pendidikan_terakhir||{};return [e.jenjang,e.institusi].filter(Boolean).join(' · ')};
 const exp=x=>{const e=x.pengalaman||{};let s=[e.posisi,e.nama_perusahaan].filter(Boolean).join(' at ');if(e.tahun_pengalaman!=null&&e.tahun_pengalaman!=='')s+=(s?' · ':'')+num(e.tahun_pengalaman)+' yrs';return s};
 const nk=o=>o?(o.nama||o.kode||''):'';
 const run=(label,fn)=>srvWork(label,async()=>{try{await fn()}catch(e){toast(esc(e.message),'err')}});
 const frame=(w,body,foot,h)=>'<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+w+'px,100%);max-height:'+(h||'92vh')+';display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+body+'</div><div class="mf">'+foot+'</div></div></div>';
 const hd=(t,s)=>'<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(t)+'</h2>'+(s?'<p class="mut small" style="margin:2px 0 12px">'+esc(s)+'</p>':'');
 /* a small icon button of a table row (the three-dot menu of the old app), named by its tooltip */
 const ib=(l,act,i,icon,dis)=>'<button type="button" class="btn sm" style="padding:4px 7px;margin-left:2px" data-act="'+act+'" data-id="'+i+'" title="'+esc(l)+'" aria-label="'+esc(l)+'"'+(dis?' disabled':'')+'>'+ic(icon,15)+'</button>';
 const g=items=>'<div class="cp-g">'+items.map(([l,v])=>'<div><span>'+esc(l)+'</span><b>'+esc(v==null||v===''?'-':String(v))+'</b></div>').join('')+'</div>';
 const pager=(P,act)=>{const lp=Math.max(1,(P.meta||{}).last_page||1),cp=(P.meta||{}).current_page||P.pg||1;
  if(lp<=1&&(P.pp||10)<=10)return '';
  return '<div class="cp-pg"><span class="mut">Rows per page</span><select data-chg="'+act+'pp" aria-label="Rows per page">'+[5,10,20,50].map(n=>'<option'+(n===(P.pp||10)?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
   B('«',act+'pg',{sm:1,id:'1',dis:cp<=1})+B('‹',act+'pg',{sm:1,id:String(cp-1),dis:cp<=1})+'<span>'+cp+' / '+lp+'</span>'+B('›',act+'pg',{sm:1,id:String(cp+1),dis:cp>=lp})+B('»',act+'pg',{sm:1,id:String(lp),dis:cp>=lp})+'</div>'};
 /* the step a candidate is at, in Recruitment Process */
 const openStep=(kode,step)=>{S.modal=null;if(window.recOpenCandidate)return window.recOpenCandidate(kode,step);go(PROC)};
 const openProcess=kode=>run('Opening…',async()=>{const c=(await rpApi('GET','candidates/'+enc(kode))).data||{};
  const s=c.status_rekrutmen==='in_process'?window.recCurrentSteps(c.steps_progress||c.steps)[0]:null;if(s)return openStep(kode,s);const P=xp(PROC);P.ptk=c.kode_talent_request||'';P.st='';S.modal=null;go(PROC)});

 /* =================== Candidate Personal Data Center =================== */
 const st=()=>{const P=xp(R);P.f=P.f||{};P.pp=P.pp||10;P.pg=P.pg||1;return P};
 const FILTERS=[['stage','Stage',[['candidate','Candidate'],['shortlisted','Prescreen'],['applicant','Applicant'],['talent_pool','Candidate Pool']]],
  ['blacklisted','Blacklist',[['1','Blacklisted'],['0','Not blacklisted']]],['source_type','Source Type',[['job_portal','E-Portal'],['talent_search','Talent Search'],['talent_pool','Candidate Pool']]],
  ['education','Education',['SMA/SMK','D3','D4','S1','S2','S3'].map(e=>[e,e])]];
 const qs=P=>{const q=[];if(P.q)q.push('search='+enc(P.q));Object.keys(P.f).forEach(k=>{if(P.f[k])q.push(k+'='+enc(P.f[k]))});return q};
 let SRCS=null;
 const load=async P=>{const me=(P.rq=(P.rq||0)+1);if(!SRCS)rpApi('GET','sumber-kandidat?aktif=1').then(j=>{SRCS=(j.data||[]).map(s=>[s.kode,s.nama]);if(S.v===R&&!S.modal)render()},()=>{SRCS=[]});
  const j=await rpApi('GET','candidate-database?'+['page='+P.pg,'per_page='+Math.min(100,Math.max(1,P.pp))].concat(qs(P)).join('&'));if(me!==P.rq)return;P.rows=j.data||[];P.meta=j.meta||{}};
 const reload=()=>{const P=st();P.st='';if(S.v===R&&!S.modal)render()};
 const COLS=[['First Name',140,x=>x.nama_depan],['Last Name',140,x=>x.nama_belakang],['Stage',150,null],['Application Date',160,x=>rD(x.application_date,1)],['Source Name',130,x=>x.source_name],
  ['Birth Date',120,x=>rD(x.tanggal_lahir)],['Place of Birth',130,pob],['Sex',90,x=>sex(x.jenis_kelamin)],['Marital Status',130,x=>nk(x.status_pernikahan)],['Religion',110,x=>nk(x.agama)],
  ['Nationality',110,nat],['Email',220,x=>x.email],['Phone Number',140,x=>x.no_hp],['Domicile',150,x=>nk(x.domisili)],['Current Address',240,x=>x.alamat_saat_ini_lengkap||x.alamat_saat_ini],
  ['ID Number',170,x=>x.no_identitas],['Social Media',160,x=>x.media_sosial],['Height (cm)',100,x=>num(x.tinggi_badan)],['Weight (kg)',100,x=>num(x.berat_badan)],['Education',220,edu],['Experience',240,exp],
  ['Last Updated',160,x=>rD(x.last_updated,1)]];
 const rangeTxt=(a,b)=>{const A=dt(a),Z=dt(b||a);if(!A)return '';const d=x=>x.getDate()+' '+MON[x.getMonth()];
  if(A.getTime()===Z.getTime())return d(A)+' '+A.getFullYear();if(A.getFullYear()===Z.getFullYear()&&A.getMonth()===Z.getMonth())return A.getDate()+'–'+d(Z)+' '+Z.getFullYear();
  if(A.getFullYear()===Z.getFullYear())return d(A)+' – '+d(Z)+' '+Z.getFullYear();return d(A)+' '+A.getFullYear()+' – '+d(Z)+' '+Z.getFullYear()};
 const range=(P,k,l)=>{const a=P.f[k+'_from'],b=P.f[k+'_to'],min=(new Date().getFullYear()-10)+'-01-01',max=recToday();
  return '<span class="grp" title="'+esc(l)+' date">'+ic('cal',14)+' '+esc(l)+(a?': <b style="color:#1d4ed8">'+esc(rangeTxt(a,b))+'</b>':'')+
   ' <input type="date" aria-label="'+esc(l)+' from" data-chg="cpd" data-k="'+k+'_from" value="'+esc(a||'')+'" min="'+min+'" max="'+max+'">–<input type="date" aria-label="'+esc(l)+' to" data-chg="cpd" data-k="'+k+'_to" value="'+esc(b||'')+'" min="'+min+'" max="'+max+'">'+
   (a||b?'<button type="button" class="btn sm" data-act="cprclr" data-id="'+k+'" title="Clear '+esc(l)+' filter" aria-label="Clear '+esc(l)+' filter">×</button>':'')+'</span>'};
 RPX[R]=r=>{const P=st();if(P.edit)return editPage(P);
  const head=ph('Candidate Personal Data Center','One row per candidate (by email) across applicants, candidates and the candidate pool');
  const bar='<div class="cp-bar"><form data-sub="cpq" style="display:flex;gap:6px;flex:1 1 320px"><input name="q" type="search" maxlength="100" placeholder="Search name, email, phone or ID number..." value="'+esc(P.q||'')+'" aria-label="Search" style="flex:1">'+
   '<button type="submit" class="btn sm">Search</button>'+(P.q?B('×','cpq',{sm:1,id:''}):'')+'</form>'+
   FILTERS.map(([k,l,o])=>'<select data-chg="cpf" data-k="'+k+'" aria-label="'+l+'"><option value="">'+l+': All</option>'+o.map(([v,t])=>'<option value="'+esc(v)+'"'+(P.f[k]===v?' selected':'')+'>'+l+': '+esc(t)+'</option>').join('')+'</select>').join('')+
   '<select data-chg="cpf" data-k="source_name" aria-label="Source Name" style="max-width:260px"><option value="">Source Name: All</option>'+(SRCS||[]).map(([v,t])=>'<option value="'+esc(v)+'"'+(P.f.source_name===v?' selected':'')+'>Source Name: '+esc(t)+'</option>').join('')+'</select>'+
   range(P,'applied','Applied')+range(P,'updated','Updated')+
   (recCan('recruitment_candidate_personal_data_center.view_all')&&!P.exporting?B('Export','cpexp',{sm:1,i:'dl'}):'')+'</div>';
  if(!xLoad(r,load))return P.st==='err'?xWait(r,'Candidate Personal Data Center'):head+bar+'<div class="card empty" role="status">Loading from the server…</div>';
  const rows=P.rows||[],m=P.meta||{},canProc=recCan('recruitment_process.view');
  if(!rows.length)return head+bar+'<div class="card empty" role="status" style="padding:40px">'+ic('info',22)+'<p style="margin:8px 0 0"><b>No Data Available</b><br><span class="mut small">The data you are looking for was not found</span></p></div>'+pager(P,'cp');
  return head+bar+'<div class="card" style="padding:12px"><div class="cp-hd"><b>Candidates ('+(m.total!=null?m.total:rows.length)+')</b><span class="mut small">Page '+(m.current_page||P.pg)+' of '+Math.max(1,m.last_page||1)+'</span></div>'+
   '<div class="cp-tw"><table><thead><tr>'+COLS.map(c=>'<th style="min-width:'+c[1]+'px">'+c[0]+'</th>').join('')+'<th class="a" style="position:sticky;right:0">Action</th></tr></thead><tbody>'+
   rows.map((x,i)=>'<tr>'+COLS.map(c=>{if(!c[2])return '<td>'+stageChip(x)+'</td>';const v=c[2](x);return '<td style="max-width:'+(c[1]+60)+'px"><span class="cl" title="'+esc(v||'')+'">'+esc(v||'')+'</span></td>'}).join('')+
    '<td class="a">'+ib('View Detail','cpview',i,'eye')+ib('View CV','cpcv',i,'dl',!x.cv_path)+
    (canProc?ib('Open Recruitment Process','cpproc',i,'right',!((x.candidates||[])[0]||{}).kode):'')+'</td></tr>').join('')+'</tbody></table></div>'+pager(P,'cp')+'</div>'};
 ACT.cpq=v=>{const P=st();P.q=String(v||'').trim().slice(0,100);P.pg=1;reload()};
 CHG.cpf=el=>{const P=st();P.f[el.dataset.k]=el.value||null;P.pg=1;reload()};
 CHG.cpd=el=>{const P=st();P.f[el.dataset.k]=el.value||null;const k=el.dataset.k.replace(/_(from|to)$/,'');
  if(P.f[k+'_from']&&P.f[k+'_to']&&P.f[k+'_to']<P.f[k+'_from']){const t=P.f[k+'_from'];P.f[k+'_from']=P.f[k+'_to'];P.f[k+'_to']=t}P.pg=1;reload()};
 ACT.cprclr=k=>{const P=st();P.f[k+'_from']=null;P.f[k+'_to']=null;P.pg=1;reload()};
 CHG.cppp=el=>{const P=st();P.pp=+el.value||10;P.pg=1;reload()};
 ACT.cppg=n=>{const P=st();P.pg=Math.max(1,+n||1);reload()};
 const rowAt=i=>(st().rows||[])[+i];
 const cv=x=>run('Opening the CV…',async()=>{const p=String(x.cv_path||'').replace(/^\/+/,'');if(!p)return;await recDownload(p,'CV-'+(full(x)||x.email)+'.pdf')});
 ACT.cpcv=i=>{const x=rowAt(i);if(x)cv(x)};
 ACT.cpproc=i=>{const x=rowAt(i),k=x&&((x.candidates||[])[0]||{}).kode;if(k)openProcess(k)};
 ACT.cpexp=()=>{const P=st();if(P.exporting)return;P.exporting=1;render();
  srvWork('Exporting…',async()=>{try{const rows=(await rpApi('GET','candidate-database/export'+(qs(P).length?'?'+qs(P).join('&'):''))).data||[];
    if(!rows.length){toast('Information: No candidate data for this filter');return}
    const H=['Stage','Blacklisted','Application Date','Source Type','Source Name','First Name','Last Name','Birth Date','Place of Birth','Sex','Marital Status','Religion','Nationality','Email','Phone Number','Domicile','Current Address','ID Number','Social Media','Height (cm)','Weight (kg)','Education','Experience','Last Updated'];
    const out=rows.map(x=>[(STAGE[x.stage]||[x.stage||''])[0],x.blacklisted===true?'Yes':'No',rD(x.application_date,1),SRCT[x.source_type]||x.source_type||'',x.source_name||'',x.nama_depan||'',x.nama_belakang||'',rD(x.tanggal_lahir),pob(x),sex(x.jenis_kelamin),
     nk(x.status_pernikahan),nk(x.agama),nat(x)||'',x.email||'',x.no_hp||'',nk(x.domisili),x.alamat_saat_ini_lengkap||x.alamat_saat_ini||'',x.no_identitas||'',x.media_sosial||'',num(x.tinggi_badan),num(x.berat_badan),edu(x),exp(x),rD(x.last_updated,1)]);
    await saveXlsx('candidate_personal_data_center',xlsxBuild([{name:'Candidates',rows:[H].concat(out)}]))}catch(e){toast(esc(e.message),'err')}finally{P.exporting=0;if(S.v===R)render()}})};

 /* ---------- detail dialog ---------- */
 let DD=null,HUB=null,JUR=null;
 const hub=k=>{if(!k)return '';const x=(HUB||[]).find(h=>h.kode===k);return x?x.nama:k};
 const openDetail=(row,fromList)=>{DD={x:row,busy:true,fromList};S.modal={k:'cpdd'};render();const me=DD;
  rpApi('GET','candidate-database/'+enc(row.email)).then(async j=>{if(DD!==me)return;me.x=Object.assign({},row,j.data||{});
   await Promise.all([HUB?0:rpApi('GET','hubungan?aktif=1').then(h=>{HUB=h.data||[]},()=>{HUB=[]}),JUR||!(me.x.detail||{}).kode_jurusan_pendidikan?0:rpApi('GET','candidate-masters').then(m=>{JUR=(m.data||{}).jurusan||[]},()=>{JUR=[]})]);
   me.busy=false;render()},e=>{if(DD!==me)return;me.busy=false;me.err=1;render()})};
 window.recCpdcShow=(email,name)=>openDetail({email,nama_depan:name},false);
 ACT.cpview=i=>{const x=rowAt(i);if(x)openDetail(x,true)};
 {const _m85=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='cpdd'||!DD)return _m85();const x=DD.x,d=x.detail,nm=full(x)||x.email||'-';
   const sec=(t,ico,body)=>'<div class="cp-sec"><h3><i>'+ic(ico,14)+'</i>'+esc(t)+'</h3>'+body+'</div>';
   const list=(t,ico,rows,f)=>sec(t,ico,(rows||[]).length?rows.map(r=>'<div class="cp-it">'+g(f(r))+'</div>').join(''):'<span class="mut" style="font-size:12px">No data yet</span>');
   let body='<div style="display:flex;gap:8px;margin-bottom:10px">'+stageChip(Object.assign({},x,{blacklisted:false}))+(x.blacklisted===true?chip(ic('ban',12)+' Blacklisted','#DC2626',1):'')+'</div>'+
    sec('Personal Data','users',g([['First Name',x.nama_depan],['Last Name',x.nama_belakang],['Birth Date',rD(x.tanggal_lahir)],['Place of Birth',pob(x)],['Sex',sex(x.jenis_kelamin)],['Marital Status',nk(x.status_pernikahan)],
     ['Religion',nk(x.agama)],['Nationality',nat(x)],['ID Number',x.no_identitas],['Height',x.tinggi_badan!=null&&x.tinggi_badan!==''?num(x.tinggi_badan)+' cm':''],['Weight',x.berat_badan!=null&&x.berat_badan!==''?num(x.berat_badan)+' kg':'']]))+
    sec('Contact','send',g([['Email',x.email],['Phone Number',x.no_hp],['Domicile',nk(x.domisili)],['Current Address',x.alamat_saat_ini_lengkap||x.alamat_saat_ini],['Social Media',x.media_sosial]]))+
    sec('Application','brief',g([['Application Date',rD(x.application_date,1)],['Source Type',SRCT[x.source_type]||x.source_type],['Source Name',x.source_name],['Education',edu(x)],['Experience',exp(x)],
     ['Recruitment',(x.candidates||[]).map(c=>(c.kode_talent_request||'-')+' ('+(c.status_rekrutmen||'-')+')').join(', ')]]));
   if(DD.busy)body+='<div class="card empty" role="status" style="min-height:120px">Loading…</div>';
   else if(DD.err)body+='<div class="banner" role="alert" style="color:#b91c1c">'+ic('alert',16)+'<span>Family, training, job experience and references could not be loaded. Close and open the detail again.</span></div>';
   else{if(d){const j=(JUR||[]).find(m=>m.kode===d.kode_jurusan_pendidikan),role={pemilik:'Owner',pengelola:'Manager',mitra:'Partner'}[d.peran_usaha]||(d.peran_usaha==='lainnya'?'Other: '+(d.peran_usaha_lainnya||'-'):d.peran_usaha);
     body+=sec('Education Detail','book',g([['Major',j?j.nama:d.kode_jurusan_pendidikan],['Faculty',d.fakultas],['Years',[d.tahun_mulai,d.tahun_selesai].filter(v=>v!=null&&v!=='').join(' – ')],['GPA',num(d.ipk)],['Highest Education',yn(d.pendidikan_tertinggi)]]))+
      sec('Identity Address','map',g([['KTP Address',d.alamat_ktp_sama===true||d.alamat_ktp_sama===1?'Same as current address':(d.alamat_ktp_lengkap||d.alamat_ktp)]]))+
      sec('Other Information','info',g([['Applied Here Before',yn(d.pernah_melamar)==='Yes'&&d.keterangan_pernah_melamar?'Yes: '+d.keterangan_pernah_melamar:yn(d.pernah_melamar)],['Business Outside Work',yn(d.punya_usaha_sampingan)],
       ['Type of Business',d.jenis_usaha],['Business Location',d.lokasi_usaha],['Land Size / Scale',d.skala_usaha],['Role in Business',role],['Relative in Company',yn(d.punya_kerabat_di_perusahaan)],['Relative Name',d.nama_kerabat],['Relative Relationship',hub(d.kode_hubungan_kerabat)]]))+
      sec('Emergency Contact','alert',g([['Name',d.darurat_nama],['Relationship',hub(d.darurat_kode_hubungan)],['Phone Number',d.darurat_no_hp],['Address',d.darurat_alamat]]))}
    body+=list('Family','users',x.families,r=>[['Name',r.nama],['Relationship',hub(r.kode_hubungan)],['Sex',sex(r.jenis_kelamin)],['Birth Date',rD(r.tanggal_lahir)],['Alive',r.masih_hidup==null?'-':r.masih_hidup===true||r.masih_hidup===1?'Yes':'No'],['Occupation',r.pekerjaan]])+
     list('Training','book',x.trainings,r=>[['Subject',r.subjek],['Organizer',r.penyelenggara],['Duration',r.durasi],['Period',r.periode]])+
     list('Job Experience','brief',x.job_experiences,r=>[['Company',r.nama_perusahaan],['Last Position',r.posisi_terakhir],['Period',rM(r.tanggal_mulai)+' – '+(r.tanggal_selesai==null?'Now':rM(r.tanggal_selesai))],['Location',r.lokasi_kerja],['Responsibility',r.tanggung_jawab],['Reason for Leaving',r.alasan_keluar]])+
     list('References','users',x.references,r=>[['Name',r.nama],['Relationship',hub(r.kode_hubungan)],['Phone Number',r.no_hp],['Company',r.perusahaan]])}
   const left=(x.cv_path?B('View CV','cpdcv',{sm:1,i:'dl'}):'')+(x.kode_candidate&&recCan('recruitment_candidate_personal_data_center.edit')?' '+B('Edit Data','cpdedit',{sm:1,i:'edit'}):'');
   return frame(1000,'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div>'+hd(nm,(x.email||'-')+' · Last updated '+rD(x.last_updated,1))+'</div></div>'+body,
    '<div style="display:flex;gap:6px;flex:1">'+left+'</div>'+B('Close','cpddx'),'85vh')}}
 ACT.cpddx=()=>{DD=null;S.modal=null;render()};
 ACT.cpdcv=()=>{if(DD)cv(DD.x)};
 ACT.cpdedit=()=>{const x=DD&&DD.x;if(!x||!x.kode_candidate)return;const P=st();P.edit=x.kode_candidate;P.back=DD.fromList;DD=null;S.modal=null;if(S.v!==R)go(R);else render()};

 /* ---------- edit page ---------- */
 const editPage=P=>{const can=recCan('recruitment_candidate_personal_data_center.edit');
  const pf=recProf.open(P.edit,{can,redraw:()=>{if(S.v===R&&!S.modal)render()}});pf.can=can;const c=pf.c;
  const top='<div class="cp-top">'+B('','cpeback',{sm:1,i:'left'}).replace('<button','<button title="Back" aria-label="Back"')+'<div><h1 style="font-size:20px;margin:0">'+esc(c?'Edit · '+full(c):'Edit Candidate Data')+'</h1>'+
   '<p class="mut small" style="margin:2px 0 0">'+esc(c?[c.kode,c.email].filter(Boolean).join(' · '):'Loading…')+'</p></div></div>';
  if(pf.st==='load'&&!c)return top+'<div class="card empty" role="status">Loading from the server…</div>';
  if(pf.st==='err')return top+'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(pf.err||'')+'</span></div>'+B('Try again','cperetry');
  if(!c)return top+'<div class="card empty" style="padding:40px">'+ic('info',22)+'<p>Candidate not found.</p></div>';
  return top+'<div style="max-width:1400px">'+recProf.basic()+recProf.detail()+recProf.lists()+'</div>'};
 ACT.cpeback=()=>{const P=st();P.edit=null;recProf.close();P.st='';render()};
 ACT.cperetry=()=>recProf.reload();

 /* =================== Failed Candidates =================== */
 const STEPS=[['screening','Screening'],['interview','Interview'],['technical_test','Technical Test'],['psychotest','Psychotest'],['document_administration','Document Administration'],['offering','Offering'],['mcu','MCU'],['onboarding','Onboarding']];
 const sl=k=>(STEPS.find(s=>s[0]===k)||[k,k])[1];
 const fst=()=>{const P=xp(RF);P.pp=P.pp||10;P.pg=P.pg||1;return P};
 const fload=async P=>{const me=(P.rq=(P.rq||0)+1),q=['status_rekrutmen=failed','page='+P.pg,'per_page='+Math.min(100,P.pp)];if(P.step)q.push('failed_at='+enc(P.step));if(P.q)q.push('search='+enc(P.q));
  const j=await rpApi('GET','candidates?'+q.join('&'));if(me!==P.rq)return;P.rows=j.data||[];P.meta=j.meta||{};P.fc=j.failed_count||{}};
 const freload=()=>{const P=fst();P.st='';if(S.v===RF&&!S.modal)render()};
 const vac=x=>{const l=x.lowongan||{};const s=[l.job_id,(l.posisi||{}).nama,(l.department||{}).nama,(l.lokasi||{}).nama].filter(Boolean).join(' · ');return s||x.kode_talent_request||''};
 const failStep=x=>{const f=x.failure||{};if(f.tahapan&&STEPS.some(s=>s[0]===f.tahapan))return f.tahapan;const s=(x.steps||x.steps_progress||[]).find(s=>s.progress==='failed');return s?s.tahapan:null};
 const reason=x=>{const f=x.failure||{};return [f.alasan,f.catatan].filter(Boolean).join(' — ')};
 const decider=x=>{const f=x.failure||{};return f.diputuskan_by_nama||f.diputuskan_by||''};
 RPX[RF]=r=>{const P=fst(),head=ph('Failed Candidates','Candidates who did not pass a recruitment step: where they stopped, why, and who decided');
  const search='<form data-sub="fcq" style="display:flex;gap:6px;max-width:460px;margin-bottom:12px"><input name="q" type="search" placeholder="Search name or email..." value="'+esc(P.q||'')+'" aria-label="Search" style="flex:1">'+'<button type="submit" class="btn sm">Search</button>'+(P.q?B('×','fcq',{sm:1,id:''}):'')+'</form>';
  const fc=P.fc||{},m=P.meta||{},sum=Object.keys(fc).filter(k=>STEPS.some(s=>s[0]===k)).reduce((a,k)=>a+(+fc[k]||0),0);
  const tabs='<div class="cp-tabs" role="tablist"><button role="tab" aria-selected="'+!P.step+'" class="'+(!P.step?'on':'')+'" data-act="fctab" data-id="">All <span class="n">'+(P.step?sum:(m.total!=null?m.total:0))+'</span></button>'+
   STEPS.filter(([k])=>(+fc[k]||0)>0||P.step===k).map(([k,l])=>'<button role="tab" aria-selected="'+(P.step===k)+'" class="'+(P.step===k?'on':'')+'" data-act="fctab" data-id="'+k+'"><span class="x">'+ic('x',13)+'</span>'+esc(l)+' <span class="n">'+(+fc[k]||0)+'</span></button>').join('')+'</div>';
  if(!xLoad(r,fload)&&!P.rows)return P.st==='err'?xWait(r,'Failed Candidates'):head+search+'<div class="card empty" role="status">Loading from the server…</div>';
  if(P.st==='err')return xWait(r,'Failed Candidates');
  const rows=P.rows||[];
  if(!rows.length)return head+tabs+search+'<div class="card empty" style="padding:40px">'+(P.q||P.step?'<span style="display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--bg);color:var(--mut)">'+ic('srch',20)+'</span><p><b>No matching candidates</b><br><span class="mut small">Try another name, or choose All.</span></p>':
   '<span style="display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#dcfce7;color:#16a34a">'+ic('shield',20)+'</span><p><b>No failed candidates</b><br><span class="mut small">Candidates who fail a recruitment step will appear here.</span></p>')+'</div>';
  const H=[['Code',140],['Candidate',190],['Job Vacancy',260],['Failed At',170],['Reason',280],['Decided By',180],['Decided On',150],['Recruiter',170]];
  return head+tabs+search+'<div class="card" style="padding:12px"><div class="cp-hd"><b>'+(P.step?'Failed at '+esc(sl(P.step)):'All failed candidates')+'</b><span class="mut small">Page '+(m.current_page||P.pg)+' of '+Math.max(1,m.last_page||1)+'</span></div>'+
   '<div class="cp-tw"><table><thead><tr>'+H.map(h=>'<th style="min-width:'+h[1]+'px">'+h[0]+'</th>').join('')+'<th class="a" style="position:sticky;right:0">Action</th></tr></thead><tbody>'+
   rows.map((x,i)=>{const s=failStep(x),cell=(v,w)=>'<td style="max-width:'+w+'px"><span class="cl" title="'+esc(v||'-')+'">'+esc(v||'-')+'</span></td>';
    return '<tr>'+cell(x.kode,200)+cell(full(x),250)+cell(vac(x),320)+'<td>'+chip(ic('x',11)+' '+esc(s?sl(s):'-'),'#DC2626',1)+'</td>'+cell(reason(x),340)+cell(decider(x),240)+cell(rD((x.failure||{}).diputuskan_at,1),200)+cell(((x.lowongan||{}).recruiter||{}).nama,230)+
     '<td class="a">'+ib('View Details','fcview',i,'info')+ib('Open Candidate','fcopen',i,'right')+'</td></tr>'}).join('')+'</tbody></table></div>'+pager(P,'fc')+'</div>'};
 ACT.fctab=k=>{const P=fst();P.step=k||null;P.pg=1;freload()};
 ACT.fcq=v=>{const P=fst();P.q=String(v||'').trim();P.pg=1;freload()};
 CHG.fcpp=el=>{const P=fst();P.pp=+el.value||10;P.pg=1;freload()};
 ACT.fcpg=n=>{const P=fst();P.pg=Math.max(1,+n||1);freload()};
 const frow=i=>(fst().rows||[])[+i];
 const fopen=x=>{const s=failStep(x)||((x.steps||[])[0]||{}).tahapan||'screening';fst().st='';openStep(x.kode,s)};
 ACT.fcopen=i=>{const x=frow(i);if(x)fopen(x)};
 let FD=null;
 ACT.fcview=i=>{const x=frow(i);if(!x)return;FD=x;S.modal={k:'fcdd'};render()};
 ACT.fcddx=()=>{FD=null;S.modal=null;render()};
 ACT.fcddopen=()=>{const x=FD;FD=null;if(x)fopen(x)};
 const PROG={not_started:['○','#64748B','Not Started'],in_progress:['◔','#2563EB','In Progress'],passed:['✔','#16A34A','Passed'],failed:['✖','#DC2626','Failed']};
 {const _m85b=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='fcdd'||!FD)return _m85b();const x=FD,f=x.failure||{},s=failStep(x),v=vac(x),steps=x.steps||x.steps_progress||[];
   const rowL=(l,val)=>'<div style="display:flex;gap:8px;margin-top:6px;font-size:12.5px"><span class="mut" style="width:90px;flex:none;font-size:11.5px">'+l+'</span><span>'+esc(val&&String(val).trim()?val:'-')+'</span></div>';
   return frame(480,'<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><span style="display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#fee2e2;color:#dc2626">'+ic('users',18)+'</span>'+
    '<div><h2 id="mdt" style="font-size:15px;font-weight:700;margin:0">'+esc(full(x)||x.kode)+'</h2><p class="mut" style="font-size:12.5px;margin:2px 0 0">'+esc(x.kode+(v?' · '+v:''))+'</p></div></div>'+
    '<div style="background:#dc26260a;border:1px solid #dc26262e;border-radius:12px;padding:12px">'+chip(ic('x',11)+' Failed at '+esc(s?sl(s):'-'),'#DC2626',1)+rowL('Reason',f.alasan)+rowL('Note',f.catatan)+
    rowL('Decided by',[decider(x),f.diputuskan_at?rD(f.diputuskan_at,1):''].filter(Boolean).join(' · '))+'</div>'+rowL('Recruiter',((x.lowongan||{}).recruiter||{}).nama)+
    (steps.length?'<div style="margin-top:10px"><span class="mut" style="font-size:11.5px">Steps</span><div style="display:flex;gap:8px;margin-top:4px">'+steps.map(t=>{const p=PROG[t.progress]||PROG.not_started;
     return '<span title="'+esc(sl(t.tahapan)+': '+p[2])+'" aria-label="'+esc(sl(t.tahapan)+': '+p[2])+'" style="color:'+p[1]+';font-size:15px">'+p[0]+'</span>'}).join('')+'</div></div>':''),
    B('Close','fcddx',{sm:1})+B('Open Candidate','fcddopen',{sm:1,p:1}))}}

 /* a search box sends on Enter (no inline handler: the page allows no inline script) */
 SUB.cpq=()=>{const q=document.querySelector('form[data-sub="cpq"] [name=q]');ACT.cpq(q?q.value:'')};SUB.fcq=()=>{const q=document.querySelector('form[data-sub="fcq"] [name=q]');ACT.fcq(q?q.value:'')};
}
