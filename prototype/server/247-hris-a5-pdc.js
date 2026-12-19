/* ===== A5-45 (the user 19-12-2026): Personal Data Change › View Detail =====
   Before approving, HR sees per changed field the current data and the new data (Field Name · Update Type · Current Data ·
   New Data), with the job data of the employee, as the approval screen of the old HRIS. Open and Approved requests are
   compared with the employee data of today; Posted and Canceled show the texts kept with the request. */
{
 const SECL={};/* field labels of the Personal Data Center sections: SEC f = "Label#key:type|…" */
 (typeof SEC!=='undefined'?SEC:[]).forEach(s=>String(s.f||'').split('|').forEach(p=>{const m=/^([^#]+)#([^:]+)/.exec(p);if(m)SECL[(XPS[s.id]||s.id)+'.'+m[2]]=m[1].replace(/\*$/,'')}));
 const lab=l=>(l.section&&l.field&&SECL[l.section+'.'+l.field])||l.label||l.field||'—';
 const v=t=>t===''||t==null?'<span class="mut">(No Data)</span>':esc(t);
 const body=d=>{const E=d.employee||{},kv=(a,b)=>'<div><span class="mut small">'+a+'</span><div>'+(b?esc(b):'—')+'</div></div>';
  const head='<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px;margin-bottom:14px">'+kv('Employee',E.employee_no+' - '+(E.full_name||''))+kv('Company',E.company_code)+
   kv('Job Title',E.job_title_code)+kv('Location',E.physical_location_code)+kv('Job Level',E.job_level_code)+kv('Employment Type',E.employee_type_code)+kv('Organization',E.department_code)+
   kv('Request',d.number+' · '+d.status+' · effective '+dfmt(d.effective_date))+'</div>';
  const note=d.live?'':'<div class="banner" style="margin-bottom:10px">'+ic('info',16)+'<span>This request is '+esc(d.status)+': the texts kept with the request are shown.</span></div>';
  let menu=null;const rows=(d.lines||[]).map(l=>{const g=l.menu&&l.menu!==menu?'<tr><td colspan="4"><b>'+esc(l.menu)+'</b></td></tr>':'';menu=l.menu||menu;
   return g+'<tr><td>'+esc(lab(l))+'</td><td>'+esc(l.op||'')+'</td><td>'+v(l.current)+'</td><td>'+v(l.new)+'</td></tr>'}).join('');
  return head+note+'<div class="tblw"><table class="tbl"><thead><tr><th>Field Name</th><th>Update Type</th><th>Current Data</th><th>New Data</th></tr></thead><tbody>'+
   (rows||'<tr><td colspan="4" class="mut">No changed field.</td></tr>')+'</tbody></table></div>'+(d.reason?'<p class="small" style="margin-top:10px"><span class="mut">Reason:</span> '+esc(d.reason)+'</p>':'')};
 ACT.xpdrview=id=>srvWork('Loading…',async()=>{try{const d=await sapi('GET','data-changes/'+id+'/detail');return ()=>{S.modal={k:'info',t:'Personal Data Change · '+esc(d.number),w:Math.min(1100,Math.round(window.innerWidth*0.92)),b:body(d)};render()}}
  catch(e){return ()=>srvInfo('Not loaded',[e.message])}}).then(f=>f&&f());
 /* a View Detail button under each request number */
 const _v=SRVX[XPDR];if(_v)SRVX[XPDR]=function(r){const h=_v.apply(this,arguments);if(typeof h!=='string')return h;const P=xp(XPDR);
  return (P.rows||[]).reduce((s,x)=>s.replace('<td class="mut">'+esc(x.number)+'</td>','<td class="mut">'+esc(x.number)+'<div>'+B('View Detail','xpdrview',{sm:1,i:'eye',id:x.id})+'</div></td>'),h)};
}
