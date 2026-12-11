/* ===== Compile batch 24 Nov (5): PDC filters from masters, personal data edit & change request, identity card, education,
   training read-only, New Employee wizard, date picker / guards in dialogs, sidebar polish ===== */

/* ---------- A. Personal Data Center & Search Employee: every list comes from the master ---------- */
const PDCMS={nama_perusahaan:'/perusahaan',department:'/department',lokasi_fisik:'/lokasi',tipe_karyawan:'/tipe_karyawan'};
const actNames=r=>[...new Set(refRows(r).filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive').map(x=>x.nama).filter(Boolean))].sort((a,b)=>String(a).localeCompare(b));
const EMPST=['Active','Inactive'];
const _pdc23=V.pdc;V.pdc=route=>{const P=pst(route);let h=_pdc23(route);const F=P.pf||{};
 h=h.replace(/<select data-chg="pdcf" data-r="([^"]*)" data-k="([^"]*)">[\s\S]*?<\/select>/g,(m,r,k)=>{const o=PDCMS[k]?actNames(PDCMS[k]):k==='status'?EMPST:null;if(!o)return m;
  return '<select data-chg="pdcf" data-r="'+r+'" data-k="'+k+'"><option value="">All</option>'+o.map(v=>'<option'+(F[k]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'});
 /* Job Title list: active job titles of the master only */
 if(P.jtOpen){const cur=F.posisi||'',q=(P.jtQ||'').toLowerCase(),T=actNames('/posisi'),hits=q?T.filter(t=>t.toLowerCase().includes(q)):T;
  h=h.replace(/(<button class="ssel-o[^"]*" data-act="pdcjtset" data-r="[^"]*" data-id="">All job titles<\/button>)[\s\S]*?<div class="mut small" style="padding:6px 8px">[^<]*(<\/div><\/div>)/,'$1'+hits.slice(0,120).map(t=>'<button class="ssel-o'+(t===cur?' on':'')+'" data-act="pdcjtset" data-r="'+route+'" data-id="'+esc(t)+'">'+esc(t)+'</button>').join('')+'<div class="mut small" style="padding:6px 8px">'+(hits.length>120?'Showing 120 of '+hits.length+' — keep typing':hits.length+' job title(s)')+'$2')}
 return h.replace('Complete employee profile — display only. Data is updated through Search Employee and the transaction menus.','Complete employee profile. Contact, family, identity cards and education can be updated here; sensitive personal data through a change request; job data through PCN.')};
const _seValues23=seValues;seValues=function(k){if(k==='status')return EMPST.slice();const M=SEMASTER[k];if(M&&k!=='tingkat_jabatan')return actNames(M);return _seValues23(k)};

/* ---------- B. Personal tab: contact edited directly, sensitive data through a change request, history ---------- */
const SENS='Name*#nama|Gender*#jenis_kelamin:sel=Male,Female|Birth Place*#tempat_lahir|Birth Date*#tanggal_lahir:date|Religion*#kode_agama:ref=/agama|Marital Status*#kode_status_pernikahan:ref=/status_pernikahan|Ethnicity#kode_etnis:ref=/etnis|Citizenship*#kewarganegaraan|Start Date*#tanggal_awal:date';
const SENSNAME={kode_agama:['agama','/agama'],kode_status_pernikahan:['status_pernikahan','/status_pernikahan'],kode_etnis:['etnis','/etnis']};
const CONTACT='Work Email#email_kantor:email|Personal Email#email_pribadi:email|Mobile Phone*#no_telp_1|Mobile Phone 2#no_telp_2|Home Phone#no_telp_rumah|Residential Address*#alamat_domisili:area|KTP Address#alamat_ktp:area|Emergency Contact Name#emg_name|Emergency Contact Relation#emg_rel:sel=Spouse,Parent,Child,Sibling,Relative,Other|Emergency Contact Phone#emg_phone|Blood Type#golongan_darah:sel=A,B,AB,O|Height (cm)#tinggi:num|Weight (kg)#berat:num';
function pHist(nik,ch,via){const X=pmX(nik);X.phist=X.phist||[];ch.forEach(c=>X.phist.unshift({at:nowS(),by:meName(),l:c[0],from:c[1]==null?'':String(c[1]),to:c[2]==null?'':String(c[2]),via}))}
const pReqs=nik=>(DB['/personal_data_change']||[]).filter(r=>r.nik===nik&&['Open','Approved'].includes(r.status));
pdcPersonal=function(e,edit,route){const kv=rows=>'<dl class="kv">'+rows.map(x=>'<dt>'+esc(x[0])+'</dt><dd>'+(x[1]===''||x[1]==null?'<span class="mut">—</span>':esc(x[1]))+'</dd>').join('')+'</dl>';
 const pend=pReqs(e.nik),X=pmX(e.nik),H=(X.phist||[]).slice(0,8);
 const hd=(icn,t,btn)=>'<div class="pch pch-b">'+ic(icn,16)+'<span>'+t+'</span>'+(btn||'')+'</div>';
 return '<div class="grid g3 pcards">'+
  '<div class="card pc">'+hd('users','Identity','<button class="btn sm" data-act="pdcreq" data-id="'+esc(e.nik)+'">'+ic('edit',14)+'Request Change</button>')+
   (pend.length?'<div class="pc-pend">'+ic('clock',14)+'<span>'+pend.map(r=>'<b>'+esc(r.no)+'</b> '+esc(r.status==='Open'?'waiting for approval':'approved, waiting to be posted')).join('<br>')+'</span></div>':'')+
   kv([['Name',e.nama],['Birth Place / Date',(e.tempat_lahir||'')+', '+dfmt(e.tanggal_lahir)],['Gender',e.jenis_kelamin],['Religion',e.agama],['Marital Status',e.status_pernikahan],['Ethnicity',e.etnis],['Citizenship',e.kewarganegaraan],['Foreign Labour',e.tenaga_asing],['Old Employee ID',e.nik_lama]])+
   '<p class="mut small" style="margin:12px 0 0">These data change through a Personal Data Change request with a supporting document and approval.</p></div>'+
  '<div class="card pc">'+hd('bell','Contact','<button class="btn sm" data-act="pdccon" data-id="'+esc(e.nik)+'">'+ic('edit',14)+'Edit</button>')+kv([['Work Email',e.email_kantor],['Personal Email',e.email_pribadi],['Mobile Phone',e.no_telp_1],['Mobile Phone 2',e.no_telp_2],['Home Phone',e.no_telp_rumah]])+
   '<div class="pch" style="margin-top:18px">'+ic('map',16)+'Address</div>'+kv([['Residential Address',e.alamat_domisili],['Original (KTP) Address',e.alamat_ktp]])+
   '<div class="pch" style="margin-top:18px">'+ic('heart',16)+'Emergency Contact & Physical</div>'+kv([['Emergency Contact',e.emg_name?(e.emg_name+(e.emg_rel?' ('+e.emg_rel+')':'')):''],['Emergency Phone',e.emg_phone],['Blood Type',e.golongan_darah],['Height / Weight',(e.tinggi||'-')+' cm / '+(e.berat||'-')+' kg']])+'</div>'+
  '<div class="card pc">'+hd('brief','Working Information','')+kv([['Company',e.nama_perusahaan],['Organization',e.department],['Job Title',e.posisi],['Job Level',e.tingkat_jabatan],['Employment Type',e.tipe_karyawan],['Work Location',e.lokasi_fisik],['Payroll Location',e.lokasi_payroll],['Homebase Location',e.homebase],['Point of Hire (PoH)',typeof pohName==='function'?pohName(e):''],['Cost Center',e.cost_center]])+(typeof locHistHtml==='function'?locHistHtml(e):'')+'<p class="mut small" style="margin:14px 0 0">Working information changes only through a Personnel Change Notice (PCN).</p></div></div>'+
  ''};
const valsOf=(e,spec)=>{const o={};pform(spec).forEach(f=>o[f.k]=e[f.k]==null?'':e[f.k]);return o};
ACT.pdccon=id=>{const e=empBy(id);if(!e)return;openModal({k:'pmf',t:'Edit Contact & Address',sub:esc(e.nik+' · '+e.nama),fs:CONTACT,act:'pdccon',ctx:{nik:e.nik},vals:valsOf(e,CONTACT),w:760})};
ACT.pdcpers=id=>ACT.pdccon(id);
ACT.pdcedit=()=>{const D=S.drawer,r=D&&rowOf(D.r,D.id);S.drawer=null;if(r)ACT.pdccon(r.nik);else render()};
const PHONE=/^\d{8,15}$/;
PMOK.pdccon_v=o=>{const E={};['no_telp_1','no_telp_2','no_telp_rumah','emg_phone'].forEach(k=>{if(o[k]&&!PHONE.test(String(o[k])))E[k]='Use 8–15 digits'});
 ['email_kantor','email_pribadi'].forEach(k=>{if(o[k]&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o[k]))E[k]='Invalid e-mail'});
 if(o.tinggi!==''&&o.tinggi!=null&&(o.tinggi<50||o.tinggi>250))E.tinggi='Use 50–250 cm';if(o.berat!==''&&o.berat!=null&&(o.berat<20||o.berat>300))E.berat='Use 20–300 kg';
 if(o.emg_name&&!o.emg_phone)E.emg_phone='Enter the emergency contact phone';return E};
PMOK.pdccon=(o,M)=>{const e=empBy(M.ctx.nik),F=pform(CONTACT),ch=[];F.forEach(f=>{const a=e[f.k]==null?'':String(e[f.k]),b=o[f.k]==null?'':String(o[f.k]);if(a!==b){ch.push([f.l.replace('*',''),a,b]);e[f.k]=o[f.k]}});
 S.modal=null;if(!ch.length){render();toast('Nothing changed.');return}e.updated_at=nowS();pHist(e.nik,ch,'Direct edit');save();render();toast(ch.length+' field(s) updated.')};
/* sensitive data → change request */
const natOpts=()=>actNames('/negara').length?actNames('/negara'):['Indonesia'];
ACT.pdcreq=id=>{const e=empBy(id);if(!e)return;if(pReqs(e.nik).length){toast('There is already a pending change request for this employee. Finish it first.');return}
 openModal({k:'pmf',t:'Personal Data Change Request',sub:esc(e.nik+' · '+e.nama)+' — change only what needs changing, then add the reason and supporting document.',fs:SENS.replace('Citizenship*#kewarganegaraan','Citizenship*#kewarganegaraan:sel='+optList(natOpts(),e.kewarganegaraan))+'|Effective Date*#eff:date|Reason*#alasan:area|Supporting Document*#doc:upload',act:'pdcreq',ctx:{nik:e.nik},vals:Object.assign(valsOf(e,SENS),{eff:TODAY}),ok:'Submit Request',w:760})};
PMOK.pdcreq_v=(o,M)=>{const e=empBy(M.ctx.nik),E={};const ch=pform(SENS).filter(f=>String(e[f.k]||'')!==String(o[f.k]||''));if(!ch.length)E.nama='Change at least one field';
 if(o.tanggal_lahir&&o.tanggal_lahir>TODAY)E.tanggal_lahir='Birth date cannot be in the future';if(o.nama&&/[^A-Za-z\s.'\-,]/.test(o.nama))E.nama='Letters only';
 if(o.doc&&!/\.(pdf|jpe?g|png)$/i.test(o.doc))E.doc='Give the document file name (PDF, JPG or PNG), e.g. KK_2026.pdf';return E};
PMOK.pdcreq=(o,M)=>{const e=empBy(M.ctx.nik),ch=pform(SENS).filter(f=>String(e[f.k]||'')!==String(o[f.k]||'')).map(f=>{const sn=SENSNAME[f.k];return {k:f.k,l:f.l.replace('*',''),from:sn?(e[sn[0]]||''):(e[f.k]||''),to:sn?(nmOf(sn[1],o[f.k])||o[f.k]):o[f.k],code:o[f.k]}});
 DB['/personal_data_change']=DB['/personal_data_change']||[];const n=DB['/personal_data_change'].length+1;
 const r={id:n,no:'PDR/'+TODAY.slice(0,4)+'/'+pad(n),nik:e.nik,nama:e.nama,tgl:TODAY,eff:o.eff,alasan:o.alasan,doc:o.doc,changes:ch,status:'Open',created_at:nowS(),created_by:meName()};
 DB['/personal_data_change'].unshift(r);S.modal=null;save();render();toast('Request '+r.no+' submitted for approval.')};
/* the request page */
L('/personal_data_change',{t:'pdreq',ti:'Personal Data Change',c:'',f:''});LIVE.add('/personal_data_change');
(function(){const g=IDX['g:emp-c'];if(!g)return;const grp=g[g.length-1];if(grp.k.some(x=>x.r==='/personal_data_change'))return;const n=N('Personal Data Change','/personal_data_change');grp.k.push(n);n.top=g[0];IDX[n.r]=g.concat([n]);IDX_R[n.r]=n;LEAVES.push(n);LIVE.add(n.r)})();
V.pdreq=route=>{const P=pst(route),T=['Open','Approved','Posted','Canceled','All'],t=P.rt||'Open',all=DB['/personal_data_change']||[],R=all.filter(r=>t==='All'||r.status===t);
 const act=r=>r.status==='Open'?B('Approve','pdrok',{sm:1,p:1,i:'check',id:r.id})+B('Cancel','pdrx',{sm:1,d:1,id:r.id}):r.status==='Approved'?pdrBtn37(r)+B('Post','pdrpost',{sm:1,p:1,i:'send',id:r.id})+B('Cancel','pdrx',{sm:1,d:1,id:r.id}):pdrBtn37(r);
 return ph('Personal Data Change','Changes to sensitive personal data (name, birth data, gender, religion, marital status, ethnicity, citizenship, KTP/KK number). Open → Approved → Posted; the employee data changes only when posted. Create a request from Personal Data Center › Identity › Request Change.')+
  '<section class="card" style="overflow:hidden"><div class="tabs" role="tablist" style="padding:0 16px">'+T.map(x=>'<button role="tab" aria-selected="'+(x===t)+'" class="'+(x===t?'on':'')+'" data-act="pdrtab" data-id="'+x+'">'+x+'<span class="n">'+(x==='All'?all.length:all.filter(r=>r.status===x).length)+'</span></button>').join('')+'</div>'+
  '<div class="tw"><table><thead><tr><th>Request No.</th><th>Date</th><th>Employee</th><th>Changes</th><th>Effective</th><th>Reason / Document</th><th>Status</th><th style="width:1%"></th></tr></thead><tbody>'+
  (R.length?R.map(r=>'<tr><td class="num">'+esc(r.no)+'</td><td>'+dfmt(r.tgl)+'</td><td><button class="lnk" data-act="openemp" data-id="'+esc(r.nik)+'">'+esc(r.nama)+'</button><div class="mut small">'+esc(r.nik)+'</div></td><td class="small">'+r.changes.map(c=>'<div><b style="font-weight:600">'+esc(c.l)+'</b>: <span class="mut">'+esc(c.from||'—')+'</span> → '+esc(c.to||'—')+'</div>').join('')+'</td><td>'+dfmt(r.eff)+'</td><td class="small">'+esc(r.alasan||'')+'<div class="mut">'+ic('clip',12)+' '+esc(r.doc||'')+'</div></td><td>'+chipFor(r.status)+'</td><td style="white-space:nowrap">'+act(r)+'</td></tr>').join(''):'<tr><td colspan="8" class="empty">No request.</td></tr>')+'</tbody></table></div></section>'};
ACT.pdrtab=id=>{pst('/personal_data_change').rt=id;render()};
const pdr=id=>(DB['/personal_data_change']||[]).find(r=>String(r.id)===String(id));
ACT.pdrok=id=>{const r=pdr(id);r.status='Approved';r.approved_at=nowS();r.approved_by=meName();save();render();toast(r.no+' approved. Post it to update the employee data.')};
ACT.pdrx=id=>{const r=pdr(id);r.status='Canceled';save();render();toast(r.no+' canceled.')};
ACT.pdrpost=id=>{const r=pdr(id),e=empBy(r.nik);if(!e)return;let mar=false;
 r.changes.forEach(c=>{if(c.k==='__idcard'){const X=pmX(e.nik),row=(X.idcard||[]).find(x=>x.tipe===c.tipe&&String(x.no)===String(c.from))||(X.idcard||[]).find(x=>x.tipe===c.tipe);if(row)row.no=c.to;return}
  const sn=SENSNAME[c.k];e[c.k]=c.code;if(sn)e[sn[0]]=nmOf(sn[1],c.code)||c.to;if(c.k==='kode_status_pernikahan')mar=true});
 r.status='Posted';r.posted_at=nowS();r.posted_by=meName();e.updated_at=nowS();pHist(e.nik,r.changes.map(c=>[c.l,c.from,c.to]),'Change request '+r.no);save();render();
 toast(r.no+' posted. '+e.nama+' updated.'+(mar?' Marital status changed — review PTKP (Payroll › Employee PTKP) and the Family data.':''))};

/* ---------- C. Identity card & education: lists from the master, rules ---------- */
MS('/id_card_type','Identity Card Type','Types of identity card that can be recorded for an employee','Add Card Type','Search card type...','Digits#digits|Lifetime#lifetime','Digits (0 = free)#digits:num|Valid for life#lifetime:sel=No,Yes',[['KTP','KTP',16,'Yes'],['KK','Family Card (KK)',16,'Yes'],['PAS','Passport',0,'No'],['SIMA','SIM A',0,'No'],['SIMC','SIM C',0,'No'],['NPWP','NPWP',16,'Yes'],['BPJS','BPJS Card',0,'Yes'],['KITAS','KITAS',0,'No'],['KITAP','KITAP',0,'No']]);
MS('/jenjang_pendidikan','Education Level','Education levels (SD up to S3)','Add Education Level','Search level...','','',[['SD','SD'],['SMP','SMP'],['SMA','SMA/SMK'],['D1','D1'],['D2','D2'],['D3','D3'],['D4','D4'],['S1','S1'],['S2','S2'],['S3','S3']]);
LIVE.add('/id_card_type');LIVE.add('/jenjang_pendidikan');
(function(){const g=IDX['g:emp-s']||Object.keys(IDX).filter(k=>k.startsWith('g:emp')).map(k=>IDX[k]).find(p=>/setup/i.test(p[p.length-1].l||''));if(!g)return;const grp=g[g.length-1];[['Identity Card Type','/id_card_type'],['Education Level','/jenjang_pendidikan']].forEach(([l,r])=>{if(grp.k.some(x=>x.r===r))return;const n=I(l,r,'HM');grp.k.push(n);n.top=g[0];IDX[r]=g.concat([n]);IDX_R[r]=n;LEAVES.push(n)})})();
const NEW23=['/id_card_type','/jenjang_pendidikan','/personal_data_change'];
function seed23(){NEW23.forEach(r=>{if(!DB[r]){const c=CFG[r];DB[r]=c&&c.seed?c.seed.map((a,i)=>toRow(c,a,i)):[]}})}
const _load23=load;load=function(){const r=_load23.apply(this,arguments);if(r)seed23();return r};
const _seedAll23=seedAll;seedAll=function(){const r=_seedAll23.apply(this,arguments);seed23();return r};
const optList=(names,cur)=>{const a=names.slice();if(cur&&!a.includes(cur))a.unshift(cur);return a.map(x=>String(x).replace(/[,|#]/g,' ')).join(',')};
function secSpec(sid,v){v=v||{};
 if(sid==='idcard')return 'Card Type*#tipe:sel='+optList(actNames('/id_card_type'),v.tipe)+'|Card Number*#no|Issued By#penerbit|Issued Date#terbit:date|Valid for Life#seumur:bool|Expiry Date#exp:date|Scan File#file';
 if(sid==='education')return 'Type*#tipe:sel=Formal,Non Formal|Education Level*#jenjang:sel='+optList(actNames('/jenjang_pendidikan'),v.jenjang)+'|Major#jurusan:sel='+optList(actNames('/jurusan_pendidikan'),v.jurusan)+'|Institution*#inst:sel='+optList(actNames('/institusi_pendidikan'),v.inst)+'|City#kota|Start Year#mulai_th:num|Graduation Year#lulus:num|GPA#ipk|Certificate No.#ijazah|Result#hasil:sel=Graduated,Not Graduated|Front Title#gelar_depan|End Title#gelar_belakang|Highest Education#terakhir:bool';
 return null}
(function(){const s=secById('idcard');s.f=secSpec('idcard');s.F=pform(s.f);s.cols='tipe,no,penerbit,exp';s.G=s.cols.split(',').map(k=>s.F.find(f=>f.k===k));
 const d=secById('education');d.f=secSpec('education');d.F=pform(d.f);d.cols='jenjang,jurusan,inst,lulus,ipk,terakhir';d.G=d.cols.split(',').map(k=>d.F.find(f=>f.k===k));
 const t=secById('training');t.ro=['Training & Development',''];})();
const _pdcadd23=ACT.pdcadd;ACT.pdcadd=(id,b)=>{_pdcadd23(id,b);const sp=secSpec(id,{});if(sp&&S.modal){S.modal.fs=sp;if(id==='idcard')S.modal.vals={seumur:'No'};render()}};
const _pdcedit23=ACT.pdcedit2;ACT.pdcedit2=(id,b)=>{_pdcedit23(id,b);const M=S.modal;if(!M||!M.ctx)return;const sp=secSpec(M.ctx.sid,M.vals);if(sp){M.fs=sp;render()}};
const _pdcSection23=pdcSection;pdcSection=function(route,e,sid,edit){let h=_pdcSection23(route,e,sid,edit||(route==='/personal_data_center'&&['idcard','education'].includes(sid)));
 if(sid==='training')h=h.replace(/<span class="mut small">Maintained in <button[^>]*>[^<]*<\/button><\/span>/,'<span class="mut small">'+ic('info',13)+' Maintained in Training & Development — read only here</span>');return h};
const _pdcrecv23=PMOK.pdcrec_v;PMOK.pdcrec_v=(o,M)=>{const E=_pdcrecv23?_pdcrecv23(o,M):{},c=M.ctx||{};
 if(c.sid==='idcard'){const t=refRows('/id_card_type').find(x=>x.nama===o.tipe),dg=t?+t.digits||0:0,R=secRows(secById('idcard'),pmProfNik(c.r)),me=c.idx==null?null:R[c.idx];
  if(o.no&&dg&&!new RegExp('^\\d{'+dg+'}$').test(String(o.no)))E.no=o.tipe+' number must be '+dg+' digits';
  if(R.some(x=>x!==me&&x.tipe===o.tipe&&(!x.exp||x.exp>=TODAY)))E.tipe='This employee already has an active '+o.tipe;
  if(o.seumur!=='Yes'&&!o.exp)E.exp='Enter the expiry date or tick Valid for Life';if(o.exp&&o.terbit&&o.exp<=o.terbit)E.exp='Expiry must be after the issued date';if(o.terbit&&o.terbit>TODAY)E.terbit='Issued date cannot be in the future';if(o.seumur==='Yes')o.exp=''}
 if(c.sid==='education'){if(o.lulus&&(o.lulus<1950||o.lulus>+TODAY.slice(0,4)+6))E.lulus='Enter a valid year';if(o.mulai_th&&o.lulus&&+o.mulai_th>+o.lulus)E.mulai_th='Start year is after graduation year';if(o.ipk&&!/^\d(\.\d{1,2})?$/.test(String(o.ipk)))E.ipk='Use a number like 3.25'}
 return E};
const _pdcrec23=PMOK.pdcrec;PMOK.pdcrec=(o,M)=>{const c=M.ctx,nik=pmProfNik(c.r),X=pmX(nik);
 if(c.sid==='idcard'&&c.idx!=null){const row=secRows(secById('idcard'),nik)[c.idx];if(row&&['KTP','Family Card (KK)'].includes(row.tipe)&&String(row.no)!==String(o.no)){
  if(pReqs(nik).length){M.err={no:'A change request is already pending for this employee'};render();return}
  const e=empBy(nik);DB['/personal_data_change']=DB['/personal_data_change']||[];const n=DB['/personal_data_change'].length+1;
  DB['/personal_data_change'].unshift({id:n,no:'PDR/'+TODAY.slice(0,4)+'/'+pad(n),nik,nama:e.nama,tgl:TODAY,eff:TODAY,alasan:'Correct '+row.tipe+' number',doc:o.file||'',changes:[{k:'__idcard',tipe:row.tipe,l:row.tipe+' number',from:row.no,to:o.no}],status:'Open',created_at:nowS(),created_by:meName()});
  const keep=Object.assign({},o,{no:row.no});_pdcrec23(keep,M);toast(row.tipe+' number change sent for approval (Personal Data Change). Other fields saved.');return}}
 if(c.sid==='education'&&o.terakhir==='Yes')(X.education||[]).forEach(x=>{x.terakhir='No'});
 const before=c.idx!=null?Object.assign({},secRows(secById(c.sid),nik)[c.idx]||{}):null;_pdcrec23(o,M);
 if(['family','idcard','education'].includes(c.sid))pHist(nik,[[secById(c.sid).l+(before?' (edit)':' (added)'),before?(before.nama||before.no||before.inst||''):'',o.nama||o.no||o.inst||'']],'Direct edit')};
/* due tasks: cards expiring, requests waiting */
const _due23=dueTasks;dueTasks=function(){const o=_due23();activeEmps().forEach(e=>{(pmX(e.nik).idcard||[]).forEach(c=>{if(['Passport','KITAS','KITAP'].includes(c.tipe)&&c.exp&&(c.exp<TODAY||dDiff(TODAY,c.exp)<=60))o.push([c.tipe+(c.exp<TODAY?' expired ':' expires ')+dfmt(c.exp),e.nama,'/personal_data_center'])})});
 const n=(DB['/personal_data_change']||[]).filter(r=>r.status==='Open').length;if(n)o.unshift([n+' personal data change request(s) to approve','Personnel Management','/personal_data_change']);return o};

document.addEventListener('change',e=>{if(!e.target||e.target.id!=='f_tipe'||!S.modal||!S.modal.ctx||S.modal.ctx.sid!=='idcard')return;const t=refRows('/id_card_type').find(x=>x.nama===e.target.value),l=document.getElementById('f_seumur');if(t&&l)l.value=t.lifetime==='Yes'?'Yes':'No'});
/* ---------- D. Dialog forms: same date picker, guards and Yes/No as drawer forms ---------- */
const _inp23=inp;inp=function(f,v,err){if(f&&f.type==='date'&&S.modal&&S.modal.k==='pmf')return dtPick(f,v,err);return _inp23.apply(this,arguments)};
const _pmfRead23=pmfRead;pmfRead=function(){const M=S.modal,o={},E={};pform(M.fs).forEach(f=>{const h=document.getElementById('f_'+f.k+'_v'),el=h||document.getElementById('f_'+f.k);let v=el?String(el.value).trim():'';if(['num','money'].includes(f.type)&&v!=='')v=+v;o[f.k]=v;if(f.req&&v==='')E[f.k]=f.l+' is required'});return {o,E}};
/* letters only for the names of people; a training or document name may have digits ("K3 Dasar", QA 08-12-2026) */
const PMF_DIG=/^(no_telp_1|no_telp_2|no_telp_rumah|emg_phone|telp|mulai_th|lulus)$/,PMF_LET=/^(nama|emg_name|tempat_lahir)$/;
document.addEventListener('input',e=>{const t=e.target;if(!t.closest||!t.closest('#pmff')||t.tagName!=='INPUT')return;const n=t.name||(t.id||'').replace(/^f_/,'');let v=t.value,c=v;
 if(PMF_DIG.test(n))c=v.replace(/[^\d]/g,'');else if(PMF_LET.test(n)&&!(n==='nama'&&['training','docs'].includes(((S.modal||{}).ctx||{}).sid)))c=v.replace(/[^A-Za-z\s.'\-,]/g,'');else if(n==='no'){const tp=(document.getElementById('f_tipe')||{}).value;const t2=refRows('/id_card_type').find(x=>x.nama===tp);if(t2&&+t2.digits)c=v.replace(/[^\d]/g,'')}
 if(c!==v){t.value=c;t.classList.add('guard');setTimeout(()=>t.classList.remove('guard'),600)}},true);

/* ---------- E. New Employee: one section per page, each page validated before the next ---------- */
const neStepOf=(()=>{let m=null;return ()=>{if(m)return m;m={};let s=0,started=false;NE.F.forEach(f=>{if(NE.sec[f.k]){if(started)s++;started=true}m[f.k]=s});return m}})();
const neSteps=()=>Object.values(NE.sec);
function neWizOn(){const D=S.drawer;return D&&D.r==='/new_employee'&&!(D.id&&rowOf(D.r,D.id)&&rowOf(D.r,D.id).status&&rowOf(D.r,D.id).status!=='Open'&&rowOf(D.r,D.id).status!=='Draft')}
const _drawer23=drawerHtml;drawerHtml=function(){let h=_drawer23();if(!neWizOn()||!h.includes('id="frm"'))return h;const D=S.drawer,N=neSteps().length;D.step=Math.max(0,Math.min(N-1,D.step||0));D.done=D.done||[];
 const E=D.err||{},errStep={};Object.keys(E).forEach(k=>{const b=k.split('.')[0];if(neStepOf()[b]!=null)errStep[neStepOf()[b]]=1});
 if(Object.keys(E).length&&!errStep[D.step]){const f=Object.keys(errStep).map(Number).sort((a,b)=>a-b)[0];if(f!=null)D.step=f}
 const st=neSteps().map((t,j)=>{const cls=j===D.step?' on':errStep[j]?' bad':D.done[j]?' ok':'';const can=j<=D.step||D.done[j]||D.done[j-1];return '<button type="button" class="nws'+cls+'" data-nestep="'+j+'"'+(can?'':' disabled')+' aria-current="'+(j===D.step?'step':'false')+'"><span class="nwn">'+(D.done[j]&&j!==D.step&&!errStep[j]?'✓':errStep[j]?'!':j+1)+'</span><span>'+esc(t.replace(/^\d+\s*·\s*/,''))+'</span></button>'}).join('');
 h=h.replace(/<nav class="nenav"[\s\S]*?<\/nav>/,'<nav class="nenav nwz" aria-label="Form steps">'+st+'</nav>');
 h=h.replace('<form class="fg" id="frm"','<div class="nwhead"><b>Step '+(D.step+1)+' of '+N+'</b> · '+esc(neSteps()[D.step].replace(/^\d+\s*·\s*/,''))+'</div><form class="fg nwf" data-step="'+D.step+'" id="frm"');
 const last=D.step===N-1;
 h=h.replace(/(<div class="df">[\s\S]*?)(<button[^>]*data-act="save"[^>]*>[\s\S]*?<\/button>)/,(m,a,sv)=>a+(D.step>0?B('Back','neback',{i:'left'}):'')+(last?B('Review','nereview',{i:'clip'})+sv:B('Next','nenext',{p:1,i:'right'})));
 return h};
const _render23n=render;render=function(){_render23n();if(!neWizOn())return;const fm=document.getElementById('frm');if(!fm||!fm.children)return;const D=S.drawer;let s=-1;
 [...fm.children].forEach(ch=>{if(ch.classList&&ch.classList.contains('fsec'))s++;const step=Math.max(0,s);if(ch.tagName==='BUTTON')return;ch.style.display=step===D.step?'':'none'})};
function neStepErrors(){const v=readForm(),D=S.drawer,E=validate('/new_employee',v,D.id),out={};Object.keys(E).forEach(k=>{if(neStepOf()[k.split('.')[0]]===D.step)out[k]=E[k]});return {v,out}}
ACT.nenext=()=>{const D=S.drawer,{v,out}=neStepErrors();D.vals=Object.assign({},D.vals||{},v);if(Object.keys(out).length){D.err=out;D.done[D.step]=false;render();toast('Complete this page first ('+Object.keys(out).length+' item'+(Object.keys(out).length>1?'s':'')+').');return}
 D.err=null;D.done[D.step]=true;D.step++;S._fresh=true;render();const b=document.querySelector('.drw .db');if(b)b.scrollTop=0};
ACT.neback=()=>{const D=S.drawer;D.vals=Object.assign({},D.vals||{},readForm());D.err=null;D.step=Math.max(0,(D.step||0)-1);render();const b=document.querySelector('.drw .db');if(b)b.scrollTop=0};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nestep]');if(!b||!neWizOn())return;e.stopPropagation();const D=S.drawer,j=+b.dataset.nestep;if(j===D.step)return;
 if(j<D.step||D.done[j]||D.done[j-1]){if(j>D.step){const {v,out}=neStepErrors();D.vals=Object.assign({},D.vals||{},v);if(Object.keys(out).length){D.err=out;render();toast('Complete this page first.');return}D.done[D.step]=true}else D.vals=Object.assign({},D.vals||{},readForm());D.err=null;D.step=j;render()}},true);

/* ---------- F. Sidebar: calmer colours, clearer hierarchy, no NEW badges, Dashboard as a module row ---------- */
const _side23=side;side=function(){let h=_side23();const on=S.v==='/dashboard';
 h=h.replace(/<button class="rl(?: on)?" data-act="nav" data-id="\/dashboard"[^>]*>[\s\S]*?<\/button>/,'<button class="sbh sbdash'+(on?' on':'')+'" data-act="nav" data-id="/dashboard"'+(on?' aria-current="page"':'')+'><span class="sbi">'+ic('home',16)+'</span><span>Home</span></button>');
 return h.replace(/<em>NEW<\/em>/g,'')};
