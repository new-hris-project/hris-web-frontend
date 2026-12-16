/* ===== Salary by Schedule list (the user, 16-12-2026) =====
 * No period bar and no month filter: the list reads from the server, paged,
 * all records (All types, sorted by Employee ID; the Type narrows to one salary item) filtered by
 *  - Employee Status: Active (default) / Inactive / All (the employee's employment status today),
 *  - Schedule Status: Active (default) / Not active / All. Active = posted, started (start <= today) and not ended (no end
 *    or end >= today); Not active = every other record (ended, not started yet, or not posted) (the user, 16-12-2026),
 *  - Record Status: All / In Progress / Approved / Posted / Cancelled, with the number of each status for the other filters,
 *  - the search (employee ID, name or number).
 * The Type list comes from the server: the items the records use and the active items "Items by Schedule", active items
 * first in the order of the item codes of the master, then the inactive ones. The drafts keep their own list (Record
 * Status "Drafts"). */
const SBS201='/salary_by_schedule',SBX201={items:null,key:'',total:0,counts:{},err:'',busy:null};
const sbOn201=()=>!!(SRV.ready&&S.auth&&SRV.types[SBS201]&&(pst(SBS201).ttab||'All')!=='Draft');
const sbItems201=()=>{const L=SBX201.items||[];return L.filter(x=>x.status==='Active').concat(L.filter(x=>x.status!=='Active'))};
function sbState201(){const P=pst(SBS201),L=sbItems201();
 if(P.sbEmp===undefined)P.sbEmp='Active';if(P.sbSch===undefined)P.sbSch='active';if(P.sbRec===undefined)P.sbRec='';
 if(P.sbItem===undefined||(P.sbItem!=='*'&&!L.some(x=>x.code===P.sbItem)))P.sbItem='*';
 /* the shared list filters stay empty on this screen: no period, month or client type filter */
 P.d1='';P.d2='';P.per='';P.typ='';delete P._d1;delete P._d2;P.ttab='All';P.__viewed=1;return P}
function sbQuery201(){const P=pst(SBS201),q=(P.q||'').trim();
 return (P.sbItem&&P.sbItem!=='*'?'&item_code='+encodeURIComponent(P.sbItem):'')+(P.sbEmp?'&employee_status='+P.sbEmp:'')+(P.sbSch?'&schedule_status='+P.sbSch:'')+
  (P.sbRec?'&status='+P.sbRec:'')+(q?'&search='+encodeURIComponent(q):'')+'&sort=employee_no:asc,transaction_date:desc'}
const sbKey201=()=>{const P=pst(SBS201);return [sbQuery201(),P.pg||1,pgSize(SBS201)].join('#')};
async function sbFetch201(){const P=pst(SBS201),first=!SBX201.items;if(first){const d=await sapi('GET','transactions?type='+encodeURIComponent(SBS201)+'&items=1&limit=1');SBX201.items=d.items||[]}
 sbState201();const ps=pgSize(SBS201),path=pg=>'transactions?with_data=1&counts=1&type='+encodeURIComponent(SBS201)+sbQuery201()+'&page='+pg+'&limit='+ps;
 let pg=P.pg||1,d=await sapi('GET',path(pg));const last=Math.max(1,Math.ceil((+d.total||0)/ps));if(pg>last){P.pg=pg=last;d=await sapi('GET',path(pg))}
 DB[SBS201]=(d.rows||[]).map(x=>srvTrx(SBS201,x));srvKeep(SBS201);SBX201.key=sbKey201();SBX201.total=+d.total||0;SBX201.counts=d.counts||{};SBX201.err='';
 /* the shared paged list and its loaders see this read as theirs and do not read again */
 XPKEY[SBS201]=xPKey(SBS201);if(typeof xpKey2==='function')XP2[SBS201]={key:xpKey2(SBS201),total:SBX201.total,counts:SBX201.counts}}
function sbLoad201(){if(SBX201.busy)return SBX201.busy;
 return SBX201.busy=(async()=>{try{await sbFetch201();delete SRV.err[SBS201]}catch(e){SBX201.err=e.message||'The list could not be read.';SBX201.key=sbKey201()}
  finally{SRV.loaded[SBS201]=1;SRV.lastLoad[SBS201]=Date.now();SBX201.busy=null}})()}
const _srvLoad201=srvLoad;srvLoad=function(route){if(route===SBS201&&sbOn201())return sbLoad201();return _srvLoad201.apply(this,arguments)};
const sbToday201=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const sbActive201=r=>{const t=sbToday201();return r.status==='Posted'&&!!r.tanggal_awal&&r.tanggal_awal<=t&&(!r.tanggal_akhir||r.tanggal_akhir>=t)};
const sbSel201=(k,lab,cur,opts)=>'<label class="row small" style="gap:6px"><b>'+lab+'</b><select data-chg="sbf201" data-k="'+k+'" aria-label="'+lab+'" style="width:auto;height:36px">'+
 opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(cur)===o[0]?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select></label>';
const _vtrx201=V.trx;V.trx=route=>{const P=pst(route);if(route!==SBS201||P.det!=null||P.mass||!sbOn201())return _vtrx201(route);
 if(!SBX201.items||SBX201.key!==sbKey201()){clearTimeout(SBX201.t);SBX201.t=setTimeout(()=>{if(S.v===SBS201&&(!SBX201.items||SBX201.key!==sbKey201()))sbLoad201().then(()=>{if(S.v===SBS201)render()})},SBX201.items?250:0);if(!SBX201.items)return srvWait(SBS201)}
 sbState201();P.sel=P.sel instanceof Set?P.sel:new Set();
 const old=_vtrx201(route),i=old.indexOf('<div class="card tbar"'),j=old.indexOf('<div class="card" style="overflow:hidden');
 const head=i>0?old.slice(0,i):j>0?old.slice(0,j):ph(en(CFG[route].ti),CFG[route].su,'');
 const T=TRX[route],c=SBX201.counts,n=k=>+(c[k]||0),all=Object.keys(c).reduce((a,k)=>a+n(k),0),R=DB[route]||[],busy=!!SBX201.busy||SBX201.key!==sbKey201();
 const items=[['*','All types']].concat(sbItems201().map(x=>[x.code,x.name+' ('+x.code+')'+(x.status==='Active'?'':' - inactive item')]));
 const recs=[['','All statuses ('+all+')'],['Open',tLab(route,'In Progress')+' ('+n('Open')+')'],['Approved','Approved ('+n('Approved')+')'],['Posted',tLab(route,'Posted')+' ('+n('Posted')+')'],['Canceled','Cancelled / Rejected ('+n('Canceled')+')'],['Draft','Drafts']];
 const selN=[...P.sel].filter(id=>R.some(r=>String(r.id)===id)).length,acts=[['Approve','check',{p:1}],['Post','send',{p:1,lab:tLab(route,'Post')}],['Unapprove','undo',{}],['Unpost','undo',{}],['Cancel','ban',{d:1}],['Delete','trash',{d:1}]];
 const bar='<div class="card tbar" style="gap:12px;margin-bottom:12px;flex-wrap:wrap">'+sbSel201('sbItem','Type',P.sbItem,items)+
  sbSel201('sbEmp','Employee Status',P.sbEmp,[['Active','Active'],['Inactive','Inactive'],['','All']])+
  sbSel201('sbSch','Schedule Status',P.sbSch,[['active','Active'],['inactive','Not active'],['','All']])+
  sbSel201('sbRec','Record Status',P.sbRec,recs)+
  (P.sbItem!=='*'||P.sbEmp!=='Active'||P.sbSch!=='active'||P.sbRec||(P.q||'')?'<button class="btn sm" data-act="sbclr201" type="button">Clear</button>':'')+
  '<span class="mut small" style="flex-basis:100%">Schedule Active = posted, started and not ended today ('+esc(dfmt(sbToday201()))+'). Not active = ended, not started yet or not posted.</span></div>';
 const tb='<div class="tbar"><div class="row" style="gap:10px;flex-wrap:wrap"><div class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" placeholder="Search employee ID, name or number…" value="'+esc(P.q||'')+'" aria-label="Search"></div></div>'+
  '<div class="row" style="gap:8px">'+(selN?'<span class="small mut">'+selN+' selected</span>'+acts.map(a=>B((a[2].lab||a[0]),'trxbulk',Object.assign({sm:1,i:a[1],id:a[0],r:route},a[2]))).join(''):'')+'</div></div>';
 const rows=R.map(r=>{const w=T.who(r),on=sbActive201(r);return '<tr class="clk" data-act="trxopen" data-r="'+route+'" data-id="'+r.id+'"><td onclick="event.stopPropagation()"><input type="checkbox" data-chg="trxsel" data-r="'+route+'" data-id="'+r.id+'"'+(P.sel.has(String(r.id))?' checked':'')+' aria-label="Select '+esc(T.no(r))+'"></td>'+
  '<td><b style="font-weight:600">'+esc(T.no(r))+'</b></td><td><b style="font-weight:600">'+esc(w[0]||'')+'</b><br><span class="mut small">'+esc(w[1]||'')+'</span></td><td>'+esc(T.type(r)||r.kode_komponen_gaji||'')+'</td><td>'+esc(dfmt(r.tanggal_awal))+'</td><td>'+esc(r.tanggal_akhir?dfmt(r.tanggal_akhir):'open')+'</td>'+
  '<td style="white-space:normal;min-width:200px" class="small">'+esc(T.sum(r))+'</td><td><span class="chip '+(on?'c-ok':'c-ba')+'"><i></i>'+(on?'Active':'Not active')+'</span></td><td>'+tChip(r.status,route)+'</td><td class="small mut">'+esc(r.created_by||'')+'<br>'+esc(dfmt(String(r.created_at||'').slice(0,10)))+'</td><td>'+ic('right',16)+'</td></tr>'}).join('');
 const tot=SBX201.total,pz=pgSize(route),pages=Math.max(1,Math.ceil(tot/pz)),cur=Math.min(P.pg||1,pages),s0=(cur-1)*pz;
 let pb='<button data-act="trxpg" data-r="'+route+'" data-id="'+(cur-1)+'" aria-label="Previous page"'+(cur<=1?' disabled':'')+'>‹</button>';
 for(let k=1;k<=pages;k++){if(pages>7&&k>1&&k<pages&&Math.abs(k-cur)>1){if(k===2||k===pages-1)pb+='<span style="padding:0 4px">…</span>';continue}
  pb+='<button class="'+(k===cur?'on':'')+'" data-act="trxpg" data-r="'+route+'" data-id="'+k+'"'+(k===cur?' aria-current="page"':'')+'>'+k+'</button>'}
 pb+='<button data-act="trxpg" data-r="'+route+'" data-id="'+(cur+1)+'" aria-label="Next page"'+(cur>=pages?' disabled':'')+'>›</button>';
 const pager='<div class="pg"><span class="mut small row" style="gap:14px">'+pgSel(route)+'<span>'+(tot?'Showing '+(s0+1).toLocaleString('id-ID')+'–'+Math.min(s0+pz,tot).toLocaleString('id-ID')+' of '+tot.toLocaleString('id-ID'):'0 data')+'</span>'+
  (busy&&!SBX201.err?'<span role="status" class="chip">Loading…</span>':'')+(SBX201.err?'<span class="chip" role="alert">'+esc(SBX201.err)+'</span>':'')+'</span><div class="pb">'+pb+'</div></div>';
 return head+bar+'<div class="card" style="overflow:hidden;margin-top:4px">'+tb+'<div class="tw"><table><thead><tr><th style="width:1%"><input type="checkbox" data-chg="trxall" data-r="'+route+'" aria-label="Select all"></th><th>No.</th><th>Employee</th><th>Type</th><th>Start</th><th>End</th><th>Summary</th><th>Schedule</th><th>Status</th><th>Created</th><th style="width:1%"></th></tr></thead><tbody>'+
  (rows||'<tr><td colspan="11" class="empty">'+(busy?'Loading…':'No record for these filters.')+'</td></tr>')+'</tbody></table></div>'+pager+'</div>'};
CHG.sbf201=el=>{const P=pst(SBS201),k=el.dataset.k;if(k==='sbRec'&&el.value==='Draft'){P.ttab='Draft';P.pg=1;render();return}P[k]=el.value;P.pg=1;P.sel=new Set();render()};
ACT.sbclr201=()=>{const P=pst(SBS201);P.sbItem='*';P.sbEmp='Active';P.sbSch='active';P.sbRec='';P.q='';P.pg=1;render()};
/* the drafts list: going back to a status of the server shows this list again */
const _trxst201=CHG.trxst;CHG.trxst=el=>{if(el.dataset.r===SBS201&&el.value!=='Draft'){const P=pst(SBS201);P.ttab='All';P.sbRec=({All:'',Todo:'',Closed:'Canceled'})[el.value]??el.value;P.pg=1;render();return}return _trxst201(el)};
/* Export: every record of these filters, read when it is clicked */
const _trxexp201=ACT.trxexp;ACT.trxexp=async(id,b)=>{if(b.dataset.r!==SBS201||!sbOn201())return _trxexp201(id,b);
 await srvWork('Reading every record of the filter…',async()=>{const all=(await srvAll('transactions?with_data=1&type='+encodeURIComponent(SBS201)+sbQuery201())).map(x=>srvTrx(SBS201,x)),T=TRX[SBS201];
  offerCsv('Salary by Schedule',toCsv(['No.','Employee ID','Name','Item Code','Type','Start','End','Interval (months)','Amount per Period','Schedule','Status'],
   all.map(r=>[T.no(r),r.nik,r.nama_lengkap,r.kode_komponen_gaji,T.type(r),r.tanggal_awal,r.tanggal_akhir||'',r.interval_per_periode,r.upah_per_periode,sbActive201(r)?'Active':'Not active',tStat(r.status,SBS201)])))})};
/* The Salary by Schedule form names the item and where it belongs, as the server does (the user, 16-12-2026: "Biaya hidup
 * tetap dari SK"). Only on this screen: Individual Salary Changes uses the same check with its own messages. */
{const _rb=riBlock37;riBlock37=function(code,nik){const x=_rb.apply(this,arguments);
 const here=(S.drawer&&S.drawer.r===SBS201)||(!S.drawer&&S.v===SBS201);if(!x||!here||!code)return x;const m=refFind('/komponen_gaji',code);if(!m||String(code)===String(prPol().tp))return x;
 const nm=nmOf('/komponen_gaji',code)+' ('+code+')',h=(DB['/kriteria_gaji']||[]).find(k=>k.kode===code)||{};
 if(m.metode==='Items by Criteria'&&h.dari_sk==='Yes'&&h.jadwal!=='Yes')return nm+' is paid by criteria with the amount from Individual Salary Changes (SK), not by schedule.';
 if(m.metode==='Items by Criteria'&&h.jadwal==='Yes')return nm+' is paid by schedule from its Salary by Criteria (criteria and interval): HRIS makes the schedule from the PCN or the new employee, not by hand.';
 if(m.metode==='Items by Criteria')return nm+' is an item by criteria: its amount comes from Salary by Criteria, not by schedule.';return x}}
