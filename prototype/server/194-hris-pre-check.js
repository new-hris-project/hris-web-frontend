/* ===== Payroll › Pre-payroll Check (the user, 15-12-2026) =====
   Before Post: one list of the problems of the month — no bank account, no NPWP, no BPJS TK / Kesehatan record, basic salary 0,
   THP below 0, active but not generated, THP changed by more than X% vs last month (X: Payroll Policy, a choice of a list).
   A check only: it does not block Post. The counts and the rules are on the server (payroll/pre-check).
   Shared helpers of 194-196: vaGet (one fetch per key, then draw), vaPct, vaAmt. */
function vaGet(r,P,key,url,slot){slot=slot||'res';const k=slot+'key',b=slot+'busy',er=slot+'err';if(P[k]===key||P[b]===key)return;P[b]=key;
 sapi('GET',url).then(d=>{P[slot]=d;P[k]=key;delete P[er]},e=>{P[er]=e.message;P[k]=key}).then(()=>{if(P[b]===key)P[b]='';if(S.v===r&&!S.modal)render()})}
const vaPct=v=>v==null?'<span class="mut">—</span>':'<span style="color:'+(v<0?'var(--bad,#c62828)':v>0?'var(--ok,#2e7d32)':'inherit')+'">'+(v>0?'+':'')+(+v).toFixed(1)+'%</span>';
const vaAmt=v=>v==null||v===''?'<span class="mut">—</span>':esc(rpN(v));
const vaMon=()=>(typeof xToday==='function'?xToday():new Date().toISOString()).slice(0,7);
{const PC='/payroll_precheck',MS='/payroll_process';
 L(PC,{t:'xml',ti:'Pre-payroll Check',c:'',f:''});LIVE.add(PC);navAdd30('pay-run',N('Pre-payroll Check',PC));
 /* the right of Monthly Salary opens it (the server checks the same) */
 {const _cm=canMenu;canMenu=function(r){return r===PC?canMenu(MS):_cm.apply(this,arguments)}}
 const url=P=>'payroll/pre-check?period='+P.per+(P.pb?'&problem='+P.pb:'')+'&page='+(pst(PC).pg||1)+'&limit='+pgSize(PC);
 SRVX[PC]=r=>{const P=xp(r);P.per=P.per||(xp(MS).per||vaMon());const key=url(P);vaGet(r,P,key,key);
  const title='Pre-payroll Check',sub='Before Post: the problems of the month in one list. A check only — Post is not blocked.';
  if(!P.res)return P.reserr?ph(title,sub)+'<div class="banner" role="alert">'+esc(P.reserr)+'</div>':xWait(r,title,sub);
  const d=P.res,busy=P.reskey!==key,edit=canMenu('/policy_payroll');P.pb=P.pb||d.problem;
  const pg=pager(r,+d.total||0);if(busy)pg.html=pg.html.replace('</span></span>','</span><span role="status" class="chip">Loading…</span></span>');
  const cards=d.problems.map(p=>'<button class="card" data-act="pcpb" data-id="'+esc(p.key)+'" aria-pressed="'+(p.key===d.problem)+'" style="padding:10px 14px;text-align:left;cursor:pointer;min-width:150px;'+(p.key===d.problem?'outline:2px solid var(--pri,#1565c0);':'')+'"><div class="mut small">'+esc(p.label)+'</div><b style="font-size:20px;'+(p.count?'color:var(--bad,#c62828)':'')+'">'+p.count+'</b></button>').join('');
  const money=d.problem==='pay_change'||d.problem==='thp_negative';
  const H=[['Emp ID'],['Emp Name'],['Company'],['Generated'],['Problem']].concat(d.problem==='pay_change'?[['THP Last Month',1],['THP This Month',1],['Change',1]]:d.problem==='thp_negative'?[['THP',1]]:[]);
  const rows=d.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code+(nmOf('/perusahaan',x.company_code)?' - '+nmOf('/perusahaan',x.company_code):''))+'</td><td>'+chipFor(x.generated?'Yes':'No')+'</td><td>'+esc(x.what)+'</td>'+
   (d.problem==='pay_change'?'<td class="r">'+vaAmt(x.last)+'</td><td class="r">'+vaAmt(x.this)+'</td><td class="r">'+vaPct(x.pct)+'</td>':d.problem==='thp_negative'?'<td class="r">'+vaAmt(x.this)+'</td>':'')+'</tr>');
  const total=d.problems.reduce((a,p)=>a+p.count,0);
  return ph(title,sub,B('Back to Monthly Salary','pcback',{sm:1}))+
   '<div class="card tbar" style="gap:12px;flex-wrap:wrap;margin-bottom:12px"><label class="row small" style="gap:6px">Month<input type="month" data-chg="pcper" value="'+esc(P.per)+'" aria-label="Payroll month"></label>'+
   '<label class="row small" style="gap:6px">THP change more than<select data-chg="pcpct" aria-label="THP change more than"'+(edit?'':' disabled title="Set in Payroll Policy"')+'>'+d.pcts.map(o=>'<option value="'+esc(o)+'"'+(+o===d.pct?' selected':'')+'>'+esc(o)+'%</option>').join('')+'</select></label>'+
   '<span class="mut small">vs '+esc(d.previous)+' · '+d.generated+' of '+d.employees+' employee(s) generated</span><span style="flex:1"></span>'+
   (total?'<span class="chip c-wa"><i></i>'+total+' finding(s)</span>':'<span class="chip c-ok"><i></i>No problem found</span>')+'</div>'+
   '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">'+cards+'</div>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">'+esc((d.problems.find(p=>p.key===d.problem)||{}).label||'')+'</b></div>'+xTable(H,rows,'No employee has this problem.')+pg.html+'</section>'};
 ACT.pcpb=id=>{const P=xp(PC);P.pb=id;pst(PC).pg=1;render()};
 ACT.pcback=()=>{xp(MS).per=xp(PC).per;go(MS)};
 CHG.pcper=el=>{if(!/^\d{4}-\d{2}$/.test(el.value))return;const P=xp(PC);P.per=el.value;P.pb='';pst(PC).pg=1;render()};
 /* X is the Payroll Policy (pay.check_pct); the server refuses a value that is not of the list */
 CHG.pcpct=async el=>{try{const L_=await sapi('GET','policies'),p=(L_||[]).find(x=>x.record_key==='pay');await sapi('PUT','policies/pay',{version:p?+p.version:0,data:{check_pct:el.value}});
  const P=xp(PC);P.reskey='';toast('THP change limit is '+esc(el.value)+'%.');render()}catch(e){toast(esc(e.message),'err');render()}};
 ACT.pcopen=()=>{const P=xp(PC);P.per=xp(MS).per||P.per;P.pb='';P.reskey='';pst(PC).pg=1;go(PC)};
 /* the button on Monthly Salary */
 {const _v=SRVX[MS];if(_v)SRVX[MS]=function(r){const h=_v.apply(this,arguments);return r===MS&&typeof h==='string'&&canMenu(MS)?h.replace('</h1>','</h1><div style="margin:6px 0">'+B('Pre-payroll Check','pcopen',{sm:1,i:'check'})+'</div>'):h}}
}
