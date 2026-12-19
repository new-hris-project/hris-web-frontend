/* ===== Time Management (the user, 11-12-2026; findings image37-44) =====
   Shifts stay in ESS (Shift Setting: a shift, its 7 days and its locations); the ESS app reads them too.
   - Attendance Report: the status of each employee per day of a period (ESS daily activity, HRIS leave, HRIS taps, holiday,
     day off; a work day with nothing = Absent).
   - Work Schedule: the calendar of one employee (shift of each day) and Change Shift for a date range (ESS trn_shift).
   - Attendance Payment: the salary items paid per day, the attendance statuses they pay and the cut-off day of each company.
   - Daily Wages Calculation: days x rate per employee for a period (in batches); the payroll pays the results.
   - Daily Wages Report: the results per employee and the days behind them.
   API: hris-backend TimeManagementController (time/*). */
{const AR='/attendance_report',WS='/work_schedule',AP='/attendance_payment',DC='/daily_wages_calc',DR='/daily_wages_report';
 [[AR,'Attendance Report','att-a'],[WS,'Work Schedule','att-a'],[DC,'Daily Wages Calculation','att-a'],[DR,'Daily Wages Report','att-a'],[AP,'Attendance Payment','att-s']].forEach(([r,t,g])=>{
  L(r,{t:'xml',ti:t,c:'',f:''});LIVE.add(r);navAdd30(g,N(t,r));XNEW.push(r)});
 const enc=encodeURIComponent,pad=n=>String(n).padStart(2,'0');
 const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const today=()=>iso(new Date()),month=()=>today().slice(0,7);
 const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MOL=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const wd=s=>WD[new Date(s+'T00:00:00').getDay()];
 const mon=p=>MOL[+p.slice(5,7)-1]+' '+p.slice(0,4);
 const addM=(p,n)=>{const d=new Date(+p.slice(0,4),+p.slice(5,7)-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
 const amt=v=>v==null||v===''?'-':rpN(v);
 const err=e=>{const k=Object.keys(e.errors||{})[0];return k?[].concat(e.errors[k])[0]:e.message};
 const reload=r=>{xp(r).st='';render()};
 const pager=(r,P)=>{const pages=Math.max(1,+P.res.pages||1);return '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px;align-items:center">'+
  (P.pg>1?B('Previous','tmpg',{sm:1,id:r+'|'+(P.pg-1)}):'')+'<span class="mut small">Page '+P.pg+' of '+pages+'</span>'+(P.pg<pages?B('Next','tmpg',{sm:1,id:r+'|'+(P.pg+1)}):'')+'</div>'};
 ACT.tmpg=id=>{const [r,pg]=id.split('|');xp(r).pg=+pg;reload(r)};
 const searchBox=(r,P,ph_)=>'<input type="search" placeholder="'+esc(ph_)+'" value="'+esc(P.q||'')+'" data-recinp="tmq" data-r="'+esc(r)+'" aria-label="Search" style="min-width:240px">';
 RECINP.tmq=el=>{const r=el.dataset.r,P=xp(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();P.pg=1;reload(r)},400)};
 CHG.tmf=el=>{const r=el.dataset.r,P=xp(r),k=el.dataset.k;
  /* the other date follows, so the period is always valid (17-12-2026): From after To, or more than 62 days, ended on an error
   * page without the filters, and Try again failed every time */
  if(el.type==='date'){if(!el.value){render();return}const o=k==='from'?'to':'from',day=n=>{const d=new Date(el.value+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
   if(P.from&&P.to){const a=k==='from'?el.value:P.from,z=k==='to'?el.value:P.to;if(a>z)P[o]=el.value;else if((Date.parse(z)-Date.parse(a))/864e5>61){P[o]=day(k==='from'?61:-61);toast('A period has at most 62 days: the other date was moved.')}}}
  P[k]=el.value;P.pg=1;if(el.dataset.k==='method')P.sel=new Set();reload(r)};
 const essNote=x=>x&&x.ess_error?'<div class="banner" role="alert" style="margin-bottom:10px">'+ic('alert',18)+'<span>'+esc(x.ess_error)+' The HRIS data is shown.</span></div>':'';
 const note=t=>'<div class="card" role="note" style="padding:10px 14px;margin-bottom:10px;font-size:13px">'+t+'</div>';
 const dlg=(w,title,sub,body,foot)=>'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+w+'px,100%)"><div class="mh"><h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(title)+'</h2>'+
  '<p class="mut small" style="margin:4px 0 12px">'+esc(sub)+'</p>'+body+'</div><div class="mf">'+foot+'</div></div></div>';
 /* a status chip: absent red, day off / holiday grey, leave amber, present green, other activities blue */
 const chip=(code,name,codes)=>{if(!code)return '<span class="mut small">—</span>';const c=(codes||[]).find(x=>x.code===code)||{};
  const col=code==='ABSENT'?['#FEE2E2','#991B1B']:code==='OFF'||code==='HOLIDAY'?['#F1F5F9','#475569']:c.source==='Schedule Leave & Absence'?['#FEF3C7','#92400E']:/hadir|present/i.test(name||c.name||'')?['#DCFCE7','#166534']:['#DBEAFE','#1E40AF'];
  return '<span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px;background:'+col[0]+';color:'+col[1]+'" title="'+esc(code)+'">'+esc(name||c.name||code)+'</span>'};

 /* ---------- Attendance Report ---------- */
 SRVX[AR]=r=>{const P=xp(r);if(!P.from){P.from=month()+'-01';P.to=today();P.pg=1;P.q='';P.status=''}
  const title='Attendance Report',sub='The attendance status of each employee per day: ESS activity, leave and absence, attendance upload, holiday and day off.';
  if(!xLoad(r,async p=>{p.res=await sapi('GET','time/attendance?from='+p.from+'&to='+p.to+'&page='+p.pg+(p.q?'&search='+enc(p.q):'')+(p.status?'&status='+enc(p.status):''))}))return xWait(r,title,sub);
  const x=P.res,codes=x.codes||[];
  const filt='<div class="row" style="gap:10px;margin-bottom:10px;flex-wrap:wrap;align-items:flex-end">'+
   '<label class="small">From<br><input type="date" value="'+esc(P.from)+'" data-chg="tmf" data-r="'+r+'" data-k="from"></label>'+
   '<label class="small">To<br><input type="date" value="'+esc(P.to)+'" data-chg="tmf" data-r="'+r+'" data-k="to"></label>'+
   '<label class="small">Status<br><select data-chg="tmf" data-r="'+r+'" data-k="status"><option value="">All statuses</option>'+codes.map(c=>'<option value="'+esc(c.code)+'"'+(c.code===P.status?' selected':'')+'>'+esc(c.name+' ('+c.code+')')+'</option>').join('')+'</select></label>'+
   searchBox(r,P,'Search employee ID or name...')+'</div>';
  const tr=d=>'<tr><td>'+esc(d.employee_no)+'</td><td>'+esc(d.name||'')+'</td><td>'+esc(dfmt(d.date))+'</td><td>'+wd(d.date)+'</td>'+
   '<td>'+(d.shift?esc(d.shift+' - '+(d.shift_name||''))+(d.shift_source==='Location'?' <span class="mut small">(location)</span>':''):'<span class="mut small">No shift</span>')+'</td>'+
   '<td>'+esc(d.shift_in||'')+'</td><td>'+esc(d.shift_out||'')+'</td><td>'+esc(d.in||'')+'</td><td>'+esc(d.out||'')+'</td><td>'+chip(d.status,d.status_name,codes)+(d.holiday?'<div class="mut small">'+esc(d.holiday)+'</div>':'')+'</td><td class="r">'+(d.late?d.late:'')+'</td></tr>';
  return ph(title,sub)+essNote(x)+filt+'<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">'+(P.status?x.total+' day(s)':(x.employees||0)+' employee(s) · '+x.total+' day(s)')+'</b>'+(xBtn(r,'Export')&&x.total?B(P.xl?'Saving…':'Save to Excel','tmarxl',{sm:1,i:'download',id:r,dis:P.xl}):'')+'</div>'+
   xTable([['Employee ID'],['Name'],['Date'],['Day'],['Shift'],['Shift In'],['Shift Out'],['Actual In'],['Actual Out'],['Status'],['Late (min)',1]],(x.rows||[]).map(tr),'No attendance in this period.')+'</section>'+pager(r,P)};

 /* Save to Excel (UAT B6, 14-12-2026): every page of the current filter (period, status, search), read 1000 rows a page;
    only with the Export right of the menu */
 ACT.tmarxl=async id=>{const r=id||AR,P=xp(r);if(P.xl||!xBtn(r,'Export'))return;P.xl=1;render();
  try{const base='time/attendance?from='+P.from+'&to='+P.to+(P.q?'&search='+enc(P.q):'')+(P.status?'&status='+enc(P.status):'')+'&limit=1000';
   const all=[];let pg=1,pages=1;do{const d=await sapi('GET',base+'&page='+pg);pages=Math.max(1,+d.pages||1);all.push(...(d.rows||[]));pg++}while(pg<=pages);
   const hd=v=>({v,s:XS.hd}),rows=[[{v:'Attendance Report '+dfmt(P.from)+' - '+dfmt(P.to)+(P.status?' · '+P.status:'')+(P.q?' · '+P.q:''),s:XS.title}],[],
    ['Employee ID','Name','Date','Day','Shift','Shift In','Shift Out','Actual In','Actual Out','Status','Holiday','Late (min)'].map(hd)];
   all.forEach(d=>rows.push([String(d.employee_no||''),d.name||'',dfmt(d.date),wd(d.date),d.shift?d.shift+' - '+(d.shift_name||'')+(d.shift_source==='Location'?' (location)':''):'No shift',
    d.shift_in||'',d.shift_out||'',d.in||'',d.out||'',d.status_name||d.status||'',d.holiday||'',d.late?+d.late:'']));
   await saveXlsx('Attendance Report '+P.from+' '+P.to,xlsxBook([{name:'Attendance',rows,opt:{freezeRow:3,widths:[14,30,12,6,24,9,9,10,10,18,22,10]}}]));
   toast(all.length.toLocaleString('id-ID')+' row(s) saved to Excel.')}
  catch(e){toast(err(e),'err')}finally{P.xl=0;render()}};

 /* ---------- Work Schedule ---------- */
 SRVX[WS]=r=>{const P=xp(r);if(!P.m)P.m=month();const title='Work Schedule',sub='The shift of an employee per day, as the ESS app uses it. Change Shift sets another shift for a date range.';
  const pick='<div class="row" style="gap:8px;margin-bottom:12px;align-items:center;flex-wrap:wrap"><b class="small">Employee</b>'+B(P.emp?P.empn+' ('+P.emp+')':'Select employee…','tmwsemp',{})+'<span style="flex:1"></span>'+
   (P.emp?B('Previous month','tmwsm',{sm:1,id:-1})+'<b style="min-width:130px;text-align:center">'+mon(P.m)+'</b>'+B('Next month','tmwsm',{sm:1,id:1}):'')+'</div>';
  if(!P.emp)return ph(title,sub)+pick+note('Select an employee to see the work schedule.');
  if(!xLoad(r,async p=>{p.res=await sapi('GET','time/schedule?employee_no='+enc(p.emp)+'&month='+p.m)}))return ph(title,sub)+pick+(P.st==='err'?'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.err||'')+'</span></div>':'<div class="card empty" role="status">Loading from the server…</div>');
  const x=P.res,e=x.employee,days=x.days||[],sh={};(x.shifts||[]).forEach(s=>sh[s.code]=s);
  const kv=(l,v)=>'<div class="small"><span class="mut">'+esc(l)+'</span> '+esc(v[0]?v[0]+' - '+(v[1]||''):'-')+'</div>';
  const info='<section class="card" style="padding:12px 14px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:6px">'+
   kv('Job Title',e.job_title)+kv('Location',e.location)+kv('Organization',e.organization)+kv('Company',e.company)+kv('Job Level',e.job_level)+'<div class="small"><span class="mut">Status</span> '+esc(e.status||'')+'</div></section>';
  const first=new Date(P.m+'-01T00:00:00'),lead=first.getDay(),by={};days.forEach(d=>by[d.date]=d);
  const n=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),cells=[];
  for(let i=0;i<lead;i++)cells.push('<td style="background:var(--bg2,#f8fafc)"></td>');
  for(let d=1;d<=n;d++){const k=P.m+'-'+pad(d),z=by[k],t=k===today();
   cells.push('<td style="vertical-align:top;height:78px;padding:6px;'+(t?'outline:2px solid var(--pri,#2563eb);':'')+'"><div class="row" style="justify-content:space-between"><b style="'+(z&&z.holiday||new Date(k+'T00:00:00').getDay()===0?'color:#DC2626':'')+'">'+d+'</b>'+(t?'<span class="mut small">Today</span>':'')+'</div>'+
    (z&&z.shift?'<div style="margin-top:4px"><span style="display:inline-block;padding:1px 6px;border:1px solid var(--line);border-radius:6px;font-size:12px;font-weight:600" title="'+esc((sh[z.shift]||{}).name||'')+(z.shift_source==='Location'?' (shift of the location)':'')+'">'+esc(z.shift)+'</span> <span class="small">'+(z.shift_in?esc(z.shift_in+'–'+z.shift_out):'<span class="mut">Off</span>')+'</span></div>':'')+
    (z&&z.status?'<div style="margin-top:4px">'+chip(z.status,String(z.status_name||'').replace(/\s*\([^)]*\)$/,''))+'</div>':'')+(z&&z.holiday?'<div class="mut small">'+esc(z.holiday)+'</div>':'')+'</td>')}
  while(cells.length%7)cells.push('<td style="background:var(--bg2,#f8fafc)"></td>');
  const rows=[];for(let i=0;i<cells.length;i+=7)rows.push('<tr>'+cells.slice(i,i+7).join('')+'</tr>');
  const cal='<section class="card" style="overflow:auto;margin-bottom:12px"><table style="width:100%;table-layout:fixed"><thead><tr>'+WD.map(w=>'<th>'+w+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></section>';
  const used=[...new Set(days.map(d=>d.shift).filter(Boolean))];
  const legend='<section class="card" style="padding:12px 14px;margin-bottom:12px"><b>Shift legend</b>'+(used.length?used.map(c=>{const s=sh[c]||{days:{}};
   return '<div class="small" style="margin-top:6px"><b>'+esc(c)+'</b> '+esc(s.name||'')+' · '+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(h=>{const t=(s.days||{})[h]||[];return h.slice(0,3)+' '+(t[0]?t[0]+'–'+t[1]:'off')}).join(' · ')+'</div>'}).join(''):'<div class="mut small">No shift. Give the location a shift in Shift Setting, or use Change Shift.</div>')+'</section>';
  const hist='<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">Shift of the employee</b>'+(x.can_change?B('Change Shift','tmwschg',{p:1,i:'edit'}):'')+'</div>'+
   xTable([['Shift'],['Start Date'],['End Date'],['Saved'],['By']],(x.history||[]).map(h=>'<tr><td>'+esc(h.kode_shift+' - '+((sh[h.kode_shift]||{}).name||''))+'</td><td>'+esc(h.tanggal_awal?dfmt(h.tanggal_awal):'Always')+'</td><td>'+esc(h.tanggal_akhir?dfmt(h.tanggal_akhir):'Open')+'</td><td>'+esc(h.created_at?dfmt(h.created_at):'')+'</td><td>'+esc(h.created_by||'')+'</td></tr>'),
    'No own shift: the shift of the physical location is used.')+'<p class="mut small" style="margin:8px 14px 12px">A day uses the own shift with the latest start that covers it; without one, the shift of the location.</p></section>';
  return ph(title+' · '+e.name+' ('+e.employee_no+')',sub)+essNote(x)+pick+info+cal+legend+hist};
 ACT.tmwsemp=()=>recPick({t:'Select Employee',search:async q=>recEmps(q,true),
  done:(v,l)=>{const P=xp(WS);P.emp=v;P.empn=String(l).replace(/ \(.*$/,'');reload(WS)}});
 ACT.tmwsm=n=>{const P=xp(WS);P.m=addM(P.m,+n);reload(WS)};
 ACT.tmwschg=()=>{const P=xp(WS);openModal({k:'tmshift',shift:'',from:'',to:'',err:''})};
 const shiftModal=M=>{const P=xp(WS),x=P.res||{};
  return dlg(520,'Change Shift','The shift of '+(P.empn||'')+' ('+P.emp+') for a date range. The ESS app uses it at once.',
   '<label class="lbl"><span>Shift<span class="req">*</span></span><select data-chg="tmshv" data-k="shift"><option value="">Select…</option>'+(x.shifts||[]).map(s=>'<option value="'+esc(s.code)+'"'+(s.code===M.shift?' selected':'')+'>'+esc(s.code+' - '+s.name)+'</option>').join('')+'</select></label>'+
   '<div class="row" style="gap:10px"><label class="lbl" style="flex:1"><span>From<span class="req">*</span></span><input type="date" value="'+esc(M.from)+'" data-chg="tmshv" data-k="from"></label>'+
   '<label class="lbl" style="flex:1"><span>To</span><input type="date" value="'+esc(M.to)+'" data-chg="tmshv" data-k="to"></label></div><p class="mut small">Leave To empty to keep the shift from then on.</p>'+(M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':''),
   B('Cancel','mclose',{})+B('Save','tmshok',{p:1}))};
 CHG.tmshv=el=>{S.modal[el.dataset.k]=el.value};
 ACT.tmshok=()=>{const M=S.modal,P=xp(WS);if(!M.shift||!M.from){M.err='Choose the shift and the first date.';render();return}
  srvWork('Saving…',async()=>{try{await sapi('POST','time/schedule',{employee_no:P.emp,shift_code:M.shift,from:M.from,to:M.to||null});S.modal=null;toast('Shift saved');reload(WS)}catch(e){M.err=err(e);render()}})};

 /* ---------- Attendance Payment ---------- */
 SRVX[AP]=r=>{const P=xp(r);const title='Attendance Payment',sub='The salary items paid per day: which attendance codes are paid and the rate per day.';
  if(!xLoad(r,async p=>{p.res=await sapi('GET','time/daily-setup')}))return xWait(r,title,sub);
  const x=P.res,ed=xBtn(r,'Edit'),cn={};(x.codes||[]).forEach(c=>cn[c.code]=c.name);const it={};(x.items||[]).forEach(i=>it[i.code]=i);
  const items='<section class="card" style="overflow:hidden;margin-bottom:16px"><div class="tbar"><b style="flex:1">Daily items</b>'+(ed?B('Add Daily Item','tmapadd',{p:1,i:'plus'}):'')+'</div>'+
   xTable([['Salary Item'],['Rate per Day'],['Paid attendance codes'],['Status'],['',1]],(x.daily||[]).map((d,i)=>'<tr><td>'+esc(d.code+' - '+((it[d.code]||{}).name||''))+'</td><td class="small">'+esc(apForm(d))+'</td><td class="small">'+(d.statuses.map(s=>esc(cn[s]||s)+' <span class="mut">'+esc(s)+'</span>').join('<br>')||'<span class="mut">—</span>')+'</td><td>'+chipFor(d.active?'Active':'Inactive')+'</td><td class="r">'+(ed?B('Edit','tmaped',{sm:1,id:i}):'')+'</td></tr>'),
    'No daily item yet. An item added here is paid per day by Daily Wages Calculation, no longer as a monthly amount.')+
   '<p class="mut small" style="margin:8px 14px 12px">Only salary items with Calculated by another module = Attendance Payment. Payment = the number of paid attendance codes in the daily cut-off period × the rate per day of the item (a code of an approved ESS request counts by the date of its last approval). The payroll pays it only after Daily Wages Calculation.</p></section>';
  const per=c=>{if(!c)return '';const p=month(),a=c<=1?p+'-01':addM(p,-1)+'-'+pad(c),b=c<=1?'end of month':p+'-'+pad(c-1);return mon(p)+': '+dfmt(a)+' – '+(c<=1?b:dfmt(b))};
  /* the Daily cut-off is global (the user, O-27, 17-12-2026): Payroll Policy only, no day per company */
  return ph(title,sub)+essNote(x)+items+'<p class="mut small" style="margin:0 4px">Cut-off: day '+esc(x.default_cutoff)+' of Payroll Policy › Proration & Cut-off › Daily cut-off day, the same for every company ('+esc(per(+x.default_cutoff))+').</p>'};
 const apOpen=d=>openModal({k:'tmap',code:d?d.code:'',edit:!!d,active:d?d.active:true,st:new Set(d?d.statuses:[]),basis:d&&d.basis||APB[0],base:d&&d.base_item_code||'',div:d&&d.divisor!=null?String(+d.divisor):'',amt:d&&d.amount!=null?String(+d.amount):'',err:''});
 /* the formula of the rate per day (findings A2-24, 16-12-2026): the item amount, a base item / a divisor of the user, or a fixed amount */
 const APB=['Amount of the item per day','Base item / divisor','Fixed amount per day'];
 const apForm=d=>d.basis===APB[1]?(d.base_item_code||'')+' / '+(+d.divisor||''):d.basis===APB[2]?'Fixed '+rpN(d.amount):'Amount of the item';
 ACT.tmapadd=()=>apOpen(null);
 ACT.tmaped=i=>{const d=(xp(AP).res.daily||[])[+i];if(d)apOpen(d)};
 const apModal=M=>{const x=xp(AP).res,have=new Set((x.daily||[]).map(d=>d.code)),src={'ESS attendance code':[]};(x.codes||[]).forEach(c=>(src[c.source]=src[c.source]||[]).push(c));
  return dlg(640,M.edit?'Edit Daily Item':'Add Daily Item','The item is paid per day for the days with a chosen attendance code (e.g. WFH paid, Izin tugas kuliah not paid).',
   '<label class="lbl"><span>Salary Item<span class="req">*</span></span><select data-chg="tmapv" data-k="code"'+(M.edit?' disabled':'')+'><option value="">Select…</option>'+(x.items||[]).filter(i=>M.edit||!have.has(i.code)).map(i=>'<option value="'+esc(i.code)+'"'+(i.code===M.code?' selected':'')+'>'+esc(i.code+' - '+i.name+' ('+i.iod+', '+i.method+')')+'</option>').join('')+'</select></label>'+
   '<label class="lbl"><span>Rate per Day<span class="req">*</span></span><select data-chg="tmapv" data-k="basis">'+(x.bases||APB).map(b=>'<option'+(b===M.basis?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select></label>'+
   (M.basis===APB[1]?'<div class="row" style="gap:10px"><label class="lbl" style="flex:2"><span>Base Item<span class="req">*</span></span><select data-chg="tmapv" data-k="base"><option value="">Select…</option>'+(x.base_items||[]).map(i=>'<option value="'+esc(i.code)+'"'+(i.code===M.base?' selected':'')+'>'+esc(i.code+' - '+i.name)+'</option>').join('')+'</select></label>'+
    '<label class="lbl" style="flex:1"><span>Divided by<span class="req">*</span></span><input type="number" min="0.01" max="999.99" step="0.01" value="'+esc(M.div)+'" placeholder="e.g. 25" data-chg="tmapv" data-k="div"></label></div>'
    :M.basis===APB[2]?'<label class="lbl"><span>Amount per Day<span class="req">*</span></span><input type="number" min="1" step="1" value="'+esc(M.amt)+'" data-chg="tmapv" data-k="amt"></label>':'')+
   '<label class="row" style="gap:8px;margin:8px 0"><input type="checkbox" data-chg="tmapv" data-k="active"'+(M.active?' checked':'')+'> Active (paid per day)</label>'+
   '<div class="lbl"><span>Paid attendance codes<span class="req">*</span></span><div style="max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px 10px">'+
   Object.keys(src).map(s=>'<div class="mut small" style="margin:6px 0 2px;font-weight:600">'+esc(s==='ESS attendance code'?'ESS attendance codes':s==='System'?'Days without an attendance code':s)+'</div>'+(src[s].length?'':'<div class="mut small">'+esc(x.ess_error||'No attendance code in ESS yet.')+' Add the codes (e.g. WFH) in the ESS attendance code master.</div>')+src[s].map(c=>'<label class="row" style="gap:8px;padding:2px 0"><input type="checkbox" data-chg="tmapst" value="'+esc(c.code)+'"'+(M.st.has(c.code)?' checked':'')+'> '+esc(c.name)+' <span class="mut small">'+esc(c.code)+'</span></label>').join('')).join('')+'</div></div>'+
   (M.err?'<div class="err" role="alert">'+esc(M.err)+'</div>':''),B('Cancel','mclose',{})+B('Save','tmapok',{p:1}))};
 CHG.tmapv=el=>{const M=S.modal;M[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;if(el.dataset.k==='basis')render()};
 CHG.tmapst=el=>{const M=S.modal;el.checked?M.st.add(el.value):M.st.delete(el.value)};
 ACT.tmapok=()=>{const M=S.modal;if(!M.code){M.err='Choose the salary item.';render();return}
  if(M.basis===APB[1]&&(!M.base||!(+M.div>0))||M.basis===APB[2]&&!(+M.amt>0)){M.err='Fill in the rate per day.';render();return}
  srvWork('Saving…',async()=>{try{await sapi('POST','time/daily-setup/item',{item_code:M.code,active:!!M.active,statuses:[...M.st],basis:M.basis,base_item_code:M.basis===APB[1]?M.base:null,divisor:M.basis===APB[1]?+M.div:null,amount:M.basis===APB[2]?+M.amt:null});S.modal=null;toast('Daily item saved');reload(AP)}catch(e){M.err=err(e);render()}})};

 /* ---------- Daily Wages Calculation ---------- */
 SRVX[DC]=r=>{const P=xp(r);if(!P.p){P.p=month();P.pg=1;P.q='';P.method='All';P.sel=new Set()}
  const title='Daily Wages Calculation',sub='Attendance Payment and Attendance Penalty: the attendance codes in the daily cut-off period (a code of an approved ESS request by the date of its last approval) × the rate per day of each item. The payroll of the month pays or deducts only this result.';
  if(!xLoad(r,async p=>{p.res=await sapi('GET','time/daily-wages/employees?period='+p.p+'&page='+p.pg+(p.q?'&search='+enc(p.q):''))}))return xWait(r,title,sub);
  const x=P.res,sel=P.method==='Select',ed=xBtn(r,'Edit');
  const top='<section class="card" style="padding:12px 14px;margin-bottom:12px"><div class="row" style="gap:14px;flex-wrap:wrap;align-items:flex-end">'+
   '<label class="small">Period<br><input type="month" value="'+esc(P.p)+'" data-chg="tmf" data-r="'+r+'" data-k="p"></label>'+
   '<div class="small">Method<br><label><input type="radio" name="tmdcm" value="All" data-chg="tmf" data-r="'+r+'" data-k="method"'+(sel?'':' checked')+'> All</label> <label style="margin-left:10px"><input type="radio" name="tmdcm" value="Select" data-chg="tmf" data-r="'+r+'" data-k="method"'+(sel?' checked':'')+'> Select</label></div>'+
   '<span style="flex:1"></span>'+(ed?B(sel?'Process ('+P.sel.size+' selected)':'Process all ('+x.total+')','tmdcgo',{p:1,i:'check',dis:!(x.items||[]).length||(sel&&!P.sel.size)||!x.total}):'')+'</div>'+
   '<div class="mut small" style="margin-top:8px">Daily items: '+((x.items||[]).length?esc(x.items.join(', ')):'none yet — set them in Attendance Payment')+'. A month with a posted payroll is not calculated again.</div>'+
   (ed&&!(x.items||[]).length?'<div class="card" role="note" style="padding:10px 14px;margin-top:10px;background:#FFFBEB;border-color:#FDE68A;color:#92400E;font-size:13px">Process is off because no salary item is paid per day yet. Open Attendance Payment, Add Daily Item (a salary item and its paid attendance codes), then come back.</div>':'')+
   (ed&&(x.items||[]).length&&sel&&!P.sel.size?'<div class="mut small" style="margin-top:6px">Tick at least one employee below to process.</div>':'')+'</section>';
  const tr=e=>'<tr>'+(sel?'<td><input type="checkbox" data-chg="tmdcsel" value="'+esc(e.employee_no)+'"'+(P.sel.has(e.employee_no)?' checked':'')+' aria-label="Select '+esc(e.employee_no)+'"></td>':'')+'<td>'+esc(e.employee_no)+'</td><td>'+esc(e.name||'')+'</td><td class="small">'+esc(e.company+' - '+(e.company_name||''))+'</td><td class="small">'+esc((e.job_title||'')+' - '+(e.job_title_name||''))+'</td><td class="small">'+esc((e.organization||'')+' - '+(e.organization_name||''))+'</td><td class="small">'+esc((e.job_level||'')+' - '+(e.job_level_name||''))+'</td><td class="small">'+esc(dfmt(e.from)+' – '+dfmt(e.to))+'</td><td class="small">'+(e.calculated_at?esc(dfmt(srvTime(e.calculated_at))):'<span class="mut">—</span>')+'</td></tr>';
  return ph(title,sub)+top+'<div class="row" style="margin-bottom:10px">'+searchBox(r,P,'Search employee ID or name...')+'</div><section class="card" style="overflow:hidden">'+
   xTable((sel?[['']]:[]).concat([['Employee ID'],['Name'],['Company'],['Job Title'],['Organization'],['Job Level'],['Cut-off period'],['Last calculated']]),(x.rows||[]).map(tr),'No employee in this period.')+'</section>'+pager(r,P)};
 CHG.tmdcsel=el=>{const P=xp(DC);el.checked?P.sel.add(el.value):P.sel.delete(el.value);render()};
 ACT.tmdcgo=()=>{const P=xp(DC),n=P.method==='Select'?P.sel.size:P.res.total;openModal({k:'confirm',t:'Calculate daily wages of '+mon(P.p)+'?',b:n+' employee(s). Results of this period are replaced; a month with a posted payroll is skipped.',ok:'Process',act:'tmdcok',i:'check'})};
 ACT.tmdcok=()=>{const P=xp(DC);S.modal=null;render();const nos=P.method==='Select'?[...P.sel]:null;
  srvWork('Calculating…',async()=>{const sum={calculated:0,locked:0,rows:0};let off=0,total=0;
   try{do{const o=await sapi('POST','time/daily-wages/calculate',Object.assign({period:P.p,offset:off},nos?{employee_nos:nos}:{}));total=o.total;['calculated','locked','rows'].forEach(k=>sum[k]+=o[k]||0);
     off=o.next;srvBusy('Calculating… '+Math.min(off==null?total:off,total)+' of '+total)}while(off!=null);
    srvInfo('Daily wages of '+mon(P.p),[sum.calculated+' employee(s) calculated, '+sum.rows+' item row(s).',sum.locked?sum.locked+' employee(s) skipped: the payroll of the month is posted.':'Open Daily Wages Report to see the result.']);P.sel=new Set();reload(DC)}
   catch(e){srvInfo('Calculation stopped',[err(e),off?'Employees before number '+off+' were calculated.':''].filter(Boolean))}})};

 /* ---------- Daily Wages Report ---------- */
 SRVX[DR]=r=>{const P=xp(r);if(!P.p){P.p=month();P.pg=1;P.q=''}
  const title='Daily Wages Report',sub='The daily wages of each employee in the cut-off period of the month, from Daily Wages Calculation.';
  if(!xLoad(r,async p=>{p.res=await sapi('GET','time/daily-wages?period='+p.p+'&page='+p.pg+(p.q?'&search='+enc(p.q):''))}))return xWait(r,title,sub);
  const x=P.res,its=x.items||[];
  const filt='<div class="row" style="gap:10px;margin-bottom:10px;flex-wrap:wrap;align-items:flex-end"><label class="small">Period<br><input type="month" value="'+esc(P.p)+'" data-chg="tmf" data-r="'+r+'" data-k="p"></label>'+searchBox(r,P,'Search employee ID or name...')+'</div>';
  const H=[['Employee ID'],['Name'],['Cut-off period']].concat(its.flatMap(i=>[[esc(i.code)+' days',1],[esc(i.code+' '+i.name),1]])).concat([['Total',1],['Calculated'],['',1]]);
  const tr=(e,k)=>'<tr><td>'+esc(e.employee_no)+'</td><td>'+esc(e.name||'')+'</td><td class="small">'+esc(dfmt(e.from)+' – '+dfmt(e.to))+'</td>'+its.map(i=>{const v=e.items[i.code];return '<td class="r">'+(v?v.days:'')+'</td><td class="r">'+(v?amt(v.amount):'')+'</td>'}).join('')+
   '<td class="r"><b>'+amt(e.total)+'</b></td><td class="small">'+esc(dfmt(srvTime(e.calculated_at)))+'</td><td class="r">'+B('Details','tmdrdet',{sm:1,id:e.employee_no})+'</td></tr>';
  return ph(title,sub)+filt+'<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">'+mon(P.p)+' · '+x.total+' employee(s)</b>'+(xBtn(r,'Export')&&x.total?B(P.xl?'Saving…':'Save to Excel','tmdrxl',{sm:1,i:'download',dis:P.xl}):'')+'</div>'+xTable(H,(x.rows||[]).map(tr),'No result for this period. Run Daily Wages Calculation first.')+'</section>'+pager(r,P)};
 /* Save to Excel (A5-49, 19-12-2026): every page of the period and search, 1000 rows a page; the Attendance Payment and Attendance Penalty
    totals, the employment dates, job, organization, level, location and company, then the days and amount of each item; only with the Export right */
 ACT.tmdrxl=async()=>{const r=DR,P=xp(r);if(P.xl||!xBtn(r,'Export'))return;P.xl=1;render();
  try{const base='time/daily-wages?period='+P.p+(P.q?'&search='+enc(P.q):'')+'&limit=1000';
   const all=[];let its={},pg=1,pages=1;do{const d=await sapi('GET',base+'&page='+pg);pages=Math.max(1,+d.pages||1);all.push(...(d.rows||[]));(d.items||[]).forEach(i=>its[i.code]=i);pg++}while(pg<=pages);
   its=Object.values(its).sort((a,b)=>a.code<b.code?-1:1);
   const n=v=>v===''||v==null?'':+v,sum=(e,m)=>its.filter(i=>i.module===m).reduce((s,i)=>s+(+((e.items||{})[i.code]||{}).amount||0),0);
   const hd=v=>({v,s:XS.hd}),head=['Employee ID','Employee Name','Curr.','Attendance Payment','Attendance Penalty','Emp. Start Date','Emp. End Date','Job Title Code','Job Title Name','Organization Code','Organization Name',
    'Job Level Code','Job Level Name','Location Code','Location Name','Company Code','Company Name','Cut-off From','Cut-off To'].concat(its.flatMap(i=>[i.code+' days',i.code+' '+i.name])).concat(['Total']);
   const rows=[[{v:'Daily Wages Report '+mon(P.p)+(P.q?' · '+P.q:''),s:XS.title}],[],head.map(hd)],tot={pay:0,pen:0,all:0};
   all.forEach(e=>{const pay=sum(e,'Attendance Payment'),pen=sum(e,'Attendance Penalty');tot.pay+=pay;tot.pen+=pen;tot.all+=+e.total||0;
    rows.push([String(e.employee_no||''),e.name||'','IDR',pay,pen,dfmt(e.join_date),dfmt(e.resign_date),e.job_title_code||'',e.job_title_name||'',String(e.organization_code||''),e.organization_name||'',
     e.job_level_code||'',e.job_level_name||'',e.location_code||'',e.location_name||'',e.company_code||'',e.company_name||'',dfmt(e.from),dfmt(e.to)]
     .concat(its.flatMap(i=>{const v=(e.items||{})[i.code];return v?[+v.days,n(v.amount)]:['','']})).concat([n(e.total)]))});
   rows.push([{v:'Total',s:XS.hd},'','',tot.pay,tot.pen].concat(Array(14+its.length*2).fill('')).concat([tot.all]));
   await saveXlsx('Daily Wages Report '+P.p,xlsxBook([{name:'Daily Wages',rows,opt:{freezeRow:3,widths:[14,30,6,16,16,12,12,12,26,18,28,12,26,12,24,10,30,12,12].concat(its.flatMap(()=>[9,14])).concat([14])}}]));
   toast(all.length.toLocaleString('id-ID')+' employee(s) saved to Excel.')}
  catch(e){toast(err(e),'err')}finally{P.xl=0;render()}};
 ACT.tmdrdet=no=>{const P=xp(DR);srvWork('Loading…',async()=>{try{const d=await sapi('GET','time/daily-wages/'+enc(no)+'?period='+P.p);openModal({k:'tmdrd',d})}catch(e){toast(err(e),'err')}})};
 const detModal=M=>{const d=M.d,paid={};(d.items||[]).forEach(i=>(i.dates||[]).forEach(t=>(paid[t]=paid[t]||[]).push(i.code)));
  return dlg(860,'Daily wages · '+(d.name||'')+' ('+(d.employee_no||'')+')',dfmt(d.from)+' – '+dfmt(d.to),
   xTable([['Item'],['Days',1],['Rate',1],['Amount',1]],(d.items||[]).map(i=>'<tr><td>'+esc(i.code)+'</td><td class="r">'+i.days+'</td><td class="r">'+amt(i.rate)+'</td><td class="r">'+amt(i.amount)+'</td></tr>'),'No item.')+
   '<div style="max-height:360px;overflow:auto;margin-top:12px">'+xTable([['Date'],['Day'],['Shift'],['In'],['Out'],['Status'],['Paid items']],(d.days||[]).map(z=>'<tr><td>'+esc(dfmt(z.date))+'</td><td>'+wd(z.date)+'</td><td>'+esc(z.shift?z.shift+(z.shift_in?' '+z.shift_in+'–'+z.shift_out:' off'):'')+'</td><td>'+esc(z.in||'')+'</td><td>'+esc(z.out||'')+'</td><td>'+chip(z.status,z.status_name)+'</td><td>'+esc((paid[z.date]||[]).join(', '))+'</td></tr>'),'No day.')+'</div>'+
   '<p class="mut small">The statuses are read again now; the days counted are those of the calculation.</p>',B('Close','mclose',{p:1}))};

 const MD={tmshift:shiftModal,tmap:apModal,tmdrd:detModal};
 const _m160=modalHtml;modalHtml=function(){const M=S.modal;return M&&MD[M.k]?MD[M.k](M):_m160()}}
