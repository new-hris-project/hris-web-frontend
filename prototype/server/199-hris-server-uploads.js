/* ===== Server uploads of screens with a form of their own (the user, 15-12-2026: "Dibuatkan saja") =====
 * Personal Data Center, BPJS TK and BPJS Kesehatan Membership, Employee Bank Account, C&B Diary and PPh-21 Income Master get
 * Template and Upload. The buttons show only with the Upload button of the menu in User Access (the server checks it too).
 * The template comes from the server (GET uploads/{target}/template): the columns in the order of the form, a sheet "Code
 * list" with the active codes and names of the masters. The file is read here and all rows are sent at once; the server
 * saves every row through the form (same rules, Personal Data Change or Open for approval) or nothing, and answers each
 * problem with its sheet, row and column. */
/* U-36 (the user, 19-12-2026): no Template/Upload in Personal Data Center (view + request change only) */
const X199={'/employee_bpjs_tk':'bpjs-tk','/employee_bpjs_kesehatan':'bpjs-kes','/employee_bank_account':'bank','/cnb_exception':'cnb-diary','/pph_income_master':'pph-income','/tp_ik_rate':'tp-ik-rate'};
const x199Head=c=>c.title+(c.type==='date'?' (dd-mm-yyyy)':'')+(c.required?' (*)':'');
const x199Mk=s=>String(s==null?'':s).toLowerCase().replace(/\(dd-mm-yyyy\)/g,'').replace(/\(\*\)|\*/g,'').replace(/\s+/g,' ').trim();
const x199Can=r=>!!X199[r]&&typeof xBtn==='function'&&xBtn(r,'Upload');
/* the buttons in the title bar of the screen */
{const _p=page;page=function(){const h=_p.apply(this,arguments),r=S.v;if(typeof h!=='string'||!S.auth||!x199Can(r)||h.includes('data-act="x199tpl"'))return h;
 const btn='<div class="row" style="gap:6px;margin-left:auto;align-self:flex-start">'+B('Template','x199tpl',{sm:1,i:'dl',id:r})+B('Upload','x199up',{sm:1,i:'up',id:r})+
  '<input type="file" id="x199file" accept=".xlsx" data-r="'+esc(r)+'" style="position:absolute;width:1px;height:1px;opacity:0" tabindex="-1" aria-hidden="true"></div>';
 const m=/^([\s\S]*?<div class="ph">[\s\S]*?<\/h1>[\s\S]*?<\/div>)/.exec(h);return m?m[1]+btn+h.slice(m[1].length):btn+h}}
const x199Spec={};
const x199Get=async r=>x199Spec[r]=x199Spec[r]||await sapi('GET','uploads/'+X199[r]+'/template');
ACT.x199tpl=r=>srvWork('Preparing the template…',async()=>{let T;try{T=await x199Get(r)}catch(e){return ()=>srvInfo('No template',[e.message])}
 const L={};(T.lists||[]).forEach(l=>L[l.master]=l.rows);
 const codes=[['Code lists for '+T.title,'',''],...(T.notes||[]).map(n=>[n,'','']),['Required columns have (*). Dates as dd-mm-yyyy. A master can be given by its code or its name.','',''],['','','']];
 const S_=T.sheets.map(s=>{const text=[];s.columns.forEach((c,j)=>{if(!['money','num','year','month'].includes(c.type))text.push(j);
   if(c.options&&c.options.length){codes.push([s.name+' › '+c.title,'Value',''],...c.options.map(o=>['',o,'']),['','',''])}
   (c.masters||[]).forEach(m=>{codes.push([s.name+' › '+c.title+(c.masters.length>1?' ('+m+')':''),'Code','Name'],...(L[m]||[]).map(x=>['',x[0],x[1]]),['','',''])})});
  return {name:s.name,rows:[s.columns.map(x199Head)],opt:{head:1,freeze:1,textCols:text,widths:s.columns.map(c=>Math.min(36,Math.max(14,x199Head(c).length+2)))}}});
 saveXlsx(T.title+' upload template',xlsxBuild(S_.concat([{name:'Code list',rows:codes,opt:{bold:[0],widths:[44,22,44]}}])));return null}).then(f=>f&&f());
ACT.x199up=r=>{const f=document.getElementById('x199file');if(f){f.dataset.r=r;f.value='';f.click()}};
/* the rows of the workbook by the columns of the template; a missing column stops the file */
function x199Read(T,book){const bad=[],out={};let n=0;const names=Object.keys(book),find=s=>names.find(x=>x199Mk(x)===x199Mk(s));
 T.sheets.forEach(s=>{const k=find(s.name);if(!k)return;const rows=book[k]||[],H=Array.from(rows[0]||[]).map(x=>x199Mk(cellS(x)));
  const at={};s.columns.forEach(c=>{const j=H.indexOf(x199Mk(x199Head(c)));if(j<0)bad.push('Sheet '+s.name+': column “'+x199Head(c)+'” is missing. Download the Template again.');else at[c.key]=j});
  if(bad.length)return;
  rows.slice(1).forEach((r,i)=>{const a=Array.from(r||[]);if(!a.some(x=>cellS(x)!==''))return;const rn=(r&&r.rn)||i+2,v={};
   s.columns.forEach(c=>{const raw=a[at[c.key]];v[c.key]=c.type==='period'&&raw&&typeof raw==='object'&&upDate(raw)?upDate(raw).slice(0,7):c.type==='date'?(cellS(raw)===''?'':(upDate(raw)||cellS(raw))):['money','num'].includes(c.type)&&raw&&typeof raw==='object'&&raw.num!=null?String(raw.num):cellS(raw)});
   (out[s.name]=out[s.name]||[]).push({row:rn,values:v});n++})});
 if(!bad.length&&!n)bad.push('The file has no data rows under the header of a sheet of the template ('+T.sheets.map(s=>s.name).join(', ')+').');
 return {bad,sheets:out,n}}
/* the answer of the server with its problems (sapi keeps only the first message) */
async function x199Post(path,body){const r=await fetch('/hris-api/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
  headers:{Accept:'application/json','Content-Type':'application/json','X-CSRF-Token':(SRV.me||{}).csrf_token||''},body:JSON.stringify(body)});
 let j=null;try{j=await r.json()}catch(e){}if(r.ok&&j&&j.success)return j.data;
 if(r.status===401){location.replace('/');throw new Error('Your session ended.')}
 const E=(j&&j.errors)||{},e=new Error((j&&j.message)||'Something went wrong. Try again.');e.problems=(j&&j.problems)||Object.keys(E).map(k=>({sheet:'',row:0,column:k,message:[].concat(E[k])[0]}));throw e}
document.addEventListener('change',async ev=>{const t=ev.target;if(!t||t.id!=='x199file'||!t.files||!t.files[0])return;const r=t.dataset.r;let T,book;
 try{T=await x199Get(r);book=await xlsxReadAll(await t.files[0].arrayBuffer())}catch(x){toast('The file could not be read: '+esc(x.message),'err');return}
 const X=x199Read(T,book);if(X.bad.length){srvInfo('The file is not imported',X.bad.slice(0,50));return}
 if(!confirm(X.n+' row(s) of '+T.title+' will be checked and saved through the form. One problem and nothing is saved. Continue?'))return;
 srvWork('Checking and saving on the server…',async()=>{try{const d=await x199Post('uploads/'+X199[r],{sheets:X.sheets});
   return ()=>{try{xAgain(r)}catch(x){render()}toast(esc(d.message))}}
  catch(e){const L_=(e.problems||[]).map(p=>(p.sheet?p.sheet+' · ':'')+(p.row?'Row '+p.row:'')+(p.column?' · '+p.column:'')+': '+p.message);
   return ()=>srvInfo(e.message,L_.length?L_.slice(0,300):[e.message])}}).then(g=>g&&g())},true);
