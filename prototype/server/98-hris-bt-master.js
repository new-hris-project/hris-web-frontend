/* ===== Business Trip · Trip Master, Hotel & Transport Master and Configuration, as in the old HRIS app (the user, 09-12-2026) =====
   Old app: lib/modules/ess/master/<feature> and lib/modules/ess/configuration/dinas_{special_access,golden_ticket}. The data stay in the
   ESS databases: HRIS calls the old API through /hris-api/business-trip/ (BusinessTripController) for the signed-in user. Rights: the
   menu and its Add / Edit / Delete buttons in User Group. Fields, limits and messages are those of the old dialogs. */
/* px: business-trip (BusinessTripController) or medical-ess (MedicalEssController, the Medical module 10-12-2026) */
async function legacyApi(px,method,path,body){let r,j=null;
 try{r=await fetch('/hris-api/'+px+'/'+path,{method,credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:Object.assign({Accept:'application/json'},method==='GET'?{}:{'Content-Type':'application/json','X-CSRF-Token':(SRV.me||{}).csrf_token||''}),body:method==='GET'?undefined:JSON.stringify(body||{})});
  j=await r.json()}
 catch(x){throw new Error('HRIS cannot be reached. Check the HRIS server, then try again.')}
 if(r.status===401&&j&&j.code){SRV.ready=false;location.replace('/');throw new Error('Your session ended.')}
 if(r.ok&&j&&j.success!==false)return j;
 const E=(j&&j.errors)||{},f=Object.keys(E)[0],er=new Error((f&&[].concat(E[f])[0])||(j&&j.message)||'Something went wrong. Try again.');er.status=r.status;er.data=j;throw er}
const btApi=(m,p,b)=>legacyApi('business-trip',m,p,b),medApi=(m,p,b)=>legacyApi('medical-ess',m,p,b);
/* the employees a Business Trip screen may pick: [[nik,'Name (NIK)']] */
const btEmployees=async q=>{const r=await fetch('/hris-api/business-trip-employees?search='+encodeURIComponent(q||''),{credentials:'same-origin',headers:{Accept:'application/json'}});
 const j=await r.json().catch(()=>null);if(!r.ok||!j||!j.success)throw new Error((j&&j.message)||'The employees cannot be read.');return (j.data||[]).map(x=>[String(x.nik),(x.nama||'')+' ('+x.nik+')'])};
const btYes=v=>v===true||v===1||v==='1';
const btDT=v=>{if(!v)return '';const d=new Date(String(v).replace(' ','T'));if(isNaN(d))return String(v);const p=n=>String(n).padStart(2,'0');return p(d.getDate())+'-'+p(d.getMonth()+1)+'-'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())};
const btChip=(t,c)=>'<span class="chip '+(c||'')+'"><i></i>'+esc(t)+'</span>';

/* the lookups of the forms: api, value, label (as the old dropdowns) */
const BTREF={
 kota:{api:'kota',t:'Kota',lab:x=>x.nama+(x.nama_provinsi?' · '+x.nama_provinsi:'')},
 medical:{api:'ess_medical_type',t:'Medical Type',lab:x=>x.medical_type||x.nama||x.kode},
 mtype:{api:'ess_medical_type',px:'med',t:'Medical Type',lab:x=>x.medical_type||x.kode},
 loctype:{api:'ess_transport_location_type',t:'Location Type',lab:x=>x.nama},
 trtype:{api:'ess_transport_type',t:'Transport Type',lab:x=>x.nama},
 stars:{api:'ess_hotel_stars',t:'Hotel Stars',lab:x=>x.nama+' · '+'★'.repeat(+x.bintang||0)},
 room:{api:'ess_dinas_room_type',t:'Room Type',lab:x=>x.nama},
 agama:{api:'agama',px:'time',t:'Agama',lab:x=>x.nama}};
const KODE=(max)=>['kode','Kode',{req:1,max,code:1}],NAMA=['nama','Nama',{req:1,max:100}];
const yn=k=>x=>btChip(btYes(x[k])?'Yes':'No',btYes(x[k])?'c-in':'');
/* f: [api, label, {req,max,code,t:'bool'|'num'|'ref',ref,show (the name column),min,maxv}] ; col: extra list columns [label, fmt] */
const BTM={
 '/ess_dinas_trip_type':{l:'Trip Type',sub:'Manage business trip type data',f:[KODE(10),NAMA,['is_international','International',{t:'bool'}]]},
 '/ess_dinas_route_type':{l:'Route Type',sub:'Manage business trip route type data',f:[KODE(10),NAMA,['is_round_trip','Round Trip',{t:'bool'}],['end_date_estimable','End Date Estimable',{t:'bool'}],
  ['min_legs','Min Legs',{t:'num',min:1,msg:'Min Legs must be a whole number of at least 1',def:1}],['must_return_to_origin','Must Return to Origin',{t:'bool'}]]},
 '/ess_dinas_request_type':{l:'Request Type',sub:'Manage business trip request type data',f:[KODE(10),NAMA,['allow_hotel','Allow Hotel',{t:'bool'}],['allow_ticket','Allow Ticket',{t:'bool'}]]},
 '/ess_expense':{l:'Expense',sub:'Manage expense data',noStatus:1,noDel:1,f:[KODE(20),NAMA,['kode_medical_type','Medical Type',{t:'ref',ref:'medical',req:1,show:'nama_medical_type',msg:'Please select Medical Type'}]]},
 '/ess_dinas_media':{l:'Booking Media',sub:'Manage booking media data',f:[KODE(10),NAMA]},
 '/ess_dinas_metode_pembayaran':{l:'Payment Method',sub:'Manage payment method data',f:[KODE(10),NAMA]},
 '/ess_dinas_kelas_maskapai':{l:'Airline Class',sub:'Manage airline class data',f:[KODE(10),NAMA]},
 '/ess_hotel':{l:'Hotel',chk:v=>!String(v.from_job_level||'').trim()!==!String(v.to_job_level||'').trim()?'Fill in both job levels, or leave both empty':'',sub:'Manage hotel data. A trip to one of these hotels is booked by Guarantee Letter',noDel:1,f:[KODE(20),NAMA,['email','Email',{max:255,hint:'The Guarantee Letter is sent here. Separate several addresses with a comma'}],['kode_kota','Kota',{t:'ref',ref:'kota',req:1,show:'nama_kota',msg:'Please select Kota'}],
  ['from_job_level','From Job Level',{max:10,show2:'nama_from_jabatan',hint:'Leave both levels empty for a hotel every level may use'}],['to_job_level','To Job Level',{max:10,show2:'nama_to_jabatan'}],
  // the API keeps the stars and the room types of a hotel (the reservation offers only these rooms); the old dialog did not show them
  ['kode_hotel_stars','Hotel Stars',{t:'ref',ref:'stars',show:'nama_hotel_stars',fmt:x=>x.kode_hotel_stars?'<span style="color:#f59e0b">'+'★'.repeat(+x.bintang||0)+'</span> <span class="mut small">'+esc(x.nama_hotel_stars||x.kode_hotel_stars)+'</span>':'<span class="mut">—</span>'}],
  ['room_types','Room Types',{t:'multi',ref:'room',fmt:x=>(x.room_types||[]).length?esc((x.room_types||[]).map(z=>typeof z==='object'?(z.nama||z.kode):z).join(', ')):'<span class="mut">All active</span>'}]]},
 '/ess_dinas_room_type':{l:'Hotel Room Type',sub:'Manage hotel room type data',f:[KODE(10),NAMA]},
 '/ess_hotel_stars':{l:'Hotel Stars',sub:'Manage hotel stars data',noStatus:1,f:[KODE(5),NAMA,['bintang','Stars',{t:'num',req:1,min:1,maxv:5,msg:'Stars must be a whole number from 1 to 5',fmt:x=>'<span aria-label="'+esc(String(x.bintang))+' stars" style="color:#f59e0b;letter-spacing:1px">'+'★'.repeat(Math.max(0,Math.min(5,+x.bintang||0)))+'</span>'}]]},
 '/ess_transport_type':{l:'Transport Type',sub:'Manage transport type data',f:[KODE(10),NAMA,['is_intercity','Intercity',{t:'bool'}],['kode_location_type','Location Type',{t:'ref',ref:'loctype',show:'nama_location_type'}]]},
 '/ess_transport_location_type':{l:'Transport Location Type',sub:'Manage transport location type data',f:[KODE(10),NAMA]},
 '/ess_transport_location':{l:'Transport Location',sub:'Manage transport location data',f:[KODE(10),NAMA,['short_code','Short Code',{max:20}],
  ['kode_location_type','Location Type',{t:'ref',ref:'loctype',req:1,show:'nama_location_type',msg:'Please select Location Type'}],['kode_kota','Kota',{t:'ref',ref:'kota',req:1,show:'nama_kota',msg:'Please select Kota'}]],
  col:[['Provinsi',x=>esc(x.nama_provinsi||'')||'<span class="mut">—</span>']]},
 /* Medical masters (lib/modules/ess/master/{medical_type,medical_plafon,kelas_kamar}; the Medical module, 10-12-2026): medical-ess API */
 '/ess_medical_type':{l:'Medical Type',sub:'Manage medical type data',px:'med',noStatus:1,nm:x=>x.medical_type,f:[KODE(20),['medical_type','Medical Type',{req:1,max:100}],['kode_format','Kode Format',{req:1,max:10}],
  ['gender','Gender',{t:'sel',req:1,msg:'Please select Gender',opts:[['L','Laki-laki'],['P','Perempuan'],['P/L','Laki-laki & Perempuan']]}],
  ['plafon_lifetime','Plafon Lifetime',{t:'num',req:1,min:0,msg:'Plafon Lifetime must be a number'}],['is_child','Is Child',{t:'num',req:1,min:0,msg:'Is Child must be a number',def:3}],
  ['is_married','Is Married',{t:'bool'}],['is_propotional','Is Proporsional',{t:'bool'}],['is_spouse','Is Spouse',{t:'bool'}],['is_trn_plafon','Is Trn Plafon',{t:'bool'}],
  ['limit_by_lifetime','Limit By Lifetime',{t:'bool'}],['is_waiting','Is Waiting',{t:'bool'}],['is_many','Is Many',{t:'bool'}]]},
 '/ess_medical_plafon':{l:'Medical Plafon',sub:'Manage medical plafon data',px:'med',noStatus:1,key:'id',nm:x=>(x.nama_medical_type||x.kode_medical)+' · level '+x.level,
  note:'No longer used: medical balances and the inpatient room limit per day now come from Medical Template. Changes here do not affect balances or claims.',
  f:[['kode_medical','Medical Type',{t:'ref',ref:'mtype',req:1,show:'nama_medical_type',msg:'Please select Medical Type'}],['level','Level',{req:1,max:10}],
  ['plafon','Plafon',{t:'num',req:1,min:0,msg:'Plafon must be a number',fmt:x=>esc(rpN(+x.plafon||0))}],
  ['plafon_proporsional','Plafon Proporsional',{t:'num',req:1,min:0,msg:'Plafon Proporsional must be a number',fmt:x=>esc(rpN(+x.plafon_proporsional||0))}],
  ['start_date','Start Date',{t:'date',req:1,msg:'Please select Start Date'}],['end_date','End Date',{t:'date'}]]},
 '/ess_kelas_kamar':{l:'Kelas Kamar',sub:'Manage kelas kamar data',px:'med',noStatus:1,f:[KODE(20),['nama','Nama',{req:1,max:100}],['rank','Rank',{t:'num',req:1,min:0,msg:'Rank must be a number'}]]},
 /* Activity of ESS (the user, 11-12-2026): the kinds of leave, permit and attendance the mobile app offers (old app master/activity) */
 '/ess_activity':{l:'ESS Activity',sub:'Manage activity data',px:'time',noStatus:1,f:[KODE(20),NAMA,
  ['kategori','Kategori',{t:'sel',req:1,msg:'Please select Kategori',opts:[['cuti','cuti'],['izin','izin'],['kehadiran','kehadiran'],['dinas','dinas']]}],
  ['max_day','Max Day',{t:'num',min:0,msg:'Max Day must be a whole number, 0 or more'}],
  ['jekel','Jenis Kelamin',{t:'sel',req:1,msg:'Please select Jenis Kelamin',opts:[['L','Laki-laki'],['P','Perempuan'],['P/L','Laki-laki & Perempuan']]}],
  ['kode_agama','Agama',{t:'ref',ref:'agama',show:'nama_agama'}],
  ['is_married','Is Married',{t:'bool'}],['is_plafon_cuti','Is Plafon Cuti',{t:'bool'}],['is_cuti_tidak_dibayar','Is Cuti Tidak Dibayar',{t:'bool'}],['is_claim_dinas','Is Claim Dinas',{t:'bool'}],
  ['is_late','Is Late',{t:'bool'}],['is_izin_time','Is Izin Time',{t:'bool'}],['is_present','Is Present',{t:'bool'}],
  /* A5-48 (19-12-2026): ESS refuses a second request since the join date */
  ['is_only_once','Is Only Once',{t:'bool'}]]},
 /* Mobil Pool (18-12-2026): the company cars of a location that Office Management lends (Mobil Pool Request, 233); location = HRIS location master */
 '/ess_mobil_pool':{l:'Mobil Pool',sub:'Company cars per location. Employees may only choose a location that has an active car',nm:x=>(x.tipe_kendaraan||'')+' '+(x.plat_nomor||''),f:[KODE(10),['tipe_kendaraan','Vehicle Type',{req:1,max:100,hint:'e.g. Toyota Fortuner'}],['plat_nomor','Plate Number',{req:1,max:20}],
  ['kode_lokasi','Location',{t:'ref',ref:'lokasi',req:1,show:'nama_lokasi',msg:'Please select Location'}]]},
 '/ess_transport_operator':{l:'Transport Operator',sub:'Manage transport operator data',f:[KODE(10),NAMA,['kode_transport_type','Transport Type',{t:'ref',ref:'trtype',show:'nama_transport_type'}]]}};
{const R=Object.keys(BTM);
 R.forEach(r=>{LIVE.add(r);if(IDX_R[r])IDX_R[r].hid=0});
 const api=r=>r.slice(1),PXA=px=>px==='med'?medApi:px==='time'?timeApi:btApi,A=r=>PXA(BTM[r].px),AR=R=>PXA(R.px);
 const load=r=>{xp(r).st='';render()};
 const fetchList=async(r,P)=>{const q=['page='+P.pg,'limit='+P.per];if(P.q)q.push('text='+encodeURIComponent(P.q));P.res=await A(r)('GET',api(r)+'?'+q.join('&'))};
 const cell=(d,x)=>{const [k,,o]=d,v=x[k];if(o.fmt)return o.fmt(x);
  if(o.t==='bool')return yn(k)(x);
  if(o.t==='sel'){const f=o.opts.find(z=>z[0]===String(v??''));return f?esc(f[1]):v==null||v===''?'<span class="mut">—</span>':esc(String(v))}
  if(o.t==='date')return v?esc(String(v).slice(0,10).split('-').reverse().join('-')):'<span class="mut">—</span>';
  if(o.show)return v?esc(x[o.show]||'')+' <span class="mut small">'+esc(v)+'</span>':'<span class="mut">—</span>';
  if(o.show2)return v?esc(v)+(x[o.show2]?' <span class="mut small">'+esc(x[o.show2])+'</span>':''):'<span class="mut">—</span>';
  return v==null||v===''?'<span class="mut">—</span>':esc(String(v))};
 const view=r=>{const D=BTM[r],P=xp(r);if(!P.per){P.per=10;P.pg=1}
  if(!xLoad(r,p=>fetchList(r,p)))return xWait(r,D.l,D.sub);
  const res=P.res||{},rows=res.data||[],pages=Math.max(1,+res.total_page||1),pg=+res.current_page||P.pg;
  const canAdd=xBtn(r,'Add'),canEd=xBtn(r,'Edit'),canDel=!D.noDel&&xBtn(r,'Delete');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search '+esc(D.l.toLowerCase())+'..." value="'+esc(P.q||'')+'" data-recinp="btmq" data-r="'+esc(r)+'" aria-label="Search" style="min-width:260px">'+
   '<span style="flex:1"></span>'+B('Refresh','btmref',{i:'refresh',id:r})+(canAdd?' '+B('Add '+D.l,'btadd',{p:1,i:'plus',id:r}):'')+'</div>';
  const H=D.f.map(d=>[d[1],d[2].t==='num']).concat((D.col||[]).map(c=>[c[0]])).concat(D.noStatus?[]:[['Status']]).concat([['Updated'],['']]);
  const tr=(x,i)=>'<tr>'+D.f.map(d=>'<td'+(d[2].t==='num'&&!d[2].fmt?' class="r"':'')+'>'+cell(d,x)+'</td>').join('')+(D.col||[]).map(c=>'<td>'+c[1](x)+'</td>').join('')+
   (D.noStatus?'':'<td>'+btChip(btYes(x.active)?'Active':'Inactive',btYes(x.active)?'c-ok':'c-ba')+'</td>')+
   '<td class="mut small" title="'+esc('Created '+btDT(x.created_at)+(x.created_by?' by '+x.created_by:''))+'">'+esc(btDT(x.updated_at||x.created_at))+(x.updated_by||x.created_by?'<br>'+esc(x.updated_by||x.created_by):'')+'</td>'+
   '<td style="white-space:nowrap">'+(canEd?B('Edit','btedit',{sm:1,id:r+'|'+i}):'')+(canDel?' '+B('Delete','btdel',{sm:1,d:1,id:r+'|'+i}):'')+'</td></tr>';
  const pager='<div class="row" style="justify-content:space-between;gap:8px;margin-top:8px;align-items:center"><label class="mut small">Rows per page <select data-chg="btper" data-r="'+esc(r)+'">'+[10,25,50,100].map(n=>'<option'+(P.per===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span class="row" style="gap:8px;align-items:center">'+(pg>1?B('Previous','btmpg',{sm:1,id:r+'|'+(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next','btmpg',{sm:1,id:r+'|'+(pg+1)}):'')+'</span></div>';
  return ph(D.l,D.sub)+(D.note?'<div class="card" role="note" style="padding:10px 14px;margin-bottom:10px;background:#FFFBEB;border-color:#FDE68A;color:#92400E;font-size:13px">'+esc(D.note)+'</div>':'')+bar+'<section class="card" style="overflow:hidden">'+xTable(H,rows.map(tr),P.q?'No '+D.l.toLowerCase()+' matches the search.':'No '+D.l.toLowerCase()+' yet.')+'</section>'+pager};
 const _page98=page;page=function(){const r=S.v;return BTM[r]&&SRV.ready&&S.auth&&canMenu(r)?view(r):_page98.apply(this,arguments)};
 RECINP.btmq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load(r)},400)};
 CHG.btper=el=>{const r=el.dataset.r,P=xp(r);P.per=+el.value;P.pg=1;load(r)};
 /* names of their own: 100 uses btpg and btref for the trip list and replaced these (UAT 15-12-2026) */
 ACT.btmpg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;load(r)};
 ACT.btmref=r=>load(r);
 const rowOf=id=>{const [r,i]=id.split('|');return [r,((xp(r).res||{}).data||[])[+i]]};

 /* the form (DialogFormEss<Feature>): Kode once, on Add; a lookup opens the picker of the old app */
 const fld=(d,M)=>{const [k,l,o]=d,v=M.v[k],id='btf_'+k,lock=o.code&&M.x,lab='<span>'+esc(l)+(o.req&&!lock?' <span class="req" aria-hidden="true">*</span>':'')+'</span>';
  if(o.t==='sel')return '<label class="lbl" for="'+id+'">'+lab+'<select id="'+id+'" data-chg="btfs" data-k="'+k+'"><option value="">Select '+esc(l)+'</option>'+o.opts.map(([c,n])=>'<option value="'+esc(c)+'"'+(String(v??'')===c?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
  if(o.t==='date')return '<label class="lbl" for="'+id+'">'+lab+'<input id="'+id+'" type="date" data-chg="btfs" data-k="'+k+'" value="'+esc(String(v||'').slice(0,10))+'"></label>';
  if(o.t==='bool')return '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" data-chg="btfb" data-k="'+k+'"'+(btYes(v)?' checked':'')+'> '+esc(l)+'</label>';
  if(o.t==='multi'){const L=M.opt[k];return '<div class="lbl" style="grid-column:1/-1"><span>'+esc(l)+'</span>'+(!L?'<span class="mut small">Loading…</span>':!L.length?'<span class="mut small">No active '+esc(l.toLowerCase())+'.</span>':
   '<div class="row" style="gap:6px 14px;flex-wrap:wrap">'+L.map(([c,n])=>'<label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-chg="btfm" data-k="'+k+'" value="'+esc(c)+'"'+((M.v[k]||[]).includes(c)?' checked':'')+'> '+esc(n)+'</label>').join('')+'</div>')+
   '<span class="mut small">None ticked = the hotel offers every active room type.</span></div>'}
  if(o.t==='ref'){const name=M.n[k];return '<div class="lbl">'+lab+'<div class="row" style="gap:6px;align-items:center"><button type="button" class="btn" style="flex:1;justify-content:flex-start;min-width:0" data-act="btfref" data-id="'+k+'"><span class="pf-pkl" title="'+esc(name||'')+'">'+(v?esc(name||v):'<span class="mut">Select '+esc(l)+'…</span>')+'</span></button>'+
   (v&&!o.req?B('Clear','btfclr',{sm:1,id:k}):'')+'</div></div>'}
  return '<label class="lbl" for="'+id+'">'+lab+'<input id="'+id+'" data-recinp="btfv" data-k="'+k+'"'+(o.t==='num'?' type="number" step="1" inputmode="numeric"'+(o.min!=null?' min="'+o.min+'"':'')+(o.maxv!=null?' max="'+o.maxv+'"':''):'')+(o.max?' maxlength="'+o.max+'"':'')+' value="'+esc(v??'')+'"'+(lock?' readonly':'')+'>'+(o.hint?'<span class="mut small">'+esc(o.hint)+'</span>':'')+'</label>'};
 const _modal98=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='btm')return _modal98();const D=BTM[M.r],edit=!!M.x;
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(640px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+(edit?'Edit ':'Add ')+esc(D.l)+'</h2>'+
   '<p class="mut small" style="margin:4px 0 12px">'+(edit?'Update '+esc(D.l.toLowerCase())+' data':'Create new '+esc(D.l.toLowerCase())+' data')+'</p><div class="fg">'+D.f.map(d=>fld(d,M)).join('')+
   (D.noStatus?'':'<label class="lbl" style="flex-direction:row;align-items:center;gap:8px;grid-column:1/-1"><input type="checkbox" data-chg="btfb" data-k="active"'+(btYes(M.v.active)?' checked':'')+'> Active</label>')+'</div>'+
   (M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','mclose')+B(edit?'Save Changes':'Save','btsave',{p:1,i:'check'})+'</div></div></div>'};
 const open=(r,x)=>{const D=BTM[r],v={},n={};
  const opt={};
  D.f.forEach(([k,,o])=>{v[k]=x?x[k]:(o.t==='bool'?0:o.t==='multi'?[]:o.def??'');if(o.t==='ref'&&x)n[k]=x[o.show]||'';
   if(o.t==='multi'){v[k]=(v[k]||[]).map(z=>String(typeof z==='object'?z.kode:z));
    AR(BTREF[o.ref])('GET',BTREF[o.ref].api+'?page=1&limit=100').then(j=>{opt[k]=(j.data||[]).filter(z=>btYes(z.active)||v[k].includes(String(z.kode))).map(z=>[String(z.kode),BTREF[o.ref].lab(z)])},()=>{opt[k]=[]}).then(()=>{if(S.modal&&S.modal.opt===opt)render()})}});
  if(!D.noStatus)v.active=x?(btYes(x.active)?1:0):1;openModal({k:'btm',r,x,v,n,opt,err:''})};
 CHG.btfm=el=>{const M=S.modal;if(!M||M.k!=='btm')return;const k=el.dataset.k,s=new Set(M.v[k]||[]);el.checked?s.add(el.value):s.delete(el.value);M.v[k]=[...s]};
 ACT.btadd=r=>open(r,null);
 ACT.btedit=id=>{const [r,x]=rowOf(id);if(x)open(r,x)};
 RECINP.btfv=el=>{const M=S.modal;if(M&&M.k==='btm')M.v[el.dataset.k]=el.value};
 CHG.btfb=el=>{const M=S.modal;if(M&&M.k==='btm')M.v[el.dataset.k]=el.checked?1:0};
 CHG.btfs=el=>{const M=S.modal;if(M&&M.k==='btm')M.v[el.dataset.k]=el.value};
 ACT.btfclr=k=>{const M=S.modal;M.v[k]='';M.n[k]='';render()};
 ACT.btfref=k=>{const M=S.modal,d=BTM[M.r].f.find(z=>z[0]===k),R=BTREF[d[2].ref];
  recPick({t:'Select '+d[1],search:async q=>((await AR(R)('GET',R.api+'?page=1&limit=50'+(q?'&text='+encodeURIComponent(q):''))).data||[])
    .filter(x=>x.active===undefined||btYes(x.active)||String(x.kode)===String(M.v[k])).map(x=>[String(x.kode),R.lab(x)+' ('+x.kode+')']),
   done:(v,l)=>{M.v[k]=v;M.n[k]=l.replace(/\s*\([^)]*\)$/,'');render()}})};
 const check=(D,M)=>{for(const [k,l,o] of D.f){let v=M.v[k];if(o.t==='bool'||o.t==='multi')continue;v=v==null?'':String(v).trim();
   if(o.t==='ref'||o.t==='sel'||o.t==='date'){if(o.req&&!v)return o.msg;continue}
   if(o.t==='num'){if(v===''){if(o.req)return l+' is required';/* empty is allowed unless the field has a default (Min Legs): Max Day empty = no limit (17-12-2026) */if(o.min==null||o.def===undefined)continue}
    const n=+v;if(!/^\d+$/.test(v)||(o.min!=null&&n<o.min)||(o.maxv!=null&&n>o.maxv))return o.msg;continue}
   if(v===''){if(o.req)return l+' is required';continue}
   if(o.max&&v.length>o.max)return l+' must be at most '+o.max+' characters';
   if(o.code&&!/^[A-Za-z0-9._-]+$/.test(v))return 'Kode may only contain letters, numbers, - _ . (no spaces)'}
  return D.chk?D.chk(M.v):''};
 ACT.btsave=()=>{const M=S.modal,D=BTM[M.r],edit=!!M.x;
  // the values typed last (a field may still hold focus)
  document.querySelectorAll('[data-recinp="btfv"]').forEach(el=>{M.v[el.dataset.k]=el.value});
  const err=check(D,M);if(err){M.err=err;render();return}
  const body={};D.f.forEach(([k,,o])=>{let v=M.v[k];if(o.t==='bool')v=btYes(v)?1:0;else if(o.t==='multi')v=v||[];else if(o.t==='num')v=String(v??'').trim()===''?null:+v;else if(o.t==='date')v=String(v||'').slice(0,10)||null;else v=String(v??'').trim()||null;body[k]=v});
  if(edit){const key=D.key||'kode';body[key]=M.x[key]}if(!D.noStatus)body.active=btYes(M.v.active)?1:0;
  srvWork('Saving…',async()=>{try{const j=await A(M.r)(edit?'PUT':'POST',api(M.r),body);S.modal=null;toast(j.message||'Data saved successfully');load(M.r)}catch(e){M.err=e.message;render()}})};
 ACT.btdel=id=>{const [r,x]=rowOf(id);if(!x)return;const D=BTM[r];
  openModal({k:'confirm',t:'Delete '+esc(D.l),b:'Are you sure you want to delete "'+esc(D.nm?D.nm(x):x.nama||x.kode)+'"'+(x.kode?' ('+esc(x.kode)+')':'')+'?<br><br>Data that already use it keep their saved values.'+(D.noStatus?'':' To hide it from new requests only, set it to Inactive instead.'),ok:'Delete',act:'btdelok',id:r+'|'+x[D.key||'kode'],d:1,i:'trash'})};
 ACT.btdelok=id=>{const i=id.indexOf('|'),r=id.slice(0,i),kode=id.slice(i+1);S.modal=null;
  srvWork('Deleting…',async()=>{try{const key=BTM[r].key||'kode',j=await A(r)('DELETE',api(r),{[key]:BTM[r].key?+kode||kode:kode});toast(j.message||'Deleted');load(r)}catch(e){toast(e.message,'err');render()}})};
 const _go98=go;go=function(r){if(BTM[r]){const P=xp(r);P.st='';P.pg=1}return _go98.apply(this,arguments)}}

/* ---------- Configuration: Dinas Special Access and Golden Ticket (configuration/dinas_{special_access,golden_ticket}) ----------
   Special Access: requesters may request a business trip on behalf of every target (one row per pair). Golden Ticket: an employee
   is exempt from superior approval for business trip, leave or medical requests. Delete = Deactivate (the row stays; Edit turns it on). */
{const SA='/dinas_target_access',GT='/dinas_golden_ticket';
 const BTC={[SA]:{l:'Dinas Special Access',sub:'Employees who may request a business trip on behalf of a target employee',
   cols:[['Requester',x=>who(x.requester_nik)],['Target',x=>who(x.target_nik)]]},
  [GT]:{l:'Golden Ticket',sub:'Employees exempt from superior approval for business trip, leave or medical requests',
   cols:[['Employee',x=>who(x.nik)],['Dinas',x=>yn('for_dinas')(x)],['Leave',x=>yn('for_leave')(x)],['Medical',x=>yn('for_medical')(x)]]}};
 const NAMES={};
 const who=n=>n?(NAMES[n]?esc(NAMES[n])+' <span class="mut small">'+esc(n)+'</span>':esc(n)):'<span class="mut">—</span>';
 const names=async niks=>{const need=[...new Set(niks.filter(n=>n&&!(n in NAMES)))];if(!need.length)return;
  try{const r=await fetch('/hris-api/business-trip-employees?nik='+encodeURIComponent(need.join(',')),{credentials:'same-origin',headers:{Accept:'application/json'}});const j=await r.json();
   (j.data||[]).forEach(x=>{NAMES[x.nik]=x.nama});need.forEach(n=>{if(!(n in NAMES))NAMES[n]=''})}catch(e){}};
 [SA,GT].forEach(r=>{LIVE.add(r);if(IDX_R[r])IDX_R[r].hid=0});
 const load=r=>{xp(r).st='';render()};
 const fetchList=async(r,P)=>{const q=['page='+P.pg,'limit='+P.per];if(P.q)q.push('text='+encodeURIComponent(P.q));if(P.f!=='')q.push('active='+P.f);
  const j=await btApi('GET',r.slice(1)+'?'+q.join('&'));P.res=j.data||{};
  await names((P.res.data||[]).flatMap(x=>[x.requester_nik,x.target_nik,x.nik]))};
 const view=r=>{const D=BTC[r],P=xp(r);if(!P.per){P.per=10;P.pg=1;P.f=''}
  if(!xLoad(r,p=>fetchList(r,p)))return xWait(r,D.l,D.sub);
  const res=P.res||{},rows=res.data||[],pages=Math.max(1,+res.last_page||1),pg=+res.current_page||1;
  const canAdd=xBtn(r,'Add'),canEd=xBtn(r,'Edit'),canDel=xBtn(r,'Delete');
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search NIK..." value="'+esc(P.q||'')+'" data-recinp="btcq" data-r="'+r+'" aria-label="Search" style="min-width:240px">'+
   '<select data-chg="btcf" data-r="'+r+'" aria-label="Status"><option value="">All status</option><option value="1"'+(P.f==='1'?' selected':'')+'>Active</option><option value="0"'+(P.f==='0'?' selected':'')+'>Inactive</option></select>'+
   '<span style="flex:1"></span>'+B('Refresh','btmref2',{i:'refresh',id:r})+(canAdd?' '+B('Add '+D.l,'btcadd',{p:1,i:'plus',id:r}):'')+'</div>';
  const H=D.cols.map(c=>[c[0]]).concat([['Status'],['Updated'],['']]);
  const tr=(x,i)=>'<tr>'+D.cols.map(c=>'<td>'+c[1](x)+'</td>').join('')+'<td>'+btChip(btYes(x.active)?'Active':'Inactive',btYes(x.active)?'c-ok':'c-ba')+'</td>'+
   '<td class="mut small" title="'+esc('Created '+btDT(x.created_at)+(x.created_by?' by '+x.created_by:''))+'">'+esc(btDT(x.updated_at||x.created_at))+(x.updated_by||x.created_by?'<br>'+esc(x.updated_by||x.created_by):'')+'</td>'+
   '<td style="white-space:nowrap">'+(canEd?B('Edit','btcedit',{sm:1,id:r+'|'+i}):'')+(canDel&&btYes(x.active)?' '+B('Deactivate','btcdel',{sm:1,d:1,id:r+'|'+i}):'')+'</td></tr>';
  const pager='<div class="row" style="justify-content:space-between;gap:8px;margin-top:8px;align-items:center"><label class="mut small">Rows per page <select data-chg="btcper" data-r="'+r+'">'+[10,25,50,100].map(n=>'<option'+(P.per===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span class="row" style="gap:8px;align-items:center">'+(pg>1?B('Previous','btcpg',{sm:1,id:r+'|'+(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+' · '+(res.total??rows.length)+' row(s)</span>'+(pg<pages?B('Next','btcpg',{sm:1,id:r+'|'+(pg+1)}):'')+'</span></div>';
  return ph(D.l,D.sub)+bar+'<section class="card" style="overflow:hidden">'+xTable(H,rows.map(tr),'No '+D.l.toLowerCase()+' yet.')+'</section>'+pager};
 const _page98c=page;page=function(){const r=S.v;return BTC[r]&&SRV.ready&&S.auth&&canMenu(r)?view(r):_page98c.apply(this,arguments)};
 RECINP.btcq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load(r)},400)};
 CHG.btcf=el=>{const r=el.dataset.r,P=xp(r);P.f=el.value;P.pg=1;load(r)};
 CHG.btcper=el=>{const r=el.dataset.r,P=xp(r);P.per=+el.value;P.pg=1;load(r)};
 ACT.btcpg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;load(r)};
 ACT.btmref2=r=>load(r);
 const rowOf=id=>{const [r,i]=id.split('|');return [r,((xp(r).res||{}).data||[])[+i]]};

 /* the dialogs */
 const people=(M,k,t)=>'<div class="lbl"><span>'+esc(t[0])+' <span class="req" aria-hidden="true">*</span></span><span class="mut small">'+esc(t[1])+'</span>'+
  (M[k].length?'<div style="display:flex;flex-direction:column;gap:4px;margin-top:4px">'+M[k].map((n,i)=>'<div class="row" style="gap:6px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:4px 8px"><span style="flex:1;min-width:0">'+who(n)+'</span>'+
   (M.lock===k+':'+n?'<span class="mut small">saved</span>':B('Remove','btcrm',{sm:1,id:k+'|'+i}))+'</div>').join('')+'</div>':'<div class="mut small" style="padding:6px 0">No '+esc(t[0].toLowerCase().replace(/s$/,''))+' yet. Use Add to pick employees.</div>')+
  '<div>'+B('Add','btcpick',{sm:1,i:'plus',id:k})+'</div></div>';
 const _modal98c=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='btc')return _modal98c();const D=BTC[M.r],edit=!!M.x;let body;
  if(M.r===SA){const pairs=M.req.length*M.tgt.length;
   body='<div class="fg">'+people(M,'req',['Requesters','Who requests the trip'])+people(M,'tgt',['Targets','Who the trip is for'])+'</div>'+
    (pairs?'<p class="mut small" style="margin:8px 0 0">Requesters may request a business trip on behalf of every target ('+pairs+' pair'+(pairs>1?'s':'')+').</p>':'')+
    (M.fail&&M.fail.length?'<div class="err" role="alert" style="margin-top:8px">'+M.fail.map(f=>'Not saved: '+esc((NAMES[f[0]]||f[0])+' → '+(NAMES[f[1]]||f[1]))+(f[2]?' ('+esc(f[2])+')':'')).join('<br>')+'</div>':'')}
  else body='<div class="fg"><div class="lbl" style="grid-column:1/-1"><span>Employee <span class="req" aria-hidden="true">*</span></span>'+(edit?'<div style="padding:6px 0">'+who(M.nik)+'</div>':
    '<button type="button" class="btn" style="justify-content:flex-start" data-act="btcpick" data-id="nik"><span class="pf-pkl">'+(M.nik?who(M.nik):'<span class="mut">Select Employee…</span>')+'</span></button>')+'</div>'+
   [['for_dinas','Business Trip (Dinas)'],['for_leave','Leave (Cuti & Izin)'],['for_medical','Medical']].map(([k,l])=>'<label class="lbl" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" data-chg="btcb" data-k="'+k+'"'+(M.v[k]?' checked':'')+'> '+esc(l)+'</label>').join('')+'</div>';
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(720px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+(edit?'Edit ':'Add ')+esc(D.l)+'</h2>'+
   '<p class="mut small" style="margin:4px 0 12px">'+(M.r===SA?(edit?'Change or add requesters and targets, or switch the access on or off':'Requesters may request a business trip on behalf of every target'):(edit?'Change the request types or switch the ticket on or off':'Exempt an employee from superior approval'))+'</p>'+body+
   '<label class="lbl" style="flex-direction:row;align-items:center;gap:8px;margin-top:10px"><input type="checkbox" data-chg="btcb" data-k="active"'+(M.v.active?' checked':'')+'> Active</label>'+
   (M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','mclose')+B(edit?'Save Changes':'Save','btcsave',{p:1,i:'check'})+'</div></div></div>'};
 const open=(r,x)=>{const M={k:'btc',r,x,err:'',v:{active:x?(btYes(x.active)?1:0):1}};
  if(r===SA){M.req=x?[String(x.requester_nik)]:[];M.tgt=x?[String(x.target_nik)]:[];M.done=new Set()}
  else{M.nik=x?String(x.nik):'';['for_dinas','for_leave','for_medical'].forEach(k=>{M.v[k]=x?(btYes(x[k])?1:0):(k==='for_dinas'?1:0)})}
  openModal(M)};
 ACT.btcadd=r=>open(r,null);
 ACT.btcedit=id=>{const [r,x]=rowOf(id);if(x)open(r,x)};
 CHG.btcb=el=>{const M=S.modal;if(M&&M.k==='btc')M.v[el.dataset.k]=el.checked?1:0};
 ACT.btcrm=id=>{const M=S.modal,[k,i]=id.split('|');M[k].splice(+i,1);M.err='';render()};
 ACT.btcpick=k=>{const M=S.modal;
  recPick({t:k==='req'?'Add Requester':k==='tgt'?'Add Target':'Select Employee',search:async q=>(await btEmployees(q)).filter(x=>k==='nik'||!M[k].includes(x[0])),
   done:(v,l)=>{NAMES[v]=l.replace(/\s*\([^)]*\)$/,'');if(k==='nik')M.nik=v;else M[k].push(v);M.err='';render()}})};
 ACT.btcsave=()=>{const M=S.modal,edit=!!M.x,active=M.v.active?1:0;M.err='';
  if(M.r===GT){if(!M.nik){M.err='Employee is required';render();return}
   if(!M.v.for_dinas&&!M.v.for_leave&&!M.v.for_medical){M.err='Choose at least one request type';render();return}
   const body={nik:M.nik,for_dinas:!!M.v.for_dinas,for_leave:!!M.v.for_leave,for_medical:!!M.v.for_medical,active:!!active};
   srvWork('Saving…',async()=>{try{const j=await btApi(edit?'PUT':'POST',GT.slice(1)+(edit?'/'+M.x.id:''),body);S.modal=null;toast(j.message||'Data saved successfully');load(GT)}catch(e){M.err=e.message;render()}});return}
  if(!M.req.length||!M.tgt.length){M.err='Add at least one requester and one target';render();return}
  if(M.req.some(n=>M.tgt.includes(n))){M.err='An employee cannot be both requester and target';render();return}
  // one row per requester → target pair, as the old dialog: the pair of the row being edited is changed (PUT), the others are added
  const orig=edit?String(M.x.requester_nik)+'|'+String(M.x.target_nik):'';
  const pairs=M.req.flatMap(a=>M.tgt.map(b=>[a,b])).filter(p=>!M.done.has(p[0]+'|'+p[1]));
  srvWork('Saving…',async()=>{const fail=[];let n=0;
   for(const [a,b] of pairs){const key=a+'|'+b;
    try{if(key===orig)await btApi('PUT',SA.slice(1)+'/'+M.x.id,{requester_nik:a,target_nik:b,active:!!active});
     else await btApi('POST',SA.slice(1),{requester_nik:a,target_nik:b,active:!!active});M.done.add(key);n++}catch(e){fail.push([a,b,e.message])}}
   if(edit&&!M.done.has(orig)&&!pairs.some(p=>p[0]+'|'+p[1]===orig)&&!M.origOff){
    // the saved pair was removed from the lists: switch it off (the old dialog kept it; HRIS keeps it too, as Inactive)
    try{await btApi('PUT',SA.slice(1)+'/'+M.x.id,{requester_nik:M.x.requester_nik,target_nik:M.x.target_nik,active:false});M.origOff=1}catch(e){fail.push([M.x.requester_nik,M.x.target_nik,e.message])}}
   if(!fail.length){S.modal=null;toast(n>1?n+' access saved successfully':'Data saved successfully');load(SA);return}
   M.fail=fail;if(n)toast(n+' of '+(n+fail.length)+' access saved successfully');xp(SA).st='';render()})};
 ACT.btcdel=id=>{const [r,x]=rowOf(id);if(!x)return;
  openModal({k:'confirm',t:'Deactivate '+esc(BTC[r].l),b:'Deactivate this entry? It stays in the list and can be activated again with Edit.',ok:'Deactivate',act:'btcdelok',id:r+'|'+x.id,d:1,i:'trash'})};
 ACT.btcdelok=id=>{const [r,xid]=id.split('|');S.modal=null;
  srvWork('Saving…',async()=>{try{const j=await btApi('DELETE',r.slice(1)+'/'+xid);toast(j.message||'Deactivated');load(r)}catch(e){toast(e.message,'err');render()}})};
 const _go98c=go;go=function(r){if(BTC[r]){const P=xp(r);P.st='';P.pg=1}return _go98c.apply(this,arguments)}}

/* Master City: Big City and Show for Regional Trip (the user, 11-12-2026). Business Trip reads them in the old mst_kota: a National or
   International trip goes only to big cities, a Regional trip lists the cities shown for regional trips. LegacySync copies them there. */
(function(){const c=typeof CFG!=='undefined'&&CFG['/kota'];if(!c||c.F.some(f=>f.k==='is_kota_besar'))return;
 c.F=c.F.concat(pform('Big City (Business Trip)#is_kota_besar:bool|Show for Regional Trip#tampil_regional:bool'));
 c.C.splice(Math.max(0,c.C.findIndex(x=>/created/i.test(x.l))),0,{l:'Big City',k:'is_kota_besar'},{l:'Regional Trip',k:'tampil_regional'})})();
