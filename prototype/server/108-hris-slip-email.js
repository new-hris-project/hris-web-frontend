/* ===== Send Payslip to e-mail, part of Salary Slip (the user, 10-12-2026) =====
   Button "Send to Email": the ticked employees get one PDF with the Wage and the THR slip of the month at their PERSONAL e-mail.
   The PDF is locked with a password: birth date (ddmmyyyy) + the last 2 digits of the employee ID. The server builds and sends it
   (100 per call); an employee without a personal e-mail, a birth date or a posted payroll is not sent and appears in the tab
   "Send Failed" with the reason. No new menu. */
{
const SL='/salary_slip',SM={busy:0,rows:null,total:0,page:1,q:'',key:''};
const loadFail=P=>{const key=P.per+'|'+SM.page+'|'+SM.q;if(SM.key===key&&SM.rows)return;SM.key=key;SM.rows=null;
 sapi('GET','payroll/payslip-email?status=Failed&limit=25&page='+SM.page+'&period='+encodeURIComponent(P.per||'')+(SM.q?'&search='+encodeURIComponent(SM.q):''))
  .then(d=>{SM.rows=d.rows||[];SM.total=d.total||0}).catch(e=>{SM.rows=[];SM.total=0;SM.err=e.message}).then(()=>{if(S.v===SL)render()})};
const tabs=P=>'<div class="tabs" role="tablist" style="margin-bottom:12px">'+[['slips','Salary Slip'],['fail','Send Failed']].map(([k,l])=>'<button role="tab" class="tab'+((P.sltab||'slips')===k?' on':'')+'" aria-selected="'+((P.sltab||'slips')===k)+'" data-act="slmtab" data-id="'+k+'" type="button">'+l+'</button>').join('')+'</div>';
const failView=P=>{loadFail(P);const pages=Math.max(1,Math.ceil(SM.total/25));
 const body=SM.rows===null?'<p class="mut" role="status">Loading…</p>':!SM.rows.length?'<p class="empty">No failed send'+(P.per?' in '+esc(perLabel(P.per)):'')+'.</p>':
  '<table class="tbl"><thead><tr><th>Employee ID</th><th>Name</th><th>Month</th><th>Reason</th><th>Time</th></tr></thead><tbody>'+SM.rows.map(r=>'<tr><td>'+esc(r.employee_no)+'</td><td>'+esc(r.full_name)+'</td><td>'+esc(perLabel(r.period))+'</td><td>'+esc(r.reason)+'</td><td>'+esc(String(r.sent_at||'').slice(0,16))+'</td></tr>').join('')+'</tbody></table>';
 return '<section class="card" style="padding:12px"><div class="tbar" style="gap:10px"><label class="sin">'+ic('srch',16)+'<input id="slmq" value="'+esc(SM.q)+'" placeholder="Search employee..." aria-label="Search employee"></label><span class="mut small">'+SM.total+' failed</span>'+
  B('Refresh','slmref',{sm:1})+'</div>'+body+(pages>1?'<div class="row" style="gap:8px;margin-top:8px">'+B('Previous','slmpg',{sm:1,id:SM.page-1,dis:SM.page<2})+'<span class="small">Page '+SM.page+' / '+pages+'</span>'+B('Next','slmpg',{sm:1,id:SM.page+1,dis:SM.page>=pages})+'</div>':'')+'</section>'};
const _v=V.slip;V.slip=function(route){const P=pst(SL);if(P.sel&&!Array.isArray(P.sel))P.sel=[...P.sel];let h=_v.apply(this,arguments);const n=(P.sel||[]).length;
 const btn=B((SM.busy?'Sending… ':'Send to Email ')+'('+n+')','slmail',{i:'send',dis:!n||SM.busy||!SRV.ready});
 h=h.replace(/<button[^>]*data-act="slprint"/,m=>btn+m);
 const at=h.indexOf('<div class="card tbar"');if(at<0)return h;
 if((P.sltab||'slips')==='fail'){const end=h.indexOf('</div>',h.indexOf('employee(s)</span>',at))+6;return h.slice(0,at)+tabs(P)+h.slice(at,end)+failView(P)}
 return h.slice(0,at)+tabs(P)+h.slice(at)};
ACT.slmtab=id=>{pst(SL).sltab=id;SM.key='';render()};
ACT.slmref=()=>{SM.key='';render()};
ACT.slmpg=id=>{SM.page=Math.max(1,+id||1);render()};
CHG.slmq=el=>{SM.q=el.value.trim();SM.page=1;render();const i=document.getElementById('slmq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
ACT.slmail=()=>{const P=pst(SL),n=(P.sel||[]).length;if(!n||SM.busy)return;
 S.modal={k:'info',t:'Send payslip to e-mail',w:520,b:'<p>Send the Wage and THR slip of <b>'+esc(perLabel(P.per))+'</b> to the personal e-mail of <b>'+n+'</b> employee(s)?</p><p class="mut small">The PDF is locked with a password: birth date (ddmmyyyy) + the last 2 digits of the employee ID. An e-mail that is sent cannot be taken back.</p><div class="row" style="gap:8px;justify-content:flex-end">'+B('Cancel','slmno')+B('Send','slmgo',{p:1,i:'send'})+'</div>'};render()};
ACT.slmno=()=>{S.modal=null;render()};
ACT.slmgo=async()=>{const P=pst(SL),niks=(P.sel||[]).slice(),per=P.per;S.modal=null;SM.busy=1;render();let sent=0;const failed=[];
 try{for(let i=0;i<niks.length;i+=100){const d=await sapi('POST','payroll/payslip-email',{period:per,employees:niks.slice(i,i+100)});sent+=d.sent||0;(d.failed||[]).forEach(f=>failed.push(f))}}
 catch(e){failed.push({employee_no:'-',reason:e.message||String(e)})}
 SM.busy=0;SM.key='';srvInfo('Send payslip: '+sent+' sent, '+failed.length+' failed',failed.length?failed.slice(0,50).map(f=>f.employee_no+': '+f.reason).concat(failed.length>50?['… see the tab Send Failed']:[]):['All payslips are sent.'])};
}
