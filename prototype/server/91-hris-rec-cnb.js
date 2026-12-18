/* ===== Recruitment: the C&B kit shared by the Offering step, the C&B Proposal sheet and C&B Approval (the user, 09-12-2026) =====
   Spec: recruitment-parity/specs/spec-process-C-offer-onboard.md §0.5 (note dialog), §5.4 (membership), §6.9 (proportion), §7 (read-only
   sheet), §8 (Internal Equity). window.RCNB: money, variance, prop, date, view (a file in a new tab), note(o), membership(o), ie*, sheetView. */
{const enc=encodeURIComponent,K=window.RCNB={};
 {const st=document.createElement('style');st.textContent=
  '.cb-chip{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:600;white-space:nowrap}'+
  '.cb-box{border-radius:10px;padding:10px 12px;font-size:12.5px;display:flex;gap:8px;align-items:flex-start;margin-bottom:10px}.cb-box>svg{flex:none}'+
  '.cb-box.i{background:#EFF6FF;color:#1D4ED8}.cb-box.w{background:#FFFBEB;color:#B45309}.cb-box.e{background:#FEF2F2;color:#B91C1C}.cb-box.g{background:#F1F5F9;color:#475569}.cb-box.ok{background:#F0FDF4;color:#15803D}'+
  '.cb-sec{border:1px solid var(--line);border-left:4px solid var(--c,#2F6FED);border-radius:12px;margin-bottom:12px;overflow:hidden;background:var(--card,#fff)}'+
  '.cb-sh{display:flex;gap:10px;align-items:center;padding:10px 14px;background:#F8FAFC;border-bottom:1px solid var(--line);cursor:default}.cb-sh b{font-size:13.5px}.cb-sh .s{margin-left:auto;font-size:12.5px;font-weight:700;color:var(--c)}'+
  '.cb-t{width:100%;border-collapse:collapse;font-size:12.5px}.cb-t th{font-size:11px;letter-spacing:.03em;text-transform:uppercase;color:var(--mut);text-align:right;padding:7px 12px;font-weight:600;border-bottom:1px solid var(--line);white-space:nowrap}'+
  '.cb-t th:first-child,.cb-t td:first-child{text-align:left}.cb-t td{padding:7px 12px;border-bottom:1px solid #F1F5F9;text-align:right;vertical-align:top;white-space:nowrap}.cb-t td:first-child{white-space:normal}'+
  '.cb-t tr.tot td{background:#EFF4FF;font-weight:700}.cb-t tr.sys td{background:#F8FAFC}.cb-t tr.sub td{background:#fff;color:var(--mut);font-size:11px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;text-align:left;padding-top:10px}'+
  '.cb-t td.pro{color:#1D4ED8;font-weight:600}.cb-code{display:inline-block;font-family:ui-monospace,Menlo,monospace;font-size:10.5px;background:#F1F5F9;color:#475569;border-radius:5px;padding:1px 5px;margin-right:6px}'+
  '.cb-var{font-weight:600}.cb-var.u{color:#15803D}.cb-var.d{color:#B91C1C}.cb-var small{display:block;font-weight:500;font-size:10.5px}'+
  '.cb-pill{display:inline-block;border-radius:999px;background:#DBEAFE;color:#1D4ED8;font-size:10.5px;font-weight:700;padding:1px 7px;margin-right:6px;cursor:help}'+
  '.cb-kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px 18px}.cb-kv>div{min-width:0}.cb-kv span{display:block;font-size:11px;color:var(--mut)}.cb-kv b{display:block;font-size:13px;font-weight:600;overflow-wrap:anywhere}'+
  '.cb-ie{border:1px solid var(--line);border-radius:10px;overflow:hidden;margin-bottom:10px}.cb-ie h4{margin:0;padding:7px 12px;font-size:12.5px;background:#F5F3FF;color:#5B21B6}'+
  '.cb-stat{border:1px solid var(--line);border-radius:12px;padding:12px 14px;flex:1;min-width:220px}.cb-stat span{display:block;font-size:11.5px;color:var(--mut)}.cb-stat b{display:block;font-size:20px;margin:2px 0}.cb-stat small{font-size:12px}';
  document.head.appendChild(st)}

 /* ---------- numbers and dates ---------- */
 const N=v=>v==null||v===''||isNaN(+v)?null:+v;
 const rpx=v=>'Rp '+Math.round(Math.abs(+v)).toLocaleString('id-ID');
 /* cnbMoney: no decimals, a negative in parentheses, null → – */
 K.money=v=>N(v)==null?'–':(+v<0?'('+rpx(v)+')':rpx(v));
 /* the C&B form tables: — when empty */
 K.rp=v=>N(v)==null?'—':(+v<0?'-':'')+rpx(v);
 K.num=N;
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 /* recDate: dd MMM yyyy[, HH:mm], local time; - when empty */
 K.date=(v,t)=>{if(!v)return '-';const s=String(v),d=new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s)||s.length<=10?s:s.replace(' ','T'));if(isNaN(d))return s;
  const p=n=>String(n).padStart(2,'0');return p(d.getDate())+' '+MON[d.getMonth()]+' '+d.getFullYear()+(t&&s.length>10?', '+p(d.getHours())+':'+p(d.getMinutes()):'')};
 K.pct=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
 /* the variance cell (§6.6): proposal − current, with the % of current on a second line */
 K.variance=(cur,pro,o={})=>{cur=N(cur);pro=N(pro);if(cur==null&&pro==null)return '<span class="mut">–</span>';const d=(pro||0)-(cur||0);
  if(d===0&&(cur==null||pro==null))return '<span class="mut">–</span>';
  const sg=d>0?'+':d<0?'−':'±',cl=d>0?'u':d<0?'d':'';
  return '<span class="cb-var '+cl+'">'+sg+' '+rpx(d)+(cur?'<small>'+sg+K.pct(Math.abs(d)/Math.abs(cur)*100)+'%</small>':'')+'</span>'};
 /* the Basic Salary : Performance Allowance proportion (§6.9): I01 and I31, proposal */
 K.prop=(code,i01,i31,en)=>{if(code!=='I01'&&code!=='I31')return '';i01=N(i01);i31=N(i31);if(i01==null||i31==null||i01+i31<=0)return '';
  const part=code==='I01'?i01:i31;
  return '<span class="cb-pill" title="'+esc((en?'Basic Salary : Tunjangan Prestasi proportion (Proposal)':'Proporsi Basic Salary : Tunjangan Prestasi (Proposal)')+'\nI01 '+rpx(i01)+' + I31 '+rpx(i31)+' = '+rpx(i01+i31))+'">'+K.pct(part/(i01+i31)*100)+'%</span>'};
 K.chip=(t,c,bg)=>'<span class="cb-chip" style="color:'+c+';background:'+(bg||c+'1a')+'">'+esc(t)+'</span>';
 K.box=(k,html,icon)=>'<div class="cb-box '+k+'">'+ic(icon||(k==='e'||k==='w'?'alert':'info'),15)+'<div>'+html+'</div></div>';

 /* ---------- a file of the portal in a new tab (the tab opens inside the click: no pop-up block) ---------- */
 K.view=async(path,o={})=>{const w=window.open('','_blank');
  try{const r=await fetch('/hris-api/recruitment-portal/'+path,{method:o.method||'GET',credentials:'same-origin',cache:'no-store',redirect:'error',
    headers:Object.assign({Accept:'application/pdf,application/json'},o.method&&o.method!=='GET'?{'Content-Type':'application/json','X-CSRF-Token':(SRV.me||{}).csrf_token||''}:{}),body:o.method&&o.method!=='GET'?JSON.stringify(o.body||{}):undefined});
   const cd=r.headers.get('Content-Disposition')||'';
   if(!r.ok||!/attachment/i.test(cd)){let m='The file could not be opened.';try{const j=await r.json();m=j.message||m}catch(e){}throw new Error(m)}
   const b0=await r.blob(),u=URL.createObjectURL(safeBlob([b0],b0.type));
   if(w){w.location.href=u}else{const a=document.createElement('a');a.href=u;a.download=(cd.match(/filename="?([^";]+)"?/i)||[])[1]||o.name||'file';document.body.appendChild(a);a.click();a.remove()}
   setTimeout(()=>URL.revokeObjectURL(u),60000)}
  catch(e){if(w)w.close();toast(esc(e.message),'err')}};

 /* ---------- the note dialog of the new flow (§0.5): optional date, reason and note, then a second confirmation ---------- */
 let ND=null;
 /* o={t,msg,body (html),color,action,date (label),dateMin,reason (kategori),noteLabel,noteReq,hint,confirm:{t,msg},go(note,reason,date),en (dialog words in English: C&B Approval)} */
 const ND_ID={reason:'Alasan',pick:'Pilih',note:'Catatan',opt:'(opsional)',cancel:'Batal',busy:'Menyimpan…',save:'Simpan',date:'Tanggal',pickReq:'Pilih alasannya.',req:' wajib diisi.',min:' tidak boleh sebelum '},
  ND_EN={reason:'Reason',pick:'Choose',note:'Note',opt:'(optional)',cancel:'Cancel',busy:'Saving…',save:'Save',date:'Date',pickReq:'Select a reason.',req:' is required.',min:' cannot be before '},ndw=d=>d.en?ND_EN:ND_ID;
 K.note=o=>{ND=Object.assign({v:{},e:{}},o);S.modal={k:'rcnote'};render();const me=ND;
  if(o.reason)rpApi('GET','alasan/dropdown?kategori='+enc(o.reason)).then(j=>{if(ND===me){me.rs=j.data||[];render()}},()=>{if(ND===me){me.rs=[];render()}})};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rcnote'||!ND)return _m();const d=ND,W=ndw(d),v=d.v,c=d.color||'#2563EB',r=(d.rs||[]).find(a=>a.kode===v.alasan),req=d.noteReq||(r&&(r.wajib_catatan===true||r.wajib_catatan==='1'||r.wajib_catatan===1));
   const lab=(t,e,html)=>'<label style="display:block;margin-top:10px"><span style="display:block;font-size:12.5px;margin-bottom:3px">'+t+'</span>'+html+(e?'<span class="err" style="display:block;font-size:11.5px">'+esc(e)+'</span>':'')+'</label>';
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(440px,100%)"><div class="mh">'+
    '<div style="display:flex;gap:12px;align-items:flex-start"><span style="flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:'+c+'1a;color:'+c+'">'+ic(d.icon||'check',18)+'</span>'+
    '<div style="min-width:0"><h2 id="mdt" style="font-size:17px;font-weight:700;margin:0">'+esc(d.t)+'</h2><p class="mut small" style="margin:3px 0 0;line-height:1.45">'+esc(d.msg||'')+'</p></div></div></div><div class="mb" style="padding-top:4px;overflow:auto">'+(d.body||'')+
    (d.date?lab(esc(d.date)+' <span style="color:#DC2626">*</span>',d.e.date,'<input type="date" data-recinp="rcnv" data-k="date" min="'+esc(d.dateMin||'')+'" value="'+esc(v.date||'')+'" style="width:100%"'+(d.busy?' disabled':'')+'>'):'')+
    (d.reason?lab(W.reason+' <span style="color:#DC2626">*</span>',d.e.alasan,!d.rs?'<span class="mut small">Loading…</span>':'<select data-chg="rcnv" data-k="alasan" style="width:100%"'+(d.busy?' disabled':'')+'><option value="">'+W.pick+'</option>'+
      d.rs.map(a=>'<option value="'+esc(a.kode)+'"'+(v.alasan===a.kode?' selected':'')+'>'+esc(a.nama)+'</option>').join('')+'</select>'):'')+
    lab(esc(d.noteLabel||W.note)+(req?' <span style="color:#DC2626">*</span>':' <span class="mut">'+W.opt+'</span>'),d.e.note,'<textarea data-recinp="rcnv" data-k="note" rows="3" placeholder="'+esc(d.hint||'')+'" style="width:100%"'+(d.busy?' disabled':'')+'>'+esc(v.note||'')+'</textarea>')+
    (d.err?'<div class="err" role="alert" style="margin-top:8px">'+esc(d.err)+'</div>':'')+
    '</div><div class="mf">'+B(W.cancel,'rcnx',{dis:d.busy})+B(d.busy?W.busy:(d.action||W.save),'rcngo',{p:1,dis:d.busy}).replace('class="btn p"','class="btn p" style="background:'+c+';border-color:'+c+'"')+'</div></div></div>'}}
 RECINP.rcnv=el=>{if(ND){ND.v[el.dataset.k]=el.value;ND.e[el.dataset.k]=''}};
 CHG.rcnv=el=>{if(ND){ND.v[el.dataset.k]=el.value;ND.e[el.dataset.k]='';render()}};
 const ndClose=()=>{ND=null;S.modal=null;render()};
 ACT.rcnx=()=>{if(ND&&!ND.busy)ndClose()};
 ACT.rcngo=()=>{const d=ND;if(!d||d.busy)return;const W=ndw(d),v=d.v,note=String(v.note||'').trim(),E={},r=(d.rs||[]).find(a=>a.kode===v.alasan);
  if(d.date&&!v.date)E.date=(d.date||W.date)+W.req;else if(d.date&&d.dateMin&&v.date<d.dateMin)E.date=(d.date||W.date)+W.min+rpDate(d.dateMin)+'.';
  if(d.reason&&!v.alasan)E.alasan=W.pickReq;
  if((d.noteReq||(r&&(r.wajib_catatan===true||r.wajib_catatan==='1'||r.wajib_catatan===1)))&&!note)E.note=d.noteMsg||(d.noteLabel||W.note)+W.req;
  d.e=E;if(Object.keys(E).length){render();return}
  const run=async()=>{d.busy=true;d.err='';S.modal={k:'rcnote'};render();try{const j=await d.go(note||null,v.alasan||null,v.date||null);if(ND!==d)return;ND=null;S.modal=null;if(j!==false)toast(esc(j&&j.message||'Data saved successfully'));if(d.after)d.after(j);else render()}
   catch(e){if(ND!==d)return;d.busy=false;d.err=e.message;render()}};
  if(d.confirm)recAsk({t:d.confirm.t,msg:esc(d.confirm.msg),ok:d.action||W.save,d:d.color==='#DC2626',go:run});else run()};

 /* ---------- Detail membership (§5.4) ---------- */
 let MB=null;
 K.membership=m=>{MB=m||{};S.modal={k:'rcmem'};render()};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rcmem')return _m();const m=MB||{};
   const row=(l,x)=>'<div style="display:flex;gap:12px;padding:8px 0;border-top:1px solid var(--line);font-size:13px"><span style="width:170px;flex:none;color:var(--mut)">'+l+'</span><span>'+
    (x&&x.tidak_terdaftar?'Tidak didaftarkan<small class="mut"> · tipe karyawan ini tanpa BPJS Kesehatan</small>':!x||!x.kode?'<span style="color:#DC2626">Belum di-mapping payroll</span>':esc(x.kode)+(x.nama?' · '+esc(x.nama):' <i class="mut"> · nama belum diisi di master</i>'))+'</span></div>';
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(560px,100%)"><div class="mh"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0">Detail membership</h2>'+
    '<p class="mut small" style="margin:2px 0 10px">Dari mapping payroll: perusahaan, lokasi payroll, tingkat jabatan dan tipe karyawan. Kode · nama.</p>'+
    [['Jamsostek template','jamsostek_template'],['Jamsostek NPP','jamsostek_npp'],['BPJS template','bpjs_template'],['BPJS NPP','bpjs_npp'],['PPh template','pph_template'],['KPP','kpp']].map(([l,k])=>row(l,m[k])).join('')+
    '</div><div class="mf">'+B('Tutup','rcmemx')+'</div></div></div>'}}
 ACT.rcmemx=()=>{MB=null;S.modal=null;render()};

 /* ---------- Internal Equity (§8) ---------- */
 const IE={};
 K.ieLoad=(kode,force)=>{const c=IE[kode];if(c&&!force&&c.st!=='err')return c.p;const me=IE[kode]={st:'load'};
  me.p=rpApi('GET','candidates/'+enc(kode)+'/internal-equity').then(j=>{if(IE[kode]===me){me.st='ok';me.d=j.data||{}}},()=>{if(IE[kode]===me)me.st='err'}).then(()=>{if(IE[kode]===me&&me.redraw)me.redraw()});return me.p};
 const upText=d=>d&&d.uploaded_at?'Uploaded '+K.date(d.uploaded_at,1)+(d.uploaded_by_nama||d.uploaded_by?' by '+(d.uploaded_by_nama||d.uploaded_by):''):'Not uploaded yet';
 K.ieTable=(d,en)=>{const g=(d&&d.groups)||[];if(!g.length)return K.box('g','No Internal Equity uploaded yet.');
  const m=v=>N(v)==null?'–':rpx(v);
  return g.map(x=>'<div class="cb-ie"><h4>'+esc(x.kelompok||'-')+'</h4><table class="cb-t"><thead><tr><th>'+(en?'Description':'Keterangan')+'</th><th>GP</th><th>TP</th><th>GP + TP</th></tr></thead><tbody>'+
   (x.rows||[]).map(r=>'<tr><td>'+esc(r.keterangan||'-')+'</td><td>'+m(r.gp)+'</td><td>'+m(r.tp)+'</td><td><b>'+m(r.gp_tp)+'</b></td></tr>').join('')+'</tbody></table></div>').join('')};
 /* the read-only card (version dialog, sheet, C&B approval) */
 K.ieCard=(kode,redraw,en)=>{if(!IE[kode])K.ieLoad(kode);const me=IE[kode];if(redraw)me.redraw=redraw;
  return '<div class="rs-card"><div class="rs-ch">'+ic('chart',16)+'<b>Internal Equity</b></div>'+
   (me.st==='load'?'<p class="mut small" role="status">Loading…</p>':me.st==='err'?K.box('e','Internal Equity cannot be loaded.'):
    '<p class="mut small" style="margin:0 0 10px">Salary ranges to compare this proposal with. '+esc(upText(me.d))+'.</p>'+K.ieTable(me.d,en))+'</div>'};
 /* the side panel with the template and the upload */
 let IP=null;
 K.iePanel=(kode,o={})=>{IP=Object.assign({kode},o);IP.back=S.modal&&S.modal.k!=='rcie'?S.modal:null;S.modal={k:'rcie'};
  K.ieLoad(kode,true);IE[kode].redraw=()=>{if(S.modal&&S.modal.k==='rcie')render()};render()};
 {const _m=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='rcie'||!IP)return _m();const me=IE[IP.kode]||{st:'load'},can=recCan('recruitment_cnb_proposal.upload_internal_equity');
   const errs=IP.errs&&IP.errs.length?K.box('e','Not uploaded:<br>'+IP.errs.slice(0,10).map(esc).join('<br>')+(IP.errs.length>10?'<br>…and '+(IP.errs.length-10)+' more':'')):'';
   return '<div class="ov r" style="background:rgba(15,23,42,.45)"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(720px,100%);display:flex;flex-direction:column;padding:0">'+
    '<div style="display:flex;gap:10px;align-items:flex-start;padding:20px 20px 14px 24px;border-bottom:1px solid var(--line)"><div style="flex:1"><h2 id="mdt" style="font-size:19px;font-weight:700;margin:0">Internal Equity</h2>'+
    '<p class="mut small" style="margin:4px 0 0">Salary ranges to compare this candidate\'s C&amp;B proposal with, shown on every version. An upload replaces them. '+esc(me.st==='ok'?upText(me.d):'')+'.</p></div>'+
    B('','rciex',{sm:1,i:'x'}).replace('<button','<button title="Close" aria-label="Close"')+'</div>'+
    '<div style="flex:1;overflow:auto;padding:16px 24px">'+errs+(me.st==='load'?'<div class="card empty" role="status">Loading…</div>':me.st==='err'?K.box('e','Internal Equity cannot be loaded.'):
     (me.d&&(me.d.groups||[]).length?K.ieTable(me.d):K.box('g','No Internal Equity uploaded for this candidate yet.')))+'</div>'+
    '<div style="display:flex;gap:10px;justify-content:flex-end;align-items:center;padding:12px 24px;border-top:1px solid var(--line)">'+B('Download template','rcietpl',{i:'dl'})+
    (can?'<label class="btn p'+(me.st==='load'||IP.busy?' dis':'')+'" style="cursor:pointer">'+ic('up',16)+(IP.busy?'Uploading…':'Upload')+'<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" data-chg="rcieup" hidden'+(me.st==='load'||IP.busy?' disabled':'')+'></label>':'')+'</div></aside></div>'}}
 const ieClose=()=>{const me=IP;IP=null;S.modal=me&&me.back||null;render()};
 ACT.rciex=()=>{if(IP&&!IP.busy)ieClose()};
 ACT.rcietpl=()=>{const h=['Kelompok','Keterangan','GP','TP'].map(v=>({v,s:1})),g='Gol F1-F3 Pekanbaru Office';
  const rows=[h,...[['Min',3500000,1000000],['Max',6000000,2000000],['Median',4500000,1500000],['75%',5200000,1800000]].map(([k,a,b])=>[xT(g),xT(k),{v:a},{v:b}])];
  saveXlsx('template_internal_equity',xlsxBook([{name:'Internal Equity',rows,opt:{freezeRow:1,widths:[30,16,14,14]}}]))};
 const amt=v=>{if(v&&typeof v==='object'&&'num' in v)return v.num;const s=String(v==null?'':v).trim();if(s==='')return null;if(!isNaN(+s))return +s;const t=s.replace(/[.,\s]/g,'');return t!==''&&!isNaN(+t)?+t:NaN};
 CHG.rcieup=el=>{const f=el.files&&el.files[0],me=IP;el.value='';if(!f||!me)return;
  (async()=>{let rows;try{rows=await xlsxRead(new Uint8Array(await f.arrayBuffer()))}catch(e){me.errs=['The file cannot be read. Use the template (.xlsx).'];render();return}
   const txt=c=>c&&typeof c==='object'?String(c.num):String(c==null?'':c).trim();
   if(!rows.length){me.errs=['The file is empty.'];render();return}
   const hd=rows[0].map(c=>txt(c).toLowerCase()),ix={};['kelompok','keterangan','gp','tp'].forEach(k=>ix[k]=hd.indexOf(k));
   if(Object.values(ix).some(i=>i<0)){me.errs=['Columns Kelompok, Keterangan, GP and TP are required. Use the template.'];render();return}
   const out=[],E=[];rows.slice(1).forEach(r=>{const n=r.rn,v=k=>r[ix[k]];if(['kelompok','keterangan','gp','tp'].every(k=>txt(v(k))===''))return;
    const kel=txt(v('kelompok')),ket=txt(v('keterangan')),gp=amt(v('gp')),tp=amt(v('tp'));
    if(!kel)E.push('Row '+n+': Kelompok is empty.');if(!ket)E.push('Row '+n+': Keterangan is empty.');
    if(Number.isNaN(gp))E.push('Row '+n+': GP "'+txt(v('gp'))+'" is not a number.');if(Number.isNaN(tp))E.push('Row '+n+': TP "'+txt(v('tp'))+'" is not a number.');
    out.push({kelompok:kel,keterangan:ket,gp,tp})});
   if(!E.length&&!out.length)E.push('The file has no rows under the header.');
   me.errs=E;render();if(E.length)return;
   const g=new Set(out.map(r=>r.kelompok)).size;
   recAsk({t:'Upload Internal Equity',ok:'Upload',msg:esc(f.name)+': '+out.length+' rows in '+g+' group(s). This replaces the Internal Equity of this candidate.',go:async()=>{if(IP!==me)return;me.busy=true;render();
    try{const j=await rpApi('PUT','candidates/'+enc(me.kode)+'/internal-equity',{rows:out});toast(esc(j.message||'Data saved successfully'));const c=IE[me.kode];if(c){c.st='ok';c.d=j.data||c.d}else K.ieLoad(me.kode,true);if(me.onSaved)me.onSaved()}
    catch(e){toast(esc(e.message),'err')}if(IP===me){me.busy=false;render()}}})})()};

 /* ---------- the stored sheet, read only (§7) ---------- */
 const LBL={bpjs_jht:'BPJS JHT',bpjs_jp:'BPJS JP',bpjs_kes:'BPJS Kesehatan',tax:'PPh 21',nett_income:'Nett per bulan',nett_income_after_nett_allowances:'Nett + tunjangan nett',gross_income:'Gross setahun',bpjs:'BPJS setahun',total:'Total'};
 /* o.en (C&B Approval): the fixed words of the sheet in English; component and benefit names come from the masters as they are */
 const EN={'Nett per bulan':'Nett per month','Nett + tunjangan nett':'Nett + nett allowances','Gross setahun':'Gross per year','BPJS setahun':'BPJS per year','Total Gross Bulanan':'Total Gross Monthly','Potongan lain':'Other deductions','Potongan lain (pa)':'Other deductions (pa)','Tax komponen tahunan lain':'Tax of other yearly components','Total Pot Income':'Total Income Deductions'},
  tr=(en,t)=>en&&EN[t]||t;
 const hum=k=>String(k).replace(/_/g,' ').replace(/^./,m=>m.toUpperCase());
 const lab=(k,r)=>(r&&r.nama)||LBL[k]||hum(k);
 const ent=o=>o&&typeof o==='object'?Object.keys(o).map(k=>[k,o[k]]).filter(([,v])=>v&&typeof v==='object'):[];
 const rateOf=r=>{const p=r&&r.detail&&r.detail.proposal&&r.detail.proposal.rate_pct;if(p==null)return '';return +p===Math.round(+p)?String(Math.round(+p)):String(+p).replace('.',',')};
 /* I31 right below I01 */
 K.i31=list=>{const a=list.findIndex(x=>x.code==='I01'),b=list.findIndex(x=>x.code==='I31');if(a<0||b<0||b===a+1)return list;const r=list.slice(),[x]=r.splice(b,1);r.splice(r.findIndex(z=>z.code==='I01')+1,0,x);return r};
 const R=(label,r,o={})=>({label,code:o.code===undefined?(r&&r.kode)||'':o.code,cur:r?r.current:null,pro:r?r.proposal:null,tot:!!o.tot,ex:r&&r.explanation||null});
 /* the derived sections (§7.1) */
 K.sections=s=>{if(!s)return [];const cm=s.cash_monthly||{},dm=s.deductions_monthly||{},tm=s.total_monthly||{},ac=s.annual_cash||{},ty=s.total_yearly||{},out=[];
  const DED=['bpjs_jht','bpjs_jp','bpjs_kes','tax'];
  const gross=ent(cm.gross).filter(([k])=>k!=='total').map(([k,r])=>R(lab(k,r),r)),
   gded=ent(dm).filter(([k,r])=>r.kategori==='gross'&&k!=='potongan_lain').map(([k,r])=>R(lab(k,r),r));
  const g=K.i31(gross).concat(gded);if(tm.nett_income)g.push(R('Total Nett Income ( pm )',tm.nett_income,{tot:1,code:''}));if(cm.gross&&cm.gross.total)g.push(R('Total Gross Bulanan',cm.gross.total,{tot:1,code:''}));
  out.push({k:'gross',t:'Cash Monthly · Gross',rows:g});
  out.push({k:'nett',t:'Tunjangan nett',rows:ent(cm.nett).filter(([k])=>k!=='total').map(([k,r])=>R(lab(k,r),r))});
  const typed=ent(s.deductions_typed).map(([k,r])=>R(lab(k,r),r)),
   other=ent(dm).filter(([k,r])=>r.kategori!=='gross'&&!DED.includes(k)&&!(k==='potongan_lain'&&typed.length)).map(([k,r])=>R(lab(k,r),r)),
   last=DED.filter(k=>dm[k]&&dm[k].kategori!=='gross').map(k=>R(lab(k,dm[k]),dm[k]));
  out.push({k:'pot',t:'Potongan bulanan',rows:typed.concat(other,last)});
  const tb=[];if(cm.nett&&cm.nett.total)tb.push(R('Total Non-Deducted Allowances [Nett]',cm.nett.total,{tot:1,code:''}));if(tm.nett_income_after_nett_allowances)tb.push(R('Total Nett Income Monthly (after Tax)',tm.nett_income_after_nett_allowances,{tot:1,code:''}));
  out.push({k:'totb',t:'Total bulanan',rows:tb});
  const an=[],blk=(b,def,tt)=>{if(!b||!b.amount||(!N(b.amount.current)&&!N(b.amount.proposal)))return;const nm=b.nama||def;an.push(Object.assign(R(nm,b.amount,{code:b.kode||''})));if(b.tax)an.push(R('Tax',b.tax,{code:''}));if(b.total_nett)an.push(R(tt.replace('#',nm),b.total_nett,{tot:1,code:''}))};
  blk(ac.thr,'THR','Total THR Nett (pa)');blk(ac.bpc,'BPC','Total BPC Nett (pa)');
  ent(ac.other).forEach(([k,r])=>{an.push(R(lab(k,r),r));if(r.tax)an.push(R('Tax',r.tax,{code:''}));if(r.total_nett)an.push(R('Total '+lab(k,r)+' Nett (pa)',r.total_nett,{tot:1,code:''}))});
  if(ac.other_tax&&!ent(ac.other).some(([,r])=>r.tax))an.push(R('Tax komponen tahunan lain',ac.other_tax,{code:''}));
  if(ty.gross_income)an.push(R('Total Gross Income (pa)',ty.gross_income,{tot:1,code:''}));
  if(ty.tax)an.push(R('Total Tax',ty.tax,{code:''}));
  if(ty.bpjs_jht){an.push(R('BPJS (JHT '+rateOf(dm.bpjs_jht)+'%) (pa)',ty.bpjs_jht,{code:''}));if(ty.bpjs_jp)an.push(R('BPJS (JP '+rateOf(dm.bpjs_jp)+'%) (pa)',ty.bpjs_jp,{code:''}));if(ty.bpjs_kes)an.push(R('BPJS Kes '+rateOf(dm.bpjs_kes)+'% (pa)',ty.bpjs_kes,{code:''}))}
  else if(ty.bpjs)an.push(R('BPJS (pa)',ty.bpjs,{code:''}));
  if(ty.potongan_lain&&(+ty.potongan_lain.current||+ty.potongan_lain.proposal))an.push(R('Potongan lain (pa)',ty.potongan_lain,{code:''}));
  if(ty.total_potongan)an.push(R('Total Pot Income',ty.total_potongan,{tot:1,code:''}));
  if(ty.nett_income)an.push(R('Total Nett Income Yearly (after Tax)',ty.nett_income,{tot:1,code:''}));
  out.push({k:'annual',t:'Annual Cash',rows:an});return out};
 K.nettMonthly=s=>s&&s.total_monthly&&(s.total_monthly.nett_income_after_nett_allowances||s.total_monthly.nett_income)||null;
 K.nettYearly=s=>s&&s.total_yearly&&s.total_yearly.nett_income||null;
 /* the benefit text of one side (§2.4) */
 K.benText=(n,t,en)=>{const p=[];if(n&&typeof n==='object'){if(n.ya_tidak!=null&&n.ya_tidak!=='')p.push(n.ya_tidak===true||n.ya_tidak===1||n.ya_tidak==='1'||n.ya_tidak==='ya'?(en?'Yes':'Ya'):en?'No':'Tidak');
   if(N(n.jumlah)!=null)p.push(rpx(n.jumlah));if(N(n.hari)!=null)p.push(n.hari+(en?' day'+(+n.hari===1?'':'s'):' hari'));if(N(n.tenor_tahun)!=null)p.push(n.tenor_tahun+(en?' year'+(+n.tenor_tahun===1?'':'s'):' tahun'));if(n.keterangan)p.push(n.keterangan)}
  return p.length?p.join(' · '):(t||'')};
 const rowHtml=(r,i01,i31,bandSys,en)=>{const hide=!r.tot&&!N(r.cur)&&!N(r.pro);if(hide)return '';
  const tip=r.ex?(r.ex.rule||'')+(r.ex.proposal?'\nProposal: '+r.ex.proposal:''):'';
  return '<tr class="'+(r.tot?'tot':bandSys?'sys':'')+'"><td>'+(r.code&&!r.tot?'<span class="cb-code">'+esc(r.code)+'</span>':'')+esc(tr(en,r.label))+(tip?' <span class="mut" title="'+esc(tip)+'" style="cursor:help">'+ic('info',12)+'</span>':'')+'</td>'+
   '<td>'+K.money(r.cur)+'</td><td class="pro">'+K.prop(r.code,i01,i31,en)+K.money(r.pro)+'</td><td>'+K.variance(r.cur,r.pro)+'</td></tr>'};
 const card=(t,c,sum,body,en)=>'<div class="cb-sec" style="--c:'+c+'"><div class="cb-sh"><b>'+esc(t)+'</b>'+(sum?'<span class="s">'+sum+'</span>':'')+'</div>'+
  '<div style="overflow:auto"><table class="cb-t"><colgroup><col style="width:40%"><col style="width:20%"><col style="width:20%"><col style="width:20%"></colgroup><thead><tr><th>'+(en?'Component':'Komponen')+'</th><th>Current</th><th style="color:#1D4ED8">Proposal</th><th>Variance</th></tr></thead><tbody>'+body+'</tbody></table></div></div>';
 /* CnbSheetView (§7.2): o.benefits overrides sheet.benefits, o.en = English words */
 K.sheetView=(s,o={})=>{const en=o.en,none=en?'No saved sheet for this version yet.':'Belum ada lembar tersimpan untuk versi ini.';if(!s)return K.box('g',none);const S2=K.sections(s),by=k=>(S2.find(x=>x.k===k)||{rows:[]}).rows;
  const all=[].concat(...S2.map(x=>x.rows)),f=c=>{const r=all.find(x=>x.code===c&&!x.tot);return r?r.pro:null},i01=f('I01'),i31=f('I31');
  const body=(rows,sys)=>rows.map(r=>rowHtml(r,i01,i31,sys,en)).join('');
  let h='';const g=by('gross');const gt=g.filter(r=>r.tot).pop();
  if(body(g))h+=card('Cash Monthly · Gross','#2F6FED',gt?'Total Gross '+K.money(gt.pro):'',body(g),en);
  const nt=body(by('nett')),pt=body(by('pot'),1),tb=body(by('totb'),1),nm=K.nettMonthly(s);
  if(nt||pt||tb)h+=card('Cash Monthly · Nett','#16A34A',nm?'Nett after tax '+K.money(nm.proposal):'',nt+(pt?'<tr class="sub"><td colspan="4">'+(en?'Deductions':'Potongan')+'</td></tr>'+pt:'')+tb,en);
  const an=body(by('annual')),ny=K.nettYearly(s);if(an)h+=card('Annual Cash','#D97706',ny?'Nett Yearly '+K.money(ny.proposal):'',an,en);
  const ben=(o.benefits||s.benefits||[]).map(b=>({n:b.nama||b.kode_field||'-',c:K.benText(b.nilai_current,b.teks_current,en),p:K.benText(b.nilai_proposal,b.teks_proposal,en)})).filter(b=>b.c||b.p);
  if(ben.length)h+='<div class="cb-sec" style="--c:#7C3AED"><div class="cb-sh"><b>Other Benefits</b><span class="mut small">'+ben.length+(en?' row'+(ben.length===1?'':'s'):' baris')+'</span></div><div style="overflow:auto"><table class="cb-t"><colgroup><col style="width:40%"><col style="width:20%"><col style="width:20%"><col style="width:20%"></colgroup>'+
   '<thead><tr><th>'+(en?'Component':'Komponen')+'</th><th>Current</th><th style="color:#1D4ED8">Proposal</th><th>Variance</th></tr></thead><tbody>'+
   ben.map(b=>'<tr><td>'+esc(b.n)+'</td><td style="white-space:normal">'+esc(b.c||'–')+'</td><td class="pro" style="white-space:normal">'+esc(b.p||'–')+'</td><td><span class="mut">–</span></td></tr>').join('')+'</tbody></table></div></div>';
  return h||K.box('g',none)};
 /* the two summary cards of a version (§5.5) */
 K.statCards=s=>{if(!s||!s.calculated)return '';const one=(t,r)=>{if(!r)return '';const c=N(r.current),p=N(r.proposal),d=(p||0)-(c||0);
   return '<div class="cb-stat"><span>'+esc(t)+'</span><b style="color:#1D4ED8">'+K.money(p)+'</b><small class="'+(d>0?'cb-var u':d<0?'cb-var d':'mut')+'">'+(c!=null&&p!=null?(d>=0?'+':'−')+rpx(d)+' dari sekarang '+K.money(c):'sekarang '+K.money(c))+'</small></div>'};
  return '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px">'+one('Take home pay per bulan (proposal)',K.nettMonthly(s))+one('Nett setahun (proposal)',K.nettYearly(s))+'</div>'};
}
