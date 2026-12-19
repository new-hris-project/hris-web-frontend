/* ===== C&B Diary concept of the user (UAT notes 16-12-2026, types 17-12-2026) =====
 * - the types: (1) an item of Salary by Criteria, Not paid or Fixed amount, with Prorate Yes / No (only for this type);
 *   (2) BPJS TK template / NPP; (3) BPJS Kesehatan template / NPP; (4) PPh 21 template / KPP. Nothing else;
 * - the list: Close (end earlier) and Extend (end later) of a posted record, like Salary by Schedule; the Excel has the item name;
 * - PCN: the C&B Diary exceptions that the PCN changes are shown with Replace Yes / No (saved in cnb_replace, the server
 *   refuses a PCN without a choice and applies it when posting);
 * - the current data: Display Personal Data Center, BPJS TK / BPJS Kesehatan Membership, PPh-21 Employee Define and Current
 *   Salary show the C&B Diary in force (server: "cnb" on the records, salary-package cnb=1).
 * The server checks every rule again (CnbDiary.php). */
const X230={inf:{},pk:{}};
const x230Item=c=>refFind('/komponen_gaji',String(c||'').split(' - ')[0].trim())||null;
const x230Meth=c=>{const m=x230Item(c);return m?String(m.metode||''):''};
/* O-33: the type NPP BPJS Kesehatan is shown as BU BPJS Kesehatan (the saved value stays) */
const X230LBL={'NPP BPJS Kesehatan':'BU BPJS Kesehatan'},x230TypeName=t=>X230LBL[t]||t||'';
const x230Lbl=h=>h.replace(/<option( selected)?>NPP BPJS Kesehatan<\/option>/g,'<option value="NPP BPJS Kesehatan"$1>BU BPJS Kesehatan</option>').replace(/(<td[^>]*>)NPP BPJS Kesehatan(<\/td>)/g,'$1BU BPJS Kesehatan$2');
const x230Chip='<span class="chip" style="margin-left:6px;font-size:11px" title="Data of the C&B Diary in force (instead of the mapped data)">C&amp;B Diary</span>';

/* ---------- 1. the form ---------- */
{const _f=xFormHtml;xFormHtml=function(){const o=XFM.on;if(!o||o.r!==X140CNB||!o.fields)return _f.apply(this,arguments);
 const A=o._f230=o._f230||Object.assign({},o._f140||o.fields),type=o.v.type||'',ref=X140OV[type];
 /* O-33 (the user, 19-12-2026): the type first; the Salary Item, Amount and Prorate only for the types that need them */
 const F={};['type'].concat(Object.keys(A).filter(k=>k!=='type')).forEach(k=>{if(!(k in A))return;if(!type&&['code','amount','prorate','value'].includes(k))return;if(k==='prorate'&&ref)return;if(k==='amount'&&!ref&&type!=='Fixed amount')return;F[k]=A[k]});
 if(F.prorate)F.prorate=Object.assign({},A.prorate,{label:'Prorate (by the effective date)'});
 if(F.to)F.to=Object.assign({},A.to,{label:'To (last day of a month)'});
 /* the 140 wrapper builds the form of the type from o._f140 */
 const keep=o.fields;o._f140=F;o.fields=F;let h;try{h=_f.apply(this,arguments)}finally{if(o.fields===F)o.fields=keep}
 if(typeof h!=='string')return h;
 h=x230Lbl(h);
 /* the item list: only the salary items by criteria (the user, 17-12-2026) */
 return h.replace(/(<input[^>]*data-xf="code"[^>]*list="([^"]+)"[^>]*>)<datalist id="\2">[\s\S]*?<\/datalist>/,(m,a,id)=>a+'<datalist id="'+id+'">'+(DB['/komponen_gaji']||[]).filter(x=>x.aktif!=='Inactive'&&String(x.metode||'')==='Items by Criteria').map(x=>'<option value="'+esc(x.kode+' - '+(x.nama||''))+'">').join('')+'</datalist>')}}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.xf==='code'&&XFM.on&&XFM.on.r===X140CNB){XFM.on.v.code=t.value;render()}},true);

/* ---------- 2. the list: Close / Extend, the Excel with the item name ---------- */
{const _x=xModule;xModule=function(r){const h0=_x.apply(this,arguments);if(r!==X140CNB||typeof h0!=='string')return h0;const h=x230Lbl(h0),P=xp(r);if(!P.rows||!xBtn(r,'Edit'))return h;let out=h;
 P.rows.filter(x=>x.status==='Active').forEach(x=>{const btn=B('Close','x230end',{sm:1,id:'close|'+x.id,r})+(x.data&&x.data.to?B('Extend','x230end',{sm:1,id:'extend|'+x.id,r}):'');
  const re=new RegExp('(<button[^>]*data-id="'+x.id+'\\|(?:Approved|Open|Inactive)"[^>]*>[\\s\\S]*?<\\/button>)');if(re.test(out))out=out.replace(re,'$1'+btn)});
 /* U-34 (the user, 19-12-2026): no Make inactive for a diary in force: Close ends it (the server refuses Inactive too) */
 P.rows.filter(x=>x.status==='Active').forEach(x=>{out=out.replace(new RegExp('<button[^>]*data-id="'+x.id+'\\|Inactive"[^>]*>[\\s\\S]*?<\\/button>'),'')});
 return out}}
ACT.x230end=(id,b)=>{const [act,rid]=String(id).split('|'),r=X140CNB,x=(xp(r).rows||[]).find(z=>String(z.id)===rid);if(!x)return;const d=x.data||{};
 openModal({k:'pmf',t:(act==='close'?'Close':'Extend')+' C&B Diary',sub:esc((x.employee_no||'')+' '+(x.full_name||''))+' · '+esc(d.code?xShow(xMS('/komponen_gaji'),d.code):d.type)+'. Now '+esc(dfmt(d.from))+' – '+esc(d.to?dfmt(d.to):'open')+'.',
  fs:(act==='close'?'Close on (last day of a month)*':'Extend to (last day of a month)*')+'#to:date|Reason*#reason:area',vals:{to:''},act:'x230end',ctx:{act,x},ok:act==='close'?'Close':'Extend',i:'check'})};
const x230MonthEnd=d=>{const t=new Date(d+'T00:00:00');return !isNaN(t)&&new Date(t.getFullYear(),t.getMonth()+1,0).getDate()===t.getDate()};
PMOK.x230end_v=o=>{const E={};if(!o.to)E.to='Choose the date.';else if(!x230MonthEnd(o.to))E.to='Choose the last day of a month.';if(!String(o.reason||'').trim())E.reason='Give the reason.';return E};
PMOK.x230end=async(o,M)=>{const {act,x}=M.ctx;try{await sapi('POST','payroll/cnb-diary/'+x.id+'/end',{version:x.version,action:act,to:o.to,reason:String(o.reason).trim()});S.modal=null;xAgain(X140CNB);toast(act==='close'?'The C&B Diary is closed on '+dfmt(o.to)+'.':'The C&B Diary is extended to '+dfmt(o.to)+'.')}
 catch(e){M.err={to:e.message||'Not saved.'};M.vals=o;render()}};
{const _c=ACT.xmcsv;ACT.xmcsv=function(r){if(r!==X140CNB)return _c.apply(this,arguments);const rows=xp(r).rows||[];
 offerCsv('C&B Diary',toCsv(['Employee ID','Name','Code','Item Name','Type','Value','Value Name','Amount','Prorate','From','To','Reason','Status'],rows.map(x=>{const d=x.data||{},vr=X140OV[d.type];
  return [x.employee_no,x.full_name,d.code||'',d.code?nmOf('/komponen_gaji',d.code):'',x230TypeName(d.type),d.value||'',d.value&&vr?nmOf(vr,d.value):'',d.amount||'',d.prorate||'',d.from||'',d.to||'',d.reason||'',x.status]})),{text:['Employee ID','Code','Value']})}}

/* ---------- 3. PCN: Replace the C&B Diary or not ---------- */
const X230R={};/* employee no => {diary id: 'Yes'|'No'} */
const x230Ch=s=>{const o={};String(s||'').split(/[;,]/).forEach(p=>{const m=/^\s*#?(\d+)\s*[:=]\s*(yes|no)\s*$/i.exec(p);if(m)o[m[1]]=m[2][0].toUpperCase()+m[2].slice(1).toLowerCase()});return o};
const x230Txt=c=>Object.keys(c).map(k=>k+':'+c[k]).join(';');
const x230Who=c=>esc(c.type)+(c.code?' · '+esc(c.code+(c.code_name?' - '+c.code_name:'')):'')+(c.value?' · '+esc(c.value+(c.value_name?' - '+c.value_name:'')):'')+(c.amount&&c.type==='Fixed amount'?' · '+xAmt(c.amount):'')+(c.prorate==='Yes'?' · prorated':'');
{const _h=pcnFxHtml103;pcnFxHtml103=function(x){const h=_h.apply(this,arguments);if(!x||x.err||!Array.isArray(x.cnb)||!x.cnb.length)return h;
 const D=S.drawer,cur=D&&isPCN()?drawerCur():null,nik=cur&&cur.nik?String(cur.nik):'',edit=!!(D&&isPCN());
 const saved=x230Ch(cur&&cur.cnb_replace),C=edit?(X230R[nik]=Object.assign({},saved,X230R[nik]||{})):{};
 const rows=x.cnb.map(c=>'<tr><td>#'+c.id+'</td><td>'+x230Who(c)+'</td><td class="nowrap">'+esc(dfmt(c.from))+' – '+esc(c.to?dfmt(c.to):'open')+'</td><td>'+(edit?'<select data-cnbr="'+c.id+'" aria-label="Replace C&B Diary #'+c.id+'"><option value="">Choose…</option>'+['Yes','No'].map(v=>'<option'+(C[c.id]===v?' selected':'')+'>'+v+'</option>').join('')+'</select>':'—')+'</td></tr>').join('');
 return h+'<div class="banner" style="margin-top:10px">'+ic('info',16)+'<span><b>This employee has a C&B Diary exception that this PCN changes.</b> Replace = Yes: the C&B Diary ends the day before the work location date of the PCN. No: the C&B Diary stays and the PCN change of that type is not used.</span></div>'+
  '<div class="tw"><table><thead><tr><th>C&B Diary</th><th>Exception</th><th>Period</th><th>Replace?</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+(edit?'<input type="hidden" name="cnb_replace" id="cnbr230" value="'+esc(x230Txt(C))+'">':'')}}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.cnbr||!isPCN())return;const cur=drawerCur(),nik=String(cur.nik||'');const C=X230R[nik]=X230R[nik]||{};
 if(t.value)C[t.dataset.cnbr]=t.value;else delete C[t.dataset.cnbr];const el=document.getElementById('cnbr230');if(el)el.value=x230Txt(C)},true);
{const _r=readForm;readForm=function(){const o=_r.apply(this,arguments);if(S.drawer&&S.drawer.r==='/employee_movement'){const el=document.getElementById('cnbr230');o.cnb_replace=el?el.value:''}return o}}
/* the detail of a saved PCN shows the choice */
{const _d=trxDetail;trxDetail=function(route,r){const h=_d.apply(this,arguments);if(route!=='/employee_movement'||typeof h!=='string'||!r||!r.cnb_replace)return h;
 return h+'<section class="card" style="padding:12px 16px;margin-top:12px"><div class="pch">'+ic('info',16)+' C&B Diary</div><p class="small" style="margin:6px 0 0">'+Object.entries(x230Ch(r.cnb_replace)).map(([k,v])=>'#'+esc(k)+': Replace '+esc(v)).join(' · ')+'</p></section>'}}

/* ---------- 4. the current data with the C&B Diary ---------- */
/* Display Personal Data Center: the records in force show the C&B Diary value */
if(typeof XRECF==='object')Object.keys(XRECF).forEach(k=>{const conv=XRECF[k][1];XRECF[k][1]=x=>conv(x&&x.cnb&&x.cnb.field?Object.assign({},x,{[x.cnb.field]:x.cnb.value}):x)});
/* PPh-21 Employee Define and the BPJS Membership lists: the C&B Diary value in place of the mapped one, marked */
const x230Row=(h,id,pairs)=>{const i=h.indexOf('data-id="'+id+'"');if(i<0)return h;const j=h.indexOf('</tr>',i);if(j<0)return h;let row=h.slice(i,j);
 pairs.forEach(([a,b])=>{if(a&&row.includes('>'+a+'<'))row=row.replace('>'+a+'<','>'+b+x230Chip+'<')});return h.slice(0,i)+row+h.slice(j)};
{const _p=SRVX[XED];if(_p)SRVX[XED]=function(r){let h=_p.apply(this,arguments);const cur=(xp(r).cur)||{};if(typeof h!=='string')return h;
 ['PPH_TEMPLATE','KPP'].forEach(k=>Object.entries(cur[k]||{}).forEach(([nik,x])=>{if(x&&x.cnb&&x.cnb.field==='code')h=x230Row(h,esc(nik),[[esc(xEdName(k,x.code)),esc(xEdName(k,x.cnb.value))]])}));return h}}
Object.keys(XMB).forEach(rt=>{const M=XMB[rt],_p=SRVX[rt];if(!_p)return;SRVX[rt]=function(r){let h=_p.apply(this,arguments);if(typeof h!=='string')return h;const cur=(xp(r).cur)||{};
 Object.entries(cur).forEach(([nik,x])=>{if(!x||!x.cnb)return;const c=x.cnb,tpl=c.field==='code',was=tpl?xMbNm(M.tpl,x.code):xMbNm(M.bu,x.registration_code),now=tpl?xMbNm(M.tpl,c.value):xMbNm(M.bu,c.value);
  h=x230Row(h,esc(rt+'|'+nik),[[esc(was),esc(now)]])});return h}});
/* Current Salary and the salary package of the employee page: the C&B Diary of the month (cnb=1) */
{const _s=sapi;sapi=function(m,u,b){if(m==='GET'&&/^employees\/\d+\/salary-package\?period=/.test(String(u))&&!/[?&](after|cnb)=/.test(u)&&(S.v===SRVPDC||S.v==='/current_salary'))
  return _s.call(this,m,u+'&cnb=1',b).then(d=>{const id=String(u).split('/')[1];X230.pk[id]=d&&d.cnb||{};return d});return _s.apply(this,arguments)}}
const x230Mark=(eid,code,name)=>{const c=(X230.pk[String(eid)]||{})[code];return c?name+' (C&B Diary: '+c.type+(c.prorate==='Yes'?', prorated':'')+')':name};
{const _c=curPack37;curPack37=function(e){const R=_c.apply(this,arguments);if(!Array.isArray(R)||!e||!e.id)return R;return R.map(x=>[x[0],x230Mark(e.id,x[0],x[1]),x[2]].concat(x.slice(3)))}}
ACT.xcsdet=id=>{const e=(DB[SRVPDC]||[]).find(x=>String(x.nik)===String(id));if(!e||!e.id)return;
 srvWork('Loading…',()=>sapi('GET','employees/'+e.id+'/salary-package?period='+PERIOD+'&cnb=1').then(d=>()=>{const C=d.cnb||{};X230.pk[String(e.id)]=C;
  const R=[['I01','Basic Salary',+d.basic||0]].concat(Object.entries(d.items||{}).map(([k,v])=>[k,x230Mark(e.id,k,nmOf('/komponen_gaji',k)||k),+v])),tot=R.reduce((a,x)=>a+x[2],0);
  const gone=Object.entries(C).filter(([k,c])=>c.type==='Not paid'&&!(k in (d.items||{}))).map(([k])=>k+' '+(nmOf('/komponen_gaji',k)||''));
  S.modal={k:'info',t:esc(e.nama),w:640,b:'<div class="mut small">'+esc(e.nik)+' · '+esc(e.posisi||'')+' · '+esc(e.department||'')+'</div>'+kv37([['Salary Template',d.template?(d.template+(nmOf('/template_gaji',d.template)&&nmOf('/template_gaji',d.template)!==d.template?' · '+nmOf('/template_gaji',d.template):'')):''],['Effective Date',d.effective?dfmt(d.effective):'—']])+
   xTable([['Code'],['Salary Component'],['Amount / month',1]],R.map(x=>'<tr><td class="mut">'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td class="r">'+xAmt(x[2])+'</td></tr>'))+'<div class="row jb" style="margin-top:12px"><b>Total gross</b><b>'+xAmt(tot)+'</b></div>'+
   (gone.length?'<p class="mut small" style="margin:8px 0 0">Not paid by the C&B Diary: '+esc(gone.join(', '))+'</p>':'')};render()},er=>()=>srvInfo('Not opened',[er.message]))).then(f=>f&&f())};
const _go230=go;go=function(r){if(r===SRVPDC||r==='/current_salary')X230.pk={};X230.inf={};return _go230.apply(this,arguments)};
