/* ---------- ESS Medical Claims (Payroll Management › Salary Process), the user, 05-12-2026 ----------
   The medical claims approved by HR in ESS and paid upfront by the employee, which the payroll pays back on the salary item
   calculated by "Medical Claim (ESS)". Read only, per payroll month, within the data scope of the user (GET medical/claims-payroll).
   Status: Active (waits for its payroll month), Paid (on a posted payslip), Canceled (in ESS before it was paid), Error (not taken). */
const XEMC='/ess_medical_claims';
L(XEMC,{t:'xemc',ti:'ESS Medical Claims',c:'',f:''});LIVE.add(XEMC);navAdd30('med',N('ESS Medical Claims',XEMC));if(typeof XNEW!=='undefined')XNEW.push(XEMC);
SRVX[XEMC]=r=>{const P=xp(r);if(P.m===undefined)P.m=TODAY.slice(0,7);
 if(!xLoad(r,async p=>{p.rows=await sapi('GET','medical/claims-payroll'+(p.m?'?period='+p.m:''))}))return xWait(r,'ESS Medical Claims');
 const q=(P.q||'').toLowerCase(),st=P.fst||'',R=P.rows.filter(x=>(!q||(x.employee_no+' '+x.full_name+' '+x.claim_no).toLowerCase().includes(q))&&(!st||x.status===st));
 const money=v=>v==null?'-':rpN(+v),total=R.filter(x=>x.status!=='Canceled'&&x.status!=='Error').reduce((a,x)=>a+(+x.amount||0),0);
 const sts=['','Open','Active','Paid','Canceled','Error'];
 const sel=P.sel||(P.sel=new Set()),ok=x=>x.status==='Open'||x.status==='Active';
 return ph('ESS Medical Claims','Medical claims approved by HR in ESS and paid by the employee. They come in Open; HR checks and posts them here. Only posted claims (Active) are paid back by the payroll at closing, on the salary item calculated by "Medical Claim (ESS)". A claim that its posted month did not pay moves to the next open month. The claims themselves are changed in ESS.')+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="small">Payroll month <input type="month" data-chg="xemcm" value="'+esc(P.m)+'"></label>'+
  '<label class="small">Status <select data-chg="xemcs">'+sts.map(s=>'<option value="'+s+'"'+(s===st?' selected':'')+'>'+(s||'All')+'</option>').join('')+'</select></label>'+
  '<input data-chg="xemcq" value="'+esc(P.q||'')+'" placeholder="Search employee or claim..." style="width:220px"><span style="flex:1"></span>'+(xBtn(XEMC,'Post')?B('Select all Open','xemcall2',{sm:1})+B('Post selected','xemcpost',{sm:1,p:1,i:'lock',dis:!sel.size}):'')+(xBtn(XEMC,'Unpost')?B('Unpost selected','xemcunpost',{sm:1,i:'undo',dis:!sel.size}):'')+B('All months','xemcall',{sm:1})+B('Excel','xemcxl',{sm:1})+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  '<section class="card" style="overflow:hidden">'+xTable([[''],['ESS Claim No'],['Employee ID'],['Name'],['Company'],['Medical Type'],['Document Date'],['HR Approved'],['Amount',1],['Payroll Month'],['Status'],['Message']],
   R.map(x=>'<tr><td>'+(ok(x)?'<input type="checkbox" data-chg="xemcsel" data-id="'+x.id+'" aria-label="Select '+esc(x.claim_no)+'"'+(sel.has(x.id)?' checked':'')+'>':'')+'</td><td class="mut">'+esc(x.claim_no)+'</td><td>'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.company_code||'')+'</td><td>'+esc(x.medical_type_name||x.medical_type)+'</td><td>'+esc(x.document_date?dfmt(x.document_date):'')+'</td><td>'+esc(x.approved_at?dfmt(String(x.approved_at).slice(0,10)):'')+'</td><td class="r">'+money(x.amount)+'</td><td>'+esc(x.period||'')+'</td><td>'+chipFor(x.status)+'</td><td class="small">'+esc(x.message||'')+'</td></tr>')
   .concat(R.length?['<tr style="font-weight:700"><td colspan="8">Total (Open, Active and Paid)</td><td class="r">'+rpN(total)+'</td><td colspan="3"></td></tr>']:[]),'No medical claim of ESS'+(P.m?' in this month':'')+'.')+'</section>'};
CHG.xemcm=el=>{xp(XEMC).m=el.value;xAgain(XEMC)};
CHG.xemcs=el=>{xp(XEMC).fst=el.value;render()};
CHG.xemcq=el=>{xp(XEMC).q=el.value;render()};
ACT.xemcall=()=>{xp(XEMC).m='';xAgain(XEMC)};
ACT.xemcxl=()=>{const P=xp(XEMC),H=['ESS Claim No','Employee ID','Name','Company','Medical Type','Document Date','HR Approved','Amount','Payroll Month','Status','Message'],hd=v=>({v,s:XS.hd});
 const S_=[{name:'ESS Medical Claims',rows:[H.map(hd)].concat(P.rows.map(x=>[x.claim_no,x.employee_no,x.full_name,x.company_code||'',x.medical_type_name||x.medical_type,x.document_date||'',x.approved_at||'',x.amount==null?'':+x.amount,x.period||'',x.status,x.message||'']))}];
 saveXlsx('ESS Medical Claims '+(P.m||'all months'),xlsxBook(S_))};

/* Post and Unpost in the Medical module (the user, 05-12-2026) */
CHG.xemcsel=el=>{const P=xp(XEMC),s=P.sel||(P.sel=new Set()),id=+el.dataset.id;el.checked?s.add(id):s.delete(id);render()};
ACT.xemcall2=()=>{const P=xp(XEMC);P.sel=new Set((P.rows||[]).filter(x=>x.status==='Open').map(x=>x.id));render()};
const xemcDo=(act,word)=>{const P=xp(XEMC),ids=[...(P.sel||[])];if(!ids.length)return;
 srvWork(word+'…',async()=>{const o=await sapi('POST','medical/claims-payroll/'+act,{ids});P.sel=new Set();return ()=>{toast(o.done+' claim(s) '+(act==='post'?'posted':'unposted')+(o.skipped?' · '+o.skipped+' skipped (not Open / already paid or its month is posted)':'')+'.');xAgain(XEMC)}})
  .then(f=>f&&f()).catch(e=>srvInfo('Not saved',[e.message]))};
ACT.xemcpost=()=>xemcDo('post','Posting');ACT.xemcunpost=()=>xemcDo('unpost','Unposting');
