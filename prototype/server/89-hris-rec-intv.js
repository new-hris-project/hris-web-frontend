/* ===== Recruitment Process: Interview and Psychotest, made like the old recruitment app (the user, 09-12-2026) =====
   section_interview, dialog_form_interview, dialog_interview_report_roles, screen_interview_form, section_psikotes of the old app.
   Spec: recruitment-parity/specs/spec-process-B-interview-psy.md. The psikotes password is never shown: the portal e-mails it. */
{const X=RPROC,enc=encodeURIComponent,{tag,rD,full}=X;
 const can=k=>recCan('recruitment_process.'+k);
 const G='#16A34A',BL='#2563EB',BD='#1E3A8A',IN='#4F46E5',RD='#DC2626',AM='#B45309',MU='#64748B';
 const api=v=>v?String(v).replace('T',' ').slice(0,16)+':00':null;   // datetime-local → API
 const dtl=v=>v?String(v).slice(0,16).replace(' ','T'):'';          // API → datetime-local
 const kv=(l,v)=>'<div style="display:flex;gap:10px;margin:3px 0;font-size:13px"><span class="mut" style="width:130px;flex:none">'+esc(l)+'</span><span style="flex:1;min-width:0">'+v+'</span></div>';
 const box=(t,c,bg)=>'<div class="rp-box" style="background:'+(bg||'#EFF6FF')+';color:'+(c||'#1D4ED8')+';margin:8px 0">'+t+'</div>';
 {const st=document.createElement('style');st.textContent=
  '.iv-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}@media(max-width:900px){.iv-2{grid-template-columns:1fr}}'+
  '.iv-fc{border:1px solid var(--line);border-radius:10px;padding:10px 12px}.iv-fc.ok{background:#F0FDF4;border-color:#BBF7D0}'+
  '.iv-chip{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:3px 6px 3px 10px;font-size:12px;margin:3px 4px 0 0}.iv-chip button{all:unset;cursor:pointer;color:#DC2626;padding:0 4px}'+
  '.iv-mode{display:flex;gap:8px;margin:6px 0 10px}.iv-mode button{flex:1;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);cursor:pointer;font:inherit}.iv-mode button.on{border:1.5px solid #2563EB;background:#EFF6FF;color:#1E3A8A;font-weight:600}'+
  '.iv-sheet{max-width:1080px;margin:0 auto;background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:22px 24px}'+
  '.iv-tb{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px}.iv-tb th{background:#131730;color:#fff;text-align:left;padding:8px 10px;font-size:11.5px;letter-spacing:.3px}.iv-tb td{padding:10px;vertical-align:top;border-bottom:1px solid var(--line)}.iv-tb tr:nth-child(even) td{background:#F8FAFC}'+
  '.iv-sc{display:flex;gap:4px;flex-wrap:wrap}.iv-sc button{width:40px;height:40px;border-radius:8px;border:1px solid var(--line);background:#fff;cursor:pointer;font:inherit;font-weight:600}.iv-sc button:disabled{cursor:default;opacity:.7}'+
  '.iv-rk{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:8px}.iv-rk button{text-align:left;padding:12px;border-radius:10px;border:1px solid var(--line);background:#fff;cursor:pointer;font:inherit}.iv-rk button:disabled{cursor:default}'+
  '.iv-bar{position:sticky;bottom:0;display:flex;gap:10px;align-items:center;background:var(--card,#fff);border:1px solid var(--line);border-radius:12px 12px 0 0;padding:10px 16px;margin-top:14px}'+
  '.pk-t{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.pk-t>div{width:220px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:12.5px}.pk-t>div.ok{background:#F0FDF4;border-color:#BBF7D0}'+
  '.pk-pick{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}.pk-pick button{width:150px;text-align:left;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:#fff;cursor:pointer;font:inherit}.pk-pick button.on{border-color:#2563EB;background:#EFF6FF;font-weight:600}'+
  '.pk-menu{position:relative;display:inline-block}.pk-menu>summary{list-style:none;cursor:pointer;padding:4px 10px;border:1px solid var(--line);border-radius:8px}.pk-menu>summary::-webkit-details-marker{display:none}'+
  '.pk-menu>div{position:absolute;right:0;top:110%;z-index:9;background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12);min-width:200px;padding:4px}.pk-menu>div button{all:unset;display:block;padding:8px 12px;font-size:13px;cursor:pointer;border-radius:6px}.pk-menu>div button:hover{background:var(--bg)}.pk-menu>div button:disabled{opacity:.45;cursor:default}';
  document.head.appendChild(st)}

 /* names of employees by NIK (the portal sends only the NIK of an interviewer) */
 const WHO={};const who=n=>n?(WHO[n]?WHO[n]+' ('+n+')':n):'-';
 const names=async list=>{const need=[...new Set(list.filter(n=>n&&WHO[n]==null))];
  await Promise.all(need.map(n=>rpApi('GET','karyawan/dropdown?limit=50&search='+enc(n)).then(j=>{const x=(j.data||[]).find(y=>String(y.nik)===String(n));WHO[n]=x?x.nama:''},()=>{WHO[n]=''})))};
 const vacSum=c=>{const l=(c||{}).lowongan||{};return [l.job_id,(l.posisi||{}).nama,(l.department||{}).nama,(l.lokasi||{}).nama].filter(Boolean).join(' · ')};

 /* ================= INTERVIEW ================= */
 const IST={scheduled:['Scheduled',BL],done:['Done',G],rescheduled:['Rescheduled',AM],cancelled:['Cancelled',RD],no_show:['No Show',RD]};
 const REK={lanjut:['Sangat Direkomendasikan',G],pertimbangkan:['Dipertimbangkan',AM],tidak_lanjut:['Tidak Direkomendasikan',RD]};
 const on=v=>v===true||v===1||v==='1';
 const isOpen=s=>['scheduled','done'].includes(s.status);
 const hrOf=s=>{const iv=s.interviewers||[];return iv.find(i=>i.peran==='hr'&&on(i.pengisi_form))||iv.find(i=>i.peran==='hr'&&(s.scores||[]).some(x=>x.nik===i.nik))||null};
 const uFill=s=>(s.interviewers||[]).find(i=>i.peran==='user'&&on(i.pengisi_form))||null;
 const uRev=s=>(s.interviewers||[]).find(i=>i.peran==='user'&&on(i.penyetuju))||null;
 const appr=i=>!!i&&i.form_submitted_at!=null&&i.review_status==='approved';
 const rejd=i=>!!i&&i.form_submitted_at!=null&&i.review_status==='rejected';
 const scoresOf=(s,nik)=>(s.scores||[]).filter(x=>x.nik===nik);
 const rekChip=r=>r?tag((REK[r]||[r])[0],(REK[r]||[0,AM])[1]):'–';
 X.loaders.push(async ctx=>{if(ctx.step!=='interview'){ctx.iv=null;return}const k=enc(ctx.kode),c=ctx.c||{};
  const [l,pv,sg]=await Promise.all([rpApi('GET','interviews?per_page=100&kode_candidate='+k),
   ctx.prov?ctx.prov:rpApi('GET','provinsi?page=1&limit=200').then(j=>(j.data||[]).filter(p=>!p.kode_negara||p.kode_negara==='INA').map(p=>[p.kode,p.nama]),()=>[]),
   c.kode_talent_request?rpApi('GET','interviewer/dropdown?kode_talent_request='+enc(c.kode_talent_request)+'&level=2').then(j=>j.data||[],()=>[]):[]]);
  ctx.prov=pv;ctx.sugg=sg;(sg||[]).forEach(x=>{if(x.nama)WHO[x.nik]=x.nama});
  ctx.iv=await Promise.all((l.data||[]).map(s=>rpApi('GET','interviews/'+s.id).then(j=>j.data)));
  await names(ctx.iv.flatMap(s=>(s.interviewers||[]).map(i=>i.nik)))});
 // every criterion scored, except optional ones such as "Leadership (apabila memiliki subordinate)" (portal kriteria.opsional, 10-12-2026)
 const ivAll=sc=>sc.every(x=>x.skor!=null||!!(x.kriteria&&x.kriteria.opsional));
 X.check.interview=ctx=>{const op=(ctx.iv||[]).filter(isOpen).sort((a,b)=>b.id-a.id)[0],c=ctx.c||{},out=[];
  const formItem=(lab,i,no)=>{if(!op)return {label:lab,done:false,detail:'Schedule the interview first'};if(!i)return {label:lab,done:false,detail:no};
   const sc=scoresOf(op,i.nik),n=sc.filter(x=>x.skor!=null).length,done=i.rekomendasi!=null&&ivAll(sc);
   return {label:lab,done,detail:done?'Submitted':!n&&!i.rekomendasi?'Not filled yet':'In progress · '+n+' of '+sc.length+' scored'+(i.rekomendasi?'':' · no recommendation yet')}};
  out.push(formItem('Interview Form by HR',op&&(op.interviewers||[]).find(i=>i.peran==='hr'&&on(i.pengisi_form)),'No recruiter fills this form'));
  const uf=op&&uFill(op);
  out.push(op&&uf?{label:'Interview Form by User',done:uf.form_submitted_at!=null,detail:uf.form_submitted_at!=null?'Submitted':'Not filled yet'}:formItem('Interview Form by User',null,'No user fills this form'));
  const rv=op&&uRev(op);
  out.push({label:'User Form Approval',done:appr(uf),detail:!op?'Schedule the interview first':!rv?'No approver picked: pick one in Edit':appr(uf)?'Approved':rejd(uf)?'Rejected: generate the edit link for the form filler':uf&&uf.review_status==='rejected'?'Being revised by the form filler':!uf||uf.form_submitted_at==null?'Waiting for the user form':'Waiting for the approver'});
  out.push({label:'Point of Hire',done:!!c.kode_poh,detail:c.kode_poh?'Set':'Not set yet'});
  return out};
 const formCard=(s,hr)=>{const i=hr?hrOf(s):uFill(s),sc=i?scoresOf(s,i.nik):[],n=sc.filter(x=>x.skor!=null).length;
  const sub=!!i&&(hr?i.rekomendasi!=null&&ivAll(sc):i.form_submitted_at!=null),st=n>0||!!(i&&i.rekomendasi!=null);
  const chip=!i?tag('No form filler',MU):!hr&&appr(i)?tag('Approved',G):!hr&&rejd(i)?tag('Rejected',RD):!hr&&sub?tag('Waiting approval',AM):!hr&&i.review_status==='rejected'?tag('Being revised',IN):sub?tag('Submitted',G):hr&&st?tag('In progress · '+n+' of '+sc.length,BL):tag('Not filled yet',MU);
  const done=hr?sub:appr(i),op=isOpen(s);
  let btn='';if(hr&&i&&op&&can('score_interview'))btn=B(sub||st?'Open Form':'Fill Interview Form','rivform',{sm:1,p:!sub&&!st,i:'edit',id:s.id+'|'+i.nik});
  else if(i&&(sub||(hr&&st)))btn=B('View Form','rivform',{sm:1,i:'eye',id:s.id+'|'+i.nik});
  else if(i&&i.form_link)btn=B('Copy Link','rivcopy',{sm:1,p:1,i:'copy',id:'f|'+s.id});
  let h='<div class="iv-fc'+(done?' ok':'')+'"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+ic(hr?'shield':'users',15)+'<b style="font-size:13px;color:'+(hr?BL:IN)+'">'+(hr?'Recruiter Form':'User Form')+'</b><span style="flex:1"></span>'+chip+'</div>'+
   '<div class="small" style="margin:4px 0">'+(i?esc(who(i.nik)):'<span class="mut">'+(hr?'No recruiter on this session':'Pick who fills the report with Report roles')+'</span>')+'</div>'+
   '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px"><span><span class="mut">Average</span> <b>'+(i&&i.rata_rata!=null?(+i.rata_rata).toFixed(2):'–')+'</b>'+(i?' / '+esc(String(i.skor_max??5)):'')+'</span><span><span class="mut">Recommendation</span> '+rekChip(i&&i.rekomendasi)+'</span><span style="flex:1"></span>'+btn+'</div>';
  if(!hr&&i){if(!sub&&i.form_link_expires_at)h+='<div class="mut small" style="margin-top:4px">Filled by the user through the link · valid until '+esc(rD(i.form_link_expires_at))+'</div>';
   if(sub)h+='<div class="small" style="margin-top:4px;color:#166534">Submitted by the user '+esc(rD(i.form_submitted_at,1))+'</div>';
   const r=uRev(s);h+='<div style="border-top:1px solid var(--line);margin-top:8px;padding-top:8px;font-size:12.5px">Approver: '+(r?esc(who(r.nik)):'<span style="color:'+RD+'">Not picked yet: use Report roles</span>')+
    (appr(i)&&i.reviewed_at?'<div style="color:#166534">Approved '+esc(rD(i.reviewed_at,1))+'</div>':'')+
    (i.review_status==='rejected'&&i.review_alasan?'<div class="rs-callout">Rejected '+esc(rD(i.reviewed_at,1))+': '+esc(i.review_alasan)+(!rejd(i)?' · reopened, waiting for the form filler to submit again':'')+'</div>':'')+
    (op&&can('schedule_interview')&&r?'<div style="margin-top:6px;display:flex;gap:6px">'+(i.form_submitted_at!=null&&i.review_status==null&&r.review_link?B('Copy Approval Link','rivcopy',{sm:1,p:1,i:'copy',id:'a|'+s.id}):'')+(rejd(i)?B('Generate Edit Link','rivreopen',{sm:1,p:1,i:'edit',id:s.id}):'')+'</div>':'')+'</div>'}
  return h+'</div>'};
 X.sec.interview=ctx=>{const c=ctx.c,ip=X.inProc(),so=X.stepOf('interview'),list=ctx.iv||[];
  const pohEd=ip&&so&&so.s.progress!=='passed'&&can('schedule_interview'),pv=ctx.prov||[];
  let h='<div class="rs-card"><div class="rs-ch">'+ic('users',16)+'<b>Interview</b><span style="flex:1"></span>'+(ip&&!list.some(s=>s.status==='scheduled')&&can('schedule_interview')?B('Schedule Interview','rivnew',{sm:1,p:1,i:'cal'}):'')+'</div>'+
   '<p class="mut small" style="margin:0 0 10px">Schedule the interview and pick the users to invite (they and the candidate get the invitation by email). The recruiter fills the HR interview form, one user fills the user form and another approves it. Set the Point of Hire too: Pass opens once the checklist is complete.</p>'+
   '<label style="display:block;max-width:520px"><span style="display:block;font-size:12.5px;margin-bottom:3px">Point of Hire (PoH) *</span><select data-chg="rivpoh" style="width:100%"'+(pohEd?'':' disabled')+'><option value="">Choose</option>'+
   pv.map(([k,n])=>'<option value="'+esc(k)+'"'+(c.kode_poh===k?' selected':'')+'>'+esc(n)+'</option>').join('')+(c.kode_poh&&!pv.some(p=>p[0]===c.kode_poh)?'<option selected>'+esc(c.kode_poh)+'</option>':'')+'</select></label></div>';
  if(!list.length)return h+'<div class="rs-card"><p class="mut small" style="margin:0">No interview session yet</p></div>';
  list.forEach(s=>{const S_=IST[s.status]||[s.status,RD],ed=s.status==='scheduled',op=isOpen(s);
   const others=(s.interviewers||[]).filter(i=>i.peran==='user'&&!on(i.pengisi_form)&&!on(i.penyetuju)),closed=(s.interviewers||[]).some(i=>i.peran==='user'&&on(i.pengisi_form)&&appr(i));
   h+='<div class="rs-card"><div class="rs-ch">'+ic(s.link?'play':'map',16)+'<b>'+esc(rD(s.waktu_mulai,1)+(s.waktu_selesai?' – '+rD(s.waktu_selesai,1):''))+'</b>'+tag(S_[0],S_[1])+'<span style="flex:1"></span>'+
    (ed&&can('schedule_interview')?B('Edit','rivedit',{sm:1,i:'edit',id:s.id})+B('Report roles','rivroles',{sm:1,i:'users',id:s.id}):'')+(ed&&can('reschedule_interview')?B('Reschedule','rivres',{sm:1,i:'clock',id:s.id}):'')+'</div>'+
    kv(s.link?'Link':'Location',esc(s.link||s.lokasi||'-'))+(s.catatan_kandidat?kv('Note to candidate',esc(s.catatan_kandidat)):'')+
    '<div class="iv-2">'+formCard(s,true)+formCard(s,false)+'</div>'+
    '<div style="margin-top:12px;display:flex;gap:8px;align-items:center"><b style="font-size:13px">Also invited ('+others.length+')</b><span class="mut small" style="flex:1">They get the invitation email; no form to fill.</span>'+
    (op&&can('add_interviewer')?B('Add User','rivadd',{sm:1,i:'plus',id:s.id,dis:closed}).replace('<button','<button title="'+(closed?'The user report is approved, so the interview is over':'Add User')+'"'):'')+'</div>'+
    (others.length?'<div>'+others.map(i=>'<span class="iv-chip">'+ic('users',12)+esc(who(i.nik))+(op&&can('remove_interviewer')?'<button type="button" title="Remove" aria-label="Remove" data-act="rivrm" data-id="'+s.id+'|'+esc(i.nik)+'">✕</button>':'<span></span>')+'</span>').join('')+'</div>':'<p class="mut small" style="margin:4px 0 0">No other user invited.</p>')+'</div>'});
  return h};
 const sess=id=>(X.ctx().iv||[]).find(s=>String(s.id)===String(id));
 CHG.rivpoh=el=>{const ctx=X.ctx();if(!ctx||!el.value||el.value===ctx.c.kode_poh)return;X.act('Saving…',()=>rpApi('PUT','candidates/'+enc(ctx.kode)+'/poh',{kode_poh:el.value}))};
 const copy=(t,msg)=>{(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('<b>Copied</b> '+esc(msg)),()=>{toast('The browser blocked the clipboard. Copy the link: <code style="user-select:all;word-break:break-all">'+esc(t)+'</code>')})};
 ACT.rivcopy=v=>{const [w,id]=v.split('|'),s=sess(id);if(!s)return;
  if(w==='f'){const i=uFill(s);if(i&&i.form_link)copy(i.form_link,'Form link copied. Send it to the user: it opens the form after their NIK.')}
  else{const r=uRev(s);if(r&&r.review_link)copy(r.review_link,'Approval link copied. Send it to the approver: it opens the submitted form after their NIK.')}};
 ACT.rivreopen=id=>{const ctx=X.ctx();recAsk({t:'Generate Edit Link',ok:'Yes',msg:'Open the user form again so the form filler can fix it? A new link is made (the old one stops working); after they submit, the approver reviews it again.',
  go:()=>srvWork('Saving…',async()=>{try{const j=await rpApi('POST','interviews/'+id+'/user-form/reopen');const i=uFill(j.data||{});X.reload();if(i&&i.form_link)copy(i.form_link,'Edit link copied. Send it to the form filler: they see the reason and fix the form.')}catch(e){toast(esc(e.message),'err')}})})};
 ACT.rivrm=v=>{const [id,nik]=v.split('|');recAsk({t:'Remove Interviewer',ok:'Yes',d:1,msg:'Remove interviewer '+esc(nik)+'? Their scores are deleted too.',go:()=>X.act('Saving…',()=>rpApi('DELETE','interviews/'+id+'/interviewers/'+enc(nik)))})};
 ACT.rivadd=id=>{const s=sess(id),ctx=X.ctx();if(!s)return;const have=new Set((s.interviewers||[]).map(i=>String(i.nik)));
  const sug=(ctx.sugg||[]).filter(x=>!have.has(String(x.nik))).map(x=>[String(x.nik),(x.nama||x.nik)+' · '+(x.jabatan||'Level '+x.level)]);
  recForm({t:'Add User',sub:'The user is invited to this interview by email',w:620,
   F:[{k:'nik',l:'Employee',t:'pick',req:1,msg:'Employee is required',list:'emp',pick:{search:async q=>q?(await recLook.employees(q)).filter(r=>!have.has(r[0])):sug}}],
   extra:()=>sug.length?'<p class="mut small" style="margin:8px 0 0">Suggested from the org structure: open the Employee list without typing to pick one of them.</p>':'',
   go:b=>rpApi('POST','interviews/'+id+'/interviewers',{nik:b.nik,peran:'user'}),after:()=>X.reload()})};
 ACT.rivroles=id=>{const s=sess(id);if(!s)return;const us=(s.interviewers||[]).filter(i=>i.peran==='user').map(i=>[i.nik,who(i.nik)]),f=uFill(s),r=uRev(s),sub=!!(f&&f.form_submitted_at);
  recForm({t:'Interview Report Roles',sub:'Who fills the user interview report and who approves it',w:620,d:{pengisi_form:f?f.nik:'',penyetuju:r?r.nik:''},
   F:(sub?[]:[{k:'pengisi_form',l:'Fills the report',t:'sel',req:1,msg:'Pick who fills the report',opts:()=>us,clr:[]}]).concat([{k:'penyetuju',l:'Approves the report',t:'sel',req:1,msg:'Pick who approves the report',
    opts:v=>us.filter(u=>u[0]!==(v&&v.pengisi_form||(f&&f.nik))),chk:v=>v.penyetuju&&v.penyetuju===(sub?f.nik:v.pengisi_form)?'Pick another user than the one who fills it':''}]),
   extra:()=>(sub?'<p class="small" style="margin:8px 0 0"><span class="mut">Fills the report</span> '+esc(who(f.nik))+'</p>':'')+box(sub?'The report was already submitted, so its filler stays. You can still change the approver.':'The user who fills the report gets the form link by email. Copy the approval link for the approver from the session.'),
   go:b=>rpApi('PUT','interviews/'+id+'/form-roles',{pengisi_form:sub?f.nik:b.pengisi_form,penyetuju:b.penyetuju}),after:()=>X.reload()})};

 /* ---- Schedule / Edit / Reschedule dialog (1.3) ---- */
 let SD=null;
 const openSched=(mode,s)=>{const ctx=X.ctx(),c=ctx.c,rec=((c.lowongan||{}).recruiter||{});
  const users=mode==='new'?(((ctx.proc||{}).screening_review||{}).users||[]).filter(u=>String(u.nik)!==String(rec.kode||rec.nik)).map(u=>{if(u.nama)WHO[u.nik]=u.nama;return String(u.nik)}):(s?(s.interviewers||[]).filter(i=>i.peran==='user').map(i=>String(i.nik)):[]);
  SD={mode,s,rec,v:s?{start:dtl(s.waktu_mulai),end:dtl(s.waktu_selesai),online:!!s.link,lokasi:s.lokasi||'',link:s.link||'',cat:s.catatan_kandidat||''}:{online:false},users,e:{}};
  S.modal={k:'rivs'};render()};
 ACT.rivnew=()=>openSched('new');ACT.rivedit=id=>openSched('edit',sess(id));ACT.rivres=id=>openSched('res',sess(id));
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rivs'||!SD)return _m();const d=SD,v=d.v,e=d.e,ctx=X.ctx(),c=ctx.c,vs=vacSum(c);
   const L=(l,req,er,inp)=>'<label style="display:block;margin-bottom:10px"><span style="display:block;font-size:12.5px;margin-bottom:3px">'+l+(req?' *':'')+'</span>'+inp+(er?'<span class="err" style="display:block;font-size:11.5px">'+esc(er)+'</span>':'')+'</label>';
   const I=(k,t,ex)=>'<input type="'+t+'" data-recinp="rivs" data-k="'+k+'" value="'+esc(v[k]||'')+'" style="width:100%"'+(ex||'')+'>';
   const ex=new Set([String(d.rec.kode||d.rec.nik||''),...d.users]),sug=(ctx.sugg||[]).filter(x=>!ex.has(String(x.nik)));
   const iv=d.mode==='res'?'':'<h3 style="font-size:14px;margin:16px 0 8px">Interviewers</h3><div style="display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px"><span class="rp-av" style="background:#EFF6FF;color:#2563EB">HR</span><div style="flex:1"><b style="font-size:13px">'+
    esc(d.rec.nama?'('+(d.rec.kode||d.rec.nik||'')+') '+d.rec.nama:'No recruiter on the PTK: you join as the HR interviewer')+'</b><div class="mut small">Recruiter · fills the HR interview form here in HRIS</div></div>'+tag('HR',BL)+'</div>'+
    '<div style="display:flex;align-items:center;margin:12px 0 4px"><b style="font-size:13px;flex:1">Users to invite</b>'+B('Add User','rivsadd',{sm:1,i:'plus'})+'</div>'+
    '<p class="mut small" style="margin:0 0 6px">Colleagues, the superior or a division representative. Pick one who fills the user interview form and another who approves it (through a link you copy from the session).</p>'+
    (sug.length?'<div class="small" style="margin-bottom:6px">Suggested: '+sug.map(x=>'<button type="button" class="btn sm" data-act="rivssug" data-id="'+esc(x.nik)+'">+ '+esc((x.nama||x.nik)+' · '+(x.jabatan||'Level '+x.level))+'</button>').join(' ')+'</div>':'')+
    (d.users.length?d.users.map(n=>'<div style="display:flex;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line)"><span class="rp-av" style="background:#EEF2FF;color:#4F46E5">'+esc(X.ini(WHO[n]||n))+'</span><div style="flex:1"><b style="font-size:13px">'+esc(who(n))+'</b><div class="mut small">Invited</div></div><button type="button" class="btn sm d" title="Remove" aria-label="Remove" data-act="rivsrm" data-id="'+esc(n)+'">✕</button></div>').join(''):
     '<div style="border:1px solid '+(e.users?RD:'var(--line)')+';border-radius:10px;padding:12px" class="mut small">No user invited yet. Use Add User or a suggestion.</div>')+
    (e.users?'<div class="err small">'+esc(e.users)+'</div>':'')+box(d.mode==='new'?'Saving emails the interview invitation (with a calendar invite and your notes) to the candidate and every user. Pick who fills and who approves the interview report afterwards, with Report roles on the session.':'Saving emails the invitation to newly added users. Removed users are taken off the session.');
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(820px,100%);max-height:92vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+
    '<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+({new:'Schedule Interview',edit:'Edit Interview',res:'Reschedule Interview'}[d.mode])+'</h2><p class="mut small" style="margin:2px 0 12px">'+esc(full(c)+(vs?' · '+vs:''))+'</p>'+
    '<h3 style="font-size:14px;margin:0 0 8px">Schedule</h3><div class="iv-2" style="margin-top:0">'+L('Start',1,e.start,I('start','datetime-local'))+L('End',0,e.end,I('end','datetime-local'))+'</div>'+
    '<div class="iv-mode"><button type="button" data-act="rivsmode" data-id="0" class="'+(v.online?'':'on')+'">'+ic('map',14)+' Offline</button><button type="button" data-act="rivsmode" data-id="1" class="'+(v.online?'on':'')+'">'+ic('play',14)+' Online</button></div>'+
    (v.online?L('Meeting Link',1,e.link,I('link','text',' maxlength="255" placeholder="https://meet.google.com/..."')):L('Location',1,e.lokasi,I('lokasi','text',' maxlength="255"')))+
    L('Notes Interview to Candidate',0,'','<textarea data-recinp="rivs" data-k="cat" rows="3" maxlength="2000" style="width:100%" placeholder="e.g. bring your original KTP; come 15 minutes early">'+esc(v.cat||'')+'</textarea>')+
    (d.mode==='res'?box('The current session becomes Rescheduled. Interviewers and their criteria carry over with empty scores, and the candidate and users get the new time by email.'):'')+iv+
    (d.err?'<div class="err" role="alert">'+esc(d.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','rivsx',{dis:d.busy})+B(d.busy?'Saving…':d.mode==='new'?'Save & Send Invitation':'Save','rivsgo',{p:1,dis:d.busy})+'</div></div></div>'}}
 RECINP.rivs=el=>{if(SD){SD.v[el.dataset.k]=el.value;SD.e[el.dataset.k]=''}};
 ACT.rivsmode=k=>{if(SD){SD.v.online=k==='1';render()}};
 ACT.rivsrm=n=>{if(SD){SD.users=SD.users.filter(x=>x!==n);render()}};
 ACT.rivssug=n=>{if(SD&&!SD.users.includes(n)){SD.users.push(n);SD.e.users='';render()}};
 ACT.rivsadd=()=>{const d=SD;if(!d)return;const ex=new Set([String(d.rec.kode||d.rec.nik||''),...d.users]);
  recPick({t:'Invite User',search:async q=>(await recLook.employees(q)).filter(r=>!ex.has(r[0])),done:(nik,l)=>{if(SD!==d)return;WHO[nik]=String(l).replace(/ \([^)]*\)$/,'');if(!d.users.includes(nik))d.users.push(nik);d.e.users='';render()}})};
 ACT.rivsx=()=>{if(SD&&SD.busy)return;SD=null;S.modal=null;render()};
 ACT.rivsgo=()=>{const d=SD;if(!d||d.busy)return;const v=d.v,E={},t=k=>String(v[k]||'').trim();
  if(!v.start)E.start='Start is required';if(v.end&&v.start&&v.end<=v.start)E.end='End must be after the start';
  if(v.online){if(!/^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(t('link')))E.link='Use a full URL, e.g. https://meet.google.com/...'}else if(!t('lokasi'))E.lokasi='Location is required';
  if(d.mode!=='res'&&d.users.length<2)E.users='Invite at least two users: one will fill the interview report, another approves it.';
  d.e=E;if(Object.keys(E).length){render();return}
  const b={waktu_mulai:api(v.start),waktu_selesai:api(v.end),lokasi:v.online?null:t('lokasi'),link:v.online?t('link'):null,catatan_kandidat:t('cat')||null};
  if(d.mode!=='res')b.users=d.users;const ctx=X.ctx();
  d.busy=true;d.err='';render();(async()=>{try{const j=d.mode==='new'?await rpApi('POST','interviews',Object.assign({kode_candidate:ctx.kode},b)):d.mode==='edit'?await rpApi('PUT','interviews/'+d.s.id,b):await rpApi('POST','interviews/'+d.s.id+'/reschedule',b);
   if(SD!==d)return;SD=null;S.modal=null;toast(esc(j.message||'Data saved successfully'));X.reload()}catch(e){if(SD!==d)return;d.busy=false;d.err=e.message;render()}})()};

 /* ---- Interview Form screen, recruiter side (1.6) ---- */
 ACT.rivform=v=>{const [id,nik]=v.split('|'),ctx=X.ctx();ctx.ivf={id,nik,st:'load',ed:{}};render();
  rpApi('GET','interviews/'+id).then(j=>{if(!ctx.ivf||ctx.ivf.id!==id)return;ctx.ivf.s=j.data;ctx.ivf.st='ok';const i=ivfI(ctx.ivf);if(i){ctx.ivf.rek=i.rekomendasi||null;ctx.ivf.cat=i.catatan_rekomendasi||''}render()},e=>{if(ctx.ivf){ctx.ivf.st='err';ctx.ivf.err=e.message;render()}})};
 const ivfI=f=>{const iv=(f.s||{}).interviewers||[];return iv.find(i=>String(i.nik)===String(f.nik))||iv.find(i=>i.peran==='hr'&&on(i.pengisi_form))||iv.find(i=>i.peran==='hr')||null};
 const fNum=n=>n==null?'–':+n===Math.round(+n)?String(Math.round(+n)):(+n).toFixed(2);
 const ivfState=f=>{const i=ivfI(f),rows=i?scoresOf(f.s,i.nik):[],val=r=>r.id in f.ed?f.ed[r.id]:{skor:r.skor,catatan:r.catatan||''};
  const sel=rows.map(val).filter(x=>x.skor!=null),avg=sel.length?sel.reduce((a,x)=>a+ +x.skor,0)/sel.length:null,A=(i&&i.aturan)||{};
  const sug=avg==null||(A.batas_lanjut==null&&A.batas_pertimbangkan==null)?null:A.batas_lanjut!=null&&avg>A.batas_lanjut?'lanjut':A.batas_pertimbangkan!=null&&avg>A.batas_pertimbangkan?'pertimbangkan':'tidak_lanjut';
  const min=Math.max(1,+A.min_karakter_catatan||0),diff=!!(f.rek&&sug&&f.rek!==sug);
  const dirty=rows.some(r=>r.id in f.ed&&(f.ed[r.id].skor!==r.skor||String(f.ed[r.id].catatan||'').trim()!==String(r.catatan||'').trim()))||!!i&&((f.rek||null)!==(i.rekomendasi||null)||String(f.cat||'').trim()!==String(i.catatan_rekomendasi||'').trim());
  return {i,rows,val,sel,avg,A,sug,min,diff,dirty,ed:!!i&&i.peran==='hr'&&isOpen(f.s)}};
 const noteErr=x=>x.skor!=null&&String(x.catatan||'').trim().length<30?'Evaluation note required, at least 30 characters ('+String(x.catatan||'').trim().length+'/30)':'';
 const ivfPage=ctx=>{const f=ctx.ivf,c=ctx.c;const back=B('','rivfback',{sm:1,i:'left'}).replace('<button','<button title="Back" aria-label="Back"');
  if(f.st!=='ok')return '<div class="rs-top">'+back+'<h1>Interview Form</h1></div>'+(f.st==='err'?'<div class="card empty">'+B('Interview not found. Back','rivfback')+'</div>':'<div class="card empty" role="status">Loading…</div>');
  const z=ivfState(f),i=z.i,s=f.s;
  const top='<div class="rs-top">'+back+'<div><h1>Interview Form</h1><p class="mut small" style="margin:2px 0 0">'+esc(full(c)+' · '+ctx.kode+' · '+(i&&i.peran==='user'?'user side (read only)':'recruiter side'))+'</p></div></div>';
  if(!i)return top+'<div class="card empty">This session has no HR interviewer who fills the form.</div>';
  const mn=+(i.skor_min??0),mx=+(i.skor_max??5),guide=((i.aturan||{}).panduan_skor||[]).slice().sort((a,b)=>a.skor-b.skor);
  const lbl=n=>{const g=guide.find(x=>+x.skor===+n);return g?n+' · '+(g.label||n):String(n)};
  const col=n=>{const t=mx>mn?(n-mn)/(mx-mn):1;return t>=.75?G:t>=.5?BL:t>=.25?AM:RD};
  const crit=r=>{const k=r.kriteria||{};return [k.header,k.subheader].filter(Boolean).join(' · ')||'#'+r.kode_kriteria};
  let groups=[];z.rows.forEach(r=>{const h=(r.kriteria||{}).header||crit(r),g=groups[groups.length-1];if(g&&g.h===h)g.r.push(r);else groups.push({h,r:[r]})});
  const sc=[];for(let n=mn;n<=mx;n++)sc.push(n);
  let h='<div class="iv-sheet"><div style="display:flex;gap:10px;align-items:center">'+ic('clip',22)+'<div style="flex:1"><b style="font-size:17px">FORM PENILAIAN WAWANCARA</b><div class="mut small">Interview assessment</div></div>'+tag('🔒 Pribadi & Rahasia',RD)+'</div>'+
   '<div class="iv-2" style="margin:14px 0">'+[['Nama Kandidat',full(c)],['Posisi',vacSum(c)||c.kode_talent_request||'-'],['Tanggal Interview',rD(s.waktu_mulai,1)+' · '+(s.link||s.lokasi||'-')],['Interviewer',who(i.nik)]].map(([l,v])=>'<div><span class="mut" style="font-size:11px;display:block">'+l+'</span><b style="font-size:13px">'+esc(v)+'</b></div>').join('')+'</div>'+
   (!z.ed?box(ic('lock',13)+' '+esc(i.peran==='user'?'The user fills this form through the link in their email. Here it is read only.':'This session is '+((IST[s.status]||[s.status])[0]).toLowerCase()+': the form can no longer be changed.'),AM,'#FFFBEB'):'')+
   '<p style="font-size:13px">Berikan nilai '+mn+'–'+mx+' sesuai dengan penilaian Anda, dan sertakan penjelasan singkat pada kolom catatan berdasarkan hasil penilaian tersebut.</p>'+
   (guide.length?'<div style="background:#EFF6FF;border-radius:10px;padding:10px 12px"><b style="font-size:12.5px">Panduan Pemberian Skor</b><div style="display:grid;grid-template-columns:repeat('+guide.length+',1fr);gap:10px;margin-top:6px">'+guide.map(g=>'<div><span style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:6px;color:#fff;background:'+col(+g.skor)+';font-weight:700;font-size:12px">'+esc(g.skor)+'</span> <b style="font-size:12px">'+esc(g.label||g.skor)+'</b><div class="mut" style="font-size:11.5px">'+esc(g.deskripsi||'')+'</div></div>').join('')+'</div></div>':'');
  if(!z.rows.length)h+='<p class="mut">No criteria on this interviewer.</p>';
  groups.forEach(g=>{const n=g.r.filter(r=>z.val(r).skor!=null).length;
   h+='<table class="iv-tb"><thead><tr><th style="width:34%">'+esc(String(g.h).toUpperCase())+'</th><th style="width:28%">SKOR  ·  '+n+'/'+g.r.length+'</th><th>CATATAN EVALUASI / PERILAKU YANG MUNCUL</th></tr></thead><tbody>'+g.r.map(r=>{const x=z.val(r),k=r.kriteria||{},er=noteErr(x);
    return '<tr><td><b>'+esc(k.subheader||crit(r))+'</b><div class="mut small">'+esc(k.deskripsi||'')+'</div></td><td><div class="iv-sc">'+sc.map(n=>'<button type="button" title="'+esc(lbl(n))+'" data-act="rivsc" data-id="'+r.id+'|'+n+'"'+(z.ed?'':' disabled')+(x.skor!=null&&+x.skor===n?' style="background:'+col(n)+';color:#fff;border-color:'+col(n)+'"':'')+'>'+n+'</button>').join('')+'</div>'+
     '<div class="small" style="margin-top:4px;color:'+(x.skor!=null?col(+x.skor):MU)+'">'+esc(x.skor!=null?lbl(+x.skor):'Not scored')+'</div></td>'+
     '<td><textarea rows="3" style="width:100%;min-height:60px" data-recinp="rivnt" data-id="'+r.id+'" placeholder="Write what the candidate showed (at least 30 characters)…"'+(z.ed?'':' disabled')+'>'+esc(x.catatan||'')+'</textarea><span class="err" id="ivne_'+r.id+'" style="display:block;font-size:11.5px">'+esc(er)+'</span></td></tr>'}).join('')+'</tbody></table>'});
  const A=z.A,rng={lanjut:A.batas_lanjut!=null?'Rata-rata skor > '+A.batas_lanjut:'',pertimbangkan:A.batas_pertimbangkan!=null?'Rata-rata skor > '+A.batas_pertimbangkan+(A.batas_lanjut!=null?' – '+A.batas_lanjut:''):'',tidak_lanjut:'Skor '+mn+' – ≤ '+(A.batas_pertimbangkan??A.batas_lanjut??'')};
  h+='<div style="display:flex;align-items:center;gap:12px;margin-top:16px;border:1px solid var(--line);border-radius:10px;padding:12px 14px"><b style="flex:1">Skor Rata-rata</b><span class="mut small">'+z.sel.length+' of '+z.rows.length+' scored</span><b style="font-size:24px">'+fNum(z.avg)+'</b><span class="mut">/ '+mx+'</span></div>'+
   '<h3 style="font-size:14px;margin:16px 0 0">Rekomendasi</h3><div class="iv-rk">'+Object.keys(REK).map(k=>{const [l,c_]=REK[k],sel=f.rek===k;
    return '<button type="button" data-act="rivrk" data-id="'+k+'"'+(z.ed?'':' disabled')+' style="'+(sel?'border:2px solid '+c_+';background:'+c_+'14':'')+'"><b style="color:'+c_+'">'+l+'</b>'+(rng[k]?'<div class="mut small">'+esc(rng[k])+'</div>':'')+(z.sug===k?'<div style="margin-top:4px">'+tag('✨ Suggested by the score',BL)+'</div>':'')+'</button>'}).join('')+'</div>'+
   (z.diff?box('Your recommendation differs from the suggestion ('+esc(REK[z.sug][0])+'): explain why in the note, at least '+z.min+' characters.',AM,'#FFFBEB'):'')+
   '<label style="display:block;margin-top:10px"><span style="display:block;font-size:12.5px;margin-bottom:3px">Catatan'+(z.diff?' *':'')+'</span><textarea rows="4" style="width:100%" data-recinp="rivcat"'+(z.ed?'':' disabled')+' placeholder="'+(z.diff?'Required: why do you recommend differently from the score?':'Optional: overall impression, strengths, concerns…')+'">'+esc(f.cat||'')+'</textarea>'+
   '<span class="err" id="ivce" style="display:block;font-size:11.5px">'+esc(f.showErr&&z.diff&&String(f.cat||'').trim().length<z.min?'Wajib diisi: keputusan berbeda dari saran. Minimal '+z.min+' karakter ('+String(f.cat||'').trim().length+' sekarang).':'')+'</span></label></div>';
  const pct=z.rows.length?Math.round(z.sel.length*100/z.rows.length):0;
  h+='<div class="iv-bar"><span class="small">'+z.sel.length+' of '+z.rows.length+' criteria scored</span><span style="width:160px;height:6px;border-radius:3px;background:var(--line);overflow:hidden"><span style="display:block;height:100%;width:'+pct+'%;background:'+(pct===100?G:BL)+'"></span></span>'+
   (f.rek?rekChip(f.rek):'')+(z.dirty?tag('Unsaved changes',AM):'')+'<span style="flex:1"></span>'+B('Back','rivfback')+(z.ed?B(f.busy?'Saving…':'Save Interview Form','rivfsave',{p:1,dis:!z.dirty||f.busy}):'')+'</div>';
  return top+h};
 {const _sp=X.stepPage;X.stepPage=cand=>{const ctx=X.ctx();if(ctx&&ctx.ivf&&ctx.kode===cand.kode&&ctx.c)return ivfPage(ctx);return _sp(cand)}}
 const F_=()=>{const c=X.ctx();return c&&c.ivf};
 ACT.rivsc=v=>{const f=F_();if(!f)return;const [id,n]=v.split('|'),r=(f.s.scores||[]).find(x=>String(x.id)===id);if(!r)return;const x=r.id in f.ed?f.ed[r.id]:{skor:r.skor,catatan:r.catatan||''};
  f.ed[r.id]={skor:x.skor!=null&&+x.skor===+n?null:+n,catatan:x.catatan};render()};
 RECINP.rivnt=el=>{const f=F_();if(!f)return;const r=(f.s.scores||[]).find(x=>String(x.id)===el.dataset.id);if(!r)return;const x=r.id in f.ed?f.ed[r.id]:{skor:r.skor,catatan:r.catatan||''};
  f.ed[r.id]={skor:x.skor,catatan:el.value};const e=document.getElementById('ivne_'+r.id);if(e)e.textContent=noteErr(f.ed[r.id]);ivfBar()};
 RECINP.rivcat=el=>{const f=F_();if(f){f.cat=el.value;ivfBar()}};
 const ivfBar=()=>{const f=F_(),z=ivfState(f),b=document.querySelector('[data-act="rivfsave"]');if(b)b.disabled=!z.dirty||f.busy};
 ACT.rivrk=k=>{const f=F_();if(f){f.rek=f.rek===k?null:k;render()}};
 ACT.rivfback=()=>{const ctx=X.ctx(),f=ctx&&ctx.ivf;if(!f)return;const leave=()=>{ctx.ivf=null;X.reload();render()};
  if(f.st==='ok'&&ivfState(f).dirty)recAsk({t:'Leave Interview Form',ok:'Yes',msg:'Your changes are not saved yet. Leave without saving?',go:leave});else leave()};
 ACT.rivfsave=()=>{const f=F_();if(!f||f.busy)return;const z=ivfState(f);
  if(z.rows.some(r=>noteErr(z.val(r)))||(z.diff&&String(f.cat||'').trim().length<z.min)){f.showErr=1;render();return toast('Check the form: some notes are missing.','err')}
  f.busy=true;render();(async()=>{let ok=true;
   try{for(const r of z.rows){if(!(r.id in f.ed))continue;const x=f.ed[r.id];if(x.skor===r.skor&&String(x.catatan||'').trim()===String(r.catatan||'').trim())continue;
     await rpApi('PUT','interviews/'+f.id+'/scores/'+r.id,{skor:x.skor,catatan:String(x.catatan||'').trim()||null})}
    const j=await rpApi('PUT','interviews/'+f.id+'/interviewers/'+enc(z.i.nik),{peran:z.i.peran,rekomendasi:f.rek||null,catatan_rekomendasi:String(f.cat||'').trim()||null});toast(esc(j.message||'Data saved successfully'))}
   catch(e){ok=false;toast(esc(e.message),'err')}
   try{const j=await rpApi('GET','interviews/'+f.id);f.s=j.data;f.ed={};const i=ivfI(f);if(i){f.rek=i.rekomendasi||null;f.cat=i.catatan_rekomendasi||''}}catch(e){}
   f.busy=false;f.showErr=0;render()})()};

 /* ================= PSYCHOTEST ================= */
 const TESTS=[['cfit','CFIT'],['papi','PAPI'],['kraeplin','Kraepelin'],['ist_ra','IST-RA'],['ist_zr','IST-ZR']],TL=k=>(TESTS.find(t=>t[0]===k)||[k,k])[1];
 X.loaders.push(async ctx=>{if(ctx.step!=='psychotest'){ctx.pk=null;return}ctx.pk=(await rpApi('GET','candidates/'+enc(ctx.kode)+'/psikotes/account')).data||{};ctx.psf=ctx.psf||{tests:[]}});
 const dn=a=>(a.tests||[]).filter(t=>on((a.progress||{})[t])).length;
 const ctxOf=a=>a.source==='batch'?'Batch '+(a.batch||'-'):'PTK '+(a.kode_ptk||'-')+(a.position?' · '+a.position:'');
 const old=a=>{if(!a.tested_at)return false;const d=new Date(String(a.tested_at).replace(' ','T')),c=new Date();c.setMonth(c.getMonth()-6);return d<c};
 const doneChip=a=>{const n=(a.tests||[]).length,d=dn(a);return a.complete?tag('All tests done',G):a.running?tag(d+' of '+n+' tests done',AM):tag(d+' of '+n+' done · ended',AM)};
 const pkEd=()=>{const so=X.stepOf('psychotest');return X.inProc()&&so&&!['passed','failed'].includes(so.s.progress)&&can('generate_account')};
 X.check.psychotest=ctx=>{const a=(ctx.pk||{}).attempt;return [{label:'Psikotes',done:!!(a&&a.complete),detail:!a?'No psikotes yet':'Attempt '+(a.ke||1)+(a.own?'':' · from '+ctxOf(a))+(a.complete?' · all tests done':' · '+dn(a)+' of '+(a.tests||[]).length+' tests done')}]};
 const tiles=a=>'<div class="pk-t">'+(a.tests||[]).map(t=>{const d=on((a.progress||{})[t]);return '<div class="'+(d?'ok':'')+'"><div style="display:flex;gap:6px;align-items:center">'+(d?'<span style="color:'+G+'">✔</span>':ic('clock',13))+'<b>'+esc(TL(t))+'</b><span style="flex:1"></span><span style="color:'+(d?'#166534':MU)+'">'+(d?'Done':'Not yet')+'</span></div>'+
  (d?'<button type="button" class="btn sm" style="margin-top:6px" data-act="rpkres" data-id="'+esc(t)+'|'+a.id+'">'+ic('chart',12)+' View Result</button>':'')+'</div>'}).join('')+'</div>';
 const repBtn=a=>{const p=a.progress||{};return on(p.papi)||on(p.cfit)?B('Report CFIT & PAPI','rpkrep',{sm:1,p:1,i:'dl',id:a.id}):''};
 const sum=a=>kv('Taken for',esc(ctxOf(a)))+kv('Tested',esc(a.tested_at?rD(a.tested_at,1):'Not taken yet'))+kv('PIC',esc((a.pic||{}).nama||'-'))+kv('Schedule',esc(rD(a.tanggal_awal,1)+' – '+rD(a.tanggal_akhir,1)));
 X.sec.psychotest=ctx=>{const p=ctx.pk;if(!p)return '';const a=p.attempt&&p.attempt.id?p.attempt:null,l=p.latest&&p.latest.id?p.latest:null,ac=p.account||{},rq=p.retest_request,ed=pkEd(),n=+p.attempts_count||0;let h='';
  if(a){const cur=a.own&&a.latest,d=dn(a),pend=rq&&rq.status==='pending';
   h+='<div class="rs-card"><div class="rs-ch">'+ic('heart',16)+'<b>Psikotes</b>'+tag('Attempt '+(a.ke||1),BL)+doneChip(a)+'</div>'+
    (!a.own?box('This candidate uses the psikotes result from '+esc(ctxOf(a))+' (tested '+esc(rD(a.tested_at))+(a.pic&&a.pic.nama?', PIC '+esc(a.pic.nama):'')+'). Results, report and Pass read this attempt.'):'')+
    kv('Login email',esc(ac.email||'-'))+kv('Taken for',esc(ctxOf(a)))+kv('Schedule',esc(rD(a.tanggal_awal,1)+' – '+rD(a.tanggal_akhir,1)))+(a.tested_at?kv('Tested',esc(rD(a.tested_at,1)+(old(a)?' · over 6 months ago':''))):'')+kv('PIC',esc((a.pic||{}).nama||'-'))+
    (cur?kv('Login',esc((ac.login_chances??0)+' chance'+(+ac.login_chances===1?'':'s')+' left · '+(ac.login_at?'last login '+rD(ac.login_at,1):'not logged in yet'))):'')+
    '<div style="display:flex;gap:6px;align-items:center;margin-top:10px;flex-wrap:wrap">'+repBtn(a)+(d?B('Download Result','rpkxls',{sm:1,i:'dl'}):'')+'<span style="flex:1"></span>'+
    (ed&&!(cur&&a.running)&&!pend?(a.own?B('Request Retest','rpkre',{sm:1,i:'refresh',id:'re'}):B('New Psikotes','rpkre',{sm:1,i:'plus',id:'new'})):'')+
    (ed&&cur&&!a.complete?'<details class="pk-menu"><summary title="Psikotes actions">⋮</summary><div><button type="button" data-act="rpksched">Edit Schedule</button><button type="button" data-act="rpkinv">Resend Invitation</button><button type="button" data-act="rpkreset">Reset Login</button>'+
     '<button type="button" data-act="rpkcancel" style="color:'+RD+'"'+(d?' disabled':'')+'>'+((a.ke||1)>1?'Cancel Retest':'Cancel Psikotes')+'</button></div></details>':'')+'</div>'+
    '<b style="display:block;font-size:13px;margin-top:10px">Tests</b>'+tiles(a)+
    (cur&&!a.complete?box('The candidate takes the tests on the psikotes site with the login in the invitation email. Refresh after the candidate finishes; Pass opens once every test is done.'):cur&&ed?box('Retest starts the next attempt with the same login email and password; the answers of this attempt stay as history.'):'')+
    '<div style="display:flex;gap:8px">'+B(ctx.pkBusy?'Refreshing…':'Refresh status','rpkref',{sm:1,i:'refresh',dis:!!ctx.pkBusy})+(n>1?B('View all history ('+n+')','rpkhist',{sm:1}):'')+'</div></div>'}
  if(rq&&['pending','rejected'].includes(rq.status)){
   h+='<div class="rs-card"><div class="rs-ch">'+ic('refresh',16)+'<b>Retest request</b>'+(rq.status==='pending'?tag('Waiting for manager',BD):tag('Rejected',RD))+'</div>'+
    kv('Requested',esc((rq.requested_by_nama||'-')+' · '+rD(rq.requested_at,1)))+kv('Notes',esc(rq.catatan||'-'))+kv('Tests',esc((rq.tests||[]).join(', ').toUpperCase()))+kv('Schedule',esc(rD(rq.tanggal_awal,1)+' – '+rD(rq.tanggal_akhir,1)))+
    (rq.status==='rejected'?'<div class="rs-callout">Rejected by '+esc(rq.decided_by_nama||'-')+' · '+esc(rD(rq.decided_at,1))+'\nReason: '+esc(rq.decided_catatan||'-')+'</div>':'')+
    (rq.status==='pending'&&can('approve_retest')?'<div style="display:flex;gap:6px;margin-top:8px">'+B('Approve Retest','rpkok',{sm:1,p:1,i:'check'})+B('Reject','rpkno',{sm:1,d:1})+'</div>':'')+'</div>'}
  if(l){h+='<div class="rs-card"><div class="rs-ch">'+ic('clock',16)+'<b>'+(a?'Newer Psikotes of This Email':'Latest Psikotes of This Email')+'</b>'+(old(l)?tag('⚠ Over 6 months old',AM):'')+doneChip(l)+'</div>'+
    (l.running?box('This email is taking a psikotes in '+esc(ctxOf(l))+' until '+esc(rD(l.tanggal_akhir,1))+'. A new psikotes can start once it ends or every test is done.',AM,'#FFFBEB'):l.complete?box('The candidate already took a psikotes. Use this result for this candidate, or start a new psikotes'+(a?'':' below')+'.'):box('This psikotes ended before every test was done, so it cannot be used. Start a new psikotes instead.'))+
    sum(l)+'<div style="display:flex;gap:6px;margin-top:8px">'+repBtn(l)+(ed&&l.complete?B('Use This Result','rpkuse',{sm:1,p:1,id:l.id}):'')+'</div>'+tiles(l)+B('View all history ('+n+')','rpkhist',{sm:1})+'</div>'}
  if(!a){const f=ctx.psf,has=!!ac.email;
   h+='<div class="rs-card"><div class="rs-ch">'+ic('heart',16)+'<b>'+(l?'Or Start a New Psikotes':'Psikotes')+'</b></div>'+
    box(has?'Pick the tests and the schedule for a new psikotes. The candidate logs in with the same email and password and gets the invitation by email right away.':'Pick the tests and the schedule, then generate the psikotes account. The candidate gets the invitation (link, login email and password) by email right away.')+
    '<b style="font-size:13px">1. Tests to give</b><div class="pk-pick">'+TESTS.map(([k,lb])=>'<button type="button" data-act="rpkt" data-id="'+k+'" class="'+(f.tests.includes(k)?'on':'')+'">'+(f.tests.includes(k)?'☑':'☐')+' '+lb+'</button>').join('')+'</div>'+
    '<b style="font-size:13px">2. Schedule</b><div class="iv-2" style="margin-top:4px;max-width:640px"><label><span style="display:block;font-size:12.5px">Start *</span><input type="datetime-local" data-recinp="rpkf" data-k="start" value="'+esc(f.start||'')+'" style="width:100%"></label><label><span style="display:block;font-size:12.5px">End *</span><input type="datetime-local" data-recinp="rpkf" data-k="end" value="'+esc(f.end||'')+'" style="width:100%"></label></div>'+
    (f.err?'<div class="err small" style="margin-top:6px">'+esc(f.err)+'</div>':'')+
    '<div style="margin-top:10px">'+(ed?B(has?'Start New Psikotes':'Generate Psikotes Account','rpkgen',{p:1,i:has?'plus':'key'}):'<span class="mut small">The psikotes can be set up while the psychotest step is open.</span>')+'</div></div>'}
  return h};
 const schedErr=(t,s,e)=>!t.length?'Pick at least one test.':!s||!e?'The test start and end are required.':e<=s?'The test end must be after the start.':new Date(e)<=new Date()?'The test end has already passed: pick a time in the future.':'';
 const ord=t=>TESTS.map(x=>x[0]).filter(k=>t.includes(k));
 ACT.rpkt=k=>{const f=X.ctx().psf;f.tests=f.tests.includes(k)?f.tests.filter(x=>x!==k):f.tests.concat(k);f.err='';render()};
 RECINP.rpkf=el=>{const f=X.ctx().psf;f[el.dataset.k]=el.value};
 ACT.rpkgen=()=>{const ctx=X.ctx(),f=ctx.psf,has=!!((ctx.pk||{}).account||{}).email,e=schedErr(f.tests,f.start,f.end);f.err=e;if(e)return render();
  const ls=f.tests.map(TL).join(', '),t=has?'Start New Psikotes':'Generate Psikotes Account';
  recAsk({t,ok:'Yes',msg:has?'Start a new psikotes ('+esc(ls)+') for this candidate and email the invitation? The email already has a psikotes account: it keeps its password, and the older results stay as history.':'Create the psikotes account for '+esc(ls)+' and email the invitation (link, login email and password) to the candidate?',
   go:()=>X.act('Saving…',async()=>{const j=await rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes',{tests:ord(f.tests),tanggal_awal:api(f.start),tanggal_akhir:api(f.end)});ctx.psf={tests:[]};return j})})};
 ACT.rpkre=w=>{const ctx=X.ctx(),p=ctx.pk,a=p.attempt,re=w==='re',pre=re?(a.tests||[]):[];
  recForm({t:re?'Retest Psikotes':'New Psikotes',sub:(p.account||{}).email||'',ok:'Send for Approval',w:820,d:Object.assign({},...TESTS.map(([k])=>({['t_'+k]:pre.includes(k)}))),
   F:TESTS.map(([k,l])=>({k:'t_'+k,l,t:'tog'})).concat([{k:'s',l:'Start',t:'dtl',req:1},{k:'e',l:'End',t:'dtl',req:1},
    {k:'catatan',l:'Notes (why the retest)',t:'area',rows:3,max:1000,w:1,req:1,chk:v=>{const t=TESTS.map(x=>x[0]).filter(k=>on(v['t_'+k])||v['t_'+k]===true);return schedErr(t,v.s,v.e)||(String(v.catatan||'').trim().length<5?'Write why the candidate takes the psikotes again (at least 5 characters).':'')}}]),
   extra:()=>box((re?'Requests attempt '+((a.ke||1)+1)+'.':'A new psikotes for this candidate replaces the result used now.')+' The Recruitment Asst. Manager / Manager approves it first; then the attempt starts and the candidate gets the invitation (same email and password). Older results stay as history.'),
   go:b=>rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes',{tests:TESTS.map(x=>x[0]).filter(k=>b['t_'+k]),tanggal_awal:api(b.s),tanggal_akhir:api(b.e),catatan:String(b.catatan).trim()}),after:()=>X.reload()})};
 ACT.rpksched=()=>{const ctx=X.ctx(),p=ctx.pk,a=p.attempt;
  recForm({t:'Edit Psikotes Schedule',sub:((p.account||{}).email||'')+' · Attempt '+(a.ke||1),w:640,d:{s:a.tanggal_awal,e:a.tanggal_akhir},
   F:[{k:'s',l:'Start',t:'dtl',req:1},{k:'e',l:'End',t:'dtl',req:1,chk:v=>v.s&&v.e&&v.e<=v.s?'The test end must be after the start.':v.e&&new Date(String(v.e).replace(' ','T'))<=new Date()?'The test end has already passed: pick a time in the future.':''}],
   go:b=>rpApi('PATCH','candidates/'+enc(ctx.kode)+'/psikotes',{tanggal_awal:api(b.s),tanggal_akhir:api(b.e)}),after:()=>X.reload()})};
 ACT.rpkinv=()=>{const ctx=X.ctx(),em=((ctx.pk||{}).account||{}).email||'';recAsk({t:'Resend Invitation',ok:'Yes',msg:'Email the psikotes link, login email and password to '+esc(em)+' again?',
  go:()=>srvWork('Sending…',async()=>{try{const j=await rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes/invitation');toast(esc(j.message||'Data saved successfully'))}catch(e){toast(esc(e.message),'err')}})})};
 ACT.rpkreset=()=>{const ctx=X.ctx();recAsk({t:'Reset Psikotes Login',ok:'Yes',msg:'Give the candidate 3 login chances again? A session still open is ended.',go:()=>X.act('Saving…',()=>rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes/reset-login'))})};
 ACT.rpkcancel=()=>{const ctx=X.ctx(),a=ctx.pk.attempt,re=(a.ke||1)>1;if(dn(a))return;
  recAsk({t:re?'Cancel Retest':'Cancel Psikotes',ok:'Yes',d:1,msg:re?'Cancel attempt '+a.ke+'? It is removed and this step goes back to the previous attempt and its results. This only works while the candidate has not answered any test.':'Cancel this psikotes? It is removed and the candidate can no longer log in to it. This only works while the candidate has not answered any test.',
   go:()=>X.act('Saving…',()=>rpApi('DELETE','candidates/'+enc(ctx.kode)+'/psikotes/attempt'))})};
 ACT.rpkok=()=>{const ctx=X.ctx();recAsk({t:'Approve Retest',ok:'Yes',msg:'Start the retest with the requested tests and schedule, and email the invitation to the candidate?',go:()=>X.act('Saving…',()=>rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes/retest/approve',{catatan:null}))})};
 ACT.rpkno=()=>{const ctx=X.ctx();recForm({t:'Reject Retest Request',sub:'The recruiter sees the reason',ok:'Reject',w:560,F:[{k:'alasan',l:'Reason',t:'area',rows:4,req:1,w:1,chk:v=>String(v.alasan||'').trim().length<5?'Write the reason (at least 5 characters)':''}],
  go:b=>rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes/retest/reject',{alasan:String(b.alasan).trim()}),after:()=>X.reload()})};
 const useMsg=a=>'Use psikotes attempt '+(a.ke||1)+' from '+esc(ctxOf(a))+' (tested '+esc(rD(a.tested_at))+') for this candidate?';
 ACT.rpkuse=id=>{const ctx=X.ctx(),a=[ctx.pk.latest,...((PKM&&PKM.rows)||[])].find(x=>x&&String(x.id)===String(id));if(!a)return;
  recAsk({t:'Use This Psikotes Result',ok:'Yes',msg:useMsg(a)+(PKM?'':' Results, report and Pass will read it.'),go:()=>{PKM=null;X.act('Saving…',()=>rpApi('POST','candidates/'+enc(ctx.kode)+'/psikotes/use',{id_sesi:+id}))}})};
 ACT.rpkref=()=>{const ctx=X.ctx();ctx.pkBusy=1;render();rpApi('GET','candidates/'+enc(ctx.kode)+'/psikotes/account').then(j=>{ctx.pk=j.data||{};const a=ctx.pk.attempt;ctx.pkBusy=0;X.reload();
  toast('<b>Psikotes</b> '+(!a?'Status updated.':a.complete?'Status updated: all tests are done.':'Status updated: '+dn(a)+' of '+(a.tests||[]).length+' tests done.'))},e=>{ctx.pkBusy=0;toast(esc(e.message),'err');render()})};
 ACT.rpkxls=()=>{const ctx=X.ctx();srvWork('Downloading…',async()=>{try{const j=await rpApi('GET','candidates/'+enc(ctx.kode)+'/psikotes');if(typeof j.data!=='string')throw new Error(j.message||'The psikotes result is not available yet.');
  const b=atob(j.data),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const url=URL.createObjectURL(new Blob([u],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');
  a.href=url;a.download='Psikotes-'+ctx.kode+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}catch(e){toast(esc(e.message||'The psikotes result is not available yet.'),'err')}})};
 const atQ=id=>{const a=(X.ctx().pk||{}).attempt;return a&&String(a.id)===String(id)?'':'?attempt='+enc(id)};

 /* History and Result dialogs (2.12, 2.13) */
 let PKM=null;
 ACT.rpkhist=()=>{const ctx=X.ctx();PKM={k:'hist',busy:1};S.modal={k:'rpkm'};render();const me=PKM;
  rpApi('GET','candidates/'+enc(ctx.kode)+'/psikotes/history').then(j=>{if(PKM!==me)return;me.rows=(j.data||{}).attempts||[];me.busy=0;render()},e=>{if(PKM===me){me.err=e.message;me.busy=0;render()}})};
 ACT.rpkres=v=>{const [t,id]=v.split('|'),ctx=X.ctx(),all=[(ctx.pk||{}).attempt,(ctx.pk||{}).latest,...((PKM&&PKM.rows)||[])],a=all.find(x=>x&&String(x.id)===id)||{id};
  const back=PKM&&PKM.k==='hist'?PKM:null;PKM={k:'res',t,a,busy:1,back};S.modal={k:'rpkm'};render();const me=PKM;
  rpApi('GET','candidates/'+enc(ctx.kode)+'/psikotes/scores/'+t+atQ(id)).then(j=>{if(PKM!==me)return;me.d=j.data;me.busy=0;render()},()=>{if(PKM===me){me.d=null;me.busy=0;render()}})};
 const SKIP=new Set(['nama','date','dob','age','gender','education_level','status_pernikahan','posisi','poh','jabatan','jalur','total','correct','PAPI_keys','PAPI_value']);
 const LAB={PAPI_score:'Interpretation',score:'Score',ist_score:'IST score',ist_ra_score:'IST score',iq:'IQ',klasifikasi:'Classification',text:'Summary',CFIT:'CFIT',KPL:'Kraepelin'};
 const lab=k=>LAB[k]||String(k).replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
 const val=v=>v==null?'':Array.isArray(v)?(v.every(x=>x==null||typeof x!=='object')?'<ul style="margin:4px 0;padding-left:18px">'+v.map(x=>'<li>'+esc(String(x))+'</li>').join('')+'</ul>':v.map(card).join('')):typeof v==='object'?card(v):'<div style="font-size:13px;white-space:pre-wrap">'+esc(String(v))+'</div>';
 const card=o=>{if(!o||typeof o!=='object')return val(o);const tt=o.title??o.group??o.kepribadian,both=o.kepribadian&&o.title;const ds=o.description??o.deskripsi;
  const rest=Object.keys(o).filter(k=>!['title','group','kepribadian','value','subtitle','description','deskripsi','detail'].includes(k)&&o[k]!=null);
  return '<div style="border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:6px 0"><div style="display:flex;gap:6px"><b style="flex:1;font-size:13px">'+esc(both?o.kepribadian+' · '+o.title:String(tt??''))+'</b>'+(o.value!=null?tag(String(o.value),BL):'')+'</div>'+
   (o.subtitle?'<div class="mut small">'+esc(o.subtitle)+'</div>':'')+(ds!=null?(Array.isArray(ds)?val(ds):'<div class="small" style="margin-top:3px">'+esc(String(ds))+'</div>'):'')+
   rest.map(k=>typeof o[k]==='object'?'<div class="small"><b>'+esc(lab(k))+'</b>'+val(o[k])+'</div>':'<div class="small">'+esc(lab(k))+': '+esc(String(o[k]))+'</div>').join('')+(Array.isArray(o.detail)?'<div style="margin-left:10px">'+o.detail.map(card).join('')+'</div>':'')+'</div>'};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rpkm'||!PKM)return _m();const d=PKM,ctx=X.ctx(),em=((ctx.pk||{}).account||{}).email||'';let t,sub,body;
   if(d.k==='hist'){t='Psikotes History';sub=em;const ed=pkEd();
    body=d.busy?'<p class="mut">Loading…</p>':d.err?'<div class="err">'+esc(d.err)+'</div>':!(d.rows||[]).length?'<p class="mut">No psikotes for this email yet.</p>':d.rows.map(a=>'<div class="rs-card" style="'+(a.used?'background:#EFF6FF':'')+'"><div class="rs-ch"><b>Attempt '+(a.ke||1)+'</b>'+(a.latest?tag('Latest',BL):'')+(a.used?tag('Used by this candidate',G):'')+(a.running?tag('In progress',AM):'')+(old(a)?tag('Over 6 months old',AM):'')+doneChip(a)+'</div>'+
     sum(a)+'<div style="display:flex;gap:6px;margin-top:6px">'+repBtn(a)+(ed&&a.latest&&a.complete&&!a.used?B('Use This Result','rpkuse',{sm:1,p:1,id:a.id}):'')+'</div>'+tiles(a)+'</div>').join('')}
   else{t='Psikotes Result · '+TL(d.t);const a=d.a;sub=em+' · Attempt '+(a.ke||1)+(a.source?' · '+ctxOf(a):'');const x=d.d;
    body=d.busy?'<p class="mut">Loading…</p>':!x||typeof x!=='object'||!Object.keys(x).length?'<p class="mut">No result for this test yet.</p>':
     (Array.isArray(x.PAPI_keys)&&Array.isArray(x.PAPI_value)&&x.PAPI_keys.length===x.PAPI_value.length?'<b style="font-size:13px">PAPI aspects</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px">'+x.PAPI_keys.map((k,i)=>'<div style="border:1px solid var(--line);border-radius:8px;padding:4px 8px;text-align:center;font-size:12px"><b>'+esc(k)+'</b><div>'+esc(String(x.PAPI_value[i]))+'</div></div>').join('')+'</div>':'')+
     Object.keys(x).filter(k=>!SKIP.has(k)&&x[k]!=null).map(k=>'<b style="display:block;font-size:13px;margin-top:10px">'+esc(lab(k))+'</b>'+val(x[k])).join('')}
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(900px,100%);height:85vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto;flex:1"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">'+esc(t)+'</h2><p class="mut small" style="margin:2px 0 12px">'+esc(sub)+'</p>'+body+'</div><div class="mf">'+B('Close','rpkmx')+'</div></div></div>'}}
 ACT.rpkmx=()=>{const b=PKM&&PKM.back;if(b){PKM=b;render();return}PKM=null;S.modal=null;render()};

 /* Report CFIT & PAPI (2.10): built here and opened in the print window (Save as PDF) */
 ACT.rpkrep=id=>{const ctx=X.ctx(),q=atQ(id),w=window.open('','_blank');if(!w){toast('Allow pop-ups to see the report.','err');return}
  w.document.write('<title>Psikotes-'+esc(ctx.kode)+'</title><p style="font-family:sans-serif">Building report…</p>');
  const g=p=>rpApi('GET','candidates/'+enc(ctx.kode)+'/psikotes/'+p+q).then(j=>j.data,()=>null);
  Promise.all([g('scores/papi'),g('scores/cfit'),g('images')]).then(([pa,cf,im])=>{if(!pa&&!cf){w.close();return}
   try{w.document.open();w.document.write(report(pa,cf,im,ctx));w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){}},400)}catch(e){w.close();toast('<b>Report</b> The psikotes report could not be built.','err')}})};
 const report=(pa,cf,im,ctx)=>{const e=s=>esc(s==null||s===''?'-':String(s)),inf=k=>(pa&&pa[k])??(cf&&cf[k])??'-';let out='';
  const info=x=>'<table class="inf"><tr><td>Name</td><td>: '+e(x.nama)+'</td><td>Education Level</td><td>: '+e(x.education_level)+'</td></tr><tr><td>Date of Test</td><td>: '+e(x.date)+'</td><td>Marital Status</td><td>: '+e(x.status_pernikahan)+'</td></tr><tr><td>Date of Birth</td><td>: '+e(x.dob)+'</td><td>Position Applied</td><td>: '+e(x.posisi)+'</td></tr><tr><td>Age</td><td>: '+e(x.age)+'</td><td>Point of Hire</td><td>: '+e(x.poh)+'</td></tr><tr><td>Gender</td><td>: '+e(x.gender)+'</td><td></td><td></td></tr></table>';
  if(im&&typeof im==='object'){out+='<section class="pt"><h1>INTEGRITY CHECK</h1>'+info(cf||pa||{})+[['PAPI','PAPI'],['CFIT1','CFIT 1'],['CFIT2','CFIT 2'],['CFIT3','CFIT 3'],['CFIT4','CFIT 4']].map(([k,l])=>{const x=im[k]||{},ims=x.image_base64||[];
   return '<h3>'+l+'</h3>'+(ims.length?'<div>'+ims.map(b=>'<img src="data:image/jpeg;base64,'+esc(b)+'" style="width:110px;height:110px;object-fit:cover;margin:2px">').join('')+'</div>':'<p>No image</p>')+(x.time?'<p>Waktu: '+e(x.time)+'</p>':'')}).join('')+'</section>'}
  if(pa&&Array.isArray(pa.PAPI_keys)){const K=pa.PAPI_keys,V=pa.PAPI_value||[],n=K.length,cx=170,cy=170,R=140,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n,r=R*Math.min(+v||0,12)/12;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]};
   let svg='<svg width="340" height="340" viewBox="0 0 340 340">'+[2,4,6,8,10].map(v=>'<polygon fill="none" stroke="#ccc" points="'+K.map((_,i)=>pt(i,v).join(',')).join(' ')+'"/>').join('')+
    K.map((k,i)=>{const [x,y]=pt(i,12.8);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+pt(i,12)[0]+'" y2="'+pt(i,12)[1]+'" stroke="#ddd"/><text x="'+x+'" y="'+y+'" font-size="11" text-anchor="middle" dominant-baseline="middle">'+esc(k)+'</text>'}).join('')+
    '<polygon fill="rgba(19,23,48,.25)" stroke="#131730" stroke-width="2" points="'+K.map((_,i)=>pt(i,V[i]).join(',')).join(' ')+'"/>'+K.map((_,i)=>'<circle cx="'+pt(i,V[i])[0]+'" cy="'+pt(i,V[i])[1]+'" r="3" fill="#131730"/>').join('')+'</svg>';
   const sc=pa.PAPI_score||[],h=Math.ceil(sc.length/2),grp=g=>'<table class="pp"><tr><td class="gl" rowspan="'+((g.detail||[]).length*2||1)+'">'+e(g.group)+'</td>'+(g.detail||[]).map((d,i)=>(i?'<tr>':'')+'<td class="c">'+e(d.kepribadian)+'</td><td class="h">'+e(d.title)+'</td></tr><tr><td class="c">'+e(d.value)+'</td><td>'+e(d.deskripsi)+'</td></tr>').join('')+'</table>';
   out+='<section class="ls"><h1>PAPI</h1><p class="sub">Preference Inventory</p><table class="inf"><tr><td>Name :</td><td>'+e(inf('nama'))+'</td><td>Date :</td><td>'+e(inf('date'))+'</td></tr><tr><td>Age :</td><td>'+e(inf('age'))+'</td><td>Gender :</td><td>'+e(inf('gender'))+'</td></tr><tr><td>Education Level :</td><td>'+e(inf('education_level'))+'</td><td></td><td></td></tr></table>'+
    '<div style="text-align:center">'+svg+'</div><div class="two"><div>'+sc.slice(0,h).map(grp).join('')+'</div><div>'+sc.slice(h).map(grp).join('')+'</div></div><p class="ft">Generated by System</p></section>'}
  if(cf&&cf.score&&Array.isArray(cf.score.detail)){const s=cf.score,C={red:'#FCA5A5',yellow:'#FDE68A',green:'#86EFAC'};
   out+='<section class="ls"><h1>Cultural Fit Intelligence Test</h1>'+info(cf)+'<table class="cf"><tr><td class="h">TOTAL SCORE</td><td>'+e(s.total_score)+'</td><td rowspan="3">'+e(s.deskripsi)+'</td></tr><tr><td class="h">IQ</td><td>'+e(s.iq)+'</td></tr><tr><td class="h">IQ Interpretation</td><td>'+e(s.klasifikasi)+'</td></tr>'+
    s.detail.map(d=>'<tr><td class="h">'+e(d.title)+'</td><td style="background:'+(C[d.color]||'#BFDBFE')+'">'+e(d.value)+'</td><td>'+e(d.deskripsi)+'</td></tr>').join('')+'</table><p class="ft">Generated by System</p></section>'}
  return '<!doctype html><html><head><meta charset="utf-8"><title>Psikotes-'+esc(ctx.kode)+'</title><style>body{font-family:Arial,sans-serif;font-size:11px;color:#111;margin:0}section{padding:18px 22px;page-break-after:always}h1{font-size:18px;margin:0 0 4px;color:#131730}.sub{margin:0 0 8px;color:#555}'+
   '.inf td{padding:2px 8px 2px 0}.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}table.pp,table.cf{width:100%;border-collapse:collapse;margin:6px 0}.pp td,.cf td{border:1px solid #999;padding:4px;vertical-align:top}.gl{background:#475569;color:#fff;writing-mode:vertical-rl;transform:rotate(180deg);width:18px;text-align:center}.c{width:28px;text-align:center;font-weight:700}.h{font-weight:700;background:#E2E8F0}'+
   '.ft{font-style:italic;font-size:8px;color:#777;margin-top:10px}@page{size:A4}@page:not(:first){size:A4 landscape}</style></head><body>'+out+'</body></html>'};
}
