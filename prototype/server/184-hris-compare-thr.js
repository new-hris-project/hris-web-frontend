/* ===== Compare with Manual or Previous Payroll: Salary or THR & Bonus (the user, 13-12-2026: "digabungkan saja ... satu selection apa yg mau dicompare") =====
 * What to compare: Salary (the slips of the month) or THR & Bonus (the THR / Bonus processes of the month, one THR / Bonus name or all).
 * The file of THR & Bonus is the THR Analysis of the old HRIS: Employee ID and the item columns (I52, T01, T04, D04) with THP. */
const xcbKind=P=>P.kind==='THR & Bonus'?'THR & Bonus':'Salary';
{const _h=xcbHris;xcbHris=async function(p){if(xcbKind(p)!=='THR & Bonus')return _h.apply(this,arguments);
 const o=await sapi('GET','reports/payroll?menu=/thr_analysis&from='+p.per+'&to='+p.per+'&compare=1'),M={},names=new Set();
 (o.thr||[]).forEach(run=>(run.rows||[]).forEach(x=>{const nm=x.thr_name||x.nama_grup_tunjangan||'';names.add(nm);if(p.tn&&nm!==p.tn)return;
  const id=String(x.nik),e=M[id]||(M[id]={name:x.nama||'',st:x.is_posted==='Yes'?'Posted':'',co:x.nama_perusahaan||x.kode_perusahaan||'',loc:x.nama_lokasi_payroll||x.kode_lokasi_payroll||'',it:{}}),it=e.it,add=(k,v)=>{it[k]=(it[k]||0)+v};
  let inc=0;(Array.isArray(x.parts)?x.parts:[]).forEach(a=>{const v=+a[1]||0;add(String(a[0]),v);inc+=v});const pph=+x.pph||0;
  add('D04',pph);add('Total Income THP',inc);add('Total Deduction THP',pph);add('THP',inc-pph)}));
 p.h=M;p.nm={};p.tns=[...names].filter(Boolean).sort()}}
{const _v=SRVX[XCB];SRVX[XCB]=function(r){const P=xp(r),kind=xcbKind(P);let h=_v.apply(this,arguments);
 const sel='<label class="row small" style="gap:6px">Compare<select data-chg="xcbkind" aria-label="What to compare">'+['Salary','THR & Bonus'].map(k=>'<option value="'+esc(k)+'"'+(k===kind?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></label>'+
  (kind==='THR & Bonus'?'<label class="row small" style="gap:6px">THR / Bonus<select data-chg="xcbtn" aria-label="THR or Bonus name"><option value="">All</option>'+(P.tns||[]).map(n=>'<option value="'+esc(n)+'"'+(n===P.tn?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>':'');
 h=h.replace('<label class="row small" style="gap:6px">Month<input type="month" data-chg="xcbper"',sel+'<label class="row small" style="gap:6px">Month<input type="month" data-chg="xcbper"');
 if(kind==='THR & Bonus')h=h.replace('Compare the slips of HRIS (also before Post) with an Excel file of the manual or previous payroll system','Compare the THR / Bonus of HRIS (also before Post) with an Excel file of the manual or previous payroll system (THR Analysis)')
  .replace('(salary analysis: one row per employee, a column Employee ID and item columns such as "I01 - Gaji Pokok" and THP)','(THR Analysis: one row per employee, a column Employee ID and item columns such as "T01 - THR", "T04 - Bantuan THR", "D04 - PPh-21" and THP)');
 return h}}
CHG.xcbkind=el=>{const P=xp(XCB);P.kind=el.value;P.tn='';P.tns=[];P.h=null;P.st='';P.pg=1;P.it='';render()};
CHG.xcbtn=el=>{const P=xp(XCB);P.tn=el.value;P.h=null;P.st='';P.pg=1;P.it='';render()};
/* Check reads HRIS again, so a process run after the page was opened (generate again, post) is compared, not the earlier reading */
{const _g=ACT.xcbgo;ACT.xcbgo=function(){const P=xp(XCB);P.st='';P.h=null;return _g.apply(this,arguments)}}
