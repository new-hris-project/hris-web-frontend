/* ===== Recruitment Process: the Offering step and the candidate's C&B form, made like the old recruitment app (the user, 09-12-2026) =====
   Spec: recruitment-parity/specs/spec-process-C-offer-onboard.md §3 (Offering), §4 (C&B form), §5 (C&B Proposal card), §8 (Internal Equity).
   Uses RPROC hooks of 87 (sec, check, form, loaders, foot, cnbChip, cnbNote, hideCost) and the C&B kit RCNB of 91.
   The sheet screen is RPROC.openSheet(kode, versi) of 93. */
{const X=RPROC,K=RCNB,enc=encodeURIComponent,{tag,full}=X;
 const canV=()=>recCan('recruitment_cnb_proposal.view'),canC=()=>recCan('recruitment_cnb_proposal.create');
 const formsOnly=()=>!canV();
 const N=K.num,isOn=x=>x===true||x===1||x==='1'||x==='ya'||x==='Ya';
 const kv=(l,v)=>'<div><span>'+esc(l)+'</span><b>'+(v==null||v===''?'–':v)+'</b></div>';
 const ctxK=()=>{const c=X.ctx();return c?enc(c.kode):''};
 const name=()=>{const c=X.ctx();return c&&c.c?full(c.c):''};
 {const st=document.createElement('style');st.textContent=
  '.of-flow{display:flex;gap:0;align-items:flex-start}.of-st{flex:1;text-align:center;position:relative;min-width:0;padding:0 6px}'+
  '.of-st:before,.of-st:after{content:"";position:absolute;top:17px;height:2px;width:50%;background:var(--line)}.of-st:before{left:0}.of-st:after{right:0}.of-st:first-child:before,.of-st:last-child:after{display:none}'+
  '.of-st.lg:before{background:#16A34A}.of-st.rg:after{background:#16A34A}.of-st i{position:relative;z-index:1;display:grid;place-items:center;width:34px;height:34px;margin:0 auto 6px;border-radius:50%;font-style:normal;font-weight:700;background:#F1F5F9;color:#64748B;border:2px solid var(--line)}'+
  '.of-st i.d{background:#16A34A;border-color:#16A34A;color:#fff}.of-st i.c{background:#2563EB;border-color:#2563EB;color:#fff}.of-st b{display:block;font-size:13px}.of-st small{display:block;font-size:11.5px;color:var(--mut);margin:2px 0 6px}'+
  '.of-strip{display:flex;flex-wrap:wrap;gap:0;background:#F8FAFC;border:1px solid var(--line);border-radius:10px;padding:10px 4px;margin-bottom:12px;align-items:center}.of-strip>div{padding:2px 12px;border-right:1px solid var(--line);min-width:0}.of-strip>div:last-of-type{border-right:0}'+
  '.of-strip span{display:block;font-size:11px;color:var(--mut)}.of-strip b{font-size:12.5px}'+
  '.of-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 14px}@media(max-width:840px){.of-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.of-grid{grid-template-columns:1fr}}'+
  '.of-grid label span{display:block;font-size:12px;margin-bottom:3px}.of-grid select,.of-grid input{width:100%}'+
  '.of-ver{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:10px;display:flex;gap:12px;align-items:flex-start}.of-ver.bad{border-color:#FCA5A5;background:#FFFBFB}'+
  '.of-v{flex:none;width:40px;height:40px;border-radius:10px;background:#EFF6FF;color:#1D4ED8;display:grid;place-items:center;font-weight:800}'+
  '.of-nett{border-radius:10px;background:#F8FAFC;padding:8px 12px;text-align:right;min-width:190px}.of-nett span{display:block;font-size:11px;color:var(--mut)}.of-nett b{font-size:15px;color:#1D4ED8}'+
  '.cf-g{border:1px solid var(--line);border-radius:12px;margin-bottom:12px;overflow:hidden}.cf-gh{padding:9px 14px;background:#F8FAFC;border-bottom:1px solid var(--line);font-size:13px}.cf-gh b{margin-right:6px}'+
  '.cf-t{width:100%;border-collapse:collapse;font-size:12.5px}.cf-t th{text-align:left;font-size:11px;letter-spacing:.03em;color:var(--mut);padding:7px 12px;font-weight:600;border-bottom:1px solid var(--line)}.cf-t th:last-child,.cf-t td:last-child{text-align:right}'+
  '.cf-t td{padding:7px 12px;border-bottom:1px solid #F1F5F9;vertical-align:top}.cf-t tr:nth-child(even) td{background:#FAFBFC}.cf-t small{display:block;color:var(--mut);font-size:11px}'+
  '.cf-tag{display:inline-block;font-size:10px;font-weight:700;border-radius:4px;padding:0 5px;margin-left:4px;background:#F1F5F9;color:#475569;text-transform:uppercase}.cf-tag.n{background:#FEF3C7;color:#B45309}'+
  '.ce-row td{padding:6px 8px}.ce-row input,.ce-row select{font-size:12.5px}.ce-amt{display:flex;gap:4px;align-items:center}.ce-amt select{width:78px;flex:none}.ce-amt input{flex:1;min-width:0;text-align:right}'+
  '.of-sig{width:120px;height:44px;border:1px solid var(--line);border-radius:8px;display:grid;place-items:center;overflow:hidden;background:#fff;flex:none}.of-sig.w{border-color:#F59E0B}.of-sig img{max-width:100%;max-height:100%}';
  document.head.appendChild(st)}

 /* ---------- loading (§3.1): offerings + C&B form; with the C&B key the proposals and the options too ---------- */
 const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout: the API did not answer within 20 seconds')),ms))]);
 const loadCps=async ctx=>{const go=()=>withTimeout(rpApi('GET','candidates/'+enc(ctx.kode)+'/cnb-proposals'),20000);
  try{let j;try{j=await go()}catch(e){if(/^timeout/.test(e.message))j=await go();else throw e}ctx.cps=j.data||[];ctx.cpsErr=null}
  catch(e){ctx.cpsErr=/^timeout/.test(e.message)?e.message:'HTTP '+(e.status||'no response')+(e.message?': '+e.message:'');if(!ctx.cps)ctx.cps=null}};
 const loadOpt=async(ctx,co)=>{const q=co?'?kode_perusahaan='+enc(co):'';const d=(await rpApi('GET','candidates/'+enc(ctx.kode)+'/cnb-proposals/options'+q)).data||{};if(!co)ctx.opt=d;return d};
 /* the HRIS settings the placement still misses (the user, 15-12-2026): a warning here, refused at Send to VP HR. Loaded after the page, it
    asks HRIS through the portal; not asked once the placement is locked */
 const loadHc=ctx=>{const o=ctx.opt;if(!canC()||!ready(o)||o.penempatan_terkunci){ctx.hc=null;return}
  const n=ctx.hcN=(ctx.hcN||0)+1;rpApi('GET','candidates/'+enc(ctx.kode)+'/cnb-proposals/cek-penempatan').then(j=>j.data||null,e=>({ran:false,message:e.message,problems:[]}))
   .then(d=>{if(ctx.hcN!==n||X.ctx()!==ctx)return;ctx.hc=d;render()})};
 /* the HRIS menu that fixes a problem, for the button next to it */
 const HCR={kpp:'/kpp',bpjs_tk:'/npp_bpjs_tk',bpjs_kes:'/npp_bpjs_kes',bpjs_kes_magang:'/npp_bpjs_kes',pph:'/pph_template'};
 const hcBox=ctx=>{const h=ctx.hc;if(!h||ctx.pl||(ctx.opt||{}).penempatan_terkunci)return '';
  if(!h.ran)return h.message?K.box('w','Kelengkapan setting di HRIS belum bisa dicek: '+esc(h.message))+B('Cek lagi','rochc',{sm:1,i:'refresh'}):'';
  const l=h.problems||[];if(!l.length)return '';
  return K.box('w','<b>'+l.length+' setting HRIS belum cocok untuk penempatan ini.</b> Proposal belum bisa dikirim ke VP HR sampai semuanya beres.<ul style="margin:6px 0 0;padding-left:18px">'+
   l.map(p=>'<li><b>'+esc(p.bagian)+':</b> '+esc(p.pesan)+(p.menu?' Atur di <b>'+esc(p.menu)+'</b>.':'')+(HCR[p.kode]&&!canMenu(HCR[p.kode])?' <span class="mut">Anda tidak punya akses menu ini; minta admin HRIS atau payroll yang mengaturnya.</span>':'')+'</li>').join('')+'</ul>')+
   '<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">'+[...new Map(l.filter(p=>HCR[p.kode]&&canMenu(HCR[p.kode])).map(p=>[HCR[p.kode],p])).values()].map(p=>B('Buka '+p.menu.split(' › ')[0],'rochcgo',{sm:1,p:1,i:'edit',id:HCR[p.kode]})).join('')+B('Cek lagi','rochc',{sm:1,i:'refresh'})+'</div>'};
 ACT.rochcgo=r=>go(r);
 ACT.rochc=()=>{const ctx=X.ctx();if(ctx){toast('Mengecek setting HRIS…');loadHc(ctx)}};
 let PT=null;const ptkps=()=>PT||(PT=rpApi('GET','candidate-masters').then(j=>((j.data||{}).tipe_ptkp||[]),()=>{PT=null;return []}));
 X.loaders.push(async ctx=>{const so=X.stepOf(ctx.step),hasCnb=!!so&&(so.s.forms||[]).some(f=>f.jenis_form==='cnb_form'),k=enc(ctx.kode);
  if(ctx.step!=='offering'&&!hasCnb){ctx.cnb=null;return}
  const jobs=[rpApi('GET','candidates/'+k+'/cnb').then(j=>{ctx.cnb=j.data||null},e=>{if(e.status===404){ctx.cnb=null;return}throw e})];
  if(ctx.step==='offering'){jobs.push(rpApi('GET','candidates/'+k+'/offerings').then(j=>{ctx.ofs=j.data||[]},e=>{ctx.ofs=[];toast(esc(e.message),'err')}));
   if(canV())jobs.push(loadCps(ctx),loadOpt(ctx).catch(e=>{ctx.optErr=e.message}),ptkps().then(r=>{ctx.ptkp=r}))}
  await Promise.all(jobs);if(ctx.step==='offering'&&canV())loadHc(ctx)});

 /* ---------- the candidate's C&B form (§4) ---------- */
 const payConf=c=>!!c&&c.status==='confirmed'&&!!c.payroll_confirmed_at;
 X.cnbChip=(ctx)=>{const c=ctx.cnb||{};if(c.status==='submitted')return tag('Waiting HR','#B45309');
  if(c.status==='confirmed')return payConf(c)?tag('Confirmed','#16A34A'):tag('Waiting payroll','#1E40AF');
  const f=X.FST[c.status||'not_started']||X.FST.not_started;return tag(f[0],f[1])};
 X.cnbNote=(ctx,f)=>{const c=ctx.cnb||{},t=(s,col)=>'<p class="small" style="margin:0 0 10px;color:'+(col||'var(--mut)')+'">'+esc(s)+'</p>';
  const who=(n,a)=>n||a?' ('+[n,a?K.date(a,1):''].filter(Boolean).join(' · ')+')':'';
  if(c.status==='submitted')return t('Sent'+(c.submitted_at?' '+K.date(c.submitted_at,1):'')+'. Step 1 of 2: the recruiter checks it, then confirms it or rejects it to send it back to the candidate. Payroll confirms it after that.');
  if(c.status==='confirmed'&&payConf(c))return t('Confirmed by HR'+who(c.hr_confirmed_by_nama,c.hr_confirmed_at)+' and by payroll ('+[c.payroll_confirmed_by_nama,K.date(c.payroll_confirmed_at,1)].filter(Boolean).join(' · ')+'). The C&B proposal can be made.');
  if(c.status==='confirmed')return t('Step 1 done: confirmed by HR'+who(c.hr_confirmed_by_nama,c.hr_confirmed_at)+'. Step 2: payroll checks it, edits it when needed, then confirms it before the C&B proposal.');
  if(c.status==='rejected')return t('Sent back to the candidate to fix'+(c.catatan?': '+String(c.catatan).trim().replace(/[.\s]+$/,''):'')+'. It comes back here once they submit it again.','#B91C1C');
  return t('Not sent yet. The candidate fills it in on the career portal (Portal 2).')};
 X.check.cnb_payroll=ctx=>{const c=ctx.cnb||{};return [{label:'C&B Form by Payroll',done:payConf(c),detail:c.status!=='confirmed'?'After HR confirms it':payConf(c)?'Confirmed':'Waiting for payroll to confirm'}]};
 const LBL0={gaji_pokok:'Basic Salary',tunjangan_kinerja_jabatan:'Performance / Position Allowance',tunjangan_makan:'Meal Allowance',tunjangan_transportasi:'Transport Allowance',tunjangan_komunikasi:'Communication Allowance',
  tunjangan_pajak:'Tax Allowance',lembur:'Overtime',tunjangan_lainnya:'Other Allowance',thr:'THR',bonus:'Bonus',bantuan_perjalanan_cuti:'Leave Travel Assistance',tunjangan_cuti:'Leave Allowance',tunjangan_tahunan_lainnya:'Other Annual Allowance',
  bpjs_ketenagakerjaan:'BPJS Ketenagakerjaan',bpjs_kesehatan:'BPJS Kesehatan',medical_rawat_jalan:'Outpatient',rawat_inap_tarif_kamar:'Inpatient Room Rate',rawat_inap_batas_klaim:'Inpatient Claim Limit',asuransi:'Insurance',hari_cuti:'Leave Days',
  kendaraan_operasional:'Operational Vehicle',car_ownership_program:'Car Ownership Program',benefit_lainnya:'Other Benefits'};
 const OLDG=[['Monthly salary & allowances','Per month','gaji_pokok tunjangan_kinerja_jabatan tunjangan_makan tunjangan_transportasi tunjangan_komunikasi tunjangan_pajak lembur tunjangan_lainnya'],
  ['Yearly allowances','Per year','thr bonus bantuan_perjalanan_cuti tunjangan_cuti tunjangan_tahunan_lainnya'],
  ['Benefits','Facilities & insurance','bpjs_ketenagakerjaan bpjs_kesehatan medical_rawat_jalan rawat_inap_tarif_kamar rawat_inap_batas_klaim asuransi hari_cuti kendaraan_operasional car_ownership_program benefit_lainnya']];
 const keyOf=it=>it.kode_field||it.kode_komponen;
 const filled=it=>!!it&&(N(it.jumlah)!=null||(it.ya_tidak!=null&&it.ya_tidak!=='')||N(it.hari)!=null||N(it.tenor_tahun)!=null||!!it.keterangan);
 const hintOf=t=>({A:'Per month',C:'Per year',D:'Facilities & insurance'})[String(t||'').trim()[0]]||'';
 const isB=s=>s.lines.some(d=>d.kode_field==='thp_lainnya');
 /* sections of the template, each line with its filled rows: [{t,hint,lines:[d],rows:[{d,u,c,e}]}] */
 const cnbGroups=c=>{const D=c.definisi||[],by={};(c.items||[]).forEach(it=>{const k=keyOf(it),u=it.urutan||1;((by[k]=by[k]||{})[u]=by[k][u]||{})[it.sisi==='expected'?'e':'c']=it});
  const rowsOf=d=>Object.keys(by[d.kode_field]||{}).map(Number).sort((a,b)=>a-b).map(u=>Object.assign({d,u},by[d.kode_field][u])).filter(r=>filled(r.c)||filled(r.e));
  let secs=[];
  if(D.length){const ix={};D.forEach(d=>{let s=ix[d.seksi];if(!s){s=ix[d.seksi]={t:d.seksi_judul||d.seksi,lines:[]};secs.push(s)}s.lines.push(d)});secs.forEach(s=>{s.hint=hintOf(s.t)})}
  else secs=OLDG.map(([t,h,ks])=>({t,hint:h,lines:ks.split(' ').map(k=>({kode_field:k,label:LBL0[k]||k,cnb_isian:/hari_cuti/.test(k)?'hari':'amount'}))}));
  secs.forEach(s=>{s.rows=[].concat(...s.lines.map(rowsOf))});
  const known=new Set([].concat(...secs.map(s=>s.lines.map(d=>d.kode_field))));
  const ex=Object.keys(by).filter(k=>!known.has(k));
  if(ex.length)secs.push({t:'Other (removed from the template)',hint:"Kept from the candidate's answers",lines:[],rows:[].concat(...ex.map(k=>Object.keys(by[k]).map(Number).map(u=>Object.assign({d:{kode_field:k,label:LBL0[k]||k}},{u},by[k][u]))))});
  return secs};
 const valCell=(it,d,named)=>{if(!filled(it))return '<span class="mut">—</span>';const p=[];
  if(it.ya_tidak!=null&&it.ya_tidak!=='')p.push(isOn(it.ya_tidak)?'<span style="color:#16A34A">✓ Yes</span>':'<span style="color:#DC2626">✗ No</span>');
  if(N(it.hari)!=null)p.push(it.hari+' day(s)');if(N(it.jumlah)!=null)p.push(K.rp(it.jumlah)+(it.basis?'<span class="cf-tag'+(it.basis==='nett'?' n':'')+'">'+esc(it.basis==='nett'?'Nett':'Gross')+'</span>':''));
  if(N(it.tenor_tahun)!=null)p.push(it.tenor_tahun+' year(s)');
  return p.join(' · ')+(it.keterangan&&!named?'<small>'+esc(it.keterangan)+'</small>':'')};
 const chgCell=(c,e)=>{const a=c&&N(c.jumlah),b=e&&N(e.jumlah);if(a==null||b==null)return '<span class="mut">—</span>';const d=b-a,diff=(c.basis||null)!==(e.basis||null);
  if(!diff&&d===0)return '<span class="mut">Same</span>';
  const s=(d>=0?'+':'−')+' '+K.rp(Math.abs(d))+(a>0?' ('+(d>=0?'+':'−')+Math.round(Math.abs(d)/a*100)+'%)':'');
  const B2=x=>x?x[0].toUpperCase()+x.slice(1):'No basis';
  return diff?'<span title="Approximate: current and expected use a different basis (gross is before tax, nett is after tax)." style="color:'+(d>=0?'#15803D':'#B91C1C')+'">± '+(d>=0?'↑ ':'↓ ')+esc(s.slice(2))+'<small style="color:#B45309">'+esc(B2(c.basis)+' vs '+B2(e.basis))+'</small></span>':
   '<span style="color:'+(d>=0?'#15803D':'#B91C1C')+';font-weight:600">'+esc(s)+'</span>'};
 const rowName=r=>{const d=r.d||{},it=r.c||r.e||{},rep=d.berulang||!d.label;
  if(rep){const nm=it.nama_komponen||((d.cnb_isian||'amount')==='amount'&&d.berulang?it.keterangan:'')||it.nama;if(nm)return {t:nm,cap:d.label||'',named:true}}
  return {t:String(d.kode_field||'').startsWith('#')?d.label+' ('+d.kode_field.slice(1)+')':(d.label||LBL0[d.kode_field]||d.kode_field),cap:'',named:false}};
 const cnbTable=(rows)=>'<table class="cf-t"><colgroup><col style="width:33%"><col style="width:25%"><col style="width:25%"><col style="width:17%"></colgroup><thead><tr><th>COMPONENT</th><th>CURRENT</th><th>EXPECTED</th><th>CHANGE</th></tr></thead><tbody>'+
  rows.map(r=>{const n=r.fixed?{t:r.fixed,cap:'',named:false}:rowName(r),by=(r.c&&r.c.created_by_nama)||(r.e&&r.e.created_by_nama);
   return '<tr><td><b style="font-weight:600">'+esc(n.t)+'</b>'+(n.cap?'<small>'+esc(n.cap)+'</small>':'')+(by?'<small style="color:#B45309">Created by '+esc(by)+'</small>':'')+'</td><td>'+valCell(r.c,r.d,n.named)+'</td><td>'+valCell(r.e,r.d,n.named)+'</td><td>'+chgCell(r.c,r.e)+'</td></tr>'}).join('')+'</tbody></table>';
 /* SectionCnbForm (§4.1), expanded */
 const cnbView=(ctx)=>{const c=ctx.cnb;
  if(!c||!c.submitted_at)return K.box('w',c&&c.status==='rejected'?'Sent back to the candidate'+(c.catatan?': '+esc(c.catatan):'')+'. Waiting for the candidate to submit it again in Portal 2.':'Waiting for the candidate to submit the C&amp;B form in Portal 2.','clock');
  let h='<div class="cb-kv" style="margin-bottom:12px;background:#F8FAFC;border-radius:10px;padding:10px 12px">'+kv('Current job',esc(c.posisi_saat_ini||'—')+(c.perusahaan_saat_ini?'<span style="font-weight:400;color:var(--mut)">'+esc(c.perusahaan_saat_ini)+'</span>':''))+kv('PTKP',esc(c.kode_tipe_ptkp||'—'))+'</div>';
  const secs=cnbGroups(c),cards=[];let bAt=-1;
  secs.forEach(s=>{if(isB(s)){const rows=[{fixed:'Take home pay / month',c:N(c.thp_saat_ini)!=null?{jumlah:c.thp_saat_ini,basis:'nett'}:null,e:N(c.thp_diharapkan)!=null?{jumlah:c.thp_diharapkan,basis:'nett'}:null}].concat(s.rows);
    if(N(c.thp_saat_ini)!=null||N(c.thp_diharapkan)!=null||s.rows.length)cards.push({b:1,h:'<div class="cf-g"><div class="cf-gh"><b>B. Take Home Pay / Month (Nett)</b><span class="mut">· Per month, nett · '+rows.length+' filled</span></div>'+cnbTable(rows)+'</div>'});return}
   if(bAt<0&&!/^\s*A/.test(s.t))bAt=cards.length;
   if(s.rows.length)cards.push({h:'<div class="cf-g"><div class="cf-gh"><b>'+esc(s.t)+'</b><span class="mut">'+(s.hint?'· '+esc(s.hint)+' ':'')+'· '+s.rows.length+' filled</span></div>'+cnbTable(s.rows)+'</div>'})});
  /* template without a B section (thp_lainnya): the THP the candidate typed still shows (the portal form always asks it) */
  if(!secs.some(isB)&&(N(c.thp_saat_ini)!=null||N(c.thp_diharapkan)!=null))cards.push({b:1,h:'<div class="cf-g"><div class="cf-gh"><b>B. Take Home Pay / Month (Nett)</b><span class="mut">· Per month, nett · 1 filled</span></div>'+cnbTable([{fixed:'Take home pay / month',c:N(c.thp_saat_ini)!=null?{jumlah:c.thp_saat_ini,basis:'nett'}:null,e:N(c.thp_diharapkan)!=null?{jumlah:c.thp_diharapkan,basis:'nett'}:null}])+'</div>'});
  {const bi=cards.findIndex(x=>x.b);if(bi>=0){const [b]=cards.splice(bi,1);const at=cards.findIndex((x,i)=>i>=0&&!x.b&&!/<b>\s*A/.test(x.h));cards.splice(at<0?cards.length:at,0,b)}}
  h+=cards.length?cards.map(x=>x.h).join(''):K.box('g','No component filled in.');
  const ps=c.payslips||[];if(ps.length)h+='<p style="font-weight:600;margin:10px 0 6px">Pay slips ('+ps.length+')</p><div style="display:flex;gap:10px;flex-wrap:wrap">'+ps.map(p=>'<button type="button" class="btn" data-act="rocfps" data-id="'+esc(p.id)+'" style="width:280px;justify-content:flex-start;text-align:left">'+ic('dl',16)+'<span style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis">'+esc(p.file_nama_file||'Pay slip '+p.id)+'</b><span class="mut small">Uploaded '+esc(K.date(p.file_uploaded_at))+'</span></span></button>').join('')+'</div>';
  return h};
 ACT.rocfps=id=>srvWork('Downloading…',async()=>{try{await recDownload('candidates/'+ctxK()+'/cnb/payslips/'+enc(id)+'/file','payslip-'+id)}catch(e){toast(esc(e.message),'err')}});
 /* the payroll buttons (§4.2) */
 const payActs=ctx=>{const c=ctx.cnb,so=X.stepOf(ctx.step);if(!c||!canC()||!X.inProc()||!so||so.s.progress==='passed'||c.status!=='confirmed')return '';
  return payConf(c)?B('Unconfirm','rocfun',{sm:1,i:'lock'}).replace('<button','<button style="color:#B45309"'):B('Edit','rocfed',{sm:1,i:'edit'})+B('Confirm (Payroll)','rocfok',{sm:1,p:1}).replace('class="btn p sm"','class="btn p sm" style="background:#16A34A;border-color:#16A34A"')};
 ACT.rocfun=()=>recAsk({t:'Unconfirm C&B Form',ok:'Unconfirm',msg:"Your payroll confirmation is taken back so you can edit the form; the recruiter's confirmation stays. New C&amp;B proposal versions wait until you confirm it again.",
  go:()=>X.act('Saving…',()=>rpApi('POST','candidates/'+ctxK()+'/cnb/unconfirm'))});
 ACT.rocfok=()=>recAsk({t:'Confirm C&B Form (Payroll)',ok:'Confirm',msg:'The recruiter has confirmed this C&amp;B form. Confirm it as payroll to start the C&amp;B proposal? Use Edit first if a line needs changing.',
  go:()=>X.act('Saving…',()=>rpApi('POST','candidates/'+ctxK()+'/cnb/confirm'))});
 /* the block in the step: payroll in Offering gets a button and a side panel; elsewhere the form shows in place */
 const inPanel=ctx=>ctx.step==='offering'&&!formsOnly();
 X.form.cnb_form=(ctx)=>{if(inPanel(ctx)){const c=ctx.cnb||{},turn=(c.status==='submitted'&&recCan('recruitment_process.confirm_form'))||(c.status==='confirmed'&&!payConf(c)&&canC());
   return B('Open C&B Form','rocfopen',{p:turn,i:'eye'})}
  return cnbView(ctx)+(payActs(ctx)?'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">'+payActs(ctx)+'</div>':'')};
 ACT.rocfopen=()=>{S.modal={k:'rocf'};render()};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rocf')return _m();const ctx=X.ctx();if(!ctx)return _m();
   const so=X.stepOf(ctx.step),f=so&&(so.s.forms||[]).find(x=>x.jenis_form==='cnb_form')||{},c=ctx.cnb||{};
   const rev=X.inProc()&&so&&so.s.progress!=='passed'&&f.status==='submitted';
   const acts=(rev&&recCan('recruitment_process.reject_form')?B('Reject','rsfno',{d:1,id:'cnb_form'}):'')+(rev&&recCan('recruitment_process.confirm_form')?B('Confirm','rsfok',{p:1,id:'cnb_form'}):'')+payActs(ctx).replace(/ sm"/g,'"').replace(/btn sm/g,'btn').replace(/btn p sm/g,'btn p');
   return '<div class="ov r" style="background:rgba(15,23,42,.45)"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(980px,100%);display:flex;flex-direction:column;padding:0">'+
    '<div style="display:flex;gap:10px;align-items:center;padding:18px 20px 14px 24px;border-bottom:1px solid var(--line)"><div style="flex:1;min-width:0"><h2 id="mdt" style="font-size:19px;font-weight:700;margin:0">C&amp;B Form</h2><p class="mut small" style="margin:2px 0 0">'+esc(name()+' · '+ctx.kode)+'</p></div>'+
    X.cnbChip(ctx,f)+B('','rocfx',{sm:1,i:'x'}).replace('<button','<button title="Close" aria-label="Close"')+'</div>'+
    '<div style="flex:1;overflow:auto;padding:16px 24px">'+X.cnbNote(ctx,f)+cnbView(ctx)+'</div>'+
    (acts?'<div style="display:flex;gap:10px;justify-content:flex-end;padding:12px 24px;border-top:1px solid var(--line)">'+acts+'</div>':'')+'</aside></div>'}}
 ACT.rocfx=()=>{S.modal=null;render()};

 /* ---------- the payroll edit of the C&B form (§4.3) ---------- */
 let EF=null;const mkCell=it=>({basis:it&&it.basis||'',jumlah:it&&N(it.jumlah)!=null?String(+it.jumlah):'',ya_tidak:it&&it.ya_tidak!=null&&it.ya_tidak!==''?(isOn(it.ya_tidak)?'1':'0'):'',
  hari:it&&N(it.hari)!=null?String(it.hari):'',tenor:it&&N(it.tenor_tahun)!=null?String(it.tenor_tahun):'',ket:it&&it.keterangan||''});
 const isComp=d=>String(d.kode_field||'').startsWith('#')||!!d.komponen;
 const isOther=d=>!!d.berulang&&(d.cnb_isian||'amount')==='amount'&&!d.kode_komponen_gaji;
 const cellFilled=x=>x.jumlah!==''||x.ya_tidak!==''||x.hari!==''||x.tenor!==''||x.ket!=='';
 let rid=0;
 ACT.rocfed=()=>{const ctx=X.ctx(),c=ctx&&ctx.cnb;if(!c)return;const D=c.definisi||[],by={};
  (c.items||[]).forEach(it=>{const k=keyOf(it),u=it.urutan||1;((by[k]=by[k]||{})[u]=by[k][u]||{})[it.sisi==='expected'?'e':'c']=it});
  const rows=[];const add=(d,u,p)=>rows.push({id:++rid,d,key:d.kode_field,u,nm:(p&&((p.c&&p.c.nama_komponen)||(p.e&&p.e.nama_komponen)||(d.berulang&&((p.c&&p.c.keterangan)||(p.e&&p.e.keterangan)))))||'',
   c:mkCell(p&&p.c),e:mkCell(p&&p.e),candC:!!(p&&p.c&&filled(p.c)&&!p.c.created_by_nama),candE:!!(p&&p.e&&filled(p.e)&&!p.e.created_by_nama),by:(p&&((p.c&&p.c.created_by_nama)||(p.e&&p.e.created_by_nama)))||''});
  D.forEach(d=>{const us=Object.keys(by[d.kode_field]||{}).map(Number).sort((a,b)=>a-b);if(!us.length&&!d.berulang&&!isComp(d)){add(d,1,null);return}us.forEach(u=>add(d,u,by[d.kode_field][u]))});
  Object.keys(by).filter(k=>!D.some(d=>d.kode_field===k)).forEach(k=>Object.keys(by[k]).forEach(u=>add({kode_field:k,label:LBL0[k]||k,seksi:'__x',seksi_judul:'Other (removed from the template)'},+u,by[k][u])));
  rows.forEach(r=>{['c','e'].forEach(s=>{if(!r[s].basis&&(r.d.cnb_isian||'amount')==='amount')r[s].basis=(((r.d.basis_default||[])[0]||{})[s==='c'?'current':'expected'])||(((r.d.basis_default||[])[0]||{}).current)||'gross'})});
  EF={c,rows,v:{kode_tipe_ptkp:c.kode_tipe_ptkp||'',posisi_saat_ini:c.posisi_saat_ini||'',perusahaan_saat_ini:c.perusahaan_saat_ini||'',thp_saat_ini:N(c.thp_saat_ini)!=null?String(+c.thp_saat_ini):'',thp_diharapkan:N(c.thp_diharapkan)!=null?String(+c.thp_diharapkan):''},
   e:{},load:true,ptkp:[],comps:[],others:[]};S.modal={k:'rocfe'};render();const me=EF;
  Promise.all([ptkps(),rpApi('GET','candidates/'+ctxK()+'/cnb/components').then(j=>j.data||{},()=>null)]).then(([p,cp])=>{if(EF!==me)return;me.ptkp=p||[];me.comps=(cp&&cp.komponen)||[];me.others=(cp&&cp.lainnya)||[];me.load=false;render()})};
 const secsOfEF=()=>{const out=[],ix={};const sec=d=>{const k=d.seksi||'__x';let s=ix[k];if(!s){s=ix[k]={id:k,t:d.seksi_judul||k,lines:[]};out.push(s)}return s};
  (EF.c.definisi||[]).forEach(d=>sec(d).lines.push(d));EF.rows.forEach(r=>{const s=sec(r.d);if(!s.lines.includes(r.d))s.lines.push(r.d)});
  const bi=out.findIndex(isB);if(bi>=0){const [b]=out.splice(bi,1);const at=out.findIndex(s=>!/^\s*A/.test(s.t));out.splice(at<0?out.length:at,0,b)}return out};
 const money=(k,v,neg)=>'<input inputmode="numeric" data-recinp="rocfe" data-k="'+k+'" value="'+esc(v)+'" placeholder="'+(neg?'Amount (boleh minus)':'Amount')+'">';
 const cellIn=(r,s,fixedNett)=>{const x=r[s],t=r.d.cnb_isian||'amount',k=r.id+'|'+s+'|';
  const yn='<select data-chg="rocfes" data-k="'+k+'ya_tidak" style="width:86px"><option value="">–</option><option value="1"'+(x.ya_tidak==='1'?' selected':'')+'>Yes</option><option value="0"'+(x.ya_tidak==='0'?' selected':'')+'>No</option></select>';
  if(t==='amount')return '<div class="ce-amt">'+(fixedNett?'<span class="cf-tag n" style="margin:0 4px 0 0">Nett</span>':'<select data-chg="rocfes" data-k="'+k+'basis"><option value="gross"'+(x.basis!=='nett'?' selected':'')+'>Gross</option><option value="nett"'+(x.basis==='nett'?' selected':'')+'>Nett</option></select>')+money(k+'jumlah',x.jumlah,isOther(r.d))+'</div>';
  if(t==='ya_tidak')return yn;
  if(t==='ya_tidak_amount_tenor')return '<div class="ce-amt">'+yn+money(k+'jumlah',x.jumlah)+'<input inputmode="numeric" data-recinp="rocfe" data-k="'+k+'tenor" value="'+esc(x.tenor)+'" placeholder="Years" style="width:60px;flex:none"></div>';
  if(t==='hari')return '<input inputmode="numeric" data-recinp="rocfe" data-k="'+k+'hari" value="'+esc(x.hari)+'" placeholder="Days" style="width:100px">';
  return '<div class="ce-amt">'+(t==='ya_tidak_teks'?yn:'')+'<input data-recinp="rocfe" data-k="'+k+'ket" value="'+esc(x.ket)+'" placeholder="Description"></div>'};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rocfe'||!EF)return _m();const F=EF,v=F.v;
   if(F.load)return '<div class="ov c"><div class="md" style="width:min(600px,100%)"><div class="mh"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">C&amp;B Form · Edit by payroll</h2><div class="card empty" role="status" style="min-height:160px">Loading…</div></div></div></div>';
   const hdr='<div class="of-grid" style="background:#F8FAFC;border-radius:10px;padding:12px;margin-bottom:10px"><label><span>PTKP Status *</span><select data-chg="rocfes" data-k="h|kode_tipe_ptkp"><option value="">Choose</option>'+
    F.ptkp.map(p=>'<option value="'+esc(p.kode)+'"'+(v.kode_tipe_ptkp===p.kode?' selected':'')+'>('+esc(p.kode)+') '+esc(p.nama||'')+'</option>').join('')+(v.kode_tipe_ptkp&&!F.ptkp.some(p=>p.kode===v.kode_tipe_ptkp)?'<option selected value="'+esc(v.kode_tipe_ptkp)+'">'+esc(v.kode_tipe_ptkp)+'</option>':'')+'</select>'+
    (F.e.ptkp?'<span class="err" style="font-size:11.5px">'+esc(F.e.ptkp)+'</span>':'')+(!F.ptkp.length?'<span class="mut" style="font-size:11px">The PTKP master is empty.</span>':'')+'</label>'+
    '<label><span>Current position</span><input data-recinp="rocfe" data-k="h|posisi_saat_ini" value="'+esc(v.posisi_saat_ini)+'"></label><label><span>Current company</span><input data-recinp="rocfe" data-k="h|perusahaan_saat_ini" value="'+esc(v.perusahaan_saat_ini)+'"></label></div>';
   const secs=secsOfEF();let body='';
   const noB=!secs.some(isB),bBlk='<div class="cf-g"><div class="cf-gh"><b>B. Take Home Pay / Month (Nett)</b><span class="mut">· Per month, nett</span></div><table class="cf-t"><colgroup><col style="width:30%"><col style="width:33%"><col style="width:33%"><col style="width:40px"></colgroup><thead><tr><th>COMPONENT</th><th>CURRENT</th><th>EXPECTED</th><th></th></tr></thead><tbody><tr class="ce-row"><td><b style="font-weight:600">Take home pay / month *</b>'+(F.e.thp?'<small style="color:#DC2626">'+esc(F.e.thp)+'</small>':'')+'</td><td><div class="ce-amt"><span class="cf-tag n">Nett</span>'+money('h|thp_saat_ini',v.thp_saat_ini)+'</div></td><td><div class="ce-amt"><span class="cf-tag n">Nett</span>'+money('h|thp_diharapkan',v.thp_diharapkan)+'</div></td><td></td></tr></tbody></table></div>';
   secs.forEach((s,si)=>{if(noB&&si===1)body+=bBlk;const rows=F.rows.filter(r=>s.lines.includes(r.d)),b=isB(s);
    const head='<div class="cf-g"><div class="cf-gh"><b>'+esc(b?'B. Take Home Pay / Month (Nett)':s.t)+'</b><span class="mut">'+(hintOf(s.t)?'· '+esc(b?'Per month, nett':hintOf(s.t))+' ':'')+'· '+rows.filter(r=>cellFilled(r.c)||cellFilled(r.e)).length+' filled</span></div>'+
     '<table class="cf-t"><colgroup><col style="width:30%"><col style="width:33%"><col style="width:33%"><col style="width:40px"></colgroup><thead><tr><th>COMPONENT</th><th>CURRENT</th><th>EXPECTED</th><th></th></tr></thead><tbody>';
    let tr=b?'<tr class="ce-row"><td><b style="font-weight:600">Take home pay / month *</b>'+(F.e.thp?'<small style="color:#DC2626">'+esc(F.e.thp)+'</small>':'')+'</td><td><div class="ce-amt"><span class="cf-tag n">Nett</span>'+money('h|thp_saat_ini',v.thp_saat_ini)+'</div></td><td><div class="ce-amt"><span class="cf-tag n">Nett</span>'+money('h|thp_diharapkan',v.thp_diharapkan)+'</div></td><td></td></tr>':'';
    rows.forEach(r=>{const d=r.d,cand=r.candC||r.candE,rep=!!d.berulang,lab=isComp(d)&&String(d.kode_field).startsWith('#')?d.label+' ('+d.kode_field.slice(1)+')':(d.label||d.kode_field);
     const rm=!cand&&(rep||isComp(d)||cellFilled(r.c)||cellFilled(r.e));
     tr+='<tr class="ce-row"><td>'+(rep?'<small>'+esc(d.label||'')+(r.by?' · Added by '+esc(r.by):'')+'</small><input data-recinp="rocfe" data-k="'+r.id+'|n|nm" value="'+esc(r.nm)+'" placeholder="Name of this line" style="width:100%">':
      '<b style="font-weight:600">'+esc(lab)+'</b>'+(isComp(d)?'<small>Salary component</small>':'')+(r.by?'<small style="color:#B45309">Added by '+esc(r.by)+'</small>':''))+'</td>'+
      '<td>'+cellIn(r,'c',b)+'</td><td>'+cellIn(r,'e',b)+'</td><td>'+(cand?'<span title="Filled by the candidate: can be changed, not removed" class="mut">'+ic('lock',14)+'</span>':
      rm?B('','rocfedel',{sm:1,i:'trash',id:r.id}).replace('<button','<button title="'+(rep||isComp(d)?'Remove this line':'Clear this line')+'" aria-label="Remove"'):'')+'</td></tr>'});
    const comps=F.comps.filter(x=>(x.seksi||'')===s.id&&!F.rows.some(r=>r.key===x.kode_field)),oth=s.lines.filter(isOther).concat(F.others.filter(x=>(x.seksi||'')===s.id&&!s.lines.some(l=>l.kode_field===x.kode_field)));
    if(comps.length||oth.length){const full7=k=>F.rows.filter(r=>r.key===k).length>=7;
     tr+='<tr><td colspan="4" style="background:#fff"><div style="display:flex;gap:8px;align-items:center"><span class="small" style="font-weight:600">'+(comps.length?'Add line':'Add '+esc((oth[0]||{}).label||'Other')+' line')+'</span>'+
      '<select data-chg="rocfeadd" data-k="'+esc(s.id)+'" style="max-width:340px"><option value="">Choose…</option>'+
      (comps.length?'<optgroup label="Salary component — pick a payroll component, e.g. a pay the candidate forgot">'+comps.map(x=>'<option value="c|'+esc(x.kode_field)+'">'+esc(x.label+' ('+String(x.kode_field).replace(/^#/,'')+')')+'</option>').join('')+'</optgroup>':'')+
      (oth.length?'<optgroup label="Other — a line with a name you type">'+oth.map(x=>'<option value="o|'+esc(x.kode_field)+'"'+(full7(x.kode_field)?' disabled':'')+'>'+esc(x.label||'Other')+(full7(x.kode_field)?' (at most 7 Other lines)':'')+'</option>').join('')+'</optgroup>':'')+'</select></div></td></tr>'}
    if(tr)body+=head+tr+'</tbody></table></div>'});
   if(noB&&secs.length<2)body+=bBlk;
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(1180px,100%);max-height:94vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto">'+
    '<h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">C&amp;B Form · Edit by payroll</h2><p class="mut small" style="margin:2px 0 12px">Lines you change or add are recorded with your name. Confirm the form as payroll afterwards.</p>'+
    (!(F.c.definisi||[]).length?K.box('w','The C&amp;B form template of this candidate has no lines. Only the header can be filled in.'):'')+hdr+
    K.box('g','Lines the candidate filled can be changed but not removed (lock). Add line: a salary component the candidate left out, or Other. Lines you add can be removed with the bin.')+body+
    (F.err?'<div class="err" role="alert">'+esc(F.err)+'</div>':'')+'</div><div class="mf">'+B('Cancel','rocfex',{dis:F.busy})+B(F.busy?'Saving…':'Save','rocfego',{p:1,dis:F.busy})+'</div></div></div>'}}
 const efSet=(k,val)=>{const [a,s,f]=k.split('|');if(a==='h'){EF.v[s]=val;return}const r=EF.rows.find(x=>String(x.id)===a);if(!r)return;if(s==='n')r.nm=val;else r[s][f]=val};
 RECINP.rocfe=el=>{if(EF)efSet(el.dataset.k,el.value)};
 CHG.rocfes=el=>{if(EF){efSet(el.dataset.k,el.value);render()}};
 CHG.rocfeadd=el=>{const F=EF;if(!F||!el.value)return;const [t,k]=el.value.split('|'),src=t==='c'?F.comps.find(x=>x.kode_field===k):(F.c.definisi||[]).concat(F.others).find(x=>x.kode_field===k);if(!src)return;
  const same=F.rows.filter(r=>r.key===k),u=same.reduce((a,r)=>Math.max(a,r.u),0)+1,bd=(((src.basis_default||[])[0]||{}).current)||'gross';
  const r={id:++rid,d:src,key:k,u,nm:'',c:mkCell(null),e:mkCell(null),candC:false,candE:false,by:'',isNew:true};r.c.basis=bd;r.e.basis=bd;F.rows.push(r);render()};
 ACT.rocfedel=id=>{const F=EF;if(!F)return;const r=F.rows.find(x=>String(x.id)===String(id));if(!r)return;
  if(r.d.berulang||isComp(r.d))F.rows=F.rows.filter(x=>x!==r);else{const bd=r.c.basis;r.c=mkCell(null);r.e=mkCell(null);r.c.basis=r.e.basis=bd}render()};
 ACT.rocfex=()=>{if(EF&&!EF.busy){EF=null;S.modal=null;render()}};
 ACT.rocfego=()=>{const F=EF;if(!F||F.busy)return;const v=F.v;F.e={};F.err='';
  if(!v.kode_tipe_ptkp)F.e.ptkp='PTKP Status is required';
  const num=(s,neg)=>{const t=String(s).trim().replace(/[.\s]/g,'').replace(',','.');if(t==='')return null;const n=+t;return isNaN(n)||(!neg&&n<0)?NaN:n};
  const thc=num(v.thp_saat_ini),the=num(v.thp_diharapkan);if(Number.isNaN(thc)||Number.isNaN(the))F.e.thp='Use a number';
  const items=[];let bad=null;
  for(const r of F.rows){const t=r.d.cnb_isian||'amount';for(const s of ['c','e']){const x=r[s],cand=s==='c'?r.candC:r.candE;
    if(cand&&!cellFilled(x)){bad=(r.d.label||r.key)+(r.nm?' · '+r.nm:'')+' was filled by the candidate: change the value, it cannot be emptied.';break}
    if(!cellFilled(x))continue;const it={kode_field:r.key,sisi:s==='c'?'current':'expected',urutan:r.u};if(r.d.berulang)it.nama_komponen=r.nm||null;
    if(t==='amount'){const n=num(x.jumlah,isOther(r.d));if(Number.isNaN(n)){F.err='Use a number for '+(r.d.label||r.key)+'.';break}it.basis=x.basis||'gross';it.jumlah=n}
    else if(/^ya_tidak/.test(t)){it.ya_tidak=x.ya_tidak===''?null:x.ya_tidak==='1';if(t==='ya_tidak_amount_tenor'){const n=num(x.jumlah);if(Number.isNaN(n)){F.err='Use a number for '+(r.d.label||r.key)+'.';break}it.jumlah=n;it.tenor_tahun=x.tenor===''?null:parseInt(x.tenor,10)}if(t==='ya_tidak_teks')it.keterangan=x.ket||null}
    else if(t==='hari')it.hari=x.hari===''?null:parseInt(x.hari,10);else it.keterangan=x.ket||null;
    items.push(it)}if(bad||F.err)break}
  if(bad){toast('<b>Candidate line</b><br>'+esc(bad),'err');render();return}
  if(F.err||Object.keys(F.e).length){render();return}
  F.busy=true;render();(async()=>{try{const j=await rpApi('PUT','candidates/'+ctxK()+'/cnb',{kode_tipe_ptkp:v.kode_tipe_ptkp,posisi_saat_ini:v.posisi_saat_ini.trim()||null,perusahaan_saat_ini:v.perusahaan_saat_ini.trim()||null,thp_saat_ini:thc,thp_diharapkan:the,items});
   if(EF!==F)return;EF=null;S.modal=null;toast(esc(j.message||'Data saved successfully'));X.reload()}catch(e){if(EF!==F)return;F.busy=false;F.err=e.message;render()}})()};

 /* ---------- the forms of the Offering step (§3.1): Administration, C&B, then the rest ---------- */
 X.sec.offering_forms=ctx=>{const so=X.stepOf('offering');if(!so)return '';const fs=(so.s.forms||[]).slice(),o=f=>f.jenis_form==='administration_form'?0:f.jenis_form==='cnb_form'?1:2;
  if(formsOnly()){const mine=fs.filter(f=>['cnb_form','application_form'].includes(f.jenis_form)).sort((a,b)=>o(a)-o(b));
   return mine.map(f=>X.formBlock('offering',f)).join('')+K.box('i',"Payroll handles the C&amp;B proposal, the offer and the result of this step. You review the candidate's "+(mine.length>1?'forms':'C&amp;B form')+' here.')}
  return fs.sort((a,b)=>o(a)-o(b)).map(f=>X.formBlock('offering',f)).join('')};
 X.hideCost=(ctx,t)=>t==='offering'&&formsOnly();
 X.foot.offering=ctx=>formsOnly()?'':X.defFoot('offering');

 /* ---------- offerings (§2.3) ---------- */
 const sortP=o=>(o.proposals||[]).slice().sort((a,b)=>(a.versi||1)-(b.versi||1));
 const latestP=o=>{const p=sortP(o);return p[p.length-1]||null};
 const fromCnb=o=>{const l=latestP(o);return !!(l&&l.id_cnb_proposal)};
 const agreedOf=ctx=>(ctx.ofs||[]).filter(o=>fromCnb(o)&&['open','passed'].includes(o.status||'open')).sort((a,b)=>a.id-b.id).pop()||null;
 const OST={open:['Open','#2563EB'],passed:['Passed','#16A34A'],failed:['Failed','#DC2626'],cancelled:['Cancelled','#64748B']};
 const PST={draft:['Draft','#64748B'],submitted:['Waiting VP HR','#B45309'],revision_requested:['Revision Requested','#4F46E5'],negotiated:['Negotiated','#4F46E5'],approved:['Approved','#2563EB'],offered:['Offered','#2563EB'],accepted:['Accepted','#16A34A'],rejected:['Rejected','#DC2626'],declined:['Declined','#DC2626']};
 const pst=s=>PST[s||'draft']||[s,'#DC2626'];
 X.check.offering=ctx=>{const o=(ctx.ofs||[]).slice().sort((a,b)=>b.id-a.id)[0],l=o&&latestP(o);
  return [{label:'Offer Letter',done:!!o&&o.status==='passed',detail:!o||o.status==='cancelled'?'No offering yet: payroll saves a C&B proposal, then C&B drafts the offer':o.status==='passed'?'Accepted: the candidate signed and HR approved it':o.status==='failed'?'Failed':!l?'No offer version yet':'Version '+(l.versi||1)+' · '+pst(l.status)[0]}]};

 /* ---------- the Offering section (§3.2) ---------- */
 const card=(no,t,icon,trail,body)=>'<div class="rs-card"><div class="rs-ch">'+ic(icon,16)+'<b>'+(no?esc(no)+' · ':'')+esc(t)+'</b><span style="flex:1"></span>'+(trail||'')+'</div>'+body+'</div>';
 X.sec.offering=ctx=>{if(formsOnly())return '';const so=X.stepOf('offering');if(!so||!so.stage.open)return '';
  const cps=ctx.cps||[],ag=agreedOf(ctx);let h=flowCard(ctx);
  h+=card('1','C&B Proposal','wallet',K.chip('Payroll','#475569','#F1F5F9'),proposalCard(ctx));
  if(cps[0]&&cps[0].status==='approved')h+=answerCard(ctx,cps[0]);
  if(ag)h+=letterCard(ctx,ag);
  if(!(so.s.forms||[]).some(f=>f.jenis_form==='cnb_form')&&ctx.cnb)h+='<details class="rs-card"><summary style="cursor:pointer;font-weight:600">Candidate C&amp;B form '+(ctx.cnb.status==='confirmed'?K.chip('Confirmed','#16A34A'):K.chip('Waiting review','#B45309'))+
   (ctx.cnb.submitted_at?' <span class="mut small">'+ic('clock',12)+' Submitted by the candidate '+esc(K.date(ctx.cnb.submitted_at,1))+'</span>':'')+'</summary><div style="margin-top:10px">'+cnbView(ctx)+'</div></details>';
  const oth=(ctx.ofs||[]).filter(o=>o!==ag).sort((a,b)=>b.id-a.id);
  if(oth.length)h+='<details class="rs-card"'+(oth.some(o=>(o.status||'open')==='open')?' open':'')+'><summary style="cursor:pointer;font-weight:600">Riwayat offering lain ('+oth.length+')</summary><div style="margin-top:10px">'+oth.map(o=>oldCard(ctx,o)).join('')+'</div></details>';
  return h};

 /* Offering Flow (§3.3) */
 const flowCard=ctx=>{const l=(ctx.cps||[])[0],ag=agreedOf(ctx),lv=ag&&latestP(ag);
  const d4=!!ag&&ag.status==='passed',d3=!!ag||!!(l&&l.jawaban_kandidat==='setuju'),d2=d3||!!(l&&l.status==='approved'),d1=d2||!!(l&&l.status==='submitted'),done=[d1,d2,d3,d4],cur=done.indexOf(false);
  const T=[['C&B Proposal','Payroll calculates it, sends to VP HR'],['VP HR Approval','Approve or ask for a revision'],['Konfirmasi kandidat','Payroll calls the candidate'],['Offering Letter','Sent to the portal, signed copy accepted']];
  const spec=i=>{if(i===0&&l&&l.status==='revision_requested')return ['Dikembalikan','#DC2626'];if(i===1)return ['Menunggu VP HR','#B45309'];
   if(i===2)return l&&l.jawaban_kandidat==='tolak'?['Kandidat menolak','#DC2626']:['Menunggu jawaban','#2563EB'];
   if(i===3&&lv){if(lv.signed_status==='uploaded')return ['Perlu dicek','#B45309'];if(lv.signed_status==='rejected')return ['Menunggu unggah ulang','#DC2626'];if(lv.letter_uploaded_at)return ['Menunggu tanda tangan','#2563EB']}
   return ['Sedang berjalan','#2563EB']};
  return card('','Offering Flow','map','','<div class="of-flow">'+T.map(([t,hn],i)=>{const st=done[i]?['Selesai','#16A34A']:i===cur?spec(i):['Menunggu','#64748B'];
   return '<div class="of-st'+(i>0&&done[i-1]?' lg':'')+(done[i]?' rg':'')+'"><i class="'+(done[i]?'d':i===cur?'c':'')+'">'+(done[i]?'✓':i+1)+'</i><b>'+esc(t)+'</b><small>'+esc(hn)+'</small>'+K.chip(st[0],st[1])+'</div>'}).join('')+'</div>')};

 /* ---------- 1 · C&B Proposal (§5) ---------- */
 const optLab=(list,k)=>{const x=(list||[]).find(o=>o.kode===k);return x?x.kode+' · '+x.nama:k||''};
 const ready=o=>!!(o&&o.kode_perusahaan&&o.kode_lokasi_payroll&&o.kode_tingkat_jabatan&&o.kode_template_gaji&&o.kode_tipe_ptkp);
 const cnbPending=ctx=>{const c=ctx.cnb;return !!c&&!!c.status&&!payConf(c)};
 const lockTip=p=>p.status==='submitted'?'Menunggu keputusan VP HR.':p.status==='approved'?'Sudah disetujui VP HR. Duplicate untuk mengubah angkanya.':'Versi ini dipakai offer letter. Duplicate untuk mengubah angkanya.';
 const proposalCard=ctx=>{const o=ctx.opt;if(!o&&!ctx.optErr)return '<p class="mut small" role="status">Loading…</p>';
  let h=placement(ctx)+hcBox(ctx);const cps=ctx.cps,n=(cps||[]).length,ag=agreedOf(ctx),wait=(cps||[]).some(p=>p.status==='submitted'),rd=ready(ctx.opt);
  if(ctx.cpsErr)return h+K.box('e','The C&amp;B proposals could not be loaded ('+esc(ctx.cpsErr)+'). 403 = your role lacks hris_web.recruitment.recruitment_cnb_proposal.view in the API; 503 = the API could not reach the access service.')+B('Retry','rocpre',{sm:1,i:'refresh'});
  if(!cps)return h+K.box('g','The C&amp;B proposals have not been loaded yet.')+B('Retry','rocpre',{sm:1,i:'refresh'});
  let hint='';if(canC()){const c=ctx.cnb;
   hint=ag&&(ag.status||'open')==='open'?['Kandidat sudah setuju; batalkan offering untuk mengubah angka.','var(--mut)']:wait?['Menunggu keputusan VP HR.','var(--mut)']:
    c&&c.status==='confirmed'&&!payConf(c)?['Konfirmasi C&B Form sebagai payroll dulu.','#B45309']:c&&c.status&&!payConf(c)?['C&B Form belum dikonfirmasi HR.','#B45309']:!rd?['Lengkapi isian di atas dulu.','var(--mut)']:''}
  const done=!!ag&&ag.status==='passed';const canNew=rd&&!cnbPending(ctx)&&!(ag&&(ag.status||'open')==='open')&&!wait;
  h+='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0 10px"><b style="font-size:13.5px">'+(n?'Versi proposal</b><span class="mut small">'+n+' versi · terbaru di atas</span>':'2 · Buat versi proposal</b>')+
   '<span style="flex:1"></span>'+(hint?'<span class="small" style="color:'+hint[1]+'">'+esc(hint[0])+'</span>':'')+
   (canC()?B('Internal Equity','rocpie',{sm:1,i:'chart'})+(done?'':B(n?'Versi baru':'Buat C&B Proposal','rocpnew',{sm:1,p:1,i:'plus',dis:!canNew})):'')+'</div>';
  if(!n)return h+'<div style="border:1px dashed var(--line);border-radius:10px;padding:16px;text-align:center" class="mut small">'+(rd?'Belum ada versi. Klik "Buat C&amp;B Proposal" untuk mengisi angka proposal.':'Lengkapi isian di atas dulu, lalu buat versi pertama.')+'</div>';
  return h+cps.map((p,i)=>verTile(ctx,p,i===0)).join('')};
 ACT.rocpre=()=>{const ctx=X.ctx();if(ctx){ctx.cpsErr=null;ctx.cps=null;render();loadCps(ctx).then(()=>render())}};
 ACT.rocpie=()=>{const ctx=X.ctx();if(ctx)K.iePanel(ctx.kode)};
 ACT.rocpnew=()=>{const ctx=X.ctx();if(ctx&&X.openSheet)X.openSheet(ctx.kode,null)};
 /* the placement strip (§5.1) */
 const placement=ctx=>{const o=ctx.opt||{},P=ctx.pl;
  if(ctx.optErr&&!ctx.opt)return K.box('e','Pilihan C&amp;B proposal tidak bisa dimuat: '+esc(ctx.optErr));
  if(!P&&!ready(o)&&canC()){ctx.pl={first:true,v:{kode_perusahaan:o.kode_perusahaan||'',kode_lokasi_payroll:o.kode_lokasi_payroll||'',kode_tingkat_jabatan:o.kode_tingkat_jabatan||'',kode_template_gaji:o.kode_template_gaji||((o.templates||[]).find(t=>t.is_default)||{}).kode||'',kode_tipe_ptkp:o.kode_tipe_ptkp||''},o}}
  const Q=ctx.pl;
  if(!Q){const m=x=>x&&x.kode?esc(x.kode+' · '+(x.nama||'')):'<span style="color:#DC2626">No mapping</span>';
   return '<div class="of-strip">'+[['Perusahaan',o.kode_perusahaan?esc(o.kode_perusahaan+(o.nama_perusahaan?' · '+o.nama_perusahaan:'')):'–'],['Lokasi payroll',esc(optLab(o.lokasi_payroll,o.kode_lokasi_payroll)||'–')],
    ['Tingkat jabatan',esc(optLab(o.tingkat_jabatan,o.kode_tingkat_jabatan)||'–')],['Salary template',esc(optLab(o.templates,o.kode_template_gaji)||'–')],['PTKP',esc(o.kode_tipe_ptkp||'–')],['BPJS TK',m(o.bpjs_tk_mapping)],['BPJS Kes',o.bpjs_kes_tidak_terdaftar?'Tidak didaftarkan':m(o.bpjs_kes_mapping)]]
    .map(([l,v])=>'<div><span>'+l+'</span><b>'+v+'</b></div>').join('')+'<span style="flex:1"></span>'+B('Detail membership','rocpmem',{sm:1})+
    (canC()?B('Ubah','rocpedit',{sm:1,i:'edit',dis:!!o.penempatan_terkunci}).replace('<button','<button title="'+esc(o.penempatan_terkunci||'Ubah isian proposal')+'"'):'')+'</div>'}
  const v=Q.v,src=Q.o||o,cos=(typeof refRows==='function'?refRows('/perusahaan'):[]).filter(c=>c.kode),sel=(k,list,lb)=>'<select data-chg="rocpv" data-k="'+k+'"'+(Q.busy?' disabled':'')+'><option value="">Pilih</option>'+
   (list||[]).map(x=>'<option value="'+esc(x.kode)+'"'+(v[k]===x.kode?' selected':'')+'>'+esc(lb(x))+'</option>').join('')+'</select>';
  const all=['kode_perusahaan','kode_lokasi_payroll','kode_tingkat_jabatan','kode_template_gaji','kode_tipe_ptkp'].every(k=>v[k]);
  return '<div style="border:1px solid #BFDBFE;background:#F8FBFF;border-radius:12px;padding:12px 14px;margin-bottom:12px"><b style="font-size:13.5px">'+(Q.first?'1 · Lengkapi isian proposal':'Ubah isian proposal')+'</b>'+
   '<p class="mut small" style="margin:2px 0 10px">Lokasi payroll menentukan template PPh dan BPJS TK; tingkat jabatan menentukan BPJS Kesehatan.</p><div class="of-grid">'+
   '<label><span>Perusahaan *</span>'+sel('kode_perusahaan',cos.length?cos:[{kode:o.kode_perusahaan,nama:o.nama_perusahaan}].filter(x=>x.kode),x=>x.kode+' · '+(x.nama||''))+'</label>'+
   '<label><span>Lokasi payroll *</span>'+sel('kode_lokasi_payroll',src.lokasi_payroll,x=>x.kode+' · '+x.nama)+'</label>'+
   '<label><span>Tingkat jabatan *</span>'+sel('kode_tingkat_jabatan',src.tingkat_jabatan,x=>x.kode+' · '+x.nama)+'</label>'+
   '<label><span>Salary template *</span>'+sel('kode_template_gaji',src.templates,x=>x.kode+' · '+(x.nama||''))+((src.templates||[]).length?'':'<span class="mut" style="font-size:11px">No salary template for this company.</span>')+'</label>'+
   '<label><span>PTKP *</span>'+sel('kode_tipe_ptkp',ctx.ptkp,x=>'('+x.kode+') '+(x.nama||''))+((ctx.ptkp||[]).length?'':'<span class="mut" style="font-size:11px">The PTKP master is empty.</span>')+'</label></div>'+
   '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">'+(Q.first?'':B('Batal','rocpcan',{sm:1,dis:Q.busy}))+B(Q.busy?'Menyimpan…':'Simpan','rocpsave',{sm:1,p:1,dis:!all||Q.busy})+'</div></div>'};
 ACT.rocpmem=()=>{const ctx=X.ctx();K.membership(ctx&&ctx.opt&&ctx.opt.membership)};
 ACT.rocpedit=()=>{const ctx=X.ctx();if(!ctx)return;const o=ctx.opt||{};ctx.pl={v:{kode_perusahaan:o.kode_perusahaan||'',kode_lokasi_payroll:o.kode_lokasi_payroll||'',kode_tingkat_jabatan:o.kode_tingkat_jabatan||'',kode_template_gaji:o.kode_template_gaji||'',kode_tipe_ptkp:o.kode_tipe_ptkp||''},o};render()};
 ACT.rocpcan=()=>{const ctx=X.ctx();if(ctx){ctx.pl=null;X.reload()}};
 CHG.rocpv=el=>{const ctx=X.ctx(),Q=ctx&&ctx.pl;if(!Q)return;const k=el.dataset.k;Q.v[k]=el.value;
  if(k==='kode_perusahaan'){Q.v.kode_lokasi_payroll='';Q.v.kode_template_gaji='';Q.busy=true;render();loadOpt(ctx,el.value).then(o=>{Q.o=o;Q.v.kode_template_gaji=((o.templates||[]).find(t=>t.is_default)||{}).kode||'';Q.busy=false;render()},e=>{Q.busy=false;toast(esc(e.message),'err');render()});return}
  render()};
 ACT.rocpsave=()=>{const ctx=X.ctx(),Q=ctx&&ctx.pl;if(!Q)return;const n=(ctx.cps||[]).length;
  const go=()=>X.act('Saving…',async()=>{const j=await rpApi('PUT','candidates/'+ctxK()+'/cnb-proposals/penempatan',Q.v);ctx.pl=null;return j});
  if(n)recAsk({t:'Ubah isian C&B proposal',ok:'Lanjutkan',msg:'Sudah ada '+n+' versi C&amp;B proposal yang dihitung dengan isian lama. Versi itu menjadi tidak valid: Edit lalu simpan, atau buat versi baru supaya dihitung ulang. Lanjutkan?',go});else go()};
 /* the version tile (§5.3) */
 const totOf=v=>v==null?null:typeof v==='object'?N(v.nett_tahunan):N(v);
 const verTile=(ctx,p,latest)=>{const cps=ctx.cps||[],ag=agreedOf(ctx),wait=cps.some(x=>x.status==='submitted'),/* a finished offering has no version left to recalculate */valid=p.valid!==false||!!(ag&&ag.status==='passed'),calc=!!p.dihitung_at;
  const ap={submitted:['Menunggu VP HR','#B45309'],approved:['Disetujui VP HR','#16A34A'],revision_requested:['Dikembalikan','#DC2626']}[p.status];
  const ans={setuju:['Kandidat setuju','#16A34A'],nego:['Kandidat nego','#4F46E5'],tolak:['Kandidat menolak','#DC2626']}[p.jawaban_kandidat];
  const src=p.versi_sumber||(p.id_sumber&&(cps.find(x=>x.id===p.id_sumber)||{}).versi);
  const meta=['disimpan '+K.date(p.created_at,1),src?'salinan v'+src:'',p.locked&&(p.digunakan_oleh||[]).length?'dipakai offer '+p.digunakan_oleh.map(u=>'v'+u.versi+(u.status?' ('+pst(u.status)[0]+')':'')).join(', '):''].filter(Boolean).join(' · ');
  const tc=totOf((p.total||{}).current),tp=totOf((p.total||{}).proposal);
  const nett=tc!=null||tp!=null?'<div class="of-nett"><span>Nett setahun (proposal)</span><b>'+K.money(tp)+'</b><div class="small">'+(tc!=null&&tp!=null?'<span style="color:'+(tp-tc>=0?'#15803D':'#B91C1C')+'">'+(tp-tc>=0?'+':'−')+K.money(Math.abs(tp-tc))+' dari '+K.money(tc)+'</span>':'<span class="mut">sekarang '+K.money(tc)+'</span>')+'</div></div>':'';
  const block=!!(ag&&(ag.status||'open')==='open')||cnbPending(ctx)||wait,send=latest&&(p.status||'draft')==='draft'&&calc&&valid&&canC();
  let acts=B('View','rocpview',{sm:1,i:'eye',id:p.versi});
  if(canC()&&!(ag&&ag.status==='passed'))acts+=B('Edit','rocped',{sm:1,i:'edit',id:p.versi,dis:!!p.locked}).replace('<button','<button title="'+esc(p.locked?lockTip(p):'Ubah angka versi ini')+'"');
  if(recCan('recruitment_cnb_proposal.duplicate')&&!(ag&&ag.status==='passed'))acts+=B('Duplicate','rocpdup',{sm:1,id:p.versi,p:!!p.locked&&!send,dis:block}).replace('<button','<button title="'+esc(p.locked?lockTip(p):'Buat versi berikutnya dari versi ini')+'"');
  if(send)acts+=B('Send to VP HR','rocpsend',{sm:1,p:1,id:p.versi});
  let lines='';if(['submitted','approved','revision_requested'].includes(p.status)){lines+='<div class="small">Dikirim '+esc(K.date(p.submitted_at,1))+' oleh '+esc(p.submitted_by_nama||p.submitted_by||'-')+(p.catatan_kirim?': "'+esc(p.catatan_kirim)+'"':'')+'</div>';
   if(p.status!=='submitted')lines+='<div class="small">'+(p.status==='approved'?'Disetujui':'Dikembalikan')+' '+esc(K.date(p.decided_at,1))+' oleh '+esc(p.decided_by_nama||p.decided_by||'-')+(p.catatan_keputusan?': "'+esc(p.catatan_keputusan)+'"':'')+'</div>';
   if(p.status==='revision_requested')lines+='<div class="small" style="color:#B91C1C">Buat versi baru (Duplicate) lalu kirim lagi.</div>'}
  /* why Send to VP HR is missing (UAT 14-12-2026: a version stayed "Belum dihitung" with no word on the reason) */
  if(latest&&(p.status||'draft')==='draft'&&!calc&&valid){const o=ctx.opt||{},gap=[!(o.bpjs_tk_mapping&&o.bpjs_tk_mapping.kode)?'BPJS TK':'',!o.bpjs_kes_tidak_terdaftar&&!(o.bpjs_kes_mapping&&o.bpjs_kes_mapping.kode)?'BPJS Kes':''].filter(Boolean);
   lines+='<div class="small" style="color:#B91C1C">Belum bisa dikirim ke VP HR: versi ini belum terhitung lengkap. '+(gap.length?esc(gap.join(' dan '))+' belum punya pemetaan untuk perusahaan dan lokasi payroll ini: atur membership-nya di HRIS (Payroll), atau Ubah perusahaan/lokasi, lalu Edit dan simpan lagi versi ini.':'Buka Edit, lengkapi yang masih kosong, lalu simpan.')+' Tombol Send to VP HR muncul setelah versi terhitung.</div>'}
  if(!valid)lines+='<div class="small" style="color:#B91C1C">Isian Offering berubah ('+esc(p.isian_berubah_teks||'-')+'): '+(p.locked?'buat versi baru (Duplicate)':'Edit lalu simpan, atau buat versi baru')+' supaya dihitung ulang.</div>';
  return '<div class="of-ver'+(valid?'':' bad')+'"><div class="of-v">v'+esc(p.versi)+'</div><div style="flex:1;min-width:0"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+
   (ap?K.chip(ap[0],ap[1]):'')+(ans?K.chip(ans[0],ans[1]):'')+(p.locked?K.chip('Locked','#475569','#F1F5F9'):K.chip('Open','#2563EB'))+(calc?K.chip('Calculated','#16A34A'):K.chip('Belum dihitung','#DC2626'))+(!valid?K.chip('Tidak valid','#DC2626'):'')+'</div>'+
   '<div class="mut small" style="margin:4px 0 6px">'+esc(meta)+'</div>'+lines+'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+acts+'</div></div>'+nett+'</div>'};
 ACT.rocped=v=>{const ctx=X.ctx();if(ctx&&X.openSheet)X.openSheet(ctx.kode,+v)};
 ACT.rocpdup=v=>recAsk({t:'Duplicate C&B Proposal',ok:'Duplicate',msg:'Make the next version from v'+esc(v)+'? The copy is calculated again for its own effective date and opens as a draft.',
  go:()=>X.act('Duplicating…',()=>rpApi('POST','candidates/'+ctxK()+'/cnb-proposals/'+enc(v)+'/duplicate'))});
 ACT.rocpsend=v=>K.note({t:'Send to VP HR',icon:'out',msg:'C&B proposal v'+v+' dikunci sampai VP HR menyetujui atau meminta revisi.',action:'Kirim',noteLabel:'Catatan untuk VP HR',hint:'Mis. alasan kenaikan atau hal yang perlu diperhatikan.',
  confirm:{t:'Kirim v'+v+' ke VP HR?',msg:'Versi ini tidak bisa diubah lagi sampai VP HR menyetujui atau meminta revisi.'},
  go:note=>rpApi('POST','candidates/'+ctxK()+'/cnb-proposals/'+enc(v)+'/submit',note?{catatan:note}:{}),after:()=>X.reload()});
 /* the version dialog (§5.5) */
 let VD=null;
 ACT.rocpview=v=>{const ctx=X.ctx();if(!ctx)return;srvWork('Loading…',async()=>{try{const d=(await rpApi('GET','candidates/'+ctxK()+'/cnb-proposals/'+enc(v))).data||{};VD={d,kode:ctx.kode};S.modal={k:'rocpv'};render()}catch(e){toast(esc(e.message),'err')}})};
 K.versionHtml=(d,kode,redraw)=>{const ch=[['Salary template',d.kode_template_gaji],['PTKP',d.kode_tipe_ptkp],['Tingkat jabatan',d.kode_tingkat_jabatan],['BPJS TK',d.kode_bpjs_tk],['BPJS Kesehatan',d.kode_bpjs_kes]].filter(x=>x[1]).map(([l,x])=>K.chip(l+' '+x,'#475569','#F1F5F9')).join(' ');
  const bl=(d.blocked_by||[]).map(c=>(d.blocked_by_messages||{})[c]||c);
  const wn=((d.sheet&&d.sheet.info&&d.sheet.info.warnings)||[]).filter(w=>w.jenis==='bpjs_kes_tidak_terdaftar').map(w=>K.box('i',esc(w.pesan))).join('');
  return {chips:ch,body:wn+(bl.length?K.box('w','Belum dihitung lengkap: '+esc(bl.join(' '))):'')+K.statCards(d.sheet)+K.ieCard(kode,redraw)+K.sheetView(d.sheet,{benefits:d.benefits&&d.benefits.length?d.benefits:null})}};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rocpv'||!VD)return _m();const d=VD.d,v=K.versionHtml(d,VD.kode,()=>{if(S.modal&&S.modal.k==='rocpv')render()});
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(1080px,100%);height:min(760px,94vh);display:flex;flex-direction:column">'+
    '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:16px 20px;border-bottom:1px solid var(--line)"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">C&amp;B Proposal v'+esc(d.versi)+'</h2>'+
    (d.locked?K.chip('Locked','#475569','#F1F5F9'):K.chip('Open','#2563EB'))+v.chips+'<span style="flex:1"></span>'+B('','rocpvx',{sm:1,i:'x'}).replace('<button','<button title="Tutup" aria-label="Tutup"')+'</div>'+
    '<div style="flex:1;overflow:auto;padding:16px 20px">'+v.body+'</div></div></div>'}}
 ACT.rocpvx=()=>{VD=null;S.modal=null;render()};

 /* ---------- 3 · Konfirmasi kandidat (§3.5) ---------- */
 const answerCard=(ctx,p)=>{const so=X.stepOf('offering'),live=X.inProc()&&so&&so.s.progress!=='passed';
  const ans={setuju:['Kandidat setuju','#16A34A'],nego:['Kandidat nego','#4F46E5'],tolak:['Kandidat menolak','#DC2626']}[p.jawaban_kandidat];
  let b;if(!ans)b='<p class="small" style="margin:0 0 10px">VP HR menyetujui C&amp;B proposal v'+esc(p.versi)+'. Hubungi kandidat, lalu catat jawabannya.</p>'+(live&&canC()?'<div style="display:flex;gap:8px;justify-content:flex-end">'+
    B('Tolak','roans',{sm:1,d:1,id:'tolak|'+p.versi})+B('Nego','roans',{sm:1,id:'nego|'+p.versi})+B('Setuju','roans',{sm:1,p:1,id:'setuju|'+p.versi}).replace('class="btn p sm"','class="btn p sm" style="background:#16A34A;border-color:#16A34A"')+'</div>':'');
  else b='<p class="small" style="margin:0">'+esc(ans[0]+' atas C&B proposal v'+p.versi+' · dicatat '+K.date(p.jawaban_at,1)+' oleh '+(p.jawaban_by_nama||p.jawaban_by||'-'))+'</p>'+
   (p.catatan_jawaban?'<p class="small" style="margin:4px 0 0">"'+esc(p.catatan_jawaban)+'"</p>':'')+(p.jawaban_kandidat==='nego'?'<p class="small" style="margin:4px 0 0;color:#4F46E5">Buat versi baru di C&amp;B Proposal (Duplicate), lalu kirim lagi ke VP HR.</p>':'');
  return card('3','Konfirmasi kandidat','users',ans?K.chip(ans[0],ans[1]):K.chip('Payroll','#475569','#F1F5F9'),b)};
 ACT.roans=id=>{const [a,v]=id.split('|'),url='candidates/'+ctxK()+'/cnb-proposals/'+enc(v)+'/jawaban',after=()=>X.reload(),today=recToday();
  if(a==='setuju')K.note({t:'Kandidat setuju',color:'#16A34A',msg:'Offering dibuka dari C&B proposal v'+v+'; offering letter bisa dikirim setelah ini.',date:'Join date',dateMin:today,action:'Simpan: setuju',hint:'Mis. kandidat siap bergabung 1 Desember.',
   confirm:{t:'Catat kandidat setuju v'+v+'?',msg:'Offering dibuka dan offering letter dibuat dari proposal ini. Jawaban tidak bisa diubah setelah disimpan.'},go:(n,r,d)=>rpApi('POST',url,Object.assign({jawaban:'setuju',tanggal_bergabung:d},n?{catatan:n}:{})),after});
  else if(a==='nego')K.note({t:'Kandidat nego',color:'#4F46E5',msg:'Dicatat di C&B proposal. Lalu buat versi baru (Duplicate) dan kirim lagi ke VP HR.',action:'Simpan: nego',noteLabel:'Apa yang diminta kandidat?',noteMsg:'Isi apa yang diminta kandidat.',noteReq:true,hint:'Mis. minta gaji pokok Rp 15.000.000.',
   confirm:{t:'Catat kandidat nego v'+v+'?',msg:'Versi ini tidak bisa dijawab lagi. Payroll membuat versi baru (Duplicate) dan mengirimnya lagi ke VP HR.'},go:n=>rpApi('POST',url,{jawaban:'nego',catatan:n}),after});
  else K.note({t:'Kandidat menolak',color:'#DC2626',icon:'x',msg:'Offering gagal, dan kandidat gagal di tahap offering.',action:'Simpan: tolak',reason:'offering',
   confirm:{t:'Catat kandidat menolak?',msg:'Offering ditutup gagal dan kandidat gagal di tahap offering. Ini tidak bisa dibatalkan.'},go:(n,r)=>rpApi('POST',url,Object.assign({jawaban:'tolak',kode_alasan:r},n?{catatan:n}:{})),after})};

 /* ---------- 4 · Offering Letter (§3.6) ---------- */
 const letterCard=(ctx,o)=>{const v=latestP(o)||{},L=ctx.ol&&ctx.ol.id===v.id&&ctx.ol.at===v.letter_uploaded_at?ctx.ol:(ctx.ol={id:v.id,at:v.letter_uploaded_at,prob:v.masa_percobaan_bulan!=null?String(v.masa_percobaan_bulan):'',file:null,sig:null});
  if(!L.sig){L.sig={st:'load'};rpApi('GET','offering-proposals/tanda-tangan').then(j=>{L.sig=Object.assign({st:'ok'},j.data||{});if(L.prob===''&&v.kode_tipe_karyawan==='PMN'&&!v.letter_uploaded_at)L.prob=String(L.sig.masa_percobaan_default||3);render()},()=>{L.sig={st:'ok'};render()})}
  const os=o.status||'open',ss=v.signed_status,sent=!!v.letter_uploaded_at,live=X.inProc(),perm=v.kode_tipe_karyawan==='PMN';
  const chip=os==='passed'?K.chip('Selesai','#16A34A'):['failed','cancelled'].includes(os)?K.chip(OST[os][0],'#64748B','#F1F5F9'):ss==='uploaded'?K.chip('Perlu dicek','#B45309'):ss==='rejected'?K.chip('Menunggu unggah ulang','#DC2626'):sent?K.chip('Menunggu tanda tangan','#2563EB'):K.chip('Belum dikirim','#64748B','#F1F5F9');
  const cancel=os==='open'&&ss!=='approved'&&canC()?B('Cancel','rolcan',{sm:1,d:1,id:o.id}).replace('<button','<button title="Batalkan offering untuk mengubah angka (buat versi C&amp;B baru)"'):'';
  const canEdit=live&&os==='open'&&!['uploaded','approved'].includes(ss)&&canC(),hasSig=!!(L.file||(L.sig&&L.sig.ada));
  let b='';
  if(sent)b+='<div class="cb-box i" style="align-items:center">'+ic('out',15)+'<div style="flex:1">Terkirim ke portal '+esc(K.date(v.letter_uploaded_at,1))+(v.letter_sent_by?' oleh '+esc(v.letter_sent_by_nama||v.letter_sent_by):'')+(v.masa_percobaan_bulan?' · masa percobaan '+esc(v.masa_percobaan_bulan)+' bulan':'')+'</div>'+B('Lihat surat','rolview',{sm:1,id:v.id})+'</div>';
  if(canEdit){const img=L.file?L.file.url:L.sig&&L.sig.data_uri;
   b+='<p class="small" style="margin:0 0 10px">'+(sent?'Ubah lalu kirim ulang (sebelum kandidat mengunggah surat bertanda tangan).':'Isi data surat, cek lewat Preview, lalu kirim ke portal kandidat.')+'</p><div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">'+
    (perm?'<label style="width:240px"><span style="display:block;font-size:12.5px;margin-bottom:3px">Masa percobaan <b style="color:#DC2626">*</b></span><div class="ce-amt"><input inputmode="numeric" data-recinp="rolprob" value="'+esc(L.prob)+'" placeholder="3"><span class="mut small">bulan</span></div><span class="mut" style="font-size:11px">Wajib untuk Permanent (1–24 bulan, default 3). Karyawan masuk HRIS sebagai Probation.</span></label>':'')+
    '<div style="width:min(400px,100%)"><span style="display:block;font-size:12.5px;margin-bottom:3px">Tanda tangan (Offered by)</span><div style="display:flex;gap:10px;align-items:center"><div class="of-sig'+(hasSig?'':' w')+'">'+(img?'<img alt="Tanda tangan" src="'+esc(img)+'">':'')+'</div>'+
    '<div style="flex:1;min-width:0;font-size:12px">'+(img?esc(L.file?L.file.name:'Tanda tangan terakhir Anda'):'<b>Belum ada tanda tangan</b><br><span class="mut">PNG / JPG, maks. 1 MB</span>')+'</div>'+
    '<label class="btn sm'+(L.sig&&L.sig.st==='load'?' dis':'')+'" style="cursor:pointer">'+ic('up',14)+(img?'Ganti':'Upload')+'<input type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" data-chg="rolsig" hidden></label></div></div></div>'+
    '<div style="display:flex;gap:8px;align-items:center;margin-top:12px"><span class="small" style="flex:1;color:'+(hasSig?'var(--mut)':'#B45309')+'">'+(hasSig?'Siap. Cek dulu lewat Preview sebelum dikirim.':'Upload tanda tangan dulu untuk Preview dan kirim.')+'</span>'+
    B('Preview','rolprev',{sm:1,i:'eye',dis:!hasSig,id:v.id})+B(sent?'Kirim ulang ke Portal':'Send to Portal','rolsend',{sm:1,p:1,dis:!hasSig,id:v.id})+'</div>'}
  if(sent){const S2={uploaded:['w','Kandidat mengunggah surat bertanda tangan '+K.date(v.signed_uploaded_at,1)+'. Cek, lalu terima atau tolak.'],approved:['ok','Surat bertanda tangan diterima. Tahap offering selesai.'],rejected:['e','Surat bertanda tangan ditolak; menunggu kandidat mengunggah ulang.']}[ss]||['g','Menunggu kandidat mengunggah surat bertanda tangan di portal (atau HR mengunggahkannya).'];
   const rev=live&&os==='open'&&canC();
   const bt=(v.signed_uploaded_at?B('Lihat','rolsview',{sm:1,id:v.id}):'')+(rev&&v.status==='offered'&&!['uploaded','approved'].includes(ss)?'<label class="btn sm" style="cursor:pointer">'+ic('up',14)+'Unggah untuk kandidat<input type="file" accept=".pdf,.jpg,.jpeg,.png" data-chg="rolup" hidden></label>':'')+
    (ss==='uploaded'&&rev?B('Tolak','rolsno',{sm:1,d:1,id:v.id})+B('Terima','rolsok',{sm:1,p:1,id:v.id}).replace('class="btn p sm"','class="btn p sm" style="background:#16A34A;border-color:#16A34A"'):'');
   b+='<div class="cb-box '+S2[0]+'" style="align-items:center;margin-top:12px">'+ic(ss==='approved'?'check':'clip',15)+'<div style="flex:1">'+esc(S2[1])+'</div>'+bt+'</div>'}
  return card('4','Offering Letter','clip',chip+cancel,b)};
 const curL=()=>{const c=X.ctx();return c&&c.ol};
 const ag=()=>agreedOf(X.ctx()||{}),agV=()=>{const o=ag();return o&&latestP(o)};
 RECINP.rolprob=el=>{const L=curL();if(L)L.prob=el.value.replace(/\D/g,'')};
 CHG.rolsig=el=>{const f=el.files&&el.files[0],L=curL();el.value='';if(!f||!L)return;if(f.size>1024*1024){toast('Tanda tangan maksimal 1 MB.','err');return}
  recFile64(f).then(x=>{if(L.file&&L.file.url)URL.revokeObjectURL(L.file.url);L.file=Object.assign(x,{url:URL.createObjectURL(f)});render()},e=>toast(esc(e.message),'err'))};
 const letterBody=()=>{const L=curL(),v=agV(),b={};b.masa_percobaan_bulan=v&&v.kode_tipe_karyawan==='PMN'&&L.prob!==''?parseInt(L.prob,10):null;if(L.file)b._files={tanda_tangan:{name:L.file.name,content:L.file.content}};return b};
 const probOk=()=>{const L=curL(),v=agV();if(!L||!v||v.kode_tipe_karyawan!=='PMN')return true;const n=parseInt(L.prob,10);if(n>=1&&n<=24)return true;toast('Masa percobaan wajib untuk Permanent: isi 1–24 bulan.','err');return false};
 ACT.rolprev=id=>{const L=curL();if(!L||!probOk())return;const picked=!!L.file;K.view('offering-proposals/'+enc(id)+'/letter/preview',{method:'POST',body:letterBody(),name:'offering-letter-preview.pdf'}).then(()=>{if(picked&&L===curL()){L.sig=null;render()}})};
 ACT.rolsend=id=>{if(!probOk())return;const v=agV(),re=!!(v&&v.letter_uploaded_at);recAsk({t:re?'Kirim ulang ke portal?':'Kirim ke portal kandidat?',ok:re?'Kirim ulang':'Kirim',
  msg:re?'Offering letter di portal kandidat diganti dengan versi ini, dan kandidat mendapat email lagi.':'Kandidat mendapat email dengan offering letter terlampir dan bisa mengunggah surat bertanda tangan.',
  go:()=>X.act('Mengirim…',async()=>{const j=await rpApi('POST','offering-proposals/'+enc(id)+'/letter/send',letterBody());const L=curL();if(L){L.file=null;L.sig=null}return j})})};
 ACT.rolview=id=>K.view('offering-proposals/'+enc(id)+'/letter',{name:'offering-letter.pdf'});
 ACT.rolsview=id=>K.view('offering-proposals/'+enc(id)+'/signed',{name:'signed-letter.pdf'});
 CHG.rolup=el=>{const f=el.files&&el.files[0];el.value='';if(!f)return;if(!/\.(pdf|jpe?g|png)$/i.test(f.name)){toast('Choose a PDF, JPG or PNG file.','err');return}
  X.act('Uploading…',async()=>rpApi('POST','candidates/'+ctxK()+'/offering/signed',{_files:{file:await recFile64(f)}}))};
 ACT.rolsok=id=>{const v=agV();recAsk({t:'Terima surat bertanda tangan?',ok:'Terima',msg:'Tahap offering selesai dan kandidat lulus offering.',go:()=>X.act('Menyimpan…',()=>rpApi('POST','offering-proposals/'+enc(id)+'/signed/approve',{signed_uploaded_at:v&&v.signed_uploaded_at}))})};
 ACT.rolsno=id=>{const v=agV();K.note({t:'Tolak surat bertanda tangan',color:'#DC2626',icon:'x',msg:'Kandidat melihat alasannya dan mengunggah ulang di portal.',action:'Tolak',reason:'offering',
  confirm:{t:'Tolak surat ini?',msg:'Kandidat diminta mengunggah ulang surat bertanda tangan.'},go:(n,r)=>rpApi('POST','offering-proposals/'+enc(id)+'/signed/reject',{signed_uploaded_at:v&&v.signed_uploaded_at,kode_alasan:r,catatan:n}),after:()=>X.reload()})};
 ACT.rolcan=id=>recAsk({t:'Batalkan offering?',ok:'Batalkan offering',d:1,msg:'Offering letter di portal ditarik, dan C&amp;B proposal bisa dibuat versi baru.',go:()=>X.act('Menyimpan…',()=>rpApi('POST','offerings/'+enc(id)+'/cancel'))});

 /* ---------- the old-flow offering card (§3.4), inside "Riwayat offering lain" ---------- */
 const OFL=[['kode_perusahaan','Company'],['kode_posisi','Position'],['kode_tingkat_jabatan','Grade'],['kode_tipe_karyawan','Employment Status'],['durasi_kontrak_bulan','Contract (months)'],['kode_lokasi','Location'],['nik_atasan','Report To'],['tanggal_bergabung','Join Date'],
  ['gaji_pokok','Basic Salary',1],['tunjangan_prestasi','Achievement Allowance',1],['tunjangan_transport','Transport Allowance',1],['medical_rawat_jalan','Outpatient',1],['medical_rawat_inap','Inpatient',1],['catatan','Internal Notes']];
 const ACTL={submitted:'Sent to VP HR',approved:'Approved by VP HR',revision_requested:'Revision requested',rejected:'Rejected by VP HR',offered:'Offered to candidate',negotiated:'Candidate negotiated',declined:'Candidate declined',
  letter_uploaded:'Offer letter uploaded',signed_uploaded:'Signed letter uploaded',signed_approved:'Signed letter accepted',signed_rejected:'Signed letter rejected'};
 const oldCard=(ctx,o)=>{const os=o.status||'open',live=os==='open'&&X.inProc(),fc=fromCnb(o),vs=sortP(o).reverse();
  const tiles=vs.length?vs.map(p=>{const st=p.status||'draft',pc=pst(st),tot=[p.gaji_pokok,p.tunjangan_prestasi,p.tunjangan_transport,...(p.allowances||[]).map(a=>a.jumlah)].reduce((a,x)=>a+(+x||0),0);
   let a=(p.letter_uploaded_at?B('Letter','rooldl',{sm:1,i:'dl',id:p.id+'|letter|offer-letter-v'+(p.versi||1)+'.pdf'}):'')+(p.signed_uploaded_at?B('Signed','rooldl',{sm:1,i:'dl',id:p.id+'|signed|signed-letter-v'+(p.versi||1)+'.pdf'}):'');
   if(live&&canC()){const id=p.id,vn=p.versi||1;
    if(st==='draft'&&!fc)a+=B('Delete','roold',{sm:1,d:1,id:'del|'+id+'|'+vn})+B('Send to VP HR','roold',{sm:1,p:1,id:'submit|'+id+'|'+vn});
    if(st==='submitted')a+=B('Approve','roold',{sm:1,p:1,id:'approve|'+id+'|'+vn})+B('Request Revision','roold',{sm:1,id:'revise|'+id+'|'+vn})+B('Reject','roold',{sm:1,d:1,id:'reject|'+id+'|'+vn});
    if(st==='approved'||st==='offered'){if(st==='approved')a+=B('Mark Offered','roold',{sm:1,p:1,id:'offer|'+id+'|'+vn});
     if(st==='offered'&&p.signed_status!=='uploaded')a+='<label class="btn sm p" style="cursor:pointer">'+ic('up',14)+(p.letter_uploaded_at?'Replace Letter':'Upload Letter')+'<input type="file" accept=".pdf,application/pdf" data-chg="rooldup" data-k="'+id+'" hidden></label>';
     if(p.signed_status==='uploaded')a+=B('Accept Signed','roold',{sm:1,p:1,id:'sok|'+id+'|'+vn})+B('Reject Signed','roold',{sm:1,d:1,id:'sno|'+id+'|'+vn});
     if(p.signed_status!=='approved')a+=B('Negotiate','roold',{sm:1,id:'negotiate|'+id+'|'+vn})+B('Declined','roold',{sm:1,d:1,id:'decline|'+id+'|'+vn})}}
   const H=p.history||[];
   return '<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b>Version '+esc(p.versi||1)+'</b>'+K.chip(pc[0],pc[1])+
    (p.signed_status?K.chip('Signed: '+p.signed_status,p.signed_status==='approved'?'#16A34A':p.signed_status==='rejected'?'#DC2626':'#4F46E5'):'')+'<span style="flex:1"></span><b class="small">Monthly '+esc(K.money(tot))+'</b></div>'+
    '<div class="cb-kv" style="margin:8px 0">'+OFL.filter(([k])=>p[k]!=null&&p[k]!=='').map(([k,l,m])=>kv(l,esc(m?K.money(p[k]):k==='tanggal_bergabung'?K.date(p[k]):String(p[k])))).join('')+
    ((p.allowances||[]).length?kv('Allowances',esc(p.allowances.map(x=>x.nama+' '+K.money(x.jumlah)+' ('+(x.jenis==='negosiasi'?'negotiation':'mapping')+')').join(' · '))):'')+'</div>'+
    (a?'<div style="display:flex;gap:6px;flex-wrap:wrap">'+a+'</div>':'')+
    (H.length?'<details style="margin-top:6px"><summary class="small" style="cursor:pointer">History ('+H.length+')</summary>'+H.map(x=>'<div class="small" style="padding:3px 0">'+esc(K.date(x.created_at,1))+' : '+esc([ACTL[x.aksi]||x.aksi||'-',(x.alasan&&x.alasan.nama)||x.kode_alasan,x.catatan,x.nik?'by '+x.nik:''].filter(Boolean).join(' · '))+'</div>').join('')+'</details>':'')+'</div>'}).join(''):'<p class="mut small" style="margin:0">No offer version yet.</p>';
  return '<div class="rs-card"><div class="rs-ch">'+ic('book',16)+'<b>'+esc((fc?'Offering':'Offer letter (alur lama)')+' · started '+K.date(o.created_at))+'</b><span style="flex:1"></span>'+K.chip((OST[os]||[os])[0],(OST[os]||[0,'#64748B'])[1])+
   (os==='open'&&canC()?B('Cancel','roocan',{sm:1,d:1,id:o.id}):'')+'</div>'+tiles+'</div>'};
 ACT.roocan=id=>recAsk({t:'Cancel Offering',ok:'Yes',d:1,msg:'Cancel this offering? A new attempt can be started afterwards.',go:()=>X.act('Saving…',()=>rpApi('POST','offerings/'+enc(id)+'/cancel'))});
 ACT.rooldl=v=>{const [id,w,fn]=v.split('|');srvWork('Downloading…',async()=>{try{await recDownload('offering-proposals/'+enc(id)+'/'+w,fn)}catch(e){toast(esc(e.message),'err')}})};
 CHG.rooldup=el=>{const f=el.files&&el.files[0],id=el.dataset.k;el.value='';if(!f)return;X.act('Uploading…',async()=>rpApi('POST','offering-proposals/'+enc(id)+'/letter',{_files:{file:await recFile64(f)}}))};
 ACT.roold=v=>{const [a,id,vn]=v.split('|'),p='offering-proposals/'+enc(id),post=(s,b)=>()=>X.act('Saving…',()=>rpApi('POST',p+'/'+s,b||{}));
  const reason=(t,sub,s)=>K.note({t,msg:sub,action:'Confirm',reason:'offering',noteLabel:'Notes',go:(n,r)=>rpApi('POST',p+'/'+s,{kode_alasan:r,catatan:n}),after:()=>X.reload()});
  const ofv=()=>{const ctx=X.ctx();for(const o of ctx.ofs||[])for(const q of o.proposals||[])if(String(q.id)===id)return q;return {}};
  if(a==='del')recAsk({t:'Delete Draft',ok:'Delete',d:1,msg:'Delete offer draft v'+esc(vn)+'?',go:()=>X.act('Saving…',()=>rpApi('DELETE',p))});
  else if(a==='submit')recAsk({t:'Send to VP HR',ok:'Send',msg:'Send offer v'+esc(vn)+' to VP HR for approval?',go:()=>X.act('Saving…',async()=>{try{return await rpApi('POST',p+'/submit')}catch(e){
   if(e.status===409)throw new Error(String(e.message||'The latest C&B proposal was already sent with an offer').replace(/\.+$/,'')+'. Duplicate it in the C&B proposal list, change it, save, then send again.');
   const m=e.data&&e.data.missing;if(e.status===422&&m){const L={kode_perusahaan:'Company',kode_posisi:'Position',kode_tingkat_jabatan:'Grade',kode_tipe_karyawan:'Employment Status',durasi_kontrak_bulan:'Contract (months)',kode_lokasi:'Location',nik_atasan:'Report To',tanggal_bergabung:'Join Date',gaji_pokok:'Basic Salary',tunjangan_prestasi:'Achievement Allowance',tunjangan_transport:'Transport Allowance',medical_rawat_jalan:'Outpatient',medical_rawat_inap:'Inpatient'};
    const parts=[];if(m.includes('cnb'))parts.push('Payroll has not saved a calculated C&B proposal for this candidate yet, or the saved one uses a template of another company: payroll must make a new C&B proposal version.');
    const f=m.filter(x=>x!=='cnb').map(x=>L[x]||x);if(f.length)parts.push('Fill in: '+f.join(', ')+'.');throw new Error(parts.join(' ')||'The offer is incomplete.')}throw e}})});
  else if(a==='approve')recAsk({t:'Approve Offer',ok:'Approve',msg:'Approve offer v'+esc(vn)+' as VP HR?',go:post('approve')});
  else if(a==='offer')recAsk({t:'Offer to Candidate',ok:'Yes',msg:'Mark offer v'+esc(vn)+' as offered to the candidate (after the call)?',go:post('offer')});
  else if(a==='sok')recAsk({t:'Accept Signed Letter',ok:'Accept',msg:'Accept the signed letter? The offering passes.',go:post('signed/approve',{signed_uploaded_at:ofv().signed_uploaded_at})});
  else if(a==='sno')K.note({t:'Reject Signed Letter',msg:'The candidate sees the reason and uploads again',action:'Confirm',reason:'offering',noteLabel:'Notes',go:(n,r)=>rpApi('POST',p+'/signed/reject',{signed_uploaded_at:ofv().signed_uploaded_at,kode_alasan:r,catatan:n}),after:()=>X.reload()});
  else if(a==='revise')reason('Request Revision','C&B drafts the next version','revise');
  else if(a==='reject')reason('Reject Offer','The offering fails, and so does the candidate','reject');
  else if(a==='negotiate')reason('Candidate Negotiates','C&B drafts the next version','negotiate');
  else if(a==='decline')reason('Candidate Declined','The offering fails','decline')};
}
