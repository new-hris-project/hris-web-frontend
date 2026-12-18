/* ===== Mobil Pool (the user, 18-12-2026) =====
   Employees ask for a company car of a location in mobile ESS: with a business trip or from the menu Mobil Pool (no approval).
   Office Management processes it here: picks the cars (one description each, e.g. the driver) or rejects it.
   API (hris-backend MobilPoolController, through business-trip): GET mobil_pool_request, GET mobil_pool_request_cars?id=,
   PATCH mobil_pool_request_approve {id, units:[{kode_mobil, deskripsi}]}, PATCH mobil_pool_request_reject {id, alasan}.
   Rights: menu /ess_mobil_pool_request (view) + its Approve button (approve and reject) + its Export button (Excel of the chosen status tab). The cars: master /ess_mobil_pool (98).
   A request of a trip shows here once the superior approved the trip; a canceled or rejected trip shows its requests as Canceled. */
{const MP='/ess_mobil_pool_request',enc=encodeURIComponent;
 L(MP,{ti:'Mobil Pool Request',c:'',f:''});LIVE.add(MP);LIVE.add('/ess_mobil_pool');
 const dmy=v=>{const s=String(v||'').slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4):'-'};
 const ST={pending:['Waiting','c-wa'],approved:['Approved','c-ok'],rejected:['Rejected','c-ba'],canceled:['Canceled','']};
 const chip=s=>{const x=ST[s]||[s,''];return '<span class="chip '+x[1]+'"><i></i>'+esc(x[0])+'</span>'};
 const TABS=[['pending','Waiting'],['approved','Approved'],['rejected','Rejected'],['canceled','Canceled'],['','All']];
 const P0=()=>{const P=xp(MP);if(P.tab===undefined){P.tab='pending';P.pg=1;P.lok='';P.from='';P.to='';P.q=''}return P};
 const fetchList=async P=>{const q=['page='+P.pg,'limit=25'];if(P.tab)q.push('status='+P.tab);if(P.lok)q.push('kode_lokasi='+enc(P.lok));
  if(P.from)q.push('date_from='+P.from);if(P.to)q.push('date_to='+P.to);if(P.q)q.push('text='+enc(P.q));P.res=await btApi('GET','mobil_pool_request?'+q.join('&'))};
 const load=()=>{xp(MP).st='';render()};
 const cars=x=>(x.mobil||[]).length?(x.mobil||[]).map(m=>'<div><b>'+esc(m.plat_nomor||m.kode)+'</b> <span class="mut small">'+esc(m.tipe_kendaraan||'')+'</span>'+(m.deskripsi?'<div class="mut small">'+esc(m.deskripsi)+'</div>':'')+'</div>').join(''):'<span class="mut">-</span>';
 const source=x=>x.id_dinas?'<span class="small">Business Trip</span><div class="mut small">'+esc(x.id_dinas)+'</div>':'<span class="small">Mobil Pool menu</span>';
 const view=()=>{const P=P0();
  if(!xLoad(MP,()=>fetchList(P)))return xWait(MP,'Mobil Pool Request','Requests for a pool car, from a business trip or from the Mobil Pool menu of mobile ESS');
  const res=P.res||{},rows=res.data||[],cnt=res.counts||{},pages=Math.max(1,+res.total_page||1),pg=+res.current_page||1,can=xBtn(MP,'Approve');
  const tabs='<div class="btd-tab" role="tablist" aria-label="Status">'+TABS.map(([k,l])=>'<button type="button" role="tab" aria-selected="'+(P.tab===k)+'" class="'+(P.tab===k?'on':'')+'" data-act="mptab" data-id="'+k+'">'+esc(l)+(k&&cnt[k]!=null?' <span style="opacity:.75">'+cnt[k]+'</span>':'')+'</button>').join('')+'</div>';
  const locs=res.locations||[];
  const bar='<div class="row" style="gap:8px;margin:12px 0 10px;flex-wrap:wrap;align-items:center">'+
   '<input type="search" placeholder="Search requester, destination, trip..." value="'+esc(P.q)+'" data-recinp="mpq" aria-label="Search" style="min-width:260px">'+
   '<select data-chg="mplok" aria-label="Location"><option value="">All locations</option>'+locs.map(l=>'<option value="'+esc(l.kode_lokasi)+'"'+(P.lok===l.kode_lokasi?' selected':'')+'>'+esc(l.nama_lokasi)+' ('+l.jumlah_mobil+' car'+(l.jumlah_mobil===1?'':'s')+')</option>').join('')+'</select>'+
   '<label class="small mut">Date <input type="date" value="'+esc(P.from)+'" data-chg="mpdt" data-k="from" aria-label="Date from"></label><label class="small mut">to <input type="date" value="'+esc(P.to)+'" data-chg="mpdt" data-k="to" aria-label="Date to"></label>'+
   '<span style="flex:1"></span>'+(xBtn(MP,'Export')?B(P.xing?'Exporting…':'Export Excel','mpx',{i:'dl',dis:P.xing})+' ':'')+B('Refresh','mpref',{i:'refresh'})+'</div>';
  const H=[['Request'],['Requester'],['Source'],['Location'],['Date & time'],['Destination'],['Passengers',1],['Cars',1],['Status'],['Cars given'],['']];
  const tr=(x,i)=>'<tr><td>#'+x.id+'<div class="mut small">'+esc(dmy(x.created_at))+'</div></td><td>'+esc(x.nama||'')+'<div class="mut small">'+esc(x.nik)+'</div></td><td>'+source(x)+'</td>'+
   '<td>'+esc(x.nama_lokasi||x.kode_lokasi)+'</td><td style="white-space:nowrap">'+esc(dmy(x.tanggal))+'<div class="mut small">'+esc(x.jam_mulai+' - '+x.jam_selesai)+'</div></td>'+
   '<td style="max-width:240px">'+esc(x.tujuan)+'</td><td class="r">'+x.jumlah_penumpang+'</td><td class="r">'+x.jumlah_mobil+'</td><td>'+chip(x.status)+
   (x.status==='rejected'&&x.alasan_tolak?'<div class="mut small" style="max-width:200px">'+esc(x.alasan_tolak)+'</div>':'')+'</td><td>'+cars(x)+'</td>'+
   '<td style="white-space:nowrap">'+(x.status==='pending'&&can?B('Process','mpopen',{sm:1,p:1,id:i}):B('View','mpopen',{sm:1,id:i}))+'</td></tr>';
  const pager='<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px;align-items:center">'+(pg>1?B('Previous','mppg',{sm:1,id:pg-1}):'')+'<span class="mut small">Page '+pg+' of '+pages+' · '+(res.total??rows.length)+' request(s)</span>'+(pg<pages?B('Next','mppg',{sm:1,id:pg+1}):'')+'</div>';
  return ph('Mobil Pool Request','Requests for a pool car, from a business trip or from the Mobil Pool menu of mobile ESS. Office Management picks the cars or rejects the request.')+
   tabs+bar+'<section class="card" style="overflow:hidden">'+xTable(H,rows.map(tr),P.tab==='pending'?'No request is waiting.':'No request.')+'</section>'+pager};
 const _page233=page;page=function(){return S.v===MP&&SRV.ready&&S.auth&&canMenu(MP)?view():_page233.apply(this,arguments)};
 RECINP.mpq=el=>{const P=P0();clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load()},400)};
 CHG.mplok=el=>{const P=P0();P.lok=el.value;P.pg=1;load()};
 CHG.mpdt=el=>{const P=P0();P[el.dataset.k]=el.value;P.pg=1;load()};
 ACT.mptab=k=>{const P=P0();P.tab=k;P.pg=1;load()};
 ACT.mppg=pg=>{P0().pg=+pg;load()};
 ACT.mpref=()=>load();
 /* Export (button Export of the menu, the user 18-12-2026): every request of the chosen status tab with the same location, dates and search, one sheet */
 ACT.mpx=async()=>{const P=P0();if(P.xing)return;P.xing=1;render();
  try{const f=Object.assign({},P),rows=[];let pg=1,pages=1;
   do{const q=['page='+pg,'limit=200'];if(f.tab)q.push('status='+f.tab);if(f.lok)q.push('kode_lokasi='+enc(f.lok));if(f.from)q.push('date_from='+f.from);if(f.to)q.push('date_to='+f.to);if(f.q)q.push('text='+enc(f.q));
    const j=await btApi('GET','mobil_pool_request?'+q.join('&'));rows.push(...(j.data||[]));pages=+j.total_page||1;pg++}while(pg<=pages);
   const lab=(TABS.find(t=>t[0]===f.tab)||['','All'])[1];
   if(!rows.length){toast('Nothing to export. No '+(f.tab?lab.toLowerCase()+' ':'')+'request with these filters.','warn');return}
   const hd=v=>({v,s:XS.hd}),dt=v=>/^\d{4}-\d\d-\d\d/.test(String(v||''))?{d:String(v).slice(0,10)}:null,
    C=['No','Request','Requested on','NIK','Requester','Source','Trip','Location','Date','Start','End','Destination','Passengers','Cars requested','Status','Reason rejected','Cars given','Car description','Processed by','Processed on'];
   const out=[[],[null].concat(C.map(hd))].concat(rows.map((x,i)=>{const m=x.mobil||[];return [null,i+1,'#'+x.id,dt(x.created_at),String(x.nik||''),x.nama||'',x.id_dinas?'Business Trip':'Mobil Pool menu',x.id_dinas||null,
    x.nama_lokasi||x.kode_lokasi||'',dt(x.tanggal),x.jam_mulai||'',x.jam_selesai||'',x.tujuan||'',+x.jumlah_penumpang||0,+x.jumlah_mobil||0,(ST[x.status]||[x.status])[0],x.alasan_tolak||null,
    m.map(c=>(c.plat_nomor||c.kode)+(c.tipe_kendaraan?' ('+c.tipe_kendaraan+')':'')).join('\n')||null,m.map(c=>c.deskripsi||'-').join('\n')||null,x.nama_diproses_by||x.diproses_by||null,x.diproses_at?String(x.diproses_at).slice(0,16):null]}));
   saveXlsx('Mobil Pool Request '+lab,xlsxBook([{name:lab,opt:{freezeRow:2,widths:[3,6,10,13,13,26,16,20,22,12,8,8,32,11,11,11,26,24,28,24,17]},rows:out}]))}
  catch(e){toast('Oops! Something went wrong. '+esc(e.message),'err')}
  finally{P.xing=0;render()}};
 const _go233=go;go=function(r){if(r===MP)xp(MP).st='';return _go233.apply(this,arguments)};

 /* the request: details, and for a waiting one the cars of its location (Approve) or Reject. A side panel even with Approve / Reject (the user, 18-12-2026); the Reject reason stays a centre pop-up */
 const fact=(l,v)=>'<div><div class="mut small">'+esc(l)+'</div><div style="font-weight:600;margin-top:2px">'+v+'</div></div>';
 ACT.mpopen=i=>{const x=((P0().res||{}).data||[])[+i];if(!x)return;const can=x.status==='pending'&&xBtn(MP,'Approve');
  const M={k:'mpp',x,can,cars:null,pick:{},err:''};openModal(M);
  if(can)btApi('GET','mobil_pool_request_cars?id='+x.id).then(j=>{M.cars=j.data||[]},e=>{M.cars=[];M.err=e.message}).then(()=>{if(S.modal===M)render()})};
 const _m233=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='mpp')return _m233();const x=M.x;
  const head='<div class="fg" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">'+fact('Requester',esc(x.nama||'')+' <span class="mut small">'+esc(x.nik)+'</span>')+fact('Source',x.id_dinas?'Business Trip '+esc(x.id_dinas):'Mobil Pool menu')+fact('Status',chip(x.status))+
   fact('Location',esc(x.nama_lokasi||x.kode_lokasi))+fact('Date',esc(dmy(x.tanggal)))+fact('Time',esc(x.jam_mulai+' - '+x.jam_selesai))+
   fact('Passengers',String(x.jumlah_penumpang))+fact('Cars requested',String(x.jumlah_mobil))+(x.diproses_at?fact(x.status==='rejected'?'Rejected by':'Processed by',esc(x.nama_diproses_by||x.diproses_by||'')+'<div class="mut small">'+esc(btDT(x.diproses_at))+'</div>'):'')+
   '<div style="grid-column:1/-1">'+fact('Destination',esc(x.tujuan))+'</div>'+(x.alasan_tolak?'<div style="grid-column:1/-1">'+fact('Reason',esc(x.alasan_tolak))+'</div>':'')+'</div>';
  let body='';
  if(!M.can&&(x.mobil||[]).length)body='<h3 style="font-size:14px;margin:16px 0 8px">Cars given</h3>'+cars(x);
  if(M.can){const n=Object.keys(M.pick).length;
   body='<h3 style="font-size:14px;margin:18px 0 4px">Pick the cars</h3><p class="mut small" style="margin:0 0 8px">Up to '+x.jumlah_mobil+' car'+(x.jumlah_mobil===1?'':'s')+' of '+esc(x.nama_lokasi||x.kode_lokasi)+'. At least one. A car already given for these hours cannot be picked.</p>'+
    (M.cars===null?'<p class="mut small">Loading the cars…</p>':!M.cars.length?'<p class="mut small">This location has no active pool car. Add one in Mobil Pool (Accommodation Setup), or reject the request.</p>':
    '<div style="display:flex;flex-direction:column;gap:8px">'+M.cars.map(c=>{const on=c.kode in M.pick,busy=c.busy,full=!on&&n>=x.jumlah_mobil;
     return '<div class="card" style="padding:10px 12px;'+(on?'border-color:#93C5FD;background:#F8FBFF':'')+'"><label style="display:flex;gap:10px;align-items:center;'+(busy?'opacity:.6':'')+'"><input type="checkbox" data-chg="mppick" value="'+esc(c.kode)+'"'+(on?' checked':'')+(busy||full?' disabled':'')+'>'+
      '<span style="flex:1"><b>'+esc(c.plat_nomor)+'</b> <span class="mut small">'+esc(c.tipe_kendaraan)+'</span>'+(busy?'<div class="small" style="color:#B45309">Used by request #'+busy.id+', '+esc(busy.jam_mulai+' - '+busy.jam_selesai)+'</div>':'')+'</span></label>'+
      (on?'<label class="lbl" style="margin-top:8px"><span>Description</span><input data-recinp="mpdesc" data-k="'+esc(c.kode)+'" maxlength="500" placeholder="e.g. Driver Budi, 0812 3456 7890" value="'+esc(M.pick[c.kode])+'"></label>':'')+'</div>'}).join('')+'</div>')}
  return '<div class="ov c" data-close="1"><div class="md" data-side="1" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(680px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">Mobil Pool request #'+x.id+'</h2>'+
   '<div style="margin-top:12px">'+head+'</div>'+body+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div>'+
   '<div class="mf">'+B(M.can?'Cancel':'Close','mclose')+(M.can?B('Reject','mprej',{d:1})+B('Approve','mpok',{p:1,i:'check',dis:!Object.keys(M.pick).length}):'')+'</div></div></div>'};
 CHG.mppick=el=>{const M=S.modal;if(!M||M.k!=='mpp')return;if(el.checked)M.pick[el.value]=M.pick[el.value]||'';else delete M.pick[el.value];M.err='';render()};
 RECINP.mpdesc=el=>{const M=S.modal;if(M&&M.k==='mpp'&&el.dataset.k in M.pick)M.pick[el.dataset.k]=el.value};
 ACT.mpok=()=>{const M=S.modal;if(!M||M.k!=='mpp')return;
  document.querySelectorAll('[data-recinp="mpdesc"]').forEach(el=>{if(el.dataset.k in M.pick)M.pick[el.dataset.k]=el.value});
  const units=Object.keys(M.pick).map(k=>({kode_mobil:k,deskripsi:M.pick[k].trim()}));if(!units.length){M.err='Pick at least one car';render();return}
  srvWork('Saving…',async()=>{try{const j=await btApi('PATCH','mobil_pool_request_approve',{id:M.x.id,units});S.modal=null;toast(j.message||'Approved');load()}catch(e){M.err=e.message;render()}})};
 ACT.mprej=()=>{const M=S.modal;if(!M||M.k!=='mpp')return;openModal({k:'mprj',x:M.x,back:M,v:'',err:''})};
 const _m233b=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='mprj')return _m233b();
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(520px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">Reject Mobil Pool request #'+M.x.id+'</h2>'+
   '<p class="mut small" style="margin:6px 0 12px">The requester sees the reason in mobile ESS.</p><label class="lbl"><span>Reason <span class="req" aria-hidden="true">*</span></span><textarea rows="3" maxlength="2000" data-recinp="mprjv" aria-required="true">'+esc(M.v)+'</textarea></label>'+
   (M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+B('Back','mprjback')+B('Reject','mprjok',{d:1})+'</div></div></div>'};
 RECINP.mprjv=el=>{const M=S.modal;if(M&&M.k==='mprj')M.v=el.value};
 ACT.mprjback=()=>{const M=S.modal;openModal(M.back)};
 ACT.mprjok=()=>{const M=S.modal;if(!M||M.k!=='mprj')return;const el=document.querySelector('[data-recinp="mprjv"]');if(el)M.v=el.value;
  if(!M.v.trim()){M.err='Please fill in the reason';render();return}
  srvWork('Saving…',async()=>{try{const j=await btApi('PATCH','mobil_pool_request_reject',{id:M.x.id,alasan:M.v.trim()});S.modal=null;toast(j.message||'Rejected');load()}catch(e){M.err=e.message;render()}})};

 /* not in the trip detail of Accommodation & Transport (the user, 18-12-2026): another PIC and no cost; a trip request shows here with its trip number (Source) */
 /* the cars master (98): a location of the HRIS location master */
 BTREF.lokasi={api:'lokasi',t:'Location',lab:x=>x.nama+(x.nama_kota?' · '+x.nama_kota:'')};
}
