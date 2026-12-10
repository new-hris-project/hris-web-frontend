/* ===== Search Employee reads only what the screen shows (the user, 09-12-2026: "yang ditampilkan per page") =====
 * Before: opening Search Employee read the family, education, ID cards, job experience, history, salary history and every
 * posted PCN of ALL employees (8 MB for 4,184 people), again at every visit; the browser grew to several GB.
 * Now:
 *  - opening reads only the attributes for the criteria (gender, religion, birth date …); the education of everybody is
 *    read only when a criterion uses it (Education Level, Education Grade);
 *  - a standard report (POH, Job Title, …, Raw Data) shows a page of employees and reads the details of those employees only;
 *  - Save to Excel reads the employees of the search in parts of 200 when it is clicked. */
const XSDP={done:new Set(),term:{},wait:null,err:'',edu:false};
const XSDSEC=Object.keys(XPSM).join(',')+',other_status',XSDPZ=200;
/* Facecard always shows the education (UAT 10-12-2026: it was empty after the faster start) */
const xSedNeedEdu=()=>{if(S.v==='/rpt_facecard')return true;const A=(pst('/search_employee').attrs)||{};return !!(A.pendidikan||A.edu)};
/* the details of a list of employees, as the old loader put them into the profile of each employee */
function xSedApply(d,niks,pcn,trm){const set=new Set(niks),M=XPSM;
 (DB[SRVPDC]||[]).forEach(e=>{if(!set.has(e.nik))return;if((d.poh||{})[e.nik])e.poh=d.poh[e.nik];const X=pmX(e.nik);
  Object.keys(M).forEach(s=>{X[M[s]]=(((d.details||{})[s]||{})[e.nik]||[]).map(z=>Object.assign({},z))});
  X.ostat=xMig(X.ostat).concat((((d.details||{}).other_status||{})[e.nik]||[]).map(z=>Object.assign({},z)));
  xHist(X,e,d.profiles);if(pcn)xJobPcn(X,e,pcn);XSDP.term[e.nik]=(trm||[]).filter(t=>String(t.nik)===String(e.nik));
  if(SRV.xs[e.nik]!==undefined)SRV.xs[e.nik]=JSON.stringify(X);XSDP.done.add(e.nik)});srvKeep(SRVPDC)}
async function xSedRead(niks){const need=niks.filter(n=>!XSDP.done.has(n));
 for(let i=0;i<need.length;i+=XSDPZ){const part=need.slice(i,i+XSDPZ),q=encodeURIComponent(part.join(','));
  const d=await sapi('GET','employees/details?sections='+XSDSEC+'&profiles=jobh,ostat,salary&employee='+q);
  const pcn=(await srvAll('transactions?with_data=1&status=Posted&type=%2Femployee_movement&employee_no='+q)).map(x=>srvTrx('/employee_movement',x));
  const trm=(await srvAll('transactions?with_data=1&status=Posted&type=%2Femployee_termination&employee_no='+q)).map(x=>srvTrx('/employee_termination',x));
  xSedApply(d,part,pcn,trm)}}
/* opening: the attributes only (and the education when a criterion needs it) */
xSedLoad=function(){const edu=xSedNeedEdu();if(XSED.st==='ok'&&edu&&!XSDP.edu)XSED.st='';if(XSED.st)return XSED.st==='ok';XSED.st='wait';
 sapi('GET','employees/details?more=1'+(edu?'&sections=education':'')).then(d=>{(DB[SRVPDC]||[]).forEach(e=>{if((d.poh||{})[e.nik])e.poh=d.poh[e.nik];if(d.more&&d.more[e.nik])xMore(e,d.more[e.nik]);
   if(edu)pmX(e.nik).education=(((d.details||{}).education||{})[e.nik]||[]).map(z=>Object.assign({},z))});if(edu)XSDP.edu=true;srvKeep(SRVPDC);XSED.st='ok'},
  er=>{XSED.st='err';XSED.err=er.message}).then(()=>{if(S.v==='/search_employee'||S.v==='/terminated_employee')render()});return false};
/* a new visit reads the details again (they may have changed) */
const _go101=go;go=function(r){if(r==='/search_employee'||r==='/terminated_employee'){XSDP.done.clear();XSDP.term={};XSDP.edu=false}return _go101.apply(this,arguments)};
/* the termination of a report row: the posted termination of that employee, read with the page */
const _termRow101=termRow;termRow=function(e){const L=XSDP.term[e.nik];if(!L)return _termRow101.apply(this,arguments);return L.filter(t=>t.status==='Posted').sort((a,b)=>a.tanggal_efektif<b.tanggal_efektif?1:-1)[0]||null};
/* the employees of the search, in the order of the list */
const xSedEmps=P=>{const res=seRun(Object.assign({},P,{mode:'Employee'})),N=new Set(res.rows.map(r=>r.__nik));return EMP().filter(e=>N.has(e.nik))};
seStdRows=function(P,std,E){E=E||xSedEmps(P);const out=[];E.forEach(e=>std.rows(e).forEach(r=>out.push(r)));return {rows:out,emps:E.length}};
seStdCard=function(P,std){if(!SRV.ready)return '';if(!xSedLoad())return '<div class="card" style="margin-top:16px;padding:16px"><span class="mut" role="status">Loading…</span></div>';
 const E=xSedEmps(P),pgP=pst('/search_employee#std'),pz=pgSize('/search_employee#std'),pages=Math.max(1,Math.ceil(E.length/pz));pgP.pg=Math.min(Math.max(1,+pgP.pg||1),pages);
 const s0=(pgP.pg-1)*pz,PE=E.slice(s0,s0+pz),miss=PE.filter(e=>!XSDP.done.has(e.nik)).map(e=>e.nik);
 if(miss.length&&!XSDP.wait){XSDP.err='';XSDP.wait=xSedRead(miss).catch(e=>{XSDP.err=e.message}).then(()=>{XSDP.wait=null;if(S.v==='/search_employee')render()})}
 const head='<div class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap"><b>'+esc(std.name)+'</b><span class="chip">'+E.length+' employee(s)</span>'+(P.useAsat?'<span class="chip c-in">As at '+esc(dmy31(P.asat))+'</span>':'')+'</div><div class="row" style="gap:8px">'+B('Close report','sestdx',{sm:1,i:'x'})+B('Save to Excel','seexp',{sm:1,p:1,i:'dl',dis:!E.length})+'</div></div>';
 const R=miss.length?null:seStdRows(P,std,PE);
 const body=XSDP.err?'<div class="banner" role="alert" style="margin:12px 16px">'+esc(XSDP.err)+'</div>':!R?'<p class="mut" role="status" style="padding:16px">Loading the employees of this page…</p>':
  '<div class="tw"><table class="sa-t"><thead><tr><th>No.</th>'+std.cols.map(c=>'<th>'+esc(c[0])+'</th>').join('')+'</tr></thead><tbody>'+(R.rows.length?R.rows.map((r,i)=>'<tr><td>'+(i+1)+'</td>'+r.map((v,j)=>'<td>'+esc(std.cols[j][1]==='d'?dmy31(v):v)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+(std.cols.length+1)+'" class="mut">No data for the employees of this page.</td></tr>')+'</tbody></table></div>';
 const pager=E.length>pz||pgP.pg>1?'<div class="pg"><span class="mut small row" style="gap:14px">'+pgSel('/search_employee#std')+'Employees '+(E.length?s0+1:0)+'–'+Math.min(s0+pz,E.length)+' of '+E.length+'</span><div class="pb">'+B('Previous','sestdpg',{sm:1,id:pgP.pg-1,dis:pgP.pg<=1})+'<span class="mut small">Page '+pgP.pg+' of '+pages+'</span>'+B('Next','sestdpg',{sm:1,id:pgP.pg+1,dis:pgP.pg>=pages})+'</div></div>':'';
 return head+body+pager+'<p class="mut small" style="margin:0;padding:8px 16px 12px">A page shows the rows of its employees. Employees follow the search options (Look in, As at date, Employee ID / Name and the criteria). Save to Excel takes every employee of the search.</p></div>'};
/* Save to Excel: every employee of the search, read in parts when it is clicked */
const _seexp101=ACT.seexp;ACT.seexp=async()=>{const P=pst('/search_employee'),std=P.std&&SESTD.find(t=>t.id===P.std);if(!std)return _seexp101();
 const E=xSedEmps(P);srvBusy('Reading '+E.length+' employee(s)…');try{await xSedRead(E.map(e=>e.nik))}catch(e){srvBusy();toast(e.message,'err');return}srvBusy();_seexp101()};
/* Facecard (UAT 10-12-2026): the job history and the job experience are read for the employee on screen and for the ticked
   employees before Print / Excel (the faster start reads no details of all employees any more) */
{const FC='/rpt_facecard',_v=V.rface;
 V.rface=function(route){const P=pst(FC),cur=P.cur;if(SRV.ready&&cur&&!XSDP.done.has(cur)&&!XSDP['fc'+cur]){XSDP['fc'+cur]=1;xSedRead([cur]).catch(()=>{}).then(()=>{delete XSDP['fc'+cur];if(S.v===FC)render()})}return _v.apply(this,arguments)};
 const wrap=a=>{const f=ACT[a];ACT[a]=async function(){const sel=(pst(FC).sel||[]).slice();if(SRV.ready&&sel.length){try{await xSedRead(sel)}catch(e){srvInfo('Facecard',[e.message||String(e)]);return}}return f.apply(this,arguments)}};
 wrap('fcprint');wrap('fcxl')}
