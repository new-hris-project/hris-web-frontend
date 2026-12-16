/* ===== Recruitment: C&B Approval, made like the old recruitment app (the user, 09-12-2026) =====
   screen_cnb_approval.dart + screen_cnb_approval_detail.dart: VP HR approves a C&B proposal version payroll sent, or sends it back.
   Spec: recruitment-parity/specs/spec-cnb-approval.md. The screen is in English like the rest of HRIS (16-12-2026; the old app was in Indonesian). The user asked the detail to show,
   in the HRIS design: the C&B Proposal, the candidate, Internal Equity and the Basic Salary : Tunjangan Prestasi proportion (I01:I31). */
{const R='/recruitment_cnb_approval',enc=encodeURIComponent,K=window.RCNB;RECTODO.delete(R);
 /* icons the HRIS set lacks (only added when missing) */
 [['arrowLeft','<path d="M19 12H5m7 7-7-7 7-7"/>'],['chevronRight','<path d="m9 18 6-6-6-6"/>'],['external','<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'],
  ['undo','<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'],['grid','<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
  ['table','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>'],['user','<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],
  ['route','<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>']].forEach(([k,v])=>{if(!IC[k])IC[k]=v});
 const st=()=>{const P=xp(R);if(!P.tab){P.tab='submitted';P.q='';P.jml={}}return P};
 const N=v=>v==null||v===''||isNaN(+v)?null:+v,M=v=>K.money(v);
 const STL={submitted:['Waiting','#B45309'],approved:['Approved','#16A34A'],revision_requested:['Sent back','#DC2626']};
 const EMPTY={submitted:'No C&B proposal is waiting for approval.',approved:'No C&B proposal has been approved yet.',revision_requested:'No C&B proposal has been sent back.'};
 const HIS={kirim:['Sent to VP HR','#2563EB'],setujui:['Approved','#16A34A'],minta_revisi:['Revision requested','#DC2626'],setuju:['Candidate agreed','#16A34A'],nego:['Candidate negotiates','#4F46E5'],tolak:['Candidate declined','#DC2626']};
 const PRG={not_started:['Not Started','#64748B','○'],in_progress:['In Progress','#2563EB','◔'],passed:['Passed','#16A34A','✓'],failed:['Failed','#DC2626','✕']};
 const ini=n=>(String(n||'').trim()[0]||'?').toUpperCase();
 const av=(n,sz)=>'<span class="ca-av" style="width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.4)+'px">'+esc(ini(n))+'</span>';
 const sign=d=>d>=0?'+':'−',dot=a=>a.filter(x=>x!=null&&x!=='').join(' · ');
 {const s=document.createElement('style');s.textContent=
  '.ca-av{flex:none;border-radius:50%;display:grid;place-items:center;background:#2563EB1a;color:#2563EB;font-weight:700}'+
  '.ca-row{display:flex;gap:12px;align-items:center;width:100%;text-align:left;font:inherit;cursor:pointer;background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:12px 16px;margin-bottom:8px}.ca-row:hover{border-color:#93C5FD;box-shadow:0 2px 8px rgba(37,99,235,.08)}'+
  '.ca-row .m{flex:5;min-width:0}.ca-row .m b{display:block;font-size:13.5px;color:#0F172A}.ca-row .m span{display:block;font-size:12px;color:#64748B;margin-top:2px}.ca-row .m small{display:block;font-size:11px;color:#94A3B8;margin-top:3px}'+
  '.ca-row .t{flex:3;text-align:right}.ca-row .t span{display:block;font-size:11px;color:#64748B}.ca-row .t b{display:block;font-size:14.5px;color:#0F172A}.ca-row .t small{display:block;font-size:11px;font-weight:500}'+
  '.ca-top{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}.ca-top h1{font-size:20px;font-weight:700;margin:0;color:#0F172A}.ca-top p{font-size:12.5px;color:#64748B;margin:3px 0 0}'+
  '.ca-card{background:#fff;border:1px solid #E5E7EB;border-radius:14px;padding:18px;margin-bottom:16px}'+
  '.ca-kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:16px}@media(max-width:900px){.ca-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '.ca-kpi>div{border-radius:10px;padding:12px;background:#F8FAFC;border:1px solid #E5E7EB}.ca-kpi>div.hi{background:#2563EB0f;border-color:#2563EB4d}.ca-kpi span{display:block;font-size:11px;color:#64748B}.ca-kpi b{display:block;font-size:16px;color:#0F172A;margin-top:3px}.ca-kpi small{display:block;font-size:11px;font-weight:500;margin-top:2px}'+
  '.ca-note{padding:12px;border-radius:6px;border-left:3px solid;margin-top:10px}.ca-note b{display:block;font-size:11.5px;font-weight:600}.ca-note div{font-size:12.5px;color:#0F172A;margin-top:2px;white-space:pre-wrap}'+
  '.ca-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:4px;margin-bottom:12px}@media(max-width:760px){.ca-tabs{grid-template-columns:repeat(3,1fr)}}'+
  '.ca-tabs button{all:unset;cursor:pointer;display:flex;gap:6px;align-items:center;justify-content:center;border-radius:9px;padding:9px 6px;font-size:12.5px;font-weight:600;color:#0F172A;transition:background .15s}.ca-tabs button svg{color:#64748B}.ca-tabs button.on{background:#2563EB;color:#fff}.ca-tabs button.on svg{color:#fff}.ca-tabs button:focus-visible{outline:2px solid #2563EB;outline-offset:1px}'+
  '.ca-p{background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:16px;margin-bottom:12px}.ca-p h3{font-size:13px;font-weight:700;margin:0 0 10px}'+
  '.ca-info{display:flex;flex-wrap:wrap;gap:12px 16px}.ca-info>div{width:220px}.ca-info span{display:block;font-size:11px;color:#64748B}.ca-info b{font-size:12.5px;color:#0F172A;font-weight:600}'+
  '.ca-ln{display:flex;gap:10px;align-items:center;padding:6px;border-bottom:1px solid #F1F5F9}.ca-ln:last-child{border-bottom:0}.ca-ln code{font-size:10.5px;color:#64748B;background:#F8FAFC;border:1px solid #E5E7EB;border-radius:4px;padding:1px 5px}.ca-ln .n{flex:1;font-size:12.5px}.ca-ln .c{width:160px;text-align:right;font-size:11.5px;color:#64748B}.ca-ln .v{width:220px;text-align:right;font-size:13px;font-weight:700;display:flex;gap:8px;justify-content:flex-end;align-items:center}'+
  '.ca-tl{display:flex;gap:12px}.ca-tl i{flex:none;width:12px;display:flex;flex-direction:column;align-items:center;padding-top:3px}.ca-tl i:before{content:"";width:12px;height:12px;border-radius:50%;background:var(--c)}.ca-tl i:after{content:"";width:2px;flex:1;min-height:46px;background:#E5E7EB}.ca-tl:last-child i:after{display:none}.ca-tl div{padding-bottom:14px}'+
  '.ca-st{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #EEF2F7}.ca-st:last-child{border-bottom:0}'+
  '.ca-bar{position:sticky;bottom:0;z-index:5;display:flex;gap:8px;align-items:center;background:#fff;border-top:1px solid #E5E7EB;padding:12px 24px;margin:16px -24px -24px}';
  document.head.appendChild(s)}

 /* ---------- list (A1) ---------- */
 /* a failed load stays on the screen with Try again; render() must never start it again by itself (it called the server without end) */
 const errBox=(t,m,act)=>'<div class="banner" role="alert">'+ic('alert',18)+'<span><b>'+esc(t)+'</b> '+esc(m||'')+'</span></div><p style="margin:10px 0">'+B('Try again',act,{i:'refresh'})+'</p>';
 const load=()=>{const P=st(),me=P.rq=(P.rq||0)+1;P.busy=true;P.err='';
  return rpApi('GET','cnb-approvals?status='+enc(P.tab)+(P.q?'&search='+enc(P.q):'')).then(j=>{if(me!==P.rq)return;P.rows=j.data||[];P.jml=j.jumlah||{};P.ok=1},
   e=>{if(me===P.rq)P.err=e.message||'Something went wrong. Try again.'}).finally(()=>{if(me===P.rq){P.busy=false;if(S.v===R)render()}})};
 /* the list's change line: signed % after a − sign (quirk kept, §4.1) */
 const listChg=x=>{const c=N(x.thp_current),p=N(x.thp_proposal);if(c==null||p==null)return '<small style="color:#64748B">now '+M(c)+'</small>';
  const d=p-c;return '<small style="color:'+(d>=0?'#16A34A':'#DC2626')+'">'+sign(d)+M(Math.abs(d))+(c!==0?' ('+K.pct(d/c*100)+'%)':'')+' vs current</small>'};
 const when=x=>x.status==='submitted'||!x.status?'sent '+K.date(x.submitted_at,1)+' by '+(x.submitted_by_nama||x.submitted_by||'-'):
  ((STL[x.status]||[x.status])[0]).toLowerCase()+' '+K.date(x.decided_at,1)+' by '+(x.decided_by_nama||x.decided_by||'-');
 /* the menu opened again (another screen meanwhile, or a decision made elsewhere): the list and tab counts reload quietly, like BT-3 */
 let stale=0;window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#'+R))stale=1});
 const listPage=P=>{if(stale){stale=0;if((P.ok||P.err)&&!P.busy)load()}if(!P.ok&&!P.busy&&!P.err)load();
  const head='<div style="margin-bottom:12px"><h1 style="font-size:20px;font-weight:700;margin:0;color:#0F172A">C&amp;B Approval</h1><p style="font-size:12px;color:#64748B;margin:4px 0 0">C&amp;B proposals sent by payroll: VP HR approves them or asks for a revision</p></div>';
  const tabs=recTabs(P.tab,Object.keys(STL).map(k=>[k,STL[k][0],+(P.jml||{})[k]||0]),'catab');
  const search='<form data-sub="caq" style="display:flex;gap:6px;max-width:520px;margin:12px 0"><input name="q" type="search" maxlength="100" placeholder="Search candidate name or code..." value="'+esc(P.q||'')+'" aria-label="Search" style="flex:1"><button type="submit" class="btn sm" aria-label="Search">'+ic('srch',14)+'</button>'+(P.q?B('×','caq',{sm:1,id:''}):'')+'</form>';
  const rows=P.rows||[];
  const body=P.busy&&!rows.length?'<div class="card empty" role="status">Loading…</div>':P.err&&!rows.length?errBox('The C&B proposals could not be loaded.',P.err,'caref'):!rows.length?'<div class="card empty" style="font-size:13px;color:#64748B">'+EMPTY[P.tab]+'</div>':
   rows.map(x=>'<button type="button" class="ca-row" data-act="caopen" data-id="'+x.id+'">'+av(x.nama,40)+
    '<div class="m"><b>'+esc(x.nama||x.kode_candidate)+'  ·  v'+esc(x.versi)+'</b><span>'+esc(dot([x.posisi,x.perusahaan,(x.tanggal_bergabung||x.tanggal_berlaku)?'join '+K.date(x.tanggal_bergabung||x.tanggal_berlaku):'join date not set']))+'</span><small>'+esc(when(x))+'</small></div>'+
    '<div class="t"><span>Take home pay / month</span><b>'+M(x.thp_proposal)+'</b>'+listChg(x)+'</div>'+ic('chevronRight',16)+'</button>').join('');
  return head+tabs+search+(P.err&&rows.length?errBox('This list may be out of date.',P.err,'caref'):'')+body};
 ACT.caref=()=>{const P=st();if(P.busy)return;load();render()};
 ACT.catab=k=>{const P=st();if(P.tab===k)return;P.tab=k;P.rows=[];load();render()};
 ACT.caq=q=>{const P=st();P.q=String(q||'').trim();load();render()};
 SUB.caq=()=>{const q=document.querySelector('form[data-sub="caq"] [name=q]');ACT.caq(q?q.value:'')};
 ACT.caopen=(v,el)=>{const P=st(),id=+((el&&el.dataset.id)||v);P.det={id,tab:'sum'};D(id);render()};

 /* ---------- detail (A2) ---------- */
 const D=id=>{const P=st(),d=P.det;if(!d||d.id!==id)return;d.st='load';d.err='';
  rpApi('GET','cnb-approvals/'+id).then(j=>{if(P.det===d){d.x=j.data;d.st='ok';if(d.x&&d.x.kandidat)K.ieLoad(d.x.kandidat.kode)}},e=>{if(P.det===d){d.st='err';d.err=e.message;d.gone=e.status===404}}).finally(()=>{if(S.v===R)render()})};
 const back=()=>{const P=st();P.det=null;S.modal=null;load();render()};
 ACT.caback=back;
 ACT.cadref=()=>{const d=st().det;if(d&&d.st!=='load'){D(d.id);render()}};
 /* the detail's change: absolute % (§5.2) */
 const chg=(p,b,vs)=>{p=N(p);b=N(b);if(p==null||b==null)return '';const d=p-b;
  return '<small style="color:'+(p>=b?'#16A34A':'#DC2626')+'">'+sign(d)+M(Math.abs(d))+(b!==0?' ('+K.pct(Math.abs(d)/b*100)+'%)':'')+' vs '+vs+'</small>'};
 const note=(t,txt,c)=>'<div class="ca-note" style="background:'+c+'0f;border-color:'+c+'"><b style="color:'+c+'">'+esc(t)+'</b><div>'+esc(txt)+'</div></div>';
 const summary=x=>{const k=x.kandidat||{},s=x.sheet,mo=K.nettMonthly(s)||{},yr=K.nettYearly(s)||{},typed=N(k.thp_saat_ini)!=null,cur=typed?k.thp_saat_ini:mo.current; // QA B49: the take home pay the candidate typed; the sum of the current components only when it is empty
  const now=dot([k.posisi_saat_ini,k.perusahaan_saat_ini]).replace(' · ',' at ');
  return '<div class="ca-card"><div style="display:flex;gap:14px;align-items:center">'+av(k.nama||k.kode,48)+'<div style="min-width:0">'+
   '<div style="font-size:16px;font-weight:700;color:#0F172A">'+esc(k.posisi||'-')+'</div>'+
   '<div style="font-size:12.5px;color:#64748B">'+esc(dot([k.department,k.lokasi_fisik,k.tipe_karyawan]))+'</div>'+
   '<div style="font-size:12.5px;color:#64748B">'+esc(dot([k.perusahaan,k.tingkat_jabatan?'grade '+k.tingkat_jabatan:null,(k.tanggal_bergabung||k.tanggal_berlaku)?'join '+K.date(k.tanggal_bergabung||k.tanggal_berlaku):'join date not set']))+'</div>'+
   (now?'<div style="font-size:12px;color:#64748B">Now: '+esc(now)+'</div>':'')+'</div></div>'+
   '<div class="ca-kpi"><div><span>Current take home pay</span><b>'+M(cur)+'</b><small style="color:#64748B">'+(typed?'entered by the candidate':'sum of the current components')+'</small></div>'+
   '<div class="hi"><span>Proposed take home pay</span><b>'+M(mo.proposal)+'</b>'+chg(mo.proposal,cur,'current')+'</div>'+
   '<div><span>Candidate expectation</span><b>'+M(k.thp_diharapkan)+'</b>'+chg(mo.proposal,k.thp_diharapkan,'expectation')+'</div>'+
   '<div><span>Nett per year (proposal)</span><b>'+M(yr.proposal)+'</b>'+chg(yr.proposal,yr.current,'current')+'</div></div>'+
   (x.catatan_kirim?note('Payroll note · '+(x.submitted_by_nama||x.submitted_by||'-'),x.catatan_kirim,'#2563EB'):'')+
   (x.catatan_keputusan?note('VP HR note · '+(x.decided_by_nama||x.decided_by||'-'),x.catatan_keputusan,x.status==='approved'?'#16A34A':'#DC2626'):'')+'</div>'};
 const TABS=[['sum','Summary','grid'],['pro','Proposal','table'],['cand','Candidate','user'],['proc','Recruitment process','route'],['his','History','clock']];
 const info=(l,v)=>'<div><span>'+esc(l)+'</span><b>'+esc(v==null||v===''?'–':v)+'</b></div>';
 const tabSum=x=>{const k=x.kandidat||{},cur=x.current||[];
  const rows=K.i31((x.proposal||[]).filter(r=>(N(r.jumlah)||0)!==0).map(r=>Object.assign({code:r.kode_komponen_gaji},r)));
  const amt=c=>{const r=rows.find(z=>z.code===c);return r?r.jumlah:null},i01=amt('I01'),i31=amt('I31');
  return '<div class="ca-p"><h3>Calculation basis</h3><div class="ca-info">'+info('Company',k.perusahaan)+info('Payroll location',k.lokasi_payroll)+info('Job level',k.tingkat_jabatan)+
   info('Salary template',x.kode_template_gaji)+info('Join date',x.tanggal_berlaku?K.date(x.tanggal_berlaku):'-')+info('PTKP',x.kode_tipe_ptkp)+info('BPJS TK',x.kode_bpjs_tk)+info('BPJS Kesehatan',x.kode_bpjs_kes)+'</div></div>'+
   '<div class="ca-p"><h3 style="margin-bottom:4px">Offered components</h3><p style="font-size:11.5px;color:#64748B;margin:0 0 10px">The full breakdown (deductions, tax, benefits) is in the Proposal tab.</p>'+
   (!rows.length?'<span class="mut">–</span>':rows.map(r=>{const c=cur.find(z=>z.kode_komponen_gaji===r.code);
    return '<div class="ca-ln"><code>'+esc(r.code)+'</code><span class="n">'+esc((r.nama||r.code)+(r.periode==='tahunan'?' (per year)':''))+'</span><span class="c">now '+(c?M(c.jumlah):'–')+'</span><span class="v">'+K.prop(r.code,i01,i31,1)+M(r.jumlah)+'</span></div>'}).join(''))+'</div>'};
 const tabCand=x=>{const k=x.kandidat||{};
  return '<div class="ca-p" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;display:flex;flex-wrap:wrap;gap:6px 24px;font-size:12.5px">'+
   '<span>Email: '+esc(k.email||'-')+'</span><span>Phone: '+esc(k.no_hp||'-')+'</span><span>PTK: '+esc(k.kode_talent_request||'-')+'</span></div>'+(k.has_cv?B(ic('external',14)+' View CV','cacv',{sm:1}):'')+'</div>'};
 const tabProc=d=>{const x=d.x;if(!d.proc&&!d.pl&&!d.ptry){d.pl=1;d.perr='';rpApi('GET','candidates/'+enc(x.kandidat.kode)+'/process').then(j=>{d.proc=j.data||null},e=>{d.perr=e.message}).finally(()=>{d.pl=0;d.ptry=1;if(S.v===R)render()})}
  if(d.pl)return '<div class="ca-p" style="height:160px;display:grid;place-items:center" role="status">Loading…</div>';
  if(!d.proc)return '<div class="ca-p">'+errBox('The recruitment process could not be loaded.',d.perr,'caproc')+'</div>';
  const out=[];(d.proc.stages||[]).forEach((g,i)=>(g.steps||[]).forEach(s=>{const p=PRG[s.progress]||PRG.not_started;
   out.push('<div class="ca-st"><span style="width:18px;text-align:center;color:'+p[1]+';font-weight:700">'+p[2]+'</span><span style="width:40px;font-size:12px;color:#64748B">'+(g.no||i+1)+'.</span>'+
    '<b style="flex:1;font-size:13px">'+esc(recStepLabel(s.tahapan))+'</b>'+K.chip(p[0],p[1])+B(ic('external',13)+' View result','castep',{sm:1,id:s.tahapan})+'</div>')}));
  return '<div class="ca-p">'+(out.join('')||'<span class="mut">–</span>')+'</div>'};
 const tabHis=x=>{const h=x.riwayat||[];if(!h.length)return '<div class="ca-p mut">No history yet.</div>';
  return '<div class="ca-p">'+h.map(r=>{const l=HIS[r.aksi]||[r.aksi,'#2563EB'];
   return '<div class="ca-tl" style="--c:'+l[1]+'"><i></i><div><b style="font-size:13px">'+esc(l[0]+' · '+(r.nama||r.nik||'-'))+'</b><div style="font-size:11.5px;color:#64748B">'+esc(K.date(r.created_at,1))+'</div>'+
    (r.catatan?'<div style="font-size:12.5px;margin-top:2px;white-space:pre-wrap">'+esc(r.catatan)+'</div>':'')+'</div></div>'}).join('')+'</div>'};
 const detailPage=P=>{const d=P.det;
  if(d.st==='load'&&!d.x)return '<div class="card empty" role="status">Loading…</div>';
  if(d.st==='err'||!d.x)return (d.err&&!d.gone?errBox('The C&B proposal could not be loaded.',d.err,'cadref'):'<div class="card empty">C&amp;B proposal not found.</div>')+'<p style="margin:10px 0">'+B(ic('arrowLeft',14)+' Back to the list','caback')+'</p>';
  const x=d.x,k=x.kandidat||{},sl=x.status==='submitted'?['Waiting for VP HR','#B45309']:STL[x.status]||[x.status,'#2563EB'];
  const top='<div class="ca-top">'+B(ic('arrowLeft',16),'caback',{sm:1}).replace('<button','<button title="Back" aria-label="Back"')+
   '<div style="flex:1;min-width:0"><h1>C&amp;B Approval · '+esc(k.nama||k.kode)+'</h1><p>'+esc(k.kode)+' · C&amp;B proposal v'+esc(x.versi)+'</p></div>'+K.chip(sl[0],sl[1])+'</div>';
  const tabs='<div class="ca-tabs" role="tablist">'+TABS.map(t=>'<button type="button" role="tab" aria-selected="'+(d.tab===t[0])+'" class="'+(d.tab===t[0]?'on':'')+'" data-act="catb" data-id="'+t[0]+'">'+ic(t[2],16)+t[1]+'</button>').join('')+'</div>';
  const body=d.tab==='pro'?(x.sheet?K.sheetView(x.sheet,{benefits:x.benefits,en:1}):'<div class="ca-p mut">No saved sheet yet.</div>'):d.tab==='cand'?tabCand(x):d.tab==='proc'?tabProc(d):d.tab==='his'?tabHis(x):tabSum(x);
  const bar=x.boleh_memutuskan?'<div class="ca-bar"><span style="flex:1;font-size:12.5px;color:#64748B">Check the summary and the proposal, then decide.</span>'+
   B(ic('undo',14)+' Request revision','carev').replace('class="btn','style="color:#DC2626;border-color:#FCA5A5" class="btn')+
   B(ic('check',14)+' Approve','caok',{p:1}).replace('class="btn p"','class="btn p" style="background:#16A34A;border-color:#16A34A"')+'</div>':'';
  return '<div style="max-width:1180px;margin:0 auto">'+top+summary(x)+K.ieCard(k.kode,()=>{if(S.v===R)render()},1)+'<div style="height:16px"></div>'+tabs+body+bar+'</div>'};
 ACT.catb=(v,el)=>{const d=st().det;if(d){d.tab=(el&&el.dataset.id)||v;render()}};
 ACT.caproc=()=>{const d=st().det;if(d&&!d.pl){d.ptry=0;render()}};
 ACT.cacv=()=>{const d=st().det;if(d&&d.x)srvWork('Opening the CV…',async()=>{try{await recDownload('candidates/'+enc(d.x.kandidat.kode)+'/cv','CV-'+d.x.kandidat.kode+'.pdf')}catch(e){toast(esc(e.message),'err')}})};
 ACT.castep=t=>{const d=st().det;if(d&&d.x&&window.recOpenCandidate)window.recOpenCandidate(d.x.kandidat.kode,t)};
 /* the decision (A3/A4): note dialog, then a second confirmation; success → back to the list */
 const decide=(rev)=>{const d=st().det;if(!d||!d.x||!d.x.boleh_memutuskan)return;const id=d.x.id;
  const go=note=>rpApi('POST','cnb-approvals/'+id+(rev?'/revise':'/approve'),{catatan:note&&note.trim()?note.trim():null}),after=()=>back();
  K.note(rev?{en:1,t:'Request revision',msg:'The proposal goes back to payroll for a new version.',icon:'undo',color:'#B45309',action:'Send back to payroll',hint:'Write what payroll has to change.',noteReq:true,
    confirm:{t:'Send back to payroll?',msg:'Payroll will make a new version from your note.'},go,after}:
   {en:1,t:'Approve C&B proposal',msg:'This proposal becomes the basis of the candidate\'s offering letter.',icon:'check',color:'#16A34A',action:'Approve',hint:'Add a note for payroll if needed.',
    confirm:{t:'Approve this proposal?',msg:'Once approved, this proposal is used for the candidate\'s offering letter and can no longer be changed.'},go,after})};
 ACT.carev=()=>decide(true);ACT.caok=()=>decide(false);

 RPX[R]=r=>{const P=st();return P.det?detailPage(P):listPage(P)};
}
