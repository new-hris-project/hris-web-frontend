/* ===== Medical · Medical Request and Medical Process, as in the old HRIS app (the user, 10-12-2026) =====
   Old app: lib/modules/ess/om_transaction/medical_claim (screen_ess_medical_claim.dart with request=false|true, medical_claim_panel,
   dialog_form_medical_claim, dialog_revise_medical_claim, dialog_medical_claim_detail). Spec: recruitment-parity/specs/spec-medical.md.
   API: the old routes of hris-backend through /hris-api/medical-ess/ (MedicalEssController): GET medical_claim_list?status&text&page&limit
   (Medical Request without Medical Process gets mine=1 from the server), GET medical?nik (plafon per type), GET family_member,
   GET employees?search, GET ess_expense, GET ess_file?file_path, POST medical, POST approved_medical, POST rejected_medical, PUT revise_medical.
   Rights (User Group): menu /ess_medical_claim (view) + Add (create) / Edit (revise) / Approve (approve, reject);
   menu /ess_medical_request (view) + Add (create) / Edit (edit a claim still waiting for OM). Texts are those of the old screens. */
const MREQ='/ess_medical_request',MPRO='/ess_medical_claim';
{const KEY={'req.view':[MREQ,null],'req.create':[MREQ,'Add'],'req.edit':[MREQ,'Edit'],'pro.view':[MPRO,null],'pro.create':[MPRO,'Add'],'pro.revise':[MPRO,'Edit'],'pro.approve':[MPRO,'Approve']};
 const can=k=>{const m=KEY[k];return !!m&&canMenu(m[0])&&(!m[1]||xBtn(m[0],m[1]))};
 window.medCan=can;
 LIVE.add(MREQ);LIVE.add(MPRO);
 const tbl=(H,R,e)=>xTable(H.map(h=>Array.isArray(h)?h:[h]),R,e);
 const enc=encodeURIComponent,int=v=>Math.round(+v||0),rp=v=>'Rp '+int(v).toLocaleString('id-ID'),num=v=>{const n=String(v??'').replace(/[^0-9]/g,'');return n===''?null:+n};
 const dmy=v=>{if(!v)return '-';const s=String(v).slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4):String(v)};
 const ago=v=>{if(!v)return '';const d=Math.floor((Date.now()-new Date(String(v).replace(' ','T')).getTime())/864e5);return d<=0?'today':d===1?'1 day':d+' days'};
 /* status of the old app (MedicalClaimStatus) */
 const ST={pending_superior:['Waiting superior','amber'],waiting_om:['Waiting OM','blue'],approved:['Approved','green'],rejected:['Rejected','red'],canceled:['Canceled','grey']};
 const stOf=x=>x.status_key||({Canceled:'canceled',Rejected:'rejected','Approved by HR':'approved',Approved:'waiting_om'})[x.status]||'pending_superior';
 const chip=x=>{const s=ST[stOf(x)];return btPill(s[0],s[1])};
 const claimed=x=>{const n=+x.klaim_total;return isFinite(n)&&x.klaim_total!=null?n:(x.detail||[]).reduce((a,d)=>a+(+d.jumlah_klaim||0),0)};
 const adjusted=x=>x.klaim_total_penyesuaian==null||x.klaim_total_penyesuaian===''?null:+x.klaim_total_penyesuaian;
 const patient=x=>x.hubungan_keluarga?(x.nama_pasien||'-')+' ('+x.hubungan_keluarga+')':'Self (employee)';
 const prorate=x=>{const b=+x.batas_biaya_kamar,c=+x.actual_biaya_kamar;return x.batas_biaya_kamar==null||!c||c<=b?null:Math.floor(b*100/c)};
 {const s=document.createElement('style');s.textContent=
  '.mc-wrap{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:14px;align-items:start}@media(max-width:1800px){.mc-wrap{grid-template-columns:minmax(0,1fr) 360px}}@media(max-width:1280px){.mc-wrap{grid-template-columns:minmax(0,1fr)}.mc-wrap>aside{scroll-margin-top:70px}}'+
  '.mc-q{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:12px}@media(max-width:900px){.mc-q{grid-template-columns:1fr 1fr}}'+
  '.mc-q>button{all:unset;cursor:pointer;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px 14px}.mc-q>button.on{border-color:#2563EB;box-shadow:0 0 0 2px #BFD3FE}.mc-q .l{font-size:12px;color:#475569;font-weight:600}.mc-q .v{font-size:22px;font-weight:800;color:#0F172A;margin-top:4px}.mc-q .d{font-size:11.5px;color:#64748B}'+
  '.mc-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}.mc-card{all:unset;box-sizing:border-box;cursor:pointer;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}.mc-card.on{border-color:#2563EB;box-shadow:0 0 0 2px #BFD3FE}'+
  '.mc-card .n{font-weight:700;color:#0F172A}.mc-card .s{font-size:12px;color:#64748B}.mc-card .a{font-size:13px;color:#0F172A}'+
  '.mc-p{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px 18px;margin-bottom:12px}.mc-p h3{font-size:14px;font-weight:700;margin:0 0 8px}'+
  '.mc-kv{display:grid;grid-template-columns:120px 1fr;gap:6px 10px;font-size:13px}.mc-kv>span:nth-child(odd){color:#64748B}'+
  '.mc-meter{display:flex;height:10px;border-radius:6px;overflow:hidden;background:#E2E8F0;margin:8px 0 6px}.mc-meter i{display:block}'+
  '.mc-tl{list-style:none;margin:0;padding:0}.mc-tl li{display:flex;gap:10px;font-size:13px;padding:4px 0}.mc-tl li i{width:9px;height:9px;border-radius:50%;margin-top:5px;flex:none}'+
  '.mc-dots{display:inline-flex;gap:4px;vertical-align:middle}.mc-dots i{width:8px;height:8px;border-radius:50%;background:#E2E8F0}.mc-dots i.ok{background:#16A34A}.mc-dots i.bad{background:#DC2626}.mc-dots i.now{background:#2563EB}'+
  '.mc-types{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}.mc-types button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;background:#fff}.mc-types button.on{border-color:#2563EB;background:#EFF5FF}.mc-types button[disabled]{cursor:not-allowed;opacity:.55}'+
  '.mc-steps{display:flex;gap:6px;margin:4px 0 14px}.mc-steps span{flex:1;height:4px;border-radius:3px;background:#E2E8F0}.mc-steps span.on{background:#2563EB}';
  document.head.appendChild(s)}

 /* ---------- data ---------- */
 const plafonCache={};
 const plafonDone={};
 const loadPlafon=nik=>plafonCache[nik]||(plafonCache[nik]=medApi('GET','medical?nik='+enc(nik)).catch(e=>{delete plafonCache[nik];return {data:[],err:e.message}}).then(v=>{plafonDone[nik]=v;render();return v}));
 const fetchList=async(r,P)=>{const q=['page='+(P.pg||1),'limit=10'];const st=r===MPRO?(P.tab==='hist'?(P.fs||''):'waiting_om'):(P.fs||'');
  if(st)q.push('status='+st);if(P.q)q.push('text='+enc(P.q));P.res=await medApi('GET','medical_claim_list?'+q.join('&'));
  const rows=P.res.data||[];if(P.sel&&!rows.some(x=>x.id===P.sel))P.sel=null;if(!P.sel&&rows[0]&&r===MPRO)P.sel=rows[0].id;
  const x=rows.find(z=>z.id===P.sel);if(x)loadPlafon(x.nik).then(()=>{if(S.v===r)render()})};
 const view=r=>{const P=xp(r),proc=r===MPRO;
  if(!P.ok){P.ok=1;P.tab=P.tab||'todo'}
  if(!P.res&&!P.busy){P.busy=1;fetchList(r,P).then(()=>{P.err=''},e=>{P.err=e.message;P.res={data:[]}}).then(()=>{P.busy=0;if(S.v===r)render()})}
  const head=proc?ph('Medical Process','Check receipts against the plafon, adjust, then verify or reject'):ph('Medical Request','Submit medical claims for employees and follow them until they are approved');
  const newBtn=(proc?can('pro.create'):can('req.create'))?B('New claim','mcnew',{p:1,i:'plus',id:r}):'';
  if(!P.res)return head+'<div class="card" style="padding:18px">Loading…</div>';
  const res=P.res,sm=res.summary||{},rows=res.data||[],pg=+res.current_page||1,pages=Math.max(1,+res.total_page||1);
  let top='';
  if(proc){
   top='<div class="btd-tab" role="tablist" style="margin-bottom:12px">'+[['todo','To process'],['hist','History']].map(([k,l])=>'<button type="button" role="tab" aria-selected="'+(P.tab===k)+'" class="'+(P.tab===k?'on':'')+'" data-act="mctab" data-id="'+r+'|'+k+'">'+esc(l)+(k==='todo'?' · '+int(sm.waiting_om):'')+'</button>').join('')+'</div>'+
    '<div class="mc-q">'+[['waiting_om','To verify',int(sm.waiting_om),'Waiting for Office Management'],['pending_superior','Waiting superior',int(sm.pending_superior),'Not yet approved by the superior'],
     ['approved','Approved this month',rp(sm.approved_month_total),int(sm.approved_month_count)+' claims'],['rejected','Rejected',int(sm.rejected),'By the superior or OM']]
     .map(([k,l,v,d])=>'<button type="button" class="'+((P.tab==='todo'&&k==='waiting_om')||(P.tab==='hist'&&P.fs===k)?'on':'')+'" data-act="mcq" data-id="'+r+'|'+k+'"><div class="l">'+esc(l)+'</div><div class="v">'+esc(String(v))+'</div><div class="d">'+esc(d)+'</div></button>').join('')+'</div>'}
  else{const tot=['pending_superior','waiting_om','approved','rejected','canceled'].reduce((a,k)=>a+int(sm[k]),0);
   top='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">'+[['','All',tot]].concat(Object.keys(ST).map(k=>[k,ST[k][0],int(sm[k])]))
    .map(([k,l,n])=>'<button type="button" class="btn sm'+((P.fs||'')===k?' p':'')+'" data-act="mcst" data-id="'+r+'|'+k+'">'+esc(l)+' · '+n+'</button>').join('')+'</div>'}
  const bar='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search claim no., NIK or employee name..." value="'+esc(P.q||'')+'" data-recinp="mcq" data-r="'+r+'" aria-label="Search claims" style="min-width:300px"><span style="flex:1"></span>'+B('Refresh','mcref',{i:'refresh',id:r})+(newBtn?' '+newBtn:'')+'</div>';
  const err=P.err?'<div class="err" role="alert" style="margin-bottom:10px">'+esc(P.err)+'</div>':'';
  let list;
  if(proc)list='<div class="mut small" style="margin-bottom:8px">'+int(res.total)+(int(res.total)===1?' claim':' claims')+' · newest first</div>'+(rows.length?'<div class="mc-cards">'+rows.map(x=>{const a=adjusted(x),c=claimed(x);
    return '<button type="button" class="mc-card'+(P.sel===x.id?' on':'')+'" data-act="mcsel" data-id="'+r+'|'+esc(x.id)+'" aria-pressed="'+(P.sel===x.id)+'"><div class="row" style="justify-content:space-between;gap:8px"><span class="n">'+esc(x.nama_karyawan||x.nik)+'</span>'+chip(x)+'</div>'+
     '<span class="s">'+esc((x.medical_type||'-')+' · '+patient(x)+' · '+(x.image||[]).length+' receipts')+'</span><span class="a">'+rp(c)+(a!=null&&a!==c?' → <b>'+rp(a)+'</b>':'')+'</span>'+
     '<span class="s">#'+esc(x.id)+' · '+(stOf(x)==='waiting_om'?'waiting '+esc(ago(x.updated_at||x.created_at)):dmy(x.created_at))+'</span></button>'}).join('')+'</div>':'<div class="card" style="padding:22px;text-align:center" class="mut">'+(P.tab==='todo'?'No claim is waiting for Office Management.':'No claims match.')+'</div>');
  else{const dots=x=>{const s=stOf(x),o=['pending_superior','waiting_om','approved'].indexOf(s);
    return '<span class="mc-dots" aria-hidden="true">'+[0,1,2,3].map(i=>'<i class="'+(s==='rejected'||s==='canceled'?(i===0?'ok':i===1?'bad':''):i<=o?'ok':i===o+1?'now':'')+'"></i>').join('')+'</span> '};
   const lab=x=>{const s=stOf(x),a=adjusted(x);return s==='approved'?'Approved'+(a!=null&&a!==claimed(x)?' · adjusted':''):ST[s][0]};
   list=tbl(['Employee · patient','Type','Submitted',['Claimed',1],['Approved',1],'Progress'],rows.map(x=>'<tr class="'+(P.sel===x.id?'sel':'')+'" style="cursor:pointer" data-act="mcsel" data-id="'+r+'|'+esc(x.id)+'"><td><b>'+esc(x.nama_karyawan||x.nik)+'</b><br><span class="mut small">'+esc(patient(x))+' · #'+esc(x.id)+'</span></td><td>'+esc(x.medical_type||'-')+'</td><td>'+dmy(x.created_at)+'</td><td class="r">'+rp(claimed(x))+'</td><td class="r">'+(stOf(x)==='approved'?rp(adjusted(x)??claimed(x)):'<span class="mut">—</span>')+'</td><td>'+dots(x)+esc(lab(x))+'</td></tr>'),P.q?'No claims match the search.':'No medical claim yet.')}
  const pager='<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px;align-items:center">'+(pg>1?B('Previous','mcpg',{sm:1,id:r+'|'+(pg-1)}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next','mcpg',{sm:1,id:r+'|'+(pg+1)}):'')+'</div>';
  const x=rows.find(z=>z.id===P.sel);
  return head+err+top+bar+'<div class="mc-wrap"><div>'+(proc?list:'<section class="card" style="overflow-x:auto">'+list+'</section>')+pager+'</div><aside aria-label="Claim">'+(x?panel(r,x):'<div class="mc-p mut">Select a claim to see it here.</div>')+'</aside></div>'};

 /* ---------- right panel (medical_claim_panel.dart) ---------- */
 const saldoOf=(x,pl)=>{const row=((pl&&pl.data)||[]).find(p=>p.kode===x.id_medical_type);if(!row)return null;
  if(row.mode_sharing==='per_person'){const s=(row.saldo_per_orang||[]).find(z=>String(z.id_keluarga??'')===String(x.id_keluarga??''));if(s)return [+s.plafon,+s.terpakai,+s.sisa_plafon,'per person']}
  return [+row.plafon,+row.terpakai,+row.sisa_plafon,'per employee']};
 const meter=x=>{if(!plafonCache[x.nik])loadPlafon(x.nik);const pl=plafonDone[x.nik]||null;
  if(!pl)return '<div class="mut small">Loading plafon…</div>';const s=saldoOf(x,pl);if(!s||s[0]<=0)return '<div class="mut small">No plafon found for this medical type.</div>';
  const [tot,used,left,scope]=s,st=stOf(x),mine=st==='rejected'||st==='canceled'?0:(adjusted(x)??claimed(x)),oth=Math.max(0,Math.min(tot,used-mine)),me=Math.max(0,Math.min(mine,tot-oth)),f=v=>(v*100/tot).toFixed(2)+'%';
  return '<div class="row" style="justify-content:space-between;font-size:13px"><b>Plafon '+esc(x.medical_type||'')+' ('+scope+')</b><span>'+rp(tot)+'</span></div><div class="mc-meter" role="img" aria-label="Plafon used"><i style="width:'+f(oth)+';background:#94A3B8"></i><i style="width:'+f(me)+';background:#2563EB"></i></div>'+
   '<div class="row small" style="gap:14px;flex-wrap:wrap"><span><span style="color:#64748B">Other claims</span> '+rp(oth)+'</span><span><span style="color:#2563EB">This claim</span> '+rp(me)+'</span><span><span style="color:#64748B">Left</span> <b>'+rp(left)+'</b></span></div>'};
 const timeline=x=>{const L=[['Submitted',x.created_at,'#16A34A',x.nama_created_by]];
  if(x.approved_superior_at)L.push(['Superior approval',x.approved_superior_at,'#16A34A',x.nama_approved_superior_by]);
  if(x.rejected_superior_at)L.push(['Rejected by the superior',x.rejected_superior_at,'#DC2626',x.nama_rejected_superior_by,x.rejected_superior_reason]);
  if(x.approved_hrd_at)L.push(['Office Management check · Approved',x.approved_hrd_at,'#16A34A',x.nama_approved_hrd_by]);
  if(x.rejected_hrd_at)L.push(['Rejected by OM',x.rejected_hrd_at,'#DC2626',x.nama_rejected_hrd_by,x.rejected_hrd_reason]);
  if(x.canceled_at)L.push(['Canceled',x.canceled_at,'#64748B',x.nama_canceled_by,x.canceled_reason]);
  const s=stOf(x);if(s==='pending_superior')L.push(['Superior approval','', '#D97706']);if(s==='waiting_om')L.push(['Office Management check','','#2563EB']);
  return '<ul class="mc-tl">'+L.map(([t,at,c,by,why])=>'<li><i style="background:'+c+'"></i><div><b>'+esc(t)+'</b>'+(at?' <span class="mut small">'+esc(btDT(at))+(by?' · '+esc(by):'')+'</span>':' <span class="mut small">now</span>')+(why?'<div class="small" style="color:#B91C1C">'+esc(why)+'</div>':'')+'</div></li>').join('')+'</ul>'};
 const panel=(r,x)=>{const proc=r===MPRO,s=stOf(x),c=claimed(x),a=adjusted(x),ap=a??c,files=x.image||[],pr=prorate(x);
  const decide=s==='waiting_om'&&(proc?(can('pro.approve')||can('pro.revise')):can('req.edit'));
  return '<div class="mc-p"><div class="row" style="justify-content:space-between;gap:8px;align-items:flex-start"><div><div style="font-weight:800;font-size:16px">'+esc(x.nama_karyawan||'-')+'</div><div class="mut small">'+esc(['NIK '+x.nik,x.tingkat_jabatan?'Level '+x.tingkat_jabatan:'',x.nama_perusahaan||''].filter(Boolean).join(' · '))+'</div></div>'+chip(x)+'</div>'+
   '<div style="margin:10px 0">'+B('Full detail','mcfull',{sm:1,id:r+'|'+x.id})+'</div>'+
   '<div class="mc-kv"><span>Claim no.</span><span>#'+esc(x.id)+'</span><span>Type</span><span>'+esc(x.medical_type||'-')+'</span><span>Patient</span><span>'+esc(patient(x))+'</span>'+(x.diagnosa?'<span>Diagnosis</span><span>'+esc(x.diagnosa)+'</span>':'')+'<span>Document date</span><span>'+dmy(x.tgl_dokumen)+'</span>'+
   '<span>Paid first by</span><span>'+esc(x.pembayaran_muka==='Perusahaan'?'Company':x.pembayaran_muka?'Employee':'-')+'</span>'+
   (+x.hari?'<span>Stay</span><span>'+int(x.hari)+(+x.hari===1?' day':' days')+(x.actual_biaya_kamar!=null?' · '+rp(x.actual_biaya_kamar)+'/day':'')+'</span>':'')+'</div>'+
   (pr!=null?'<div class="small" role="note" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#FFFBEB;color:#92400E">Room above the limit of '+rp(x.batas_biaya_kamar)+'/day: the claim is paid at '+pr+'%.</div>':'')+
   '<div style="margin-top:12px">'+meter(x)+'</div></div>'+
   '<div class="mc-p"><h3>Expenses</h3>'+tbl(['Expense','Note',['Claimed',1]],(x.detail||[]).map(d=>'<tr><td>'+esc(d.expense||d.id_expense)+'</td><td>'+esc(d.deskripsi||'')+'</td><td class="r">'+rp(d.jumlah_klaim)+'</td></tr>'),'No expense lines')+
   '<div style="background:#F8FAFC;border-radius:10px;padding:10px 12px;margin-top:8px"><div class="row" style="justify-content:space-between"><span>Claimed</span><span>'+rp(c)+'</span></div><div class="row" style="justify-content:space-between;font-weight:800;'+(ap!==c?'color:#1D4ED8':'')+'"><span>After the template rules</span><span>'+rp(ap)+'</span></div>'+
   (ap!==c?'<div class="mut small" style="margin-top:4px">Limits per expense, room prorate and the plafon left; use Revise to change the lines.</div>':'')+'</div></div>'+
   '<div class="mc-p"><h3>Receipts · '+files.length+'</h3>'+(files.length?files.map((f,i)=>'<div class="row" style="justify-content:space-between;gap:8px;padding:4px 0"><span style="min-width:0;overflow-wrap:anywhere">'+ic('clip',13)+' '+esc(String(f).split('/').pop())+'</span>'+B('Open','mcfile',{sm:1,id:String(f)})+'</div>').join(''):'<div class="mut small">No receipt attached</div>')+'</div>'+
   '<div class="mc-p"><h3>Progress</h3>'+timeline(x)+'</div>'+
   (decide?'<div class="mc-p" style="position:sticky;bottom:0;box-shadow:0 -4px 12px rgba(15,23,42,.06)"><div class="mut small">Claimed '+rp(c)+' → verify</div><div style="font-size:20px;font-weight:800;margin-bottom:8px">'+rp(ap)+'</div><div class="row" style="gap:8px;flex-wrap:wrap">'+
    (proc&&can('pro.approve')?B('Reject','mcrej',{d:1,id:r+'|'+x.id}):'')+(proc?(can('pro.revise')?B('Revise','mcrev',{id:r+'|'+x.id}):''):B('Edit claim','mcrev',{id:r+'|'+x.id}))+(proc&&can('pro.approve')?B('Verify '+rp(ap),'mcok',{p:1,i:'check',id:r+'|'+x.id}):'')+'</div></div>':'')};
 const rowOf=id=>{const i=id.indexOf('|'),r=id.slice(0,i),k=id.slice(i+1);return [r,((xp(r).res||{}).data||[]).find(z=>z.id===k)]};
 const refresh=r=>{const P=xp(r);delete P.res;Object.keys(plafonCache).forEach(k=>delete plafonCache[k]);Object.keys(plafonDone).forEach(k=>delete plafonDone[k]);render()};
 ACT.mcref=r=>refresh(r);
 ACT.mctab=id=>{const [r,k]=id.split('|'),P=xp(r);P.tab=k;P.fs='';P.pg=1;P.sel=null;refresh(r)};
 ACT.mcq=id=>{const [r,k]=id.split('|'),P=xp(r);if(k==='waiting_om'){P.tab='todo';P.fs=''}else{P.tab='hist';P.fs=k}P.pg=1;P.sel=null;refresh(r)};
 ACT.mcst=id=>{const [r,k]=id.split('|'),P=xp(r);P.fs=k;P.pg=1;P.sel=null;refresh(r)};
 ACT.mcpg=id=>{const [r,pg]=id.split('|'),P=xp(r);P.pg=+pg;P.sel=null;refresh(r)};
 ACT.mcsel=id=>{const [r,x]=rowOf(id);if(!x)return;xp(r).sel=x.id;loadPlafon(x.nik).then(v=>{x._pl=v;if(S.v===r)render()});render();
  // on a narrow screen the claim is below the list: bring it into view
  if(matchMedia('(max-width:1280px)').matches)setTimeout(()=>{const a=document.querySelector('.mc-wrap>aside');if(a)a.scrollIntoView({behavior:'smooth',block:'start'})},60)};
 RECINP.mcq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;P.sel=null;refresh(r)},400)};
 ACT.mcfile=async path=>{const w=window.open('','_blank');try{const j0=await medApi('GET','ess_file?file_path='+enc(path)),j=j0.data||j0;const b=atob(j.file||''),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
   const url=URL.createObjectURL(safeBlob([u],j.mime_type));if(w)w.location=url;else window.open(url,'_blank')}catch(e){if(w)w.close();toast(e.message,'err')}};
 /* full detail (dialog_medical_claim_detail.dart) */
 ACT.mcfull=id=>{const [,x]=rowOf(id);if(x)openModal({k:'mcfull',x})};
 /* verify (the button was Approve until UAT 16-12-2026; the route and the right keep that name) / reject (screen_ess_medical_claim.dart) */
 ACT.mcok=id=>{const [r,x]=rowOf(id);if(!x)return;const amt=adjusted(x)??claimed(x);
  recAsk({t:'Verify Medical',msg:'Verify '+esc(x.nama_karyawan||'this claim')+' for '+esc(rp(amt))+'?',ok:'Verify',go:()=>srvWork('Verifying…',async()=>{try{await medApi('POST','approved_medical',{id:x.id,klaim_penyesuaian:amt});toast('Medical claim verified');refresh(r)}catch(e){toast(e.message,'err')}})})};
 ACT.mcrej=id=>{const [r,x]=rowOf(id);if(x)openModal({k:'mcrej',r,x,why:'',err:''})};
 RECINP.mcwhy=el=>{const M=S.modal;if(M)M.why=el.value};
 ACT.mcrejok=()=>{const M=S.modal;const el=document.getElementById('mc_why');if(el)M.why=el.value;if(!String(M.why||'').trim()){M.err='Reason is required';render();return}
  recAsk({t:'Reject Medical',msg:'Reject the claim of '+esc(M.x.nama_karyawan||'-')+'?',ok:'Reject',d:1,go:()=>srvWork('Rejecting…',async()=>{try{const j=await medApi('POST','rejected_medical',{id:M.x.id,reason:M.why.trim()});S.modal=null;toast(j.message||'Medical rejected');refresh(M.r)}catch(e){M.err=e.message;render()}})})};

 /* ---------- revise (dialog_revise_medical_claim.dart) ---------- */
 const expCache={};const expenses=kode=>expCache[kode]||(expCache[kode]=medApi('GET','ess_expense?page=1&limit=200').then(j=>(j.data||[]).filter(e=>e.kode_medical_type===kode)).catch(e=>{delete expCache[kode];throw e}));
 const typeCache={p:null};const types=()=>typeCache.p||(typeCache.p=medApi('GET','ess_medical_type?page=1&limit=100').then(j=>j.data||[]).catch(e=>{typeCache.p=null;throw e}));
 ACT.mcrev=id=>{const [r,x]=rowOf(id);if(!x)return;const M={k:'mcrev',r,x,hari:x.hari??'',room:x.actual_biaya_kamar??'',lines:(x.detail||[]).map(d=>({id:d.id,e:d.id_expense,amt:int(d.jumlah_klaim),note:d.deskripsi||''})),exp:null,prop:+x.hari>0,err:''};
  openModal(M);Promise.all([expenses(x.id_medical_type),types()]).then(([e,t])=>{M.exp=e;const ty=t.find(z=>z.kode===x.id_medical_type);M.prop=!!(ty&&+ty.is_propotional)||+x.hari>0;if(S.modal===M)render()},e=>{M.err=e.message;M.exp=[];if(S.modal===M)render()})};
 // the total follows the typed amounts without a render (a render would drop the focus): it stayed at the old total (QA 11-12-2026)
const rvTotal=M=>rp(M.lines.reduce((a,l)=>a+(+l.amt||0),0));
RECINP.mcrv=el=>{const M=S.modal;if(!M)return;const k=el.dataset.k,i=el.dataset.i;if(i!=null){M.lines[+i][k]=k==='amt'?num(el.value):el.value}else M[k]=k==='note'?el.value:num(el.value);
 const t=document.getElementById('mc_rvtot');if(t)t.textContent=rvTotal(M)};
 CHG.mcrve=el=>{const M=S.modal;if(M)M.lines[+el.dataset.i].e=el.value};
 ACT.mcrvadd=()=>{const M=S.modal;M.lines.push({id:'',e:'',amt:null,note:''});render()};
 ACT.mcrvdel=i=>{const M=S.modal;M.lines.splice(+i,1);render()};
 ACT.mcrvok=()=>{const M=S.modal;document.querySelectorAll('[data-recinp="mcrv"]').forEach(el=>RECINP.mcrv(el));
  if(!M.lines.length){M.err='Add at least one expense';render();return}
  for(const l of M.lines){if(!l.e){M.err='Expense is required';render();return}if(!(l.amt>0)){M.err='Amount is required';render();return}}
  if(M.prop&&(!(M.hari>0)||!(M.room>0))){M.err='Rawat Inap days and room cost per day are required';render();return}
  const body={id:M.x.id,hari:M.prop?M.hari:null,actual_biaya_kamar:M.prop?M.room:null,detail:M.lines.map(l=>({id:l.id||'',id_expense:l.e,jumlah_klaim:l.amt,deskripsi:l.note||''}))};
  srvWork('Saving…',async()=>{try{const j=await medApi('PUT','revise_medical',body);S.modal=null;toast(j.message||'Medical revised');refresh(M.r)}catch(e){M.err=e.message;render()}})};

 /* ---------- new claim (dialog_form_medical_claim.dart): 3 steps ---------- */
 ACT.mcnew=r=>openModal({k:'mcnew',r,step:0,emp:null,types:null,typ:null,pas:null,pasList:null,tgl:'',muka:'Employee',lines:[{e:'',amt:null,note:''}],diag:'',hari:null,room:null,files:[],err:''});
 const loadTypes=async M=>{const [pl,mt,ex]=await Promise.all([medApi('GET','medical?nik='+enc(M.emp.nik)),types(),medApi('GET','ess_expense?page=1&limit=200').then(j=>j.data||[])]);
  const fam=await medApi('GET','family_member?nik='+enc(M.emp.nik)).then(j=>j.data||[]).catch(()=>[]);
  const tpl=pl.template,cov=tpl&&Array.isArray(tpl.detail)&&tpl.detail.length?new Set(tpl.detail.map(d=>d.kode_medical)):null;
  M.pl=pl;M.types=(pl.data||[]).filter(p=>!cov||cov.has(p.kode)).map(p=>{const t=mt.find(z=>z.kode===p.kode)||{};const wl=p.expense||[];
   return {p,t,exp:ex.filter(e=>e.kode_medical_type===p.kode&&(!wl.length||wl.includes(e.kode))),fam}})};
 const loadPatients=async M=>{const T=M.typ;M.pasList=null;render();try{const f=await medApi('GET','family_member?nik='+enc(M.emp.nik)+'&kode_medical_type='+enc(T.p.kode)+(M.tgl?'&tgl_dokumen='+enc(M.tgl):''));
   M.pasList=(T.p.pasien||[]).includes('Sendiri')?[{id:'self',nama:M.emp.nama,hub:'Self'}]:[];(f.data||[]).forEach(z=>M.pasList.push({id:String(z.id),nama:z.nama_lengkap||'-',hub:z.hubungan||'-'}));
   if(M.pas!=null&&!M.pasList.some(z=>z.id===M.pas))M.pas=null}catch(e){M.pasList=[];M.err=e.message}if(S.modal===M)render()};
 ACT.mcemp=()=>{const M=S.modal;recPick({t:'Employee',search:async q=>q.length<2?[]:((await medApi('GET','employees?search='+enc(q))).data||[]).map(x=>[x.nik,x.nama+' ('+x.nik+')']),
  done:(v,l)=>{M.emp={nik:v,nama:l.replace(/\s*\([^)]*\)$/,'')};M.types=null;M.typ=null;M.pas=null;M.pasList=null;M.err='';render();loadTypes(M).then(()=>{if(S.modal===M)render()},e=>{M.err=e.message;M.types=[];render()})}})};
 ACT.mctype=i=>{const M=S.modal,T=M.types[+i];if(!T||!T.p.is_eligible)return;M.typ=T;M.lines=[{e:'',amt:null,note:''}];M.hari=null;M.room=null;loadPatients(M)};
 CHG.mcpas=el=>{const M=S.modal;M.pas=el.value||null};
 CHG.mctgl=el=>{const M=S.modal;M.tgl=el.value;if(M.typ)loadPatients(M)};
 CHG.mcmuka=el=>{S.modal.muka=el.value};
 RECINP.mcnv=el=>{const M=S.modal;if(!M)return;const k=el.dataset.k,i=el.dataset.i;if(i!=null){M.lines[+i][k]=k==='amt'?num(el.value):el.value}else M[k]=k==='diag'?el.value:num(el.value)};
 CHG.mcnve=el=>{S.modal.lines[+el.dataset.i].e=el.value};
 ACT.mcnadd=()=>{S.modal.lines.push({e:'',amt:null,note:''});render()};
 ACT.mcndel=i=>{S.modal.lines.splice(+i,1);render()};
 CHG.mcfiles=async el=>{const M=S.modal,F=[...el.files];el.value='';M.err='';for(const f of F){if(!/\.(pdf|jpe?g|png|webp)$/i.test(f.name)){M.err=f.name+': only pdf, jpg, jpeg, png or webp';continue}
   if(f.size>5*1024*1024){M.err=f.name+' is larger than 5 MB';continue}const r=await recFile64(f);M.files.push({name:f.name,type:f.type,b64:r.content})}render()};
 ACT.mcfdel=i=>{S.modal.files.splice(+i,1);render()};
 const total=M=>M.lines.reduce((a,l)=>a+(+l.amt||0),0);
 // UAT 16-12-2026: only outpatient and inpatient claims have a diagnosis
 const needDiag=M=>!!(M.typ&&M.typ.t.butuh_diagnosa);
 const check=M=>{document.querySelectorAll('[data-recinp="mcnv"]').forEach(el=>RECINP.mcnv(el));
  if(M.step===0){if(!M.emp)return 'Employee is required';if(!M.typ)return 'Choose a medical type';if(!M.tgl)return 'Receipt date is required';if(M.pas==null)return 'Patient is required'}
  if(M.step===1){if(!M.lines.length)return 'Add at least one expense';for(const l of M.lines){if(!l.e)return 'Expense is required';if(!(l.amt>0))return 'Amount is required'}
   if(needDiag(M)&&!String(M.diag||'').trim())return 'Diagnosis is required';if(+M.typ.t.is_propotional&&(!(M.hari>0)||!(M.room>0)))return 'Days and room cost per day are required';if(!M.files.length)return 'Attach at least one receipt'}
  return ''};
 ACT.mcnext=()=>{const M=S.modal,e=check(M);M.err=e;if(!e)M.step++;render()};
 ACT.mcback=()=>{const M=S.modal;M.step--;M.err='';render()};
 const fit=M=>{const p=M.typ.p;let left=+p.sisa_plafon;if(p.mode_sharing==='per_person'){const s=(p.saldo_per_orang||[]).find(z=>String(z.id_keluarga??'')===(M.pas==='self'?'':String(M.pas||'')));if(s)left=+s.sisa_plafon}return left};
 ACT.mcsubmit=()=>{const M=S.modal,T=M.typ,pat=(M.pasList||[]).find(z=>z.id===M.pas);
  recAsk({t:'Submit claim',msg:'Submit the '+esc(T.p.medical_type)+' claim for '+esc(pat?pat.nama:M.emp.nama)+' of '+esc(rp(total(M)))+'?',ok:'Submit',go:()=>srvWork('Submitting…',async()=>{
   const body={nik:M.emp.nik,kode_medical_type:T.p.kode,id_keluarga:M.pas==='self'?null:M.pas||null,tgl_dokumen:M.tgl,pembayaran_muka:M.muka,diagnosa:needDiag(M)?M.diag.trim():'',hari:+T.t.is_propotional?M.hari:null,actual_biaya_kamar:+T.t.is_propotional?M.room:null,
    detail:M.lines.map(l=>({kode_expense:l.e,jumlah_klaim:l.amt,deskripsi:l.note||''})),image:M.files.map(f=>'data:'+(f.type||'application/octet-stream')+';base64,'+f.b64)};
   try{const j=await medApi('POST','medical',body);S.modal=null;toast(j.message||'Medical claim submitted');refresh(M.r)}catch(e){M.err=e.message;render()}})})};

 /* ---------- dialogs ---------- */
 const inp=(l,attr,v,req)=>'<label class="lbl"><span>'+esc(l)+(req?' <span class="req" aria-hidden="true">*</span>':'')+'</span><input '+attr+' value="'+esc(v??'')+'"></label>';
 const lineRows=(M,exp,ns)=>M.lines.map((l,i)=>'<div class="row" style="gap:8px;align-items:flex-end;margin-bottom:6px;flex-wrap:wrap"><label class="lbl" style="flex:2;min-width:160px"><span>Expense</span><select data-chg="'+ns+'e" data-i="'+i+'"><option value="">Select…</option>'+(exp||[]).map(e=>'<option value="'+esc(e.kode)+'"'+(e.kode===l.e?' selected':'')+'>'+esc(e.nama)+'</option>').join('')+'</select></label>'+
  '<label class="lbl" style="flex:1;min-width:120px"><span>Amount</span><input inputmode="numeric" data-recinp="'+ns+'" data-k="amt" data-i="'+i+'" value="'+esc(l.amt??'')+'"></label><label class="lbl" style="flex:2;min-width:140px"><span>Note</span><input data-recinp="'+ns+'" data-k="note" data-i="'+i+'" value="'+esc(l.note||'')+'"></label>'+
  (M.lines.length>1?B('Remove',ns+'del',{sm:1,d:1,id:i}):'')+'</div>').join('');
 const _m102=modalHtml;modalHtml=function(){const M=S.modal;if(!M||!/^mc(full|rej|rev|new)$/.test(M.k))return _m102();
  const box=(t,sub,body,foot,w)=>'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+(w||640)+'px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(t)+'</h2>'+(sub?'<p class="mut small" style="margin:4px 0 12px">'+sub+'</p>':'')+body+(M.err?'<div class="err" role="alert" style="margin-top:10px">'+esc(M.err)+'</div>':'')+'</div><div class="mf">'+foot+'</div></div></div>';
  if(M.k==='mcfull'){const x=M.x,c=claimed(x),a=adjusted(x),pr=prorate(x);
   return box('Detail Medical Claim','#'+esc(x.id)+' · '+esc(x.nama_karyawan||''),'<h3 style="font-size:14px;margin:0 0 6px">Summary</h3><div class="mc-kv"><span>Medical Type</span><span>'+esc(x.medical_type||'-')+'</span><span>Receipt Total</span><span>'+rp((x.detail||[]).reduce((s,d)=>s+(+d.jumlah_klaim||0),0))+'</span><span>Claim Total</span><span>'+rp(c)+'</span><span>Adjusted Total</span><span>'+(a==null?'-':rp(a))+'</span>'+
    (+x.hari?'<span>Total Days</span><span>'+int(x.hari)+'</span><span>Room Cost/Day</span><span>'+rp(x.actual_biaya_kamar)+'</span><span>Room Limit/Day</span><span>'+(x.batas_biaya_kamar==null?'-':rp(x.batas_biaya_kamar))+'</span><span>Paid (Room Prorate)</span><span>'+(pr==null?'100':pr)+'%</span>':'')+'</div>'+
    '<h3 style="font-size:14px;margin:14px 0 6px">Expenses</h3>'+tbl(['Expense','Note',['Claimed',1]],(x.detail||[]).map(d=>'<tr><td>'+esc(d.expense||d.id_expense)+'</td><td>'+esc(d.deskripsi||'')+'</td><td class="r">'+rp(d.jumlah_klaim)+'</td></tr>'),'No expense lines')+
    '<h3 style="font-size:14px;margin:14px 0 6px">Attachments</h3>'+((x.image||[]).length?(x.image||[]).map(f=>'<div class="row" style="justify-content:space-between;padding:3px 0"><span>'+esc(String(f).split('/').pop())+'</span>'+B('Open','mcfile',{sm:1,id:String(f)})+'</div>').join(''):'<div class="mut small">No receipt attached</div>'),B('Close','mclose'),720)}
  if(M.k==='mcrej')return box('Reject Medical','The employee sees this reason in ESS.','<label class="lbl"><span>Reason <span class="req" aria-hidden="true">*</span></span><textarea id="mc_why" rows="3" data-recinp="mcwhy">'+esc(M.why||'')+'</textarea></label>',B('Cancel','mclose')+B('Reject','mcrejok',{d:1}),520);
  if(M.k==='mcrev'){const x=M.x;
   const body=!M.exp?'<div class="mut">Loading…</div>':(M.prop?'<div class="fg">'+inp('Rawat Inap (days)','inputmode="numeric" data-recinp="mcrv" data-k="hari"',M.hari,1)+inp('Room cost per day','inputmode="numeric" data-recinp="mcrv" data-k="room"',M.room,1)+'</div>'+(x.batas_biaya_kamar!=null?'<div class="mut small" style="margin:4px 0 10px">Room limit '+rp(x.batas_biaya_kamar)+'/day; a room above it pays claim × limit / room cost.</div>':''):'')+
    '<h3 style="font-size:14px;margin:8px 0 6px">Expenses</h3>'+lineRows(M,M.exp,'mcrv')+B('Add expense','mcrvadd',{sm:1,i:'plus'})+'<div class="row" style="justify-content:space-between;margin-top:10px;font-weight:700"><span>Total</span><span id="mc_rvtot">'+rvTotal(M)+'</span></div>';
   return box(M.r===MPRO?'Revise Medical Claim':'Edit claim',esc(x.nama_karyawan||'')+' · '+esc(x.medical_type||'')+' · #'+esc(x.id),body,B('Cancel','mclose')+B('Save','mcrvok',{p:1,i:'check'}),720)}
  /* mcnew */
  const steps='<div class="mc-steps" aria-hidden="true">'+[0,1,2].map(i=>'<span class="'+(i<=M.step?'on':'')+'"></span>').join('')+'</div><div class="mut small" style="margin-bottom:10px">Step '+(M.step+1)+' of 3 · '+['Employee and medical type','Expenses, treatment and receipts','Review'][M.step]+'</div>';
  let body='';const T=M.typ;
  if(M.step===0){body='<div class="lbl"><span>Employee <span class="req" aria-hidden="true">*</span></span><button type="button" class="btn" style="justify-content:flex-start" data-act="mcemp">'+(M.emp?esc(M.emp.nama+' ('+M.emp.nik+')'):'<span class="mut">Select employee</span>')+'</button></div>';
   if(M.emp){body+='<h3 style="font-size:14px;margin:14px 0 6px">Medical type</h3>'+(!M.types?'<div class="mut">Loading…</div>':!M.types.length?'<div class="mut">No medical type for this employee.</div>':'<div class="mc-types">'+M.types.map((z,i)=>{const p=z.p;
     return '<button type="button" data-act="mctype" data-id="'+i+'" aria-label="'+esc(p.medical_type+', left '+rp(p.sisa_plafon))+'" class="'+(T===z?'on':'')+'"'+(p.is_eligible?'':' disabled title="'+esc(p.reason||'Not eligible')+'"')+' aria-pressed="'+(T===z)+'"><div style="font-weight:700">'+esc(p.medical_type)+'</div><div class="small mut">Left '+rp(p.sisa_plafon)+' of '+rp(p.plafon)+'</div>'+(p.is_eligible?'':'<div class="small" style="color:#B91C1C">'+ic('lock',12)+' '+esc(p.reason||'Not eligible')+'</div>')+'</button>'}).join('')+'</div>')}
   if(T)body+='<div class="fg" style="margin-top:12px"><label class="lbl"><span>Receipt date <span class="req" aria-hidden="true">*</span></span><input type="date" data-chg="mctgl" value="'+esc(M.tgl)+'" max="'+esc(TODAY)+'"></label>'+
    '<label class="lbl"><span>Patient <span class="req" aria-hidden="true">*</span></span>'+(!M.pasList?'<span class="mut small">Loading…</span>':'<select data-chg="mcpas"><option value="" disabled'+(M.pas==null?' selected':'')+'>Select patient</option>'+M.pasList.map(z=>'<option value="'+esc(z.id)+'"'+(M.pas===z.id?' selected':'')+'>'+esc(z.nama+' · '+z.hub)+'</option>').join('')+'</select>')+'</label>'+
    '<label class="lbl"><span>Paid first by</span><select data-chg="mcmuka"><option value="Employee"'+(M.muka==='Employee'?' selected':'')+'>Employee</option><option value="Perusahaan"'+(M.muka==='Perusahaan'?' selected':'')+'>Company</option></select></label></div>'}
  if(M.step===1){body='<h3 style="font-size:14px;margin:0 0 6px">Expenses</h3>'+lineRows(M,T.exp,'mcnv')+B('Add expense','mcnadd',{sm:1,i:'plus'})+
    (needDiag(M)||+T.t.is_propotional?'<h3 style="font-size:14px;margin:14px 0 6px">Treatment</h3>':'')+(needDiag(M)?'<label class="lbl"><span>Diagnosis <span class="req" aria-hidden="true">*</span></span><input data-recinp="mcnv" data-k="diag" value="'+esc(M.diag||'')+'"></label>':'')+
    (+T.t.is_propotional?'<div class="fg">'+inp('Days','inputmode="numeric" data-recinp="mcnv" data-k="hari"',M.hari,1)+inp('Room cost per day','inputmode="numeric" data-recinp="mcnv" data-k="room"',M.room,1)+'</div>':'')+
    '<h3 style="font-size:14px;margin:14px 0 6px">Receipts</h3><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" data-chg="mcfiles" aria-label="Add receipts"><div class="mut small">pdf, jpg, jpeg, png or webp, max 5 MB each, at least 1.</div>'+
    M.files.map((f,i)=>'<div class="row" style="justify-content:space-between;padding:3px 0"><span>'+ic('clip',13)+' '+esc(f.name)+'</span>'+B('Remove','mcfdel',{sm:1,d:1,id:i})+'</div>').join('')}
  if(M.step===2){const pat=(M.pasList||[]).find(z=>z.id===M.pas),tot=total(M),left=fit(M);
   body='<div class="mc-kv"><span>Employee</span><span>'+esc(M.emp.nama+' ('+M.emp.nik+')')+'</span><span>Medical type</span><span>'+esc(T.p.medical_type)+'</span><span>Patient</span><span>'+esc(pat?pat.nama+' · '+pat.hub:'-')+'</span><span>Receipt date</span><span>'+dmy(M.tgl)+'</span><span>Paid first by</span><span>'+esc(M.muka==='Perusahaan'?'Company':'Employee')+'</span>'+(needDiag(M)?'<span>Diagnosis</span><span>'+esc(M.diag)+'</span>':'')+
    (+T.t.is_propotional?'<span>Stay</span><span>'+int(M.hari)+' days · '+rp(M.room)+'/day</span>':'')+'<span>Receipts</span><span>'+M.files.length+'</span></div>'+
    tbl(['Expense','Note',['Amount',1]],M.lines.map(l=>{const e=T.exp.find(z=>z.kode===l.e);return '<tr><td>'+esc(e?e.nama:l.e)+'</td><td>'+esc(l.note||'')+'</td><td class="r">'+rp(l.amt)+'</td></tr>'}),'')+
    '<div class="row" style="justify-content:space-between;font-weight:800;margin-top:8px"><span>Total claim</span><span>'+rp(tot)+'</span></div>'+
    '<div class="small" role="note" style="margin-top:10px;padding:8px 10px;border-radius:10px;'+(tot<=left?'background:#F0FDF4;color:#166534">The claim fits the plafon left ('+rp(left)+').':'background:#FFFBEB;color:#92400E">The claim is above the plafon left ('+rp(left)+'); Office Management pays at most what is left.')+'</div>'}
  const foot=B('Cancel','mclose')+(M.step>0?B('Back','mcback'):'')+(M.step<2?B('Next','mcnext',{p:1}):B('Submit claim','mcsubmit',{p:1,i:'check'}));
  return box('New medical claim','Submit a medical claim for an employee',steps+body,foot,760)};
 const _page102=page;page=function(){const r=S.v;if((r===MREQ||r===MPRO)&&SRV.ready&&S.auth&&canMenu(r))return view(r);return _page102.apply(this,arguments)};
 const _go102=go;go=function(r){if(r===MREQ||r===MPRO){const P=xp(r);delete P.res}return _go102.apply(this,arguments)}}
