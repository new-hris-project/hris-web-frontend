/* ===== Transaction lists only read what their filter shows =====
 * "To process" reads In Progress and Approved; one status reads only that status; "All statuses" reads everything. The
 * period filter (From - To, by transaction date) is read by the server too. So the finished history of many years does
 * not have to come to the browser for the daily work. */
const XPST={Todo:['Open','Approved'],All:[''],Open:['Open'],Approved:['Approved'],Posted:['Posted'],Closed:['Canceled']},XPKEY={};
/* the period applies on every status tab, New Employee too (by join date; the user, 13-12-2026: a November hire showed in a
   December period); a To-do row of Home clears the period itself (ACT.gotodo) */
const xPKey=route=>{const P=pst(route),t=P.ttab||'Todo';return [t,P.d1||'',P.d2||''].join('|')};
const _srvLoad48=srvLoad;srvLoad=async function(route){if(!SRV.types[route])return _srvLoad48.apply(this,arguments);if(SRV.wait[route])return SRV.wait[route];
 const key=xPKey(route),[tab,d1,d2]=key.split('|'),S_=XPST[tab]||[''];
 return SRV.wait[route]=(async()=>{try{let rows=[];
   for(const st of S_){const q=st?'&status='+st:'';
    if(route===NEW)rows=rows.concat((await srvAll('new-employees?with_data=1'+q+(d1?'&date_from='+d1:'')+(d2?'&date_to='+d2:''))).map(neRow));
    else rows=rows.concat((await srvAll('transactions?with_data=1&type='+encodeURIComponent(route)+q+(d1?'&date_from='+d1:'')+(d2?'&date_to='+d2:''))).map(x=>srvTrx(route,x)))}
   DB[route]=rows;srvKeep(route);XPKEY[route]=key;delete SRV.err[route];if(route===SKR||route===NEW)XSAL.d={}}
  catch(e){SRV.err[route]=e.message}finally{SRV.loaded[route]=1;SRV.lastLoad[route]=Date.now();delete SRV.wait[route]}})()};
/* a changed filter reads the server again */
/* a filter whose reading failed is read once, then the list shows the error instead of reading again and again (the user, 13-12-2026:
   Individual Salary Changes stayed on "Loading data from the server") */
const XPTRY={};
const _page48=page;page=function(){const r=S.v;if(SRV.ready&&S.auth&&SRV.types[r]&&SRV.loaded[r]&&!SRV.wait[r]&&!S.drawer&&XPKEY[r]!==undefined&&XPKEY[r]!==xPKey(r)&&(XPTRY[r]!==xPKey(r)||XPKEY[r]===""&&typeof xpOn==="function"&&xpOn(r))){XPTRY[r]=xPKey(r);srvLoad(r).then(()=>{if(SRV.err[r])console.error('HRIS list '+r+': '+SRV.err[r]);if(S.v===r)render()});return srvWait(r)}
 const h=_page48.apply(this,arguments);if(!SRV.ready||!SRV.types[r]||typeof h!=='string')return h;
 /* every status stays in the filter; only the shown status has a count, the others are not read */
 const P=pst(r),cur=P.ttab||'Todo',lab={Todo:'To process',All:'All statuses',Open:tLab(r,'In Progress'),Approved:'Approved',Posted:tLab(r,'Posted'),Closed:'Cancelled / Rejected'};
 return h.replace(/(<select data-chg="trxst"[^>]*>)[\s\S]*?(<\/select>)/,(m,a,b)=>a+Object.keys(lab).map(k=>'<option value="'+k+'"'+(k===cur?' selected':'')+'>'+esc(lab[k])+(k===cur?' ('+trxRows(r).length+')':'')+'</option>').join('')+b)};
/* the upload check lets an employee who left through; the server checks the date against the resign date */
if(typeof UP_INACTIVE_OK!=='undefined')Object.keys(TRX).forEach(r=>UP_INACTIVE_OK.add(r));
/* the busy screen says what is done, without counting each record (wish of the user, 02-12-2026) */
const _srvBusy48=srvBusy;srvBusy=function(x){return _srvBusy48(x&&String(x).replace(/\s+\d[^…]*…$/,'…').replace(/…\s*\d.*$/,'…'))};



/* ===== PCN upload with a Salary sheet (format of the user's file "Salary Update", 02-12-2026) =====
 * Sheet "Salary": one row per salary item. All rows of one employee and effective date make one salary decision
 * (Personal Salary) with several items: the basic salary item is the new basic salary, the other items are Individual
 * items. A salary decision of an employee and date that also has a PCN row is saved just before that PCN; when the server
 * refuses the PCN it is deleted again. The others are saved first. Both are approved as usual. */
const XPCN='/employee_movement',XPSH=['Employee (Employee ID) (*)','Effective Date (dd-mm-yyyy) (*)','Salary Component (Code) (*)','New Amount (number) (*)','New Salary Template (Code)','Description'],XPSAL={g:{},ids:{}};
const xpKey=(nik,d)=>String(nik)+'|'+d;
const xpItemOk=k=>{const m=refFind('/komponen_gaji',k);if(!m||m.aktif==='Inactive')return 'is not an active salary component';if(BASIC.includes(k))return '';/* the performance allowance items of Payroll Policy count as individual, as on the server */const pp=pol('pay');if(k===pp.tp_code||k===pp.ik_code)return '';return String(m.metode||'').toLowerCase()==='individual'||m.iod==='Deduction'&&String(m.metode||'').toLowerCase()==='individual'?'':'is not an Individual item (by criteria and schedule items have their own menus)'};
/* the template: the Salary sheet after the PCN sheet, and its codes in the Code list */
const _upTpl48=upTemplate;upTemplate=function(route){if(route!==XPCN)return _upTpl48.apply(this,arguments);const xb=xlsxBuild;
 xlsxBuild=function(sheets){sheets.splice(1,0,{name:'Salary',rows:[XPSH],opt:{head:1,freeze:1,textCols:[0,1,2,4],widths:[24,26,26,20,26,30]}});const cl=sheets.find(x=>x.name==='Code list');
  if(cl){const add=(t,L)=>{cl.opt.bold.push(cl.rows.length);cl.rows.push([t,'Code','Name']);L.forEach(x=>cl.rows.push(['',x.kode,x.nama||'']));cl.rows.push(['','',''])};
   cl.rows.push(['Sheet Salary: one row per salary item; all items of one employee and effective date become one salary decision.','',''],['','','']);
   add('Salary Component (Code)',refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&!xpItemOk(k.kode)));add('New Salary Template (Code)',refRows('/template_gaji').filter(t=>t.aktif!=='Inactive'))}
  return xb.apply(this,arguments)};try{return _upTpl48.apply(this,arguments)}finally{xlsxBuild=xb}};
/* the Salary sheet is read and checked when Import is clicked; with a problem nothing is saved */
function xpSalary(M){const A=M.sh.Salary;XPSAL.g={};if(!A||A.length<2)return [];const h=Array.from(A[0]).map(cellS),bad=[];
 if(XPSH.some((x,i)=>upMk(h[i])!==upMk(x)))return ['Sheet Salary: the columns do not match the template. Download the Template again.'];
 A.slice(1).forEach((r,i)=>{const a=Array.from(r),v=j=>cellS(a[j]),rn=r.rn||i+2;if(!a.some(x=>cellS(x)!==''))return;const e=(DB['/personal_data_center']||[]).find(y=>y.nik===v(0)),who=e?' ('+e.nama+(e.lokasi_fisik?' · '+e.lokasi_fisik:'')+')':'';
  const d=upDate(a[1]),k=v(2),n=v(3).replace(/[.,\s]/g,''),t=v(4),p=[];
  if(!e)p.push('Employee ID '+v(0)+' not found');if(!d)p.push('Effective Date “'+v(1)+'” is not dd-mm-yyyy');const ik=k?xpItemOk(k):'is empty';if(ik)p.push('Salary Component '+k+' '+ik);
  if(!/^\d+$/.test(n))p.push('New Amount “'+v(3)+'” is not a number');if(t&&!refFind('/template_gaji',t))p.push('Salary Template '+t+' not found');
  if(p.length){bad.push('Salary row '+rn+who+': '+p.join('; '));return}
  const g=XPSAL.g[xpKey(e.nik,d)]||(XPSAL.g[xpKey(e.nik,d)]={nik:e.nik,date:d,basic:'',items:{},tpl:'',desc:'',rows:[]});g.rows.push(rn);if(t)g.tpl=t;if(v(5))g.desc=v(5);if(BASIC.includes(k))g.basic=n;else g.items[k]=+n});return bad}
async function xpSave(g,rid){const sk={};_applyVals48s(CFG[SKR],sk,{nik:g.nik,tanggal_efektif:g.date,deskripsi:g.desc||'Salary update',upah_baru:g.basic,salary_tpl:g.tpl});if(CFG[SKR].calc)CFG[SKR].calc(sk);
 sk.sk_items=Object.keys(g.items).length?JSON.stringify(g.items):'';return _srvSend48(SKR,sk,null,XPSAL.ids[rid]||(XPSAL.ids[rid]=srvId()))}
const _applyVals48s=applyVals;
const _srvSend48=srvSend;srvSend=async function(route,r,old,rid){const g=route===XPCN&&!old&&XPSAL.g[xpKey(r.nik,r.tanggal_efektif)];if(!g||g.done)return _srvSend48.apply(this,arguments);
 let x;try{x=await xpSave(g,'g'+xpKey(g.nik,g.date))}catch(e){e.message='Salary (sheet Salary, row '+g.rows.join(', ')+'): '+e.message;throw e}
 try{const p=await _srvSend48.apply(this,arguments);g.done=1;return p}
 catch(e){try{await sapi('POST','transactions/'+x.id+'/delete',{version:x.version})}catch(_){}delete XPSAL.ids['g'+xpKey(g.nik,g.date)];throw e}};
const _impgo48=ACT.impgo;ACT.impgo=function(){const M=S.modal;if(!M||M.r!==XPCN||!M.sh||!M.sh.Salary||SRV.busy)return _impgo48.apply(this,arguments);
 const bad=xpSalary(M);if(bad.length){srvInfo('Not imported',bad.slice(0,30).concat(bad.length>30?['… and '+(bad.length-30)+' more']:[]));return}
 const with_=new Set((M.res&&M.res.ok||[]).map(o=>xpKey(o.nik,o.tanggal_efektif))),alone=Object.values(XPSAL.g).filter(g=>!with_.has(xpKey(g.nik,g.date))),args=arguments,me=this;
 if(!alone.length)return _impgo48.apply(me,args);
 srvWork('Saving on the server…',async()=>{const fail=[];for(const g of alone){try{await xpSave(g,'g'+xpKey(g.nik,g.date));g.done=1}catch(e){fail.push('Salary row '+g.rows.join(', ')+': '+e.message)}}
  await srvLoad(SKR);return ()=>{if(fail.length){srvInfo('Some salary rows were not saved',fail.concat(['Nothing of the PCN sheet was saved yet. Correct the rows and click Import again; saved rows are not saved twice.']));return}
   toast(alone.length+' salary decision(s) saved.');if((M.res&&M.res.ok||[]).length)_impgo48.apply(me,args);else{S.modal=null;render()}}}).then(f=>f&&f())};

/* ===== PCN: the rules of the PCN Type are checked by the server when it is approved, with the employee as he is then
 * (decision of the user, 03-12-2026). So several PCNs of one employee (probation passed on 10-11, company move on
 * 01-12) can be uploaded together; the screen only checks what does not depend on an earlier PCN. */
const _validate48p=validate;validate=function(route,vals,id){if(route!==XPCN||!vals||typeof _validate37pc!=='function')return _validate48p.apply(this,arguments);
 const E=_validate37pc.apply(this,arguments)||{};if(E.kontrak_bulan&&(vals.kontrak_bulan===''||vals.kontrak_bulan==null))delete E.kontrak_bulan;
 const t=typeof pcnT37==='function'?pcnT37(vals.tipe_pcn):{};if(t.r_system==='Yes')E.tipe_pcn=vals.tipe_pcn+' is a system type, used by New Employee only.';
 /* UAT 17-12-2026: no other work location (A4-13) = the Effective Date; another one may start earlier (A4-14), in a month after the last
  * processed salary of the employee (the server checks that month) */
 const e48=vals.nik&&typeof empBy==='function'?empBy(vals.nik):null,lc=String(vals.after_location||''),same=!lc||(e48&&lc===String(e48.kode_lokasi_fisik||''));
 if(vals.tanggal_awal_lokasi_fisik&&vals.tanggal_efektif&&same&&vals.tanggal_awal_lokasi_fisik!==vals.tanggal_efektif)E.tanggal_awal_lokasi_fisik='The work location does not change: the Work Location Start Date must be the Effective Date.';return E};
/* the upload check: a PCN whose proposed values equal the current ones can still extend a contract or change the type;
 * whether it changes something is checked by the server on approval. The Salary sheet is checked on the screen too. */
const _validate48c=validate;validate=function(route,vals,id){const E=_validate48c.apply(this,arguments)||{};if(route===XPCN&&E.after&&/at least one/i.test(E.after))delete E.after;return E};
const _rvCheck48=rvCheck;rvCheck=function(M){const R=_rvCheck48.apply(this,arguments);if(!M||M.r!==XPCN||!M.sh||!M.sh.Salary||!R||!R.rev)return R;
 const bad=xpSalary(M),sh=(R.rev.sheets||[]).find(x=>x.s==='Salary');if(sh){delete sh.skip;sh.n=Math.max(0,(M.sh.Salary.length||1)-1)}
 bad.forEach(t=>{const m=t.match(/^Salary row (\d+)/);R.rev.items.push({s:'Salary',row:m?+m[1]:0,ci:-1,cell:'',col:'Salary',val:'',who:'',warn:1,msg:t.replace(/^Salary row \d+ ?/,'')+' (Import stops until this is corrected)'})});return R};
/* the upload keeps only the first sheet; for a PCN the Salary sheet is kept too, so it is checked and imported */
const _rvStart48=rvStart;rvStart=function(o,keep){const B=S.modal&&S.modal.book;if(o&&o.r===XPCN&&o.sh&&!o.sh.Salary&&B&&B.Salary){o.sh.Salary=B.Salary;if(Array.isArray(o.sk))o.sk=o.sk.filter(x=>x.s!=='Salary')}return _rvStart48.apply(this,arguments)};

/* ===== Approving without seeing the salary (the user, 03-12-2026: "approve buta"). The summary of each row in the lists
 * of New Employee and PCN shows the salary that goes with it, so it is seen before Approve. ===== */
const xRp=v=>'Rp '+Math.round(+v||0).toLocaleString('id-ID');
const xItems=j=>{try{return typeof j==='string'?JSON.parse(j||'{}'):j||{}}catch(e){return {}}};
if(TRX[NEW]){const _sumNE=TRX[NEW].sum;TRX[NEW].sum=r=>{const base=_sumNE?_sumNE(r):'',I=xItems(r.allow),ded=k=>(refFind('/komponen_gaji',k)||{}).iod==='Deduction';
 const basic=Object.keys(I).filter(k=>BASIC.includes(k)).reduce((a,k)=>a+(+I[k]||0),0),tot=Object.keys(I).reduce((a,k)=>a+(ded(k)?0:+I[k]||0),0),n=Object.keys(I).filter(k=>!BASIC.includes(k)&&+I[k]).length;
 return (base?base+' · ':'')+'Salary: '+(r.salary_tpl?(nmOf('/template_gaji',r.salary_tpl)||r.salary_tpl)+' · ':'')+'Basic '+xRp(basic)+(n?' + '+n+' item(s), total '+xRp(tot):'')}}
const xSkOf=r=>(DB[SKR]||[]).filter(s=>String(s.nik)===String(r.nik)&&String(s.tanggal_efektif).slice(0,10)===String(r.tanggal_efektif).slice(0,10)&&!['Canceled','Deleted'].includes(s.status)).pop();
if(TRX[XPCN]){const _sumPCN=TRX[XPCN].sum;TRX[XPCN].sum=r=>{const base=_sumPCN?_sumPCN(r):'',s=xSkOf(r);if(!s)return base;const I=xItems(s.sk_items),n=Object.keys(I).length;
 return (base?base+' · ':'')+'Salary change '+(s.no_surat||'')+' ('+tLab(SKR,s.status==='Open'?'In Progress':s.status)+'): '+(s.upah_baru?'Basic '+xRp(s.upah_baru):'basic unchanged')+(n?' + '+n+' item(s)':'')+(s.salary_tpl?' · template '+s.salary_tpl:'')+(s.status==='Open'?' — approved with this PCN':'')}}
/* the salary decisions are read with the PCN list, for its summary */
const _srvLoad48s=srvLoad;srvLoad=function(route){const p=_srvLoad48s.apply(this,arguments);if(route===XPCN&&SRV.types[SKR]&&!SRV.loaded[SKR]&&!SRV.wait[SKR])_srvLoad48s(SKR).then(()=>{if(S.v===XPCN)render()});return p};
/* PCN list: a Salary button on the rows with a salary change; it shows the salary now and after the change */
const _vtrx48s=V.trx;V.trx=route=>{let h=_vtrx48s(route);if(route!==XPCN||typeof h!=='string')return h;
 return h.replace(/(<tr class="clk" data-act="trxopen" data-r="\/employee_movement" data-id="(\d+)">[\s\S]*?min-width:240px;max-width:420px" class="small">)/g,(m,a,id)=>{const r=rowOf(XPCN,id),s=r&&xSkOf(r);return s?a+'<button class="btn sm" data-act="xpcnsal" data-id="'+id+'" style="margin:0 6px 4px 0">'+ic('wallet',14)+' Salary</button>':a})};
/* the salary now and after the change, as a table */
const xPcnSalTab=(r,s,d)=>{const I=xItems(s.sk_items),cur=Object.assign({},d.items||{});
  const rows=[['I01','Basic Salary',+d.basic||0,s.upah_baru!==''&&s.upah_baru!=null?+s.upah_baru:null]].concat(Object.keys(Object.assign({},cur,I)).map(k=>[k,nmOf('/komponen_gaji',k)||k,+cur[k]||0,k in I?+I[k]:null]));
  const cell=(a,b)=>b==null||b===a?'<td class="r mut">'+xAmt(a)+'</td>':'<td class="r"><b>'+xAmt(b)+'</b><br><span class="small '+(b>a?'':'mut')+'">'+(b>a?'+':'')+xAmt(b-a)+'</span></td>';
  const now=rows.reduce((t,x)=>t+x[2],0),aft=rows.reduce((t,x)=>t+(x[3]==null?x[2]:x[3]),0);
  return kv37([['Salary Template',(d.template||'—')+(s.salary_tpl&&s.salary_tpl!==d.template?' → '+s.salary_tpl:'')]])+
   xTable([['Code'],['Salary Component'],['Now',1],['After the change',1]],rows.filter(x=>x[2]||x[3]).map(x=>'<tr><td class="mut">'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td class="r">'+xAmt(x[2])+'</td>'+cell(x[2],x[3])+'</tr>'))+
   '<div class="row jb" style="margin-top:12px"><b>Total gross</b><span>'+xAmt(now)+' → <b>'+xAmt(aft)+'</b></span></div>'};
/* Approve PCN: the window shows the salary changes that are approved with it, now and after, before the user confirms (the user, 04-12-2026) */
const _ask48k=trxAsk;trxAsk=function(route,ids,act){_ask48k.apply(this,arguments);const M=S.modal;if(route!==XPCN||act!=='Approve'||!M||M.k!=='confirm')return;
 const L=ids.map(id=>rowOf(XPCN,id)).filter(r=>r&&r.status==='Open').map(r=>[r,xSkOf(r)]).filter(x=>x[1]&&x[1].status==='Open');if(!L.length)return;
 const head=M.b+'<p style="margin:12px 0 0"><b>'+L.length+' salary change(s) are approved with the PCN.</b> <span class="mut">Check them below. When one cannot be approved, its PCN is not approved either.</span></p>',top=L.slice(0,10);
 const draw=()=>{M.w=760;M.b=head+top.map(([r,s])=>{const x=typeof xInc==='function'?xInc(r):null;return '<div style="margin-top:12px;padding-top:8px;border-top:1px solid var(--bd,#e5e7eb)"><b>'+esc(r.nama||r.nik)+'</b> <span class="mut small">'+esc(r.nik)+' · effective '+esc(dfmt(r.tanggal_efektif))+' · '+esc(s.no_surat||'')+'</span>'+(x?xIncTable(x):'<p class="mut small">Loading the salary…</p>')+'</div>'}).join('')+(L.length>top.length?'<p class="mut small" style="margin-top:10px">And '+(L.length-top.length)+' more: the Salary button on each row shows them.</p>':'');if(S.modal===M)render()};
 draw();const t=setInterval(()=>{if(S.modal!==M||top.every(([r])=>xInc(r))){clearInterval(t);if(S.modal===M)draw()}},400);setTimeout(()=>clearInterval(t),15000)};
ACT.xpcnsal=id=>{const r=rowOf(XPCN,id),s=r&&xSkOf(r),e=r&&(DB[SRVPDC]||[]).find(x=>String(x.nik)===String(r.nik));if(!s||!e||!e.id)return;
 srvWork('Loading…',()=>sapi('GET','employees/'+e.id+'/salary-package?period='+String(r.tanggal_efektif).slice(0,7)).then(d=>()=>{
  S.modal={k:'info',t:'Salary change · '+esc(e.nama),w:720,b:'<div class="mut small">'+esc(e.nik)+' · effective '+esc(dfmt(r.tanggal_efektif))+' · '+esc(s.no_surat||'')+' ('+esc(tLab(SKR,s.status==='Open'?'In Progress':s.status))+')</div>'+
   xPcnSalTab(r,s,d)+(s.status!=='Posted'?'<p class="mut small" style="margin:10px 0 0">'+(s.status==='Open'?'The salary change is approved with this PCN. ':'')+'It is posted with the PCN or in Individual Salary Changes.</p>':'')};render()},er=>()=>srvInfo('Not opened',[er.message]))).then(f=>f&&f())};
/* New Employee list: a Salary button on every row with a salary, to see it before Approve / Post */
const _vtrx48n=V.trx;V.trx=route=>{let h=_vtrx48n(route);if(route!==NEW||typeof h!=='string')return h;
 return h.replace(/(<tr class="clk" data-act="trxopen" data-r="\/new_employee" data-id="(\d+)">[\s\S]*?min-width:240px;max-width:420px" class="small">)/g,(m,a,id)=>{const r=rowOf(NEW,id);return r&&Object.keys(xItems(r.allow)).length?a+'<button class="btn sm" data-act="xnesal" data-id="'+id+'" style="margin:0 6px 4px 0">'+ic('wallet',14)+' Salary</button>':a})};
/* New Employee salary with the items of Salary by Criteria (the user, 03-12-2026): like payroll, every active criteria item of
 * the salary template (all of them when the template lists none) that the employee has no own amount for, by the job,
 * location, type … of the new hire at the start date */
const xNeAll=r=>{const I=Object.assign({},xItems(r.allow)),C={};
 /* the server works the amounts out (they are kept encrypted): the same rule as the payroll */
 if(r.__crit){Object.keys(r.__crit).forEach(k=>{if(!+I[k]&&+r.__crit[k]){I[k]=+r.__crit[k];C[k]='Salary by Criteria'}});return {I,C}}
 if(typeof critAt37!=='function')return {I,C};
 const d=[r.tanggal_bergabung||'',r.tanggal_awal||''].sort().pop()||TODAY,t=refFind('/template_gaji',r.salary_tpl),items=t?tplItems(t):[];
 [...new Set((DB['/kriteria_gaji']||[]).map(h=>h.kode))].forEach(k=>{if(!k||+I[k]||(items.length&&!items.includes(k)))return;const c=critAt37(r,k,d);if(c&&c.amt){I[k]=c.amt;C[k]=c.how}});return {I,C}};
ACT.xnesal=id=>{const r=rowOf(NEW,id);if(!r)return;const X=xNeAll(r),I=X.I,ded=k=>(refFind('/komponen_gaji',k)||{}).iod==='Deduction';
 const L_=Object.keys(I).filter(k=>+I[k]).sort((a,b)=>(BASIC.includes(b)-BASIC.includes(a))||a.localeCompare(b)),tot=L_.reduce((t,k)=>t+(ded(k)?-1:1)*(+I[k]||0),0);
 S.modal={k:'info',t:'Salary · '+esc(r.nama||''),w:640,b:'<div class="mut small">'+esc(r.nik_manual||'New employee')+' · join '+esc(dfmt(r.tanggal_bergabung||''))+' · '+esc(nmOf('/posisi',r.kode_posisi)||'')+' · '+esc(tLab(NEW,r.status==='Open'?'In Progress':r.status))+'</div>'+
  kv37([['Salary Template',r.salary_tpl?(r.salary_tpl+(nmOf('/template_gaji',r.salary_tpl)&&nmOf('/template_gaji',r.salary_tpl)!==r.salary_tpl?' · '+nmOf('/template_gaji',r.salary_tpl):'')):'—']])+
  xTable([['Code'],['Salary Component'],['Amount / month',1]],L_.map(k=>'<tr><td class="mut">'+esc(k)+'</td><td>'+esc((BASIC.includes(k)?'Basic Salary':nmOf('/komponen_gaji',k))||k)+(ded(k)?' <span class="mut small">(deduction)</span>':'')+(X.C[k]?'<div class="mut small">by criteria: '+esc(X.C[k])+'</div>':'')+'</td><td class="r">'+xAmt(+I[k])+'</td></tr>'))+
  '<div class="row jb" style="margin-top:12px"><b>Total</b><b>'+xAmt(tot)+'</b></div>'};render()};

/* ===== 'Not saved' when a menu is opened (the user, 03-12-2026): a screen of port 3100 that fills its own lists while it
 * is drawn (defaults, derived fields) is not a change of the user. A save that happens while the screen is drawn takes
 * the data as it is; a save after a click of the user is still checked. Data read from the server is never a change. */
let XDRAW=0;
const _render48d=render;render=function(){XDRAW++;try{return _render48d.apply(this,arguments)}finally{XDRAW--}};
const _save48d=save;save=function(){if(SRV.ready&&!SRV.busy&&XDRAW>0){Object.keys(DB).filter(SRVWATCH).forEach(srvKeep);Object.keys(SRV.xs).forEach(n=>{if(DB.__x&&DB.__x[n])SRV.xs[n]=JSON.stringify(DB.__x[n])});return}return _save48d.apply(this,arguments)};
/* the Module Overview of every module (a page of links to its menus) shows on port 3200 too (the user, 03-12-2026) */
Object.keys(CFG).filter(r=>CFG[r]&&CFG[r].t==='mhome').forEach(r=>{if(!SRVX[r])SRVX[r]=x=>V.mhome(x)});
/* ===== PCN: the salary change in its own column, and a filter "Only with salary change" (the user, 03-12-2026: not
 * mixed with the other changes). The summary shows the PCN changes only. ===== */
if(TRX[XPCN]){const _sumP2=TRX[XPCN].sum;TRX[XPCN].sum=r=>String(_sumP2(r)).replace(/ · Salary change [\s\S]*$/,'')}
const _trxRows48s=trxRows;trxRows=function(route){const R=_trxRows48s.apply(this,arguments);return route===XPCN&&pst(route).salOnly?R.filter(r=>xSkOf(r)):R};
const _vtrx48c=V.trx;V.trx=route=>{let h=_vtrx48c(route);if(route!==XPCN||typeof h!=='string'||pst(route).det!=null)return h;const P=pst(route);
 /* the Salary button of the summary moves to the new column */
 h=h.replace(/<button class="btn sm" data-act="xpcnsal" data-id="\d+" style="margin:0 6px 4px 0">[\s\S]*?<\/button>/g,'');
 h=h.replace(/<th>Summary<\/th>/,'<th>Summary</th><th>Salary Change</th>');
 h=h.replace(/(<tr class="clk" data-act="trxopen" data-r="\/employee_movement" data-id="(\d+)">[\s\S]*?min-width:240px;max-width:420px" class="small">[\s\S]*?<\/td>)/g,(m,a,id)=>{const r=rowOf(XPCN,id),s=r&&xSkOf(r);
  return a+'<td class="small" style="min-width:150px">'+(s?'<button class="btn sm" data-act="xpcnsal" data-id="'+id+'">'+ic('wallet',14)+' Salary</button><div class="mut" style="margin-top:4px">'+esc(s.no_surat||'')+' · '+esc(tLab(SKR,s.status==='Open'?'In Progress':s.status))+'</div>':'<span class="mut">—</span>')+'</td>'});
 /* the filter next to the search */
 return h.replace(/(<input id="pq" data-r="\/employee_movement"[^>]*><\/div>)/,'$1<label class="row small" style="gap:6px;margin-left:6px;white-space:nowrap"><input type="checkbox" data-chg="xpcnsalonly"'+(P.salOnly?' checked':'')+'> Only with salary change</label>')};
CHG.xpcnsalonly=el=>{const P=pst(XPCN);P.salOnly=el.checked;P.pg=1;render()};
/* ===== Salary before → after with Rp and % (the user, 03-12-2026): in the PCN list (Salary Change column), at the bottom
 * of the PCN detail; New Employee shows its salary in its own column and at the bottom of its detail. The salary
 * now is the salary in force today (basic and individual items). ===== */
const xDedK=k=>(refFind('/komponen_gaji',k)||{}).iod==='Deduction';
function xInc(r){const s=xSkOf(r),cur=typeof xSalOf==='function'?xSalOf(r.nik,TODAY):null;if(!s||!cur)return null;const I=xItems(s.sk_items),C=cur.items||{};
 const rows=[['I01','Basic Salary',+cur.basic||0,s.upah_baru!==''&&s.upah_baru!=null?+s.upah_baru:+cur.basic||0]].concat(Object.keys(Object.assign({},C,I)).filter(k=>!BASIC.includes(k)).map(k=>[k,nmOf('/komponen_gaji',k)||k,+C[k]||0,k in I?+I[k]:+C[k]||0]));
 const tot=i=>rows.reduce((t,x)=>t+(xDedK(x[0])?-1:1)*x[i],0),now=tot(2),aft=tot(3);return {s,rows,now,aft,diff:aft-now,pct:now?(aft-now)/now*100:0}}
const xPctT=v=>(v>0?'+':'')+v.toLocaleString('id-ID',{maximumFractionDigits:1})+'%',xRpT=v=>(v>0?'+':v<0?'−':'')+'Rp '+Math.abs(Math.round(v)).toLocaleString('id-ID');
const xIncTable=x=>xTable([['Code'],['Salary Component'],['Before',1],['After',1],['Change',1]],x.rows.filter(y=>y[2]||y[3]).map(y=>'<tr><td class="mut">'+esc(y[0])+'</td><td>'+esc(y[1])+'</td><td class="r">'+xAmt(y[2])+'</td><td class="r">'+(y[3]!==y[2]?'<b>'+xAmt(y[3])+'</b>':xAmt(y[3]))+'</td><td class="r small">'+(y[3]!==y[2]?esc(xRpT(y[3]-y[2]))+(y[2]?'<br><span class="mut">'+esc(xPctT((y[3]-y[2])/y[2]*100))+'</span>':''):'<span class="mut">—</span>')+'</td></tr>'))+
 '<div class="row jb" style="margin-top:10px"><b>Total fixed pay</b><span>'+xAmt(x.now)+' → <b>'+xAmt(x.aft)+'</b> <span class="chip">'+esc(xRpT(x.diff))+' ('+esc(xPctT(x.pct))+')</span></span></div>';
/* PCN list: the change in Rp and %; the salary is read once for the list */
/* (the salary of every employee, 452 KB, is not read for the list any more: xInc below reads the package of the rows on the page, 09-12-2026) */
const _vtrx48i=V.trx;V.trx=route=>{let h=_vtrx48i(route);if(route!==XPCN||typeof h!=='string')return h;
 return h.replace(/(<button class="btn sm" data-act="xpcnsal" data-id="(\d+)">[\s\S]*?<\/button><div class="mut" style="margin-top:4px">)([\s\S]*?)(<\/div>)/g,(m,a,id,b,z)=>{const r=rowOf(XPCN,id),x=r&&xInc(r);
  return (x?'<b>'+esc(xRpT(x.diff))+'</b> <span class="mut">('+esc(xPctT(x.pct))+')</span><br>':'')+a+b+'<br>'+(['Open','Approved'].includes(x&&x.s.status)?'approved and posted with this PCN':'')+z})};
/* PCN and New Employee detail: the salary at the bottom */
const _trxDetail48=trxDetail;trxDetail=function(route,r){let h=_trxDetail48.apply(this,arguments);if(typeof h!=='string')return h;
 if(route===XPCN){const x=xInc(r);if(xSkOf(r))h+='<section class="card" style="padding:16px;margin-top:12px"><div class="pch">'+ic('wallet',16)+' Salary change '+esc(xSkOf(r).no_surat||'')+' · '+esc(tLab(SKR,xSkOf(r).status==='Open'?'In Progress':xSkOf(r).status))+'</div>'+(x?xIncTable(x)+'<p class="mut small" style="margin:8px 0 0">Approving or posting this PCN also approves or posts this salary change.</p>':'<p class="mut small">Loading the salary in force…</p>')+'</section>'}
 if(route===NEW){const I=xNeAll(r).I,L_=Object.keys(I).filter(k=>+I[k]);if(L_.length){const tot=L_.reduce((t,k)=>t+(xDedK(k)?-1:1)*(+I[k]||0),0);
  h+='<section class="card" style="padding:16px;margin-top:12px"><div class="pch">'+ic('wallet',16)+' Salary · '+esc(r.salary_tpl||'no template')+'</div>'+xTable([['Code'],['Salary Component'],['Amount / month',1]],L_.sort((a,b)=>(BASIC.includes(b)-BASIC.includes(a))||a.localeCompare(b)).map(k=>'<tr><td class="mut">'+esc(k)+'</td><td>'+esc((BASIC.includes(k)?'Basic Salary':nmOf('/komponen_gaji',k))||k)+'</td><td class="r">'+xAmt(+I[k])+'</td></tr>'))+'<div class="row jb" style="margin-top:10px"><b>Total fixed pay</b><b>'+xAmt(tot)+'</b></div><p class="mut small" style="margin:8px 0 0">The salary is posted with the new employee.</p></section>'}}
 return h};
/* New Employee list: the salary in its own column (not in the summary) */
if(TRX[NEW]){const _sumN2=TRX[NEW].sum;TRX[NEW].sum=r=>String(_sumN2(r)).replace(/ · Salary: [\s\S]*$/,'').replace(/^Salary: [\s\S]*$/,'')}
const _vtrx48ne=V.trx;V.trx=route=>{let h=_vtrx48ne(route);if(route!==NEW||typeof h!=='string'||pst(route).det!=null)return h;
 h=h.replace(/<button class="btn sm" data-act="xnesal" data-id="\d+" style="margin:0 6px 4px 0">[\s\S]*?<\/button>/g,'');
 /* the Salary column right after the Summary, as its cells (the user, 14-12-2026) */
 h=/<th>Summary(\s*[▲▼])?<\/th>/.test(h)?h.replace(/(<th>Summary(\s*[▲▼])?<\/th>)/,'$1<th>Salary</th>'):h.replace(/<th>Status<\/th>/,'<th>Salary</th><th>Status</th>');
 return h.replace(/(<tr class="clk" data-act="trxopen" data-r="\/new_employee" data-id="(\d+)">[\s\S]*?min-width:240px;max-width:420px" class="small">[\s\S]*?<\/td>)/g,(m,a,id)=>{const r=rowOf(NEW,id),I=r?xNeAll(r).I:{},L_=Object.keys(I).filter(k=>+I[k]);
  const tot=L_.reduce((t,k)=>t+(xDedK(k)?-1:1)*(+I[k]||0),0);return a+'<td class="small" style="min-width:150px">'+(L_.length?'<button class="btn sm" data-act="xnesal" data-id="'+id+'">'+ic('wallet',14)+' Salary</button>':'<span class="mut">—</span>')+'</td>'})};
/* the zoom of the page and of the forms stays after a refresh (the user, 03-12-2026) */
try{const z=+window.localStorage.getItem('hris-srv-zoom'),o=+window.localStorage.getItem('hris-srv-ozoom');if(z)ZOOM=z;if(o&&typeof OZOOM!=='undefined')OZOOM=o}catch(e){}
const _zoom48=ACT.zoom;ACT.zoom=(id,b)=>{_zoom48(id,b);try{window.localStorage.setItem('hris-srv-zoom',ZOOM);if(typeof OZOOM!=='undefined')window.localStorage.setItem('hris-srv-ozoom',OZOOM)}catch(e){}};
/* PCN columns (the user, 03-12-2026): no Contract Start (HRIS works it out); Extension (months) and Contract End for a
 * contract extension, either or both; Acting (months) when the employment type becomes Acting (it starts on the
 * effective date) */
(function(){const c=CFG[XPCN];if(!c)return;const fix=F=>{const L_=F.filter(f=>f.k!=='kontrak_mulai'&&f.k!=='acting_bulan'),i=L_.findIndex(f=>f.k==='kontrak_selesai'),a=pform('Acting (months)#acting_bulan:num')[0];L_.splice(i<0?L_.length:i+1,0,a);return L_};
 c.F=fix(c.F);if(c.upF)c.upF=fix(c.upF);c._D=null})();
/* the zoom (second try, the user, 03-12-2026): the start of a session reads the zoom again for the user; read it back
 * after that, and keep it after every screen (also the keyboard Ctrl + / Ctrl −) */
const _zLoad48=zLoad;zLoad=function(){_zLoad48.apply(this,arguments);try{const z=+window.localStorage.getItem('hris-srv-zoom'),o=+window.localStorage.getItem('hris-srv-ozoom');if(z)ZOOM=z;if(o&&typeof OZOOM!=='undefined')OZOOM=o}catch(e){}};zLoad();
const _render48z=render;render=function(){const x=_render48z.apply(this,arguments);try{if(SRV.ready){window.localStorage.setItem('hris-srv-zoom',ZOOM);if(typeof OZOOM!=='undefined')window.localStorage.setItem('hris-srv-ozoom',OZOOM)}}catch(e){}return x};
/* PCN and New Employee lists: the Created column shows the date it was made (the user, 03-12-2026) */
const _vtrx48d=V.trx;V.trx=route=>{let h=_vtrx48d(route);if(![XPCN,NEW].includes(route)||typeof h!=='string'||pst(route).det!=null)return h;
 return h.replace(/<th>Created(\s*[▲▼])?<\/th>/,(m,a)=>'<th>Created by / date'+(a||'')+'</th>')};
/* Before = the whole salary package of the month (individual, by criteria such as the location allowance, by schedule
 * such as the acting allowance), read from the server; After = Before with the items of the salary decision. An item
 * the decision sets to 0 (the acting allowance that ends) shows 0. (the user, 03-12-2026) */
const XPK3={};
function xPkg3(nik,per){const k=nik+'|'+per;if(XPK3[k])return XPK3[k];XPK3[k]={st:'wait'};const e=(DB[SRVPDC]||[]).find(x=>String(x.nik)===String(nik));
 if(!e||!e.id){XPK3[k]={st:'err'};return XPK3[k]}
 sapi('GET','employees/'+e.id+'/salary-package?period='+per).then(d=>{XPK3[k]={st:'ok',d}},()=>{XPK3[k]={st:'err'}}).then(()=>{if(S.v===XPCN)render()});return XPK3[k]}
xInc=function(r){const s=xSkOf(r);if(!s)return null;const p=xPkg3(r.nik,String(r.tanggal_efektif).slice(0,7));if(p.st!=='ok')return null;const d=p.d,I=xItems(s.sk_items),C=Object.assign({},d.items||{});
 const rows=[['I01','Basic Salary',+d.basic||0,s.upah_baru!==''&&s.upah_baru!=null?+s.upah_baru:+d.basic||0]].concat(Object.keys(Object.assign({},C,I)).filter(k=>!BASIC.includes(k)).map(k=>[k,nmOf('/komponen_gaji',k)||k,+C[k]||0,k in I?+I[k]:+C[k]||0]));
 const tot=i=>rows.reduce((t,x)=>t+(xDedK(x[0])?-1:1)*x[i],0),now=tot(2),aft=tot(3);return {s,rows,now,aft,diff:aft-now,pct:now?(aft-now)/now*100:0}};
const _go48k=go;go=function(r){if(r===XPCN)Object.keys(XPK3).forEach(k=>delete XPK3[k]);return _go48k.apply(this,arguments)};
/* After = the package worked out with the job after the PCN (items by criteria follow the new location, level …), with the
 * basic salary and the items of the salary decision on top (the user, 03-12-2026) */
const xAfterQ=r=>[['company','after_company'],['location','after_location'],['payroll_location','after_payroll_location'],['department','after_department'],['title','after'],['level','after_level'],['type','after_type']].filter(([,f])=>r[f]).map(([k,f])=>'&after%5B'+k+'%5D='+encodeURIComponent(r[f])).join('');
function xPkgAfter(r){const per=String(r.tanggal_efektif).slice(0,7),q=xAfterQ(r),k=r.nik+'|'+per+'|'+q;if(XPK3[k])return XPK3[k];XPK3[k]={st:'wait'};const e=(DB[SRVPDC]||[]).find(x=>String(x.nik)===String(r.nik));
 if(!e||!e.id){XPK3[k]={st:'err'};return XPK3[k]}
 sapi('GET','employees/'+e.id+'/salary-package?period='+per+q).then(d=>{XPK3[k]={st:'ok',d}},()=>{XPK3[k]={st:'err'}}).then(()=>{if(S.v===XPCN)render()});return XPK3[k]}
xInc=function(r){const s=xSkOf(r);if(!s)return null;const per=String(r.tanggal_efektif).slice(0,7),b=xPkg3(r.nik,per),a=xPkgAfter(r);if(b.st!=='ok'||a.st!=='ok')return null;
 const B=b.d.items||{},A=a.d.items||{},I=xItems(s.sk_items);
 const rows=[['I01','Basic Salary',+b.d.basic||0,s.upah_baru!==''&&s.upah_baru!=null?+s.upah_baru:+a.d.basic||0]].concat(Object.keys(Object.assign({},B,A,I)).filter(k=>!BASIC.includes(k)).map(k=>[k,nmOf('/komponen_gaji',k)||k,+B[k]||0,k in I?+I[k]:+A[k]||0]));
 const tot=i=>rows.reduce((t,x)=>t+(xDedK(x[0])?-1:1)*x[i],0),now=tot(2),aft=tot(3);return {s,rows,now,aft,diff:aft-now,pct:now?(aft-now)/now*100:0}};
/* the Salary button of the PCN list shows the same before → after as the detail */
ACT.xpcnsal=id=>{const r=rowOf(XPCN,id),s=r&&xSkOf(r);if(!s)return;const show=()=>{const x=xInc(r),e=(DB[SRVPDC]||[]).find(y=>String(y.nik)===String(r.nik))||{};
  S.modal={k:'info',t:'Salary change · '+esc(e.nama||r.nama||''),w:760,b:'<div class="mut small">'+esc(r.nik)+' · effective '+esc(dfmt(r.tanggal_efektif))+' · '+esc(s.no_surat||'')+' ('+esc(tLab(SKR,s.status==='Open'?'In Progress':s.status))+')</div>'+(x?xIncTable(x):'<p class="mut">Loading the salary…</p>')+'<p class="mut small" style="margin:8px 0 0">Items by criteria in After follow the job after this PCN. Approving or posting this PCN also approves or posts this salary change.</p>'};render()};
 show();const t=setInterval(()=>{if(xInc(r)||!S.modal){clearInterval(t);if(S.modal&&S.modal.k==='info')show()}},400);setTimeout(()=>clearInterval(t),15000)};
/* PCN form, contract extension: the months OR the contract end date (either, or both); HRIS works out the start
 * (the user, 03-12-2026) */
const _inp48c=inp;inp=function(f,v,err){const isP=S.drawer&&S.drawer.r===XPCN&&!S.modal&&f&&/^kontrak_(bulan|selesai)$/.test(f.k);if(!isP)return _inp48c.apply(this,arguments);
 const cur=drawerCur(),t=typeof pcnT37==='function'?pcnT37(cur.tipe_pcn):{};if(t.r_contract!=='Yes')return _inp48c.apply(this,arguments);
 if(f.k==='kontrak_bulan')return String(_inp48c.apply(this,arguments)).replace(/\s*<span class="req">\*<\/span>/,'').replace('Extension (months)','Extension (months) <span class="mut small" style="font-weight:500">or fill the Contract End</span>');
 const n=+cur.kontrak_bulan||0,auto=n&&cur.tanggal_efektif?dAdd(mAdd(cur.tanggal_efektif,n),-1):'';
 return '<label class="lbl" for="f_kontrak_selesai"><span>Contract End <span class="mut small" style="font-weight:500">or fill the months</span></span><input id="f_kontrak_selesai" name="kontrak_selesai" type="date" value="'+esc(v||'')+'"'+(err?' aria-invalid="true"':'')+'>'+(err?'<span class="err">'+esc(err)+'</span>':!v&&auto?'<span class="mut small">With '+n+' month(s) from the Effective Date: ends on '+esc(dfmt(auto))+'</span>':'')+'</label>'};

/* ===== the status filter shows how many records each status has (the user, 03-12-2026) =====
 * one small read per list (counts=1, limit=1), with the period filter of the list; a status with records stands out */
const XCNT={};
const xCntLoad=route=>{const P=pst(route),d1=route===NEW?'':P.d1||'',d2=route===NEW?'':P.d2||'',k=[d1,d2].join('|');
 const url=route===NEW?'new-employees?counts=1&limit=1':'transactions?counts=1&limit=1&type='+encodeURIComponent(route)+(d1?'&date_from='+d1:'')+(d2?'&date_to='+d2:'');
 return sapi('GET',url).then(d=>{XCNT[route]={k,c:d.counts||{}};if(S.v===route&&!S.drawer)render()}).catch(()=>{})};
const _srvLoad48c=srvLoad;srvLoad=function(route){const p=_srvLoad48c.apply(this,arguments);if(SRV.types[route]&&p&&p.then)p.then(()=>xCntLoad(route));return p};
const _page48c=page;page=function(){const h=_page48c.apply(this,arguments),r=S.v;if(typeof h!=='string'||!SRV.ready||!SRV.types[r]||!XCNT[r])return h;
 const c=XCNT[r].c,n=k=>+(c[k]||0),N={Todo:n('Open')+n('Approved'),All:Object.keys(c).reduce((a,k)=>a+n(k),0),Open:n('Open'),Approved:n('Approved'),Posted:n('Posted'),Closed:n('Canceled')};
 return h.replace(/(<select data-chg="trxst"[^>]*>)([\s\S]*?)(<\/select>)/,(m,a,body,b)=>a+body.replace(/<option value="(\w+)"([^>]*)>([^<]*?)(?: \(\d+\))?<\/option>/g,(o,k,at,l)=>N[k]==null?o:'<option value="'+k+'"'+at+'>'+l+' ('+N[k]+')</option>')+b)};
/* Individual Salary Changes form: the items by criteria come from the server, because the amounts of Salary by
 * Criteria are encrypted and the page cannot work them out (the user, 03-12-2026: they showed Rp 0). */
const SKCRIT={};
const _critAt37s=critAt37;critAt37=function(e,code,d){if(!SRV.ready||!e||!e.nik)return _critAt37s.apply(this,arguments);
 const k=e.nik+'|'+d,c=SKCRIT[k];if(c&&c.__err&&Date.now()-c.__err>15000)delete SKCRIT[k];
 if(SKCRIT[k]===undefined){SKCRIT[k]=null;sapi('GET','payroll/criteria?employee_no='+encodeURIComponent(e.nik)+'&date='+encodeURIComponent(d)).then(x=>{SKCRIT[k]=(x&&x.items)||{};SKCRIT[k].__new=(x&&x.new)||{}}).catch(()=>{SKCRIT[k]={__err:Date.now()}}).then(()=>{
   const D=S.drawer;if(!D||D.r!==SKR||!document.getElementById('f_sk_items'))return;const st=D.vals&&D.vals.__status;D.vals=readForm();if(st&&!D.vals.__status)D.vals.__status=st;render()})}
 if(!SKCRIT[k])return {amt:0,how:'loading…'};
 if(SKCRIT[k].__err)return {amt:0,how:'could not be read from the server'};return SKCRIT[k][code]!=null?{amt:+SKCRIT[k][code],how:'Salary by Criteria'}:null};
/* the new salary of an item by criteria reads the job from the effective date (after the PCN); the current one the job before */
function critNew37(e,code,d){if(!SRV.ready||!e||!e.nik)return null;const c=SKCRIT[e.nik+'|'+d];if(!c||c.__err||!c.__new)return null;
 return c.__new[code]!=null?{amt:+c.__new[code],how:'Salary by Criteria (new job)'}:{amt:0,how:'no Salary by Criteria for the new job'}}
/* ===== Save as Draft on the server port (the user, 03/04-12-2026) =====
 * A draft is kept on the server (encrypted), not in one browser: it stays after the handover, and everyone who may edit
 * the same menu can go on with it, within the employees they may see. The status filter "Drafts" lists them. Save sends
 * the draft to the server as a record (In Progress) and removes the draft; Delete removes drafts. */
const XDR={};
const xIsDraft=id=>String(id||'').startsWith('draft-');
const xDraftId=id=>+String(id).slice(6);
const xDraftRow=(r,d)=>{const x={};applyVals(CFG[r],x,d.data||{});return Object.assign(x,{id:'draft-'+d.id,status:'Draft',created_at:srvTime(d.created_at),updated_at:srvTime(d.updated_at),created_by:d.created_by_name||'',updated_by:d.updated_by_name||'',__draft:1})};
XPST.Draft=['Draft'];
const _srvLoad48d=srvLoad;srvLoad=async function(route){if(!SRV.types[route]||(pst(route).ttab||'Todo')!=='Draft')return _srvLoad48d.apply(this,arguments);
 try{const L=await sapi('GET','drafts?route='+encodeURIComponent(route));XDR[route]=L;DB[route]=L.map(d=>xDraftRow(route,d));delete SRV.err[route]}catch(e){SRV.err[route]=e.message;DB[route]=[]}
 srvKeep(route);XPKEY[route]=xPKey(route);SRV.loaded[route]=1;SRV.lastLoad[route]=Date.now()};
const _page48d=page;page=function(){const h=_page48d.apply(this,arguments),r=S.v;if(!SRV.ready||!SRV.types[r]||typeof h!=='string')return h;const cur=pst(r).ttab||'Todo';
 return h.replace(/(<select data-chg="trxst"[^>]*>[\s\S]*?)(<\/select>)/,(m,a,b)=>a.replace(/<option value="Draft"[^>]*>[^<]*<\/option>/,'')+'<option value="Draft"'+(cur==='Draft'?' selected':'')+'>Drafts'+(cur==='Draft'?' ('+(XDR[r]||[]).length+')':'')+'</option>'+b)};
const _drsave48=ACT.drsave;ACT.drsave=function(){const D=S.drawer;if(!D||!SRV.ready||!SRV.types[D.r])return _drsave48.apply(this,arguments);if(SRV.busy)return;
 const v=readForm();delete v.__status;const r=D.r,id=xIsDraft(D.id)?xDraftId(D.id):null;
 srvWork('Saving the draft on the server…',async()=>{try{await sapi('POST','drafts',Object.assign({route:r,data:v},id?{id}:{}))}catch(e){return ()=>srvInfo('The draft was not saved',[e.message])}
  if(typeof adClear==='function')adClear(r);pst(r).ttab='Draft';await srvLoad(r);return ()=>{S.drawer=null;S.modal=null;render();toast('Saved as draft on the server. Status "Drafts" lists it for everyone with this menu; Save sends it as a record.')}}).then(f=>f&&f())};
/* saving a draft adds it on the server as a record; the draft is removed once that worked */
const _doSave48d=doSave;doSave=function(){const D=S.drawer;if(!D||!xIsDraft(D.id))return _doSave48d.apply(this,arguments);
 const r=D.r,id=D.id;D.id=null;_doSave48d.apply(this,arguments);
 const done=()=>{if(SRV.busy)return setTimeout(done,300);if(!S.drawer||S.drawer!==D){sapi('DELETE','drafts/'+xDraftId(id)).catch(()=>{}).then(()=>{if((pst(r).ttab||'')==='Draft')srvLoad(r).then(()=>render())})}else D.id=id};setTimeout(done,300)};
/* Delete removes drafts (records on the server are not deleted) */
const _delok48d=ACT.delok;ACT.delok=function(){const ids=((S.modal&&S.modal.ctx)||[]).map(String),r=S.v;if(SRV.types[r]&&ids.length&&ids.every(xIsDraft)){S.modal=null;
 srvWork('Deleting…',async()=>{const bad=[];for(const i of ids){try{await sapi('DELETE','drafts/'+xDraftId(i))}catch(e){bad.push(e.message)}}await srvLoad(r);
  return ()=>{pst(r).sel=new Set();render();toast((ids.length-bad.length)+' draft(s) deleted.',bad.length?'err':undefined);if(bad.length)srvInfo('Some drafts were not deleted',bad)}}).then(f=>f&&f());return}return _delok48d.apply(this,arguments)};

/* ---------- Salary Change upload: sheet Salary Items, as the Salary Items of the form (the user, 09-12-2026) ----------
 * One row per Individual salary item (not the basic salary: that is the column New Basic Salary of sheet Upload). The rows of
 * one employee and effective date become the Salary Items of the row of sheet Upload with that employee and date. The items
 * are the ones the form lets you type (Individual, and the performance allowance items of Payroll Policy: xpItemOk). */
const XSKS='Salary Items',XSKH=['Employee (Employee ID) (*)','Effective Date (dd-mm-yyyy) (*)','Salary Component (Code) (*)','New Amount (number) (*)'];
let XSKIT=null;
const _upTpl48s=upTemplate;upTemplate=function(route){if(route!==SKR)return _upTpl48s.apply(this,arguments);const xb=xlsxBuild;
 xlsxBuild=function(sheets){sheets.splice(1,0,{name:XSKS,rows:[XSKH],opt:{head:1,freeze:1,textCols:[0,1,2],widths:[24,26,26,20]}});const cl=sheets.find(x=>x.name==='Code list');
  if(cl){cl.rows.push(['Sheet '+XSKS+': one row per salary item; the items of one employee and effective date belong to the row of sheet Upload with the same employee and date. The basic salary is the column New Basic Salary of sheet Upload.','',''],['','','']);
   cl.opt.bold.push(cl.rows.length);cl.rows.push(['Salary Component (Code)','Code','Name']);refRows('/komponen_gaji').filter(k=>k.aktif!=='Inactive'&&!BASIC.includes(k.kode)&&!xpItemOk(k.kode)).forEach(k=>cl.rows.push(['',k.kode,k.nama||'']));cl.rows.push(['','',''])}
  return xb.apply(this,arguments)};try{return _upTpl48s.apply(this,arguments)}finally{xlsxBuild=xb}};
/* the sheet is read before the rows of sheet Upload are checked; a problem in it stops the whole file */
function xskRead(book){const A=book&&book[XSKS];if(!A||A.length<2)return {g:{}};const h=Array.from(A[0]).map(cellS),bad=[],g={};
 if(XSKH.some((x,i)=>upMk(h[i])!==upMk(x)))return {fatal:'Sheet '+XSKS+': the columns do not match the template. Download the Template again.'};
 A.slice(1).forEach((r,i)=>{const a=Array.from(r),v=j=>cellS(a[j]),rn=r.rn||i+2;if(!a.some(x=>cellS(x)!==''))return;const p=[],d=upDate(a[1]),k=v(2).toUpperCase(),raw=a[3];
  const n=raw&&typeof raw==='object'?raw.num:+(typeof moneyPaste==='function'?moneyPaste(v(3)):v(3));
  if(!v(0))p.push('Employee is empty');if(!d)p.push('Effective Date “'+v(1)+'” is not dd-mm-yyyy');
  if(!k)p.push('Salary Component is empty');else if(BASIC.includes(k))p.push(k+' is the basic salary: use the column New Basic Salary of sheet Upload');else{const e=xpItemOk(k);if(e)p.push('Salary Component '+k+' '+e)}
  if(v(3)===''||!(n>=0)||/[a-z]/i.test(v(3)))p.push('New Amount “'+v(3)+'” is not a number');
  if(p.length){bad.push('Sheet '+XSKS+' row '+rn+': '+p.join('; '));return}
  const key=v(0)+'|'+d,G=g[key]||(g[key]={rows:[],items:{}});if(k in G.items){bad.push('Sheet '+XSKS+' row '+rn+': '+k+' is entered twice for this employee and date');return}G.items[k]=n;G.rows.push(rn)});
 return bad.length?{fatal:bad.slice(0,10).join(' · ')+(bad.length>10?' · … and '+(bad.length-10)+' more':'')}:{g}}
{const c=CFG[SKR];if(c){const n0=c.upNorm;c.upNorm=o=>{const E=n0?n0(o)||{}:{};const G=XSKIT&&XSKIT[o.nik+'|'+o.tanggal_efektif];if(G){G.used=1;o.sk_items=JSON.stringify(G.items)}return E}}}
const _rvList48=rvList;rvList=function(route,rows,book){if(route!==SKR)return _rvList48.apply(this,arguments);const X=xskRead(book);if(X.fatal)return {fatal:X.fatal};
 XSKIT=X.g;try{const R=_rvList48.apply(this,arguments);if(R.fatal)return R;
  const left=Object.keys(XSKIT).filter(k=>!XSKIT[k].used);if(left.length)return {fatal:'Sheet '+XSKS+' row '+XSKIT[left[0]].rows.join(', ')+': there is no row in sheet Upload with Employee '+left[0].split('|')[0]+' and Effective Date '+dmy(left[0].split('|')[1])+(left.length>1?' (and '+(left.length-1)+' more).':'.')};
  if(R.rev&&R.rev.sheets)R.rev.sheets=R.rev.sheets.map(x=>x.s===XSKS?{s:XSKS,n:Object.values(XSKIT).reduce((a,G)=>a+G.rows.length,0)}:x);return R}finally{XSKIT=null}};
/* "Save as draft" in the dialog "Leave this form?" (closing a form with changes) saves on the server too, as the button
   Save as Draft of the form; before, it kept the draft only on the screen and showed "Not saved" (the user, 10-12-2026) */
const _drsavem48=ACT.drsavem;ACT.drsavem=function(){const M=S.modal,D=S.drawer;if(!M||!D||!SRV.ready||!SRV.types[D.r])return _drsavem48.apply(this,arguments);if(SRV.busy)return;
 const v=Object.assign({},M.vals||{});delete v.__status;const r=D.r,id=xIsDraft(D.id)?xDraftId(D.id):null;S.modal=null;
 srvWork('Saving the draft on the server…',async()=>{try{await sapi('POST','drafts',Object.assign({route:r,data:v},id?{id}:{}))}catch(e){return ()=>srvInfo('The draft was not saved',[e.message])}
  if(typeof adClear==='function')adClear(r);pst(r).ttab='Draft';await srvLoad(r);return ()=>{S.drawer=null;render();toast('Saved as draft on the server. Status "Drafts" lists it for everyone with this menu; Save sends it as a record.')}}).then(f=>f&&f())};
