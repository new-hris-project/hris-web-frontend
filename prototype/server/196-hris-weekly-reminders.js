/* ===== Employee › Weekly Reminder Summary (the user, 15-12-2026) =====
   For HR, what comes soon, per week: contracts and probation that end, the retirement age (Termination Policy), ID cards and
   certificates that expire — from Reminders / Reminder Setup and the employee data. The number of days ahead is a choice.
   The counts and the list are of the server (reminders/weekly, the right of Reminders); one page at a time. */
{const WR='/reminder_weekly',RM='/hr_reminders';
 L(WR,{t:'xml',ti:'Weekly Reminder Summary',c:'',f:''});LIVE.add(WR);navAdd30('emp-d',N('Weekly Reminder Summary',WR));
 {const _cm=canMenu;canMenu=function(r){return r===WR?canMenu(RM):_cm.apply(this,arguments)}}
 const enc=encodeURIComponent;
 const url=P=>'reminders/weekly?days='+P.d+(P.k?'&kind='+enc(P.k):'')+(P.w?'&week='+enc(P.w):'')+'&page='+(pst(WR).pg||1)+'&limit='+pgSize(WR);
 const left=n=>n<0?'<span class="chip c-ba"><i></i>'+(-n)+' days over</span>':n<7?'<span class="chip c-ba"><i></i>'+n+' days</span>':n<14?'<span class="chip c-wa"><i></i>'+n+' days</span>':'<span class="chip"><i></i>'+n+' days</span>';
 SRVX[WR]=r=>{const P=xp(r);P.d=P.d||14;const key=url(P);vaGet(r,P,key,key);
  const title='Weekly Reminder Summary',sub='What comes within the chosen days, per week: contracts and probation that end, retirement age, ID cards and certificates that expire.';
  if(!P.res)return P.reserr?ph(title,sub)+'<div class="banner" role="alert">'+esc(P.reserr)+'</div>':xWait(r,title,sub);
  const d=P.res,busy=P.reskey!==key,W=d.weeks,K=d.kinds;
  const cell=(k,w,n)=>n?'<button class="btn sm'+(P.k===k&&P.w===w?' p':'')+'" data-act="wrf" data-id="'+esc(k+'|'+w)+'" aria-label="'+esc(k+' '+w)+'">'+n+'</button>':'<span class="mut">0</span>';
  const sum=k=>W.reduce((a,w)=>a+(d.counts[k][w]||0),0);
  const grid=xTable([['Kind']].concat(W.map(w=>[w,1])).concat([['Total',1]]),K.map(k=>'<tr><td>'+esc(k)+'</td>'+W.map(w=>'<td class="r">'+cell(k,w,d.counts[k][w]||0)+'</td>').join('')+'<td class="r">'+cell(k,'',sum(k))+'</td></tr>').concat(
   ['<tr><td><b>Total</b></td>'+W.map(w=>'<td class="r">'+cell('',w,K.reduce((a,k)=>a+(d.counts[k][w]||0),0))+'</td>').join('')+'<td class="r">'+cell('','',K.reduce((a,k)=>a+sum(k),0))+'</td></tr>']));
  const pg=pager(r,+d.total||0);if(busy)pg.html=pg.html.replace('</span></span>','</span><span role="status" class="chip">Loading…</span></span>');
  const what=(P.k||'All kinds')+' · '+(P.w||'All weeks');
  return ph(title,sub,canMenu(RM)?B('Open Reminders','wrrm',{sm:1}):'')+
   '<div class="card tbar" style="gap:12px;flex-wrap:wrap;margin-bottom:12px"><label class="row small" style="gap:6px">Days ahead<select data-chg="wrd" aria-label="Days ahead">'+d.day_choices.map(n=>'<option value="'+n+'"'+(n===+P.d?' selected':'')+'>'+n+' days</option>').join('')+'</select></label>'+
   '<span class="mut small">Today '+esc(dfmt(d.today))+' · This week = 0-6 days, Next week = 7-13 days</span>'+(busy?'<span role="status" class="chip">Loading…</span>':'')+'</div>'+
   '<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b style="flex:1">Summary</b><span class="mut small">Click a number for the employees</span></div>'+grid+'</section>'+
   '<section class="card" style="overflow:hidden"><div class="tbar"><b style="flex:1">'+esc(what)+'</b>'+(P.k||P.w?B('Show all','wrf',{sm:1,id:'|'}):'')+'</div>'+
   xTable([['Week'],['Left'],['Emp ID'],['Emp Name'],['Kind'],['Date'],['What'],['Company']],d.rows.map(x=>'<tr'+(x.days_left<0?' style="background:rgba(198,40,40,.08)"':'')+'><td>'+esc(x.week)+'</td><td>'+left(x.days_left)+'</td><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.kind)+'</td><td>'+esc(dfmt(x.date))+'</td><td>'+esc(x.what)+'</td><td>'+esc(x.company||x.company_code||'')+'</td></tr>'),'Nothing comes within '+P.d+' days.')+pg.html+'</section>'};
 ACT.wrf=id=>{const [k,w]=String(id).split('|');const P=xp(WR);P.k=k||'';P.w=w||'';pst(WR).pg=1;render()};
 CHG.wrd=el=>{xp(WR).d=+el.value||14;pst(WR).pg=1;render()};
 ACT.wrrm=()=>go(RM);
}
