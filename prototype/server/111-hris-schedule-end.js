/* End Schedule (the user, 11-12-2026): a posted Salary by Schedule that was paid already ends after a chosen month; months after it
   must not be in a posted payroll. The server keeps the old end in the record and writes the audit. */
{const T=TRX['/salary_by_schedule'],ex=T.extra||(()=>'');
 T.extra=r=>(r.status==='Posted'?'<div class="card" style="padding:14px 16px;margin-top:16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1">Schedule actions</b>'+B('End Schedule','sbsend',{d:1,i:'x',id:r.id})+'</div>':'')+ex(r);
 ACT.sbsend=id=>{const r=rowOf('/salary_by_schedule',id)||{};openModal({k:'pmf',t:'End Schedule',sub:'Now '+esc(dfmt(r.tanggal_awal))+' – '+esc(r.tanggal_akhir?dfmt(r.tanggal_akhir):'open')+'. The last month paid by this schedule:',
  fs:'Last Month*#m:month|Reason*#ket:area',vals:{m:String(TODAY).slice(0,7)},act:'sbsend',ctx:{id},ok:'End Schedule',d:1,i:'x'})};
 PMOK.sbsend_v=o=>{const E={};if(!o.m)E.m='Choose the last month.';if(!String(o.ket||'').trim())E.ket='Give the reason.';return E};
 PMOK.sbsend=async(o,M)=>{try{await sapi('POST','payroll/schedules/'+encodeURIComponent(M.ctx.id)+'/end',{month:String(o.m).slice(0,7),reason:String(o.ket).trim()});
   S.modal=null;await srvLoad('/salary_by_schedule');render();toast('The schedule ends after '+pfmt(String(o.m).slice(0,7))+'.')}
  catch(x){M.err={m:x.message||'The schedule could not be ended.'};M.vals=o;render()}}}
