var slOpen=()=>true,slLock=()=>'';
/* ===== Port 3200 only: features that the vendor HRIS has and HRIS did not, built on the concept of Blue (the user, 04-12-2026).
   XNEW: every menu built here carries a NEW flag in the sidebar until the user says OK; then its route is taken out of this list. ===== */
const XNEW=['/ptkp_change'];
(function(){const leaf=railLeaf;railLeaf=function(l){const h=leaf.apply(this,arguments);return XNEW.includes(l.r)?h.replace(/<\/button>$/,'<b class="xnew">NEW</b></button>'):h};
 const draw=side;side=function(){let h=draw.apply(this,arguments);const done=new Set();
  XNEW.forEach(r=>(IDX[r]||[]).forEach(n=>{if(!n.g||done.has(n.g))return;done.add(n.g);const at=h.indexOf('data-id="'+n.g+'"');if(at<0)return;const end=h.indexOf('</span>',h.indexOf('<span>',at));
   if(end>0)h=h.slice(0,end)+' <b class="xnew">NEW</b>'+h.slice(end)}));return h}})();

/* ---------- PTKP Changes as in Blue (PPh-21 › PPh-21 Changes › PTKP Changes) ----------
   The proposed PTKP and its Start Year; once a year per employee; it starts on 1 January and is posted after the December payroll
   (the closing) of the year before (the user, 04-12-2026). Posting ends the old PTKP on 31 December; Unposting puts it back.
   No Reason any more; the server refuses a second change in the same year (the user, 15-12-2026). */
const XPTC='/ptkp_change';
{const y=+TODAY.slice(0,4);
 L(XPTC,{ti:'PTKP Changes',su:'Change of PTKP as in Blue: the proposed PTKP and its Start Year. Once a year per employee; it starts on 1 January and is posted after the December payroll (closing) of the year before.',
  add:'New',q:'Search employee...',tabs:'Open|History',acts:'Approve|Cancel|Delete|Unposting',
  c:'No#no_ptkp|Nik|Nama|Start Year#tahun|Existing PTKP#ptkp_lama|New PTKP#kode_ptkp|Status|Created',
  f:'Employee*:emp>nik,nama|Proposed PTKP*#kode_ptkp:sel=TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3|Start Year*#tahun:text'});
 NUMMAP[XPTC]=['emp','ptkp','no_ptkp'];
 /* the upload file has only the employee and the new PTKP (the user, 04-12-2026); the server fills in the rest and refuses a row with the same PTKP */
 CFG[XPTC].upF=CFG[XPTC].F.filter(f=>f.type==='emp'||f.k==='kode_ptkp');navAdd30('tax-a',N('PTKP Changes',XPTC))}
/* the user, 04-12-2026: the form shows the current PTKP of the employee, and the Start Year is not chosen: it is the year after
   the last payroll month in HRIS, given by the server (payroll up to 2026: 2027); the server fills it in again when it saves */
{const ptcYear=()=>String(((SRV.types||{})[XPTC]||{}).defaults?.tahun||(+TODAY.slice(0,4)+1));
 const ro='readonly style="background:var(--bg2,#f3f4f6);cursor:default"';
 const base=inp;inp=function(f,v,err){const D=S.drawer;if(!D||D.r!==XPTC||S.modal)return base.apply(this,arguments);
  if(f.k==='tahun'){const y=D.id&&v?String(v):ptcYear();return base(f,y,err).replace('<input ','<input '+ro+' ').replace('</label>','<small class="mut">The year after the last payroll in HRIS</small></label>')}
  if(f.k==='kode_ptkp'){const nik=drawerCur().nik||'';let t='Select an employee first';
   /* the existing PTKP is read from the server (the employee list on 3200 has no PTKP) */
   if(nik){const h=PTCH[nik];if(h===undefined){PTCH[nik]=null;sapi('GET','transactions/hint?type='+encodeURIComponent(XPTC)+'&employee_no='+encodeURIComponent(nik))
     .then(x=>{PTCH[nik]=x.ptkp_lama||'—'}).catch(()=>{PTCH[nik]='—'}).then(()=>{if(S.drawer&&S.drawer.r===XPTC)render()})}t=h||'Reading…'}
   return '<label class="lbl" for="f_ptkp_now"><span>Current PTKP</span><input id="f_ptkp_now" type="text" value="'+esc(t)+'" '+ro+'></label>'+base.apply(this,arguments)}
  return base.apply(this,arguments)}}
const PTCH={};
/* the start date is 1 January of the Start Year (the server checks it too) */
{const send=srvSend;srvSend=function(route,r){if(route===XPTC&&r&&/^[0-9]{4}$/.test(String(r.tahun||'')))r.tanggal=r.tahun+'-01-01';return send.apply(this,arguments)}}
/* the old entry point opened PPh-21 Employee Define; it now opens PTKP Changes */
SRVX['/pph_ptkp_changes']=r=>{setTimeout(()=>{if(S.v===r)go(XPTC)},0);return srvWait(r)};
(function(){const path=IDX['/pph_ptkp_changes'];if(path){const n=path[path.length-1];n.hid=1}})();

/* ---------- Mass Leave (Cuti Bersama), as in the vendor HRIS ----------
   A work day and a description; Check lists the employees with their annual leave balance; Post takes one day from each.
   Who is on annual leave that day or joined later is left out; who has not enough balance is left out or gets a negative balance. */
const XML_='/ess_mass_leave';
L(XML_,{t:'xml',ti:'Mass Leave (Cuti Bersama)',c:'',f:''});LIVE.add(XML_);navAdd30('lv-a',N('Mass Leave (Cuti Bersama)',XML_));XNEW.push(XML_);
SRVX[XML_]=r=>{const P=xp(r);P.f=P.f||{leave_date:'',description:'',company_code:'',short:'Skip'};
 if(!xLoad(r,async p=>{p.rows=await sapi('GET','mass-leaves')}))return xWait(r,'Mass Leave (Cuti Bersama)');
 const f=P.f,cos=[...new Set(EMP().map(e=>e.kode_perusahaan).filter(Boolean))].sort(),C=P.check||null,may=a=>xBtn(r,a);
 const take=C?C.filter(x=>x.take&&(f.short==='Deduct'||!x.short)).length:0;
 const form='<section class="card" style="padding:14px;margin-bottom:16px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end">'+
  '<label class="small">Date*<br><input type="date" data-chg="xmlf" data-k="leave_date" value="'+esc(f.leave_date)+'"></label>'+
  '<label class="small" style="flex:1;min-width:220px">Description*<br><input data-chg="xmlf" data-k="description" value="'+esc(f.description)+'" placeholder="e.g. Cuti bersama Natal" style="width:100%"></label>'+
  '<label class="small">Company<br><select data-chg="xmlf" data-k="company_code"><option value="">All companies</option>'+cos.map(c=>'<option value="'+esc(c)+'"'+(c===f.company_code?' selected':'')+'>'+esc(c+' · '+nmOf('/perusahaan',c))+'</option>').join('')+'</select></label>'+
  '<label class="small">Not enough balance<br><select data-chg="xmlf" data-k="short"><option value="Skip"'+(f.short==='Skip'?' selected':'')+'>Leave them out</option><option value="Deduct"'+(f.short==='Deduct'?' selected':'')+'>Deduct (negative balance)</option></select></label>'+
  B('Check','xmlchk',{dis:!may('Add')})+(C?B('Post ('+take+' employees)','xmlpost',{p:1,dis:!take||!may('Add')}):'')+'</div></section>';
 const check=C?'<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b>Check · '+esc(dfmt(f.leave_date))+'</b><span class="mut small">'+take+' of '+C.length+' employee(s) get one day taken</span></div>'+
  xTable([['Employee ID'],['Name'],['Company'],['Balance',1],['After',1],['Note']],C.map(x=>{const out=!x.take||(x.short&&f.short!=='Deduct');return '<tr'+(out?' class="mut"':'')+'><td>'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td class="r">'+esc(String(+x.balance))+'</td><td class="r">'+(out?'-':esc(String(+x.after)))+'</td><td class="small">'+esc(x.note+(out&&x.take?' · left out':''))+'</td></tr>'}),'No employee.')+'</section>':'';
 const list='<section class="card" style="overflow:hidden"><div class="tbar"><b>Posted mass leaves</b>'+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  xTable([['No'],['Date'],['Description'],['Company'],['Employees',1],['Left out',1],['Status'],['']],P.rows.map(x=>'<tr><td class="mut">'+esc(x.number)+'</td><td>'+esc(dfmt(x.leave_date))+'</td><td>'+esc(x.description)+(x.cancel_reason?'<div class="mut small">Canceled: '+esc(x.cancel_reason)+'</div>':'')+'</td><td>'+esc(x.company_code||'All')+'</td><td class="r">'+x.employees+'</td><td class="r">'+x.skipped+'</td><td>'+chipFor(x.status)+'</td><td>'+(x.status==='Posted'?B('Cancel','xmlcan',{sm:1,id:x.id,dis:!may('Unpost')}):'')+'</td></tr>'),'No mass leave yet.')+'</section>';
 return ph('Mass Leave (Cuti Bersama)','One day of annual leave is taken from all active employees at once, after a check. Who is on annual leave that day or joined later is left out. Cancel gives the day back.')+form+check+list};
CHG.xmlf=el=>{const P=xp(XML_);P.f[el.dataset.k]=el.value;if(el.dataset.k!=='short')P.check=null;render()};
ACT.xmlchk=()=>{const P=xp(XML_),f=P.f;srvWork('Checking…',async()=>{try{const x=await sapi('POST','mass-leaves/check',{leave_date:f.leave_date,description:f.description,company_code:f.company_code||null});return ()=>{P.check=x;render()}}catch(e){return ()=>srvInfo('Cannot check',[xErr(e)])}}).then(g=>g&&g())};
ACT.xmlpost=()=>{const P=xp(XML_),f=P.f,n=P.check.filter(x=>x.take&&(f.short==='Deduct'||!x.short)).length;openModal({k:'confirm',t:'Post mass leave of '+dfmt(f.leave_date)+'?',b:'One day of annual leave '+(+f.leave_date.slice(0,4))+' is taken from '+n+' employee(s).',ok:'Post',act:'xmlpostok',i:'check'})};
ACT.xmlpostok=()=>{const P=xp(XML_),f=P.f;xDo(XML_,'Posting…',()=>sapi('POST','mass-leaves',{leave_date:f.leave_date,description:f.description,company_code:f.company_code||null,short:f.short}),x=>{P.check=null;return x.number+': '+x.employees+' employee(s).'})};
ACT.xmlcan=id=>{const x=xp(XML_).rows.find(z=>String(z.id)===String(id));openModal({k:'pmf',t:'Cancel mass leave '+esc(x.number)+'?',sub:'The day is given back to every employee.',fs:'Reason*#reason:area',act:'xmlcanok',ctx:{x}})};
PMOK.xmlcanok=(o,M)=>{const x=M.ctx.x;xDo(XML_,'Canceling…',()=>sapi('POST','mass-leaves/'+x.id+'/cancel',{version:x.version,reason:o.reason}),y=>y.number+': canceled.')};
function xErr(e){const k=Object.keys(e.errors||{})[0];return k?[].concat(e.errors[k])[0]:e.message}

/* ---------- Medical Recap, as in the vendor HRIS ----------
   The medical requests of a period per employee and medical type: claims, claimed, approved, still open, rejected, the limit of
   the year and what is left. Approve, Reject and Revise (a change while open) stay in Medical Request. */
const XMR='/ess_medical_recap';
L(XMR,{t:'xmr',ti:'Medical Recap',c:'',f:''});LIVE.add(XMR);navAdd30('med',N('Medical Recap',XMR));XNEW.push(XMR);
SRVX[XMR]=r=>{const P=xp(r);P.y=P.y||TODAY.slice(0,4);P.a=P.a||1;P.b=P.b||12;
 if(!xLoad(r,async p=>{p.rows=await sapi('GET','medical/recap?year='+p.y+'&from='+p.a+'&to='+p.b)}))return xWait(r,'Medical Recap');
 const q=(P.q||'').toLowerCase(),R=P.rows.filter(x=>!q||(x.employee_no+' '+x.full_name).toLowerCase().includes(q)),M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],y=+TODAY.slice(0,4);
 const sel=(k,opts,v)=>'<select data-chg="xmrf" data-k="'+k+'">'+opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
 const sum=k=>R.reduce((a,x)=>a+(+x[k]||0),0),money=v=>v==null?'-':rpN(+v);
 return ph('Medical Recap','Medical requests per employee and medical type for the chosen months, with the limit of the year and what is left. Approve, Reject and Revise are done in Medical Request.')+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="small">Year '+sel('y',[y-1,y,y+1].map(v=>[v,v]),P.y)+'</label><label class="small">From '+sel('a',M.map((m,i)=>[i+1,m]),P.a)+'</label><label class="small">to '+sel('b',M.map((m,i)=>[i+1,m]),P.b)+'</label>'+
  '<input data-chg="xmrq" value="'+esc(P.q||'')+'" placeholder="Search employee..." style="width:200px"><span style="flex:1"></span>'+B('Excel','xmrxl',{sm:1})+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Employee ID'],['Name'],['Company'],['Medical Type'],['Claims',1],['Claimed',1],['Approved',1],['Open',1],['Rejected',1],['Limit '+P.y,1],['Used '+P.y,1],['Remaining',1]],
   R.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(x.medical_type_name)+'</td><td class="r">'+x.claims+'</td><td class="r">'+money(x.claimed)+'</td><td class="r">'+money(x.approved)+'</td><td class="r">'+money(x.open)+'</td><td class="r">'+money(x.rejected)+'</td><td class="r">'+money(x.limit)+'</td><td class="r">'+money(x.used_year)+'</td><td class="r">'+money(x.remaining)+'</td></tr>')
   .concat(R.length?['<tr style="font-weight:700"><td colspan="4">Total</td><td class="r">'+sum('claims')+'</td><td class="r">'+rpN(sum('claimed'))+'</td><td class="r">'+rpN(sum('approved'))+'</td><td class="r">'+rpN(sum('open'))+'</td><td class="r">'+rpN(sum('rejected'))+'</td><td colspan="3"></td></tr>']:[]),'No medical request in this period.')+'</section>'};
CHG.xmrf=el=>{const P=xp(XMR);P[el.dataset.k]=+el.value;if(P.a>P.b)P.b=P.a;xAgain(XMR)};
CHG.xmrq=el=>{xp(XMR).q=el.value;render()};
ACT.xmrxl=()=>{const P=xp(XMR),H=['Employee ID','Name','Company','Medical Type','Claims','Claimed','Approved','Open','Rejected','Limit','Used','Remaining'],hd=v=>({v,s:XS.hd}),n=v=>v==null?'':+v;
 const S_=[{name:'Medical Recap',rows:[H.map(hd)].concat(P.rows.map(x=>[x.employee_no,x.full_name,x.company_code||'',x.medical_type_name,x.claims,n(x.claimed),n(x.approved),n(x.open),n(x.rejected),n(x.limit),n(x.used_year),n(x.remaining)]))}];
 saveXlsx('Medical Recap '+P.y+'-'+P.a+'-'+P.b,xlsxBook(S_))};

/* ---------- Two-step sign-in (2FA), as in the vendor HRIS ----------
   Each user turns it on in My Account (sign-in page › account); User Manager shows who has it and can reset it for a user who
   lost the phone (the user is signed out and can turn it on again). */
XNEW.push(XADM);
(function(){const draw=SRVX[XADM]||null;if(!draw)return;SRVX[XADM]=function(r){let h=draw.apply(this,arguments);const P=xp(XADM);if(P.tab!=='users'||!P.users)return h;
 P.users.forEach(u=>{const reset=B('Reset password','xureset',{sm:1,id:u.id});h=h.replace(reset,reset+(u.two_factor?B('Reset 2FA','xutf',{sm:1,id:u.id}):''));
  const cell='<td><b>'+esc(u.user_id)+'</b></td>';h=h.replace(cell,'<td><b>'+esc(u.user_id)+'</b>'+(u.two_factor?' <span class="chip c-ok" title="Two-step sign-in is on"><i></i>2FA</span>':'')+'</td>')});return h}})();
ACT.xutf=id=>{const u=xp(XADM).users.find(x=>String(x.id)===String(id));openModal({k:'confirm',t:'Reset two-step sign-in of '+esc(u.user_id)+'?',b:'For a user who lost the phone: two-step sign-in is turned off and the user is signed out. The user can turn it on again with a new phone.',ok:'Reset 2FA',act:'xutfok',id,d:1,i:'key'})};
ACT.xutfok=id=>{const u=xp(XADM).users.find(x=>String(x.id)===String(id));xDo(XADM,'Saving…',()=>sapi('POST','users/'+u.id+'/reset-2fa',{version:u.version}),()=>'Two-step sign-in of '+u.user_id+' is reset.')};

/* ---------- Recruitment additions, as in the vendor HRIS ----------
   Shortlist (with approval; the list keeps the history), Failed Candidates, Contract Letter (preview and print as PDF; Approve =
   approved and sent, Close = signed) and Psychotest (invitation, date, score and result). The server keeps them as modules. */
const XRECN=[['Shortlist','/recruitment_shortlist'],['Failed Candidates','/recruitment_failed_candidate'],['Contract Letter','/recruitment_contract_letter'],['Psychotest','/recruitment_psychotest']];
XRECN.forEach(([t,r])=>{L(r,{ti:t,c:'',f:''});navAdd30('rec',N(t,r));XNEW.push(r)});
/* ---------- Business Trip Purchase and Purchase Report ---------- */
L('/ess_dinas_purchase',{ti:'Business Trip Purchase',c:'',f:''});navAdd30('trip',N('Business Trip Purchase','/ess_dinas_purchase'));XNEW.push('/ess_dinas_purchase');
/* the contract letter: a printable letter from the record (print it as PDF in the browser) */
{const XCL='/recruitment_contract_letter';
 const _page=()=>SRVX[XCL]&&SRVX[XCL]!==xClPage?SRVX[XCL]:null;let base=null;
 function xClPage(r){base=base||xModule;let h=base(r);const P=xp(r),q=(P.q||'').toLowerCase(),R=(P.rows||[]).filter(x=>!q||JSON.stringify([x.employee_no,x.full_name,x.data]).toLowerCase().includes(q)),n=Math.max(1,Math.ceil(R.length/50)),pg=Math.min(P.lp||1,n),V_=R.slice((pg-1)*50,pg*50);
  let i=0;return h.replace(/<td><div class="row" style="gap:4px;flex-wrap:wrap">/g,m=>{const x=V_[i++];return x?m+B('Preview','xclprev',{sm:1,id:x.id}):m}).replace('Open → Approved → Closed','Open → Approved (sent to the candidate) → Closed (signed). Preview shows the letter; print it as PDF.')}
 const _lists=srvLists;srvLists=async function(){const out=await _lists.apply(this,arguments);if(XMOD[XCL])SRVX[XCL]=xClPage;return out};
 ACT.xclprev=id=>{const x=(xp(XCL).rows||[]).find(z=>String(z.id)===String(id));if(!x)return;const d=x.data,w=window.open('','_blank');if(!w){toast('Allow pop-ups to see the letter.','err');return}
  const co=nmOf('/perusahaan',d.company)||d.company,pos=nmOf('/posisi',d.position)||d.position,kind=d.jenis_kontrak==='PKWT'?'Perjanjian Kerja Waktu Tertentu (PKWT)':'Perjanjian Kerja Waktu Tidak Tertentu (PKWTT)';
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(d.letter_no||'Contract')+'</title><style>body{font:14px/1.6 Georgia,serif;max-width:720px;margin:40px auto;color:#111}h1{font-size:18px;text-align:center;margin:0}p.c{text-align:center;margin:4px 0 24px}td{padding:4px 8px;vertical-align:top}.sig{display:flex;justify-content:space-between;margin-top:60px}.sig div{width:40%;text-align:center}@media print{button{display:none}}</style></head><body>'+
   '<button onclick="print()">Print / Save as PDF</button><h1>'+esc(kind.toUpperCase())+'</h1><p class="c">No. '+esc(d.letter_no||'')+'</p>'+
   '<p>Yang bertanda tangan di bawah ini, '+esc(co)+' (“Perusahaan”), dan:</p><table><tr><td>Nama</td><td>: '+esc(d.name||'')+'</td></tr><tr><td>Kode kandidat</td><td>: '+esc(d.candidate_code||'')+'</td></tr></table>'+
   '<p>sepakat mengadakan perjanjian kerja dengan ketentuan:</p><table><tr><td>Jabatan</td><td>: '+esc(pos)+'</td></tr><tr><td>Jenis perjanjian</td><td>: '+esc(kind)+'</td></tr><tr><td>Mulai bekerja</td><td>: '+esc(dfmt(d.start_date))+'</td></tr>'+(d.end_date?'<tr><td>Berakhir</td><td>: '+esc(dfmt(d.end_date))+'</td></tr>':'')+'<tr><td>Upah pokok</td><td>: '+esc(rp(+d.basic_salary||0))+' per bulan</td></tr></table>'+
   (d.note?'<p>'+esc(d.note)+'</p>':'')+'<div class="sig"><div>Perusahaan<br><br><br><br>(____________________)</div><div>Karyawan<br><br><br><br>('+esc(d.name||'')+')</div></div></body></html>');w.document.close()}}

/* Business Trip Purchase Report: the purchases of a period per employee and item, with the total */
const XPR='/ess_dinas_purchase_report';
L(XPR,{t:'xpr',ti:'Business Trip Purchase Report',c:'',f:''});LIVE.add(XPR);navAdd30('trip',N('Purchase Report',XPR));XNEW.push(XPR);
SRVX[XPR]=r=>{const P=xp(r);P.a=P.a||TODAY.slice(0,7)+'-01';P.b=P.b||TODAY;
 if(!xLoad(r,async p=>{p.rows=await srvAll('modules/records?collection='+encodeURIComponent('/ess_dinas_purchase'))}))return xWait(r,'Business Trip Purchase Report');
 const R=P.rows.filter(x=>x.status!=='Canceled'&&x.status!=='Rejected'&&String(x.data.purchase_date||'')>=P.a&&String(x.data.purchase_date||'')<=P.b&&(!P.it||x.data.item===P.it)&&(!P.q||JSON.stringify([x.employee_no,x.full_name,x.data]).toLowerCase().includes(P.q.toLowerCase())))
  .sort((a,b)=>String(a.data.purchase_date).localeCompare(String(b.data.purchase_date))),tot=R.reduce((s,x)=>s+(+x.data.amount||0),0),items=[...new Set(P.rows.map(x=>x.data.item).filter(Boolean))].sort();
 const by={};R.forEach(x=>{const k=x.data.item||'-';by[k]=(by[k]||0)+(+x.data.amount||0)});
 return ph('Business Trip Purchase Report','Tickets, hotels and other purchases of business trips in a period (purchase date), with the total per item. The purchases are entered in Business Trip Purchase.')+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="small">From <input type="date" data-chg="xprf" data-k="a" value="'+P.a+'"></label><label class="small">to <input type="date" data-chg="xprf" data-k="b" value="'+P.b+'"></label>'+
  '<select data-chg="xprf" data-k="it" aria-label="Item"><option value="">All items</option>'+items.map(i=>'<option'+(i===P.it?' selected':'')+'>'+esc(i)+'</option>').join('')+'</select><input data-chg="xprf" data-k="q" value="'+esc(P.q||'')+'" placeholder="Search..." style="width:180px"><span style="flex:1"></span>'+B('Excel','xprxl',{sm:1})+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">'+Object.keys(by).sort().map(k=>'<div class="card" style="padding:10px 14px"><div class="mut small">'+esc(k)+'</div><b>'+rp(by[k])+'</b></div>').join('')+'<div class="card" style="padding:10px 14px"><div class="mut small">Total</div><b>'+rp(tot)+'</b></div></div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Purchase date'],['Employee ID'],['Name'],['Trip No'],['Item'],['Vendor'],['Booking code'],['Travel date'],['Booking'],['Amount',1],['Status']],R.map(x=>{const d=x.data;return '<tr><td>'+esc(dfmt(d.purchase_date))+'</td><td class="mut">'+esc(x.employee_no||'')+'</td><td>'+esc(x.full_name||'')+'</td><td>'+esc(d.trip_no||'')+'</td><td>'+esc(d.item||'')+'</td><td>'+esc(d.vendor||'')+'</td><td>'+esc(d.booking_code||'')+'</td><td>'+esc(dfmt(d.travel_date))+'</td><td>'+esc(d.booking_status||'')+'</td><td class="r">'+rp(+d.amount||0)+'</td><td>'+chipFor(x.status)+'</td></tr>'}),'No purchase in this period.')+'</section>'};
CHG.xprf=el=>{const P=xp(XPR);P[el.dataset.k]=el.value;render()};
ACT.xprxl=()=>{const P=xp(XPR),hd=v=>({v,s:XS.hd}),R=P.rows.filter(x=>x.status!=='Canceled'&&x.status!=='Rejected'&&String(x.data.purchase_date||'')>=P.a&&String(x.data.purchase_date||'')<=P.b&&(!P.it||x.data.item===P.it));
 saveXlsx('Business Trip Purchase Report '+P.a+' '+P.b,xlsxBook([{name:'Purchase Report',rows:[['Purchase date','Employee ID','Name','Trip No','Item','Vendor','Booking code','Travel date','Booking','Amount','Status'].map(hd)].concat(R.map(x=>{const d=x.data;return [d.purchase_date,x.employee_no||'',x.full_name||'',d.trip_no||'',d.item||'',d.vendor||'',d.booking_code||'',d.travel_date||'',d.booking_status||'',+d.amount||0,x.status]}))}]))};

/* ---------- Reminders: contracts (PKWT), probation, ID documents (passport, KITAS) and certificates that end soon ----------
   From the employee data; the list is what is due within the chosen days and what is already past. (the user, 04-12-2026) */
const XRM='/hr_reminders';
L(XRM,{t:'xrm',ti:'Reminders',c:'',f:''});LIVE.add(XRM);navAdd30('emp-d',N('Reminders',XRM));
/* Reminder Setup: the days before per kind; Birthday and Work Anniversary only when set up (the user, 04-12-2026) */
L('/reminder_setup',{ti:'Reminder Setup',c:'',f:''});navAdd30(IDX['g:emp-s-1']?'emp-s-1':'emp-s',N('Reminder Setup','/reminder_setup'));
const XRMK=['Contract','Probation','Retirement','Document','Certificate','Birthday','Work Anniversary'];
/* the server sends one page of the filter, with the counts of the whole list (425 KB at once before, 09-12-2026) */
const xrmQ=P=>(P.w?'&week='+encodeURIComponent(P.w):'')+(P.d?'&days='+P.d:'')+(P.k?'&kind='+encodeURIComponent(P.k):'')+(P.s?'&due='+P.s:'')+(P.q?'&search='+encodeURIComponent(P.q):'');
const xrmKey=P=>[xrmQ(P),pst(XRM).pg||1,pgSize(XRM)].join('#');
function xrmFetch(P){const key=xrmKey(P);P.busy=key;sapi('GET','reminders?page='+(pst(XRM).pg||1)+'&limit='+pgSize(XRM)+xrmQ(P)).then(d=>{
  const last=Math.max(1,Math.ceil((+d.total||0)/pgSize(XRM)));if((pst(XRM).pg||1)>last&&d.total){pst(XRM).pg=last;return}P.res=d;P.key=key;delete P.err},e=>{P.err=e.message;P.key=key})
 .then(()=>{if(P.busy===key)P.busy='';if(S.v===XRM&&!S.modal)render()})}
SRVX[XRM]=r=>{const P=xp(r);P.d=P.d||'';P.s=P.s||'';const key=xrmKey(P);
 if(P.key!==key&&P.busy!==key)xrmFetch(P);
 if(!P.res)return P.err&&P.key===key?ph('Reminders','')+'<div class="banner" role="alert">'+esc(P.err)+'</div>':xWait(r,'Reminders');
 const R=P.res.rows,C=P.res.counts||{},cnt=k=>C[k]||0,over=+P.res.overdue||0,busy=P.key!==key,
  left=n=>n<0?'<span class="chip c-bad"><i></i>'+(-n)+' days over</span>':n<=7?'<span class="chip c-bad"><i></i>'+n+' days</span>':n<=30?'<span class="chip c-warn"><i></i>'+n+' days</span>':'<span class="chip"><i></i>'+n+' days</span>';
 const end=x=>x.kind==='Probation'?'End Probation':x.kind==='Contract'?'End Contract':x.kind==='Birthday'?'Birthday':x.kind==='Work Anniversary'?'Anniversary':x.kind==='Retirement'?'Retirement age':'Expiry';
 const pg=pager(r,+P.res.total||0),rows=R;
 if(busy)pg.html=pg.html.replace('</span></span>','</span><span role="status" class="chip">Loading…</span></span>');
 return ph('Reminders','Contracts (PKWT) and probation that end, ID documents (passport, KITAS, ...) and training certificates that expire within the chosen days, and those already past and not followed up yet (a renewed contract or document leaves the list by itself). Lifetime ID cards are left out.')+
  '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">'+XRMK.filter(k=>k.length<12||cnt(k)).map(k=>'<div class="card" style="padding:10px 14px"><div class="mut small">'+k+'</div><b>'+cnt(k)+'</b></div>').join('')+'<div class="card" style="padding:10px 14px"><div class="mut small">Overdue</div><b style="color:var(--bad,#c62828)">'+over+'</b></div></div>'+
  xrmWeeks(P)+'<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="small">Within <select data-chg="xrmd"><option value="">the days of Reminder Setup</option>'+[7,14,30,60,90,180].map(d=>'<option value="'+d+'"'+(d===+P.d?' selected':'')+'>'+d+' days</option>').join('')+'</select></label>'+
  '<select data-chg="xrmf" data-k="k" aria-label="Kind"><option value="">All kinds</option>'+XRMK.map(k=>'<option'+(k===P.k?' selected':'')+'>'+k+'</option>').join('')+'</select>'+
  '<select data-chg="xrmf" data-k="s" aria-label="Due"><option value="">Overdue and upcoming</option><option value="over"'+(P.s==='over'?' selected':'')+'>Overdue, not followed up</option><option value="up"'+(P.s==='up'?' selected':'')+'>Upcoming only</option></select>'+
  '<input data-chg="xrmf" data-k="q" value="'+esc(P.q||'')+'" placeholder="Search..." style="width:180px"><span style="flex:1"></span>'+B('Download Excel','xrmxl',{sm:1,i:'dl'})+'</div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Left'],['Emp ID'],['Emp Name'],['Join Date'],['Kind'],['End Probation / Contract / Expiry'],['What'],['Reviewed By'],['Emp Type'],['Job Level'],['Job Title'],['Organization'],['Location'],['Company']],
   rows.map(x=>'<tr'+(x.days_left<0?' style="background:rgba(198,40,40,.08)"':'')+'><td>'+left(x.days_left)+'</td><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(dfmt(x.join_date))+'</td><td>'+esc(x.kind)+'</td><td'+(x.days_left<0?' style="color:var(--bad,#c62828);font-weight:600"':'')+' title="'+esc(end(x))+'">'+esc(dfmt(x.date))+'</td><td>'+esc(x.what)+'</td><td>'+esc(x.reviewed_by||'—')+'</td><td>'+esc(x.employee_type||'')+'</td><td>'+esc(x.job_level||'')+'</td><td>'+esc(x.job_title||'')+'</td><td>'+esc(x.organization||'')+'</td><td>'+esc(x.location||'')+'</td><td>'+esc(x.company||x.company_code||'')+'</td></tr>'),'Nothing ends within '+P.d+' days.')+pg.html+'</section>'};
/* per week (the user, 15-12-2026): the counts per kind and week of the whole list; a number filters the list */
const XRMW=['Overdue','This week','Next week','Later'];
function xrmWeeks(P){const W=P.res.weeks||{},n=(k,w)=>(W[k]||{})[w]||0,K=XRMK.filter(k=>XRMW.some(w=>n(k,w))),cell=(k,w,v)=>v?'<button class="btn sm'+(P.k===k&&P.w===w?' p':'')+'" data-act="xrmw" data-id="'+esc(k+'|'+w)+'">'+v+'</button>':'<span class="mut">0</span>';
 if(!K.length)return '';return '<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b style="flex:1">Per week</b><span class="mut small">This week = 0-6 days, Next week = 7-13 days. Click a number for the employees.</span>'+(P.w?B('All weeks','xrmw',{sm:1,id:(P.k||'')+'|'}):'')+'</div>'+
  xTable([['Kind']].concat(XRMW.map(w=>[w,1])),K.map(k=>'<tr><td>'+esc(k)+'</td>'+XRMW.map(w=>'<td class="r">'+cell(k,w,n(k,w))+'</td>').join('')+'</tr>'))+'</section>'}
ACT.xrmw=id=>{const [k,w]=String(id).split('|'),P=xp(XRM);P.k=k||'';P.w=w||'';pst(XRM).pg=1;render()};
CHG.xrmd=el=>{xp(XRM).d=parseInt(el.value)||'';pst(XRM).pg=1;render()};
CHG.xrmf=el=>{xp(XRM)[el.dataset.k]=el.value;pst(XRM).pg=1;render()};
/* the Excel reads the whole list of the chosen days when it is clicked */
ACT.xrmxl=async()=>{const P0=xp(XRM);let all;try{all=await sapi('GET','reminders'+(P0.d?'?days='+P0.d:''))}catch(e){toast(esc(e.message),'err');return}const P={rows:all},hd=v=>({v,s:XS.hd});saveXlsx('Reminders '+TODAY,xlsxBook([{name:'Reminders',rows:[['Days left','Emp ID','Emp Name','Join Date','Kind','End Probation / Contract / Expiry','What','Reviewed By','Emp Type','Job Level','Job Title','Organization','Location','Company'].map(hd)].concat(P.rows.map(x=>[x.days_left,x.employee_no,x.full_name,x.join_date||'',x.kind,x.date,x.what,x.reviewed_by||'',x.employee_type||'',x.job_level||'',x.job_title||'',x.organization||'',x.location||'',x.company||x.company_code||'']))}]))};

/* ---------- Letters from the employee data: Surat Keterangan Kerja, Paklaring and SK ----------
   Printed from the browser (save as PDF); the number and the signer are typed in. Nothing is saved. (the user, 04-12-2026) */
const XLT='/hr_letters';
/* the user, 04-12-2026: Employee Letters is taken out of the menu; the HR letters are discussed later */
L(XLT,{t:'xlt',ti:'Employee Letters',c:'',f:''});LIVE.add(XLT);
const XLTK={skk:'Surat Keterangan Kerja',pkl:'Paklaring (Surat Keterangan Pengalaman Kerja)',skp:'SK Pengangkatan Karyawan Tetap',skj:'SK Penetapan Jabatan'};
SRVX[XLT]=r=>{const P=xp(r);P.k=P.k||'skk';P.dt=P.dt||TODAY;const E=(DB[SRVPDC]||[]),e=E.find(x=>x.nik===P.e);
 const inp=(k,l,t)=>'<label class="small" style="display:flex;flex-direction:column;gap:4px">'+l+'<input'+(t?' type="'+t+'"':'')+' data-chg="xltf" data-k="'+k+'" value="'+esc(P[k]||'')+'"></label>';
 return ph('Employee Letters','A letter from the employee data: Surat Keterangan Kerja, Paklaring, SK Pengangkatan or SK Penetapan Jabatan. Type the number and the signer, then Preview and print it as PDF.')+
  '<section class="card" style="padding:16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;max-width:900px">'+
  '<label class="small" style="display:flex;flex-direction:column;gap:4px">Letter<select data-chg="xltf" data-k="k">'+Object.keys(XLTK).map(k=>'<option value="'+k+'"'+(k===P.k?' selected':'')+'>'+XLTK[k]+'</option>').join('')+'</select></label>'+
  '<label class="small" style="display:flex;flex-direction:column;gap:4px">Employee<input list="xltemp" data-chg="xltf" data-k="e" value="'+esc(P.e||'')+'" placeholder="Employee ID"><datalist id="xltemp">'+E.map(x=>'<option value="'+esc(x.nik)+'">'+esc(x.nama)+'</option>').join('')+'</datalist></label>'+
  inp('no','Letter number')+inp('dt','Letter date','date')+(P.k==='skp'||P.k==='skj'?inp('ef','Effective date','date'):'')+inp('sn','Signer name')+inp('st','Signer title')+inp('city','City')+'</section>'+
  '<div class="card tbar" style="margin-top:12px;gap:10px">'+(e?'<span>'+esc(e.nama)+' · '+esc(e.posisi||'')+' · '+esc(e.nama_perusahaan||'')+(e.tanggal_resign?' · resigned '+esc(dfmt(e.tanggal_resign)):'')+'</span>':'<span class="mut">Choose an employee.</span>')+'<span style="flex:1"></span>'+B('Preview','xltprev',{sm:1,p:1,dis:!e})+'</div>'};
CHG.xltf=el=>{xp(XLT)[el.dataset.k]=el.value;render()};
ACT.xltprev=()=>{const P=xp(XLT),e=(DB[SRVPDC]||[]).find(x=>x.nik===P.e);if(!e)return;
 if(P.k==='pkl'&&!e.tanggal_resign){toast('Paklaring is for an employee who has left: this employee has no resign date.','err');return}
 const w=window.open('','_blank');if(!w){toast('Allow pop-ups to see the letter.','err');return}
 const co=e.nama_perusahaan||e.kode_perusahaan,d=v=>v?dfmt(v):'-',who='<table><tr><td>Nama</td><td>: '+esc(e.nama)+'</td></tr><tr><td>NIK</td><td>: '+esc(e.nik)+'</td></tr><tr><td>Jabatan</td><td>: '+esc(e.posisi||'-')+'</td></tr><tr><td>Departemen</td><td>: '+esc(e.department||'-')+'</td></tr></table>';
 const body={skk:'<p>Yang bertanda tangan di bawah ini menerangkan bahwa:</p>'+who+'<p>adalah benar karyawan '+esc(co)+' sejak '+esc(d(e.tanggal_bergabung))+' sampai dengan saat ini.</p><p>Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.</p>',
  pkl:'<p>Yang bertanda tangan di bawah ini menerangkan bahwa:</p>'+who+'<p>telah bekerja di '+esc(co)+' sejak '+esc(d(e.tanggal_bergabung))+' sampai dengan '+esc(d(e.tanggal_resign))+'. Selama bekerja yang bersangkutan telah menunjukkan dedikasi dan kinerja yang baik.</p><p>Kami mengucapkan terima kasih atas kontribusinya dan semoga sukses di masa mendatang.</p>',
  skp:'<p>Menimbang hasil evaluasi kinerja, dengan ini Direksi '+esc(co)+' memutuskan:</p><p><b>Menetapkan</b> karyawan berikut:</p>'+who+'<p>diangkat menjadi karyawan tetap (PKWTT) terhitung mulai tanggal '+esc(d(P.ef))+', dengan masa kerja dihitung sejak '+esc(d(e.tanggal_bergabung))+'.</p><p>Keputusan ini berlaku sejak tanggal ditetapkan, dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.</p>',
  skj:'<p>Dengan ini Direksi '+esc(co)+' memutuskan:</p><p><b>Menetapkan</b> karyawan berikut:</p>'+who+'<p>dalam jabatan tersebut di atas, tingkat '+esc(e.tingkat_jabatan||'-')+', lokasi '+esc(e.lokasi_fisik||'-')+', terhitung mulai tanggal '+esc(d(P.ef))+'.</p><p>Keputusan ini berlaku sejak tanggal ditetapkan, dengan ketentuan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.</p>'}[P.k];
 const title=P.k==='skp'||P.k==='skj'?'SURAT KEPUTUSAN<br><span style="font-size:15px">'+esc(XLTK[P.k].replace('SK ','').toUpperCase())+'</span>':esc((P.k==='pkl'?'Surat Keterangan Pengalaman Kerja':XLTK[P.k]).toUpperCase());
 w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(P.no||XLTK[P.k])+'</title><style>body{font:14px/1.6 Georgia,serif;max-width:720px;margin:40px auto;color:#111}h1{font-size:18px;text-align:center;margin:0}p.c{text-align:center;margin:4px 0 24px}td{padding:2px 8px;vertical-align:top}.sig{margin-top:40px;width:45%}@media print{button{display:none}}</style></head><body>'+
  '<button onclick="print()">Print / Save as PDF</button><p style="font-weight:700">'+esc(co)+'</p><h1>'+title+'</h1><p class="c">No. '+esc(P.no||'')+'</p>'+body+
  '<div class="sig">'+esc(P.city||'')+(P.city?', ':'')+esc(d(P.dt))+'<br>'+esc(co)+'<br><br><br><br><b>'+esc(P.sn||'____________________')+'</b><br>'+esc(P.st||'')+'</div></body></html>');w.document.close()};

/* ---------- Training: plan and budget, and the training history of each employee with certificates ----------
   Expiring certificates show in Reminders. The server keeps them as modules. (the user, 04-12-2026) */
[['Training Plan','/training_plan'],['Training History','/training_record']].forEach(([t,r])=>{L(r,{ti:t,c:'',f:''});navAdd30('dev',N(t,r));XNEW.push(r)});
/* Training History: the plan is picked from the approved or closed Training Plans (QA A6, the user 11-12-2026); the server keeps
   the id of the plan in plan_no and refuses another one. Plans that cannot be read (no access) leave the field as it was. */
{const TH='/training_record',TPK='/__training_plan_pick';
 /* srvKeep: the list is a helper of the screen, not a change to send (it showed "Not saved" when the menu was left, 17-12-2026) */
 const readPlans=async()=>{const m=XMOD[TH];if(!m||!m.fields||!m.fields.plan_no)return;try{const rows=await srvAll('modules/records?collection='+encodeURIComponent('/training_plan'));
    DB[TPK]=(rows||[]).filter(x=>['Approved','Closed'].includes(x.status)).map(x=>({__k:String(x.id),nama:(x.data.title||'Plan '+x.id)+' · '+dfmt(x.data.start_date||'')+(x.status==='Closed'?' (closed)':'')}));srvKeep(TPK);
    m.fields.plan_no=Object.assign({},m.fields.plan_no,{type:'ref',ref:TPK,label:'Training Plan'})}catch(e){}};
 const withPlans=fn=>async(...a)=>{const r=(a[1]&&a[1].dataset&&a[1].dataset.r)||a[0];if(r===TH)await readPlans();return fn(...a)};
 /* the list shows the name of the plan too, not only its number */
 const _goTH=go;go=function(r){if(r===TH)readPlans().then(()=>{if(S.v===TH&&!XFM.on&&!S.modal)render()});return _goTH.apply(this,arguments)};
 ACT.xmadd=withPlans(ACT.xmadd);ACT.xmedit=withPlans(ACT.xmedit)}
/* ---------- Offboarding: the clearance and the exit interview of a leaving employee ----------
   Made by the server when a termination is posted (the user, 04-12-2026); the pages are further below. */
[['Offboarding Clearance','/offboarding'],['Exit Interview','/exit_interview']].forEach(([t,r])=>{L(r,{ti:t,c:'',f:''});navAdd30('trm-a',N(t,r));XNEW.push(r)});

/* ---------- WLKP (Wajib Lapor Ketenagakerjaan) for Disnaker ----------
   The people employed on a date per company and work location, men and women, by employment status, citizenship, highest
   education and age, to type into wajiblapor.kemnaker.go.id. (the user, 04-12-2026) */
const XWL='/wlkp_report';
L(XWL,{t:'xwl',ti:'WLKP Report',c:'',f:''});LIVE.add(XWL);navAdd30('rpt-emp',N('WLKP Report (Disnaker)',XWL));XNEW.push(XWL);
SRVX[XWL]=r=>{const P=xp(r);P.dt=P.dt||TODAY;
 if(!xLoad(r,async p=>{p.res=await sapi('GET','reports/wlkp?date='+p.dt+(p.co?'&company_code='+encodeURIComponent(p.co):''))}))return xWait(r,'WLKP Report');
 /* one page of the rows is drawn, still under the heading of its company and location (1,700+ rows, 09-12-2026); the Excel keeps all */
 const gk=x=>x.company_code+'|'+(x.location_code||''),ord={};P.res.rows.forEach(x=>{const k=gk(x);if(!(k in ord))ord[k]=Object.keys(ord).length});
 const R=P.res.rows.map((x,i)=>[x,i]).sort((a,b)=>ord[gk(a[0])]-ord[gk(b[0])]||a[1]-b[1]).map(z=>z[0]),pg=pager(r,R.length),cos=(DB['/perusahaan']||[]),g={};R.slice(pg.s,pg.s+pg.n).forEach(x=>{const k=gk(x);(g[k]=g[k]||[]).push(x)});
 return ph('WLKP Report (Disnaker)','Manpower on a date per company and work location: men and women by employment status, citizenship, highest education and age, for the WLKP report at wajiblapor.kemnaker.go.id. Employees without gender, education or birth date show as Not filled.')+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="small">On <input type="date" data-chg="xwlf" data-k="dt" value="'+P.dt+'"></label><select data-chg="xwlf" data-k="co" aria-label="Company"><option value="">All companies</option>'+cos.map(c=>'<option value="'+esc(c.kode||'')+'"'+(c.kode===P.co?' selected':'')+'>'+esc(c.nama||'')+'</option>').join('')+'</select>'+
  '<span class="mut small">'+P.res.employees+' employees</span><span style="flex:1"></span>'+B('Excel','xwlxl',{sm:1})+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  (Object.keys(g).length?Object.keys(g).map(k=>{const [c,l]=k.split('|');return '<section class="card" style="overflow:hidden;margin-bottom:12px"><div style="padding:10px 14px;font-weight:700">'+esc(nmOf('/perusahaan',c)||c)+' · '+esc(l?nmOf('/lokasi',l)||l:'No work location')+'</div>'+
   xTable([['Table'],['Item'],['Men',1],['Women',1],['Gender not filled',1],['Total',1]],g[k].map(x=>'<tr><td class="mut">'+esc(x.table)+'</td><td>'+esc(x.item)+'</td><td class="r">'+x.male+'</td><td class="r">'+x.female+'</td><td class="r">'+x.not_filled+'</td><td class="r"><b>'+x.total+'</b></td></tr>'),'')+'</section>'}).join(''):'<section class="card" style="padding:16px">No employee on this date.</section>')+(R.length?'<section class="card">'+pg.html+'</section>':'')};
CHG.xwlf=el=>{const P=xp(XWL);P[el.dataset.k]=el.value;pst(XWL).pg=1;xAgain(XWL)};
ACT.xwlxl=()=>{const P=xp(XWL),hd=v=>({v,s:XS.hd});saveXlsx('WLKP '+P.dt,xlsxBook([{name:'WLKP',rows:[['Company','Work location','Table','Item','Men','Women','Gender not filled','Total'].map(hd)].concat(P.res.rows.map(x=>[nmOf('/perusahaan',x.company_code)||x.company_code,x.location_code?nmOf('/lokasi',x.location_code)||x.location_code:'',x.table,x.item,x.male,x.female,x.not_filled,x.total]))}]))};

/* ---------- Salary Analysis (UAT of the user, 04-12-2026) ----------
   Summary: rows by Company + Location too. Employee Detail: Company, Location, Join Date, Termination Date and Level
   columns, and the usual paging (25, 10/25/50/100/250) instead of the first 300. THR is a tab here: THR Analysis is merged
   in and leaves the menu (Bonus joins when the Bonus process exists). */
if(!SAD.some(x=>x[0]==='co_loc'))SAD.push(['co_loc','Company + Location']);
{const SAR='/salary_analysis',_v=V.salan;
 V.salan=route=>{const P=pst(route),tab=P.sat||'sum';
  (DB.payruns||[]).forEach(r=>xRowsNow(r).forEach(x=>{if(x.co_loc==null)x.co_loc=(x.nama_perusahaan||'-')+' · '+(x.nama_lokasi_fisik||'-')}));
  /* a helper column only: not a change to send (it raised 'Not saved' on the next menu, the user, 05-12-2026) */
  if(typeof srvKeep==='function'&&DB.payruns)srvKeep('payruns');
  const tabs='<div class="seg" style="margin-bottom:14px">'+[['sum','Summary'],['det','Employee Detail (Upah & Non Upah)'],['thr','THR']].map(t=>'<button class="'+(tab===t[0]?'on':'')+'" data-act="satab" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
  const put=h=>{h=h.replace(/<div class="seg" style="margin-bottom:14px">[\s\S]*?<\/div>/,'');const i=h.search(/<section|<div class="card|<div class="grid/);return i>0?h.slice(0,i)+tabs+h.slice(i):tabs+h};
  if(tab==='sum')return put(_v(route));
  if(tab==='thr')return put(V.thran('/thr_analysis').replace('THR Analysis','Salary Analysis'));
  // a generated month that is not posted yet is shown too, to check it before Post (the user, 12-12-2026)
  const runs=(DB.payruns||[]).filter(r=>r.rows.length).sort((a,b)=>b.period.localeCompare(a.period));if(!runs.length)return ph('Salary Analysis','')+tabs+'<div class="card empty">No payroll yet.</div>';if(!runs.some(r=>r.period===P.per))P.per=runs[0].period;
  const run=runs.find(r=>r.period===P.per),{R,LL,incCols,dedCols,nonCols}=saBuild(run,P.co),pg=pager(route,R.length);
  const th=(t,n)=>'<th colspan="'+n+'" class="c sa-g">'+t+'</th>',num=v=>'<td class="r num">'+rpN(v)+'</td>',rs=t=>'<th rowspan="2">'+t+'</th>';
  return ph('Salary Analysis','Employee detail per salary item for one posted payroll period, in the Salary Analysis Excel format.',B('Download Excel','saxl',{p:1,i:'dl',dis:!R.length}))+tabs+
   '<div class="card tbar" style="gap:10px;margin-bottom:16px">'+perPick(route,P,runs.map(r=>r.period))+coPick(route,P,coListR(run.rows))+'<span class="mut small">'+R.length+' employee(s) · '+(incCols.length+dedCols.length+nonCols.length)+' item columns</span></div>'+
   '<section class="card" style="overflow:hidden"><div class="tw sa-w"><table class="sa-t"><thead><tr>'+['No.','Company','Location','Organization','Employee ID','Employee Name','Join Date','Termination Date','Level','PTKP'].map(rs).join('')+th('Income THP',incCols.length+1)+th('Deduction THP',dedCols.length+1)+th('Income NonTHP',nonCols.length+1)+'<th rowspan="2" class="r">Total Income</th><th rowspan="2" class="r">THP</th><th rowspan="2" class="r">THP Upah</th><th rowspan="2" class="r">THP Non Upah</th><th rowspan="2" class="r">THP IK</th></tr><tr>'+
   incCols.map(c=>'<th class="r">'+esc(c.l)+'</th>').join('')+'<th class="r">Total</th>'+dedCols.map(c=>'<th class="r">'+esc(c.l)+'</th>').join('')+'<th class="r">Total</th>'+nonCols.map(c=>'<th class="r">'+esc(c.l)+'</th>').join('')+'<th class="r">Total</th></tr></thead><tbody>'+
   R.slice(pg.s,pg.s+pg.n).map((x,j)=>{const i=pg.s+j,l=LL[i],e=payEmp(x);return '<tr><td>'+(i+1)+'</td><td>'+esc(x.nama_perusahaan||e.nama_perusahaan||x.kode_perusahaan||'')+'</td><td>'+esc(x.nama_lokasi_fisik||'')+'</td><td>'+esc(x.nama_department||e.department||'')+'</td><td class="mut">'+esc(x.nik)+'</td><td>'+esc(x.nama)+'</td><td>'+esc(dfmt(x.tanggal_bergabung||''))+'</td><td>'+esc(x.tanggal_resign?dfmt(x.tanggal_resign):'')+'</td><td>'+esc(x.tingkat_jabatan||'')+'</td><td>'+esc(l.ptkp)+'</td>'+
    incCols.map(c=>num(c.f(x,l))).join('')+num(l.ti)+dedCols.map(c=>num(c.f(x,l))).join('')+num(l.td)+nonCols.map(c=>num(c.f(x,l))).join('')+num(l.tn)+num(l.ti+l.tn)+'<td class="r num"><b>'+rpN(l.thp)+'</b></td>'+num(l.thpUpah)+num(l.thpNon)+num(l.thpIk)+'</tr>'}).join('')+
   '</tbody></table></div>'+pg.html+'</section><p class="mut small" style="margin:8px 0 0">THP Upah = THP without variable items (overtime, incentives, bonus); THP Non Upah = variable items except incentives; THP IK = performance incentives.</p>'};
 const hideR=r=>{const n=IDX_R[r];if(n)n.hid=1};hideR('/thr_analysis');
 // the special-rule check stays in Report Center › Checks and in the payroll closing checklist only (the user, 04-12-2026)
 hideR('/payroll_rule_check');
}

/* ---------- Menus (UAT of the user, 04-12-2026) ----------
   Performance Allowance Rate is called Tunjangan Tidak Tetap Rate; Salary by Schedule sits in Setup · Allowance Amounts & Rates;
   THR Analysis is a tab of Salary Analysis, so it leaves the Report Center too. */
{const ren=(r,l)=>{const n=IDX_R[r];if(n)n.l=l;if(CFG[r])CFG[r].ti=l};
 ren('/tp_rate_annual','Variable Allowance Rate');ren('/tp_ik_rate','Variable Allowance Rate (Exceptions)');
 const n=IDX_R['/salary_by_schedule'],to=IDX['g:pay-set2'];
 if(n&&to){const g=to[to.length-1];(IDX['/salary_by_schedule']||[]).slice(0,-1).forEach(p=>{if(p.k)p.k=p.k.filter(x=>x!==n)});if(!g.k.includes(n))g.k.splice(1,0,n);IDX['/salary_by_schedule']=to.concat([n]);n.top=to[0]}
 RCAT.forEach(c=>{c.items=c.items.filter(i=>i[1]!=='/thr_analysis')})}

/* ---------- Offboarding Clearance and Exit Interview from the posted termination (UAT of the user, 04-12-2026) ----------
   Termination › Setup has the Clearance Items (each with its PIC) and the Exit Interview Questions (multiple choice or long
   text). Posting a termination makes one clearance sheet and one exit interview for that employee; nobody adds them by hand,
   so active employees never show. Unposting the termination cancels them. */
const XOB='/offboarding',XEI='/exit_interview';
[['Clearance Items','/clearance_item'],['Exit Interview Questions','/exit_question']].forEach(([t,r])=>{L(r,{ti:t,c:'',f:''});navAdd30('trm-s',N(t,r));XNEW.push(r)});
const xObJ=s=>{try{return JSON.parse(s||'[]')||[]}catch(e){return []}};
function xObPage(r){const P=xp(r),iv=r===XEI,t=iv?'Exit Interview':'Offboarding Clearance';if(P.f==null)P.f='Open';
 if(!xLoad(r,async p=>{p.rows=await srvAll('modules/records?collection='+encodeURIComponent(r)+(p.f?'&status='+encodeURIComponent(p.f):''))}))return xWait(r,t);
 const q=(P.q||'').toLowerCase(),R=P.rows.filter(x=>!q||(x.employee_no+' '+x.full_name+' '+(x.data.termination_no||'')).toLowerCase().includes(q)),pg=pager(r,R.length),cur=P.rows.find(x=>String(x.id)===String(P.cur));
 return ph(t,iv?'Made when a termination is posted, with the questions of Termination › Setup › Exit Interview Questions. Fill the answers and Save; it is then Closed.'
   :'Made when a termination is posted, with the items and PIC of Termination › Setup › Clearance Items. It is Closed when no item is Pending.')+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><select data-chg="xobf" data-r="'+r+'" aria-label="Status">'+[['Open','Open'],['Closed','Closed'],['Canceled','Canceled'],['','All']].map(([v,l])=>'<option value="'+v+'"'+(v===P.f?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
  '<input data-chg="xobq" data-r="'+r+'" value="'+esc(P.q||'')+'" placeholder="Search..." style="width:200px"></div>'+
  '<section class="card" style="overflow:hidden">'+xTable([['Emp ID'],['Name'],['Termination No'],['Last Working Date'],[iv?'Interview Date':'Progress'],['Status'],['']],
   R.slice(pg.s,pg.s+pg.n).map(x=>'<tr'+(cur===x?' style="background:rgba(79,70,229,.06)"':'')+'><td class="mut">'+esc(x.employee_no||'')+'</td><td>'+esc(x.full_name||'')+'</td><td>'+esc(x.data.termination_no||'')+'</td><td>'+esc(dfmt(x.data.last_working_date||''))+'</td><td>'+esc(iv?dfmt(x.data.interview_date||''):(x.data.progress||''))+'</td><td>'+chipFor(x.status)+'</td><td>'+B(x.status==='Open'?(iv?'Answer':'Check items'):'View','xobcur',{sm:1,id:x.id,r})+'</td></tr>'),
   'Nothing here. A sheet appears when a termination is posted.')+pg.html+'</section>'+(cur?(iv?xEiForm(r,cur):xObForm(r,cur)):'')}
function xObForm(r,x){const P=xp(r),ed=P.ed||(P.ed={}),open=x.status==='Open',items=xObJ(x.data.items);
 return '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>'+esc(x.full_name||'')+' · '+esc(x.data.termination_no||'')+'</b><span class="mut small">'+esc(x.data.progress||'')+' done</span></div>'+
  xTable([['No.'],['Clearance Item'],['PIC'],['Status'],['Note'],['Done']],items.map((it,i)=>{const e=ed[it.kode]||{},st=e.status||it.status,nt=e.note!=null?e.note:it.note;
   return '<tr><td>'+(i+1)+'</td><td>'+esc(it.nama)+'</td><td>'+esc(it.pic_name||it.pic||'')+'</td><td>'+(open?'<select data-chg="xobed" data-r="'+r+'" data-k="'+esc(it.kode)+'" data-f="status" aria-label="Status of '+esc(it.nama)+'">'+['Pending','Done','Not applicable'].map(s=>'<option'+(s===st?' selected':'')+'>'+s+'</option>').join('')+'</select>':chipFor(st))+'</td>'+
    '<td>'+(open?'<input data-chg="xobed" data-r="'+r+'" data-k="'+esc(it.kode)+'" data-f="note" value="'+esc(nt||'')+'" aria-label="Note of '+esc(it.nama)+'">':esc(nt||''))+'</td><td class="mut small">'+esc(it.done_at?dfmt(String(it.done_at).slice(0,10))+' · '+it.done_by:'')+'</td></tr>'}),'No clearance items.')+
  '<div class="tbar">'+(open?B('Save','xobsave',{p:1,i:'check',id:x.id,r}):'')+B('Close','xobcur',{id:'',r})+'</div></section>'}
function xEiForm(r,x){const P=xp(r),ed=P.ed||(P.ed={}),open=x.status==='Open',qs=xObJ(x.data.answers),v=k=>ed[k]!=null?ed[k]:'';
 const head=open?'<div class="fg" style="padding:12px 16px"><label class="lbl"><span>Interview Date *</span><input type="date" data-chg="xeihd" data-r="'+r+'" data-k="interview_date" value="'+esc(P.hd&&P.hd.interview_date||x.data.interview_date||'')+'"></label><label class="lbl"><span>Interviewer *</span><input data-chg="xeihd" data-r="'+r+'" data-k="interviewer" value="'+esc(P.hd&&P.hd.interviewer||x.data.interviewer||'')+'"></label></div>'
  :'<p class="mut small" style="padding:0 16px">'+esc(dfmt(x.data.interview_date||''))+' · '+esc(x.data.interviewer||'')+'</p>';
 return '<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>'+esc(x.full_name||'')+' · '+esc(x.data.termination_no||'')+'</b></div>'+head+
  '<div style="padding:0 16px 8px">'+qs.map((q,i)=>{const a=open?v(q.kode)||q.jawaban:q.jawaban,at=' data-chg="xeied" data-r="'+r+'" data-k="'+esc(q.kode)+'" aria-label="'+esc(q.pertanyaan)+'"';
   return '<div style="margin:10px 0"><div><b>'+(i+1)+'. '+esc(q.pertanyaan)+(q.wajib?' *':'')+'</b></div>'+(!open?'<div>'+esc(a||'—')+'</div>':q.jenis==='Multiple choice'?
    '<div class="row" style="gap:12px;flex-wrap:wrap">'+q.pilihan.map(c=>'<label class="small"><input type="radio" name="eq_'+esc(q.kode)+'" value="'+esc(c)+'"'+at+(c===a?' checked':'')+'> '+esc(c)+'</label>').join('')+'</div>'
    :'<textarea rows="3" style="width:100%"'+at+'>'+esc(a||'')+'</textarea>')+'</div>'}).join('')+'</div>'+
  '<div class="tbar">'+(open?B('Save','xeisave',{p:1,i:'check',id:x.id,r}):'')+B('Close','xobcur',{id:'',r})+'</div></section>'}
ACT.xobcur=(id,b)=>{const P=xp(b.dataset.r);P.cur=id;P.ed={};P.hd={};render()};
CHG.xobf=el=>{const P=xp(el.dataset.r);P.f=el.value;P.cur='';pst(el.dataset.r).pg=1;xAgain(el.dataset.r)};
CHG.xobq=el=>{xp(el.dataset.r).q=el.value.trim();pst(el.dataset.r).pg=1;render()};
CHG.xobed=el=>{const P=xp(el.dataset.r),k=el.dataset.k;(P.ed[k]=P.ed[k]||{})[el.dataset.f]=el.value};
CHG.xeied=el=>{xp(el.dataset.r).ed[el.dataset.k]=el.value};
CHG.xeihd=el=>{const P=xp(el.dataset.r);(P.hd=P.hd||{})[el.dataset.k]=el.value};
ACT.xobsave=(id,b)=>{const r=b.dataset.r,P=xp(r),x=P.rows.find(z=>String(z.id)===String(id));if(!x)return;
 const items=xObJ(x.data.items).map(it=>{const e=P.ed[it.kode]||{};return {kode:it.kode,status:e.status||it.status,note:e.note!=null?e.note:it.note}});
 srvWork('Saving…',async()=>{try{const d=await sapi('POST','offboarding/'+id+'/items',{version:x.version,items});return ()=>{P.ed={};xAgain(r);toast(d.status==='Closed'?'All items are cleared. The sheet is Closed.':'Saved: '+d.progress+' done.')}}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
ACT.xeisave=(id,b)=>{const r=b.dataset.r,P=xp(r),x=P.rows.find(z=>String(z.id)===String(id));if(!x)return;const hd=P.hd||{},answers={};
 xObJ(x.data.answers).forEach(q=>{answers[q.kode]=P.ed[q.kode]!=null?P.ed[q.kode]:(q.jawaban||'')});
 srvWork('Saving…',async()=>{try{await sapi('POST','exit-interview/'+id+'/answers',{version:x.version,interview_date:hd.interview_date||x.data.interview_date||'',interviewer:hd.interviewer||x.data.interviewer||'',answers});
   return ()=>{P.ed={};P.hd={};P.cur='';xAgain(r);toast('The exit interview is saved and Closed.')}}
  catch(e){const E=e.errors||{},m=Object.values(E).flat()[0];return ()=>toast(esc(m?(Object.keys(E)[0].replace('answers.','Question ')+': '+m):e.message),'err')}}).then(f=>f&&f())};
{const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);[XOB,XEI].forEach(r=>{if(XMOD[r])SRVX[r]=xObPage});return out}}

/* Termination Policy: "Clearance must be complete before posting" is gone, because the posting makes the clearance sheet (the user, 04-12-2026) */
POLPAGES.forEach(p=>{if(p.l==='Termination'&&typeof p.f==='string')p.f=p.f.split('|').filter(x=>!/#clr_req:/.test(x)).join('|')});

/* ---------- Employee Bank Account as in Blue (UAT of the user, 04-12-2026) ----------
   Two tabs: active employees with an active account and those without (none, or held = made inactive); search and paging.
   Clicking an employee shows the accounts of that employee (an employee may have two), where an account can be added,
   changed, made inactive to hold the salary, or made active again. At the payment a held salary stays "Not paid"; the
   payroll page lists those and pays one once its account is active again. */
{const R0=EBA,_rec=xRecords,LS='/eba_list';
 SRVX[R0]=r=>{const P=xp(r);if(P.nik)return _rec(r).replace(/(<section class="card tbar")/,B('Back to the list','xebaback',{sm:1,i:'undo'})+' $1')+xEbaInactive(r);
  const Q=xp(LS);Q.has=Q.has||'yes';if(!xLoad(LS,async p=>{const pg=pst(R0).pg||1,ps=pst(R0).ps||25;p.res=await sapi('GET','bank-accounts?has='+p.has+'&page='+pg+'&limit='+ps+(p.q?'&q='+encodeURIComponent(p.q):''))}))return xWait(LS,'Employee Bank Account');
  const pg=pager(R0,Q.res.total);
  return ph('Employee Bank Account','Active employees with and without an active bank account. Click an employee to see the accounts. Making an account inactive holds the salary: the payment lists that employee as Not paid.')+
   '<div class="seg" style="margin-bottom:12px">'+[['yes','With bank account'],['no','Without bank account']].map(([k,l])=>'<button class="'+(Q.has===k?'on':'')+'" data-act="xebatab" data-id="'+k+'">'+l+'</button>').join('')+'</div>'+
   '<div class="card tbar" style="margin-bottom:12px"><input data-chg="xebaq" value="'+esc(Q.q||'')+'" placeholder="Search NIK or name, then Enter" style="width:260px"><span class="mut small">'+Q.res.total+' employee(s)</span></div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Emp ID'],['Emp Name'],['Company'],['Organization'],['Location']].concat(Q.has==='yes'?[['Bank'],['Account'],['Holder'],['Type']]:[['State']],[['Accounts',1]]),
    Q.res.rows.map(x=>'<tr><td><button class="lnk" data-act="xebaemp" data-id="'+esc(x.employee_no)+'">'+esc(x.employee_no)+'</button></td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company||'')+'</td><td>'+esc(x.organization||'')+'</td><td>'+esc(x.location||'')+'</td>'+
     (Q.has==='yes'?'<td>'+esc(x.bank||'')+'</td><td class="mut">'+(x.account_last4?'••••'+esc(x.account_last4):'')+'</td><td>'+esc(x.account_holder||'')+'</td><td>'+esc(x.account_type||'')+'</td>':'<td>'+(x.state==='No account'?'<span class="chip"><i></i>No account</span>':'<span class="chip c-warn"><i></i>'+esc(x.state)+'</span>')+'</td>')+
     '<td class="r">'+x.accounts+'</td></tr>'),'No employees here.')+pg.html+'</section>'};
 function xEbaInactive(r){const P=xp(r),off=(P.rows||[]).filter(x=>!x.is_active);if(!off.length||!xBtn(r,'Edit'))return '';
  return '<section class="card" style="margin-top:12px"><div class="tbar"><b>Inactive accounts</b><span class="mut small">Make one active again to pay the held salary.</span></div>'+
   xTable([['Start Date'],['End Date'],['Bank'],['Holder'],['']],off.map(x=>'<tr><td>'+esc(dfmt(x.effective_from))+'</td><td>'+esc(dfmt(x.effective_to))+'</td><td>'+esc(xShow(xList(XKIND[r][1].bank_code),x.bank_code))+'</td><td>'+esc(x.account_holder||'')+'</td><td>'+B('Make active','xebaon',{sm:1,id:x.id})+'</td></tr>'))+'</section>'}
 ACT.xebatab=id=>{const Q=xp(LS);Q.has=id;pst(R0).pg=1;xAgain(LS);render()};
 CHG.xebaq=el=>{xp(LS).q=el.value.trim();pst(R0).pg=1;xAgain(LS)};
 ACT.xebaemp=id=>{const P=xp(R0);P.nik=id;P.typed='';P.st='';render()};
 ACT.xebaback=()=>{const P=xp(R0);P.nik='';P.st='';xAgain(LS);render()};
 ACT.xebaon=id=>{const x=xRecX(R0,id);xDo(R0,'Saving…',()=>sapi('PUT',xRecU(R0,x),{version:x.version,is_active:true,data:{}}),()=>'The account is active again.')};
 /* the list is paged on the server: a page change loads it again */
 const _pg=ACT.pg,_sz=CHG.pgsz;ACT.pg=function(id,b){if(b&&b.dataset.r===R0)xp(LS).st='';return _pg.apply(this,arguments)};CHG.pgsz=function(el){if(el.dataset.r===R0){xp(LS).st='';pst(R0).pg=1}return _sz.apply(this,arguments)}}

/* the payroll page: salaries not paid at the payment (no active account), each paid on its own */
{const XUP={};
 Object.keys(XPAY).forEach(r=>{const base=SRVX[r];SRVX[r]=rr=>{let h=base(rr);const P=xp(rr),run=(P.runs||[]).find(x=>x.id===P.run);if(!run||!['Paid','Transferred'].includes(run.status))return h;
  const K=run.id+'v'+run.version+'s'+(XUP.n||0),U=XUP[K];if(!U){XUP[K]={st:'load'};sapi('GET','payroll/runs/'+run.id+'/unpaid').then(d=>{XUP[K]={st:'ok',rows:d,run:run.id};render()},e=>{XUP[K]={st:'err',err:e.message};render()});return h}
  if(U.st!=='ok'||!U.rows.length)return h;const may=xBtn(rr,'Post');
  return h+'<section class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><b>Not paid ('+U.rows.length+')</b><span class="mut small">No active bank account at the payment. Make the account active in Employee Bank Account, then Pay.</span>'+
   '<label class="small">Payment date <input type="date" id="xupd" value="'+esc(XUP.date||TODAY)+'" data-chg="xupd"></label></div>'+
   xTable([['Emp ID'],['Name'],['Part'],['Amount',1],['Reason'],['Status'],['']],U.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.part)+'</td><td class="r">'+xAmt(x.amount)+'</td><td>'+esc(x.reason)+'</td><td>'+chipFor(x.status)+'</td><td>'+
    (x.status==='Not paid'?B('Pay','xuppay',{sm:1,id:x.id,r:rr,dis:!may||!x.can_pay}):'')+'</td></tr>'))+'</section>'}});
 CHG.xupd=el=>{XUP.date=el.value};
 ACT.xuppay=(id,b)=>{const x=Object.values(XUP).flatMap(u=>u&&u.rows||[]).find(z=>String(z.id)===String(id));if(!x)return;
  srvWork('Paying…',async()=>{try{await sapi('POST','payroll/payments/'+id+'/pay',{version:x.version,date:XUP.date||TODAY});return ()=>{XUP.n=(XUP.n||0)+1;render();toast('Paid.')}}catch(e){return ()=>toast(esc(e.message),'err')}}).then(f=>f&&f())};
}

/* ---------- Every downloaded Excel file looks the same (the user, 04-12-2026) ----------
   One style for the reports and the upload templates: Aptos Narrow 10 (the user, 04-12-2026; titles too), a bold wrapped header with a fill and thin lines, thin lines on the
   data, numbers with thousand separators, dates dd-mm-yyyy, the header row frozen and the columns as wide as their content.
   Only the look changes: the cells, their order and the values stay as they were. */
{const BD='<border><left style="thin"><color rgb="FFB7BFD6"/></left><right style="thin"><color rgb="FFB7BFD6"/></right><top style="thin"><color rgb="FFB7BFD6"/></top><bottom style="thin"><color rgb="FFB7BFD6"/></bottom><diagonal/></border>',
  V='<alignment vertical="top"/>',HD='<alignment horizontal="center" vertical="center" wrapText="1"/>',
  STY='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\-mm\-yyyy"/></numFmts>'+
  '<fonts count="3"><font><sz val="10"/><name val="Aptos Narrow"/><family val="2"/></font><font><b/><sz val="10"/><name val="Aptos Narrow"/><family val="2"/></font><font><b/><sz val="10"/><name val="Aptos Narrow"/><family val="2"/></font></fonts>'+
  '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDE3F5"/><bgColor indexed="64"/></patternFill></fill></fills>'+
  '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'+BD+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">'+
  '<xf fontId="0" borderId="1" applyBorder="1" applyAlignment="1">'+V+'</xf>'+                                                         // 0 data
  '<xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'+HD+'</xf>'+                // 1 header
  '<xf numFmtId="49" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1">'+V+'</xf>'+                               // 2 text
  '<xf numFmtId="3" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1">'+V+'</xf>'+                                // 3 number
  '<xf numFmtId="164" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>'+ // 4 date
  '<xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'+HD+'</xf>'+                // 5 header
  '<xf fontId="1" borderId="1" applyFont="1" applyBorder="1"/>'+                                                                       // 6 total
  '<xf numFmtId="3" fontId="1" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/>'+                                   // 7 total number
  '<xf fontId="2" applyFont="1"/>'+                                                                                              // 8 title
  '<xf numFmtId="1" borderId="1" applyNumberFormat="1" applyBorder="1" applyAlignment="1">'+V+'</xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';  // 8 title
 const _zip=zipStore;zipStore=function(files){return _zip.call(this,files.map(f=>f[0]==='xl/styles.xml'?[f[0],STY]:f))};
 const len=v=>{if(v==null||v==='')return 0;if(typeof v==='object'&&!Array.isArray(v)){if(v.d!=null)return 10;v=v.v}if(typeof v==='number')return Math.round(v).toLocaleString('en-US').length;return String(v).split('\n').reduce((a,l)=>Math.max(a,l.length),0)};
 // a title row (one filled cell in a wide sheet) does not widen its column
 const autoW=rows=>{const w=[],wide=Math.max(0,...rows.map(r=>(r||[]).length));rows.forEach(r=>{r=r||[];if(wide>1&&r.filter(v=>v!==''&&v!=null).length<2)return;r.forEach((v,i)=>{w[i]=Math.max(w[i]||0,len(v)+2)})});
  return Array.from({length:wide},(_,i)=>Math.min(50,Math.max(9,w[i]||9)))};
 const _book=xlsxBook;xlsxBook=function(sheets){return _book.call(this,sheets.map(sh=>{const o=Object.assign({},sh.opt||{});if(!(o.widths||[]).length)o.widths=autoW(sh.rows||[]);return Object.assign({},sh,{opt:o})}))};
 const _build=xlsxBuild;xlsxBuild=function(sheets){return _build.call(this,sheets.map(sh=>{const o=Object.assign({head:1,freeze:1},sh.opt||{});if(!(o.widths||[]).length)o.widths=autoW(sh.rows||[]);return Object.assign({},sh,{opt:o})}))}}

/* ---------- Facecard (UAT of the user, 04-12-2026) ----------
   The education, job history and job experience come from the server (they were empty on 3200), and the title is the
   Business Group of the employee's company instead of the fixed "FIRST RESOURCES". PA and PDR show what is entered. */
{const _fd=fcData;fcData=function(e){const d=_fd.apply(this,arguments),c=refFind('/perusahaan',e.kode_perusahaan)||{};
  const bg=c.nama_grup_bisnis||nmOf('/group_bisnis',c.kode_grup_bisnis)||'';if(bg)d.title=String(bg).toUpperCase();return d};
 const _v=V.rface;V.rface=route=>{if(SRV.ready&&typeof xSedLoad==='function'&&!xSedLoad()){
   if(XSED.st==='wait'&&!XSED.fc){XSED.fc=1;const t=setInterval(()=>{if(XSED.st!=='wait'){clearInterval(t);XSED.fc=0;if(S.v===route)render()}},300)}
   return ph('Facecard','')+'<div class="card" style="padding:16px">'+(XSED.st==='err'?'<div class="banner" role="alert">'+esc(XSED.err||'')+'</div>':'<span class="mut" role="status">Loading the employee details from the server…</span>')+'</div>'}
  return _v(route)}}

/* ---------- Salary Item Category (UAT of the user, 04-12-2026) ----------
   Salary items of one category are summed into one column of the payroll reports (e.g. all overtime items → "Overtime").
   "Show on Salary Slip" = No keeps an item off the printed slip. Both are fields of the Salary Item. */
MS('/kategori_komponen_gaji','Salary Item Category','Salary items of one category are shown as one column in the payroll reports','Add Category','Search category...','','',[]);
navAdd30('pay-set1',N('Salary Item Category','/kategori_komponen_gaji'));XNEW.push('/kategori_komponen_gaji');
{const n=IDX_R['/kategori_komponen_gaji'],g=(IDX['g:pay-set1']||[]).slice(-1)[0];if(n&&g){g.k=g.k.filter(x=>x!==n);const i=g.k.findIndex(x=>x.r==='/komponen_gaji');g.k.splice(i<0?g.k.length:i+1,0,n)}}
addF('/komponen_gaji','Category#kode_kategori:ref=/kategori_komponen_gaji>kode_kategori,nama_kategori|Show on Salary Slip#tampil_slip:sel=Yes,No|Variable (rate % per month)#variabel:sel=Yes,No');/* Monthly Upload Replaces retired (O-30, 17-12-2026): an Individual item is never uploaded; stored values stay harmless */
{const c=CFG['/komponen_gaji'];if(c&&!c.C.some(x=>x.k==='kode_kategori')){const i=c.C.findIndex(x=>/created/i.test(x.l));c.C.splice(i<0?c.C.length:i,0,{l:'Category',k:'kode_kategori'},{l:'On Slip',k:'tampil_slip'},{l:'Variable',k:'variabel'})}}
/* the category of a salary item code: {k,l,o} or null */
function catOf(code){const k=code&&refFind('/komponen_gaji',code);if(!k||!k.kode_kategori)return null;const c=refFind('/kategori_komponen_gaji',k.kode_kategori);return {k:'cat:'+k.kode_kategori,l:c?c.nama:k.kode_kategori,o:c?+c.urutan||0:0}}
const onSlip=code=>{const k=code&&refFind('/komponen_gaji',code);return !k||k.tampil_slip!=='No'};
/* Upah / Non Upah reports: the items of one category become one column, named after the category, at the place of its first item */
{const _c=upRptCols;upRptCols=function(kind){const C=_c.apply(this,arguments),fold=L=>{const out=[],seen={};L.forEach(g=>{const c=catOf(g.kode);if(!c)return out.push(g);if(!seen[c.k]){seen[c.k]=1;out.push({kode:c.k,nama:c.l})}});return out};
  return Object.assign({},C,{inc:fold(C.inc||[]),ded:fold(C.ded||[])})};
 const _v=upVals;upVals=function(x,kind){const v=_v.apply(this,arguments),o={};Object.keys(v).forEach(k=>{const c=catOf(k),key=c?c.k:k;o[key]=(o[key]||0)+v[k]});return o};
 const _d=upData;upData=function(){const D=_d.apply(this,arguments),nm=a=>a.map(c=>String(c[0]).startsWith('cat:')?[c[0],c[1].replace(/^cat:[^ ]* - /,'')]:c);D.inc=nm(D.inc||[]);D.ded=nm(D.ded||[]);return D}}

/* ---------- Delete of a transaction that is Open and was never approved (the user, 04-12-2026) ----------
   Every Delete button of a connected transaction list goes to the delete of the server (47: Open and never approved);
   it never ends in the old "Not deleted" message. Masters keep Inactive. */
{const toDel=(route,ids)=>{S.modal=null;trxAsk(route,ids.map(String),'Delete')};
 const _td=trxDo;trxDo=function(route,ids,act){if(act==='Delete'&&SRV.ready&&SRV.types[route])return toDel(route,ids);return _td.apply(this,arguments)};
 const _db=doBulk;doBulk=function(route,act){if(act==='Delete'&&SRV.ready&&SRV.types[route])return toDel(route,[...pst(route).sel]);return _db.apply(this,arguments)};
 const _dk=ACT.delok;ACT.delok=function(){const M=S.modal;if(M&&SRV.ready&&SRV.types[M.r]&&M.id!=null)return toDel(M.r,[M.id]);return _dk.apply(this,arguments)}}

/* ---------- Salary Slip (UAT of the user, 04-12-2026) ----------
   Kind of slip: one per wage type of the Monthly Salary (Upah = the salary without the items of the other types, Non Upah, IK =
   only the items of that type; Wage Type master, the user 16-12-2026) or THR.
   Filters: company, location, organization and name. The lines are the lines of the slip that the payroll saved on the server;
   an item with "Show on Salary Slip" = No and the employer's part of BPJS are not printed. */
{const SL='/salary_slip',KIND=()=>wtTypes('Salary').map(x=>wtUp(x.kode)).concat(['THR']),KLn=k=>k==='THR'?'THR / Bonus':wtName(k);
 const nm=c=>{const k=refFind('/komponen_gaji',c);return k&&k.nama||({D04:'PPh 21'})[c]||c},ty=c=>(refFind('/komponen_gaji',c)||{}).type||'';
 const runsOf=t=>t==='THR'?(DB.thr||[]).filter(r=>r.rows.length).slice().sort((a,b)=>b.period.localeCompare(a.period)):postedRuns();
 /* {inc:[{nama,amt}],ded:[..],ti,td,thp,ptkp} of one row for one kind of slip */
 const lines=(x,t)=>{let L_;
  if(t==='THR')L_=(x.parts||[]).map(p=>[p[0],'Income',+p[1]||0]).concat(+x.pph?[['D04','Tax',+x.pph]]:[]);
  else if(x.slip)L_=x.slip.map(l=>[l[0],l[1],+l[2]||0]);
  else{const P_=payLines(x);L_=P_.inc.map(l=>[l.code||l.nama,'Income',l.amt]).concat(P_.ded.map(l=>[l.code||l.nama,'Deduction',l.amt]))}
  L_=L_.filter(l=>l[1]!=='Employer'&&l[2]&&onSlip(l[0])&&(t==='THR'||wtPartOf(null,l[0])===t));
  const m=k=>{const o={};L_.filter(l=>k(l[1])).forEach(l=>{o[l[0]]=(o[l[0]]||0)+l[2]});return Object.keys(o).map(c=>({nama:nm(c),amt:o[c]}))};
  const inc=m(k=>k==='Income'),ded=m(k=>k!=='Income'),ti=inc.reduce((s,l)=>s+l.amt,0),td=ded.reduce((s,l)=>s+l.amt,0);
  return {inc,ded,ti,td,thp:ti-td,ptkp:x.ptkp||(x.calc||{}).ptkp||(t!=='THR'&&payLines(x).ptkp)||''}};
 /* Business Group → Company → Location → Organization follow the combination masters (the user, 14-12-2026: "jgn bebas krn bs bentrok"):
    Company (business group of the company), Company Location (/detail_perusahaan) and Organization Location (/trn_department); every list may tick several */
 const slF=P=>{const f=P.f=P.f&&typeof P.f==='object'?P.f:{};['bg','co','loc','org'].forEach(k=>{if(!Array.isArray(f[k]))f[k]=[]});return f};
 const act=r=>r&&r.aktif!=='Inactive'&&r.status!=='Inactive';
 const slBgO=()=>(DB['/group_bisnis']||[]).filter(act).map(x=>[String(x.kode),x.nama||x.kode]);
 const slCoO=(P,F=slF(P))=>{return (DB['/perusahaan']||[]).filter(c=>act(c)&&(!F.bg.length||F.bg.includes(String(c.kode_grup_bisnis)))).map(c=>[String(c.kode),c.nama||c.kode])};
 const slCos=(P,F=slF(P))=>{const L_=slCoO(P,F).map(x=>x[0]);return F.co.length?L_.filter(c=>F.co.includes(c)):L_};
 const slLocO=P=>{const F=slF(P),cs=slCos(P),on=F.bg.length||F.co.length,m={};(DB['/detail_perusahaan']||[]).filter(x=>act(x)&&(!on||cs.includes(String(x.kode_perusahaan)))).forEach(x=>{m[x.kode_lokasi]=x.nama_lokasi||nmOf('/lokasi',x.kode_lokasi)||x.kode_lokasi});return Object.keys(m).sort().map(c=>[c,m[c]])};
 const slOrgO=P=>{const F=slF(P),ls=F.loc.length?F.loc:slLocO(P).map(x=>x[0]),on=F.bg.length||F.co.length||F.loc.length,m={};(DB['/trn_department']||[]).filter(x=>act(x)&&(!on||ls.includes(String(x.kode_lokasi)))).forEach(x=>{m[x.kode_department]=x.nama_department||nmOf('/department',x.kode_department)||x.kode_department});return Object.keys(m).sort().map(c=>[c,m[c]])};
 /* a change above removes the ticks below that the combination no longer allows */
 /* the ticks are a draft until Search (the user, 14-12-2026: pilih dulu, klik Search baru loading) */
 const slA=P=>{const a=P.fa&&typeof P.fa==='object'?P.fa:{};['bg','co','loc','org'].forEach(k=>{if(!Array.isArray(a[k]))a[k]=[]});P.fa=a;return a};
 const slPrune=P=>{const F=slF(P);const keep=(k,L_)=>{const ok=new Set(L_.map(x=>x[0]));F[k]=F[k].filter(c=>ok.has(c))};keep('co',slCoO(P));keep('loc',slLocO(P));keep('org',slOrgO(P))};
 const SLMS=[['bg','Business Group',slBgO],['co','Company',slCoO],['loc','Location',slLocO],['org','Organization',slOrgO]];
 const ms=(P,k,lab,L_)=>{const cur=slF(P)[k],open=P.msOpen===k,one=cur.length===1?(L_.find(x=>x[0]===cur[0])||[cur[0],cur[0]])[1]:'';
  return '<div class="msel sl-ms'+(open?' open':'')+'" data-slms="'+k+'"><button type="button" class="msel-b" data-act="slms" data-id="'+k+'" aria-expanded="'+open+'">'+esc(lab)+': '+(cur.length?(one?esc(one):cur.length+' selected'):'All')+ic('down',14)+'</button>'+
   (open?'<div class="msel-p sl-msp" role="listbox" aria-multiselectable="true"><input type="search" data-slmq="'+k+'" placeholder="Search '+esc(lab.toLowerCase())+'" aria-label="Search '+esc(lab)+'" style="width:100%;margin-bottom:6px"><div class="row" style="gap:6px;margin-bottom:6px">'+B('All','slmsall',{sm:1,id:k})+B('Done','slmsok',{sm:1,p:1,id:k})+'</div>'+
    (L_.length?L_.map(([c,nm])=>'<label data-slmt="'+esc((c+' '+nm).toLowerCase())+'"><input type="checkbox" data-chg="slmc" data-k="'+k+'" value="'+esc(c)+'"'+(cur.includes(c)?' checked':'')+'><b>'+esc(c)+'</b><small class="mut">'+esc(nm)+'</small></label>').join(''):'<div class="mut small" style="padding:6px">Nothing in the combination of the lists before.</div>')+'</div>':'')+'</div>'};
 const pick=(P)=>{const runs=runsOf(P.typ),run=runs.find(r=>r.period===P.per)||runs[0];if(!run)return {runs,run:null,all:[],R:[]};P.per=run.period;
  const all=run.rows.filter(x=>P.typ==='THR'||x.is_posted==='Yes'),q=(P.qa||'').toLowerCase(),co=x=>x.kode_perusahaan||payEmp(x).kode_perusahaan;
  const F=slA(P),cos=slCos(P,F),coOn=F.bg.length||F.co.length;
  const R=all.filter(x=>(!coOn||cos.includes(co(x)))&&(!F.loc.length||F.loc.includes(x.kode_lokasi_payroll||payEmp(x).kode_lokasi_payroll))&&(!F.org.length||F.org.includes(x.kode_department||payEmp(x).kode_department))&&(!q||(x.nik+' '+x.nama).toLowerCase().includes(q)));
  return {runs,run,all,R}};
 const opts=(rows,k,n)=>{const m={};rows.forEach(x=>{const e=payEmp(x),c=x[k]||e[k];if(c)m[c]=x[n]||c});return Object.keys(m).sort().map(c=>[c,m[c]])};
 const sel=(id,lab,cur,L_,all)=>'<label class="row small mut" style="gap:6px">'+lab+'<select data-chg="sl56" data-k="'+id+'" aria-label="'+lab+'"><option value="">'+all+'</option>'+L_.map(([c,n])=>'<option value="'+esc(c)+'"'+(c===cur?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
 slipDoc=function(x,p){const P=pst(SL),t=P.typ||wtMain(),e=payEmp(x),L_=lines(x,t),inc=L_.inc,ded=L_.ded,n=Math.max(inc.length+1,ded.length+1);let body='';
  for(let i=0;i<n;i++){const a=i<inc.length?inc[i]:i===inc.length?{nama:'Total Income',amt:L_.ti}:null,b=i<ded.length?ded[i]:i===ded.length?{nama:'Total Deduction',amt:L_.td}:null;
   body+='<tr>'+(a?'<td class="sl-l">'+esc(a.nama)+'</td><td class="sl-a'+(i===inc.length-1?' sl-u':'')+'">'+rpN(a.amt)+'</td>':'<td></td><td></td>')+'<td class="sl-g"></td>'+(b?'<td class="sl-l">'+esc(b.nama)+'</td><td class="sl-a'+(i===ded.length-1?' sl-u':'')+'">'+rpN(b.amt)+'</td>':'<td></td><td></td>')+'</tr>'}
  return '<article class="slip-doc" aria-label="Salary slip '+esc(x.nama)+'"><div class="sl-top"><b>'+esc(x.nama_perusahaan||e.nama_perusahaan||'')+'</b><div class="sl-c"><b>SLIP</b><div>'+esc(KLn(t).toUpperCase())+'</div></div><div class="sl-r">'+perLabel(p)+'</div></div>'+
   '<table class="sl-id"><tr><td>Employee ID</td><td>:</td><td>'+esc(x.nik)+'</td></tr><tr><td>Employee Name</td><td>:</td><td>'+esc(x.nama)+'</td></tr><tr><td>Organization</td><td>:</td><td>'+esc(x.nama_department||e.department||'')+'</td></tr><tr><td>Tax Status</td><td>:</td><td>'+esc(L_.ptkp)+'</td></tr></table><hr>'+
   '<table class="sl-t"><thead><tr><th colspan="2">Income</th><th class="sl-g"></th><th colspan="2">Deduction</th></tr></thead><tbody>'+body+'</tbody></table><hr>'+
   '<div class="sl-thp"><span>TAKE HOME PAY</span><span>:</span><span>IDR '+rpN(L_.thp)+'</span></div><p class="sl-n">*This Salary Slip is computer generated and does not require the Registrar\'s signature or the Company\'s stamp</p><p class="sl-n">Generated by the system (HRIS) on '+esc(dfmt(TODAY))+' '+new Date().toTimeString().slice(0,5)+'</p><hr></article>'};
 let SLALL=[];window.slRows=()=>SLALL;
 const slHas=P=>{const F=slA(P);return !!(P.go||String(P.qa||'').trim()||F.bg.length||F.co.length||F.loc.length||F.org.length)};
 CHG.slq=el=>{pst(SL).q=el.value.trim();if(el.dataset.eschosen==='1'){delete el.dataset.eschosen;setTimeout(()=>ACT.slgo(),0)}};
 ACT.slgo=()=>{const P=pst(SL),i=document.querySelector('input[data-chg="slq"]');if(i)P.q=i.value.trim();slPrune(P);const F=slF(P);P.fa={bg:[...F.bg],co:[...F.co],loc:[...F.loc],org:[...F.org]};P.qa=P.q||'';P.go=1;P.msOpen='';P.sel=[];P.cur='';render()};
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.chg==='slq')setTimeout(()=>ACT.slgo(),0)});
 ACT.slclr=()=>{const P=pst(SL);P.go=0;P.q='';P.qa='';P.f={};P.fa={};P.msOpen='';P.sel=[];P.cur='';render()};
 ACT.slms=k=>{const P=pst(SL);P.msOpen=P.msOpen===k?'':k;slPrune(P);render()};
 ACT.slmsok=()=>{const P=pst(SL);P.msOpen='';slPrune(P);render()};
 ACT.slmsall=k=>{const P=pst(SL);slF(P)[k]=[];P.msOpen='';slPrune(P);render()};
 CHG.slmc=el=>{const P=pst(SL),F=slF(P),k=el.dataset.k;F[k]=F[k].filter(c=>c!==el.value);if(el.checked)F[k].push(el.value)};
 document.addEventListener('input',e=>{const q=e.target;if(!q||!q.dataset||!q.dataset.slmq)return;const t=q.value.toLowerCase().trim();q.closest('.sl-msp').querySelectorAll('label[data-slmt]').forEach(l=>{l.style.display=!t||l.dataset.slmt.includes(t)?'':'none'})});
 document.addEventListener('mousedown',e=>{const P=S.v===SL?pst(SL):null;if(!P||!P.msOpen)return;if(e.target.closest&&e.target.closest('.sl-ms'))return;P.msOpen='';slPrune(P);setTimeout(render,0)});
 V.slip=route=>{const P=pst(route);P.typ=KIND().includes(P.typ)?P.typ:(KIND().includes(wtCode(P.typ))?wtCode(P.typ):wtMain());const {runs,all,R}=pick(P);SLALL=all;if(all.length)void String(all[0].nik);
  const head=ph('Salary Slip','Slips of the posted payroll: Wage, Non-Wage or THR. Select employees and print or save as PDF (one slip per page).',B('Print selected ('+((P.sel||[]).length)+')','slprint',{i:'dl',dis:!(P.sel||[]).length})+B('Print all ('+R.length+')','slprintall',{p:1,i:'dl',dis:!R.length}));
  const bar='<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:16px">'+sel('typ','Slip',P.typ,KIND().map(k=>[k,KLn(k)]),'').replace('<option value=""></option>','')+
   (runs.length?(()=>{const yrs=[...new Set(runs.map(x=>String(x.period).slice(0,4)))].sort().reverse(),y=String(P.per||runs[0].period).slice(0,4),ms=runs.filter(x=>String(x.period).slice(0,4)===y).map(x=>x.period).sort();
    return sel('yr','Year',y,yrs.map(v=>[v,v]),'').replace('<option value=""></option>','')+sel('per','Month',P.per,ms.map(p=>[p,perLabel(p)]),'').replace('<option value=""></option>','')})():'')+
   SLMS.map(([k,lab,fn])=>ms(P,k,lab,fn(P))).join('')+
   '<label class="sin">'+ic('srch',16)+'<input data-chg="slq" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search employee"></label>'+B('Search','slgo',{sm:1,p:1,i:'srch'})+(slHas(P)||String(P.q||'')||Object.values(slF(P)).some(a=>a.length)?B('Clear','slclr',{sm:1,i:'x'}):'')+'<span class="mut small">'+R.length+' employee(s)</span></div>';
  if(!runs.length)return head+bar+'<div class="card empty">No posted '+(P.typ==='THR'?'THR':'payroll')+' yet.</div>';
  if(!slHas(P))return head+bar+'<div class="card empty">'+ic('srch',22)+'<p>Choose a Business Group, Company, Location or Organization, or type one employee, then click Search.</p><p class="mut small">'+R.length+' slip(s) in '+esc(perLabel(P.per))+'. Print all prints every one of them.</p></div>';
  const S_=new Set(P.sel||[]);if(!R.some(x=>x.nik===P.cur))P.cur=R[0]&&R[0].nik;const cur=R.find(x=>x.nik===P.cur);
  return head+bar+'<div class="grid" style="grid-template-columns:minmax(260px,340px) minmax(0,1fr);gap:16px;align-items:start"><section class="card" style="overflow:hidden"><div class="tbar"><label class="small"><input type="checkbox" data-chg="slall"'+(R.length&&R.every(x=>S_.has(x.nik))?' checked':'')+' aria-label="Select all"> Select all</label></div><div class="sl-list">'+
   R.map(x=>'<div class="sl-it'+(x.nik===P.cur?' on':'')+'"><input type="checkbox" data-chg="slsel" data-id="'+esc(x.nik)+'"'+(S_.has(x.nik)?' checked':'')+' aria-label="Select '+esc(x.nama)+'"><button data-act="slcur" data-id="'+esc(x.nik)+'"><b>'+esc(x.nama)+'</b><small>'+esc([x.nik,(empAny(x.nik)||{}).posisi,(empAny(x.nik)||{}).lokasi_fisik].filter(Boolean).join(' · '))+(slOpen()?' · IDR '+rpN(lines(x,P.typ).thp):'')+'</small></button></div>').join('')+'</div></section>'+
   '<section class="card sl-prev">'+(!cur?'<p class="empty">No employee.</p>':slOpen()?slipDoc(cur,P.per):slLock(P))+'</section></div>'};
 CHG.sl56=el=>{const P=pst(SL),k=el.dataset.k;P[k]=el.value;if(k==='typ')P.per='';if(k==='yr'){const m=runsOf(P.typ).map(x=>x.period).filter(p=>String(p).startsWith(el.value)).sort();P.per=m[m.length-1]||''}P.sel=[];P.cur='';render()};
 CHG.slall=el=>{const P=pst(SL);P.sel=el.checked?pick(P).R.map(x=>x.nik):[];render()};
 const print=niks=>{const P=pst(SL),{run}=pick(P);if(!run)return;const R=run.rows.filter(x=>niks.includes(x.nik));if(!R.length)return;let w=document.getElementById('slprint');if(!w){w=document.createElement('div');w.id='slprint';document.body.appendChild(w)}
  w.innerHTML=R.map(x=>slipDoc(x,P.per)).join('');document.body.classList.add('printing-slip');const done=()=>{document.body.classList.remove('printing-slip');w.innerHTML=''};
  if(typeof audit==='function')audit({action:'Print',route:SL,record:P.typ+' '+P.per,detail:R.length+' slip(s)'});try{window.print()}catch(e){toast('Printing is not available in this view. Open the HRIS in a browser tab to print.')}setTimeout(done,500)};
 const need=f=>{if(slOpen())return f();const P=pst(SL);P.ask=1;render();toast('Type your password first to open the slips.')};
 ACT.slprint=()=>need(()=>print(pst(SL).sel||[]));ACT.slprintall=()=>need(()=>{const P=pst(SL);print(pick(P).R.map(x=>x.nik))});
 /* the slips open with the password of the signed-in user, for 10 minutes or until another screen (the user, 05-12-2026) */
 let SLU=0;slOpen=()=>Date.now()<SLU;
 slLock=P=>'<div style="min-height:360px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">'+ic('lock',28)+
  (P.ask?'<b>Type your password to open the salary slips</b><div class="row" style="gap:8px"><input type="password" id="slpw" autocomplete="current-password" aria-label="Your password" placeholder="Your password" style="width:220px">'+B('Open','slopen',{p:1})+'</div>'+(P.pwerr?'<span class="small warn">'+esc(P.pwerr)+'</span>':'')
   :'<span class="mut small">The amounts are hidden.</span>'+B('Preview','slask',{p:1,i:'eye'}))+'</div>';
 ACT.slask=()=>{const P=pst(SL);P.ask=1;P.pwerr='';render();setTimeout(()=>{const i=document.getElementById('slpw');if(i)i.focus()},50)};
 ACT.slopen=()=>{const i=document.getElementById('slpw'),pw=i?i.value:'';if(i)i.value='';const P=pst(SL);if(!pw){P.pwerr='Type your password.';render();return}
  sapi('POST','auth/confirm',{password:pw,purpose:'Salary slip'}).then(()=>{SLU=Date.now()+600000;P.ask=0;P.pwerr='';render()},e=>{P.pwerr=e.message||'The password is wrong.';render()})};
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='slpw'){e.preventDefault();ACT.slopen()}});
 const _go56s=go;go=function(r){if(r!==SL)SLU=0;return _go56s.apply(this,arguments)}}

/* ---------- English only (the user, 04-12-2026): menus, titles, columns and form labels have no Indonesian words;
   the data that users type (master names, examples of data) stay as they are. Legal names stay (PPh 21, BPJS Kesehatan, PTKP). ---------- */
{const ren=(r,l,ti)=>{const n=IDX_R[r];if(n)n.l=l;if(CFG[r])CFG[r].ti=ti||l};
 [['/pph_pesangon','PPh 21 Severance'],['/rpt_upah','Wage Recap & Detail'],['/rpt_nonupah','Non-Wage Recap & Detail'],['/rpt_pph_rekap','PPh 21 Recap'],
  ['/rpt_jamsostek','BPJS TK (Jamsostek) Recap'],['/rpt_astek','BPJS TK Programme Recap'],['/rpt_bpjs_kes','BPJS Kesehatan Recap'],['/ess_mass_leave','Mass Leave'],
  ['/dinas_target_access','Business Trip Special Access'],['/golongan','Job Level Group']].forEach(([r,l])=>ren(r,l));
 if(CFG['/golongan'])Object.assign(CFG['/golongan'],{add:'Add Job Level Group',q:'Search job level group...'});
 if(CFG['/dinas_target_access'])CFG['/dinas_target_access'].add='Add Business Trip Special Access';
 if(CFG['/pph_pajak'])CFG['/pph_pajak'].add='Add Tax Bracket';
 Object.assign(EN,{'Kode Lokasi Grup':'Location Group Code','Kode Grup Bisnis':'Business Group Code','Kode Grup Komponen Gaji':'Salary Item Group Code','Lokasi Grup Code':'Location Group Code','Grup Bisnis Code':'Business Group Code','Grup Komponen Gaji Code':'Salary Item Group Code','kode':'Code',
  'Is Cuti Tidak Dibayar':'Is Unpaid Leave','Is Claim Dinas':'Is Business Trip Claim','Is Izin Time':'Is Permit by Hours','Dinas':'Business Trip','Terminasi Code':'Termination Code',
  'Penghasilan Bruto':'Gross Income','Keterangan':'Remarks','Kompetensi':'Competency','Keterangan Target':'Target Remarks','Tgl Dokumen':'Document Date',
  'PPh Pesangon':'PPh 21 Severance','Add PPh Pajak':'Add Tax Bracket','Add Golongan':'Add Job Level Group','Search golongan...':'Search job level group...'});
 /* the Report Center lists the same names */
 const NM={'/rpt_upah':'Wage Recap & Detail','/rpt_nonupah':'Non-Wage Recap & Detail','/rpt_pph_rekap':'PPh 21 Recap','/rpt_jamsostek':'BPJS TK (Jamsostek) Recap','/rpt_astek':'BPJS TK Programme Recap','/rpt_bpjs_kes':'BPJS Kesehatan Recap'};
 RCAT.forEach(c=>c.items.forEach(i=>{if(NM[i[1]])i[0]=NM[i[1]]}))}
/* the headings of the recap screens (the Excel files keep the titles of the old payroll for comparison) */
EN['Cari NIK...']='Search employee ID...';
{const _p=page;page=function(){const h=_p.apply(this,arguments);if(typeof h!=='string'||!/(Rekap|REKAP) /.test(h))return h;
 return h.replace(/<b>Rekap PPh21 ([^<]*?) Periode /g,'<b>PPh 21 Recap $1 Period ').replace(/<b>REKAP JAMSOSTEK ([^<]*?) Periode /g,'<b>BPJS TK (JAMSOSTEK) RECAP $1 PERIOD ').replace('<b>REKAP ASTEK ','<b>BPJS TK PROGRAMME RECAP ').replace('<b>Rekap Pembayaran BPJS Kesehatan','<b>BPJS Kesehatan Payment Recap')}}

/* ---------- Approval of setups (the user, 04-12-2026) ----------
   C&B Diary, Variable Allowance Rate (Exceptions) and THR Setup: Save → Approve → Post, or Save → Approve when the Payroll Policy
   says "Post on approval". Payroll uses only Active (posted) records. */
{const pg=(POLPAGES||[]).find(p=>(p.tabs||[]).some(t=>typeof t.f==='string'&&t.f.includes('#post_sk:'))),t=pg&&pg.tabs.find(t=>typeof t.f==='string'&&t.f.includes('#post_sk:'));
 if(t&&!t.f.includes('#post_cnb:'))t.f+='|C&B Diary#post_cnb:sel=Approve then Post,Post on approval|Variable Allowance Rate (Exceptions)#post_tpx:sel=Approve then Post,Post on approval|THR Setup#post_thr:sel=Approve then Post,Post on approval';
 const AP={post:{Open:['Approved','Canceled'],Approved:['Active','Open'],Active:['Approved','Inactive'],Inactive:['Active']},approve:{Open:['Active','Canceled'],Approved:['Active','Open'],Active:['Open','Inactive'],Inactive:['Active']}};
 const BT={post:{'Open>Approved':['Approve','Approve'],'Open>Canceled':['Cancel','Edit'],'Approved>Active':['Post','Post'],'Approved>Open':['Unapprove','Approve'],'Active>Approved':['Unpost','Unpost'],'Active>Inactive':['Make inactive','Delete'],'Inactive>Active':['Make active','Edit']},
  approve:{'Open>Active':['Approve','Approve'],'Open>Canceled':['Cancel','Edit'],'Approved>Active':['Post','Post'],'Approved>Open':['Unapprove','Approve'],'Active>Open':['Unapprove','Approve'],'Active>Inactive':['Make inactive','Delete'],'Inactive>Active':['Make active','Edit']}};
 const _x=xModule;xModule=function(r){const m=XMOD[r];if(!m||!m.approval)return _x.apply(this,arguments);
  const h=_x.apply(this,arguments),P=xp(r),M=m.approval;if(typeof h!=='string'||!P.rows)return h;
  /* the buttons of each row follow the flow of the policy */
  let out=h.replace('<option>Active</option><option>Inactive</option>',['Open','Approved','Active','Inactive','Canceled'].map(x=>'<option'+(P.f===x?' selected':'')+'>'+x+'</option>').join('')).replace(/<option selected>(Active|Inactive)<\/option><option>(Active|Inactive)<\/option>/,'');
  P.rows.forEach(x=>{const re=new RegExp('<button[^>]*data-act="(?:xmst|xmedit)"[^>]*data-id="'+x.id+'(?:\|[A-Za-z]+)?"[^>]*>[\s\S]*?</button>','g');
   const btn=(m.buttons.includes('Edit')&&x.status==='Open'?B('Edit','xmedit',{sm:1,id:x.id,r}):'')+(AP[M][x.status]||[]).map(s=>{const b=BT[M][x.status+'>'+s];return b&&m.buttons.includes(b[1])?B(b[0],'xmst',{sm:1,id:x.id+'|'+s,r}):''}).join('');
   let first=true;out=out.replace(re,()=>{if(first){first=false;return btn}return ''})});
  return out.replace(/(<h1[^>]*>[^<]*<\/h1>)/,'$1')}}


/* ---------- Recruitment and ESS come from the applications of the colleague of the user (the user, 05-12-2026) ----------
   The recruitment menus and the ESS menus (shift, attendance setup, medical, business trip, mass leave) of HRIS are hidden.
   Leave Administration, Upload Attendance and payroll stay: the approved requests of ESS come into HRIS (docs/ESS-REKRUTMEN-PETA.md).
   Hidden, not deleted: the pages and their data stay for the history.
   Changed the same day (the user): HR works only in the screens and login of 3200; of the colleague's recruitment only the candidate
   portal stays. So the recruitment setup shows again; the recruitment activities stay hidden until each is connected to the portal data. */
{const RSET=r=>/^\/(recruitment_config\/|recruitment_form(_template)?$)/.test(r);
 // Business Trip is made again on the ESS data, as in the old HRIS app (the user, 09-12-2026): each screen shows once it is done (98-…)
 const BTON=r=>/^\/(ess_dinas_(trip_type|route_type|request_type|media|metode_pembayaran|kelas_maskapai|room_type)|ess_expense|ess_hotel(_stars)?|ess_transport_(type|location_type|location|operator)|ess_dinas_dashboard|ess_dinas_purchase_report|ess_dinas_reservation|ess_transport_accommodation|ess_mobil_pool|ess_mobil_pool_request|dinas_target_access|dinas_golden_ticket)$/.test(r);
 /* Medical as in the old HRIS app (102-104, the user 10-12-2026) */
 const TIMEON=r=>/^\/ess_(shift|activity|attendance_correction_setting|mass_leave)$/.test(r);
 const MEDON=r=>/^\/(ess_medical_(dashboard|request|claim|recap|template|template_assignment|type|plafon)|ess_kelas_kamar|generate_medical|log_generate_medical)$/.test(r);
 const OFF=r=>(/^\/(recruitment|ess_|dinas_)/.test(r)&&!RSET(r)&&!BTON(r)&&!MEDON(r)&&!TIMEON(r))||['/guide_medical'].includes(r);
 Object.keys(IDX_R).forEach(r=>{if(OFF(r))IDX_R[r].hid=1});
 RCAT.forEach(c=>{c.items=c.items.filter(i=>!OFF(i[1]))});
 for(let i=XNEW.length-1;i>=0;i--)if(OFF(XNEW[i]))XNEW.splice(i,1)}

/* ---------- Salary by Criteria: upload (the user, 05-12-2026) ----------
   One row per combination: Salary Item code, Criteria (e.g. "Location + Job Level"), Start Date (for a new item), Value 1..3 (code or name of the
   master, in the order of the criteria), Amount, Effective From (optional). Rows of one item form one Salary by Criteria. A new amount of a
   combination with an Effective From keeps the old amount until the day before (history), as Revision Date on the screen does.
   All rows are checked first; when one is wrong nothing is saved. */
{const KGX='/kriteria_gaji';
 /* the columns follow the form of Salary by Criteria (the setting: start, end, location by, schedule, salary decision, Follows PCN,
  * Schedule Interval, prorate, status; the amounts: one value per criterion, at most 4). The file is read by the column titles, so a
  * file of the earlier template (three values, dates as YYYY-MM-DD) is still read. Dates as dd-mm-yyyy, as every other template. */
 const KC=[['code','Salary Item Code (*)'],['crit','Criteria (e.g. Location + Job Level)'],['v1','Value 1 (Code) (*)'],['v2','Value 2 (Code)'],['v3','Value 3 (Code)'],['v4','Value 4 (Code)'],['amt','Amount (number) (*)'],['ef','Effective From (dd-mm-yyyy)'],
  ['sd','Start Date (dd-mm-yyyy)'],['ed','End Date (dd-mm-yyyy)'],['lb','Location by (Work Location/Payroll Location)'],['jd','Paid by Salary by Schedule (Yes/No)'],['ds','Paid from Salary Decision (Yes/No)'],['pcn','Follows PCN (Yes/No)'],['ji','Schedule Interval (first;every)'],['pr','Prorate (Yes/No)'],['st','Status (Active/Inactive)']];
 const kgT=h=>String(h==null?'':h).replace(/\*/g,'').replace(/\(.*$/,'').trim().toLowerCase(),KT=new Map(KC.map(c=>[kgT(c[1]),c[0]]));
 const kgItems=()=>refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&/criteria/i.test(k.metode||''));
 const _pg=page;page=function(){const h=_pg.apply(this,arguments);if(S.v!==KGX||typeof h!=='string'||!h.includes('data-act="kgnew"'))return h;
  return h.replace(/(<button[^>]*data-act="kgnew")/,B('Template','kgxtpl',{i:'dl'})+'<label class="btn" style="position:relative">'+ic('upload',14)+'Upload Excel<input type="file" accept=".xlsx" data-chg="kgxup" style="position:absolute;width:1px;height:1px;opacity:0"></label>$1')};
 ACT.kgxtpl=()=>{const head=KC.map(c=>c[1]),codes=[['Code lists for Salary by Criteria','',''],['One row per combination. Rows of one Salary Item Code form one Salary by Criteria. Value 1..4 = code (or name) of the master, in the order of the criteria.','',''],
   ['Criteria, Start Date and the settings are needed for a new item; for an item that exists an empty setting keeps the current value. Dates as dd-mm-yyyy (e.g. 01-01-2027).','',''],['','',''],['Salary Item Code','Code','Name']],bold=[0,4];
  kgItems().forEach(k=>codes.push(['',k.kode,k.nama||'']));codes.push(['','',''],['Criteria (max. 4, joined with +)','Criterion','Master']);bold.push(codes.length-1);KRIT37.forEach(k=>codes.push(['',k[0],en((CFG[k[2]]||{}).ti||k[2]||'')]));
  saveXlsx('Salary by Criteria template',xlsxBuild([{name:'Salary by Criteria',rows:[head],opt:{head:1,freeze:1,textCols:[0,1,2,3,4,5,7,8,9,14],widths:head.map(h=>Math.min(40,Math.max(14,h.length+2)))}},{name:'Code list',rows:codes,opt:{bold,widths:[34,22,44]}}]))};
 const day=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
 const dt=v=>{const s=String(v||'').trim();if(!s)return '';if(/^\d{4}-\d\d-\d\d$/.test(s))return s;const m=s.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(m)return m[3]+'-'+m[2]+'-'+m[1];const n=+s;return n>20000&&n<80000?new Date(Date.UTC(1899,11,30)+n*864e5).toISOString().slice(0,10):null};
 const one=(v,L)=>{if(v==='')return '';const x=L.find(o=>o.toLowerCase()===v.toLowerCase());return x||null};
 CHG.kgxup=async el=>{const f=el.files&&el.files[0];el.value='';if(!f)return;let rows;try{rows=await xlsxRead(await f.arrayBuffer())}catch(e){toast('This file cannot be read: '+e.message);return}
  const H=((rows||[])[0]||[]).map(kgT),at={},bad=[];H.forEach((h,i)=>{if(!h)return;const k=KT.get(h);if(!k)bad.push('Column “'+rows[0][i]+'” is not in the template. Download the Template again.');else if(at[k]==null)at[k]=i});
  ['code','v1','amt'].forEach(k=>{if(at[k]==null)bad.push('Column “'+upMk(KC.find(c=>c[0]===k)[1])+'” is missing. Download the Template again.')});if(bad.length){srvInfo('Not uploaded',bad);return}
  const R=(rows||[]).slice(1).map(a=>{const o={};KC.forEach(([k])=>{o[k]=at[k]==null?'':String(a[at[k]]==null?'':a[at[k]]).trim()});return o}).filter(o=>KC.some(([k])=>o[k]!==''));if(!R.length){toast('The file has no rows.');return}
  const by={},all=refRows('/komponen_gaji');
  R.forEach((a,i)=>{const n=i+2,code=a.code,k=all.find(x=>String(x.kode)===code);if(!k){bad.push('Row '+n+': salary item '+(code||'(empty)')+' is not in Salary Item.');return}
   if(!/criteria/i.test(k.metode||''))bad.push('Row '+n+': '+code+' has the method '+(k.metode||'(empty)')+', not Items by Criteria.');
   const old=(DB[KGX]||[]).find(r=>r.kode===code&&r.aktif!=='Inactive'),defs=a.crit?kgDefs(a.crit):by[code]?by[code].defs:kgDefs((old&&old.kriteria)||'');
   if(!defs.length){bad.push('Row '+n+': write the criteria, e.g. Location + Job Level.');return}
   if(kgLabels(a.crit||'').length>4){bad.push('Row '+n+': at most 4 criteria.');return}
   if(a.crit&&kgLabels(a.crit).length!==defs.length){bad.push('Row '+n+': a criterion of “'+a.crit+'” is not known. Use the names of the Code list.');return}
   if(by[code]&&by[code].defs.map(d=>d[0]).join('+')!==defs.map(d=>d[0]).join('+')){bad.push('Row '+n+': '+code+' has other criteria in an earlier row.');return}
   if(old&&kgDefs(old.kriteria).map(d=>d[0]).join('+')!==defs.map(d=>d[0]).join('+')){bad.push('Row '+n+': '+code+' already uses the criteria '+kgDefs(old.kriteria).map(d=>d[0]).join(' + ')+'.');return}
   const v=defs.map((d,j)=>{const raw=a['v'+(j+1)]||'',m=refRows(d[2]).find(x=>String(x[rk(d[2])])===raw||String(x[rn(d[2])]||x.nama||'').toLowerCase()===raw.toLowerCase());if(!m)bad.push('Row '+n+': '+d[0]+' “'+raw+'” is not in the master.');return m?String(m[rk(d[2])]):''});
   defs.length<4&&['v1','v2','v3','v4'].slice(defs.length).forEach(c=>{if(a[c])bad.push('Row '+n+': '+code+' has '+defs.length+' criteria, so leave '+KC.find(z=>z[0]===c)[1].replace(/ \(.*$/,'')+' empty.')});
   const amt=+(typeof moneyPaste==='function'?moneyPaste(a.amt):String(a.amt).replace(/[^0-9.-]/g,''));if(a.amt===''||!(amt>=0)||String(a.amt).replace(/[\d.,\s-]/g,'')!=='')bad.push('Row '+n+': fill the amount as a number.');
   const ef=dt(a.ef);if(ef===null)bad.push('Row '+n+': the Effective From “'+a.ef+'” is not dd-mm-yyyy.');
   /* the setting, as in the form: one value per item, an empty cell keeps the current value (or the default of a new item) */
   const set={},sv=(f,v,msg)=>{if(v==null){bad.push('Row '+n+': '+msg);return}if(v!=='')set[f]=v};
   sv('start_date',dt(a.sd),'the Start Date “'+a.sd+'” is not dd-mm-yyyy.');sv('end_date',dt(a.ed),'the End Date “'+a.ed+'” is not dd-mm-yyyy.');
   sv('lokasi_dasar',one(a.lb,['Work Location','Payroll Location']),'Location by: use Work Location or Payroll Location.');sv('jadwal',one(a.jd,['Yes','No']),'Paid by Salary by Schedule: use Yes or No.');
   sv('dari_sk',one(a.ds,['Yes','No']),'Paid from Salary Decision: use Yes or No.');sv('pcn',one(a.pcn,['Yes','No']),'Follows PCN: use Yes or No.');
   sv('jadwal_interval',!a.ji||/^\d{1,3}(;\d{1,3})?$/.test(a.ji)?a.ji:null,'Schedule Interval: months as first;every, e.g. 36;24.');sv('prorate',one(a.pr,['Yes','No']),'Prorate: use Yes or No.');sv('aktif',one(a.st,['Active','Inactive']),'Status: use Active or Inactive.');
   const g=by[code]||(by[code]={code,old,defs,set:{},rows:[]});
   Object.keys(set).forEach(f=>{if(g.set[f]!=null&&g.set[f]!==set[f])bad.push('Row '+n+': '+code+' has another '+({start_date:'Start Date',end_date:'End Date',lokasi_dasar:'Location by',jadwal:'Paid by Salary by Schedule',dari_sk:'Paid from Salary Decision',pcn:'Follows PCN',jadwal_interval:'Schedule Interval',prorate:'Prorate',aktif:'Status'}[f]||f)+' in an earlier row ('+g.set[f]+'). One value per item.');else g.set[f]=set[f]});
   if(g.rows.some(x=>kgKey(x.v)===kgKey(v)))bad.push('Row '+n+': this combination is twice in the file.');g.rows.push({v,amt,ef:ef||''})});
  Object.values(by).forEach(g=>{const s=Object.assign({start_date:'',end_date:''},g.old?{start_date:g.old.start_date,end_date:g.old.end_date||''}:{},g.set);
   if(!g.old&&!g.set.start_date)bad.push(g.code+': a new item needs the Start Date.');if(s.end_date&&s.start_date&&s.end_date<s.start_date)bad.push(g.code+': the End Date is before the Start Date.');
   if(!g.old&&(DB[KGX]||[]).some(x=>x.kode===g.code&&x.aktif!=='Inactive'&&x.start_date===s.start_date))bad.push(g.code+': this salary item already has a setting starting on that date.')});
  if(bad.length){srvInfo('Not uploaded: '+bad.length+' problem(s)',bad.slice(0,40));return}
  const G=Object.values(by);openModal({k:'confirm',t:'Upload '+R.length+' amount(s) for '+G.length+' salary item(s)?',b:G.map(g=>esc(g.code)+(g.old?' (update)':' (new)')+': '+g.rows.length+' combination(s)').join('<br>'),ok:'Upload',act:'kgxok',i:'upload'});XKGUP=G};
 let XKGUP=[];
 ACT.kgxok=()=>{S.modal=null;const R=DB[KGX]||(DB[KGX]=[]);
  XKGUP.forEach(g=>{let r=g.old;if(!r){r={id:R.reduce((a,x)=>Math.max(a,+x.id||0),0)+1,kode:g.code,komponen_gaji:nmOf('/komponen_gaji',g.code),kriteria:g.defs.map(d=>d[0]).join(' + '),start_date:'',end_date:'',lokasi_dasar:'Work Location',jadwal:'No',dari_sk:'No',pcn:'',jadwal_interval:'',prorate:'Yes',aktif:'Active',amounts:'[]',created_at:nowS(),created_by:meName()};R.push(r)}
   Object.assign(r,g.set);if(g.old)Object.assign(r,{updated_by:meName()});
   const A=kgAmounts(r.amounts),Hs=kgHist(r);
   g.rows.forEach(x=>{const k=kgKey(x.v),i=A.findIndex(y=>kgKey(y.v)===k);
    if(i<0){A.push(Object.assign({v:x.v,upah:x.amt},x.ef?{from:x.ef}:{}));return}
    const o=A[i];if(+o.upah===x.amt&&!x.ef)return;
    if(x.ef&&x.ef>(o.from||r.start_date)&&+o.upah!==x.amt){Hs.push({k,v:o.v,upah:o.upah,from:o.from||r.start_date,to:day(x.ef,-1),by:meName(),at:nowS()});A[i]={v:x.v,upah:x.amt,from:x.ef}}else A[i]=Object.assign({},o,{upah:x.amt})});
   r.amounts=JSON.stringify(A);if(Hs.length)r.hist=JSON.stringify(Hs);r.updated_at=nowS();if(CFG[KGX]&&CFG[KGX].calc)CFG[KGX].calc(r)});
  audit({action:'Upload',route:KGX,record:XKGUP.map(g=>g.code).join(', '),detail:XKGUP.reduce((a,g)=>a+g.rows.length,0)+' amount(s)'});XKGUP=[];save();render();toast('Uploaded. The amounts are saved on the server.')}}

/* ---------- View first, then Edit; Delete of what was never used (the user, 05-12-2026) ----------
   A click on a master record (Salary Item and every other master) only shows it; the form opens with the Edit button.
   Delete goes to the server, which refuses a record that was already used (make it Inactive then). */
{const _dh=drawerHtml;drawerHtml=function(){const D=S.drawer,c=D&&CFG[D.r];
  if(!D||!D.id||D.edit||D.err||D.vals||!SRV.ready||!SRV.cols[D.r]||SRV.types[D.r]||!c||c.pdc||c.tabs||c.ttabs)return _dh.apply(this,arguments);
  const r=rowOf(D.r,D.id);if(!r)return _dh.apply(this,arguments);
  const st=r.status||r.aktif,may=b=>xBtn(D.r,b);
  const body=(st?'<div class="row" style="margin-bottom:14px">'+chipFor(st)+'</div>':'')+'<dl class="kv">'+dcols(c).map(x=>'<dt>'+esc(x.l)+'</dt><dd>'+(dcell(c,x,r)||'<span class="mut">—</span>')+'</dd>').join('')+'</dl>';
  const foot=(!c.noadd&&may('Delete')?B('Delete','del',{d:1,i:'trash',r:D.r,id:r.id}):'')+'<span style="flex:1"></span>'+B('Close','close')+(may('Edit')?B('Edit','dedit',{p:1,i:'edit'}):'');
  return '<div class="ov r" data-close="1"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="dwt"><div class="dh"><div><div class="mut small">'+esc(en(c.ti))+'</div><h2 id="dwt" style="font-size:20px;font-weight:700;margin-top:2px">'+esc(en(r[c.C[0].k]||'Detail'))+'</h2></div><button class="icb" data-act="close" aria-label="Close">'+ic('x',18)+'</button></div><div class="db">'+body+'</div><div class="df">'+foot+'</div></aside></div>'};
 ACT.dedit=()=>{if(S.drawer){S.drawer.edit=true;render()}};
 const _dk=ACT.delok;ACT.delok=function(){const M=S.modal;if(!M||!SRV.ready||!SRV.cols[M.r]||SRV.types[M.r]||M.id==null)return _dk.apply(this,arguments);
  const route=M.r,x=rowOf(route,M.id);S.modal=null;if(!x){render();return}
  srvWork('Deleting…',async()=>{try{await sapi('POST','masters/'+x.id+'/delete',{version:x.__v})}catch(e){return ()=>srvInfo('Not deleted',[e.message])}
   await srvLoad(route);return ()=>{S.drawer=null;render();toast('Deleted.')}}).then(f=>f&&f())}}
/* module records: Delete for a list record never used, and for an Open record never approved */
ACT.xmdel=(id,b)=>openModal({k:'confirm',t:'Delete this record?',b:'Only a record that was never used can be deleted. A used record is made Inactive instead.',ok:'Delete',act:'xmdelok',id:b.dataset.r+'|'+id,d:1,i:'trash'});
ACT.xmdelok=id=>{const s=String(id),i=s.lastIndexOf('|'),r=s.slice(0,i),x=xp(r).rows.find(z=>String(z.id)===s.slice(i+1));if(!x)return;xDo(r,'Deleting…',()=>sapi('POST','modules/records/'+x.id+'/delete',{version:x.version}),()=>'The record is deleted.')};

/* ---------- Status (Active / Inactive) on every setup that other data uses (the user, 05-12-2026) ----------
   A used record is not deleted, only made Inactive, so these forms get the Status choice and the list shows it. */
['/trn_department','/trn_hari_libur','/detail_perusahaan','/trn_posisi','/pph_ter','/pinjaman_komponen_gaji','/org_room','/indirect_command'].forEach(r=>{const c=CFG[r];if(!c)return;c.stc=1;
 if(!(c.C||[]).some(x=>x.k==='status'))(c.C=c.C||[]).push({l:'Status',k:'status'});c._D=null});

/* ---------- Status filter on every master list (the user, 05-12-2026): at the top right, Active by default; Active / Inactive / All ---------- */
['/trn_department','/trn_hari_libur','/detail_perusahaan','/trn_posisi','/pph_ter','/pinjaman_komponen_gaji','/org_room','/indirect_command'].forEach(r=>{if(CFG[r])CFG[r].st=1});
{const two=c=>c&&c.st&&(!c.stv||c.stv==='Active,Inactive')&&!c.tabs&&!c.stabs;
 const _vl=vList;vList=function(route){const c=CFG[route];if(!two(c))return _vl.apply(this,arguments);const P=pst(route);if(P.f.__st===undefined)P.f.__st='Active';
  let h=_vl.apply(this,arguments);if(typeof h!=='string')return h;
  h=h.replace(/<select data-chg="fst"[^>]*>[\s\S]*?<\/select>/,'');
  const i=h.indexOf('<label class="sin">'),o=i<0?-1:h.lastIndexOf('<div class="row"',i);if(o<0)return h;
  // the end of the row of the search and the filters, then the status filter at the right
  let d=0,j=o;for(;j<h.length;j++){if(h.startsWith('<div',j))d++;else if(h.startsWith('</div>',j)){d--;if(!d){j+=6;break}}}
  return h.slice(0,j)+'<div class="row" style="gap:6px;margin-left:auto">'+xStSel('fst',route,P.f.__st)+'</div>'+h.slice(j)}}

/* Salary Items has its own view (V.si37): the same status filter on its item tabs, Active by default (the user, 05-12-2026) */
CHG.xsisf=el=>{pst('/komponen_gaji').sist=el.value};
if(V.si37){const _vl3=vList;vList=function(route){if(route!=='/komponen_gaji')return _vl3.apply(this,arguments);const P=pst(route);if((P.sik||'item')!=='item')return _vl3.apply(this,arguments);
 if(P.sist===undefined)P.sist='Active';const d0=DB['/komponen_gaji'];DB['/komponen_gaji']=P.sist?(d0||[]).filter(x=>(x.aktif||x.status||'Active')===P.sist).map(x=>Object.assign({},x,{aktif:'Active',status:undefined,_st:x.aktif||'Active'})):d0;
 let h;try{h=_vl3.apply(this,arguments)}finally{DB['/komponen_gaji']=d0}if(typeof h!=='string')return h;
 return h.replace('<div class="seg" style="margin-bottom:12px">','<div class="row" style="justify-content:flex-end;margin-bottom:8px">'+xStSel('xsisf',route,P.sist)+'</div><div class="seg" style="margin-bottom:12px">')}}

/* ---------- The bulk buttons of every connected transaction list go to the server (the user, 05-12-2026) ----------
   Approve, Post, Cancel, Unpost and Unapprove of the selected records (Posting / Unposting are the same words in Blue);
   before, a list without its own screen ended in "Not saved". Delete is handled above. */
{const BMAP={Approve:'Approve',Post:'Post',Posting:'Post',Cancel:'Cancel',Unpost:'Unpost',Unposting:'Unpost',Unapprove:'Unapprove'};
 const _db2=doBulk;doBulk=function(route,act,reason){const a=BMAP[act];if(!SRV.ready||!SRV.types[route]||!a||act==='Delete')return _db2.apply(this,arguments);
  S.modal=null;const ids=[...pst(route).sel].map(String);if(!ids.length){toast('Select the records first.','err');render();return}
  /* already confirmed in the bulk window; Unpost and Unapprove still ask for their reason */
  if((a==='Cancel'&&reason)||a==='Approve'||a==='Post')return trxDo(route,ids,a,reason);return trxAsk(route,ids,a)}}
/* Reject and Revise have no action on the server: a connected list does not show them (Cancel with a reason does the same) */
{const _vl4=vList;vList=function(route){const c=CFG[route];if(!c||!c.acts||!SRV.ready||!SRV.types[route]||!/Reject|Revise/.test(c.acts))return _vl4.apply(this,arguments);
 const a0=c.acts;c.acts=a0.split('|').filter(x=>x!=='Reject'&&x!=='Revise').join('|');try{return _vl4.apply(this,arguments)}finally{c.acts=a0}}}

/* ---------- THR Setup as Blue's allowance group (the user, 05-12-2026) ----------
   Components: one line per item, a formula of salary items (T01 = I01+I02+I16+I99), a rule (T04 = 2*I01) or Editable (B01 = Editable:
   the bonus uploaded in Other Income & Deduction of the month, paid here and not by the monthly payroll). Length of service: months=times.
   The old single-item fields stay for setups without components. */
{const c=CFG['/thr_setup'];if(c){addF('/thr_setup','Type#jenis:sel=THR,Bonus|Components#komponen:area|Length of Service#los|Reference Date (service counted from)#ref_date:sel=Join Date,Start Date|Minimum Days of Service#min_days:num|Max Days after Leaving (still paid)#term_days:num');
 const old={komponen:'Components (one per line: T01 = I01+I02+I16+I99 / T04 = 2 x I01 / B01 = Editable)',jenis:'Type',los:'Length of Service (months=times, e.g. 12=1; 60=2)',min_mos:'Minimum Service (months)',basis:'Base (old way, without Components)',kali:'Multiplier (old way)',kode_komponen_gaji:'Salary Item (old way)',add_code:'Additional Item (old way)',add_basis:'Additional Item Base (old way)',add_kali:'Additional Item Multiplier (old way)'};
 c.F.forEach(f=>{if(old[f.k])f.l=old[f.k]});c._D=null}}

/* Salary Item: "Calculated by another module" = Medical Claim (ESS): the HRD-approved medical claims of ESS paid back through the payroll,
   e.g. the item "Biaya Medical 2" that the user creates (the user, 05-12-2026) */
{const f=((CFG['/komponen_gaji']||{}).F||[]).find(x=>x.k==='sistem');if(f&&f.opts&&!f.opts.includes('Medical Claim (ESS)')){f.opts.push('Medical Claim (ESS)');f.arg=f.opts.join(',');CFG['/komponen_gaji']._D=null}}

/* ---------- Salary Analysis: choose the payroll first (Wage & Non-Wage, THR or Bonus), then Summary or Detail (the user, 05-12-2026) ----------
   THR and Bonus are told apart by the Type of the THR Setup (allowance group) of each row; a row without a setup counts as THR. */
{const SAR='/salary_analysis',_v=V.salan,_tr=thrRows;let SAK='';
 const kindOf=x=>{const g=String(x.nama_grup_tunjangan||'').toLowerCase(),s=(DB['/thr_setup']||[]).find(r=>[r.kode,r.nama,r.nama_thr].some(v=>v&&String(v).toLowerCase()===g));if(s&&s.jenis)return s.jenis==='Bonus'?'Bonus':'THR';return /bonus/i.test(String(x.nama_grup_tunjangan||'')+' '+String(x.thr_name||''))?'Bonus':'THR'};
 /* only the processes that have this kind, the newest first chosen */
 thrRows=function(P){if(!SAK)return _tr.apply(this,arguments);const ok=(DB.thr||[]).filter(r=>(r.rows||[]).some(x=>kindOf(x)===SAK)).map(r=>r.period).sort().reverse();
  if(!ok.length)return {runs:[],R:[]};if(!ok.includes(P.per))P.per=ok[0];const o=_tr.apply(this,arguments);o.runs=(o.runs||[]).filter(r=>ok.includes(r.period));if(o.R)o.R=o.R.filter(z=>kindOf(z.x)===SAK);return o};
 const KINDS=[['pay','Wage & Non-Wage (Upah & Non Upah)'],['thr','THR'],['bonus','Bonus']];
 const bar=P=>'<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="row small" style="gap:6px"><b>Payroll</b><select data-chg="sakind" aria-label="Payroll">'+KINDS.map(k=>'<option value="'+k[0]+'"'+(P.sak===k[0]?' selected':'')+'>'+k[1]+'</option>').join('')+'</select></label>'+
  '<div class="seg">'+[['sum','Summary'],['det','Detail']].map(t=>'<button class="'+((P.sav||'sum')===t[0]?'on':'')+'" data-act="saview" data-id="'+t[0]+'">'+t[1]+'</button>').join('')+'</div></div>';
 const thrSum=(lab)=>{const P2=pst('/thr_analysis'),{runs,run,R}=thrRows(P2);if(!runs.length)return ph('Salary Analysis','')+'<div class="card empty">No '+lab+' process yet. Run it in Payroll › THR & Bonus.</div>';
  const g={},T={n:0,inc:0,pph:0,thp:0};R.forEach(z=>{const k=(z.x.nama_perusahaan||z.e.kode_perusahaan||'-')+'|'+(z.x.nama_lokasi_payroll||'-')+'|'+z.name,o=g[k]||(g[k]={n:0,inc:0,pph:0,thp:0});[o,T].forEach(a=>{a.n++;a.inc+=z.inc;a.pph+=z.pph;a.thp+=z.thp})});
  const num=v=>'<td class="r num">'+rpN(v)+'</td>';
  return ph('Salary Analysis',lab+' summary per company, payroll location and '+lab+' name of one process.')+
   '<div class="card tbar" style="gap:10px;margin-bottom:12px"><select data-chg="repf" data-r="/thr_analysis" data-k="per" aria-label="Process" style="width:auto">'+runs.map(r=>'<option value="'+r.period+'"'+(r.period===P2.per?' selected':'')+'>'+lab+' '+perLabel(r.period)+'</option>').join('')+'</select><span class="mut small">'+R.length+' employee(s)</span></div>'+
   '<section class="card" style="overflow:hidden">'+xTable([['Company'],['Payroll Location'],[lab+' Name'],['Employees',1],['Income',1],['PPh 21',1],['THP',1]],
    Object.keys(g).sort().map(k=>{const [c,l,n]=k.split('|'),o=g[k];return '<tr><td>'+esc(c)+'</td><td>'+esc(l)+'</td><td>'+esc(n)+'</td><td class="r">'+o.n+'</td>'+num(o.inc)+num(o.pph)+num(o.thp)+'</tr>'})
    .concat(R.length?['<tr style="font-weight:700"><td colspan="3">Total</td><td class="r">'+T.n+'</td>'+num(T.inc)+num(T.pph)+num(T.thp)+'</tr>']:[]),'No '+lab+' in this process.')+'</section>'};
 const put=(h,b)=>{h=h.replace(/<div class="seg" style="margin-bottom:14px">[\s\S]*?<\/div>/,'');const i=h.search(/<section|<div class="card|<div class="grid/);return i>0?h.slice(0,i)+b+h.slice(i):b+h};
 V.salan=route=>{const P=pst(route);P.sak=P.sak||'pay';const view=P.sav||'sum',b=bar(P);
  if(P.sak==='pay'){SAK='';P.sat=view==='sum'?'sum':'det';return put(_v(route),b)}
  const lab=P.sak==='bonus'?'Bonus':'THR';SAK=lab;
  try{if(view==='sum')return put(thrSum(lab),b);P.sat='thr';return put(_v(route).replace(/THR per employee by religious holiday/,lab+' per employee'),b)}finally{SAK=''}};
 /* the Excel of THR/Bonus keeps the chosen kind */
 const _xl=ACT.thrxl;ACT.thrxl=function(){const P=pst(SAR);SAK=P.sak==='bonus'?'Bonus':P.sak==='thr'?'THR':'';try{return (typeof thrXlNew==='function'?thrXlNew:_xl).apply(this,arguments)}finally{SAK=''}};
 CHG.sakind=el=>{const P=pst(SAR);P.sak=el.value;render()};
 ACT.saview=id=>{pst(SAR).sav=id;render()}}
