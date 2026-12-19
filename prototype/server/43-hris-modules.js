/* ===== The other modules with the server =====
 * The forms are made from the fields that the server gives. Every choice comes from the masters and can be entered as a
 * code or as a name. Uses the helpers of 41-hris-payroll.js. */
const _srvMaster43=srvMaster;srvMaster=function(route,x,i){const r=_srvMaster43(route,x,i);Object.defineProperty(r,'__k',{value:x.record_key,enumerable:false,configurable:true});return r};
const xMS=(route)=>(DB[dsOf(route)]||[]).filter(r=>r.aktif!=='Inactive'&&r.status!=='Inactive').map(r=>[String(r.__k||r.kode||r.nama||''),String(r.nama||r.kode||r.__k||'')]).filter(x=>x[0]);
/* active = only employees not resigned by today (Last SPT, UAT 13-12-2026; a resign date before the join date is of an earlier hire) */
/* active = the list shows active employees only (the user, 15-12-2026: lighter, and most forms are for active employees);
   recent = also those who left since the first day of the previous month (last pay, offboarding); all = every employee */
const xEmps=active=>{const from=(()=>{const d=new Date(TODAY.slice(0,7)+'-01T00:00:00');d.setMonth(d.getMonth()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01'})();
 return (DB[SRVPDC]||[]).filter(e=>{if(!active||active==='all')return true;const g=String(e.tanggal_resign||''),j=String(e.tanggal_bergabung||''),on=e.status?e.status==='Active':(!g||g<j||g>=TODAY);return on||(active==='recent'&&g!==''&&g>=from)}).map(e=>[e.nik,e.nama])};
/* a money field shows thousands separators (1.500.000) and sends the plain number (UAT 13-12-2026: Last SPT SPT 13 and 18) */
const xMoneyOut=v=>{const t=String(v==null?'':v).trim();if(!/^-?\d+(\.\d+)?$/.test(t))return t;const [i,d]=t.split('.');return (+i<0||i.startsWith('-')?'-':'')+i.replace('-','').replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(d&&+d?','+d.replace(/0+$/,''):'')};
const xMoneyIn=v=>{const t=String(v==null?'':v).trim().replace(/\s/g,'');if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t))return t.replace(/\./g,'').replace(',','.');if(/^-?\d+,\d+$/.test(t))return t.replace(',','.');return t};
const xLab=(route,k)=>{const f=((CFG[route]||{}).F||[]).find(z=>z.k===k);return f?String(typeof en==='function'?en(f.l):f.l).replace('*',''):String(k).replace(/_/g,' ').replace(/\b(nik|tp|ik|npwp|kpp|ptkp|idp|pic)\b/gi,m=>m.toUpperCase()).replace(/^./,m=>m.toUpperCase())};
/* a typed "code - name", code or name becomes the code; anything else is sent as it is and the server refuses it */
function xCode(list,v){v=String(v||'').trim();if(!v)return '';const u=s=>String(s).trim().toUpperCase(),L_=list,a=L_.find(x=>x[0]===v)||L_.find(x=>x[0]+' - '+x[1]===v)||L_.find(x=>u(x[0])===u(v));if(a)return a[0];const n=L_.filter(x=>u(x[1])===u(v));return n.length===1?n[0][0]:v}
const xShow=(list,v)=>{const a=list.find(x=>x[0]===String(v));return a&&a[1]&&a[1]!==a[0]?a[0]+' - '+a[1]:v==null?'':String(v)};
const xList=f=>f.type==='emp'?xEmps(f.active):f.type==='ref'?xMS(f.ref):[];

/* ---------- the form ---------- */
const XFM={on:null};
/* o = {t:title, route, fields, vals, ok:async(data)=>message, note, r:page} */
function xForm(o){o.v={};Object.keys(o.fields).forEach(k=>{const f=o.fields[k],v=(o.vals||{})[k];o.v[k]=xList(f).length?xShow(xList(f),v):v==null?'':f.secret?'':f.type==='money'?xMoneyOut(v):String(v)});o.e={};XFM.on=o;render();window.scrollTo(0,0)}
function xFormHtml(){const o=XFM.on;return ph(o.t,'')+'<section class="card" style="padding:20px 24px">'+(o.note?'<div class="banner" style="margin-bottom:14px"><span>'+esc(o.note)+'</span></div>':'')+(o.e._?'<div class="banner" role="alert" style="margin-bottom:14px"><span>'+esc(o.e._)+'</span></div>':'')+
 '<div class="fg">'+Object.keys(o.fields).map((k,i)=>{const f=o.fields[k],v=o.v[k],id='xf_'+i,bad=o.e[k],at=' id="'+id+'" data-xf="'+esc(k)+'"'+(bad?' aria-invalid="true"':''),lab=f.label||xLab(o.route,k),L_=xList(f);let h;
  if(f.grid)return '';const opt=f.type==='bool'?['Yes','No']:typeof f.options==='function'?f.options(o.v):f.options_from?xMS(f.options_from).map(x=>x[1]):f.options||null;
  if(opt)h='<select'+at+'><option value="">-</option>'+(v&&!opt.includes(v)?[v].concat(opt):opt).map(x=>'<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
  else if(['emp','ref'].includes(f.type))h='<input'+at+' list="'+id+'_l" autocomplete="off" value="'+esc(v)+'" placeholder="Code or name"><datalist id="'+id+'_l">'+L_.map(x=>'<option value="'+esc(x[0]===x[1]?x[0]:x[0]+' - '+x[1])+'">').join('')+'</datalist>';
  else if(f.type==='refs'){const sel=String(v||'').split(',').map(s=>s.trim()).filter(Boolean);h='<div class="cks" id="'+id+'" role="group">'+xMS(f.ref).map(x=>'<label><input type="checkbox" data-xfm="'+esc(k)+'" value="'+esc(x[0])+'"'+(sel.includes(x[0])?' checked':'')+'> '+esc(x[1]||x[0])+'</label>').join('')+'</div><span class="mut small">Choose from the master; none = all</span>'}
  else if(f.type==='area')h='<textarea'+at+' rows="3">'+esc(v)+'</textarea>';
  else h='<input'+at+' type="'+(f.type==='date'?'date':f.type==='month'?'month':'text')+'"'+(['num','money','pct'].includes(f.type)?' inputmode="decimal"':'')+' value="'+esc(v)+'"'+(f.secret?' autocomplete="off" placeholder="'+(o.vals?'Leave empty to keep the saved number':'')+'"':'')+'>';
  return '<label class="lbl'+(f.type==='area'?' full':'')+'" for="'+id+'"><span>'+esc(lab)+(f.required?' *':'')+'</span>'+h+(bad?'<span class="err" role="alert" style="color:var(--bad,#b42318);font-size:12.5px">'+esc(bad)+'</span>':'')+'</label>'}).join('')+'</div>'+xGrid(o)+
 '<div class="row" style="gap:8px;margin-top:18px">'+B('Save','xfsave',{p:1,i:'check'})+B('Cancel','xfcancel',{})+'</div></section>'}
const xGridSum=o=>{const n=Object.keys(o.fields).filter(k=>o.fields[k].grid).reduce((a,k)=>a+(parseFloat(String(o.v[k]||0).replace(',','.'))||0),0);return String(Math.round(n*10000)/10000)};
document.addEventListener('input',e=>{const o=XFM.on,k=e.target&&e.target.dataset&&e.target.dataset.xf;if(o&&k&&o.fields[k]&&o.fields[k].grid&&o.gridTotal){o.v[k]=e.target.value;const t=document.getElementById('xgtot');if(t)t.textContent=xGridSum(o)}},true);
function xGrid(o){const K=Object.keys(o.fields).filter(k=>o.fields[k].grid);if(!K.length)return '';const bad=K.some(k=>o.e[k]);return '<div style="overflow-x:auto;margin-top:14px"><div class="small" style="margin-bottom:4px"><b>'+esc(o.gridT||'')+'</b></div><table class="tbl" style="min-width:900px"><thead><tr>'+K.map(k=>'<th>'+esc(o.fields[k].label||k)+'</th>').join('')+(o.gridTotal?'<th style="text-align:right">Total</th>':'')+'</tr></thead><tbody><tr>'+K.map(k=>'<td style="padding:4px"><input data-xf="'+esc(k)+'" aria-label="'+esc(o.fields[k].label||k)+'" inputmode="decimal" style="width:100%;min-width:60px;text-align:right" value="'+esc(o.v[k])+'"'+(o.e[k]?' aria-invalid="true"':'')+'></td>').join('')+(o.gridTotal?'<td class="r" style="padding:4px 8px"><b id="xgtot">'+xGridSum(o)+'</b></td>':'')+'</tr></tbody></table></div>'+(bad?'<span class="err" role="alert" style="color:var(--bad,#b42318);font-size:12.5px">Fill every month (0 when there is no rate).</span>':'')}
document.addEventListener('input',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.xf;if(k&&XFM.on)XFM.on.v[k]=e.target.value},true);
document.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.xf;if(k&&XFM.on){XFM.on.v[k]=e.target.value;const f=XFM.on.fields[k];if(f&&f.re){(f.re(XFM.on.v));render()}}},true);
document.addEventListener('change',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.xfm;if(k&&XFM.on)XFM.on.v[k]=[...document.querySelectorAll('[data-xfm="'+k+'"]:checked')].map(x=>x.value).join(',')},true);
document.addEventListener('focusout',e=>{const o=XFM.on,k=e.target&&e.target.dataset&&e.target.dataset.xf;if(o&&k&&o.fields[k]&&o.fields[k].type==='money'){const v=xMoneyOut(xMoneyIn(e.target.value));e.target.value=v;o.v[k]=v}},true);
ACT.xfcancel=()=>{XFM.on=null;render()};
ACT.xfsave=()=>{const o=XFM.on;if(!o||SRV.busy)return;o.e={};const d={};Object.keys(o.fields).forEach(k=>{const f=o.fields[k],L_=xList(f);let v=String(o.v[k]==null?'':o.v[k]).trim();if(f.secret&&v===''&&o.vals)return;if(L_.length)v=xCode(L_,v);if(f.type==='money')v=xMoneyIn(v);if(f.required&&v==='')o.e[k]='This field is required.';d[k]=v});
 if(Object.keys(o.e).length){render();return}
 srvWork('Saving on the server…',async()=>{try{const msg=await o.ok(d);return ()=>{XFM.on=null;xAgain(o.r);if(msg)toast(esc(msg))}}
  catch(x){const E=x.errors||{};Object.keys(E).forEach(k=>{const p=k.replace(/^data\./,'');o.e[o.fields[p]?p:'_']=[].concat(E[k])[0]});if(!Object.keys(o.e).length)o.e._=x.message;return ()=>{render();const el=document.querySelector('[aria-invalid="true"]');if(el)el.focus()}}}).then(f=>f&&f())};

/* ---------- modules with the general flow ---------- */
const XMOD={},XNEXT={Open:['Approved','Rejected','Canceled'],Approved:['Closed','Open'],Closed:['Approved'],Active:['Inactive'],Inactive:['Active']},XWORD={Approved:'Approve',Rejected:'Reject',Canceled:'Cancel',Closed:'Close',Open:'Unapprove',Inactive:'Make inactive',Active:'Make active'};
const xModBtn=(m,from,to)=>m.buttons.includes(from==='Closed'?'Unpost':to==='Closed'?'Post':to==='Inactive'?'Delete':['Active','Canceled'].includes(to)?'Edit':'Approve');
function xModule(r){const P=xp(r),m=XMOD[r],t=m.title||srvName(r),lst=!m.process&&!m.approval;if(lst&&P.f===undefined)P.f='Active';if(!xLoad(r,async p=>{p.rows=await srvAll('modules/records?collection='+encodeURIComponent(r)+(p.f?'&status='+encodeURIComponent(p.f):''))}))return xWait(r,t);
 const K=Object.keys(m.fields).slice(0,m.employee?4:6),q=(P.q||'').toLowerCase(),val=(k,v)=>{const f=m.fields[k];return f.type==='money'&&v!==''&&v!=null?rp(+v):f.type==='date'?dfmt(v):xShow(xList(f),v)},R=P.rows.filter(x=>!q||JSON.stringify([x.employee_no,x.full_name,x.data]).toLowerCase().includes(q)),n=Math.max(1,Math.ceil(R.length/50)),pg=Math.min(P.lp||1,n);
 return ph(t,m.process?'Open → Approved → Closed':'')+'<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:8px;flex-wrap:wrap"><input id="xmq" data-chg="xmq" data-r="'+r+'" value="'+esc(P.q||'')+'" placeholder="Search, then Enter" aria-label="Search" style="max-width:240px">'+(lst?'':'<select data-chg="xpf" data-r="'+r+'" aria-label="Status" style="width:auto"><option value="">All</option>'+(m.process?['Open','Approved','Closed','Rejected','Canceled']:['Active','Inactive']).map(x=>'<option'+(P.f===x?' selected':'')+'>'+x+'</option>').join('')+'</select>')+'</div>'+
  '<div class="row" style="gap:6px">'+(lst?xStSel('xpf',r,P.f):'')+(m.buttons.includes('Add')?B('Add','xmadd',{p:1,sm:1,i:'plus',id:r}):'')+B('Download','xmcsv',{sm:1,i:'dl',id:r})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable([].concat(m.employee?[['Employee ID'],['Name']]:[],K.map(k=>[esc(xLab(r,k)),['money','num'].includes(m.fields[k].type)]),[['Status'],['']]),R.slice((pg-1)*50,pg*50).map(x=>'<tr>'+(m.employee?'<td class="mut">'+esc(x.employee_no||'')+'</td><td>'+esc(x.full_name||'')+'</td>':'')+K.map(k=>'<td'+(['money','num'].includes(m.fields[k].type)?' class="r"':'')+'>'+esc(val(k,x.data[k]))+'</td>').join('')+'<td>'+chipFor(x.status)+'</td><td><div class="row" style="gap:4px;flex-wrap:wrap">'+
   (m.buttons.includes('Edit')&&(!m.process||x.status==='Open')?B('Edit','xmedit',{sm:1,id:x.id,r}):'')+(m.buttons.includes('Delete')&&(!(m.process||m.approval)||x.status==='Open')?B('Delete','xmdel',{sm:1,id:x.id,r}):'')+(m.approval&&XFLOW[m.approval]?xFlowBtns(m,x,r):m.process||!m.process?(XNEXT[x.status]||[]).filter(s=>xModBtn(m,x.status,s)).map(s=>B(XWORD[s==='Approved'&&x.status==='Closed'?'Open':s].replace('Unapprove',x.status==='Closed'?'Reopen':'Unapprove'),'xmst',{sm:1,id:x.id+'|'+s,r})).join(''):'')+'</div></td></tr>'),'No records yet.')+
  (n>1?'<div class="tbar">'+B('Previous','xmpg',{sm:1,r,id:pg-1,dis:pg<2})+'<span class="mut small">Page '+pg+' of '+n+'</span>'+B('Next','xmpg',{sm:1,r,id:pg+1,dis:pg>=n})+'</div>':'')+'</section>'}
CHG.xmq=el=>{xp(el.dataset.r).q=el.value.trim();xp(el.dataset.r).lp=1};ACT.xmpg=(id,b)=>{xp(b.dataset.r).lp=+id;render()};
const xModForm=(r,x)=>{const m=XMOD[r],rid=srvId(),fields=Object.assign(m.employee&&!x?{employee_no:{type:'emp',required:true,label:'Employee',active:m.employee_scope||'active'}}:{},m.fields);
 xForm({t:(x?'Edit ':'Add ')+(m.title||srvName(r)),route:r,r,fields,vals:x?x.data:null,note:x&&x.employee_no?x.employee_no+' - '+x.full_name:'',ok:async d=>{const no=d.employee_no;if(!x&&m.employee)delete d.employee_no;
  if(x)await sapi('PUT','modules/records/'+x.id,{version:x.version,data:d});else await sapi('POST','modules/records',Object.assign({collection:r,request_id:rid,data:d},m.employee?{employee_no:no}:{}));return 'Saved on the server.'}})};
ACT.xmadd=r=>xModForm(r,null);ACT.xmedit=(id,b)=>{const x=xp(b.dataset.r).rows.find(z=>String(z.id)===String(id));if(x)xModForm(b.dataset.r,x)};
ACT.xmst=(id,b)=>{const r=b.dataset.r,[i,to]=String(id).split('|'),x=xp(r).rows.find(z=>String(z.id)===i);if(!x)return;const lab=String(b.title||b.getAttribute('aria-label')||b.textContent||'').trim()||to;openModal({k:'pmf',t:esc(x.full_name||(x.data&&x.data.kode)||XMOD[r].title||'')+': '+esc(lab)+'?',fs:'Reason'+(['Rejected','Canceled'].includes(to)?'*':'')+'#reason:area',act:'xmst',ctx:{r,x,to},ok:lab,i:'check'})};
PMOK.xmst=(o,M)=>{const {r,x,to}=M.ctx;xDo(r,'Saving…',()=>sapi('POST','modules/records/'+x.id+'/status',Object.assign({version:x.version,status:to},o.reason?{reason:o.reason}:{})),()=>'Status: '+to+'.')};
ACT.xmcsv=r=>{const m=XMOD[r],K=Object.keys(m.fields);offerCsv(m.title||r,toCsv((m.employee?['Employee ID','Name']:[]).concat(K.map(k=>xLab(r,k)),['Status']),xp(r).rows.map(x=>(m.employee?[x.employee_no,x.full_name]:[]).concat(K.map(k=>x.data[k]),[x.status]))))};

/* ---------- loans ---------- */
/* the server sends one page of the loans with its balances, and the total (3,000+ loans: 1.1 MB and 7 s at once before,
   09-12-2026); a new search or month starts at page 1; Reload and a saved change read the page again */
SRVX['/loan_elimination']=r=>{const P=xp(r);P.per=P.per||xToday().slice(0,7);const q=(P.q||'').trim();
 if(P.pgk!==q+'|'+P.per){P.pgk=q+'|'+P.per;pst(r).pg=1}const k=[P.per,q,pst(r).pg||1,pgSize(r)].join('|');
 if((P.key!==k||!P.st)&&P.busy!==k){P.busy=k;P.st='wait';sapi('GET','payroll/loans?state=open&period='+P.per+'&page='+(pst(r).pg||1)+'&limit='+pgSize(r)+(q?'&search='+encodeURIComponent(q):''))
  .then(d=>{P.rows=d.rows;P.total=+d.total||0;P.key=k;P.st='ok';delete P.err},e=>{P.err=e.message;P.key=k;P.st='err'}).then(()=>{if(P.busy===k)P.busy='';if(S.v===r&&!S.modal)render()})}
 if(!P.rows)return P.st==='err'?ph('Loan Elimination','')+'<div class="banner" role="alert">'+esc(P.err||'')+'</div>':xWait(r,'Loan Elimination');
 const R=P.rows,pg=pager(r,P.total);pg.s=0;if(P.key!==k)pg.html=pg.html.replace('</span></span>','</span><span role="status" class="chip">Loading…</span></span>');
 return ph('Loan Elimination','Loans with a balance left at the end of the chosen month; paid-off loans are not listed. A month with posted payroll cannot change.')+'<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:8px"><label class="row small" style="gap:6px" title="The balance of each loan at the end of this month (UAT 13-12-2026)"><b>Balance as of</b><input type="month" data-chg="xpper" data-r="'+r+'" value="'+P.per+'" aria-label="Balance as of (month)" style="width:170px"></label><input id="xmq" data-chg="xmq" data-r="'+r+'" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search"></div>'+B('Reload','xagain',{sm:1,id:r})+'</div>'+
  xTable([['Loan No.'],['Employee ID'],['Name'],['Loan Type'],['First month'],['Total',1],['Installment',1],['Paid',1],['Balance '+pfmt(P.per),1],['']],R.slice(pg.s,pg.s+pg.n).map(x=>'<tr><td class="mut">'+esc(x.number||'#'+x.id)+'</td><td>'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(nmOf('/loan_type',x.loan_type_code)||x.loan_type_code)+'</td><td>'+esc(pfmt(x.first_installment_period))+'</td><td class="r">'+xAmt(x.total)+'</td><td class="r">'+xAmt(x.installment)+'</td><td class="r">'+xAmt(x.paid)+'</td><td class="r">'+xAmt(x.outstanding)+'</td><td>'+
   (x.eliminated_at?'<span class="small">'+esc(dfmt(x.eliminated_at))+'</span> '+B('Unpost','xlundo',{sm:1,id:x.id,dis:!xBtn(r,'Unpost')}):B('Eliminate','xlel',{sm:1,id:x.id,dis:!(+x.outstanding>0)||!xBtn(r,'Edit')}))+'</td></tr>'),'No loans.')+pg.html+'</section>'};
const xLoan=id=>xp('/loan_elimination').rows.find(x=>String(x.id)===String(id));
ACT.xlel=id=>{const l=xLoan(id);xForm({t:'Eliminate the loan of '+l.full_name,route:'',r:'/loan_elimination',fields:{date:{type:'date',required:true},type:{type:'sel',options:['Deduct from salary (one time)','Paid in cash','Write-off'],required:true},reason:{type:'area',required:true}},vals:null,ok:async d=>{await sapi('POST','payroll/loans/'+l.id+'/eliminate',Object.assign({version:l.version},d));return 'The loan is eliminated.'}})};
ACT.xlundo=id=>openModal({k:'confirm',t:'Unpost this elimination?',b:'The loan continues as before. A deduction that it made is canceled.',ok:'Unpost',act:'xlundook',id,d:1,i:'undo'});
ACT.xlundook=id=>{const l=xLoan(id);xDo('/loan_elimination','Saving…',()=>sapi('POST','payroll/loans/'+l.id+'/undo',{version:l.version}),()=>'The elimination is unposted.')};

/* ---------- performance allowance rates ---------- */
SRVX['/tp_rate_annual']=r=>{const P=xp(r);if(!xLoad(r,async p=>{p.rows=await sapi('GET','payroll/rates')}))return xWait(r,'Variable Allowance Rate');
 /* only what was set is shown: one line per salary item; an old TP and IK version shows IK only when it has a rate (the user, 05-12-2026) */
 const sum=a=>String(Math.round((a||[]).reduce((t,v)=>t+(parseFloat(v)||0),0)*10000)/10000),zero=a=>!(a||[]).some(v=>+v),
  lines=x=>x.item?[[x.item+' - '+(nmOf('/komponen_gaji',x.item)||''),x.rate]]:[['TP (old version)',x.tp]].concat(zero(x.ik)?[]:[['IK (old version)',x.ik]]),
  cell=(x,f)=>lines(x).map(f).join('<br>');
 return ph('Variable Allowance Rate','Rates (%) per month for one salary item marked Variable. Save a draft, Approve it, then Post. A draft can be deleted; an approved rate is changed only after Unapprove. Payroll uses the newest posted version; a month already paid keeps its rate.')+'<section class="card" style="overflow:hidden"><div class="tbar"><b>'+P.rows.length+' version(s)</b><div class="row" style="gap:6px">'+B('Add','xradd',{sm:1,p:1,i:'plus',dis:!xBtn(r,'Edit')})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable([['Year'],['Salary Item'],['Scope'],['Code']].concat([['Version',1]],MON.map(m=>[m,1]),[['Total',1],['Status'],['']]),P.rows.map((x,i)=>'<tr><td>'+x.year+'</td><td>'+cell(x,l=>esc(l[0]))+'</td><td>'+esc(x.scope||'')+'</td><td>'+esc(x.code?x.code+' - '+(nmOf(RSC[x.scope],x.code)||''):'')+'</td><td class="r">'+esc(x.number)+'</td>'+MON.map((m,j)=>'<td class="r">'+cell(x,l=>esc(l[1][j]))+'</td>').join('')+'<td class="r"><b>'+cell(x,l=>sum(l[1]))+'</b></td><td>'+chipFor(x.status)+'</td><td><div class="row" style="gap:4px">'+(x.status==='Approved'?'':B(x.status==='Draft'?'Edit':'New version','xradd',{sm:1,id:i,dis:!xBtn(r,'Edit')}))+(x.status==='Draft'?B('Approve','xrapp',{sm:1,id:i+'|approve',dis:!xBtn(r,'Approve')})+B('Delete','xrdel',{sm:1,id:i,dis:!xBtn(r,'Delete')}):'')+(x.status==='Approved'?B('Unapprove','xrapp',{sm:1,id:i+'|unapprove',dis:!xBtn(r,'Approve')})+B('Post','xrpost',{sm:1,p:1,id:i,dis:!xBtn(r,'Post')}):'')+'</div></td></tr>'),'No rates yet.')+'</section>'};
const RSC={'Business Unit':'/unit_bisnis','Business Group':'/group_bisnis','Company':'/perusahaan'};
ACT.xradd=id=>{const P=xp('/tp_rate_annual'),x=id!==''&&id!=null&&P.rows[+id]||null,code=s=>String(s||'').split(' - ')[0],
  /* the code is chosen from the master of the scope (the user, 05-12-2026) */
  CO=v=>RSC[v.scope]?xMS(RSC[v.scope]).map(m=>m[0]+' - '+m[1]):[],
  /* items marked Variable on the Salary Item, method Individual, or calculated by Variable Allowance Rate (A5-57); not the basic salary */
  IT=refRows('/komponen_gaji').filter(k=>(k.variabel==='Yes'&&k.metode==='Individual'||k.sistem==='Variable Allowance Rate')&&!['I01','GP','KG003'].includes(k.kode)&&k.status!=='Inactive').map(k=>k.kode+' - '+k.nama),
  F={year:{type:'num',required:true},scope:{type:'sel',options:['All employees','Business Unit','Business Group','Company'],required:true,re:v=>{v.code=''}},
   code:{type:'sel',options:CO,label:'Code'},item:{type:'sel',options:IT,required:true,label:'Salary Item (Variable = Yes)'}},
  v={year:x?x.year:xToday().slice(0,4),scope:x?x.scope:'All employees',code:x&&x.code?(CO({scope:x.scope}).find(s=>code(s)===x.code)||x.code):'',item:x&&x.item?(IT.find(s=>code(s)===x.item)||''):''};
 MON.forEach((m,i)=>{F['rate'+i]={type:'num',required:true,label:m,grid:1};v['rate'+i]=x?(x.item?x.rate[i]:x.tp[i]):0});
 const same=d=>P.rows.find(y=>y.status==='Draft'&&String(y.year)===d.year&&y.scope===d.scope&&String(y.item||'')===code(d.item)&&String(y.code||'')===(d.scope==='All employees'?'':code(d.code)));
 xForm({t:'Variable Allowance Rate',route:'',r:'/tp_rate_annual',fields:F,vals:v,gridT:'Rate per month (%)',gridTotal:1,note:IT.length?'':'No salary item is marked Variable yet. Open Salary Item and set Variable = Yes, or Calculated by another module = Variable Allowance Rate, first.',ok:async d=>{if(d.scope!=='All employees'&&!d.code)throw new Error('Choose the code of the '+d.scope+'.');const o={year:+d.year,scope:d.scope,code:d.scope==='All employees'?'':code(d.code),item:code(d.item),rate:MON.map((m,i)=>String(d['rate'+i]).replace(',','.'))},y=same(d);if(y)o.version=y.version;await sapi('POST','payroll/rates',o);return 'The draft is saved. Approve and Post it to use it in payroll.'}})};
ACT.xrdel=id=>openModal({k:'confirm',t:'Delete this draft rate?',b:'The draft is removed. It was never used by payroll.',ok:'Delete',act:'xrdelok',id,d:1,i:'trash'});
ACT.xrdelok=id=>{const x=xp('/tp_rate_annual').rows[+id];xDo('/tp_rate_annual','Deleting…',()=>sapi('POST','payroll/rates/'+x.id+'/delete',{version:x.version}),()=>'The draft is deleted.')};
ACT.xrapp=id=>{const [i,a]=String(id).split('|'),x=xp('/tp_rate_annual').rows[+i];xDo('/tp_rate_annual','Saving…',()=>sapi('POST','payroll/rates/'+x.id+'/'+a,{version:x.version}),()=>a==='approve'?'The rates are approved. Post them to use them in payroll.':'The rates are a draft again.')};
ACT.xrpost=id=>{const x=xp('/tp_rate_annual').rows[+id];xDo('/tp_rate_annual','Posting…',()=>sapi('POST','payroll/rates/'+x.id+'/post',{version:x.version}),()=>'The rates are posted.')};

/* ---------- leave balances and attendance ---------- */
SRVX['/generate_cuti']=r=>{const P=xp(r);P.y=P.y||xToday().slice(0,4);if(!xLoad(r,async p=>{p.rows=await sapi('GET','leave/balances?year='+p.y)}))return xWait(r,'Generate Leave');const q=(P.q||'').toLowerCase(),R=P.rows.filter(x=>!q||(x.employee_no+' '+x.full_name).toLowerCase().includes(q)),n=v=>'<span class="num">'+(+v||0)+'</span>';
 return ph('Generate Leave','Balances come from the leave history. Generating never adds the same year twice.')+'<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:8px"><input data-chg="xyear" data-r="'+r+'" value="'+esc(P.y)+'" inputmode="numeric" maxlength="4" aria-label="Year" style="width:90px"><input id="xmq" data-chg="xmq" data-r="'+r+'" value="'+esc(P.q||'')+'" placeholder="Search employee, then Enter" aria-label="Search"></div><div class="row" style="gap:6px">'+B('Generate '+esc(P.y),'xlvgen',{sm:1,p:1,i:'play',dis:!xBtn(r,'Add')})+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  xTable([['Employee ID'],['Name'],['Leave Type'],['Entitled',1],['Taken',1],['Balance',1],['Expires']],R.slice(0,500).map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(x.leave_type_code)+'</td><td class="r">'+n(x.entitled)+'</td><td class="r">'+n(x.taken)+'</td><td class="r"><b>'+n(x.balance)+'</b></td><td>'+esc(dfmt(x.expires_on))+'</td></tr>'),'No leave for this year yet.')+(R.length>500?'<div class="tbar mut small">The first 500 of '+R.length+'. Use the search.</div>':'')+'</section>'};
CHG.xyear=el=>{if(/^(19|20)\d\d$/.test(el.value)){xp(el.dataset.r).y=el.value;xAgain(el.dataset.r)}};
ACT.xlvgen=()=>{const y=xp('/generate_cuti').y;openModal({k:'confirm',t:'Generate leave '+y+'?',b:'Active employees with enough service get the entitlement of the Leave Policy. Employees who already have it are skipped.',ok:'Generate',act:'xlvok',i:'play'})};
ACT.xlvok=()=>xDo('/generate_cuti','Generating…',()=>sapi('POST','leave/generate',{year:+xp('/generate_cuti').y}),x=>x.added+' added, '+x.existing+' already there, '+x.not_eligible+' not eligible.');
/* Leave balance in the details of Schedule Leave & Absence and Adjust Leave Entitlement (QA 11-12-2026): DB.leaveBal was loaded
   only by Severance, so "Entitlement" and "Annual Leave Balance" showed 0. The balances of the years of the list are read from
   leave/balances, and again after the list is reloaded (approve, post, unpost). */
{const LVR=['/leave_adjust','/leave_schedule'],LVB={};
 /* only the employees of the rows shown, per year (17-12-2026): the balances of everyone took 0.7 s here and seconds in production */
 const need_=r=>{const N={};(DB[r]||[]).forEach(x=>{const y=r==='/leave_adjust'?String(x.tahun||''):String(x.mulai||'').slice(0,4),n=String(x.nik||'');if(/^\d{4}$/.test(y)&&n&&!LVB[y+'|'+n])(N[y]||(N[y]=new Set())).add(n)});return N};
 const load=async N=>{for(const y of Object.keys(N)){const all=[...N[y]];for(let i=0;i<all.length;i+=100){const ns=all.slice(i,i+100);try{const rows=(await sapi('GET','leave/balances?year='+y+'&employee_no='+encodeURIComponent(ns.join(',')))).filter(b=>b.leave_type_code==='Annual Leave');
   DB.leaveBal=(DB.leaveBal||[]).filter(b=>+b.tahun!==+y||!ns.includes(String(b.nik))).concat(rows.map(b=>({nik:b.employee_no,nama:b.full_name,tahun:+y,tahun_jatah:+y,ent:+b.entitled||0,taken:(+b.entitled||0)-(+b.balance||0)})))}catch(e){ns.forEach(n=>delete LVB[y+'|'+n])}}}
  if(typeof srvKeep==='function')srvKeep('leaveBal')};
 const _l=srvLoad;srvLoad=function(route){if(LVR.includes(route))Object.keys(LVB).forEach(y=>delete LVB[y]);return _l.apply(this,arguments)};
 /* the paged read of a list (48) does not come through srvLoad above, so after Post or Unpost the old balance stayed and the
  * details showed "Present" wrong (12 → 11 posted showed 13 → 12): every change of a transaction reads the balances again (17-12-2026) */
 const _s=sapi;sapi=function(m,u){const p=_s.apply(this,arguments);if(m!=='GET'&&/^transactions/.test(String(u)))Promise.resolve(p).then(()=>Object.keys(LVB).forEach(k=>delete LVB[k]),()=>{});return p};
 const _r=render;render=function(){const out=_r.apply(this,arguments);
  if(SRV.ready&&LVR.includes(S.v)){const need=need_(S.v),ys=Object.keys(need);if(ys.length){ys.forEach(y=>need[y].forEach(n=>{LVB[y+'|'+n]=1}));load(need).then(()=>{if(LVR.includes(S.v)&&!S.modal)render()})}}
  return out}}
SRVX['/upload_attendance']=r=>{const P=xp(r);P.a=P.a||xToday().slice(0,8)+'01';P.z=P.z||xToday();P.tab=P.tab||'days';if(!xLoad(r,async p=>{p.d=await sapi('GET','attendance/'+p.tab+'?from='+p.a+'&to='+p.z+'&page='+p.pg)}))return xWait(r,'Attendance');const D=P.d,n=Math.max(1,Math.ceil(D.total/100));
 return ph('Attendance','A tap says IN or OUT: the first IN of a day is the time in and the last OUT the time out (taps without it, as in the First In And Last Out report of the attendance machine (.xls), uploaded as it is: the first and the last tap). The location and the shift follow the current work group and location of the employee. Payroll does not use attendance.')+'<section class="card" style="overflow:hidden"><div class="tbar"><div class="row" style="gap:8px;flex-wrap:wrap"><select data-chg="xatab" aria-label="View" style="width:auto"><option value="days"'+(P.tab==='days'?' selected':'')+'>Days</option><option value="taps"'+(P.tab==='taps'?' selected':'')+'>Taps</option></select><input type="date" data-chg="xadate" data-k="a" value="'+P.a+'" aria-label="From"><input type="date" data-chg="xadate" data-k="z" value="'+P.z+'" aria-label="To"></div>'+
  '<div class="row" style="gap:6px">'+(xBtn(r,'Add')?B('Add Attendance','xaadd',{sm:1,i:'plus'}):'')+B('Template','xatpl',{sm:1,i:'dl'})+(xBtn(r,'Upload')?'<label class="btn p sm" style="cursor:pointer">Upload Excel<input type="file" id="xattf" accept=".xlsx,.xls" style="position:absolute;width:1px;height:1px;opacity:0"></label>':'')+B('Reload','xagain',{sm:1,id:r})+'</div></div>'+
  (P.tab==='days'?xTable([['Employee ID'],['Name'],['Date'],['In'],['Out'],['Hours',1]],D.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(dfmt(x.work_date))+'</td><td>'+esc(String(x.time_in||'').slice(11,16))+'</td><td>'+esc(String(x.time_out||'').slice(11,16))+'</td><td class="r">'+(x.work_minutes==null?'':(x.work_minutes/60).toFixed(1))+'</td></tr>'))
   :xTable([['Employee ID'],['Name'],['Tap'],['IN/OUT'],['Source'],['Location'],['Reader']],D.rows.map(x=>'<tr><td class="mut">'+esc(x.employee_no)+'</td><td>'+esc(x.full_name)+'</td><td>'+esc(dfmt(String(x.tapped_at).slice(0,10))+' '+String(x.tapped_at).slice(11,16))+'</td><td>'+esc(x.direction||'')+'</td><td>'+esc(x.source)+'</td><td>'+esc(x.location_code||'')+'</td><td class="mut small">'+esc(x.device_code||'')+'</td></tr>')))+
  (n>1?'<div class="tbar">'+B('Previous','xppg',{sm:1,r,id:P.pg-1,dis:P.pg<2})+'<span class="mut small">Page '+P.pg+' of '+n+'</span>'+B('Next','xppg',{sm:1,r,id:P.pg+1,dis:P.pg>=n})+'</div>':'')+'</section>'};
CHG.xatab=el=>{Object.assign(xp('/upload_attendance'),{tab:el.value,pg:1});xAgain('/upload_attendance')};CHG.xadate=el=>{if(el.value){const P=xp('/upload_attendance'),k=el.dataset.k,o=k==='a'?'z':'a';if(P[o]&&(k==='a'?el.value>P.z:el.value<P.a))P[o]=el.value;Object.assign(P,{[k]:el.value,pg:1});xAgain('/upload_attendance')}};
/* A5-50 (19-12-2026): the template has IN/OUT instead of the location (the location and the shift follow the employee) */
ACT.xatpl=()=>saveXlsx('Attendance template',xlsxBuild([{name:'Attendance',rows:[['NIK (*)','Date (DD-MM-YYYY) (*)','Time (HH:MM) (*)','IN/OUT (*)']],opt:{head:1,freeze:1,textCols:[0,1,2,3],widths:[16,20,16,12]}}]));
/* A5-51 (19-12-2026): one tap added on the screen (the Add right of the menu); saved with the source Manual and the day made again */
ACT.xaadd=()=>xForm({t:'Add Attendance',note:'The location and the shift follow the current work group and location of the employee.',route:'/upload_attendance',r:'/upload_attendance',
 fields:{employee_no:{type:'emp',required:true,label:'Employee'},date:{type:'date',required:true,label:'Date'},time:{type:'text',required:true,label:'Time (HH:MM)'},direction:{type:'sel',options:['IN','OUT'],required:true,label:'IN/OUT'}},vals:{date:xToday()},
 ok:async d=>{const t=xTime(d.time);if(!t)throw Object.assign(new Error('The time is not HH:MM.'),{errors:{time:['The time is not HH:MM.']}});
  try{const o=await sapi('POST','attendance/taps',{manual:true,rows:[{employee_no:d.employee_no,date:d.date,time:t,direction:d.direction}]});return o.added?'The attendance is added.':'This tap was already there.'}
  catch(x){const E=x.errors||{},m={employee_no:'employee_no',date:'date',time:'time',direction:'direction'},o={};Object.keys(E).forEach(k=>{const f=(/^rows\.0\.(\w+)$/.exec(k)||[])[1];o[m[f]||'_']=E[k]});throw Object.assign(x,{errors:o})}}});
/* a time can be text or the part of a day that Excel keeps */
function xTime(v){if(v&&typeof v==='object'){const m=Math.round((v.num%1)*1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}const m=/^(\d{1,2})[:.](\d\d)(?::\d\d)?$/.exec(String(v||'').trim());return m&&+m[1]<24&&+m[2]<60?m[1].padStart(2,'0')+':'+m[2]:''}
/* in the capture phase on the window, before the upload of port 3100 */
window.addEventListener('change',async e=>{if(!e.target||e.target.id!=='xattf')return;e.stopImmediatePropagation();const f=e.target.files&&e.target.files[0];if(!f)return;e.target.value='';
 /* the First In And Last Out report of the attendance machine (.xls, or .xlsx with its columns) is read on the server (18-12-2026) */
 if(/\.xls$/i.test(f.name))return xAttMachine(f);
 let rows=[];const bad=[];try{const book=await xlsxReadAll(await f.arrayBuffer()),R=book[Object.keys(book)[0]]||[];if(R.slice(0,20).some(x=>[0,1,2,3,4,5,6,7,8].some(j=>/^personnel id$/i.test(nhS(x[j])))))return xAttMachine(f);const oldFile=/location/i.test(nhS((R[0]||[])[3]));/* an old template with Location Code: the location is not read any more, the taps have no IN/OUT */
  R.slice(1).forEach((x,i)=>{const c=[0,1,2,3].map(j=>x[j]);if(!c.some(v=>nhS(v)!==''))return;const rn=x.rn||i+2,d=nhDate(c[1]),t=xTime(c[2]),io=oldFile?'':nhS(c[3]).toUpperCase();if(!nhS(c[0]))bad.push('Row '+rn+': NIK is required');if(!d)bad.push('Row '+rn+': the date is not DD-MM-YYYY');if(!t)bad.push('Row '+rn+': the time is not HH:MM');
   if(!oldFile&&!['IN','OUT'].includes(io))bad.push('Row '+rn+': IN/OUT must be IN or OUT');
   rows.push({rn,v:Object.assign({employee_no:nhS(c[0]),date:d||'',time:t},io?{direction:io}:{})})})}catch(x){bad.push('This file cannot be read as an Excel workbook.')}
 if(!bad.length&&!rows.length)bad.push('The file has no data rows under the header.');if(rows.length>5000)bad.push('Use at most 5,000 rows per file.');if(bad.length){srvInfo('Nothing was saved',bad.slice(0,200));return}
 srvWork('Saving on the server…',async()=>{try{const o=await sapi('POST','attendance/taps',{rows:rows.map(x=>x.v)});return ()=>{xAgain('/upload_attendance');toast(o.added+' tap(s) added, '+o.existing+' were already there.')}}
  catch(x){const E=x.errors||{},L_=Object.keys(E).map(k=>{const m=/^rows\.(\d+)\./.exec(k);return (m?'Row '+rows[+m[1]].rn+': ':'')+[].concat(E[k])[0]});return ()=>srvInfo('Nothing was saved',L_.length?L_.slice(0,200):[x.message])}}).then(g=>g&&g())},true);

function xAttMachine(f){if(f.size>12*1024*1024){srvInfo('Nothing was saved',['The file is larger than 12 MB. Export a shorter period from the machine.']);return}
 srvWork('Reading the machine file and saving…',async()=>{try{const o=await sapi('POST','attendance/taps/machine',{file:await recFile64(f)}),k=o.skipped||{},L_=[o.added+' tap(s) added, '+o.existing+' were already there, '+o.days+' day(s) made again.'];
   if(k.unknown)L_.push(k.unknown+' ID(s) skipped: not an employee in HRIS, or outside your data scope (e.g. guests): '+k.unknown_ids.join(', ')+(k.unknown>k.unknown_ids.length?', …':''));
   if(k.future)L_.push(k.future+' tap(s) in the future skipped.');if(k.locked_days)L_.push(k.locked_days+' day(s) skipped: locked by a posted payroll.');
   return ()=>{xAgain('/upload_attendance');if(L_.length>1)srvInfo('Attendance machine file uploaded',L_);else toast(L_[0])}}
  catch(x){const E=x.errors||{},L_=Object.keys(E).map(k=>[].concat(E[k])[0]);return ()=>srvInfo('Nothing was saved',L_.length?L_:[x.message])}}).then(g=>g&&g())}

/* ---------- tax, BPJS and bank records of one employee ---------- */
const xOp=a=>({type:'sel',options:a}),xRf=(ref,l)=>({type:'ref',ref,label:l}),XSEC=l=>({type:'text',secret:true,label:l}),XPER={effective_from:{type:'date',required:true,label:'Start Date'},effective_to:{type:'date',label:'End Date (empty = no end)'}};
const XKIND={'/employee_ptkp':['PTKP',{code:Object.assign(xOp(['TK/0','TK/1','TK/2','TK/3','K/0','K/1','K/2','K/3']),{required:true,label:'PTKP'})}],'/employee_kpp':['KPP',{code:Object.assign(xRf('/kpp','KPP'),{required:true})},'The KPP changes only through a PCN, a New Employee or the KPP mapping (KPP Master › Members). The history cannot be changed here.'],
 '/employee_template_pph':['PPH_TEMPLATE',{code:Object.assign(xRf('/pph_template','PPh Template'),{required:true})}],
 '/employee_bpjs_kesehatan':['BPJS_HEALTH',{is_member:{type:'bool',required:true,label:'Registered'},code:xRf('/bpjs_kesehatan','Template'),registration_code:xRf('/npp_bpjs_kes','Business Unit'),member_no:XSEC('Member No.'),reason_code:xRf('/bpjs_kes_reason','Reason not registered')}],
 '/employee_bpjs_tk':['BPJS_EMPLOYMENT',{is_member:{type:'bool',required:true,label:'Registered'},code:xRf('/bpjs_tk','Template'),registration_code:xRf('/npp_bpjs_tk','NPP'),member_no:XSEC('Member No.')}],
 '/employee_bank_account':['BANK',{bank_code:xRf('/bank','Bank'),account:XSEC('Account No.'),account_holder:{type:'text',label:'Account Holder'},account_type:Object.assign(xOp(['TAB','CASH']),{required:true,label:'Account Type'})}]};
function xRecords(r){const P=xp(r),[kind,F,ro]=XKIND[r],can=b=>!ro&&xBtn(r,b),e=(DB[SRVPDC]||[]).find(x=>x.nik===P.nik),pick='<section class="card tbar" style="margin-bottom:16px"><label class="row small" style="gap:8px">Employee<input data-chg="xrec" data-r="'+r+'" list="xrecl" value="'+esc(e?e.nik+' - '+e.nama:P.typed||'')+'" placeholder="NIK or name" style="min-width:280px"></label><datalist id="xrecl">'+xEmps().map(x=>'<option value="'+esc(x[0]+' - '+x[1])+'">').join('')+'</datalist></section>',wip=e&&typeof wipHtml==='function'?'<div style="margin-bottom:16px">'+wipHtml(e.nik)+'</div>':'';
 if(!e)return ph(srvName(r),'Choose an employee.')+pick+(P.typed?'<div class="card empty">This employee is not found, or the name is used by more than one employee. Use the NIK.</div>':'');
 if(!xLoad(r,async p=>{p.rows=await sapi('GET','employees/'+e.id+'/records/'+kind)}))return xWait(r,srvName(r))+pick;const K=Object.keys(F),ended=x=>!!(x.effective_to&&x.effective_to<TODAY);
 return ph(srvName(r),ro||'Every change of period is a new record. Removed records stay in the history.')+pick+wip+'<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(e.nama)+'</b>'+(ro?'':B('Add','xrecadd',{sm:1,p:1,i:'plus',id:r,dis:!can('Add')}))+'</div>'+
  xTable([['Start Date'],['End Date']].concat(K.map(k=>[esc(F[k].label)]),[['Status']],ro?[]:[['']]),P.rows.map(x=>'<tr><td>'+esc(dfmt(x.effective_from))+'</td><td>'+esc(dfmt(x.effective_to))+'</td>'+K.map(k=>'<td>'+esc(xShow(xList(F[k]),x[k]))+(F[k].secret&&x[k]&&can('Edit')?' <button class="icb" data-act="xrecshow" data-r="'+r+'" data-id="'+x.id+'" aria-label="Show the number">'+ic('eye',14)+'</button>':'')+'</td>').join('')+'<td>'+chipFor(!x.is_active?'Removed':ended(x)?'Ended':'Active')+'</td>'+(ro?'':'<td>'+(x.is_active&&!ended(x)&&can('Edit')?'<div class="row" style="gap:4px">'+B('Edit','xrecedit',{sm:1,r,id:x.id})+B('Remove','xrecdel',{sm:1,r,id:x.id})+'</div>':'')+'</td>')+'</tr>'),'No records yet.')+'</section>'}
CHG.xrec=el=>{const P=xp(el.dataset.r);P.typed=el.value.trim();P.nik=xCode(xEmps(),el.value);P.st=''};
const xRecF=r=>Object.assign({},XKIND[r][1],XPER),xRecE=r=>DB[SRVPDC].find(x=>x.nik===xp(r).nik),xRecU=(r,x)=>'employees/'+xRecE(r).id+'/records/'+XKIND[r][0]+(x?'/'+x.id:''),xRecX=(r,id)=>xp(r).rows.find(x=>String(x.id)===String(id));
ACT.xrecadd=r=>{const e=xRecE(r);xForm({t:'Add: '+srvName(r),note:e.nik+' - '+e.nama,route:r,r,fields:xRecF(r),vals:null,ok:async d=>{await sapi('POST',xRecU(r),{data:d});return 'Saved on the server.'}})};
ACT.xrecedit=(id,b)=>{const r=b.dataset.r,e=xRecE(r),x=xRecX(r,id);xForm({t:'Edit: '+srvName(r),note:e.nik+' - '+e.nama,route:r,r,fields:xRecF(r),vals:x,ok:async d=>{await sapi('PUT',xRecU(r,x),{version:x.version,is_active:true,data:d});return 'Saved on the server.'}})};
ACT.xrecdel=(id,b)=>openModal({k:'confirm',t:'Remove this record?',b:'It does not count any more. It stays in the history.',ok:'Remove',act:'xrecdelok',id:b.dataset.r+'|'+id,d:1,i:'x'});
ACT.xrecdelok=id=>{const [r,i]=String(id).split('|'),x=xRecX(r,i);xDo(r,'Saving…',()=>sapi('PUT',xRecU(r,x),{version:x.version,is_active:false,data:{}}),()=>'The record is removed.')};
ACT.xrecshow=(id,b)=>{const r=b.dataset.r,x=xRecX(r,id);srvWork('Loading…',()=>sapi('POST',xRecU(r,x)+'/reveal').then(d=>()=>srvInfo('Number',[String(d.value||'')]),e=>()=>srvInfo('Not shown',[e.message]))).then(f=>f&&f())};

/* ---------- policies: the same screens; every change is saved on the server ---------- */
const XPOL={v:{},was:{}};const xPolPages=()=>POLPAGES.filter(x=>x.k!=='sec');
async function xPolicies(){const L_=await sapi('GET','policies');XPOL.v={};DB.policy={};L_.forEach(x=>{DB.policy[x.key]=x.data;XPOL.v[x.key]=x.version});xPolPages().forEach(x=>{XPOL.was[x.k]=JSON.stringify(pol(x.k))})}
const xPolBack=k=>{DB.policy[k]=JSON.parse(XPOL.was[k])};
const _save43=save;save=function(){if(SRV.ready&&!SRV.busy){const P_=xPolPages().find(x=>x.r===S.v);if(P_&&JSON.stringify(pol(P_.k))!==XPOL.was[P_.k]){const now=pol(P_.k),was=JSON.parse(XPOL.was[P_.k]),d={},k=P_.k;
  Object.keys(now).forEach(f=>{if(!/^(updated_|log|cnt)/.test(f)&&JSON.stringify(now[f])!==JSON.stringify(was[f]))d[f]=now[f]});
  if(d.num)d.num=Object.keys(d.num).reduce((o,n)=>{if(JSON.stringify(d.num[n])!==JSON.stringify((was.num||{})[n])){const z=d.num[n];o[n]={fmt:z.fmt,dig:+z.dig,reset:z.reset==='Yearly'?'Yearly':'Never'};if(z.method)o[n].method=z.method}return o},{});
  if(d.a1)d.a1={fmt:d.a1.fmt,dig:+d.a1.dig,reset:d.a1.reset==='Yearly'?'Yearly':'Never'};
  if(Object.keys(d).length)setTimeout(()=>srvWork('Saving on the server…',async()=>{let bad='';try{await sapi('PUT','policies/'+k,{version:XPOL.v[k]||0,data:d})}catch(e){bad=e.message}
   try{await xPolicies()}catch(e){xPolBack(k);bad=bad||e.message}return ()=>{const P=pst(P_.r);P.vals=null;render();if(bad)srvInfo('Not saved',[bad])}}).then(f=>f&&f()),0);else XPOL.was[k]=JSON.stringify(now)}}
 return _save43.apply(this,arguments)};

/* ---------- users, user groups, sign-in rules and audit (Administrator) ---------- */
const XADM='/user_manager',XBTN=['Add','Edit','Approve','Post','Unpost','Delete','Upload','Export'],xAdm=()=>SRV.me&&SRV.me.menus===null;
SRVX[XADM]=r=>{const P=xp(r);P.tab=P.tab||'users';if(!xAdm())return ph('User Manager','')+'<div class="card empty">Only for the Administrator.</div>';
 if(!xLoad(r,async p=>{[p.users,p.groups,p.sec]=await Promise.all([sapi('GET','users'),sapi('GET','access-groups'),sapi('GET','settings/security')])}))return xWait(r,'User Manager');const g=id=>(P.groups.find(x=>x.id===id)||{}).name||'';
 if(P.usf===undefined)P.usf='Active';if(P.gsf===undefined)P.gsf='Active';
 const tabs='<div class="row" style="gap:6px;margin-bottom:14px">'+[['users','Users'],['groups','User Groups'],['sec','Sign-in Rules']].map(x=>B(x[1],'xutab',{sm:1,p:P.tab===x[0],id:x[0]})).join('')+'</div>';let h;
 if(P.tab==='users')h='<div class="tbar"><b>'+P.users.length+' user(s)</b><div class="row" style="gap:6px">'+xStSel('xusf',r,P.usf)+B('Add user','xuadd',{sm:1,p:1,i:'plus'})+'</div></div>'+xTable([['User ID'],['Name'],['NIK'],['Group'],['Last sign-in'],['Status'],['']],xStRows(P.users,P.usf).map(u=>'<tr><td><b>'+esc(u.user_id)+'</b></td><td>'+esc(u.name)+'</td><td>'+esc(u.employee_no||'')+'</td><td>'+esc(g(u.group_id))+'</td><td>'+esc(srvTime(u.last_login_at))+'</td><td>'+chipFor(u.status)+(u.locked_until?' <span class="small">Locked</span>':'')+'</td><td><div class="row" style="gap:4px">'+B('Edit','xuadd',{sm:1,id:u.id})+B('Reset password','xureset',{sm:1,id:u.id})+'</div></td></tr>'));
 else if(P.tab==='groups')h='<div class="tbar"><b>'+P.groups.length+' group(s)</b><div class="row" style="gap:6px">'+xStSel('xgsf',r,P.gsf)+B('Add group','xgadd',{sm:1,p:1,i:'plus'})+'</div></div>'+xTable([['Code'],['Name'],['Type'],['Menus',1],['Companies'],['Status'],['']],xStRows(P.groups,P.gsf).map(x=>'<tr><td><b>'+esc(x.code)+'</b></td><td>'+esc(x.name)+'</td><td>'+esc(x.type)+'</td><td class="r">'+(x.type==='Administrator'?'All':(x.menus||[]).length)+'</td><td>'+esc(x.type==='Administrator'||(x.member_rule||{}).trustee==='All'?'All':(x.companies||[]).join(', '))+'</td><td>'+chipFor(x.status)+'</td><td><div class="row" style="gap:4px">'+B('Edit','xgadd',{sm:1,id:x.id})+(x.type==='Administrator'?'':B('Menus','xgmenu',{sm:1,id:x.id}))+(x.is_core?'':B('Delete','xgdel',{sm:1,id:x.id}))+'</div></td></tr>'));
 else{const s=P.sec.value||P.sec;h='<div class="tbar"><b>Sign-in rules</b>'+B('Edit','xsec',{sm:1,p:1})+'</div>'+xTable([['Rule'],['Value']],[['Shortest password',s.min],['Letters, digits and symbols',s.complex],['Wrong passwords before the lock',s.lock],['Days before a password must change (0 = never)',s.exp],['Minutes without activity before sign out',s.sess]].map(x=>'<tr><td>'+x[0]+'</td><td>'+esc(String(x[1]))+'</td></tr>'))}
 return ph('User Manager','New users and reset passwords get a one-time password that must be changed at the first sign-in.')+tabs+'<section class="card" style="overflow:hidden">'+h+'</section>'};
ACT.xutab=id=>{xp(XADM).tab=id;render()};
const xOnce=d=>d&&d.one_time_password?setTimeout(()=>srvInfo('One-time password',['User ID: '+d.user.user_id,'One-time password: '+d.one_time_password,'It is shown only now. Give it to the user in a safe way. It must be changed at the first sign-in.']),50):0;
ACT.xuadd=id=>{const P=xp(XADM),u=P.users.find(x=>String(x.id)===String(id)),G=P.groups.filter(x=>x.status==='Active'||u&&x.id===u.group_id),gn=x=>x.code+' - '+x.name;
 xForm({t:u?'Edit user '+u.user_id:'Add user',route:'',r:XADM,fields:Object.assign(u?{}:{user_id:{type:'text',required:true,label:'User ID'}},{name:{type:'text',required:true,label:'Name'},employee_no:{type:'emp',label:'Employee'},email:{type:'email',label:'E-mail'},group:{type:'sel',options:G.map(gn),required:true,label:'User Group'},status:{type:'sel',options:['Active','Inactive'],required:true,label:'Status'}}),
  vals:u?Object.assign({},u,{group:(G.find(x=>x.id===u.group_id)&&gn(G.find(x=>x.id===u.group_id)))||''}):{status:'Active'},ok:async d=>{const b={name:d.name,employee_no:d.employee_no||null,email:d.email||null,group_id:(G.find(x=>gn(x)===d.group)||{}).id,status:d.status,is_admin_view:u?!!u.is_admin_view:false};
   if(u){['initiator','extra_menus','extra_menu_release','extra_data_scope'].forEach(k=>{if(u[k]!=null)b[k]=u[k]});await sapi('PUT','users/'+u.id,Object.assign({version:u.version},b));return 'The user is saved.'}xOnce(await sapi('POST','users',Object.assign({user_id:d.user_id},b)));return 'The user is added.'}})};
ACT.xureset=id=>{const u=xp(XADM).users.find(x=>String(x.id)===String(id));openModal({k:'confirm',t:'Reset the password of '+esc(u.user_id)+'?',b:'The user is signed out and gets a one-time password.',ok:'Reset',act:'xuresetok',id,i:'key'})};
ACT.xuresetok=id=>{const u=xp(XADM).users.find(x=>String(x.id)===String(id));xDo(XADM,'Saving…',()=>sapi('POST','users/'+u.id+'/reset-password',{version:u.version}),d=>{xOnce(d);return 'The password is reset.'})};
const xCodes=v=>String(v||'').split(',').map(x=>x.trim()).filter(Boolean),xGroupBody=x=>({name:x.name,member_rule:x.member_rule||{member:'User',trustee:'All'},criteria:Object.assign({org:false,jl:false,loc:false,dep:false},x.criteria),data_scope:Object.assign({loc:[],jl:[],org:[]},x.data_scope),companies:x.companies||[],menus:x.menus||[],status:x.status||'Active'});
const XSC={loc:['/lokasi','Locations'],jl:['/tingkat_jabatan','Job Levels'],org:['/department','Organizations']};
ACT.xgadd=id=>{const x=xp(XADM).groups.find(z=>String(z.id)===String(id)),b=xGroupBody(x||{}),F=Object.assign(x?{}:{code:{type:'text',required:true,label:'Code'},type:{type:'sel',options:['Ordinary','Administrator'],required:true,label:'Type'}},{name:{type:'text',required:true,label:'Name'},trustee:{type:'sel',options:['All','Selected'],required:true,label:'Companies'},companies:{type:'text',label:'Company codes (for Selected, separated by commas)'}}),v={name:b.name||'',trustee:b.member_rule.trustee||'All',companies:b.companies.join(', '),status:b.status,type:'Ordinary'};
 Object.keys(XSC).forEach(k=>{F['on_'+k]={type:'bool',required:true,label:'Limit by '+XSC[k][1]};F['in_'+k]={type:'text',label:XSC[k][1]+' (codes, separated by commas)'};v['on_'+k]=b.criteria[k]?'Yes':'No';v['in_'+k]=(b.data_scope[k]||[]).join(', ')});F.status={type:'sel',options:['Active','Inactive'],required:true,label:'Status'};
 xForm({t:x?'Edit group '+x.code:'Add group',route:'',r:XADM,fields:F,vals:v,note:'An ordinary group gets its menus with the button Menus, after the group is saved.',ok:async d=>{b.name=d.name;b.status=d.status;b.member_rule=Object.assign({},b.member_rule,{trustee:d.trustee});b.companies=d.trustee==='All'?[]:xCodes(d.companies).map(c=>xCode(xMS('/perusahaan'),c));
  Object.keys(XSC).forEach(k=>{b.criteria[k]=d['on_'+k]==='Yes';b.data_scope[k]=xCodes(d['in_'+k]).map(c=>xCode(xMS(XSC[k][0]),c))});if(x)await sapi('PUT','access-groups/'+x.id,Object.assign({version:x.version},b));else await sapi('POST','access-groups',Object.assign({code:d.code,type:d.type},b));return 'The group is saved.'}})};
ACT.xgmenu=id=>{const x=xp(XADM).groups.find(z=>String(z.id)===String(id)),M={};(x.menus||[]).forEach(m=>{M[m.route]=m.buttons});XFM.menu={x,M};render();window.scrollTo(0,0)};
/* the two tabs of Audit Trail have their own right (the user, 16-12-2026) */
const XMLBL={'/audit_trail':'Audit Trail › All Activity','/trn_cnb_diary':'Audit Trail › Payroll Log'};
function xMenuHtml(){const {x,M}=XFM.menu,q=(XFM.mq||'').toLowerCase(),R=[...new Set(Object.keys(IDX_R).concat(Object.keys(SRV.types),Object.keys(XMOD),Object.keys(M)))].filter(r=>r!=='/dashboard'&&r!==XADM&&/^\/[a-z0-9_/-]+$/.test(r)).map(r=>[r,XMLBL[r]||(IDX_R[r]||{}).l||(XMOD[r]||{}).title||srvName(r)]).filter(z=>!q||(z[0]+' '+z[1]).toLowerCase().includes(q)).sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
 return ph('Menus of '+esc(x.name),'Tick Open to give a menu, and then its buttons.')+'<section class="card" style="overflow:hidden"><div class="tbar"><input data-chg="xfmq" value="'+esc(XFM.mq||'')+'" placeholder="Search menu, then Enter" aria-label="Search menu" style="max-width:260px"><div class="row" style="gap:6px">'+B('Save','xgsave',{p:1,sm:1,i:'check'})+B('Cancel','xgcancel',{sm:1})+'</div></div>'+
  xTable([['Menu'],['Open']].concat(XBTN.map(b=>[b])),R.map(z=>'<tr><td>'+esc(z[1])+'<div class="mut small">'+esc(z[0])+'</div></td>'+['Open'].concat(XBTN).map(b=>'<td><input type="checkbox" data-chg="xgck" data-r="'+esc(z[0])+'" data-k="'+b+'" aria-label="'+esc(b+' '+z[1])+'"'+(b==='Open'?M[z[0]]?' checked':'':(M[z[0]]||[]).includes(b)?' checked':'')+(b!=='Open'&&!M[z[0]]?' disabled':'')+'></td>').join('')+'</tr>'))+'</section>'}
CHG.xfmq=el=>{XFM.mq=el.value};CHG.xgck=el=>{const M=XFM.menu.M,r=el.dataset.r,k=el.dataset.k;if(k==='Open'){if(el.checked)M[r]=M[r]||[];else delete M[r]}else if(M[r])M[r]=el.checked?M[r].concat(k):M[r].filter(b=>b!==k)};
ACT.xgcancel=()=>{XFM.menu=null;render()};
ACT.xgsave=()=>{const {x,M}=XFM.menu,b=xGroupBody(x);b.menus=Object.keys(M).map(route=>({route,buttons:M[route]}));XFM.menu=null;xDo(XADM,'Saving…',()=>sapi('PUT','access-groups/'+x.id,Object.assign({version:x.version},b)),()=>'The menus are saved.')};
ACT.xsec=()=>{const s=xp(XADM).sec,v=s.value||s;xForm({t:'Sign-in rules',route:'',r:XADM,fields:{min:{type:'num',required:true,label:'Shortest password (8-64)'},complex:{type:'bool',required:true,label:'Letters, digits and symbols'},lock:{type:'num',required:true,label:'Wrong passwords before the lock (1-20)'},exp:{type:'num',required:true,label:'Days before a password must change (0 = never)'},sess:{type:'num',required:true,label:'Minutes without activity before sign out (1-480)'}},vals:v,
 ok:async d=>{await sapi('PUT','settings/security',{version:s.version,min:+d.min,complex:d.complex,lock:+d.lock,exp:+d.exp,sess:+d.sess});return 'The rules are saved.'}})};
const XAUD='/audit_trail',xTxt=v=>{const s=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);return s.length>240?s.slice(0,240)+'…':s};
/* the All Activity tab of Audit Trail; 50-hris-system.js draws the menu with its tabs (the user, 16-12-2026) */
const xAudAll=r=>{const P=xp(r);if(!xLoad(r,async p=>{const d=await sapi('GET','audit-logs?tab=all&limit=100'+(p.before?'&before_id='+p.before:'')+(p.q?'&record='+encodeURIComponent(p.q):''));p.rows=d.rows||d}))return P.st==='err'?'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.err||'')+'</span></div>'+B('Try again','xagain',{id:r}):'<div class="card empty" role="status">Loading from the server…</div>';const last=P.rows.length?P.rows[P.rows.length-1].id:0;
 return '<section class="card" style="overflow:hidden"><div class="tbar"><input id="xmq" data-chg="xaq" value="'+esc(P.q||'')+'" placeholder="Search record, then Enter" aria-label="Search record">'+B('Newest','xanew',{sm:1})+'</div>'+
  xTable([['Time'],['User'],['Action'],['Result'],['Menu'],['Record'],['Before'],['After']],P.rows.map(x=>'<tr><td class="small">'+esc(srvTime(x.occurred_at))+'</td><td>'+esc(x.user_code||'')+'</td><td>'+esc(x.action)+'</td><td>'+esc(x.result)+'</td><td class="small">'+esc(x.route||'')+'</td><td class="small">'+esc(x.record||'')+(x.detail?'<div class="mut">'+esc(xTxt(x.detail))+'</div>':'')+'</td><td class="small" style="max-width:240px;overflow-wrap:anywhere">'+esc(xTxt(x.before_value))+'</td><td class="small" style="max-width:240px;overflow-wrap:anywhere">'+esc(xTxt(x.after_value))+'</td></tr>'))+
  (P.rows.length>=100?'<div class="tbar">'+B('Older','xaold',{sm:1,id:last})+'</div>':'')+'</section>'};
SRVX[XAUD]=r=>ph('Audit Trail','Nobody can change or delete the audit. Salaries and passwords are not shown.')+xAudAll(r);
CHG.xaq=el=>{Object.assign(xp(XAUD),{q:el.value.trim(),before:0,st:''})};ACT.xaold=id=>{xp(XAUD).before=+id;xAgain(XAUD)};ACT.xanew=()=>{Object.assign(xp(XAUD),{before:0,q:''});xAgain(XAUD)};

/* ---------- payments of BPJS and PPh 21 (one row per month and registration) ---------- */
const XPAID={'/rpt_jamsostek':['BPJS_TK','BPJS TK'],'/rpt_bpjs_kes':['BPJS_KES','BPJS Kesehatan'],'/rpt_pph_rekap':['PPH21','PPh 21']};
ACT.xpaid=r=>{XFM.paid={r,per:XFM.paid&&XFM.paid.r===r?XFM.paid.per:xToday().slice(0,7),st:''};xPaidLoad()};
function xPaidLoad(){const p=XFM.paid;p.st='wait';render();sapi('GET','payroll/statutory?type='+XPAID[p.r][0]+'&period='+p.per).then(d=>{p.rows=d;p.st='ok'},e=>{p.err=e.message;p.st='err'}).then(()=>{if(XFM.paid===p)render()})}
function xPaidHtml(){const p=XFM.paid;return ph('Payment data: '+XPAID[p.r][1],'A record of what was paid. It does not change payroll.')+'<section class="card" style="overflow:hidden"><div class="tbar"><input type="month" data-chg="xpdper" value="'+p.per+'" aria-label="Month" style="width:170px"><div class="row" style="gap:6px">'+B('Add','xpdadd',{sm:1,p:1,i:'plus',dis:!xBtn(p.r,'Edit')})+B('Back to the report','xpdback',{sm:1})+'</div></div>'+
 (p.st==='ok'?xTable([['Registration'],['Reference'],['Date'],['Amount',1],['']],p.rows.map((x,i)=>'<tr><td>'+esc(x.registration_code||'')+(x.employee_no?' · '+esc(x.employee_no):'')+'</td><td>'+esc(x.reference_number||'')+'</td><td>'+esc(dfmt(x.payment_date))+'</td><td class="r">'+xAmt((x.amounts||{}).total)+'</td><td>'+(x.employee_no?'':B('Edit','xpdadd',{sm:1,id:i,dis:!xBtn(p.r,'Edit')}))+'</td></tr>'),'No payment data for this month.'):'<div class="empty">'+esc(p.st==='err'?p.err:'Loading…')+'</div>')+'</section>'}
CHG.xpdper=el=>{if(/^\d{4}-\d\d$/.test(el.value)){XFM.paid.per=el.value;setTimeout(xPaidLoad,0)}};ACT.xpdback=()=>{XFM.paid=null;render()};
ACT.xpdadd=id=>{const p=XFM.paid,x=id!==''&&id!=null?p.rows[+id]:null;xForm({t:'Payment data: '+XPAID[p.r][1]+' '+pfmt(p.per),route:'',r:p.r,fields:Object.assign(x?{}:{registration_code:{type:'text',label:'Registration (NPP, business unit or tax office)'}},{reference_number:{type:'text',label:'Reference number'},payment_date:{type:'date',label:'Payment date'},total:{type:'money',required:true,label:'Amount'}}),vals:x?Object.assign({},x,{total:(x.amounts||{}).total}):{},
 ok:async d=>{await sapi('POST','payroll/statutory',Object.assign({type:XPAID[p.r][0],period:p.per,registration_code:x?x.registration_code:d.registration_code||'',reference_number:d.reference_number||null,payment_date:d.payment_date||null,amounts:Object.assign({},x&&x.amounts,{total:d.total})},x?{version:x.version}:{}));setTimeout(xPaidLoad,0);return 'The payment data is saved.'}})};

/* ---------- pages, menus and start ---------- */
Object.keys(XKIND).forEach(r=>{SRVX[r]=xRecords});
const _page43=page;page=function(){const r=S.v;if(!SRV.me||!SRV.ready||!S.auth)return _page43.apply(this,arguments);
 if(XFM.on&&XFM.on.r===r)return xFormHtml();if(XFM.menu&&r===XADM)return xMenuHtml();if(XFM.paid&&XFM.paid.r===r)return xPaidHtml();
 if(xPolPages().some(x=>x.r===r)&&canMenu(r))return V.policy(r);if(r==='/policy_security')return ph('Security Policy','')+'<div class="card empty">The sign-in rules are in User Manager.</div>';
 const h=_page43.apply(this,arguments);return XPAID[r]&&XRP.st==='ok'&&xBtn(r,'Edit')?'<div class="row" style="justify-content:flex-end;margin-bottom:8px">'+B('Payment data','xpaid',{sm:1,id:r})+'</div>'+h:h};
const _go43=go;go=function(){XFM.on=XFM.menu=XFM.paid=null;return _go43.apply(this,arguments)};
/* the start page also shows the new menus */
const _home43=srvHome;srvHome=function(){const open=r=>canMenu(r),btn=r=>'<button class="card" data-act="nav" data-id="'+esc(r)+'" style="padding:14px 16px;text-align:left;cursor:pointer;min-width:0"><b>'+esc((XPAY[r]||{})[1]||(XMOD[r]||{}).title||(IDX_R[r]||{}).l||srvName(r))+'</b></button>',
  sec=(t,L_)=>{L_=L_.filter(open);return L_.length?'<h2 style="font-size:17px;margin:0">'+t+'</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:12px;margin:10px 0 24px">'+L_.map(btn).join('')+'</div>':''};
 return _home43()+sec('Payroll',Object.keys(XPAY).concat(XFIN,'/loan_elimination','/tp_rate_annual'))+sec('Reports',XREP)+sec('Tax, BPJS and bank',Object.keys(XKIND))+sec('Leave and attendance',['/generate_cuti','/upload_attendance'])+sec('Other modules',Object.keys(XMOD))+sec('Setup',xPolPages().map(x=>x.r).concat(xAdm()?[XADM]:[],XAUD))};
/* called by the start, after the sign-in data and before the first page */
const _srvLists43=srvLists;srvLists=async function(){const out=await _srvLists43.apply(this,arguments);await xPolicies();
 (await sapi('GET','modules')).forEach(m=>{if(m.collection===NEW)return;XMOD[m.collection]=m;SRVX[m.collection]=xModule;LIVE.add(m.collection)});
 const all=SRV.me.menus===null,B_=all?['Add','Edit','Approve','Post','Unpost','Export']:(SRV.me.menus||{})[NEW];if(B_){SRV.types[NEW]={type:NEW,fields:{},buttons:B_,posting:true};LIVE.add(NEW)}
 Object.keys(SRVX).concat(XREP,xPolPages().map(x=>x.r)).forEach(r=>LIVE.add(r));return out};
const _canMenu43=canMenu;canMenu=function(r){return !!XMOD[r]||_canMenu43.apply(this,arguments)};

/* every master list can be downloaded to Excel (wish of the user, 02-12-2026): the rows of the search and filters,
 * all pages, with the columns and values as the list shows them */
// a template is inert: no image loads and no event handler runs while the text is read (pen test 03-12-2026)
const xHtmlTxt=h=>{const d=document.createElement('template');d.innerHTML=String(h==null?'':h);return d.content.textContent.replace(/\s+/g,' ').trim()};
const _vList43=vList;vList=function(route){const h=_vList43.apply(this,arguments);if(!SRV.ready||!SRV.cols[route]||typeof h!=='string')return h;
 const btn=B('Download Excel','mxl',{i:'dl',r:route});
 return h.replace(/(<div class="ph[^"]*"><div>[\s\S]*?<\/div>)(<div class="row">)?/,(m,a,b)=>a+'<div class="row">'+btn+(b?'':'</div>'))};
ACT.mxl=(id,b)=>{const route=b.dataset.r,c=CFG[route],cols=dcols(c),R=rowsOf(route);
 const rows=[cols.map(x=>({v:en(x.l)||x.l,s:1}))].concat(R.map(r=>cols.map(x=>{if(isNum(c,x.k)&&r[x.k]!==''&&r[x.k]!=null&&!isNaN(+r[x.k]))return {v:+r[x.k]};return xT(xHtmlTxt(dcell(c,x,r)))})));
 const title=en(c.ti||(IDX_R[route]||{}).l||route);
 saveXlsx(title,xlsxBook([{name:title.slice(0,31).replace(/[\/?*[\]:]/g,' '),rows,opt:{widths:cols.map(x=>Math.min(40,Math.max(10,String(en(x.l)||x.l).length+4))),freezeRow:1}}]));toast(R.length+' row(s) in the Excel file.')};
/* the same button on the other pages (checked page by page with the user, 02-12-2026):
 * - a master page that is drawn in its own way (Job Title of Job Title Design, Salary Template, KPP …): the whole master;
 * - a list or overview of a workspace (Company List, Organization List, Job Titles per Organization …): the table on the screen */
const XMXL={jtlist37:'/posisi',ogdetail:'/org_group',lglist:'/lokasi_group'};
const xMxlBtn=(h,btn)=>/data-act="(mxl|tblxl)"/.test(h)?h:(/<div class="ph[^"]*"><div>/.test(h)?h.replace(/(<div class="ph[^"]*"><div>[\s\S]*?<\/div>)(<div class="row">)?/,(m,a,b)=>a+'<div class="row">'+btn+(b?'':'</div>')):'<div class="row" style="justify-content:flex-end;margin-bottom:10px">'+btn+'</div>'+h);
const _vbws43=V.bws;V.bws=route=>{const h=_vbws43(route);if(!SRV.ready||typeof h!=='string')return h;const P=pst(route),k=P.bt||'';
 return h.replace(/(<div class="bws-b">)([\s\S]*)(<\/div><\/div>)$/,(m,a,body,z)=>{if(/data-act="mxl"/.test(body))return m;
  const r=XMXL[k]||(k[0]==='/'&&SRV.cols[k]?k:null),btn=r?B('Download Excel','mxl',{i:'dl',r}):/<table/.test(body)?B('Download Excel','tblxl',{i:'dl',id:k}):'';return btn?a+xMxlBtn(body,btn)+z:m})};
const _page43x=page;page=function(){const h=_page43x.apply(this,arguments),r=S.v;if(!SRV.ready||typeof h!=='string'||!SRV.cols[r]||!SRV.cols[r].full||/data-act="mxl"/.test(h)||!CFG[r]||!CFG[r].C)return h;return xMxlBtn(h,B('Download Excel','mxl',{i:'dl',r}))};
ACT.tblxl=(id,b)=>{const box=b.closest('.bws-b')||document.getElementById('main'),T=[...box.querySelectorAll('table')].find(t=>t.tBodies[0]&&t.tBodies[0].rows.length);if(!T){toast('There is no table to download.','err');return}
 const H=[...T.tHead?T.tHead.rows[T.tHead.rows.length-1].cells:[]].map(c=>c.textContent.trim()),keep=H.map((h,i)=>h&&!/^(action|select)$/i.test(h)?i:-1).filter(i=>i>=0);
 const rows=[keep.map(i=>({v:H[i],s:1}))].concat([...T.tBodies[0].rows].filter(tr=>tr.cells.length===H.length).map(tr=>keep.map(i=>xT(tr.cells[i].textContent.replace(/\s+/g,' ').trim()))));
 const title=((box.querySelector('.bws-ph h2,.ph h1,h2')||{}).textContent||'HRIS list').trim();
 saveXlsx(title,xlsxBook([{name:title.slice(0,31).replace(/[\/?*[\]:]/g,' '),rows,opt:{widths:keep.map(()=>22),freezeRow:1}}]));toast((rows.length-1)+' row(s) in the Excel file.')};

/* ===== Job Title: MPP is set on the job title (not in SO Setup); the list shows MPP, Current (active employees with
 * the job title) and Vacant; Job Title Design shows the same list, 25 rows per page (the user, 03-12-2026) ===== */
addF('/posisi','MPP (Man Power Plan)#mpp:num','point');
(function(){const c=CFG['/posisi'];if(!c||!c.C)return;[['mpp','MPP'],['__cur','Current'],['__vac','Vacant']].forEach(([k,l])=>{if(!c.C.some(x=>x.k===k))c.C.push({k,l})});c._D=null})();
const _vList43m=vList;vList=function(route){if(route==='/posisi'&&SRV.ready){const N={};EMP().forEach(e=>{if(e.status==='Active'&&e.kode_posisi)N[e.kode_posisi]=(N[e.kode_posisi]||0)+1});
  (DB['/posisi']||[]).forEach(p=>{p.__cur=N[p.kode]||0;p.__vac=p.mpp!==''&&p.mpp!=null?Math.max(0,+p.mpp-p.__cur):''});/* counted on the screen, not a change */srvKeep('/posisi')}return _vList43m.apply(this,arguments)};
if(typeof BWV!=='undefined')BWV.jtlist37=route=>vList('/posisi');

/* Delete of an access group without users (the user, 05-12-2026) */
ACT.xgdel=id=>openModal({k:'confirm',t:'Delete this group?',b:'Only a group without users can be deleted. Its menus and companies go with it.',ok:'Delete',act:'xgdelok',id,d:1,i:'trash'});
ACT.xgdelok=id=>{const x=xp(XADM).groups.find(z=>String(z.id)===String(id));if(!x)return;xDo(XADM,'Deleting…',()=>sapi('POST','access-groups/'+x.id+'/delete',{version:x.version}),()=>'The group is deleted.')};

/* ===== Next number (preview) of Setup › Policy from the counters of the server (QA, 08-12-2026) =====
 * Before, the preview counted in the browser (employees + 11, or 0 for PCN/VIO/AWD), so it showed 2026120205 and
 * PCN/2026/0001 while the server gives 2026120002 and PCN/2026/0002. GET policies/numbers gives the last number of each
 * counter; the browser formats it with the format on the screen, so a format being edited is previewed too. */
const XNUM={t:0,w:null,m:null};
function xNumApply(){if(!XNUM.m)return;DB.policy=DB.policy||{};const c=DB.policy.cnt={};DB.policy.cntSrv=1;
 Object.keys(XNUM.m).forEach(k=>Object.keys(XNUM.m[k]).forEach(s=>Object.keys(XNUM.m[k][s]).forEach(rk=>{c[k+'.'+s+(rk==='all'?'':'.'+rk)]=+XNUM.m[k][s][rk]||0})))}
const _xPolicies43n=xPolicies;xPolicies=async function(){const out=await _xPolicies43n.apply(this,arguments);xNumApply();return out};
const _page43n=page;page=function(){const r=S.v;
 if(SRV.ready&&S.auth&&/^\/policy_/.test(String(r))&&!XNUM.w&&Date.now()-XNUM.t>15000){XNUM.t=Date.now();
  XNUM.w=sapi('GET','policies/numbers').then(m=>{XNUM.m=m||{};xNumApply()}).catch(()=>{}).finally(()=>{XNUM.w=null;if(S.v===r)render()})}
 return _page43n.apply(this,arguments)};

/* ===== Change log of Setup › Policy from the audit of the server (QA, 08-12-2026) =====
 * Before, the change log was kept in the browser only: after a reload it said "No change yet. Default settings are in
 * use." although the server had saved and audited the change. Now it is read from audit-logs (record "Policy <key>"),
 * with the labels and tabs of the screen; without the right to the audit trail the browser log stays. */
const XPLOG={};
function xPolLogRows(P_,rows){const lab=key=>{for(const t of P_.tabs){if(t.num){const n=t.num.find(x=>x[0]===key);if(n)return [t.l,n[1]]}if(t.f){const f=pform(t.f==='DYN'?pphFields():t.f).find(x=>x.k===key);if(f)return [t.l,f.l]}}return ['',key]},
  NF={fmt:'Format',dig:'Digits',reset:'Reset',method:'Method'},out=[];
 rows.forEach(x=>{const b=x.before_value||{},a=x.after_value||{},by={};
  Object.keys(a).forEach(k=>{if(k==='num'&&a.num&&typeof a.num==='object'){Object.keys(a.num).forEach(s=>{const [tab,l]=lab(s),o=(b.num||{})[s]||{},nw=a.num[s]||{};
     Object.keys(nw).forEach(f=>{if(String(o[f]??'')!==String(nw[f]))(by[tab]=by[tab]||[]).push([l+' · '+(NF[f]||f),o[f]??'',nw[f]])})});return}
   const [tab,l]=lab(k);(by[tab]=by[tab]||[]).push([l,b[k]??'',a[k]])});
  Object.keys(by).forEach(tab=>out.push({k:P_.k,page:P_.t,tab,at:srvTime(x.occurred_at),by:x.user_name||x.user_code||'',ch:by[tab],__srv:1}))});
 return out}
const _page43l=page;page=function(){const r=S.v,P_=typeof POLPAGES!=='undefined'&&POLPAGES.find(x=>x.r===r);
 if(P_&&SRV.ready&&S.auth){const c=XPLOG[P_.k]||(XPLOG[P_.k]={t:0});
  if(!c.w&&!c.no&&Date.now()-c.t>15000){c.t=Date.now();c.w=sapi('GET','audit-logs?record='+encodeURIComponent('Policy '+P_.k)+'&limit=60')
   .then(L=>{const mine=xPolLogRows(P_,L||[]);DB.policyLog=(DB.policyLog||[]).filter(x=>x.k!==P_.k).concat(mine)})
   .catch(e=>{if(e&&e.status===403)c.no=1}).finally(()=>{c.w=null;if(S.v===r)render()})}}
 return _page43l.apply(this,arguments)};
/* after a save the server has the new audit row: read the log again */
const _xPolicies43l=xPolicies;xPolicies=async function(){const out=await _xPolicies43l.apply(this,arguments);Object.values(XPLOG).forEach(c=>{c.t=0});return out};
/* A module with an approval (C&B Diary, rates …; the user, 10-12-2026): the status flow of the server (ModuleController
   APPROVE_THEN_POST / POST_ON_APPROVAL), so an approved record shows Post (→ Active, used by the payroll), not Close */
const XFLOW={post:{Open:{Approved:'Approve',Canceled:'Edit'},Approved:{Active:'Post',Open:'Approve'},Active:{Approved:'Unpost',Inactive:'Delete'},Inactive:{Active:'Edit'}},
 approve:{Open:{Active:'Approve',Canceled:'Edit'},Approved:{Active:'Post',Open:'Approve'},Active:{Open:'Approve',Inactive:'Delete'},Inactive:{Active:'Edit'}}};
const XFWORD={Approve:'Approve',Post:'Post',Unpost:'Unpost',Delete:'Make inactive'};
function xFlowBtns(m,x,r){const F=XFLOW[m.approval]||{},N=F[x.status]||{};return Object.keys(N).filter(s=>m.buttons.includes(N[s])&&!(s==='Canceled')).map(s=>{const b=N[s];
 const w=b==='Edit'?'Make active':b==='Approve'?(s==='Open'?'Unapprove':'Approve'):XFWORD[b]||b;return B(w,'xmst',{sm:1,id:x.id+'|'+s,r})}).join('')}
