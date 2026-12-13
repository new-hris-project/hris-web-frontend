/* ---------- THR Setup as Blue (the user, 06-12-2026) ----------
   One menu with the tasks of Blue: Policy, Service Period, THR Name, THR Item, THR Item Master and THR List.
   - Policy: an employee may have more than one THR or not, the join day (joined after it: the service counts from the next month),
     the minimum service (months and days).
   - Service Period: templates of rows Start month - End month - Ratio (006/012, or 1, or 2 for a length-of-service multiplier).
   - THR Item Master: the salary items used as THR items, with PPh 21 Yes/No.
   - THR Name: THR Idul Fitri, THR Natal, Bonus ...: member type All Employee / Employee / Religion and the employee types.
   - THR Item: per THR Name the items of type F (formula of salary items), A (average of posted months) or E (Editable: uploaded in
     Other Income & Deduction), each with its Service Period template.
   - THR List: everything together, read only.
   THR & Bonus › Generate asks the cut-off date, Service Period by Month or by Date (proportional days) and PPh 21 Yes/No. */
const XTHR='/thr_setup',XTSP='/thr_service_period',XTIM='/thr_item';
const THRTABS=[['pol','Policy'],['sp','Service Period'],['im','THR Item Master'],['name','THR Name'],['item','THR Item'],['mem','Member List'],['list','THR List']];
const thrCln=s=>String(s==null?'':s).replace(/[|#>*:,]/g,' ').replace(/\s+/g,' ').trim();
const thrJs=s=>{try{const v=JSON.parse(s||'[]');return Array.isArray(v)?v:[]}catch(e){return []}};
const thrTypeName={F:'F - Formula',A:'A - Average',E:'E - Editable'};
async function thrLoad(p){const all=c=>srvAll('modules/records?collection='+encodeURIComponent(c)).catch(()=>[]);
 [p.rows,p.sp,p.im]=await Promise.all([all(XTHR),all(XTSP),all(XTIM)]);
 const pol=(await sapi('GET','policies')).find(x=>x.key==='pay')||{version:0,data:{}};p.pol=pol;
 if(!p.tab)p.tab='name';const act=p.rows.filter(x=>x.status!=='Inactive');if(!p.nm||!p.rows.some(x=>x.id===p.nm))p.nm=act.length?act[0].id:(p.rows[0]||{}).id;
 if(!p.spSel||!p.sp.some(x=>x.id===p.spSel))p.spSel=(p.sp.find(x=>x.status==='Active')||p.sp[0]||{}).id}
function thrPage(r){const P=xp(XTHR);if(!xLoad(XTHR,thrLoad))return xWait(XTHR,'THR Setup');
 const tabs='<div class="row" role="tablist" style="gap:6px;flex-wrap:wrap;margin-bottom:14px">'+THRTABS.map(([k,l])=>'<button class="btn sm'+(P.tab===k?' p':'')+'" role="tab" aria-selected="'+(P.tab===k)+'" data-act="thrtab" data-id="'+k+'" type="button">'+l+'</button>').join('')+B('Reload','xagain',{sm:1,id:XTHR})+'</div>';
 const body={pol:thrPol,sp:thrSp,im:thrIm,name:thrName,item:thrItem,mem:thrMem,list:thrList}[P.tab](P);
 return ph('THR Setup','Policy → Service Period → THR Item Master → THR Name → THR Item. THR List shows the whole setup.')+tabs+body}
ACT.thrtab=id=>{xp(XTHR).tab=id;render()};
const thrCard=(t,sub,btns,inner)=>'<section class="card" style="overflow:hidden;margin-bottom:14px"><div class="tbar"><div><b>'+esc(t)+'</b>'+(sub?'<div class="mut small">'+sub+'</div>':'')+'</div><div class="row" style="gap:6px;flex-wrap:wrap">'+(btns||'')+'</div></div>'+inner+'</section>';
const thrMay=a=>xBtn(XTHR,a);
const thrSave=(label,fn,msg)=>xDo(XTHR,label||'Saving…',fn,()=>msg||'Saved on the server.');

/* ----- Policy ----- */
function thrPol(P){const d=P.pol.data||{},v=(k,x)=>d[k]===undefined||d[k]===''?x:d[k];
 const rows=[['Employee may have more than one THR in a year',v('thr_multi','Yes')],['Join day: an employee who joined after this day counts the service from the next month (0 = off)',v('thr_join_day',0)],
  ['Minimum service to get THR: months',v('thr_min_mos',0)],['Minimum service to get THR: days',v('thr_min_days',0)]];
 return thrCard('Policy','The rules of every THR and bonus.',thrMay('Edit')?B('Edit','thrpol',{sm:1,i:'edit'}):'',xTable([['Setting'],['Value',1]],rows.map(x=>'<tr><td>'+esc(x[0])+'</td><td class="r"><b>'+esc(String(x[1]))+'</b></td></tr>')))}
ACT.thrpol=()=>{const d=xp(XTHR).pol.data||{};openModal({k:'pmf',t:'THR Policy',sub:'Example: join day 10 and an employee who joined on 13 December counts the service from 1 January.',
 fs:'Employee may have more than one THR*#thr_multi:sel=Yes,No|Join day (0 = off)*#thr_join_day:num|Minimum service – months*#thr_min_mos:num|Minimum service – days*#thr_min_days:num',
 vals:{thr_multi:d.thr_multi||'Yes',thr_join_day:d.thr_join_day||0,thr_min_mos:d.thr_min_mos||0,thr_min_days:d.thr_min_days||0},act:'thrpol',ok:'Save',i:'check'})};
PMOK.thrpol_v=o=>{const E={};[['thr_join_day',31],['thr_min_mos',120],['thr_min_days',31]].forEach(([k,mx])=>{if(!(o[k]>=0&&o[k]<=mx&&Number.isInteger(+o[k])))E[k]='Use a whole number from 0 to '+mx+'.'});return E};
PMOK.thrpol=o=>{const P=xp(XTHR);thrSave('Saving…',()=>sapi('PUT','policies/pay',{version:P.pol.version||0,data:o}),'THR Policy saved.')};

/* ----- Service Period ----- */
function thrSp(P){const sel=P.sp.find(x=>x.id===P.spSel),rows=sel?thrJs(sel.data.baris).slice().sort((a,b)=>a.from-b.from):[],may=thrMay('Edit');
 const list=thrCard('THR Template','Pick a template to see its rows.',thrMay('Add')?B('New','thrspadd',{sm:1,p:1,i:'plus'}):'',
  xTable([['Template Code'],['Template Name'],['Rows',1],['Status'],['']],P.sp.map(x=>'<tr'+(x.id===P.spSel?' style="background:var(--sel,#eef2ff)"':'')+'><td><b>'+esc(x.data.kode)+'</b></td><td>'+esc(x.data.nama)+'</td><td class="r">'+thrJs(x.data.baris).length+'</td><td>'+chipFor(x.status)+'</td><td><div class="row" style="gap:4px">'+B('Rows','thrsppick',{sm:1,id:x.id,p:x.id===P.spSel?1:0})+
   (may?B('Edit','thrspedit',{sm:1,id:x.id}):'')+(may?B(x.status==='Active'?'Make inactive':'Make active','thrspst',{sm:1,id:x.id}):'')+'</div></td></tr>'),'No template yet. Click New, e.g. code THR, name Tunjangan Hari Raya.'));
 const det=sel?thrCard('Service Period: '+sel.data.kode+' - '+sel.data.nama,'Months of service from the reference date to the cut-off date. Ratio 006/012 = 6/12; 1 = full; 2 = twice.',may?B('New row','thrrowadd',{sm:1,p:1,i:'plus'}):'',
  xTable([['Start Period (month)',1],['End Period (month)',1],['Ratio (999/999)'],['Value',1],['']],rows.map((x,i)=>'<tr><td class="r">'+esc(x.from)+'</td><td class="r">'+esc(x.to)+'</td><td>'+esc(x.ratio)+'</td><td class="r">'+thrRatioTxt(x.ratio)+'</td><td><div class="row" style="gap:4px">'+(may?B('Edit','thrrowedit',{sm:1,id:i})+B('Delete','thrrowdel',{sm:1,id:i,d:1}):'')+'</div></td></tr>'),'No rows.')):'';
 return list+(det?'<div id="thrspdet">'+det+'</div>':'')}
const thrRatioTxt=s=>{const m=String(s).replace(',','.').match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);const v=m?(+m[2]?m[1]/m[2]:NaN):+String(s).replace(',','.');return isNaN(v)?'?':(Math.round(v*10000)/10000)+'×'};
/* Rows: shows the rows of the template below the list and goes there (findings of THR, 12-12-2026: the eye did nothing visible) */
ACT.thrsppick=id=>{xp(XTHR).spSel=+id;render();setTimeout(()=>{const el=document.getElementById('thrspdet');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},50)};
ACT.thrspadd=()=>openModal({k:'pmf',t:'New Service Period template',sub:'It starts with one row 0 to 999 months = 001/001. Add or change the rows after saving.',fs:'Template Code*#kode|Template Name*#nama',vals:{},act:'thrspadd',ok:'Save',i:'check'});
PMOK.thrspadd=o=>thrSave('Saving…',async()=>{const x=await sapi('POST','modules/records',{collection:XTSP,request_id:srvId(),data:{kode:o.kode.toUpperCase(),nama:o.nama,baris:JSON.stringify([{from:0,to:999,ratio:'001/001'}])}});xp(XTHR).spSel=x.id;return x},'Template saved.');
ACT.thrspedit=id=>{const x=xp(XTHR).sp.find(z=>z.id===+id);if(x)openModal({k:'pmf',t:'Edit template '+esc(x.data.kode),fs:'Template Name*#nama',vals:{nama:x.data.nama},act:'thrspedit',ctx:{x},ok:'Save',i:'check'})};
PMOK.thrspedit=(o,M)=>thrSave('Saving…',()=>sapi('PUT','modules/records/'+M.ctx.x.id,{version:M.ctx.x.version,data:{nama:o.nama}}));
ACT.thrspst=id=>{const x=xp(XTHR).sp.find(z=>z.id===+id);if(x)thrSave('Saving…',()=>sapi('POST','modules/records/'+x.id+'/status',{version:x.version,status:x.status==='Active'?'Inactive':'Active'}),'Status changed.')};
const thrSpRow=(i)=>{const P=xp(XTHR),x=P.sp.find(z=>z.id===P.spSel);if(!x)return;const R=thrJs(x.data.baris),v=i==null?{from:R.length?Math.max(...R.map(z=>+z.to))+1:0,to:999,ratio:'001/001'}:R[i];
 openModal({k:'pmf',t:(i==null?'New row':'Edit row')+' of '+esc(x.data.kode),sub:'Example: 6 to 6 months = 006/012; from 12 months = 001/001; from 60 months twice = 002/001.',fs:'Start Period (month)*#from:num|End Period (month)*#to:num|Ratio (e.g. 006/012, 1 or 2)*#ratio',vals:v,act:'thrrow',ctx:{x,i},ok:'Save',i:'check'})};
ACT.thrrowadd=()=>thrSpRow(null);ACT.thrrowedit=id=>thrSpRow(+id);
PMOK.thrrow_v=o=>{const E={};if(!(Number.isInteger(+o.from)&&o.from>=0))E.from='A whole number from 0.';if(!(Number.isInteger(+o.to)&&o.to>=+o.from))E.to='A whole number, not below the start.';if(thrRatioTxt(o.ratio)==='?')E.ratio='Write 006/012, 1 or 2.';return E};
const thrPutRows=(x,R)=>thrSave('Saving…',()=>sapi('PUT','modules/records/'+x.id,{version:x.version,data:{baris:JSON.stringify(R)}}),'Service Period saved.');
PMOK.thrrow=(o,M)=>{const {x,i}=M.ctx,R=thrJs(x.data.baris),row={from:+o.from,to:+o.to,ratio:String(o.ratio)};if(i==null)R.push(row);else R[i]=row;R.sort((a,b)=>a.from-b.from);thrPutRows(x,R)};
ACT.thrrowdel=id=>{const P=xp(XTHR),x=P.sp.find(z=>z.id===P.spSel);if(!x)return;const R=thrJs(x.data.baris).slice().sort((a,b)=>a.from-b.from);if(R.length<2){toast('A template keeps at least one row.','err');return}R.splice(+id,1);thrPutRows(x,R)};

/* ----- THR Item Master ----- */
function thrIm(P){const may=thrMay('Edit');
 return thrCard('THR Item Master','The salary items paid as THR or bonus: only items with Calculated by another module = THR in Salary Items. PPh 21 = No: paid without tax.',thrMay('Add')?B('New','thrimadd',{sm:1,p:1,i:'plus'}):'',
  xTable([['Item Code'],['Item Name'],['Salary Item'],['PPh 21'],['Status'],['']],P.im.map(x=>'<tr><td><b>'+esc(x.data.kode)+'</b></td><td>'+esc(x.data.nama||'')+'</td><td class="small">'+esc(nmOf('/komponen_gaji',x.data.kode)||'')+'</td><td>'+esc(x.data.pph||'')+'</td><td>'+chipFor(x.status)+'</td><td><div class="row" style="gap:4px">'+
   (may?B('Edit','thrimedit',{sm:1,id:x.id})+B(x.status==='Active'?'Make inactive':'Make active','thrimst',{sm:1,id:x.id}):'')+'</div></td></tr>'),'No item yet. Click New, e.g. T01 THR, T02 Bonus.'))}
ACT.thrimadd=()=>{const have=new Set(xp(XTHR).im.map(x=>x.data.kode)),K=refRows('/komponen_gaji').filter(k=>k.kode&&!have.has(k.kode)&&k.aktif!=='Inactive'&&k.sistem==='THR').map(k=>thrCln(k.kode+' - '+(k.nama||'')));
 if(!K.length){srvInfo('THR Item Master',['Every salary item with Calculated by another module = THR is already here. Add or set the item in Salary Items first (Calculated by another module = THR).']);return}
 openModal({k:'pmf',t:'New THR item',fs:'Salary Item*#kode:sel='+K.join(',')+'|Item Name#nama|PPh 21*#pph:sel=Yes,No',vals:{pph:'Yes'},act:'thrimadd',ok:'Save',i:'check'})};
PMOK.thrimadd=o=>{const code=String(o.kode).split(' - ')[0].trim(),nm=o.nama||String(o.kode).split(' - ').slice(1).join(' - ');thrSave('Saving…',()=>sapi('POST','modules/records',{collection:XTIM,request_id:srvId(),data:{kode:code,nama:nm,pph:o.pph}}),'THR item saved.')};
ACT.thrimedit=id=>{const x=xp(XTHR).im.find(z=>z.id===+id);if(x)openModal({k:'pmf',t:'Edit THR item '+esc(x.data.kode),fs:'Item Name#nama|PPh 21*#pph:sel=Yes,No',vals:{nama:x.data.nama,pph:x.data.pph},act:'thrimedit',ctx:{x},ok:'Save',i:'check'})};
PMOK.thrimedit=(o,M)=>thrSave('Saving…',()=>sapi('PUT','modules/records/'+M.ctx.x.id,{version:M.ctx.x.version,data:{nama:o.nama,pph:o.pph}}));
ACT.thrimst=id=>{const x=xp(XTHR).im.find(z=>z.id===+id);if(x)thrSave('Saving…',()=>sapi('POST','modules/records/'+x.id+'/status',{version:x.version,status:x.status==='Active'?'Inactive':'Active'}),'Status changed.')};

/* ----- THR Name ----- */
/* the buttons of the approval of a setup, as the Payroll Policy says (Approve then Post, or Post on approval) */
const THRAP={post:{Open:['Approved','Canceled'],Approved:['Active','Open'],Active:['Approved','Inactive'],Inactive:['Active']},approve:{Open:['Active','Canceled'],Approved:['Active','Open'],Active:['Open','Inactive'],Inactive:['Active']}};
const THRBT={post:{'Open>Approved':['Approve','Approve'],'Open>Canceled':['Cancel','Edit'],'Approved>Active':['Post','Post'],'Approved>Open':['Unapprove','Approve'],'Active>Approved':['Unpost','Unpost'],'Active>Inactive':['Make inactive','Delete'],'Inactive>Active':['Make active','Edit']},
 approve:{'Open>Active':['Approve','Approve'],'Open>Canceled':['Cancel','Edit'],'Approved>Active':['Post','Post'],'Approved>Open':['Unapprove','Approve'],'Active>Open':['Unapprove','Approve'],'Active>Inactive':['Make inactive','Delete'],'Inactive>Active':['Make active','Edit']}};
const thrFlow=(m,x)=>{const M=THRAP[m.approval]?m.approval:'post';return (THRAP[M][x.status]||[]).map(s=>{const b=THRBT[M][x.status+'>'+s];return b&&(m.buttons||[]).includes(b[1])?B(b[0],'xmst',{sm:1,id:x.id+'|'+s,r:XTHR}):''}).join('')};
const thrWho=d=>(d.member||'All Employee')+(d.member==='Criteria'?': '+(d.member_by||'-')+' · '+thrJs(d.members).length+' combination(s)':'')+(d.member==='Religion'?': '+String(d.agama||'').split(',').filter(Boolean).map(c=>nmOf('/agama',c)||c).join(', '):d.member==='Employee'?': '+String(d.karyawan||'').split(/[,\s]+/).filter(Boolean).length+' employee(s)':'');
function thrName(P){const m=XMOD[XTHR]||{buttons:[]};
 return thrCard('THR Name','The THRs and bonuses of the company. Open → Approve → Post; only a posted (Active) THR Name can be generated. Its items are set in the THR Item tab while it is Open.',thrMay('Add')?B('New','thrnmadd',{sm:1,p:1,i:'plus'}):'',
  xTable([['Code'],['THR Name'],['Description'],['Type'],['THR Date'],['Member Type'],['Employee Types'],['Items',1],['Status'],['']],P.rows.map(x=>{const d=x.data,old=!d.member;
   return '<tr><td><b>'+esc(d.kode)+'</b></td><td>'+esc(d.nama||'')+'</td><td class="small">'+esc(d.ket||'')+'</td><td>'+esc(d.jenis||'THR')+'</td><td class="small">'+(d.tgl_thr||d.cutoff?esc(dfmt(String(d.tgl_thr||d.cutoff).slice(0,10)))+(d.prop_days?' · '+esc(String(d.prop_days))+' days':''):'-')+'</td><td class="small">'+esc(old?'Old setup (components)'+(d.scope_by&&d.scope_by!=='All employees'?' · '+d.scope_by+': '+String(d.scope_codes||'').split(/[,;\s]+/).filter(Boolean).join(', '):''):thrWho(d))+'</td><td class="small">'+esc(String(d.tipe||'').split(',').filter(Boolean).map(c=>nmOf('/tipe_karyawan',c)||c).join(', ')||'All')+'</td><td class="r">'+(old?'-':thrJs(d.items).length)+'</td><td>'+chipFor(x.status)+'</td><td style="white-space:nowrap"><div class="row" style="gap:4px;flex-wrap:nowrap">'+
    (x.status==='Open'&&m.buttons.includes('Edit')?B('Edit','thrnmedit',{sm:1,id:x.id}):'')+B('Items','thrnmitems',{sm:1,id:x.id})+
    thrFlow(m,x)+'</div></td></tr>'}),'No THR Name yet. Click New, e.g. THR Idul Fitri.'))}
const thrNmForm=x=>{const d=x?x.data:{member:'All Employee',jenis:'THR',ref_date:'Join Date',tka_rule:'Not paid'},rel=refRows('/agama').map(a=>a.kode+' '+(a.nama||'')).join(', '),typ=refRows('/tipe_karyawan').map(a=>a.kode+' '+(a.nama||'')).join(', ');
 openModal({k:'pmf',t:x?'Edit THR Name '+esc(d.kode):'New THR Name',w:720,sub:'Religion codes: '+esc(rel||'-')+'. Employee type codes: '+esc(typ||'-')+'.',
  fs:(x?'':'THR Code*#kode|')+'THR Name*#nama|Description#ket:area|Type*#jenis:sel=THR,Bonus|THR Date (Allowance Date – service counted up to this date)#tgl_thr:date|Proportional Days (by Date – blank = 365, or 366 in a leap year)#prop_days:num|Member Type*#member:sel=All Employee,Employee,Religion,Criteria|Religions (Member Type Religion; codes, comma)#agama|Employees (Member Type Employee; employee IDs, comma)#karyawan:area|Employee Types (codes, comma; blank = all)#tipe|Service counted from*#ref_date:sel=Join Date,Start Date|Foreign workers (TKA)*#tka_rule:sel=Not paid,Paid|Eligible for Allowance – months of service (blank = THR Policy)#min_mos:num|Eligible for Allowance – days (blank = THR Policy)#min_days:num|Process Terminated Employee*#proc_term:sel=Yes,No|Max. days for a terminated employee (left at most this many days before the cut-off; blank = not paid)#term_days:num|Tax of Terminated Employees (paid after the resign month)*#leaver_tax:sel=Mantan Pegawai,Re-final',
  vals:Object.assign({},d,{term_days:d.term_days==null?'':d.term_days,min_mos:d.min_mos==null?'':d.min_mos,min_days:d.min_days==null?'':d.min_days,prop_days:d.prop_days==null?'':d.prop_days,tgl_thr:d.tgl_thr||'',proc_term:d.proc_term||'Yes',leaver_tax:d.leaver_tax||'Mantan Pegawai'}),act:'thrnm',ctx:{x},ok:'Save',i:'check'})};
ACT.thrnmadd=()=>thrNmForm(null);ACT.thrnmedit=id=>{const x=xp(XTHR).rows.find(z=>z.id===+id);if(x)thrNmForm(x)};
PMOK.thrnm_v=o=>{const E={};if(o.prop_days!==''&&o.prop_days!=null&&!(Number.isInteger(+o.prop_days)&&o.prop_days>=1&&o.prop_days<=400))E.prop_days='A whole number from 1 to 400, e.g. 365.';if(o.member==='Religion'&&!o.agama)E.agama='Fill the religion codes.';if(o.member==='Employee'&&!o.karyawan)E.karyawan='Fill the employee IDs.';return E};
PMOK.thrnm=(o,M)=>{const x=M.ctx.x,up=s=>String(s||'').split(/[,\s]+/).map(v=>v.trim()).filter(Boolean).join(',');
 const d={nama:o.nama,ket:o.ket,jenis:o.jenis,member:o.member,agama:o.member==='Religion'?up(o.agama).toUpperCase():'',karyawan:o.member==='Employee'?up(o.karyawan):'',tipe:up(o.tipe).toUpperCase(),ref_date:o.ref_date,tka_rule:o.tka_rule,term_days:o.term_days===''?'':o.term_days,min_mos:o.min_mos===''?'':o.min_mos,min_days:o.min_days===''?'':o.min_days,proc_term:o.proc_term||'Yes',tgl_thr:o.tgl_thr||'',prop_days:o.prop_days===''?'':o.prop_days,leaver_tax:o.leaver_tax==='Re-final'?'Re-final':'Mantan Pegawai'};
 if(!x){d.kode=String(o.kode).toUpperCase();d.items='[]'}
 thrSave('Saving…',async()=>{const r=x?await sapi('PUT','modules/records/'+x.id,{version:x.version,data:d}):await sapi('POST','modules/records',{collection:XTHR,request_id:srvId(),data:d});xp(XTHR).nm=r.id;return r},'THR Name saved.')};
ACT.thrnmitems=id=>{Object.assign(xp(XTHR),{nm:+id,tab:'item'});render()};

/* ----- THR Item ----- */
function thrItem(P){const x=P.rows.find(z=>z.id===P.nm),d=x?x.data:{},R=x?thrJs(d.items):[],may=x&&x.status==='Open'&&(XMOD[XTHR]||{buttons:[]}).buttons.includes('Edit'),spN=c=>{const s=P.sp.find(z=>z.data.kode===c);return s?s.data.nama:c?'?':'No Period'};
 const pick='<label class="row small" style="gap:6px">THR Name <select data-chg="thrnm" aria-label="THR Name" style="width:auto">'+P.rows.map(z=>'<option value="'+z.id+'"'+(z.id===P.nm?' selected':'')+'>'+esc(z.data.kode+' - '+(z.data.nama||''))+' ('+esc(z.status)+')</option>').join('')+'</select></label>';
 if(!x)return thrCard('THR Item','Make a THR Name first.',thrMay('Add')?B('New THR Name','thrnmadd',{sm:1,p:1,i:'plus'}):'','');
 if(!d.member)return thrCard('THR Item',esc(d.kode)+' is an old setup with components; make a new THR Name (New THR Name), add its items here, then Approve and Post it.',pick+(thrMay('Add')?B('New THR Name','thrnmadd',{sm:1,p:1,i:'plus'}):''),'');
 return thrCard('THR Item',(may?'':'Only an Open THR Name can be changed: Unpost and Unapprove it first. ')+'F = formula of salary items; A = average of the formula over the posted months from Start to End Period; E = Editable: the amount uploaded in Other Income & Deduction of the month (a bonus).',pick+(thrMay('Edit')?B('New','thritadd',{sm:1,p:1,i:'plus'}):''),
  xTable([['Item Code'],['Item Name'],['Type'],['Formula'],['Service Period'],['Service Period Name'],['Start Period'],['End Period'],['']],R.map((it,i)=>'<tr><td><b>'+esc(it.code)+'</b></td><td>'+esc(thrImName(P,it.code))+'</td><td>'+esc(it.type)+'</td><td class="small">'+esc(it.type==='E'?'':it.formula||'')+(it.tpl?'<div class="mut">'+String(it.tpl).split('\n').map(esc).join('<br>')+'</div>':'')+'</td><td>'+esc(it.type==='E'?'':it.period||'None')+'</td><td class="small">'+esc(it.type==='E'?'':spN(it.period))+'</td><td>'+esc(it.start||'')+'</td><td>'+esc(it.end||'')+'</td><td><div class="row" style="gap:4px">'+(may?B('Edit','thritedit',{sm:1,id:i})+B('Delete','thritdel',{sm:1,id:i,d:1}):'')+'</div></td></tr>'),'No item yet. Click New, e.g. T01, type F, formula I01+I02.'))}
const thrImName=(P,c)=>{const x=P.im.find(z=>z.data.kode===c);return x?(x.data.nama||nmOf('/komponen_gaji',c)||''):(nmOf('/komponen_gaji',c)||'')};
CHG.thrnm=el=>{xp(XTHR).nm=+el.value;render()};
const thrItForm=i=>{const P=xp(XTHR),x=P.rows.find(z=>z.id===P.nm);if(!x)return;
 if(x.status!=='Open'){srvInfo('THR Item',['THR Name '+x.data.kode+' is '+x.status+'. Only an Open THR Name can be changed: Unpost and Unapprove it in the THR Name tab first, then add the items, Approve and Post it again.']);return}const R=thrJs(x.data.items),it=i==null?{type:'F',period:''}:R[i],
 IM=P.im.filter(z=>z.status==='Active').map(z=>thrCln(z.data.kode+' - '+(z.data.nama||''))),SPs=['None'].concat(P.sp.filter(z=>z.status==='Active').map(z=>thrCln(z.data.kode+' - '+z.data.nama)));
 if(!IM.length){srvInfo('THR Item',['There is no active item in THR Item Master. Add one there first.']);return}
 const sal=refRows('/komponen_gaji').filter(k=>k.kode&&k.aktif!=='Inactive').slice(0,80).map(k=>k.kode+' '+(k.nama||'')).join(', ');
 openModal({k:'pmf',t:(i==null?'New item of ':'Edit item of ')+esc(x.data.kode),w:760,sub:'Formula: salary item codes with + - * and numbers, e.g. I01+I02+I16 or 2*I01 or 0.5*I01. Override: an amount of this item in Other Income & Deduction of the THR month replaces the formula for that employee only (not prorated). Salary items: '+esc(sal),
  fs:'Item*#code:sel='+IM.join(',')+'|Type*#type:sel=F - Formula,A - Average,E - Editable|Formula (type F and A; for every salary template not listed below)#formula|Formula per Salary Template (type F and A; one per line, e.g. SILVER = I01+I02+I16+I99)#tpl:area|Service Period (type F and A)#period:sel='+SPs.join(',')+'|Start Period (type A)#start:month|End Period (type A)#end:month',
  vals:{code:IM.find(v=>v.split(' - ')[0]===it.code)||'',type:thrTypeName[it.type]||'',formula:it.formula||'',tpl:it.tpl||'',period:SPs.find(v=>v.split(' - ')[0]===(it.period||'None'))||'None',start:it.start||'',end:it.end||''},act:'thrit',ctx:{x,i},ok:'Save',i:'check'})};
ACT.thritadd=()=>thrItForm(null);ACT.thritedit=id=>thrItForm(+id);
PMOK.thrit_v=o=>{const E={},t=String(o.type)[0];if(t!=='E'&&!o.formula)E.formula='Fill the formula, e.g. I01+I02.';if(t==='A'){if(!o.start)E.start='Fill the start period.';if(!o.end)E.end='Fill the end period.';if(o.start&&o.end&&(o.end<o.start||o.start.slice(0,4)!==o.end.slice(0,4)))E.end='In the same year as the start, not before it.'}return E};
const thrPutItems=(x,R)=>thrSave('Saving…',()=>sapi('PUT','modules/records/'+x.id,{version:x.version,data:{items:JSON.stringify(R)}}),'THR Item saved.');
PMOK.thrit=(o,M)=>{const {x,i}=M.ctx,R=thrJs(x.data.items),t=String(o.type)[0],code=String(o.code).split(' - ')[0].trim(),per=String(o.period).split(' - ')[0].trim();
 if(R.some((z,j)=>z.code===code&&j!==i)){toast('The item '+code+' is already in this THR Name.','err');return}
 const row={code,type:t,formula:t==='E'?'':o.formula.toUpperCase().replace(/\s+/g,''),tpl:t==='E'?'':String(o.tpl||'').split(/[\n;]+/).map(l=>l.trim().toUpperCase().replace(/\s*=\s*/,' = ').replace(/\s*([+*-])\s*/g,'$1')).filter(Boolean).join('\n'),period:t==='E'||per==='None'?'':per,start:t==='A'?o.start:'',end:t==='A'?o.end:''};if(i==null)R.push(row);else R[i]=row;thrPutItems(x,R)};
ACT.thritdel=id=>{const P=xp(XTHR),x=P.rows.find(z=>z.id===P.nm);if(!x)return;const R=thrJs(x.data.items);R.splice(+id,1);thrPutItems(x,R)};

/* ----- THR List ----- */
function thrList(P){const spN=c=>{const s=P.sp.find(z=>z.data.kode===c);return s?s.data.nama:''},rows=[];
 P.rows.filter(x=>x.data.member).forEach(x=>{const d=x.data,R=thrJs(d.items);rows.push('<tr style="background:var(--bg2,#f5f6fa)"><td colspan="8"><b>'+esc(d.kode+' - '+(d.nama||''))+'</b> · '+esc(d.jenis||'THR')+' · '+esc(thrWho(d))+' · '+chipFor(x.status)+'</td></tr>');
  (R.length?R:[null]).forEach(it=>rows.push(it?'<tr><td>'+esc(it.code)+'</td><td>'+esc(thrImName(P,it.code))+'</td><td>'+esc(thrTypeName[it.type]||it.type)+'</td><td class="small">'+esc(it.formula||'')+'</td><td>'+esc(it.period||(it.type==='E'?'':'None'))+'</td><td class="small">'+esc(spN(it.period))+'</td><td>'+esc(it.start||'')+'</td><td>'+esc(it.end||'')+'</td></tr>':'<tr><td colspan="8" class="mut small">No item yet.</td></tr>'))});
 return thrCard('THR List','The whole setup per THR Name (read only).','',xTable([['Item Code'],['Item Name'],['Type'],['Formula'],['Service Period'],['Service Period Name'],['Start Period'],['End Period']],rows,'No THR Name with items yet.'))}

/* the THR Setup menu opens these tabs; the other two collections are only reached from here */
{const _l=srvLists;srvLists=async function(){const out=await _l.apply(this,arguments);if(XMOD[XTHR])SRVX[XTHR]=thrPage;return out}}

/* ----- THR & Bonus › Generate: the THR Process Entry of Blue ----- */
{const _a=ACT.xpay;ACT.xpay=(id,b)=>{const r=b.dataset.r,P=xp(r);if(id!=='generate'||!XPAY[r]||XPAY[r][0]!=='THR')return _a(id,b);if(SRV.busy)return;
  const C=refRows('/perusahaan').map(c=>c.kode),T=P.setup||[];if(!T.length){srvInfo('THR type',['There is no active (posted) THR Name. Add one in THR Setup first.']);return}
  openModal({k:'pmf',t:'Generate '+XPAY[r][1]+' '+pfmt(P.per),w:680,sub:'Posted employees are not changed. By Month: the ratio of the Service Period template. By Date: below 12 months the days / proportional days; from 12 months the template ratio.',
   fs:'THR Type*#code:sel='+T.map(x=>x.data.kode).join(',')+'|Cut-off Date (THR date)*#cutoff:date|Service Period*#by:sel=by Month,by Date|Proportional days (by Date)#days:num|Payment*#pay:sel=Cash,Monthly (with the salary)|PPh 21 (Cash)*#pph:sel=Yes,No|Pay % of the THR (first payment)#pct:num|THR Lalu (pay the rest)*#lalu:sel=No,Yes|Company*#co:sel=All companies,'+C.join(',')+'|Only these employees (IDs, comma; blank = all)#emp:area',
   vals:{co:'All companies',code:xThrCode(P,T),cutoff:xThrCut(P,T),by:'by Month',days:xThrDays(T.find(x=>x.data.kode===xThrCode(P,T)),xThrCut(P,T)),pph:'Yes',pay:'Cash',pct:100,lalu:'No'},act:'thrgen',ctx:{r,C},ok:'Generate',i:'play'})}}
PMOK.thrgen_v=o=>{const E={};if(o.by==='by Date'&&!(o.days>=1&&o.days<=400))E.days='From 1 to 400, e.g. 365.';if(!(o.pct>=1&&o.pct<=100))E.pct='From 1 to 100. 100 = the whole THR.';return E};
PMOK.thrgen=(o,M)=>{const r=M.ctx.r,P=xp(r),emp=String(o.emp||'').split(/[,\s]+/).map(x=>x.trim()).filter(Boolean);
 const body=Object.assign({type:'THR',period:P.per,companies:o.co==='All companies'?M.ctx.C:[o.co],limit:XPART,code:o.code,cutoff:o.cutoff,service_by:o.by==='by Date'?'Date':'Month',prop_days:+o.days||365,pph:o.pph!=='No',payment:String(o.pay).startsWith('Monthly')?'Monthly':'Cash',pay_pct:+o.pct||100,thr_lalu:o.lalu==='Yes'},emp.length?{employees:emp}:{});
 xDo(r,'Calculating on the server…',async()=>{let n=0,x={next:0};const errs=[];do{x=await sapi('POST','payroll/generate',Object.assign({},body,{after:x.next}));n+=x.employees;(x.errors||[]).forEach(e=>errs.push(e));srvBusy('Calculating… '+n+' employee(s) done')}while(x.next!=null);x.employees=n;x.errs=errs;return x},
  x=>{P.run=x.id;P.errs=x.errs||[];return x.employees+' employee(s) calculated.'+(P.errs.length?' '+P.errs.length+' failed: '+P.errs.slice(0,3).map(e=>e.employee_no+' '+e.message).join('; '):'')})};

/* ----- Member List (Blue's Allowance Group "Group Member By" + Member List; the user, 10-12-2026) -----
   Member Type Criteria: choose the criteria, then tick the combinations of their values that get this THR. */
const THRCR=[['Company','/perusahaan'],['Organization','/department'],['Job Level','/tingkat_jabatan'],['Job Title','/posisi'],['Location','/lokasi'],['Employment Type','/tipe_karyawan'],['Religion','/agama'],['Business Group','/group_bisnis']];
const THRCMAX=3000;
const thrCombos=by=>{let out=[[]];for(const k of by){const m=(THRCR.find(c=>c[0]===k)||[])[1],V=refRows(m).filter(r=>r.kode&&r.aktif!=='Inactive').map(r=>[String(r.kode),r.nama||'']);
 out=out.flatMap(a=>V.map(v=>a.concat([v])));if(out.length>THRCMAX)return null}return out};
function thrMem(P){const x=P.rows.find(z=>z.id===P.nm),d=x?x.data:{},may=x&&x.status==='Open'&&(XMOD[XTHR]||{buttons:[]}).buttons.includes('Edit');
 const pick='<label class="row small" style="gap:6px">THR Name <select data-chg="thrnm" aria-label="THR Name" style="width:auto">'+P.rows.map(z=>'<option value="'+z.id+'"'+(z.id===P.nm?' selected':'')+'>'+esc(z.data.kode+' - '+(z.data.nama||''))+' ('+esc(z.status)+')</option>').join('')+'</select></label>';
 if(!x)return thrCard('Member List','Make a THR Name first.','','');
 if(d.member!=='Criteria')return thrCard('Member List','The Member Type of '+esc(d.kode)+' is '+esc(d.member||'All Employee')+'. Choose Member Type Criteria in the THR Name tab to tick the members by Company, Organization, Job Level, Job Title, Location, Employment Type, Religion or Business Group.',pick,'');
 if(P.mfor!==x.id){P.mfor=x.id;P.mby=String(d.member_by||'').split(',').map(v=>v.trim()).filter(Boolean);P.msel=new Set(thrJs(d.members).map(v=>String(v).toUpperCase()));P.mq=''}
 const by=THRCR.map(c=>c[0]).filter(k=>P.mby.includes(k)),C=by.length?thrCombos(by):[],q=String(P.mq||'').toLowerCase();
 const crit='<div class="cks" role="group" aria-label="Group Member By" style="margin:0 0 10px">'+THRCR.map(([k])=>'<label><input type="checkbox" data-chg="thrmby" value="'+esc(k)+'"'+(by.includes(k)?' checked':'')+(may?'':' disabled')+'> '+esc(k)+'</label>').join('')+'</div>';
 const key=a=>a.map(v=>v[0]).join(';').toUpperCase();
 const L=(C||[]).filter(a=>!q||a.some(v=>(v[0]+' '+v[1]).toLowerCase().includes(q)));
 const btn=may?B('Tick all shown','thrmall',{sm:1,id:'1'})+B('Untick all shown','thrmall',{sm:1,id:'0'})+B('Save','thrmsave',{sm:1,p:1,i:'check'}):'';
 const inner=crit+(C===null?'<p class="warn">More than '+THRCMAX+' combinations: choose fewer criteria.</p>':!by.length?'<p class="mut">Choose the criteria (Group Member By).</p>':
  '<div class="tbar"><input data-chg="thrmq" value="'+esc(P.mq||'')+'" placeholder="Search code or name..." aria-label="Search the combinations" style="max-width:280px"><span class="mut small">'+P.msel.size+' ticked · '+C.length+' combination(s)</span></div>'+
  xTable([[''],...by.map(k=>[k])],L.slice(0,500).map(a=>{const k=key(a);return '<tr><td><input type="checkbox" data-chg="thrmck" value="'+esc(k)+'" aria-label="'+esc(k)+'"'+(P.msel.has(k)?' checked':'')+(may?'':' disabled')+'></td>'+a.map(v=>'<td>'+esc(v[0])+(v[1]&&v[1]!==v[0]?' <span class="mut small">'+esc(v[1])+'</span>':'')+'</td>').join('')+'</tr>'}),'No combination found.')+(L.length>500?'<p class="mut small">The first 500 of '+L.length+' are shown: search to find the others.</p>':''));
 return thrCard('Member List',(may?'':'Only an Open THR Name can be changed: Unpost and Unapprove it first. ')+'An employee gets this THR when his values of the chosen criteria are a ticked combination.',pick+btn,'<div style="padding:12px 16px">'+inner+'</div>')}
CHG.thrmby=el=>{const P=xp(XTHR);P.mby=P.mby.filter(v=>v!==el.value).concat(el.checked?[el.value]:[]);P.msel=new Set();render()};
CHG.thrmq=el=>{xp(XTHR).mq=el.value;render()};
CHG.thrmck=el=>{const P=xp(XTHR);el.checked?P.msel.add(el.value):P.msel.delete(el.value)};
ACT.thrmall=id=>{const P=xp(XTHR),by=THRCR.map(c=>c[0]).filter(k=>P.mby.includes(k)),C=thrCombos(by)||[],q=String(P.mq||'').toLowerCase();
 C.filter(a=>!q||a.some(v=>(v[0]+' '+v[1]).toLowerCase().includes(q))).forEach(a=>{const k=a.map(v=>v[0]).join(';').toUpperCase();id==='1'?P.msel.add(k):P.msel.delete(k)});render()};
ACT.thrmsave=()=>{const P=xp(XTHR),x=P.rows.find(z=>z.id===P.nm);if(!x)return;const by=THRCR.map(c=>c[0]).filter(k=>P.mby.includes(k));
 thrSave('Saving…',async()=>{const r=await sapi('PUT','modules/records/'+x.id,{version:x.version,data:{member:'Criteria',member_by:by.join(','),members:JSON.stringify([...P.msel])}});P.mfor=null;return r},'Member List saved.')};

/* ----- THR Analysis as Blue (findings of THR, 12-12-2026) -----
   Employee ID, Name, Religion, End Date, KPP Code / Name Current, PTKP, Join Date, THR Name, Currency, then Income THP with one column per
   item paid in the process (the items of its THR/Bonus setup: I52 Tunjangan PPh-21, T01, T04, B01 ...), Deduction THP (D04 PPh-21) and THP. */
const thrAnaOf=z=>{const x=z.x,v={},pa=Array.isArray(x.parts)?x.parts:[];pa.forEach(a=>{const c=String(a[0]);v[c]=(v[c]||0)+(+a[1]||0)});const pph=+x.pph||0;
 const inc=Object.values(v).reduce((s,n)=>s+n,0);return {v,pph,inc,thp:inc-pph}};
const thrAnaCols=R=>{const set=new Set();R.forEach(z=>Object.keys(thrAnaOf(z).v).forEach(c=>set.add(c)));const L=[...set].sort((a,b)=>(a==='I52'?-1:b==='I52'?1:a.localeCompare(b)));return L};
const thrAnaRow=z=>{const x=z.x,e=z.e||{},k=typeof kppOf==='function'?kppOf(x.nik):{code:'',name:''};
 return {id:x.nik,name:x.nama,rel:x.nama_agama||e.agama||'',end:x.tanggal_resign||'',kc:x.kode_kpp||k.code||'',kn:x.nama_kpp||k.name||'',ptkp:x.ptkp||(typeof ptkpOf==='function'?ptkpOf(x.nik):''),join:x.tanggal_bergabung||e.tanggal_bergabung||'',thr:z.name||x.thr_name||'',cur:'IDR'}};
const THRANA_H=['Employee ID','Employee Name','Religion','End Date','KPP Code Current','KPP Name Current','PTKP','Join Date','THR Name','Currency'];
V.thran=route=>{const P=pst(route),{runs,run,R}=thrRows(P);if(!runs.length)return ph('THR Analysis','')+'<div class="card empty">No THR process yet. Run it in Payroll › THR & Bonus.</div>';
 const names=[...new Set(run.rows.map(x=>x.thr_name||x.nama_grup_tunjangan||''))].filter(Boolean),C=thrAnaCols(R),A=R.map(thrAnaOf),pg=pager(route,R.length);
 const tot=f=>A.reduce((s,a)=>s+f(a),0),num=v=>'<td class="r num">'+rpN(v)+'</td>',itl=c=>esc(c+' - '+(nmOf('/komponen_gaji',c)||''));
 return ph('THR Analysis','THR / Bonus per employee; the income columns are the items of its THR / Bonus setup.',B('Download Excel','thrxl',{p:1,i:'dl',dis:!R.length}))+
  '<div class="card tbar" style="gap:10px;margin-bottom:16px;flex-wrap:wrap"><select data-chg="repf" data-r="'+route+'" data-k="per" aria-label="THR process" style="width:auto">'+runs.map(r=>'<option value="'+r.period+'"'+(r.period===P.per?' selected':'')+'>'+perLabel(r.period)+' · '+r.rows.length+' employee(s)'+(r.rows.every(x=>x.is_posted==='Yes')?'':' · not posted')+'</option>').join('')+'</select><select data-chg="repf" data-r="'+route+'" data-k="tn" aria-label="THR name" style="width:auto"><option value="">All THR names</option>'+names.map(n=>'<option'+(P.tn===n?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+coPick(route,P,coListR(run.rows))+'<span class="mut small">'+R.length+' employee(s)</span></div>'+
  '<div class="grid g4" style="margin-bottom:16px">'+[['Employees',R.length],['Income',rpN(tot(a=>a.inc))],['PPh-21',rpN(tot(a=>a.pph))],['THP',rpN(tot(a=>a.thp))]].map(k=>'<div class="card kpi"><span class="mut small">'+k[0]+'</span><b>'+k[1]+'</b></div>').join('')+'</div>'+
  '<section class="card" style="overflow:hidden"><div class="tw sa-w"><table class="sa-t"><thead><tr><th rowspan="2">No.</th>'+THRANA_H.map(h=>'<th rowspan="2">'+h+'</th>').join('')+'<th colspan="'+(C.length+1)+'" class="c sa-g">Income THP</th><th colspan="2" class="c sa-g">Deduction THP</th><th rowspan="2" class="r">THP</th></tr><tr>'+
  C.map(c=>'<th class="r">'+itl(c)+'</th>').join('')+'<th class="r">Total</th><th class="r">'+itl('D04')+'</th><th class="r">Total</th></tr></thead><tbody>'+
  R.slice(pg.s,pg.s+pg.n).map((z,j)=>{const i=pg.s+j,a=A[i],w=thrAnaRow(z);return '<tr><td>'+(i+1)+'</td><td class="mut">'+esc(w.id)+'</td><td>'+esc(w.name)+'</td><td>'+esc(w.rel)+'</td><td>'+(w.end?dfmt(w.end):'')+'</td><td>'+esc(w.kc)+'</td><td>'+esc(w.kn)+'</td><td>'+esc(w.ptkp)+'</td><td>'+(w.join?dfmt(w.join):'')+'</td><td>'+esc(w.thr)+'</td><td>'+w.cur+'</td>'+
   C.map(c=>num(a.v[c]||0)).join('')+num(a.inc)+num(a.pph)+num(a.pph)+'<td class="r num"><b>'+rpN(a.thp)+'</b></td></tr>'}).join('')+
  '</tbody></table></div>'+pg.html+'</section>'};
var thrXlNew=()=>{const P=pst('/thr_analysis'),{R}=thrRows(P),C=thrAnaCols(R),A=R.map(thrAnaOf),H=['No.'].concat(THRANA_H),n=H.length,itl=c=>c+' - '+(nmOf('/komponen_gaji',c)||'');
 const h1=H.map(v=>({v,s:XS.hd})).concat([{v:'Income THP',s:XS.hd}],C.map(()=>({v:'',s:XS.hd})),[{v:'Deduction THP',s:XS.hd},{v:'',s:XS.hd},{v:'THP',s:XS.hd}]);
 const h2=H.map(()=>({v:'',s:XS.hd})).concat(C.map(c=>({v:itl(c),s:XS.hd})),[{v:'Total',s:XS.hd},{v:itl('D04'),s:XS.hd},{v:'Total',s:XS.hd},{v:'',s:XS.hd}]);
 const merges=H.map((_,i)=>colL(i)+'1:'+colL(i)+'2').concat([colL(n)+'1:'+colL(n+C.length)+'1',colL(n+C.length+1)+'1:'+colL(n+C.length+2)+'1',colL(n+C.length+3)+'1:'+colL(n+C.length+3)+'2']);
 const body=R.map((z,i)=>{const a=A[i],w=thrAnaRow(z);return [i+1,xT(w.id),w.name,w.rel,xD(w.end),xT(w.kc),w.kn,w.ptkp,xD(w.join),w.thr,w.cur].concat(C.map(c=>xN(a.v[c]||0)),[xN(a.inc),xN(a.pph),xN(a.pph),xN(a.thp)])});
 const s=f=>({v:A.reduce((t,a)=>t+f(a),0),s:XS.numtot}),tot=[{v:'Total',s:XS.tot}].concat(new Array(n-1).fill('')).concat(C.map(c=>s(a=>a.v[c]||0)),[s(a=>a.inc),s(a=>a.pph),s(a=>a.pph),s(a=>a.thp)]);
 saveXlsx('THR '+(P.tn||'')+' Analysis '+P.per,xlsxBook([{name:'Sheet',rows:[h1,h2].concat(body,[tot]),opt:{merges,freezeRow:2,widths:[5,13,28,10,11,12,18,7,11,14,8].concat(C.map(()=>15),[15,15,15,15])}}]))};
