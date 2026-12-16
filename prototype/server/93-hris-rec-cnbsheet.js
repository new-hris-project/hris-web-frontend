/* ===== Recruitment Process: the C&B Proposal sheet of payroll (ScreenCnbProposalSheet of the old app; the user, 09-12-2026) =====
   Spec: recruitment-parity/specs/spec-process-C-offer-onboard.md §6. Opened from the Offering step: RPROC.openSheet(kode, versi|null);
   it takes the place of the step page until Back. Generate (E36) lays the salary template out, Calculate (E35) runs 800 ms after typing,
   Simpan saves a new version (E33) or replaces the open one (E34). Corrections of the candidate's lines save at once (E38/E39). */
{const X=RPROC,K=RCNB,enc=encodeURIComponent,N=K.num;
 const P='recruitment_cnb_proposal.';
 let SH=null;
 X.openSheet=(kode,versi)=>{SH={kode,versi:versi||null,st:'load',typed:{},added:new Set(),fold:{},showExp:false,benP:{},free:[]};S.modal=null;render();open(SH)};
 const live=me=>SH===me;
 const redraw=()=>{if(SH&&!S.modal)render();else if(SH)render()};
 const base=()=>'candidates/'+enc(SH.kode)+'/cnb-proposals';
 {const st=document.createElement('style');st.textContent=
  '.sh-wrap{max-width:1328px}.sh-top{display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap}.sh-top h1{font-size:19px;margin:0}'+
  '.sh-ov{display:grid;grid-template-columns:1fr 1fr;gap:6px 28px;font-size:13px}.sh-ov>div{display:flex;gap:10px}.sh-ov span{width:170px;flex:none;color:var(--mut)}@media(max-width:820px){.sh-ov{grid-template-columns:1fr}}'+
  '.sh-t{width:100%;min-width:940px;border-collapse:collapse;font-size:12.5px}.sh-t th{position:sticky;top:0;background:#fff;z-index:1;font-size:11px;color:var(--mut);font-weight:600;text-align:right;padding:6px 10px;border-bottom:1px solid var(--line);white-space:pre-line;line-height:1.25}'+
  '.sh-t th.k,.sh-t td.k{text-align:left}.sh-t td{padding:6px 10px;border-bottom:1px solid #F1F5F9;text-align:right;vertical-align:middle;white-space:nowrap}.sh-t td.k{white-space:normal}.sh-t tr.sh-top-row>td{vertical-align:top;padding-top:16px}.sh-t tr.sh-top-row>td.m{padding-top:11px}.sh-t tr.sh-top-row>td.pro{padding-top:6px}.sh-t td.m{width:34px;padding:4px}'+
  '.sh-t td.pro{background:#F8FBFF}.sh-t th.pro{color:#1D4ED8}.sh-t td.ex,.sh-t th.ex{background:#FAFAF9}.sh-t tr.sys td{background:#F8FAFC}.sh-t tr.tot td{background:#EFF4FF;font-weight:700}'+
  '.sh-t tr.sub td{font-size:11px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:var(--mut);text-align:left;padding-top:10px}.sh-t tr.add td{text-align:left;background:#fff}'+
  '.sh-t input.rp{width:140px;text-align:right}.sh-meta{display:block;font-size:11px;color:var(--mut);margin-top:1px}.sh-meta.r{color:#DC2626}'+
  '.sh-tag{display:inline-block;font-size:10px;font-weight:700;border-radius:4px;padding:0 5px;margin-left:4px;vertical-align:1px}.sh-b{font-size:10px;font-weight:700;border-radius:4px;padding:0 4px;margin-left:4px;background:#F1F5F9;color:#475569}.sh-b.n{background:#FEF3C7;color:#B45309}'+
  '.sh-hd{display:flex;gap:10px;align-items:center;padding:10px 14px;background:#F8FAFC;border-bottom:1px solid var(--line);cursor:pointer;user-select:none}.sh-hd b{font-size:13.5px}.sh-hd .s{margin-left:auto;font-weight:700;color:var(--c);font-size:12.5px}'+
  '.sh-fx{border:1px solid var(--line);background:#fff;border-radius:6px;font-size:10.5px;font-weight:700;padding:0 5px;cursor:pointer;margin-right:6px;color:#64748B}.sh-fx.on{background:#2563EB;border-color:#2563EB;color:#fff}';
  document.head.appendChild(st)}

 /* ---------- loading (§6.1) ---------- */
 const open=async me=>{try{const [opt]=await Promise.all([rpApi('GET',base()+'/options').then(j=>j.data||{})]);if(!live(me))return;me.opt=opt;
   if(me.versi){let d=null;try{d=(await rpApi('GET',base()+'/'+me.versi)).data}catch(e){if(e.status!==404)throw e}if(!live(me))return;
    if(!d){me.st='err';me.err='Versi '+me.versi+' tidak ditemukan.';redraw();return}me.ver=d;
    (d.proposal||[]).forEach(l=>{if(N(l.jumlah))me.typed[l.kode_komponen_gaji]=idn(+l.jumlah)});me.seedBen=d.benefits||[];me.cr0=null}
   else{try{me.pre=(await rpApi('GET',base()+'/prefill')).data||{}}catch(e){if(!live(me))return;me.st='err';me.err='C&B Form kandidat belum dikonfirmasi HR.';redraw();return}}
   me.st='ok';me.canEdit=recCan(P+'create')&&!(me.ver&&me.ver.locked);redraw();if(opt.kode_template_gaji)gen(me,false)}
  catch(e){if(!live(me))return;me.st='err';me.err='Pilihan C&B proposal tidak bisa dimuat.';me.err2=e.message;redraw()}};

 /* ---------- row helpers (§6.4, §6.6) ---------- */
 const isDed=r=>String(r.mode||'').startsWith('potongan');
 const grp=r=>isDed(r)?'nett':r.periode==='tahunan'?'annual':r.bagian==='nett'?'nett':'gross';
 const codesOf=f=>Array.isArray(f)?f:String(f||'').split('+').map(x=>x.trim()).filter(Boolean);
 const editable=r=>(r.mode==='input'||r.mode==='potongan')&&!r.locked;
 /* amounts of the Proposal column shown as "Rp 1.000.000" while typing (UAT 14-12-2026); typed keeps "1.000.000" (dots = thousands,
    comma = decimals), as typedOf reads it */
 const idn=n=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:2});
 const rpTxt=v=>{if(v==null||v==='')return '';if(typeof v==='number')return 'Rp '+idn(v);const s=String(v),neg=/^\s*(Rp\s*)?-/.test(s),c=s.replace(/[^\d,]/g,''),i=c.indexOf(','),ip=(i<0?c:c.slice(0,i)).replace(/^0+(?=\d)/,''),dp=i<0?null:c.slice(i+1).replace(/,/g,'').slice(0,2);
  if(ip===''&&dp==null)return neg?'Rp -':'';return 'Rp '+(neg?'-':'')+(ip||'0').replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(dp!=null?','+dp:'')};
 const rpFmt=el=>{const old=el.value,pos=el.selectionStart==null?old.length:el.selectionStart,n=old.slice(0,pos).replace(/[^\d,-]/g,'').length;el.value=rpTxt(old);
  let c=0,at=el.value.length;if(n===0)at=el.value.startsWith('Rp ')?3:0;else for(let k=0;k<el.value.length;k++){if(/[\d,-]/.test(el.value[k])&&++c===n){at=k+1;break}}try{el.setSelectionRange(at,at)}catch(e){}};
 const typedOf=k=>{const v=SH.typed[k];if(v==null||v==='')return null;const n=+String(v).replace(/\./g,'').replace(',','.');return isNaN(n)?null:n};
 const proOf=r=>{if(r.mode==='formula'){const cs=codesOf(r.formula);return (SH.rows||[]).filter(x=>x.mode!=='formula'&&cs.includes(x.kode)).reduce((a,x)=>a+(proOf(x)||0),0)}
  if(!editable(r))return N(r.proposal);return typedOf(r.kode)||0};
 const amt=x=>x&&N(x.jumlah)!=null?+x.jumlah:null;
 const shownInit=r=>r.mode==='potongan_rumus'||r.tampil_awal!==false||!!amt(r.current)||!!amt(r.expected)||(r.koreksi||[]).length>0||(r.mode!=='formula'&&!!proOf(r));
 const visible=r=>SH.vis.has(r.kode)||SH.added.has(r.kode);

 /* ---------- Generate (E36) ---------- */
 const gen=async(me,announce)=>{const o=me.opt;if(!o.kode_template_gaji){toast('Select the salary template first.','err');return}me.gen=true;redraw();
  const proposal=Object.keys(me.typed).map(k=>({kode_komponen_gaji:k,jumlah:typedOf(k)})).filter(x=>x.jumlah);
  try{const d=(await rpApi('POST',base()+'/generate',{kode_template_gaji:o.kode_template_gaji,kode_perusahaan:o.kode_perusahaan,kode_lokasi_payroll:o.kode_lokasi_payroll,kode_tingkat_jabatan:o.kode_tingkat_jabatan,proposal})).data||{};
   if(!live(me))return;
   const old=me.bens||[],seed=me.seedBen||[];me.seedBen=null;
   (d.dropped||[]).forEach(x=>{delete me.typed[x.kode]});
   me.rows=d.rows||[];me.others=d.others||[];me.ign=d.diabaikan||[];me.cr=d.current_rumus||{};me.rows.forEach(r=>{if(editable(r)&&r.proposal&&me.typed[r.kode]==null)me.typed[r.kode]=idn(+r.proposal)});
   me.vis=new Set(me.rows.filter(shownInit).map(r=>r.kode));
   const key=b=>(b.kode_field||b.nama)+'|'+(b.urutan||1);
   me.bens=(d.benefits||[]).map(b=>{const k=key(b),prev=me.benP[k]||(seed.find(s=>key(s)===k)||{}).nilai_proposal;
    let np=b.locked?(b.nilai_proposal||null):prev||null;
    if(!np&&!b.locked){const dft={bpjs_ketenagakerjaan:true,bpjs_kesehatan:true,asuransi:false}[b.kode_field];if(dft!==undefined)np={ya_tidak:dft}}
    me.benP[k]=np;return Object.assign({},b,{key:k})});
   seed.filter(s=>!s.kode_field&&!me.bens.some(b=>b.nama===s.nama)).forEach(s=>{if(!me.free.some(f=>f.nama===s.nama))me.free.push({nama:s.nama,cnb_isian:s.cnb_isian||'ya_tidak',np:s.nilai_proposal||null})});
   me.gen=false;me.dirtyMark=me.dirtyMark||announce;if(announce){me.dirty=true;toast(esc((d.dropped||[]).length?(d.dropped.length)+' komponen dihapus karena tidak ada di template: '+d.dropped.map(x=>x.kode).join(', ')+'.':'Generate selesai: Proposal yang sudah diketik dipertahankan, Salary by Criteria dan C&B Form dibaca ulang.'))}
   redraw();calc(me)}
  catch(e){if(!live(me))return;me.gen=false;toast(esc(e.message),'err');redraw()}};

 /* ---------- Calculate (E35) and the body (§6.11) ---------- */
 const body=me=>{const o=me.opt,lines=[];(me.rows||[]).forEach(r=>{const c=amt(r.current);if(c)lines.push({kode_komponen_gaji:r.kode,periode:r.periode,peran:r.peran||null,sisi:'current',jumlah:c,basis:(r.current&&r.current.basis)||'gross'});
   const p=proOf(r);if(p)lines.push({kode_komponen_gaji:r.kode,periode:r.periode,peran:r.peran||null,sisi:'proposal',jumlah:p,basis:r.bagian==='nett'&&!isDed(r)?'nett':'gross'})});
  const nv=x=>{if(!x)return null;const o2={};['jumlah','ya_tidak','hari','tenor_tahun','keterangan'].forEach(k=>{if(x[k]!=null&&x[k]!=='')o2[k]=k==='ya_tidak'?!!(x[k]===true||x[k]===1||x[k]==='1'):x[k]});return Object.keys(o2).length?o2:null};
  const benefits=(me.bens||[]).map(b=>({kode_field:b.kode_field||null,urutan:b.urutan||1,nama:b.nama,cnb_isian:b.cnb_isian||null,nilai_current:nv(b.current),nilai_expected:nv(b.expected),nilai_proposal:nv(me.benP[b.key])}))
   .concat(me.free.map((f,i)=>({kode_field:null,urutan:1,nama:f.nama,cnb_isian:f.cnb_isian,nilai_current:null,nilai_expected:null,nilai_proposal:nv(f.np)})));
  return {kode_template_gaji:o.kode_template_gaji,kode_perusahaan:o.kode_perusahaan,kode_lokasi_payroll:o.kode_lokasi_payroll,kode_tingkat_jabatan:o.kode_tingkat_jabatan,kode_tipe_ptkp:o.kode_tipe_ptkp,
   lines,current_rumus:Object.keys(me.cr||{}),benefits}};
 let CT=null,CN=0;
 const calc=me=>{if(!recCan(P+'calculate'))return;const n=++CN;me.calcing=true;redraw();
  rpApi('POST',base()+'/calculate',body(me)).then(j=>{if(!live(me)||n!==CN)return;me.calcing=false;me.sheet=(j.data||{}).sheet||null;me.miss=null;redraw()},
   e=>{if(!live(me)||n!==CN)return;me.calcing=false;const d=e.data||{};if(e.status===422&&d.missing){me.miss=d.missing.map(m=>(d.messages||{})[m]||m)}else if(e.status===422&&d.unknown){toast('Not found in payroll: '+esc(d.unknown.join(', '))+'. Pick the component or template again.','err')}else toast(esc(e.message),'err');redraw()})};
 const calcSoon=()=>{const me=SH;clearTimeout(CT);CT=setTimeout(()=>{if(live(me))calc(me)},800)};

 /* ---------- the page (§6.2, §6.3) ---------- */
 const _sp=X.stepPage;X.stepPage=cand=>SH&&SH.kode===cand.kode?page():_sp(cand);
 const ageOf=d=>{const b=new Date(d),t=new Date();if(isNaN(b))return '';let m=(t.getFullYear()-b.getFullYear())*12+t.getMonth()-b.getMonth();if(t.getDate()<b.getDate())m--;return ' ('+Math.floor(m/12)+' tahun, '+(m%12)+' bulan)'};
 const page=()=>{const me=SH,back=B('','shback',{sm:1,i:'left'}).replace('<button','<button title="Kembali" aria-label="Kembali"');
  if(me.st==='load')return '<div class="sh-top">'+back+'<h1>C&amp;B Proposal</h1></div><div class="card empty" role="status">Loading…</div>';
  if(me.st==='err')return '<div class="sh-top">'+back+'<h1>C&amp;B Proposal</h1></div><div class="rs-card" style="text-align:center;padding:36px"><p><b>'+esc(me.err)+'</b>'+(me.err2?'<br><span class="mut small">'+esc(me.err2)+'</span>':'')+'</p>'+B('Kembali','shback')+'</div>';
  const o=me.opt||{},ov=o.overview||{},jl=ov.kode_tingkat_jabatan?ov.kode_tingkat_jabatan+(ov.tingkat_jabatan?' · '+ov.tingkat_jabatan:''):'';
  let h='<div class="sh-top">'+back+'<div style="flex:1;min-width:0"><h1>'+esc((me.versi?'C&B Proposal · v'+me.versi:'C&B Proposal · versi baru')+(jl?' · '+jl:''))+'</h1><p class="mut small" style="margin:2px 0 0">C&amp;B Calculation Overview – New Hire · '+esc(me.kode)+'</p></div>'+
   (me.canEdit?B(me.saving?'Menyimpan...':'Simpan','shsave',{p:1,dis:!me.rows||me.saving}):'')+'</div><div class="sh-wrap">';
  if(me.ver&&me.ver.locked)h+=K.box('w','Versi ini dipakai offer letter yang sudah dikirim ke VP HR: hanya bisa dilihat. Duplicate untuk mengubah.');
  if(Object.keys(ov).length){const v=x=>x==null||x===''?'–':esc(x);
   h+='<div class="rs-card"><div class="rs-ch">'+ic('users',16)+'<b>C&amp;B Calculation Overview · New Hire</b><span style="flex:1"></span>'+B('Internal Equity','shie',{sm:1,i:'chart'})+B('Detail membership','shmem',{sm:1})+'</div><div class="sh-ov">'+
    [['Name',v(ov.nama)],['Business Unit',v(ov.unit_bisnis)],['Position',v(ov.posisi)],['Pengalaman terakhir di PT',ov.perusahaan_terakhir?esc(ov.perusahaan_terakhir)+(ov.posisi_terakhir?' ('+esc(ov.posisi_terakhir)+')':''):'–'],
     ['Job Level',v(jl)],['Location Type',ov.tipe_lokasi?esc(ov.tipe_lokasi)+(ov.lokasi_kerja?' · '+esc(ov.lokasi_kerja):''):'–'],['Tax Status',v(ov.status_pajak)],['Point of Hire',v(ov.point_of_hire)],
     ['Date of Birth',ov.tanggal_lahir?esc(K.date(ov.tanggal_lahir)+ageOf(ov.tanggal_lahir)):'–']].map(([l,x])=>'<div><span>'+l+'</span><b style="font-weight:600">'+x+'</b></div>').join('')+'</div></div>'}
  h+=K.ieCard(me.kode,()=>{if(SH===me)render()});
  h+=sheetCard(me);return h+'</div>'};
 ACT.shback=()=>{const me=SH;if(!me)return;const go=()=>{SH=null;clearTimeout(CT);X.reload();render()};
  if(me.dirty&&me.canEdit)recAsk({t:'Tinggalkan C&B Proposal',ok:'Tinggalkan',d:1,msg:'Perubahan belum disimpan. Tinggalkan tanpa menyimpan?',go});else go()};
 ACT.shie=()=>{if(SH)K.iePanel(SH.kode,{onSaved:()=>{}})};
 ACT.shmem=()=>{if(SH)K.membership((SH.opt||{}).membership)};

 /* ---------- the sheet card ---------- */
 const fmt=v=>K.money(v);
 const curCell=x=>{const a=amt(x);return a==null?'<span class="mut">–</span>':fmt(a)+(x.basis==='nett'?'<span class="sh-b n">NETT</span>':'<span class="sh-b">GROSS</span>')};
 const sheetCard=me=>{if(!me.rows)return '<div class="rs-card"><div class="rs-ch">'+ic('book',16)+'<b>Lembar proposal</b></div>'+(me.gen?'<p class="mut small" role="status">Generating...</p>':K.box('w','Select the salary template first.'))+'</div>';
  const S2=me.sheet,notes=[];
  if(me.miss)notes.push(K.box('w','Belum bisa dihitung (tersimpan sebagai draft): '+esc(me.miss.join(' '))));
  ((S2&&S2.info&&S2.info.warnings)||[]).forEach(w=>notes.push(K.box('w',esc(w.pesan||w.jenis))));
  const km=me.rows.filter(r=>r.kriteria&&r.kriteria.missing);if(km.length)notes.push(K.box('w','Salary by Criteria belum ada untuk '+esc(km.map(r=>r.kode+' '+r.nama).join(', '))+' (tipe Items by Criteria). Tambahkan di Payroll Setup › Salary by Criteria, atau ganti tipe komponennya, lalu Generate ulang. Komponen ini bernilai 0; proposal tetap bisa disimpan.'));
  const op=(me.others||[]).filter(x=>!x.nol);
  if(op.length)notes.push(K.box('w',op.length+' baris other belum diselesaikan: '+esc(op.map(x=>x.nama+' ('+secName(x)+')').join(', '))+'. Pindahkan ke komponen, set ke 0, atau abaikan sebelum menyimpan.'));
  else if((me.others||[]).length)notes.push(K.box('g','Baris "other" yang di-set 0 tidak dihitung; pindahkan ke komponen salary template untuk membayarnya.'));
  const ex=me.showExp,head='<thead><tr><th class="m"></th><th class="k">Komponen</th><th>Current\nisian kandidat</th><th class="pro">Proposal\npayroll</th><th>Variance\nProposal − Current</th>'+(ex?'<th class="ex">Expected\nharapan kandidat</th>':'')+'</tr></thead>';
  const cols=ex?6:5;
  let h='<div class="rs-card" style="padding:0;overflow:hidden"><div class="rs-ch" style="padding:12px 16px 0">'+ic('book',16)+'<b>Lembar proposal</b><span style="flex:1"></span>'+(me.calcing?'<span class="spin" style="width:14px;height:14px" role="status" aria-label="Menghitung"></span>':'')+
   B(ex?'Hide expected':'Show expected','shexp',{sm:1})+(me.canEdit?B(me.gen?'Generating...':'Generate','shgen',{sm:1,p:1,dis:me.gen}):'')+'</div><div style="padding:0 16px">'+notes.join('')+'</div>';
  h+=group(me,'gross','Cash Monthly · Gross','#2F6FED','Komponen C&B proposal + baris other kandidat',grossSum(me),grossRows(me,cols),head);
  h+=group(me,'nett','Cash Monthly · Nett','#16A34A','Tunjangan nett (bagian B C&B form) + potongan',S2&&S2.total_monthly?'Nett after tax '+fmt((S2.total_monthly.nett_income_after_nett_allowances||{}).proposal):'',nettRows(me,cols),head);
  h+=group(me,'annual','Annual Cash','#D97706','Setahun = bulanan × 12 + komponen tahunan',S2&&S2.total_yearly&&S2.total_yearly.nett_income?'Nett Yearly '+fmt(S2.total_yearly.nett_income.proposal):'',annualRows(me,cols),head);
  h+=benefitCard(me,cols,head);
  if((me.ign||[]).length)h+='<div style="padding:4px 16px 14px" class="small">'+me.ign.length+' baris diabaikan: '+me.ign.map(x=>B(esc(x.nama||x.kode_field)+' (kembalikan)','shunign',{sm:1,dis:!me.canEdit||!x.id_koreksi,id:x.id_koreksi||''})).join(' ')+'</div>';
  return h+'</div>'};
 ACT.shexp=()=>{if(SH){SH.showExp=!SH.showExp;render()}};
 ACT.shgen=()=>{if(SH)gen(SH,true)};
 ACT.shfold=k=>{if(SH){SH.fold[k]=!SH.fold[k];render()}};
 const group=(me,k,t,c,hint,sum,rows,head)=>{const n=rows.n;
  return '<div class="cb-sec" style="--c:'+c+';margin:12px 16px"><div class="sh-hd" data-act="shfold" data-id="'+k+'" role="button" aria-expanded="'+!me.fold[k]+'"><b>'+esc(t)+'</b><span class="mut small">'+esc(hint)+' · '+n+' komponen'+(me.fold[k]?' · dilipat':'')+'</span><span class="s">'+sum+'</span></div>'+
   (me.fold[k]?'':'<div style="overflow:auto"><table class="sh-t">'+head+'<tbody>'+rows.h+'</tbody></table></div>')+'</div>'};
 const SEC={gross:'Cash Monthly · Gross',nett:'Cash Monthly · Nett',tahunan:'Annual Cash'};
 const secName=x=>SEC[x.bagian]||(x.periode==='tahunan'?'Annual Cash':'Cash Monthly');
 const grossSum=me=>{const g=(me.rows||[]).filter(r=>grp(r)==='gross'&&r.periode!=='tahunan'&&visible(r));const t=g.reduce((a,r)=>a+(proOf(r)||0),0),tm=me.sheet&&me.sheet.total_monthly;
  return 'Total Gross '+fmt(t)+(tm&&tm.nett_income?' · Nett (pm) '+fmt(tm.nett_income.proposal):'')};

 /* a component row (§6.6) */
 const corrTip=r=>(r.koreksi||[]).map(k=>k.aksi==='pindah'?'Kandidat: "'+((k.dari||{}).nama||'')+'" '+K.money(((k.dari||{}).current||{}).jumlah)+(((k.dari||{}).current||{}).basis==='nett'?' Nett':'')+' dipindahkan ke sini ('+(k.mode||'')+')':
  'Kandidat ('+(k.sisi||'')+'): '+(k.asli&&N(k.asli.jumlah)!=null?K.money(k.asli.jumlah)+(k.asli.basis==='nett'?' Nett':''):'kosong')+(k.alasan?' · '+k.alasan:'')).join('\n');
 const prop=(me,r,val)=>{const i01=(me.rows||[]).find(x=>x.kode==='I01'),i31=(me.rows||[]).find(x=>x.kode==='I31');return i01&&i31?K.prop(r.kode,proOf(i01),proOf(i31)):''};
 const compRow=(me,r,ex)=>{const m=r.mode,kr=r.kriteria||{},tags=[];
  if(m==='kriteria')tags.push(['Items by Criteria','#7C3AED']);if(m==='formula')tags.push(['Rumus','#2563EB']);if(m==='sistem')tags.push(['Dihitung sistem','#475569']);if(m==='potongan_rumus')tags.push(['Rumus','#64748B']);
  if(me.added.has(r.kode)&&!shownInit(r))tags.push(['ditambah','#16A34A']);
  const tip=corrTip(r);
  const meta=m==='kriteria'?(kr.missing?'<span class="sh-meta r">Salary by Criteria belum ada di master · perbaiki dulu sebelum menyimpan</span>':kr.not_new_hire?'<span class="sh-meta">Salary by Criteria · tidak berlaku untuk karyawan baru (hanya PCN)</span>':'<span class="sh-meta">Salary by Criteria · '+esc(kr.label||'tidak ada nilai yang cocok')+'</span>'):
   m==='formula'?'<span class="sh-meta">Rumus: '+esc(codesOf(r.formula).join(' + '))+(r.peran==='thr'?' · THR':'')+'</span>':m==='sistem'?'<span class="sh-meta">Dihitung sistem (BPJS perusahaan / pajak)</span>':
   m==='kejadian'?'<span class="sh-meta">Tidak ditawarkan di proposal · isian kandidat</span>':m==='potongan'?'<span class="sh-meta">Potongan · diisi payroll, mengurangi Nett Income</span>':
   m==='potongan_rumus'?'<span class="sh-meta">Potongan · dihitung payroll saat penggajian</span>':r.peran?'<span class="sh-meta">'+(r.peran==='thr'?'THR':'Bantuan Perjalanan Cuti')+'</span>':'';
  const p=proOf(r);
  const pcell=editable(r)?prop(me,r)+'<input class="rp" inputmode="numeric" placeholder="Rp 0" data-recinp="shtyp" data-k="'+esc(r.kode)+'" value="'+esc(rpTxt(me.typed[r.kode]))+'"'+(me.canEdit?'':' disabled')+'>':
   ic('lock',12)+' '+prop(me,r)+(m==='formula'||m==='kriteria'||N(r.proposal)?fmt(p):'<span class="mut">–</span>');
  const vcell=['input','potongan'].includes(m)?K.variance(amt(r.current),typedOf(r.kode)):m==='formula'||m==='kriteria'?K.variance(amt(r.current),p):'<span class="mut">–</span>';
  const menu=me.canEdit&&(!isDed(r)||(r.koreksi||[]).some(k=>k.id)||me.added.has(r.kode))?B('⋮','shmenu',{sm:1,id:'c|'+r.kode}).replace('<button','<button title="Menu" aria-label="Menu baris '+esc(r.kode)+'"'):'';
  return '<tr data-row="'+esc(r.kode)+'"><td class="m">'+menu+'</td><td class="k"><span class="cb-code">'+esc(r.kode)+'</span>'+esc(r.nama)+tags.map(([t,c])=>'<span class="sh-tag" style="color:'+c+';background:'+c+'1a">'+t+'</span>').join('')+
   (tip?'<span class="sh-tag" style="color:#B45309;background:#FEF3C7" title="'+esc(tip)+'">✎ diubah payroll</span>':'')+meta+'</td><td>'+curCell(r.current)+'</td><td class="pro">'+pcell+'</td><td data-var="'+esc(r.kode)+'">'+vcell+'</td>'+(ex?'<td class="ex">'+curCell(r.expected)+'</td>':'')+'</tr>'};
 /* a candidate "other" row */
 const otherRow=(me,x,ex)=>{const z=!!x.nol,tip=corrTip(x);
  const meta=!x.kode_komponen_gaji?'Baris "other" dari kandidat, belum masuk komponen payroll':x.alasan==='bukan_cnb_proposal'?x.kode_komponen_gaji+' tidak dipakai di C&B Proposal (is_cnb_proposal = 0): pindahkan, set 0, atau abaikan':
   x.alasan==='bukan_template'?x.kode_komponen_gaji+' tidak ada di salary template ini: pindahkan, set 0, atau abaikan':'Diisi kandidat di form C&B, bukan komponen C&B proposal di salary template ini';
  return '<tr data-other="'+esc(x.kode_field+'|'+x.urutan)+'"><td class="m">'+(me.canEdit?B('⋮','shmenu',{sm:1,id:'o|'+x.kode_field+'|'+x.urutan}).replace('<button','<button title="Menu" aria-label="Menu baris other"'):'')+'</td><td class="k">'+esc(x.nama||x.kode_field)+
   '<span class="sh-tag" style="color:#7C3AED;background:#EDE9FE">Other</span>'+(z?'<span class="sh-tag" style="color:#475569;background:#F1F5F9">Set 0</span>':'<span class="sh-tag" style="color:#B45309;background:#FEF3C7" title="Pindahkan ke komponen, set ke 0, atau abaikan sebelum menyimpan">Perlu tindakan</span>')+
   (tip?'<span class="sh-tag" style="color:#B45309;background:#FEF3C7" title="'+esc(tip)+'">✎ diubah payroll</span>':'')+'<span class="sh-meta">'+esc(meta)+'</span></td><td>'+curCell(x.current)+'</td><td class="pro">'+(z?'Rp 0':me.canEdit?B('Pindahkan…','shmove',{sm:1,id:x.kode_field+'|'+x.urutan}):'<span class="mut">–</span>')+'</td><td><span class="mut">–</span></td>'+(ex?'<td class="ex">'+curCell(x.expected)+'</td>':'')+'</tr>'};
 /* a calculated row */
 const sysRow=(label,r,ex,o={})=>{const tip=r&&r.explanation?(r.explanation.rule||'')+(r.explanation.proposal?'\nProposal: '+r.explanation.proposal:''):'';
  return '<tr class="'+(o.tot?'tot':'sys')+'"><td class="m">'+(o.fx||'')+'</td><td class="k">'+(o.code?'<span class="cb-code">'+esc(o.code)+'</span>':'')+esc(label)+(o.tags||'')+(tip?' <span class="mut" title="'+esc(tip)+'" style="cursor:help">'+ic('info',12)+'</span>':'')+(o.meta?'<span class="sh-meta">'+esc(o.meta)+'</span>':'')+'</td>'+
   '<td>'+(r?fmt(r.current):'<span class="mut">–</span>')+'</td><td class="pro">'+(r?fmt(r.proposal):'<span class="mut">–</span>')+'</td><td>'+(r?K.variance(r.current,r.proposal):'<span class="mut">–</span>')+'</td>'+(ex?'<td class="ex"></td>':'')+'</tr>'};
 const sub=(t,cols)=>'<tr class="sub"><td colspan="'+cols+'">'+esc(t)+'</td></tr>';
 /* the Tambah komponen bar */
 const ADDM=['input','potongan','kriteria','formula'];
 const addBar=(me,g,cols)=>{if(!me.canEdit)return '';const left=(me.rows||[]).filter(r=>grp(r)===g&&!visible(r)&&ADDM.includes(r.mode));
  return '<tr class="add"><td></td><td colspan="'+(cols-1)+'">'+B('Tambah komponen','shadd',{sm:1,i:'plus',id:g,dis:!left.length})+' <span class="mut small">'+(left.length?left.length+' komponen template lain di kelompok ini':'semua komponen template kelompok ini sudah tampil')+'</span></td></tr>'};
 const i31=list=>{const a=list.findIndex(r=>r.kode==='I01'),b=list.findIndex(r=>r.kode==='I31');if(a<0||b<0||b===a+1)return list;const r=list.slice(),[x]=r.splice(b,1);r.splice(r.findIndex(z=>z.kode==='I01')+1,0,x);return r};
 /* the deductions of the calculation for one section (§6.6) */
 const FXK={bpjs_jht:'jamsostek',bpjs_jp:'jamsostek',bpjs_kes:'bpjs_kes',tax:'pajak'},FXL={jamsostek:'Jamsostek (JHT + JP)',bpjs_kes:'BPJS Kesehatan',pajak:'Pajak'};
 const dedRows=(me,gross,ex)=>{const dm=me.sheet&&me.sheet.deductions_monthly;if(!dm)return '';const inSec=r=>(r.kategori==='gross')===gross,out=[],used=new Set();
  (me.rows||[]).filter(r=>r.mode==='potongan_rumus'&&visible(r)).forEach(r=>{const k=Object.keys(dm).find(x=>dm[x]&&dm[x].kode===r.kode&&!FXK[x]);if(k){used.add(k);if(inSec(dm[k]))out.push(sysRow(r.nama,dm[k],ex,{code:r.kode,tags:'<span class="sh-tag" style="color:#64748B;background:#F1F5F9">Rumus</span>'}))}else if(!gross)out.push(compRow(me,r,ex))});
  Object.keys(dm).filter(k=>!FXK[k]&&k!=='potongan_lain'&&!used.has(k)&&dm[k]&&inSec(dm[k])).forEach(k=>out.push(sysRow(dm[k].nama||k,dm[k],ex,{code:dm[k].kode})));
  ['bpjs_jht','bpjs_jp','bpjs_kes','tax'].filter(k=>dm[k]&&inSec(dm[k])).forEach(k=>{const r=dm[k],t=FXK[k],on=!!(me.cr||{})[t],nm=r.nama||{bpjs_jht:'BPJS JHT',bpjs_jp:'BPJS JP',bpjs_kes:'BPJS Kesehatan',tax:'PPh 21'}[k];
   const fx=me.canEdit?'<button type="button" class="sh-fx'+(on?' on':'')+'" data-act="shfx" data-id="'+t+'" title="'+esc(on?FXL[t]+' Current dihitung rumus dari gaji Current. Klik untuk kembali ke isian kandidat.':FXL[t]+' Current = isian kandidat. Klik untuk menghitung dengan rumus dari gaji Current.')+'">fx</button>':'';
   out.push(sysRow(nm,r,ex,{code:r.kode,fx,tags:'<span class="sh-tag" style="color:#475569;background:#F1F5F9">Dihitung sistem</span>',meta:on?'Potongan · Current & Proposal dihitung sistem dari template BPJS & PTKP':'Potongan · Current = isian kandidat, Proposal dihitung sistem dari template BPJS & PTKP'}))});
  return out.join('')};
 const grossRows=(me,cols)=>{const ex=me.showExp,rs=i31((me.rows||[]).filter(r=>grp(r)==='gross'&&visible(r))),ot=(me.others||[]).filter(x=>x.bagian!=='nett'&&x.periode!=='tahunan'&&x.bagian!=='tahunan');
  let h=rs.map(r=>compRow(me,r,ex)).join('')+ot.map(x=>otherRow(me,x,ex)).join('')+addBar(me,'gross',cols);
  const d=dedRows(me,true,ex);if(d)h+=sub('Potongan · BPJS & pajak',cols)+d;
  const tm=me.sheet&&me.sheet.total_monthly;if(tm&&tm.nett_income)h+=sysRow('Total Nett Income ( pm )',tm.nett_income,ex,{tot:1});
  const c=rs.reduce((a,r)=>a+(amt(r.current)||0),0),p=rs.reduce((a,r)=>a+(proOf(r)||0),0),e=rs.reduce((a,r)=>a+(amt(r.expected)||0),0),typed=rs.some(r=>editable(r)&&typedOf(r.kode)!=null);
  h+='<tr class="tot"><td class="m"></td><td class="k">Total Gross Bulanan</td><td>'+fmt(c)+'</td><td class="pro" data-gtot="1">'+fmt(p)+'</td><td>'+(typed?K.variance(c,p):'<span class="mut">–</span>')+'</td>'+(ex?'<td class="ex">'+fmt(e)+'</td>':'')+'</tr>';
  return {h,n:rs.length+ot.length}};
 const nettRows=(me,cols)=>{const ex=me.showExp,rs=(me.rows||[]).filter(r=>grp(r)==='nett'&&!isDed(r)&&visible(r)),ty=(me.rows||[]).filter(r=>r.mode==='potongan'&&visible(r)),ot=(me.others||[]).filter(x=>x.bagian==='nett');
  let h=rs.map(r=>compRow(me,r,ex)).join('')+ot.map(x=>otherRow(me,x,ex)).join('');
  if(ty.length)h+=sub('Potongan · diisi payroll',cols)+ty.map(r=>compRow(me,r,ex)).join('');
  h+=addBar(me,'nett',cols);
  const S2=me.sheet;if(!S2||!S2.deductions_monthly)return {h:h+sub('Potongan · dihitung sistem',cols)+'<tr class="sys"><td></td><td class="k mut" colspan="'+(cols-1)+'">'+(me.calcing?'Menghitung...':'Belum dihitung')+'</td></tr>',n:rs.length+ty.length+ot.length};
  h+=sub('Potongan · dihitung sistem',cols)+dedRows(me,false,ex);
  if(S2.cash_monthly&&S2.cash_monthly.nett&&S2.cash_monthly.nett.total)h+=sysRow('Total Non-Deducted Allowances [Nett]',S2.cash_monthly.nett.total,ex,{tot:1});
  if(S2.total_monthly&&S2.total_monthly.nett_income_after_nett_allowances)h+=sysRow('Total Nett Income Monthly (after Tax)',S2.total_monthly.nett_income_after_nett_allowances,ex,{tot:1});
  return {h,n:rs.length+ty.length+ot.length}};
 const annualRows=(me,cols)=>{const ex=me.showExp,S2=me.sheet||{},ac=S2.annual_cash||{},rs=(me.rows||[]).filter(r=>grp(r)==='annual'&&visible(r)),ot=(me.others||[]).filter(x=>x.bagian==='tahunan'||x.periode==='tahunan');
  const ord=r=>r.peran==='thr'?0:r.peran==='bpc'?1:2,z={current:0,proposal:0};let h='';
  rs.slice().sort((a,b)=>ord(a)-ord(b)).forEach(r=>{h+=compRow(me,r,ex);const blk=r.peran==='thr'?ac.thr:r.peran==='bpc'?ac.bpc:Object.values(ac.other||{}).find(x=>x&&x.kode===r.kode);
   h+=sysRow('Tax',blk&&blk.tax||z,ex)+sysRow('Total '+r.nama+' Nett (pa)',blk&&blk.total_nett||z,ex,{tot:1})});
  h+=ot.map(x=>otherRow(me,x,ex)).join('')+addBar(me,'annual',cols);
  const ty=S2.total_yearly;if(ty){const dm=S2.deductions_monthly||{},rt=k=>{const p=dm[k]&&dm[k].detail&&dm[k].detail.proposal&&dm[k].detail.proposal.rate_pct;return p==null?'':(+p===Math.round(+p)?String(Math.round(+p)):String(+p).replace('.',','))};
   h+=sub('Ringkasan setahun',cols)+(ty.gross_income?sysRow('Total Gross Income (pa)',ty.gross_income,ex,{tot:1}):'')+(ty.tax?sysRow('Total Tax',ty.tax,ex):'');
   if(ty.bpjs_jht)h+=sysRow('BPJS (JHT '+rt('bpjs_jht')+'%) (pa)',ty.bpjs_jht,ex)+(ty.bpjs_jp?sysRow('BPJS (JP '+rt('bpjs_jp')+'%) (pa)',ty.bpjs_jp,ex):'')+(ty.bpjs_kes?sysRow('BPJS Kes '+rt('bpjs_kes')+'% (pa)',ty.bpjs_kes,ex):'');else if(ty.bpjs)h+=sysRow('BPJS (pa)',ty.bpjs,ex);
   if(ty.potongan_lain&&(+ty.potongan_lain.current||+ty.potongan_lain.proposal))h+=sysRow('Potongan lain (pa)',ty.potongan_lain,ex);
   h+=(ty.total_potongan?sysRow('Total Pot Income',ty.total_potongan,ex,{tot:1}):'')+(ty.nett_income?sysRow('Total Nett Income Yearly (after Tax)',ty.nett_income,ex,{tot:1}):'')}
  return {h,n:rs.length+ot.length}};
 /* Other Benefits (§6.10) */
 const BTL={amount:'Nominal',ya_tidak:'Ya / Tidak',hari:'Jumlah hari',teks:'Teks',ya_tidak_teks:'Ya / Tidak + keterangan',ya_tidak_amount_tenor:'Ya / Tidak + nominal + tenor'};
 const benIn=(me,key,t,np,locked,free)=>{if(locked)return ic('lock',12)+' '+esc(K.benText(np)||'–');const d=me.canEdit?'':' disabled',k=(free?'f|':'b|')+key,v=np||{};
  if(/^ya_tidak/.test(t||'ya_tidak')){
   /* Ya/Tidak first; the keterangan next to it; nominal + tenor (Car Ownership Program kind) on a second line, only once Ya is chosen,
      as the candidate fills them (UAT 14-12-2026: the fields ran out of the column) */
   /* one grid of 252px: line 1 = Ya/Tidak (96) + keterangan (150), line 2 = nominal (152) + tenor (52) + "tahun" (36), so both lines end at the same edge */
   const box='width:100%;box-sizing:border-box;min-width:0',
    sel='<select data-chg="shben" data-k="'+esc(k)+'|ya_tidak" style="'+box+'"'+d+'><option value="">–</option><option value="1"'+(v.ya_tidak===true?' selected':'')+'>Ya</option><option value="0"'+(v.ya_tidak===false?' selected':'')+'>Tidak</option></select>',
    ket=t==='ya_tidak_teks'||t==='ya_tidak_amount_tenor'?'<input data-recinp="shben" data-k="'+esc(k)+'|keterangan" value="'+esc(v.keterangan||'')+'" placeholder="Keterangan" style="'+box+'"'+d+'>':'',
    amt2=t==='ya_tidak_amount_tenor'&&v.ya_tidak===true?'<div style="display:grid;grid-template-columns:152px 52px 36px;gap:6px;align-items:center"><input class="rp" inputmode="numeric" placeholder="Nominal (Rp)" title="Nominal" style="'+box+'" data-recinp="shben" data-k="'+esc(k)+'|jumlah" value="'+esc(rpTxt(v.jumlah))+'"'+d+'>'+
     '<input inputmode="numeric" placeholder="0" title="Tenor (tahun)" style="'+box+';text-align:right" data-recinp="shben" data-k="'+esc(k)+'|tenor_tahun" value="'+esc(v.tenor_tahun==null?'':v.tenor_tahun)+'"'+d+'><span class="mut small">tahun</span></div>':'';
   return '<div style="display:grid;gap:6px;justify-content:end"><div style="display:grid;grid-template-columns:'+(ket?'96px 150px':'96px')+';gap:6px;justify-content:end">'+sel+ket+'</div>'+amt2+'</div>'}
  if(t==='hari')return '<input class="rp" style="width:90px" inputmode="numeric" data-recinp="shben" data-k="'+esc(k)+'|hari" value="'+esc(v.hari==null?'':v.hari)+'"'+d+'> hari';
  if(t==='amount')return '<input class="rp" inputmode="numeric" placeholder="Rp 0" data-recinp="shben" data-k="'+esc(k)+'|jumlah" value="'+esc(rpTxt(v.jumlah))+'"'+d+'>';
  return '<input data-recinp="shben" data-k="'+esc(k)+'|keterangan" value="'+esc(v.keterangan||'')+'" style="width:180px"'+d+'>'};
 const benefitCard=(me,cols,head)=>{const bs=me.bens||[],ex=me.showExp,n=bs.length+me.free.length;
  let h=bs.map(b=>{const np=me.benP[b.key];const tags=b.locked?'<span class="sh-tag" style="color:#2563EB;background:#DBEAFE">Dari pengaturan</span>':'';
   const menu=me.canEdit&&!b.locked&&!String(b.kode_field||'').startsWith('#')?B('⋮','shmenu',{sm:1,id:'b|'+b.kode_field+'|'+(b.urutan||1)}).replace('<button','<button title="Menu" aria-label="Menu benefit"'):'';
   /* a row whose proposal takes two lines (Ya + nominal/tenor): every cell from the top, so the name stands next to the Ya line (UAT 14-12-2026) */
   const two=!b.locked&&b.cnb_isian==='ya_tidak_amount_tenor'&&np&&np.ya_tidak===true;
   return '<tr'+(two?' class="sh-top-row"':'')+'><td class="m">'+menu+'</td><td class="k">'+esc(b.nama)+tags+'<span class="sh-meta">'+esc(b.locked?(b.sumber||''):BTL[b.cnb_isian]||'')+'</span></td><td style="white-space:normal">'+esc(K.benText(b.current)||'–')+'</td><td class="pro">'+benIn(me,b.key,b.cnb_isian,np,b.locked)+'</td>'+
    '<td>'+(b.cnb_isian==='amount'?K.variance(amt(b.current),np&&np.jumlah):'<span class="mut">–</span>')+'</td>'+(ex?'<td class="ex" style="white-space:normal">'+esc(K.benText(b.expected)||'–')+'</td>':'')+'</tr>'}).join('');
  h+=me.free.map((f,i)=>'<tr><td class="m">'+(me.canEdit?B('⋮','shmenu',{sm:1,id:'f|'+i}).replace('<button','<button title="Menu" aria-label="Menu benefit"'):'')+'</td><td class="k">'+esc(f.nama)+'<span class="sh-tag" style="color:#16A34A;background:#DCFCE7">Ditambah payroll</span><span class="sh-meta">'+esc(BTL[f.cnb_isian]||'')+'</span></td><td><span class="mut">–</span></td><td class="pro">'+benIn(me,i,f.cnb_isian,f.np,false,1)+'</td><td><span class="mut">–</span></td>'+(ex?'<td class="ex">–</td>':'')+'</tr>').join('');
  if(me.canEdit)h+='<tr class="add"><td></td><td colspan="'+(cols-1)+'">'+B('Tambah benefit','shbadd',{sm:1,i:'plus'})+'</td></tr>';
  return '<div class="cb-sec" style="--c:#7C3AED;margin:12px 16px 16px"><div class="sh-hd" data-act="shfold" data-id="ben"><b>Other Benefits</b><span class="mut small">Benefit dari template C&amp;B Form + tambahan payroll · '+n+' baris'+(me.fold.ben?' · dilipat':'')+'</span></div>'+
   (me.fold.ben?'':'<div style="overflow:auto"><table class="sh-t">'+head+'<tbody>'+h+'</tbody></table></div>')+'</div>'};

 /* ---------- typing (800 ms debounce) ---------- */
 RECINP.shtyp=el=>{const me=SH;if(!me)return;rpFmt(el);me.typed[el.dataset.k]=el.value.replace(/[^\d,.-]/g,'');me.dirty=true;
  const r=(me.rows||[]).find(x=>x.kode===el.dataset.k),v=document.querySelector('[data-var="'+CSS.escape(el.dataset.k)+'"]');if(r&&v)v.innerHTML=K.variance(amt(r.current),typedOf(r.kode));
  const g=document.querySelector('[data-gtot]');if(g){const rs=(me.rows||[]).filter(x=>grp(x)==='gross'&&visible(x));g.textContent=fmt(rs.reduce((a,x)=>a+(proOf(x)||0),0))}
  if(el.dataset.k==='I01'||el.dataset.k==='I31'){clearTimeout(me.pt);me.pt=setTimeout(()=>{if(SH===me&&!S.modal){const a=document.activeElement,k=a&&a.dataset&&a.dataset.k,pos=a&&a.selectionStart;render();if(k){const n=document.querySelector('[data-recinp="shtyp"][data-k="'+CSS.escape(k)+'"]');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}}}},400)}
  calcSoon()};
 const benSet=(k,val)=>{const me=SH;/* the key of a template row is kode_field|urutan, itself with a '|' (UAT 14-12-2026: Ya/Tidak went to the wrong field) */const i1=k.indexOf('|'),i2=k.lastIndexOf('|'),w=k.slice(0,i1),key=k.slice(i1+1,i2),f=k.slice(i2+1);const tgt=w==='f'?me.free[+key]:null;let np=w==='f'?(tgt.np||{}):Object.assign({},me.benP[key]||{});
  if(f==='ya_tidak'){np.ya_tidak=val===''?null:val==='1';if(np.ya_tidak!==true){delete np.jumlah;delete np.tenor_tahun}}else if(f==='jumlah'||f==='hari'||f==='tenor_tahun'){const n=String(val).replace(/[^\d]/g,'');np[f]=n===''?null:+n}else np[f]=val||null;
  if(w==='f')tgt.np=np;else me.benP[key]=np;me.dirty=true;calcSoon()};
 RECINP.shben=el=>{if(SH){if(el.classList.contains('rp'))rpFmt(el);benSet(el.dataset.k,el.value)}};
 CHG.shben=el=>{if(SH){benSet(el.dataset.k,el.value);render()}};

 /* ---------- menus, pickers and corrections (§6.4, §6.6, §6.7, §6.10) ---------- */
 const koreksi=async(b,msg)=>{const me=SH;try{await rpApi('PUT',base()+'/koreksi',b);if(live(me))gen(me,false);if(msg)toast(esc(msg))}catch(e){toast(esc(e.message),'err')}};
 const unKoreksi=async ids=>{const me=SH;try{for(const id of ids)await rpApi('DELETE',base()+'/koreksi/'+enc(id));if(live(me))gen(me,false)}catch(e){toast(esc(e.message),'err')}};
 let MN=null;
 ACT.shmenu=id=>{const me=SH;if(!me)return;const [w,a,b]=id.split('|'),items=[];
  if(w==='c'){const r=me.rows.find(x=>x.kode===a);if(!r)return;if(!isDed(r))items.push(['Betulkan angka Current / Expected','fix|c|'+a,'#2563EB']);
   const ids=(r.koreksi||[]).map(k=>k.id).filter(Boolean);if(ids.length)items.push(['Kembalikan ke isian kandidat','undo|'+ids.join(','),'#2563EB']);
   if(me.added.has(a)&&!shownInit(r))items.push(['Keluarkan dari lembar','rm|'+a,'#DC2626'])}
  else if(w==='o'){const x=me.others.find(o=>o.kode_field===a&&String(o.urutan)===String(b));if(!x)return;items.push(['Pindahkan ke komponen…','move|'+a+'|'+b,'#2563EB']);
   items.push(x.nol&&x.id_koreksi?['Batalkan set ke 0','undo|'+x.id_koreksi,'#2563EB']:['Set ke 0','nol|'+a+'|'+b,'#2563EB']);
   items.push(['Betulkan angka Current / Expected','fix|o|'+a+'|'+b,'#2563EB'],['Abaikan baris ini','ign|'+a+'|'+b,'#DC2626']);
   const ids=(x.koreksi||[]).map(k=>k.id).filter(Boolean);if(ids.length)items.push(['Kembalikan ke isian kandidat','undo|'+ids.join(','),'#2563EB'])}
  else if(w==='b')items.push(['Abaikan baris ini','ign|'+a+'|'+b,'#DC2626']);
  else if(w==='f')items.push(['Hapus benefit','fdel|'+a,'#DC2626']);
  if(!items.length)return;MN={items};S.modal={k:'shmenu'};render()};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='shmenu'||!MN)return _m();
   return '<div class="ov c" data-close="1"><div class="md" role="menu" aria-label="Menu baris" style="width:min(340px,100%);padding:8px">'+MN.items.map(([l,v,c])=>'<button type="button" role="menuitem" class="btn" data-act="shmgo" data-id="'+esc(v)+'" style="width:100%;justify-content:flex-start;border:0;color:'+c+'">'+esc(l)+'</button>').join('')+
    '<button type="button" class="btn" data-act="shmx" style="width:100%;justify-content:flex-start;border:0">Batal</button></div></div>'}}
 ACT.shmx=()=>{MN=null;S.modal=null;render()};
 ACT.shmgo=v=>{MN=null;S.modal=null;render();const me=SH;if(!me)return;const p=v.split('|');
  if(p[0]==='undo')unKoreksi(p[1].split(','));
  else if(p[0]==='rm'){const r=me.rows.find(x=>x.kode===p[1]);if(r&&proOf(r)){toast('Kosongkan Proposal '+esc(p[1])+' dulu sebelum dikeluarkan.','err');return}me.added.delete(p[1]);me.vis.delete(p[1]);delete me.typed[p[1]];me.dirty=true;render();calcSoon()}
  else if(p[0]==='nol')koreksi({kode_field:p[1],urutan:+p[2],aksi:'nol'});
  else if(p[0]==='ign')koreksi({kode_field:p[1],urutan:+p[2],aksi:'abaikan'});
  else if(p[0]==='fdel'){me.free.splice(+p[1],1);me.dirty=true;render();calcSoon()}
  else if(p[0]==='move')ACT.shmove(p[1]+'|'+p[2]);
  else if(p[0]==='fix'){if(p[1]==='c'){const r=me.rows.find(x=>x.kode===p[2]);fix(r.kode_field&&r.kode_field[0]||'#'+r.kode,1,r.kode+' · '+r.nama,r)}else{const x=me.others.find(o=>o.kode_field===p[2]&&String(o.urutan)===p[3]);fix(x.kode_field,x.urutan,'"'+(x.nama||x.kode_field)+'"',x)}}};
 ACT.shunign=id=>{if(id)unKoreksi([id])};
 ACT.shfx=t=>{const me=SH;if(!me)return;const on=(me.cr||{})[t];
  if(on){unKoreksi([on]);return}
  const gc=(me.rows||[]).filter(r=>grp(r)==='gross'&&r.periode!=='tahunan').reduce((a,r)=>a+(amt(r.current)||0),0);
  if(!gc){toast('Gaji Current kandidat kosong: '+esc(FXL[t])+' Current tidak bisa dihitung rumus, isian kandidat tetap dipakai.','err');return}
  koreksi({kode_field:t,urutan:1,aksi:'rumus'})};
 ACT.shadd=g=>{const me=SH;if(!me)return;const T={gross:'Cash Monthly Gross',nett:'Cash Monthly Nett',annual:'Annual Cash'}[g];
  const left=me.rows.filter(r=>grp(r)===g&&!visible(r)&&ADDM.includes(r.mode));
  const sub2=r=>{const k=r.kriteria||{};if(r.mode==='kriteria'){if(!N(r.proposal))return '⚠ '+(k.missing?'Tidak bisa ditambahkan: belum ada Salary by Criteria untuk komponen ini. Atur dulu di Payroll Setup › Salary by Criteria.':k.not_new_hire?'Tidak bisa ditambahkan: Salary by Criteria komponen ini hanya untuk PCN, belum ada untuk karyawan baru.':'Tidak bisa ditambahkan: tidak ada Salary by Criteria yang cocok dengan kandidat ini (perusahaan, lokasi, jabatan).');return 'Salary by Criteria · '+K.money(r.proposal)}
   return r.mode==='formula'?'Rumus: '+codesOf(r.formula).join(' + '):r.mode==='potongan'?'Potongan · diisi payroll':'Diisi payroll'};
  recPick({t:'komponen · '+T,search:q=>{q=String(q||'').toLowerCase();const rs=left.filter(r=>!q||(r.kode+' '+r.nama).toLowerCase().includes(q));
    return rs.length?rs.map(r=>[r.kode,r.kode+' · '+r.nama+' — '+sub2(r)]):[]},
   done:v=>{const r=me.rows.find(x=>x.kode===v);if(!r)return;if(r.mode==='kriteria'&&!N(r.proposal)){toast(esc(sub2(r).slice(2)),'err');return}me.added.add(v);me.dirty=true;render();calcSoon()}})};
 ACT.shmove=id=>{const me=SH;if(!me)return;const [f,u]=id.split('|'),x=me.others.find(o=>o.kode_field===f&&String(o.urutan)===String(u));if(!x)return;
  recPick({t:'Pindahkan ke komponen — Cari komponen salary template',search:q=>{q=String(q||'').toLowerCase();return me.rows.filter(r=>!q||(r.kode+' '+r.nama).toLowerCase().includes(q)).map(r=>[r.kode,r.kode+' · '+r.nama+(r.mode==='sistem'||r.mode==='potongan_rumus'?' · Proposal dihitung sistem':r.mode==='kriteria'?' · Proposal dari kriteria':'')+' — '+(amt(r.current)?'sudah ada '+K.money(amt(r.current)):'kosong')])},
   done:(v)=>{const r=me.rows.find(z=>z.kode===v);
    recForm({t:'Pindahkan ke komponen',sub:'Nilai Current kandidat dipindahkan ke komponen yang dipilih. C&B Form kandidat tidak berubah.',w:560,ok:'Pindahkan',
     F:[{k:'mode',l:'Kalau komponen sudah ada isinya:',t:'sel',req:1,def:'jumlahkan',w:1,opts:()=>[['jumlahkan','Jumlahkan'],['ganti','Ganti']]}],
     extra:()=>K.box('g','Isian kandidat: "'+esc(x.nama||x.kode_field)+'" · Current '+K.money(amt(x.current))+(x.current&&x.current.basis==='nett'?' Nett':'')+' · Expected '+K.money(amt(x.expected))+'<br>Ke: <b>'+esc(v+' · '+(r?r.nama:''))+'</b>'),
     go:b=>rpApi('PUT',base()+'/koreksi',{kode_field:f,urutan:+u,aksi:'pindah',kode_komponen_gaji:v,mode:b.mode}),after:()=>{if(live(me))gen(me,false)}})}})};
 const fix=(field,urutan,title,src)=>{const me=SH,side=s=>src&&src[s]||{};
  recForm({t:'Betulkan isian kandidat',sub:title+'. Perbaikan hanya berlaku di proposal; isian asli tetap terlihat.',w:520,ok:'Simpan perbaikan',
   d:{sisi:'current',jumlah:amt(side('current')),basis:side('current').basis||'gross',alasan:''},
   F:[{k:'sisi',l:'Sisi',t:'sel',req:1,opts:()=>[['current','Current'],['expected','Expected']]},{k:'jumlah',l:'Jumlah',t:'dec',req:1},{k:'basis',l:'Basis',t:'sel',req:1,opts:()=>[['gross','Gross'],['nett','Nett']]},{k:'alasan',l:'Alasan (opsional)',ph:'mis. kandidat salah ketik nol',w:1}],
   go:b=>rpApi('PUT',base()+'/koreksi',{kode_field:field,urutan:urutan,aksi:'ubah',sisi:b.sisi,jumlah:b.jumlah,basis:b.basis,alasan:b.alasan}),after:()=>{if(live(me))gen(me,false)}})};
 ACT.shbadd=()=>{const me=SH;if(!me)return;recForm({t:'Tambah benefit',sub:'Baris bebas di Other Benefits proposal ini.',w:480,ok:'Tambah',d:{nama:'',cnb_isian:'ya_tidak'},
  F:[{k:'nama',l:'Nama benefit',w:1,max:150},{k:'cnb_isian',l:'Jenis isian',t:'sel',req:1,opts:()=>[['ya_tidak','Ya / Tidak'],['amount','Nominal'],['hari','Jumlah hari'],['teks','Teks']]}],
  go:async b=>{if(b.nama&&live(me)){me.free.push({nama:b.nama,cnb_isian:b.cnb_isian,np:null});me.dirty=true;calcSoon()}return {message:b.nama?'Benefit ditambahkan.':'Tidak ada yang ditambahkan.'}}})};

 /* ---------- Simpan (E33 / E34) ---------- */
 ACT.shsave=()=>{const me=SH;if(!me||me.saving)return;const op=(me.others||[]).filter(x=>!x.nol);
  if(op.length){toast('<b>Belum bisa disimpan</b><br>'+esc(op.map(x=>x.nama||x.kode_field).join(', '))+': pindahkan ke komponen, set ke 0, atau abaikan dulu.','err');
   const r=document.querySelector('[data-other]');if(r)r.scrollIntoView({behavior:'smooth',block:'center'});return}
  me.saving=true;render();(async()=>{try{const j=me.versi?await rpApi('PUT',base()+'/'+me.versi,body(me)):await rpApi('POST',base(),body(me));if(!live(me))return;toast(esc(j.message||'Data saved successfully'));SH=null;clearTimeout(CT);X.reload();render()}
   catch(e){if(!live(me))return;me.saving=false;const d=e.data||{};toast(d.unknown?'Not found in payroll: '+esc(d.unknown.join(', '))+'. Pick the component or template again.':esc(e.message),'err');render()}})()};
}
