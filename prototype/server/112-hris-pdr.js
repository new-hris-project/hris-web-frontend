/* ===== Development · People Development Review (PDR) on talent_development.trn_pdr (the user, 11-12-2026) =====
   The PDR that mobile ESS (Face Card, also older versions: pdr/{nik}, sync/pdr_new) and the HRIS Facecard read. No app makes it any
   more (Informance only read it), so HRIS fills it for the leader: per staff and year a score 1-5 with a note for every PDR
   competency (mst_kompetensi_pdr), strengths, weaknesses, recommendation (Dipertahankan / Rotasi / Promosi / Terminasi) and
   predicate (Low Performer / Performer / Star Performer). One PDR per staff per year. Replaces the module record /pdr_result.
   API (old routes of hris-backend through /hris-api/development/, PdrController): GET pdr_kompetensi, GET pdr?page&limit&text&year&predikat
   ({data, summary, years}), GET pdr/{id}, POST pdr, PUT pdr/{id}, DELETE pdr/{id}; GET searchEmployee?text for the people.
   Rights: /pdr_result view + Add / Edit / Delete. */
{const PDR='/pdr_result',enc=encodeURIComponent,api=(m,p,b)=>legacyApi('development',m,p,b);
 LIVE.add(PDR);
 const SARAN=['Dipertahankan','Rotasi','Promosi','Terminasi'],PRED=['Low Performer','Performer','Star Performer'];
 const PC={'Star Performer':'c-ok','Performer':'','Low Performer':'c-ba'};
 const SC=['','Very low','Low','Fair','Good','Excellent'];
 const dmy=v=>{if(!v)return '-';const s=String(v).slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4):String(v)};
 const ini=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
 /* the predicate the average suggests; the leader chooses it */
 const suggest=a=>a==null?'':a>=4?'Star Performer':a>=3?'Performer':'Low Performer';
 let KOMP=null;const komp=()=>KOMP||(KOMP=api('GET','pdr_kompetensi').then(j=>j.data||[]).catch(e=>{KOMP=null;throw e}));
 const load=()=>{const P=xp(PDR);P.busy=1;render();
  return api('GET','pdr?page='+(P.pg||1)+'&limit=10'+(P.q?'&text='+enc(P.q):'')+(P.yr?'&year='+P.yr:'')+(P.pr?'&predikat='+enc(P.pr):''))
   .then(j=>{P.res=j;P.err=''},e=>{P.err=e.message;P.res=P.res||{data:[]}}).then(()=>{P.busy=0;if(S.v===PDR)render()})};
 RECINP.pdq=el=>{const P=xp(PDR);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;load()},400)};
 CHG.pdf=el=>{const P=xp(PDR);P[el.dataset.k]=el.value;P.pg=1;load()};
 ACT.pdkpi=v=>{const P=xp(PDR);P.pr=P.pr===v?'':v;P.pg=1;load()};
 ACT.pdpg=pg=>{xp(PDR).pg=+pg;load()};
 ACT.pdref=()=>load();
 const rowOf=i=>((xp(PDR).res||{}).data||[])[+i];
 const bar=(a)=>{const p=a==null?0:Math.max(0,Math.min(100,a/5*100)),c=a>=4?'#1f9d55':a>=3?'#5b4cf0':'#d64545';
  return '<div style="display:flex;align-items:center;gap:8px;min-width:110px"><div style="flex:1;height:7px;border-radius:9px;background:#eceef5;overflow:hidden"><div style="width:'+p+'%;height:100%;background:'+c+'"></div></div><b style="font-size:12.5px">'+(a==null?'-':(+a).toFixed(2))+'</b></div>'};
 const CSSL='<style>.pdv td{white-space:normal}.pdv .pd-emp{display:flex;align-items:center;gap:10px;min-width:170px}.pdv .pd-av{width:32px;height:32px;border-radius:50%;background:#ece9ff;color:#4a3bd6;display:grid;place-items:center;font-size:11.5px;font-weight:700;flex:none}'+
  '.pdv .pd-act{display:flex;flex-direction:column;gap:6px;margin-top:8px}.pdv .pd-kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}'+
  '.pdv .pd-k{background:var(--card,#fff);border:1px solid var(--line,#e6e8f0);border-radius:12px;padding:12px 14px;text-align:left;cursor:pointer;font:inherit;color:inherit}.pdv .pd-k.on{border-color:var(--acc,#5b4cf0);box-shadow:0 0 0 2px #e4e0ff}.pdv .pd-k b{display:block;font-size:22px;margin-top:2px}'+
  '.pdv .pd-link{background:none;border:0;padding:0;cursor:pointer;font:inherit;font-weight:700;color:inherit;text-decoration:underline;text-underline-offset:3px;text-align:left}'+
  '@media(max-width:820px){.pdv .pd-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>';
 const listView=()=>{const P=xp(PDR);if(!P.res&&!P.busy)load();
  const head=ph('People Development Review (PDR)','The yearly review of a staff by the leader: a score per competency, strengths, weaknesses, recommendation and predicate. Shown on the Facecard and in mobile ESS (Face Card)');
  const yrs=((P.res||{}).years||[]),now=new Date().getFullYear(),ys=[...new Set([now,now-1].concat(yrs))].sort((a,b)=>b-a);
  const tb='<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap"><input type="search" placeholder="Search staff or leader..." value="'+esc(P.q||'')+'" data-recinp="pdq" aria-label="Search" style="min-width:260px">'+
   '<select data-chg="pdf" data-k="yr" aria-label="Year"><option value="">All years</option>'+ys.map(y=>'<option'+(String(P.yr)===String(y)?' selected':'')+'>'+y+'</option>').join('')+'</select>'+
   '<select data-chg="pdf" data-k="pr" aria-label="Predicate"><option value="">All predicates</option>'+PRED.map(p=>'<option'+(P.pr===p?' selected':'')+'>'+p+'</option>').join('')+'</select>'+
   '<span style="flex:1"></span>'+B('Refresh','pdref',{i:'refresh'})+(xBtn(PDR,'Add')?' '+B('Add PDR','pdadd',{p:1,i:'plus'}):'')+'</div>';
  if(!P.res)return CSSL+'<div class="pdv">'+head+tb+'<div class="card" style="padding:18px">Loading…</div></div>';
  const sm=P.res.summary||{},tot=PRED.reduce((s,p)=>s+(+sm[p]||0),0);
  const kpi='<div class="pd-kpi"><button type="button" class="pd-k'+(P.pr?'':' on')+'" data-act="pdkpi" data-id=""><span class="mut small">All PDR'+(P.yr?' '+esc(P.yr):'')+'</span><b>'+tot+'</b></button>'+
   PRED.slice().reverse().map(p=>'<button type="button" class="pd-k'+(P.pr===p?' on':'')+'" data-act="pdkpi" data-id="'+p+'"><span class="mut small">'+p+'</span><b>'+(+sm[p]||0)+'</b><span class="mut small">'+(tot?Math.round((+sm[p]||0)/tot*100):0)+'%</span></button>').join('')+'</div>';
  const who=(n,k,j,l)=>'<div class="pd-emp"><span class="pd-av">'+esc(ini(n))+'</span><div><b>'+esc(n||k||'-')+'</b><div class="mut small">'+esc(k||'')+(j?' · '+esc(j):'')+(l?' · '+esc(l):'')+'</div></div></div>';
  const rows=(P.res.data||[]).map((x,i)=>'<tr><td><button type="button" class="pd-link" data-act="pddet" data-id="'+i+'" title="Detail">'+x.year+'</button></td><td>'+who(x.nama_staff,x.nik_staff,x.jabatan_staff,x.kode_lokasi)+'</td>'+
   '<td>'+esc(x.nama_leader||x.nik_leader)+'<div class="mut small">'+esc(x.jabatan_leader||'')+'</div></td><td>'+bar(x.average)+'<div class="mut small">'+(+x.scores_count||0)+' competencies</div></td>'+
   '<td>'+btChip(x.predikat,PC[x.predikat]||'')+'<div class="mut small" style="margin-top:4px">'+esc(x.saran)+'</div><div class="pd-act">'+(xBtn(PDR,'Edit')?B('Edit','pdedit',{sm:1,id:i}):'')+(xBtn(PDR,'Delete')?B('Delete','pddel',{sm:1,d:1,id:i}):'')+'</div></td></tr>');
  const pages=Math.max(1,+P.res.total_pages||1),pg=+P.res.page||1;
  return CSSL+'<div class="pdv">'+head+(P.err?'<div class="err" role="alert" style="margin-bottom:10px">'+esc(P.err)+'</div>':'')+tb+kpi+
   '<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'"><div class="row" style="padding:12px 14px;justify-content:space-between"><b>PDR list</b><span class="mut small">'+(+P.res.total_data||0)+' data · click a year for its detail</span></div>'+
   xTable([['Year'],['Staff'],['Leader'],['Average score'],['Predicate · recommendation']],rows,P.q||P.yr||P.pr?'No PDR matches the filter.':'No PDR yet.')+'</section>'+
   '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px;align-items:center">'+B('Previous','pdpg',{sm:1,id:pg-1,dis:pg<=1})+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+B('Next','pdpg',{sm:1,id:pg+1,dis:pg>=pages})+'</div></div>'};

 ACT.pddet=async i=>{const x=rowOf(i);if(!x)return;try{const j=await api('GET','pdr/'+x.id);openModal({k:'pdd',x:j.data||x})}catch(e){toast(e.message,'err')}};
 ACT.pddel=i=>{const x=rowOf(i);if(!x)return;recAsk({t:'Delete PDR '+x.year,msg:'Delete the PDR '+esc(x.year)+' of <b>'+esc(x.nama_staff)+'</b> with its scores? It also disappears from the Facecard and mobile ESS. This cannot be undone.',ok:'Delete',d:1,
  go:()=>srvWork('Deleting…',async()=>{try{const j=await api('DELETE','pdr/'+x.id);toast(j.message||'PDR deleted');load()}catch(e){toast(e.message,'err')}})})};

 /* ---------- Add / Edit (a page, as IDP and Talent Development) ---------- */
 const FM=()=>xp(PDR).form;
 const open=async x=>{let K;try{K=await komp()}catch(e){toast(e.message,'err');return}
  const sc={};((x&&x.details)||[]).forEach(d=>sc[d.kode_kompetensi]={nilai:+d.nilai,catatan:d.catatan||''});
  const v=x?{id:x.id,year:String(x.year),nik_staff:x.nik_staff,nama_staff:x.nama_staff,nik_leader:x.nik_leader,nama_leader:x.nama_leader,kelebihan:x.kelebihan||'',kelemahan:x.kelemahan||'',deskripsi:x.deskripsi||'',saran:x.saran||'',predikat:x.predikat||''}
   :{id:'',year:String(new Date().getFullYear()),nik_staff:'',nama_staff:'',nik_leader:'',nama_leader:'',kelebihan:'',kelemahan:'',deskripsi:'',saran:'',predikat:''};
  v.scores=K.map(k=>({kode:k.kode,q:k.deskripsi,nilai:(sc[k.kode]||{}).nilai||0,catatan:(sc[k.kode]||{}).catatan||''}));
  xp(PDR).form={v,err:'',fe:{}};render();window.scrollTo(0,0)};
 ACT.pdadd=()=>open(null);
 ACT.pdedit=async i=>{const x=rowOf(i);if(!x)return;try{const j=await api('GET','pdr/'+x.id);open(j.data||x)}catch(e){toast(e.message,'err')}};
 ACT.pdback=()=>{xp(PDR).form=null;render()};
 RECINP.pdfv=el=>{const M=FM();if(M)M.v[el.dataset.k]=el.value};
 RECINP.pdsn=el=>{const M=FM(),s=M&&M.v.scores[+el.dataset.i];if(s)s.catatan=el.value};
 CHG.pdfs=el=>{const M=FM();if(M){M.v[el.dataset.k]=el.value;if(M.fe)delete M.fe[el.dataset.k];render()}};
 const sync=()=>{document.querySelectorAll('[data-recinp="pdfv"]').forEach(RECINP.pdfv);document.querySelectorAll('[data-recinp="pdsn"]').forEach(RECINP.pdsn)};
 ACT.pdsc=id=>{sync();const [i,n]=String(id).split('|'),M=FM(),s=M&&M.v.scores[+i];if(s){s.nilai=+n;if(M.fe)delete M.fe['s'+i]}render()};
 ACT.pdpick=k=>{sync();const M=FM();recPick({t:k==='staff'?'Staff':'Leader',search:async q=>q.length<1?[]:((await api('GET','searchEmployee?text='+enc(q))).data||[]).map(e=>[e.nik,(e.nama_lengkap||'')+' ('+e.nik+')'+(e.nama_jabatan?' · '+e.nama_jabatan:'')]),
  done:(nik,l)=>{M.v['nik_'+k]=nik;M.v['nama_'+k]=String(l).replace(/\s*\(.*$/,'');if(M.fe)delete M.fe['nik_'+k];render()}})};
 const avg=v=>{const n=v.scores.filter(s=>s.nilai>0);return n.length?n.reduce((a,s)=>a+s.nilai,0)/n.length:null};
 const check=v=>{const E={},y=+v.year,max=new Date().getFullYear()+1;
  if(!/^\d{4}$/.test(String(v.year))||y<2000||y>max)E.year='A year from 2000 to '+max;
  if(!v.nik_staff)E.nik_staff='Staff is required';if(!v.nik_leader)E.nik_leader='Leader is required';else if(v.nik_leader===v.nik_staff)E.nik_leader='Leader and staff must be different employees';
  v.scores.forEach((s,i)=>{if(!(s.nilai>=1&&s.nilai<=5))E['s'+i]='Give a score from 1 to 5'});
  if(!v.kelebihan.trim())E.kelebihan='Strengths are required';if(!v.kelemahan.trim())E.kelemahan='Weaknesses are required';
  if(!SARAN.includes(v.saran))E.saran='Recommendation is required';if(!PRED.includes(v.predikat))E.predikat='Predicate is required';return E};
 ACT.pdfok=()=>{sync();const M=FM(),v=M.v;M.fe=check(v);M.err=Object.keys(M.fe).length?'Check the fields marked in red.':'';if(M.err){render();return}
  const body={year:+v.year,nik_staff:v.nik_staff,nik_leader:v.nik_leader,kelebihan:v.kelebihan.trim(),kelemahan:v.kelemahan.trim(),deskripsi:v.deskripsi.trim(),saran:v.saran,predikat:v.predikat,
   details:v.scores.map(s=>({kode_kompetensi:s.kode,nilai:s.nilai,catatan:s.catatan.trim()}))};
  srvWork('Saving…',async()=>{try{v.id?await api('PUT','pdr/'+v.id,body):await api('POST','pdr',body);toast('PDR saved');xp(PDR).form=null;load()}catch(e){M.err=e.message;render()}})};
 const formView=()=>{const M=FM(),v=M.v;if(M.fe&&Object.keys(M.fe).length){M.fe=check(v);if(!Object.keys(M.fe).length)M.err=''}const fe=M.fe||{},a=avg(v),sg=suggest(a);
  const fld=(k,l,inner,cls)=>'<label class="ip-f'+(fe[k]?' ip-bad':'')+(cls?' ip-'+cls:'')+'"><span>'+l+'</span>'+inner+(fe[k]?'<span class="ip-e">'+esc(fe[k])+'</span>':'')+'</label>';
  const person=k=>{const nik=v['nik_'+k],nama=v['nama_'+k];return '<button type="button" class="ip-pp'+(nik?'':' ip-empty')+'" data-act="pdpick" data-id="'+k+'">'+(nik?'<span class="ip-av">'+esc(ini(nama))+'</span><span style="min-width:0"><b>'+esc(nama||nik)+'</b><small>'+esc(nik)+'</small></span>':'<span class="ip-av" style="background:#f1f2f6;color:#99a">+</span>Choose the '+k)+'</button>'};
  const css='<style>.pdf-sc{display:flex;gap:6px;flex-wrap:wrap}.pdf-sc button{min-width:40px;height:34px;border-radius:9px;border:1px solid var(--line,#d9dce6);background:var(--card,#fff);font:inherit;font-weight:700;cursor:pointer}.pdf-sc button.on{background:var(--acc,#5b4cf0);border-color:var(--acc,#5b4cf0);color:#fff}'+
   '.pdf-row{display:grid;grid-template-columns:minmax(0,1.3fr) auto minmax(0,1fr);gap:12px 16px;align-items:center;padding:12px 0;border-top:1px solid var(--line,#eef0f5)}.pdf-row:first-of-type{border-top:0}.pdf-q b{color:var(--acc,#5b4cf0);margin-right:6px}.pdf-row.bad .pdf-sc button{border-color:var(--danger,#c0392b)}'+
   '.pdf-avg{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:10px;background:#f6f5ff;margin-top:6px}@media(max-width:820px){.pdf-row{grid-template-columns:1fr}}</style>';
  const info='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">1</span><div><h3>Review</h3><p class="mut small">The staff, the leader who reviews and the year. One PDR per staff per year</p></div></div><div class="ip-g ip-g3">'+
   fld('nik_staff','Staff *',person('staff'))+fld('nik_leader','Leader (reviewer) *',person('leader'))+fld('year','Year *','<input type="number" min="2000" max="'+(new Date().getFullYear()+1)+'" data-recinp="pdfv" data-k="year" value="'+esc(v.year)+'">')+'</div></div>';
  const comp='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">2</span><div style="flex:1"><h3>Competencies <span class="mut" style="font-weight:500">('+v.scores.length+')</span></h3><p class="mut small">Score each competency from 1 (very low) to 5 (excellent), with a note</p></div></div>'+
   v.scores.map((s,i)=>'<div class="pdf-row'+(fe['s'+i]?' bad':'')+'"><div class="pdf-q"><b>'+esc(s.kode)+'</b>'+esc(s.q)+(fe['s'+i]?'<div class="ip-e" style="color:var(--danger,#c0392b);font-size:11.5px">'+esc(fe['s'+i])+'</div>':'')+'</div>'+
    '<div class="pdf-sc" role="group" aria-label="Score '+esc(s.kode)+'">'+[1,2,3,4,5].map(n=>'<button type="button" class="'+(s.nilai===n?'on':'')+'" data-act="pdsc" data-id="'+i+'|'+n+'" title="'+SC[n]+'" aria-pressed="'+(s.nilai===n)+'">'+n+'</button>').join('')+'</div>'+
    '<input type="text" maxlength="5000" data-recinp="pdsn" data-i="'+i+'" value="'+esc(s.catatan)+'" placeholder="Note (optional)"></div>').join('')+
   '<div class="pdf-avg"><span class="mut small">Average</span>'+bar(a)+(sg?'<span class="mut small">suggests</span>'+btChip(sg,PC[sg]||''):'<span class="mut small">Score the competencies to see the average</span>')+'</div></div>';
  const res='<div class="ip-sec"><div class="ip-sh"><span class="ip-num">3</span><div><h3>Result</h3><p class="mut small">What the staff is good at, what to improve, and the decision</p></div></div><div class="ip-g ip-g3">'+
   fld('kelebihan','Strengths *','<textarea rows="3" maxlength="5000" data-recinp="pdfv" data-k="kelebihan">'+esc(v.kelebihan)+'</textarea>')+
   fld('kelemahan','Weaknesses *','<textarea rows="3" maxlength="5000" data-recinp="pdfv" data-k="kelemahan">'+esc(v.kelemahan)+'</textarea>')+
   fld('deskripsi','Notes','<textarea rows="3" maxlength="5000" data-recinp="pdfv" data-k="deskripsi" placeholder="Development plan or other notes">'+esc(v.deskripsi)+'</textarea>')+
   fld('saran','Recommendation *','<select data-chg="pdfs" data-k="saran"><option value="">Select...</option>'+SARAN.map(o=>'<option value="'+o+'"'+(v.saran===o?' selected':'')+'>'+o+'</option>').join('')+'</select>')+
   fld('predikat','Predicate *','<select data-chg="pdfs" data-k="predikat"><option value="">Select...</option>'+PRED.map(o=>'<option value="'+o+'"'+(v.predikat===o?' selected':'')+'>'+o+(o===sg?' (suggested)':'')+'</option>').join('')+'</select>')+'</div></div>';
  return (window.devFormCss||'')+css+ph(v.id?'Edit PDR '+v.year+' · '+(v.nama_staff||''):'Add PDR',v.id?'Update the people development review':'Review a staff for a year',B('Back to PDR','pdback',{i:'back'}))+
   '<div class="idpf">'+info+comp+res+(M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':'')+'<div class="ip-foot">'+B('Cancel','pdback')+B(v.id?'Save Changes':'Save PDR','pdfok',{p:1})+'</div></div>'};

 /* ---------- detail dialog ---------- */
 const _m112=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='pdd')return _m112();const x=M.x;
  const kv=P=>'<div class="mc-kv">'+P.map(([a,b])=>'<span>'+esc(a)+'</span><span>'+b+'</span>').join('')+'</div>';
  const det=(x.details||[]).map(d=>'<tr><td><b>'+esc(d.kode_kompetensi)+'</b></td><td style="white-space:normal">'+esc(d.deskripsi)+(d.catatan?'<div class="mut small">'+esc(d.catatan)+'</div>':'')+'</td><td class="r"><b>'+d.nilai+'</b> <span class="mut small">'+esc(SC[d.nilai]||'')+'</span></td></tr>').join('');
  return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(820px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">PDR '+esc(x.year)+' · '+esc(x.nama_staff)+'</h2>'+
   '<div style="margin:6px 0 12px">'+btChip(x.predikat,PC[x.predikat]||'')+' '+btChip(x.saran,'')+'</div>'+
   kv([['Staff',esc(x.nik_staff+' · '+(x.jabatan_staff||'-')+(x.kode_lokasi?' · '+x.kode_lokasi:''))],['Leader',esc((x.nama_leader||'-')+' · '+(x.jabatan_leader||'-'))],['Average',bar(x.average)],['Strengths',esc(x.kelebihan||'-')],['Weaknesses',esc(x.kelemahan||'-')]].concat(x.deskripsi?[['Notes',esc(x.deskripsi)]]:[]).concat([['Saved',esc(dmy(x.updated_at||x.created_at)+(x.updated_by_name?' · '+x.updated_by_name:''))]]))+
   '<h3 style="font-size:14px;margin:14px 0 6px">Competencies ('+(x.details||[]).length+')</h3>'+xTable([['Code'],['Competency'],['Score',1]],(x.details||[]).length?[det]:[],'No score')+
   '</div><div class="mf">'+B('Close','mclose')+'</div></div></div>'};

 const _page112=page;page=function(){if(S.v===PDR&&SRV.ready&&S.auth&&canMenu(PDR))return FM()?formView():listView();return _page112.apply(this,arguments)};
 const _go112=go;go=function(r){if(r===PDR){const P=xp(PDR);delete P.res;P.err='';P.busy=0;P.form=null}return _go112.apply(this,arguments)}}
