/* ===== Schedule Leave & Absence: the leave requests of ESS, and New Leave / Absence as Request Leave in mobile ESS (the user, 10-12-2026) =====
   Not a menu of its own (the user: "jangan buat menu baru", merged into Schedule Leave & Absence).
   - Tab "Leave requests" (first): the requests of all employees the user may see (data scope), from ESS, whose leave dates fall in
     the period: status, borrowed / unpaid days, who decided, attachments, and the numbers of Schedule Leave & Absence they became
     once approved (EssLeavePull / EssPermitPull). A request can be cancelled from here, as in mobile ESS.
   - Tab "Leave & absence records": the transactions of Schedule Leave & Absence, as before (Upload, Approve, Post ...).
   - New Leave / Absence: the form of mobile ESS (ScreenLeaveForm + ControllerLeaveForm), but HR picks the Applicant first. The
     request is made in ESS for that employee, so leave types, balance, borrowing, unpaid days, checks and messages are those of
     mobile ESS, and the leader approves it in ESS as always.
   API (hris-backend LeaveRequestController → api-employee-self-service hris/*): GET leave-request?from&to {rows, can},
   GET leave-request/employees?search, GET leave-request/{nik} (employee, types, summary, holidays, approver, requests, errors, can),
   POST leave-request/{nik} {kode_activity, date[], start_time, end_time, reason, image[] base64},
   POST leave-request/{nik}/cancel {id, kode_activity, type, reason}, GET leave-request/{nik}/file?path.
   Rights (User Group, menu Schedule Leave & Absence; any group can be given it, super admin sees all): the menu shows the requests,
   Add sends a new one, Edit cancels one (as Cancel of the transactions). Texts are those of the mobile app. */
{const LS='/leave_schedule',enc=encodeURIComponent,REASON_MAX=500,PER=25;
 if(CFG[LS])CFG[LS].su='Leave requests of the employees, as in mobile ESS: the leader approves them in ESS, then they become the leave and absence records here.';
 const L=()=>{const s=xp(LS);return s.lr||(s.lr={tab:'req',rows:null,can:{},busy:0,err:'',filter:0,q:'',pg:1,d1:'',d2:''})};
 const FILTERS=['All','Pending','Approved','Realized','Rejected','Canceled'];
 /* dates: the browser's day, as the phone's day in mobile ESS */
 const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const day0=()=>{const d=new Date();d.setHours(0,0,0,0);return d},addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
 const parse=s=>{const [y,m,d]=String(s||'').slice(0,10).split('-').map(Number);return y?new Date(y,m-1,d):null};
 /* ControllerLeaveForm: at most 14 days back and 30 days ahead of today; further for a long leave (days_ahead of the type, from ESS: hajj, maternity) */
 const firstDate=()=>addDays(day0(),-14),lastDate=()=>{const t=curType();return addDays(day0(),t&&t.ahead||30)};
 const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MOL=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const dd=(d,y)=>WD[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]+(y?' '+d.getFullYear():'');
 /* Format.dateRange of mobile */
 const range=list=>{const D=list.map(parse).filter(Boolean).sort((a,b)=>a-b);if(!D.length)return '-';const a=D[0],b=D[D.length-1];
  if(+a===+b)return dd(a,1);if(a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth())return WD[a.getDay()]+' '+a.getDate()+' – '+dd(b,1);
  return a.getFullYear()===b.getFullYear()?dd(a)+' – '+dd(b,1):dd(a,1)+' – '+dd(b,1)};
 const days=n=>n===1?'day':'days',nd=n=>n+' '+days(n);
 const hm=v=>String(v||'').slice(0,5);
 const yes=v=>v===true||v===1||v==='1';
 const int=v=>{const n=parseInt(v,10);return isNaN(n)?null:n};
 const dmy=s=>{const d=parse(s);return d?d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear():'-'};

 /* AppStatus.fromApi, for the leave statuses */
 const stKey=v=>{const s=String(v||'').toLowerCase().replace(/[\s_-]/g,'');if(!s)return 'unknown';const h=k=>s.includes(k);
  if(h('realiz'))return 'realized';if(h('cancel')&&h('request'))return 'cancel_requested';if(h('cancel'))return 'canceled';if(h('reject'))return 'rejected';
  if(h('approve')&&h('leader'))return 'approved_leader';if(h('approve'))return 'approved';if(h('pending')||h('waiting'))return 'pending';return 'unknown'};
 const stChip=v=>{const k=stKey(v),c={pending:'c-wa',cancel_requested:'c-wa',approved_leader:'c-in',approved:'c-ok',realized:'c-ok',rejected:'c-ba'}[k]||'';return '<span class="chip '+c+'"><i></i>'+esc(v||'-')+'</span>'};
 const sorted=x=>(x.date||[]).map(String).filter(Boolean).sort();
 const hourly=x=>!!(x.start_time&&x.end_time);
 /* ModelLeave.canRequestCancel: approved and not started; not an unpaid leave that is fully approved */
 const canRequestCancel=x=>{const k=stKey(x.status);if(k!=='approved'&&k!=='approved_leader')return false;if(k==='approved'&&(+x.unpaid_days||0)>0)return false;
  const f=parse(sorted(x)[0]);return !!f&&f>day0()};
 const cancelable=x=>stKey(x.status)==='pending';
 const duration=x=>{if(hourly(x)){const [a,b]=[hm(x.start_time),hm(x.end_time)].map(t=>{const [h,m]=t.split(':').map(Number);return h*60+m});const n=b-a;
   if(n>0){const h=Math.floor(n/60),m=n%60;return [h?h+' '+(h===1?'hour':'hours'):'',m?m+' min':''].filter(Boolean).join(' ')}}
  return nd((x.date||[]).length)};
 const kode=x=>String(x.kode_activity??x.activity_id??'');
 const who=x=>(x.nama||x.nik||'-');

 /* ---------- the list: the leave requests of all employees (ScreenLeaveHistory, for many employees) ---------- */
 /* the first period (U-19, 18-12-2026): days back to days ahead of today, set in Leave Policy › Leave Requests (14 and 30 when never saved) */
 POLDEF.lv.lr_back=14;POLDEF.lv.lr_ahead=30;
 /* A5-55: the days that decide whether the month of joining and of leaving counts for the annual leave days (read by Annual Leave Posting and ESS) */
 POLDEF.lv.entry_day=15;POLDEF.lv.resign_day=20;
 {const t=POLPAGES.find(x=>x.k==='lv').tabs;t.splice(1,0,{l:'Leave Requests',f:'Days back (first period shown)#lr_back:num|Days ahead (first period shown)#lr_ahead:num',use:'Schedule Leave & Absence › Leave requests'},
  {l:'Working Month',f:'Entry Date (join month counts up to this day)#entry_day:num|Resignation Date (last month counts from this day)#resign_day:num',use:'Annual Leave Posting, leave balance in mobile ESS'})}
 const firstPeriod=()=>{const t=day0(),p=pol('lv'),n=(v,d)=>v==null||v===''||isNaN(+v)?d:Math.round(+v),at=k=>iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+k));return [at(-n(p.lr_back,14)),at(n(p.lr_ahead,30))]};
 const load=async()=>{const R=L();if(!R.d1||!R.d2){/* not pst(LS): the records tab fills that with its own month */const [a,b]=firstPeriod();R.d1=R.d1||a;R.d2=R.d2||b}
  R.busy=1;R.err='';if(S.v===LS&&!S.drawer)render();
  try{const d=await sapi('GET','leave-request?from='+enc(R.d1)+'&to='+enc(R.d2));R.rows=d.rows||[];R.can=d.can||{}}
  catch(e){R.err=e.message||'The leave requests could not be read.';if(!R.rows)R.rows=[]}
  R.busy=0;if(S.v===LS&&!S.drawer)render()};
 ACT.lrtab=t=>{const R=L();R.tab=t==='rec'?'rec':'req';if(R.tab==='req'&&!R.rows)load();render()};
 CHG.lrd=el=>{const R=L();R[el.dataset.k]=el.value};
 ACT.lrview=()=>{const R=L();if(!R.d1||!R.d2){toast('Fill in the period first.','err');return}if(R.d2<R.d1){toast('The end of the period must be on or after its start.','err');return}R.pg=1;load()};
 ACT.lrflt=i=>{const R=L();R.filter=+i;R.pg=1;render()};
 SUB.lrsq=()=>{const q=document.querySelector('form[data-sub="lrsq"] [name=q]');const R=L();R.q=q?q.value.trim():'';R.pg=1;render()};
 ACT.lrpg=n=>{const R=L();R.pg=Math.max(1,R.pg+(+n));render()};
 const shown=()=>{const R=L(),f=FILTERS[R.filter||0],q=R.q.toLowerCase();
  return (R.rows||[]).filter(x=>(f==='All'||stKey(x.status)===stKey(f))&&(!q||[x.nama,x.nik,x.activity_name,x.department,x.reason].concat(x.hris||[]).some(v=>String(v||'').toLowerCase().includes(q))))};
 /* the footnote of _LeaveCard; the list does not carry the leader's name, so it says "the leader" */
 const footnote=x=>{const k=stKey(x.status);
  if(k==='rejected')return x.rejected_reason;if(k==='canceled')return x.canceled_reason;
  if(k==='cancel_requested')return 'Waiting for the leader to approve the cancellation';if(k==='pending')return 'Waiting for the leader';
  if(k==='approved_leader')return 'Waiting for unpaid leave approval';
  const c=parse(x.created_at);return c?'Requested '+c.getDate()+' '+MO[c.getMonth()]:null};
 const decided=x=>{const n=k=>String(x[k]||'').trim()||null,out=[];const l=n('approved_by_name'),f=n('approved_final_by_name');
  const a=[l,f&&f!==l?f+' (unpaid leave)':null].filter(Boolean);if(a.length)out.push(['Approved by',a.join(', then ')]);
  if(n('rejected_by_name'))out.push(['Rejected by',n('rejected_by_name')]);
  if(n('cancel_approved_by_name'))out.push(['Cancellation','Approved by '+n('cancel_approved_by_name')]);
  if(n('cancel_rejected_by_name'))out.push(['Cancellation','Rejected by '+n('cancel_rejected_by_name')]);return out};
 const canCancel=x=>!!(L().can||{}).cancel&&x.employment_status==='Active'&&(cancelable(x)||canRequestCancel(x));
 const rowHtml=x=>{const i=(L().rows||[]).indexOf(x),fn=footnote(x),extra=[(+x.borrowed_days||0)>0?nd(+x.borrowed_days)+' borrowed':'',(+x.unpaid_days||0)>0?nd(+x.unpaid_days)+' unpaid':''].filter(Boolean).join(' · ');
  return '<tr><td style="min-width:170px"><b>'+esc(who(x))+'</b><div class="mut small">'+esc(x.nik||'')+(x.department?' · '+esc(x.department):'')+(x.employment_status&&x.employment_status!=='Active'?' · '+esc(x.employment_status):'')+'</div></td>'+
   '<td style="min-width:170px"><button type="button" class="lr-link" style="font-weight:600;color:inherit;text-decoration:underline;text-underline-offset:3px" data-act="lrdet" data-id="'+i+'" title="Detail">'+esc(String(x.activity_name||'Leave').trim())+'</button><div class="mut small">'+esc(range(sorted(x)))+(hourly(x)?' · '+esc(hm(x.start_time))+' – '+esc(hm(x.end_time)):'')+'</div></td>'+
   '<td>'+esc(duration(x))+(extra?'<div class="mut small">'+esc(extra)+'</div>':'')+'</td>'+
   '<td style="min-width:150px">'+stChip(x.status)+(fn?'<div class="lr-foot">'+esc(fn)+'</div>':'')+(canCancel(x)?'<div style="margin-top:6px">'+B(canRequestCancel(x)?'Ask to cancel':'Cancel','lrcan',{sm:1,d:1,id:i})+'</div>':'')+'</td>'+
   '<td>'+((x.hris||[]).length?x.hris.map(n=>'<div class="small">'+esc(n)+'</div>').join(''):'<span class="mut small">—</span>')+'</td></tr>'};
 const CSS='<style>.lrq .lr-foot{font-size:12px;color:var(--mut,#667);margin-top:4px;white-space:normal;max-width:230px}'+
  '.lrq .lr-chips{display:flex;gap:6px;flex-wrap:wrap}.lrq .lr-chips button{border:1px solid var(--line,#d9dce6);background:var(--card,#fff);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer}.lrq .lr-chips button.on{background:#111827;color:#fff;border-color:#111827}.lrq .lr-chips b{font-weight:600;margin-left:4px;opacity:.7}'+
  '.lr-kv{display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:13px;margin:0}.lr-kv dt{color:var(--mut,#667)}.lr-kv dd{margin:0}'+
  '.lr-link{background:none;border:0;padding:0;color:#2563eb;font:inherit;font-size:13px;cursor:pointer;margin-right:10px}</style>';
 const tabs=()=>{const R=L(),n=R.rows?R.rows.length:null;
  return '<div class="tabs" role="tablist" style="margin-bottom:14px">'+[['req','Leave requests'+(n!=null?'<span class="n">'+n+'</span>':'')],['rec','Leave & absence records']].map(([k,l])=>'<button type="button" role="tab" class="'+(R.tab===k?'on':'')+'" aria-selected="'+(R.tab===k)+'" data-act="lrtab" data-id="'+k+'">'+l+'</button>').join('')+'</div>'};
 const reqView=()=>{const R=L(),list=shown(),pages=Math.max(1,Math.ceil(list.length/PER));R.pg=Math.min(R.pg,pages);const part=list.slice((R.pg-1)*PER,R.pg*PER),all=R.rows||[];
  const count=f=>f==='All'?all.length:all.filter(x=>stKey(x.status)===stKey(f)).length;
  const period='<div class="card tbar" style="gap:10px;margin-bottom:12px;flex-wrap:wrap"><b class="small">Period</b><label class="row small" style="gap:6px">From<input type="date" data-chg="lrd" data-k="d1" value="'+esc(R.d1)+'" style="width:150px"></label>'+
   '<label class="row small" style="gap:6px">To<input type="date" data-chg="lrd" data-k="d2" value="'+esc(R.d2)+'" style="width:150px"></label>'+B('View','lrview',{p:1,sm:1})+'<span class="mut small">by leave date</span></div>';
  const head='<div class="tbar" style="flex-wrap:wrap;gap:10px"><form data-sub="lrsq" class="sin" style="margin:0"><input name="q" type="search" placeholder="Search employee, leave…" value="'+esc(R.q)+'" aria-label="Search leave requests"></form>'+
   '<div class="lr-chips" role="tablist">'+FILTERS.map((l,i)=>'<button type="button" role="tab" aria-selected="'+((R.filter||0)===i)+'" class="'+((R.filter||0)===i?'on':'')+'" data-act="lrflt" data-id="'+i+'">'+l+'<b>'+count(l)+'</b></button>').join('')+'</div></div>';
  const empty=R.busy&&!R.rows?'Reading the leave requests…':(R.filter||0)===0&&!R.q?'No leave request in this period.':'Nothing here.';
  const table='<div class="tw"><table><thead><tr><th>Employee</th><th>Leave</th><th>Duration</th><th>Status</th><th>In HRIS</th></tr></thead><tbody>'+
   (part.length?part.map(rowHtml).join(''):'<tr><td colspan="5" class="empty">'+esc(empty)+'</td></tr>')+'</tbody></table></div>';
  const pager='<div class="pg"><span class="mut small">'+list.length+' request'+(list.length===1?'':'s')+(R.busy?' · reading…':'')+'</span><span class="row" style="gap:6px">'+B('‹','lrpg',{sm:1,id:-1,dis:R.pg<=1})+'<span class="small">'+R.pg+' / '+pages+'</span>'+B('›','lrpg',{sm:1,id:1,dis:R.pg>=pages})+'</span></div>';
  return CSS+'<div class="lrq">'+tabs()+(R.err?'<div class="err" role="alert" style="margin-bottom:10px">'+esc(R.err)+'</div>':'')+period+
   '<div class="card" style="overflow:hidden'+(R.busy?';opacity:.65':'')+'">'+head+table+pager+'</div>'+
   '<p class="mut small" style="margin-top:10px">Click a leave for its detail. A request made here or in mobile ESS waits for the leader in ESS; once approved it becomes a leave and absence record (column In HRIS).</p></div>'};

 /* Detail of one request (the card of mobile ESS) */
 ACT.lrdet=i=>{const x=(L().rows||[])[+i];if(!x)return;openModal({k:'lrdet',x})};
 {const _m111=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='lrdet')return _m111.apply(this,arguments);const x=M.x,k=stKey(x.status),fn=footnote(x),i=(L().rows||[]).indexOf(x);
  const kv=[['Employee',who(x)+' ('+(x.nik||'-')+')'],['Department',x.department||'-'],['Leave',String(x.activity_name||'Leave').trim()],['Dates',sorted(x).map(dmy).join(', ')||'-']];
  if(hourly(x))kv.push(['Time',hm(x.start_time)+' – '+hm(x.end_time)]);
  kv.push(['Duration',duration(x)]);
  if((+x.borrowed_days||0)>0)kv.push(['Debt',nd(+x.borrowed_days)+' borrowed from next year']);
  if((+x.unpaid_days||0)>0)kv.push(['Unpaid',nd(+x.unpaid_days)+' deducted from salary']);
  kv.push(['Reason',x.reason||'-']);decided(x).forEach(z=>kv.push(z));
  if(k==='cancel_requested')kv.push(['Cancel reason',x.cancel_request_reason||'-']);
  if(x.cancel_rejected_by_name&&k!=='cancel_requested')kv.push(['Leader note',x.cancel_rejected_reason||'-']);
  kv.push(['Requested',x.created_at?dmy(x.created_at):'-'],['In HRIS',(x.hris||[]).join(', ')||'Not yet (taken once approved)']);
  const files=(x.image||[]).map((p,j)=>'<button type="button" class="lr-link" data-act="lrfile" data-id="'+i+'|'+j+'">File '+(j+1)+'</button>').join('');
  return CSS+'<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(560px,100%)"><div class="mh"><div class="row" style="gap:10px;justify-content:space-between"><h2 style="font-size:18px;font-weight:700" id="mdt">Leave request</h2>'+stChip(x.status)+'</div>'+
   (fn?'<p class="mut small" style="margin:6px 0 0">'+esc(fn)+'</p>':'')+'<dl class="lr-kv" style="margin-top:14px">'+kv.map(([a,b])=>'<dt>'+esc(a)+'</dt><dd>'+esc(b??'-')+'</dd>').join('')+(files?'<dt>Attachment</dt><dd>'+files+'</dd>':'')+'</dl></div>'+
   '<div class="mf">'+(canCancel(x)?B(canRequestCancel(x)?'Request cancellation':'Cancel request','lrcan',{d:1,id:i}):'')+B('Close','mclose')+'</div></div></div>'}}

 /* attachments: downloaded through HRIS (only files of that employee's requests) */
 ACT.lrfile=id=>{const [i,j]=String(id).split('|').map(Number),x=(L().rows||[])[i],p=x&&(x.image||[])[j];if(!p)return;
  srvWork('Opening…',async()=>{let r;try{r=await fetch('/hris-api/leave-request/'+enc(x.nik)+'/file?path='+enc(p),{credentials:'same-origin',cache:'no-store',redirect:'error'})}catch(e){toast('HRIS cannot be reached. Check the HRIS server, then try again.','err');return}
   const cd=r.headers.get('Content-Disposition')||'';if(!r.ok||!/attachment/i.test(cd)){let m='The file could not be opened.';try{m=(await r.json()).message||m}catch(e){}toast(esc(m),'err');return}
   const name=(cd.match(/filename="?([^";]+)"?/i)||[])[1]||'attachment',b=await r.blob(),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)})};

 /* Cancel request (pending) / Request cancellation (approved, not started): ReasonDialog.cancel, then the question of mobile ESS */
 ACT.lrcan=i=>{const x=(L().rows||[])[+i];if(!x)return;const ap=canRequestCancel(x);
  openModal({k:'pmf',t:ap?'Ask to cancel this leave?':'Cancel this leave request?',sub:esc([who(x),String(x.activity_name||'').trim(),range(sorted(x))].filter(Boolean).join(' · ')),fs:'Reason for cancelling#reason:area',act:'lrcanok',ok:'Cancel request',no:'Keep request',d:1,i:'x',w:520,ctx:{x,ap}})};
 PMOK.lrcanok_v=o=>{const t=String(o.reason||'').trim();return !t?{reason:'Cancel reason is required'}:t.length>REASON_MAX?{reason:'At most '+REASON_MAX+' characters'}:{}};
 PMOK.lrcanok=(o,M)=>{const {x,ap}=M.ctx,reason=String(o.reason).trim();S.modal=null;
  recAsk({t:ap?'Ask to cancel this leave?':'Cancel this leave request?',d:1,ok:ap?'Send request':'Cancel request',cancel:'Keep leave',
   msg:esc(ap?'This leave is already approved, so the leader has to approve the cancellation. It stays approved until then.':"The leader is told the request was cancelled and the employee's leave balance returns. This cannot be undone."),
   go:()=>srvWork(ap?'Sending cancellation request...':'Canceling leave...',async()=>{
    try{const d=await sapi('POST','leave-request/'+enc(x.nik)+'/cancel',{id:String(x.id),kode_activity:kode(x),type:x.type,reason});toast(esc(d.message||'Leave request cancelled'))}
    catch(e){toast(esc(e.message||'Failed to cancel leave'),'err')}
    load()})})};

 /* ---------- New Leave / Absence: the form of mobile ESS, Applicant first (ScreenLeaveForm + ControllerLeaveForm) ---------- */
 let FM=null;
 const types=()=>((FM&&FM.data||{}).types||[]).map(t=>({id:String(t.kode??t.id??''),name:String(t.nama||'').trim(),maxDay:int(t.max_day),needTime:yes(t.is_izin_time),usesBalance:yes(t.is_plafon_cuti),
  maxBorrow:int(t.max_cuti_pinjam)||0,needsAttachment:t.is_attachment==null?String(t.nama||'').trim().toLowerCase()==='sakit':yes(t.is_attachment),
  isUnpaid:yes(t.is_cuti_tidak_dibayar),canUnpaid:t.can_unpaid_leave!==false,noLeader:t.superior_missing===true,ahead:int(t.days_ahead)}));
 const curType=()=>FM&&types().find(t=>t.id===FM.type)||null;
 /* DashboardLeave: available = the remainder of the active periods (never below 0); a year = the newest period */
 const summ=()=>{const s=(FM&&FM.data||{}).summary;if(!s)return null;const per=s.periods||[];
  return {raw:s,available:per.length?per.reduce((a,p)=>a+Math.max(+p.remainder||0,0),0):Math.max(+s.remainder||0,0),yearly:per.length?+per[per.length-1].amount||0:+s.amount||0}};
 /* ControllerApprover: the leader(s), and the approver of unpaid days when it is not the leader */
 const appr=()=>(FM&&FM.data||{}).approver||null;
 const plabel=p=>(p.nama||p.nik||'-')+(p.jabatan?' ('+p.jabatan+')':'');
 const leader=()=>{const s=(appr()||{}).superiors||[];return s.length?s.map(plabel).join(' or '):"the employee's leader"};
 /* the unpaid-leave approvers (User Group right + data scope; one of them is enough); none when a superior is one of them */
 const unpaidAppr=()=>{const a=appr();if(!a)return null;const U=(a.unpaid_leave_approvers||(a.unpaid_leave_approver?[a.unpaid_leave_approver]:[]));
  if(!U.length||(a.superiors||[]).some(s=>U.some(u=>u.nik===s.nik)))return null;return U};
 const flow=unpaid=>{const u=unpaid?unpaidAppr():null;return ['Approved by '+leader()].concat(u?['then '+u.map(plabel).join(' or ')+' for the unpaid days']:[]).join(', ')+'.'};
 const fresh=()=>{const t=day0();return {nik:'',data:null,busy:0,err:'',type:'',dates:[],month:t.getFullYear()+'-'+pad(t.getMonth()+1),start:'',end:'',reason:'',images:[],E:{}}};
 const dirty=()=>!!FM&&!!(FM.nik||FM.type||FM.dates.length||FM.reason.trim()||FM.images.length);
 const openForm=()=>{FM=fresh();S.drawer={r:LS,id:null,lr:true};S.dd=null;render()};
 const _openDrawer111=openDrawer;openDrawer=function(r,id){if(r===LS&&!id&&SRV.ready&&S.auth)return openForm();return _openDrawer111.apply(this,arguments)};
 const closeForm=()=>{S.drawer=null;FM=null;render()};
 const _close111=ACT.close;ACT.close=function(){const D=S.drawer;if(D&&D.lr){if(dirty())return recAsk({t:'Discard this leave request?',ok:'Discard',cancel:'Keep editing',d:1,msg:esc('What was filled in is not sent to ESS.'),go:closeForm});return closeForm()}return _close111.apply(this,arguments)};
 const _closeTop111=closeTop;closeTop=function(){if(!S.modal&&S.drawer&&S.drawer.lr)return ACT.close();return _closeTop111.apply(this,arguments)};
 const pickEmployee=()=>recPick({t:'Choose employee',search:async q=>((await sapi('GET','leave-request/employees?search='+enc(q)))||[]).map(e=>[e.nik,e.nama+' ('+e.nik+')']),
  done:v=>{if(!FM)return;const nik=String(v);Object.assign(FM,fresh(),{nik,busy:1});render();
   sapi('GET','leave-request/'+enc(nik)).then(d=>{if(FM&&FM.nik===nik){FM.data=d;FM.err=''}}).catch(e=>{if(FM&&FM.nik===nik){FM.data=null;FM.err=e.message||'The leave of this employee could not be read.'}})
    .finally(()=>{if(FM&&FM.nik===nik){FM.busy=0;if(S.drawer&&S.drawer.lr)render()}})}});
 ACT.lremp=()=>pickEmployee();
 /* _typeCaption */
 const caption=t=>{if(t.needTime)return 'Pick start and end time instead of days';if(t.needsAttachment)return 'Attachment required';
  const s=summ(),maxD=n=>n===1?'Max 1 day':'Max '+n+' days';
  if(t.usesBalance)return [s?'Max '+s.yearly+' days a year':t.maxDay!=null?maxD(t.maxDay):null,s?s.available+' left':null].filter(Boolean).join(' · ');
  return t.maxDay?maxD(t.maxDay):''};
 CHG.lrtype=el=>{const t=types().find(x=>x.id===el.value);FM.type=el.value;FM.E.type=null;if(t&&!t.needTime){FM.start='';FM.end=''}
  // a type with a shorter limit: days beyond it are dropped and the calendar goes back to the last month allowed
  const b=lastDate();FM.dates=FM.dates.filter(s=>parse(s)<=b);if(parse(FM.month+'-01')>b)FM.month=iso(b).slice(0,7);render()};
 CHG.lrtime=el=>{FM[el.dataset.k]=el.value;FM.E.time=null;render()};
 RECINP.lrreason=el=>{FM.reason=el.value.slice(0,REASON_MAX);const c=document.getElementById('lr_rc');if(c)c.textContent=FM.reason.length+'/'+REASON_MAX;
  if(FM.E.reason&&FM.reason.trim()){FM.E.reason=null;const w=el.closest('.lr-f');if(w){w.classList.remove('lr-bad');const e=w.querySelector('.lr-e');if(e)e.remove()}}};
 const allowed=d=>d>=firstDate()&&d<=lastDate();
 ACT.lrday=s=>{const d=parse(s);if(!FM||!d||!allowed(d))return;const i=FM.dates.indexOf(s);if(i>=0)FM.dates.splice(i,1);else FM.dates.push(s);FM.dates.sort();FM.E.dates=null;render()};
 ACT.lrclr=()=>{FM.dates=[];render()};
 ACT.lrmon=n=>{const [y,m]=FM.month.split('-').map(Number),d=new Date(y,m-1+(+n),1),a=firstDate(),b=lastDate();
  if(new Date(d.getFullYear(),d.getMonth()+1,0)<a||d>b)return;FM.month=d.getFullYear()+'-'+pad(d.getMonth()+1);render()};
 const holidays=()=>((FM&&FM.data||{}).holidays||[]).filter(h=>h&&h.date);
 const calendar=()=>{const [y,m]=FM.month.split('-').map(Number),first=new Date(y,m-1,1),n=new Date(y,m,0).getDate(),a=firstDate(),b=lastDate(),t=iso(day0());
  const hol={};holidays().forEach(h=>{hol[String(h.date).slice(0,10)]=String(h.deskripsi||'Holiday').trim()});
  let cells=WD.map(w=>'<div class="wd">'+w.slice(0,2)+'</div>').join('')+'<div></div>'.repeat(first.getDay());
  for(let d=1;d<=n;d++){const s=y+'-'+pad(m)+'-'+pad(d),dt=new Date(y,m-1,d),ok=allowed(dt),sel=FM.dates.includes(s);
   cells+='<button type="button" data-act="lrday" data-id="'+s+'" class="'+[sel?'sel':'',s===t?'td':'',hol[s]?'hol':''].join(' ')+'"'+(ok?'':' disabled')+' aria-pressed="'+sel+'" title="'+esc(dd(dt,1)+(hol[s]?' · '+hol[s]:''))+'">'+d+'</button>'}
  const prevOk=new Date(y,m-1,0)>=a,nextOk=new Date(y,m,1)<=b;
  const monthHol=Object.keys(hol).filter(s=>s.startsWith(FM.month)).sort().map(s=>'<span><i></i>'+esc(hol[s])+' · '+(+s.slice(8))+' '+MO[m-1]+'</span>').join(' ');
  return '<div class="lr-cal"><div class="lr-ch">'+B('‹','lrmon',{sm:1,id:-1,dis:!prevOk})+'<b>'+MOL[m-1]+' '+y+'</b>'+B('›','lrmon',{sm:1,id:1,dis:!nextOk})+'</div><div class="lr-grid">'+cells+'</div>'+
   '<div class="lr-leg"><div style="display:flex;gap:12px;flex-wrap:wrap">'+monthHol+'</div>'+(FM.dates.length?'<button type="button" class="lr-link" data-act="lrclr">Clear</button>':'')+'</div></div>'};
 /* attachments: photos as in mobile ESS (a PDF is also accepted by ESS); at most 2 MB each */
 ACT.lradd=()=>{const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='image/*,.pdf';
  inp.onchange=async()=>{if(!FM)return;for(const f of Array.from(inp.files||[])){if(f.size>2*1024*1024){toast(esc(f.name)+': the file size exceeds the 2MB limit. Please compress your file lower than 2MB.','err');continue}
    try{const b=await recFile64(f);FM.images.push({name:f.name,content:b.content})}catch(e){toast(esc(e.message),'err')}}
   if(FM.images.length)FM.E.att=null;render()};inp.click()};
 ACT.lrrm=i=>{FM.images.splice(+i,1);render()};
 const fld=(k,label,body,req)=>{const e=FM.E[k];return '<div class="lr-f'+(e?' lr-bad':'')+'"><label>'+esc(label)+(req?' *':'')+'</label>'+body+(e?'<span class="lr-e">'+esc(e)+'</span>':'')+'</div>'};
 const FCSS='<style>.lrf .lr-g{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px;align-items:start}.lrf .lr-card{background:var(--card,#fff);border:1px solid var(--line,#e6e8f0);border-radius:14px;padding:16px 18px;margin-bottom:14px}'+
  '.lrf .lr-f{display:flex;flex-direction:column;gap:5px;margin-bottom:14px}.lrf .lr-f>label{font-size:13px;font-weight:600}.lrf .lr-f select,.lrf .lr-f textarea,.lrf .lr-f input{width:100%}'+
  '.lrf .lr-e{font-size:12px;color:var(--danger,#c0392b);font-weight:500}.lrf .lr-bad select,.lrf .lr-bad textarea,.lrf .lr-bad input,.lrf .lr-bad .lr-cal,.lrf .lr-bad .lr-app{border-color:var(--danger,#c0392b)}'+
  '.lrf .lr-app{display:flex;align-items:center;gap:8px;width:100%;min-height:42px;border:1px solid var(--line,#d9dce6);border-radius:10px;background:var(--card,#fff);padding:8px 12px;font:inherit;text-align:left;cursor:pointer}.lrf .lr-app:hover{border-color:#a5abc4}'+
  '.lrf .lr-cal{border:1px solid var(--line,#e6e8f0);border-radius:12px;padding:12px}.lrf .lr-ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.lrf .lr-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}'+
  '.lrf .lr-grid .wd{font-size:11px;color:var(--mut,#778);padding:2px 0}.lrf .lr-grid button{height:36px;border-radius:10px;border:1px solid transparent;background:none;font:inherit;font-size:13px;cursor:pointer;position:relative}'+
  '.lrf .lr-grid button:hover:not([disabled]){border-color:var(--line,#d9dce6)}.lrf .lr-grid button[disabled]{color:#c2c6d0;cursor:default}.lrf .lr-grid button.sel{background:#111827;color:#fff}.lrf .lr-grid button.td{font-weight:700;border-color:#c7cbe0}'+
  '.lrf .lr-grid button.hol::after{content:"";position:absolute;left:50%;bottom:4px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#dc2626}.lrf .lr-grid button.sel.hol::after{background:#fca5a5}'+
  '.lrf .lr-leg{display:flex;justify-content:space-between;gap:10px;margin-top:8px;font-size:12px;color:var(--mut,#667)}.lrf .lr-leg i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#dc2626;margin-right:6px;vertical-align:middle}'+
  '.lrf .lr-files{display:flex;flex-direction:column;gap:6px}.lrf .lr-file{display:flex;align-items:center;gap:8px;border:1px solid var(--line,#e6e8f0);border-radius:10px;padding:6px 10px;font-size:13px}.lrf .lr-file span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '.lrf .lr-hl{font-size:28px;font-weight:700;line-height:1.1}.lrf .lr-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.lrf .lr-stat{border:1px solid var(--line,#e6e8f0);border-radius:10px;padding:8px 10px}.lrf .lr-stat b{display:block;font-size:17px}'+
  '.lrf .lr-note{background:var(--bg2,#f6f7fb);border-radius:10px;padding:9px 12px;font-size:13px;margin-top:10px}.lrf .lr-link{background:none;border:0;padding:0;color:#2563eb;font:inherit;font-size:12.5px;cursor:pointer}'+
  '@media(max-width:900px){.lrf .lr-g{grid-template-columns:1fr}}</style>';
 const formBody=()=>{const t=curType(),s=summ(),e=(FM.data||{}).employee||null,count=FM.dates.length,T=types();
  const app=fld('app','Applicant','<button type="button" class="lr-app" data-act="lremp" aria-label="Choose employee">'+ic('search',16)+'<span'+(e||FM.nik?'':' class="mut"')+'>'+esc(e?e.nama+' ('+e.nik+')':FM.nik?FM.nik:'Choose the employee who takes leave…')+'</span></button>'+
   (e?'<span class="mut small">'+esc([e.jabatan,e.department,e.lokasi].filter(Boolean).join(' · ')||'-')+'</span>':'')+(FM.busy?'<span class="mut small">Reading the leave of this employee in ESS…</span>':'')+
   (FM.err?'<span class="lr-e">'+esc(FM.err)+'</span>':''),1);
  if(!FM.data)return '<div class="lr-card">'+app+'<p class="mut small" style="margin:0">Pick the employee first. The leave types, balance and approver are those of the employee in ESS, as in mobile ESS.</p></div>';
  const errs=(FM.data.errors||{}),warn=Object.keys(errs).map(k=>'<div class="err" role="alert" style="margin-bottom:10px">'+esc((k==='approver'?'Approver: ':'')+errs[k])+'</div>').join('');
  if(noLeader())return '<div class="lr-card">'+app+warn+'<div class="err" role="alert">'+esc(NOLEAD)+'</div></div>';
  const typeSel='<select data-chg="lrtype" aria-label="Leave type"><option value="">Select leave type</option>'+T.map(x=>'<option value="'+esc(x.id)+'"'+(FM.type===x.id?' selected':'')+'>'+esc(x.name+(caption(x)?' — '+caption(x):''))+'</option>').join('')+'</select>'+
   (t&&caption(t)?'<span class="mut small">'+esc(caption(t))+'</span>':'');
  const time=t&&t.needTime?fld('time','Start time and end time','<div class="row" style="gap:10px"><input type="time" data-chg="lrtime" data-k="start" value="'+esc(FM.start)+'" aria-label="Start time"><input type="time" data-chg="lrtime" data-k="end" value="'+esc(FM.end)+'" aria-label="End time"></div><span class="mut small">Hourly permission</span>',1)
   :fld('dur','Duration','<input type="text" readonly value="'+esc(count?nd(count):'')+'" placeholder="Pick dates above">');
  const files='<div class="lr-files">'+FM.images.map((f,i)=>'<div class="lr-file"><span>'+esc(f.name)+'</span>'+B('Remove','lrrm',{sm:1,d:1,id:i})+'</div>').join('')+'<div>'+B('Upload attachment','lradd',{sm:1,i:'plus'})+' <span class="mut small">Doctor letter or other supporting photo, at most 2 MB each</span></div></div>';
  const left='<div class="lr-card">'+app+warn+fld('type','Leave type',typeSel,1)+
   fld('dates','Dates','<span class="mut small" style="margin-bottom:4px">Tap the days the employee will be away.</span>'+calendar(),1)+time+
   fld('reason','Reason','<textarea rows="3" maxlength="'+REASON_MAX+'" data-recinp="lrreason" placeholder="Explain the reason...">'+esc(FM.reason)+'</textarea><span class="mut small" id="lr_rc" style="text-align:right">'+FM.reason.length+'/'+REASON_MAX+'</span>',1)+
   fld('att','Attachments'+(t&&t.needsAttachment?'':' (optional)'),files,t&&t.needsAttachment)+'</div>';
  const sub=[count?range(FM.dates):'',t&&t.usesBalance&&s?(()=>{const n=s.available-count;return n<0?(n===-1?'1 day over the balance':(-n)+' days over the balance'):(n===1?'1 day left after this':n+' days left after this')})():''].filter(Boolean).join(' · ');
  const headline=t&&t.needTime&&FM.start&&FM.end?FM.start+' – '+FM.end:nd(count);
  const stats=s?'<div class="lr-stats">'+[['Available',s.available],['Used',s.raw.used],['Pending',s.raw.pending],['Total',s.raw.amount],['Debt',s.raw.borrowed],['Can borrow',s.raw.borrow_left]]
   .map(([l,v])=>'<div class="lr-stat"><span class="mut small">'+l+'</span><b>'+esc(v??0)+'</b></div>').join('')+'</div>':'';
  const right='<div class="lr-card"><div class="mut small">LEAVE REQUEST · '+esc(e.nama)+'</div><div class="lr-hl" style="margin:6px 0 4px">'+esc(headline)+'</div><div class="mut small">'+esc(sub||'Pick a leave type and the days the employee will be away.')+'</div>'+
   '<div class="lr-note">'+esc(flow(hasUnpaid())+' They are notified as soon as you submit.')+'</div></div>'+
   '<div class="lr-card"><b>Annual leave</b>'+(s?stats:'<p class="mut small" style="margin:6px 0 0">No leave balance yet. The balance appears here once HR issues it.</p>')+'</div>';
  return '<div class="lr-g"><div>'+left+'</div><div>'+right+'</div></div>'};
 const _drawer111=drawerHtml;drawerHtml=function(){const D=S.drawer;if(!D||!D.lr||!FM)return _drawer111.apply(this,arguments);
  const can=xBtn(LS,'Add');
  return FCSS+'<div class="ov r" data-close="1"><aside class="drw lrf" role="dialog" aria-modal="true" aria-labelledby="dwt"><div class="dh"><div><div class="mut small">Schedule Leave &amp; Absence</div><h2 id="dwt" style="font-size:20px;font-weight:700;margin-top:2px">New Leave / Absence</h2></div><button class="icb" data-act="close" aria-label="Close">'+ic('x',18)+'</button></div>'+
   '<div class="db">'+(can?formBody():'<div class="err" role="alert">Your user group has no Add in Schedule Leave &amp; Absence.</div>')+'</div>'+
   '<div class="df"><span class="mut small" style="flex:1">The leader approves it in ESS; then it becomes a leave and absence record.</span>'+B('Cancel','close')+(can?B('Submit leave','lrsub',{p:1,i:'check',dis:!FM.data||FM.busy||noLeader()}):'')+'</div></aside></div>'};

 /* _validate */
 const validate=()=>{const t=curType(),E={};
  if(!FM.data)E.app='Applicant must be selected';
  if(!t)E.type='Leave type must be selected';if(!FM.dates.length)E.dates='Please select leave date';
  if(t&&t.needTime){if(!FM.start||!FM.end)E.time='Start time and end time are required';else if(FM.end<=FM.start)E.time='End time must be after start time'}
  if(!FM.reason.trim())E.reason='Reason is required';
  if(t&&t.needsAttachment&&!FM.images.length)E.att='Attachment is required for '+(t.name||'this leave type');
  FM.E=E;return !Object.keys(E).length};
 /* _checkBalance: enough → on; short but can borrow → ask to borrow; more → salary deduction (only when its approver is set) */
 const unpaidNotSet=()=>recAsk({t:'Unpaid leave is not available',ok:'OK',msg:esc("This request needs unpaid leave, but no approver has been set for the employee's company and location. Set the unpaid leave approver, or change the dates."),go:()=>{}});
 const checkBalance=go=>{const t=curType(),e=((FM.data||{}).employee||{}).nama||'The employee';
  if(t.isUnpaid&&!t.canUnpaid)return unpaidNotSet();if(!t.usesBalance)return go();
  const req=FM.dates.length,left=t.maxDay||0,maxB=t.maxBorrow;if(req<=left)return go();const short=req-left;
  if(short<=maxB)return recAsk({t:'Borrow leave from next year?',ok:'Continue',cancel:'Change dates',msg:esc('This request is '+nd(req)+' but '+e+' has '+nd(left)+' left. '+nd(short)+" will be borrowed from next year's leave."),go});
  const ded=short-maxB;if(!t.canUnpaid)return unpaidNotSet();
  recAsk({t:nd(ded)+' will be deducted from salary',ok:'Continue',cancel:'Change dates',d:1,msg:esc('The leave exceeds the available balance, including what can be borrowed. '+(ded===1?'1 day is unpaid.':ded+' days are unpaid.')),go})};
 /* U-22 (the user, 19-12-2026): without a superior nobody can approve, so ESS refuses; say it before the form is filled in */
 const noLeader=()=>types().some(t=>t.noLeader),NOLEAD='This employee has no superior yet, so leave cannot be requested. Contact HRD to complete the employee data (superior).';
 /* unpaid (potong gaji) days: Cuti Potong Gaji, or annual leave beyond balance + borrowing; the approval note of the form follows the dates */
 const hasUnpaid=()=>{const t=curType();return !!t&&(t.isUnpaid||(t.usesBalance&&FM.dates.length>(t.maxDay||0)+t.maxBorrow))};
 const summary=()=>{const t=curType();return [((FM.data||{}).employee||{}).nama,t&&t.name,FM.dates.length?range(FM.dates):'',t&&t.needTime&&FM.start&&FM.end?FM.start+' – '+FM.end:nd(FM.dates.length)].filter(Boolean).join(' · ')};
 ACT.lrsub=()=>{if(!FM)return;if(!validate()){render();toast('Check the highlighted fields','err');return}
  checkBalance(()=>{const t=curType(),unpaid=hasUnpaid(),nik=FM.nik;
   recAsk({t:'Submit this leave request?',ok:'Yes, submit',cancel:'Check again',msg:esc(summary()+'. '+flow(unpaid)),go:()=>srvWork('Submitting leave...',async()=>{
    try{const d=await sapi('POST','leave-request/'+enc(nik),{kode_activity:t.id,date:FM.dates.slice(),start_time:t.needTime?FM.start:null,end_time:t.needTime?FM.end:null,reason:FM.reason.trim(),image:FM.images.map(x=>x.content)});
     // the period of the list grows to the dates just sent, so the new request is seen in it
     const ds=FM.dates.slice().sort();S.drawer=null;FM=null;const R=L();R.tab='req';R.filter=0;if(ds.length){if(R.d1&&ds[0]<R.d1)R.d1=ds[0];if(R.d2&&ds[ds.length-1]>R.d2)R.d2=ds[ds.length-1]}toast(esc(d.message||'Leave request sent'));load()}
    catch(e){toast(esc(e.message||'Failed to submit leave'),'err')}})})})};

 /* ---------- the page: tabs above the list; "Leave requests" first ---------- */
 const _page111=page;page=function(){const r=S.v;if(r!==LS||!SRV.ready||!S.auth||!canMenu(LS))return _page111.apply(this,arguments);
  const R=L();if(R.tab==='req'&&!R.rows&&!R.busy){R.busy=1;setTimeout(load,0)}
  const h=_page111.apply(this,arguments);const at=typeof h==='string'?h.indexOf('<div class="card tbar"'):-1;
  if(R.tab==='rec')return at<0?h:h.slice(0,at)+tabs()+h.slice(at);
  const c=CFG[LS]||{},header=at>0?h.slice(0,at):ph(en(c.ti||'Schedule Leave & Absence'),c.su||'',xBtn(LS,'Add')?B('New Leave / Absence','new',{p:1,i:'plus',r:LS}):'');
  return header+reqView()};
 /* opening the menu again reads the requests again */
 const _go111=go;go=function(r){if(r===LS&&L().tab==='req'&&L().rows)setTimeout(load,0);return _go111.apply(this,arguments)}}
