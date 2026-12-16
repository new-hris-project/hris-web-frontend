/* ===== Wage Type (the user, 16-12-2026) =====
 * The types of pay are a setup master, never fixed names: our case Upah, Non Upah, Insentif Kinerja (IK) in the Monthly Salary
 * (tax Regular) and THR, Bonus in THR & Bonus (tax Irregular). Each type has its payment order and default payment day, and is
 * paid on its own. Every salary item has one type (Salary Item › Wage Type). The main type of the Monthly Salary (the lowest
 * payment order, Upah) closes the month and takes every deduction; the other types are paid after it.
 * The server keeps the rules (WageType.php); a month knows its own parts (run.parts), so a month paid before the master keeps
 * Upah / Non Upah with IK inside Non Upah. */
const WT_R='/wage_type',WT_RUN={'Monthly Salary':'Salary','THR & Bonus':'THR'};
/* the types of a database without the master (the seed of the server) */
const WT_SEED=[{kode:'UPAH',nama:'Upah',proses:'Monthly Salary',tax_category:'Regular',urutan:1,pay_day:25,pay_month:'Same month'},
 {kode:'NU',nama:'Non Upah',proses:'Monthly Salary',tax_category:'Regular',urutan:2,pay_day:1,pay_month:'Next month'},
 {kode:'IK',nama:'Insentif Kinerja',proses:'Monthly Salary',tax_category:'Regular',urutan:3,pay_day:1,pay_month:'Next month'},
 {kode:'THR',nama:'THR',proses:'THR & Bonus',tax_category:'Irregular',urutan:1},{kode:'BONUS',nama:'Bonus',proses:'THR & Bonus',tax_category:'Irregular',urutan:2}];
const wtOn=x=>x.status!=='Inactive'&&x.aktif!=='Inactive';
function wtAll(){const R=(DB[WT_R]||[]).filter(x=>x&&x.kode);return R.length?R:WT_SEED}
const wtUp=v=>String(v==null?'':v).trim().toUpperCase();
function wtRow(c){const k=wtCode(c);return k?wtAll().find(x=>wtUp(x.kode)===k):null}
/* the active types of a run type (Salary / THR) in payment order */
function wtTypes(run){return wtAll().filter(x=>wtOn(x)&&(WT_RUN[x.proses]||'Salary')===(run||'Salary')).sort((a,b)=>(+a.urutan||0)-(+b.urutan||0)||String(a.kode).localeCompare(String(b.kode)))}
/* the code of a stored value: the code or the name ("Non Upah" of before the master) */
function wtCode(v){const u=wtUp(v);if(!u)return null;const A=wtAll(),a=A.find(x=>wtUp(x.kode)===u)||A.find(x=>wtUp(x.nama)===u);return a?wtUp(a.kode):null}
function wtName(c){const a=wtRow(c);return a?a.nama:String(c||'')}
function wtMain(){const t=wtTypes('Salary')[0];return t?wtUp(t.kode):'UPAH'}
function wtOf(item){const k=(DB['/komponen_gaji']||[]).find(z=>String(z.kode)===String(item));return k?wtCode(k.type):null}
/* a type value of the Monthly Salary that is not the main type (Non Upah, IK) */
function wtIsOtherValue(v){const c=wtCode(v);if(!c||c===wtMain())return false;const a=wtRow(c);return (WT_RUN[a.proses]||'Salary')==='Salary'}
function wtOther(item){const k=(DB['/komponen_gaji']||[]).find(z=>String(z.kode)===String(item));return !!k&&wtIsOtherValue(k.type)}
/* the parts of a Salary run: from the server (run.parts), else the types of today */
function wtParts(run){if(run&&run.parts&&run.parts.length)return run.parts;return wtTypes('Salary').map((t,i)=>({code:wtUp(t.kode),name:t.nama,main:i===0,items:null}))}
function wtOtherParts(run){return wtParts(run).filter(p=>!p.main)}
/* the part an item of a run is paid in: an income item of another part, else the main type (every deduction) */
function wtPartOf(run,item){const k=(DB['/komponen_gaji']||[]).find(z=>String(z.kode)===String(item));
 for(const p of wtOtherParts(run)){if(p.items?p.items.includes(String(item)):(k&&k.iod!=='Deduction'&&wtOf(item)===p.code))return p.code}return wtMain()}
function wtPart(run,code){return wtParts(run).find(p=>p.code===code)||{}}
function wtPartPaid(run,code){return !code||code===wtMain()?run.status==='Paid':!!wtPart(run,code).payment_date}
/* the default payment day of a type in a payroll month (Wage Type › Default Payment Day), or null */
function wtDefDay(code,period){const a=wtRow(code),d=+((a&&a.pay_day)||0);if(!d||!/^\d{4}-\d\d$/.test(String(period||'')))return null;let [y,m]=period.split('-').map(Number);
 if(a.pay_month==='Next month'){m++;if(m>12){m=1;y++}}const last=new Date(y,m,0).getDate();return y+'-'+String(m).padStart(2,'0')+'-'+String(Math.min(d,last)).padStart(2,'0')}

/* ---------- the master Wage Type, under Payroll setup before Salary Item ---------- */
MS(WT_R,'Wage Type','The types of pay. Each type has its process (Monthly Salary or THR & Bonus), its tax category and its payment order, and is paid on its own. Every salary item has one type.','Add Wage Type','Search wage type...',
 'Process#proses|Tax Category#tax_category|Payment Order#urutan|Payment Day#pay_day|Paid In#pay_month',
 'Process*#proses:sel=Monthly Salary,THR & Bonus|Tax Category*#tax_category:sel=Regular,Irregular|Payment Order*#urutan:num|Default Payment Day (1-31)#pay_day:num|Paid In#pay_month:sel=Same month,Next month',[]);
navAdd30('pay-set1',N('Wage Type',WT_R));XNEW.push(WT_R);
{const n=IDX_R[WT_R],g=(IDX['g:pay-set1']||[]).slice(-1)[0];if(n&&g){g.k=g.k.filter(x=>x!==n);const i=g.k.findIndex(x=>x.r==='/komponen_gaji');g.k.splice(i<0?g.k.length:i,0,n)}}
/* the tax category follows the process: Regular for the Monthly Salary, Irregular for THR & Bonus (the server checks it too) */
const WT_TAX={'Monthly Salary':'Regular','THR & Bonus':'Irregular'};

/* ---------- Salary Item › Wage Type: a choice of the master, of the process the item is paid in ---------- */
{const c=CFG['/komponen_gaji'],f=c&&c.F.find(x=>x.k==='type');if(f){Object.assign(f,{l:'Wage Type',type:'ref',arg:WT_R,map:['type'],req:true,opts:undefined})}
 const col=c&&c.C.find(x=>x.k==='type');if(col)col.l='Wage Type'}
/* an item calculated by THR: THR & Bonus; an item of another module of the monthly salary (BPJS, PPh 21, Loan ...): Monthly Salary;
 * any other item: either (e.g. I57 THR, I24 Bonus) */
function wtItemProcesses(k){const s=String((k&&k.sistem)||'');return s==='THR'?['THR & Bonus']:s?['Monthly Salary']:['Monthly Salary','THR & Bonus']}
{const _o=optsFor;optsFor=function(f,cur){const o=_o.apply(this,arguments);
 if(S.drawer&&S.drawer.r==='/komponen_gaji'&&f.k==='type'){const P=wtItemProcesses(typeof drawerCur==='function'?drawerCur():{}),code=wtCode(cur);
  return wtAll().filter(x=>(wtOn(x)&&P.includes(x.proses))||wtUp(x.kode)===code).sort((a,b)=>String(a.proses).localeCompare(String(b.proses))||(+a.urutan||0)-(+b.urutan||0))
   .map(x=>[x.kode,x.kode+' · '+x.nama+' ('+x.proses+')'])}
 if(S.drawer&&S.drawer.r===WT_R&&f.k==='tax_category'){const p=(typeof drawerCur==='function'?drawerCur():{}).proses;return p&&WT_TAX[p]?o.filter(x=>x[0]===WT_TAX[p]||x[0]===cur):o}
 return o}}
