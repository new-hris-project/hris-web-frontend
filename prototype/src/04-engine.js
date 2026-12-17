
/* ===== phases ===== */
const PHASES=[
 {n:1,l:'Personnel Management, Organization & HR Settings',r:['/personal_data_center','/search_employee','/new_employee','/temporary_employee','/award_entry','/award_type','/pcn_type','/employee_movement','/employee_termination','/trn_pelanggaran','/organization_structure','/so_setup','/perusahaan','/detail_perusahaan','/group_bisnis','/unit_bisnis','/department','/trn_department','/posisi','/trn_posisi','/tingkat_jabatan','/tipe_karyawan','/tipe_organisasi','/ptk_rule','/lokasi','/lokasi_group','/tipe_lokasi','/trn_hari_libur','/negara','/provinsi','/kota','/agama','/etnis','/status_pernikahan','/bank','/institusi_pendidikan','/jurusan_pendidikan','/pelanggaran','/tingkat_pelanggaran','/tingkat_peringatan']},
 {n:2,l:'Payroll, PPh 21, BPJS & Loan'},{n:3,l:'Recruitment'},{n:4,l:'Time & Leave, Business Trip, Medical'},{n:5,l:'Development, Dashboard, User Access'}];
const LIVE=new Set(PHASES[0].r);
function phaseOf(r){const top=(IDX[r]||[])[0];if(!top)return 5;const g=top.g||'';if(/^(pay|tax|bpjs|loan|rpt)$/.test(g))return 2;if(/^(rec)$/.test(g))return 3;if(/^(att|lv|trip|med)$/.test(g))return 4;return LIVE.has(r)?1:5}

/* ===== database ===== */
const VER='inf-hris-v5.0',IS_UAT=typeof HRIS_ENV!=='undefined'&&HRIS_ENV==='UAT',LSK=IS_UAT?'informance-hris-uat':'informance-hris-proto';
let DB={};
/* the real date of the computer, for file names only (TODAY is the fixed date of the UAT data) */
const fileDay=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'-'+p(d.getMonth()+1)+'-'+d.getFullYear()};
const nowS=()=>TODAY+' '+new Date().toTimeString().slice(0,5);
function toRow(c,arr,i){const keys=c.sk||(c.seedAll?c.C.map(x=>x.k).concat(c.xk||[]):c.dk),r={id:i+1};keys.forEach((k,j)=>{let v=arr[j]===undefined?'':arr[j];if(v==='[USER]')v=meName();r[k]=v});
 if(c.stc&&!r.status)r.status='Active';if(c.st&&!c.stk&&!c.C.some(x=>x.k==='status')&&!r.aktif)r.aktif='Active';if(c.tabs&&!r.status)r.status='Open';
 if(!r.created_at)r.created_at='2026-0'+(1+i%9)+'-1'+(i%9)+' 09:'+pad(10+i%49,2);if(!r.created_by)r.created_by='System';Object.assign(r,Object.assign({},c.dflt||{},r));return r}
function seedAll(){RNG=7;DB={};DB['/personal_data_center']=genEmployees();
 Object.keys(CFG).forEach(k=>{const c=CFG[k];if(k==='/personal_data_center'||c.ds)return;const s=c.seed||(c.seedFn&&c.seedFn());DB[k]=s?s.map((a,i)=>toRow(c,a,i)):[]});
 (DB['/recruitment_candidate_database']||[]).forEach((c,i)=>Object.assign(c,{birth_date:(1994+i)+'-0'+(1+i%9)+'-1'+i,place_of_birth:['Jakarta','Bandung','Surabaya'][i%3],sex:i%2?'Female':'Male',marital_status:'Single',religion:'Islam',nationality:'Indonesia',domicile:['Jakarta','Bandung','Bekasi'][i%3],current_address:'Jl. Kandidat No. '+(i+1),id_number:'3174'+pad(100000000000+i*7919,12),social_media:'linkedin.com/in/kandidat'+(i+1),height:160+i,weight:55+i,experience:(i%5)+' years',updated_at:c.application_date+' 10:00'}));
 (DB['/trn_department']||[]).forEach(r=>{r.id_trn_department=r.id});
 DB.perms={};DB.payruns=[];DB.thr=[];DB.leaveBal=[];DB.medBal=[];DB.att=[];DB.so=null;if(typeof seedPayroll==='function')seedPayroll();if(typeof seedExtra==='function')seedExtra()}
/* ----- where the data is kept -----
 * The UAT data (about 10 million characters) is larger than localStorage allows in Chrome and Edge (5.2 million), so the
 * UAT keeps it in IndexedDB, still only in this browser. Rules: nothing is written before the stored data has been read;
 * a failed write is shown, never ignored; a tab with older data does not overwrite newer data of another tab.
 * The other builds and the test sandbox (no IndexedDB) keep using localStorage. */
const STORE={idb:IS_UAT&&typeof indexedDB!=='undefined',ready:false,db:null,raw:null,rev:0,pending:0,next:null,err:'',stale:false,at:'',size:0};
const storeGet=()=>STORE.idb?STORE.raw:localStorage.getItem(LSK);
function storeMsg(t){if(typeof document==='undefined'||!document.body)return;let n=document.getElementById('storemsg');if(!t){if(n)n.remove();return}
 if(!n){n=document.createElement('div');n.id='storemsg';n.setAttribute('role','alert');n.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:#b91c1c;color:#fff;padding:10px 16px;font:600 14px/1.4 system-ui,sans-serif;text-align:center';document.body.appendChild(n)}n.textContent=t}
function storeFail(e){STORE.err=String((e&&(e.message||e.name))||e||'unknown error');storeMsg('DATA IS NOT SAVED: '+STORE.err+'. Do not close this page. Download a backup first (System Manager › Data Migration › Backup & Environment).')}
function storeOpen(){return new Promise((ok,no)=>{const q=indexedDB.open(LSK,1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>no(q.error);q.onblocked=()=>no(new Error('the database is in use by another tab'));
 q.onsuccess=()=>{const d=STORE.db=q.result;d.onversionchange=()=>d.close();const t=d.transaction('kv').objectStore('kv'),a=t.get('data'),b=t.get('meta');t.transaction.oncomplete=()=>{STORE.rev=(b.result&&b.result.rev)||0;STORE.at=(b.result&&b.result.at)||'';ok(a.result||null)};t.transaction.onerror=t.transaction.onabort=()=>no(t.transaction.error)}})}
function storeFlush(){const s=STORE.next;STORE.next=null;if(s==null||!STORE.db||STORE.stale)return;STORE.pending++;let conflict=false,ok=null;
 const done=e=>{STORE.pending--;if(conflict){STORE.stale=true;storeMsg('This data was changed in another tab. Changes made here are no longer saved: reload this page (F5) and use only one HRIS tab.')}else if(e)storeFail(e);else if(STORE.err){STORE.err='';storeMsg('')}};
 try{const t=STORE.db.transaction('kv','readwrite',{durability:'strict'}),o=t.objectStore('kv'),m=o.get('meta');
  m.onsuccess=()=>{if(((m.result&&m.result.rev)||0)!==STORE.rev){conflict=true;t.abort();return}const at=new Date().toLocaleString('en-GB'),rev=STORE.rev+1;o.put(s,'data');o.put({rev,at,size:s.length},'meta');ok={rev,at,size:s.length}};
  let fin=false;const end=e=>{if(!fin){fin=true;done(e)}};t.oncomplete=()=>{if(ok)Object.assign(STORE,ok);end()};t.onabort=()=>end(t.error||'the write was cancelled')}catch(e){done(e)}}
/* several saves in one action become one write of the latest data */
function storeSet(s){if(!STORE.idb){localStorage.setItem(LSK,s);return}if(!STORE.ready)return;STORE.raw=s;if(STORE.next==null)Promise.resolve().then(storeFlush);STORE.next=s}
const storeIdle=()=>new Promise(ok=>{const f=()=>STORE.next==null&&!STORE.pending?ok(!STORE.err&&!STORE.stale):setTimeout(f,40);f()});
function save(){try{storeSet(JSON.stringify({v:VER,DB}))}catch(e){if(IS_UAT)storeFail(e)}}
function load(){try{const s=JSON.parse(storeGet()||'null');if(s&&s.DB&&(s.v===VER||IS_UAT)){DB=s.DB;return true}}catch(e){}return false}
const dsOf=r=>(CFG[r]&&CFG[r].ds)||r;
const nextId=r=>(DB[r]||[]).reduce((a,x)=>Math.max(a,x.id||0),0)+1;
function addRow(route,o){const c=CFG[route]||{};DB[route]=DB[route]||[];o.id=nextId(route);
 if(c.auto){const [k,p]=c.auto.split(':');if(!o[k]){const n=DB[route].length+1;o[k]=p+pad(n)}}
 o.created_at=o.created_at||nowS();o.created_by=o.created_by||meName();if(c.tabs&&!o.status)o.status='Open';if(c.stc&&!o.status)o.status='Active';if(c.st&&!c.stk&&!(c.C||[]).some(x=>x.k==='status')&&!o.aktif)o.aktif='Active';
 Object.keys(c.dflt||{}).forEach(k=>{if(o[k]===undefined||o[k]==='')o[k]=c.dflt[k]});DB[route].unshift(o);return o}
const rk=r=>(CFG[r]&&CFG[r].rk)||'kode',rn=r=>(CFG[r]&&CFG[r].rn)||'nama';
const refRows=r=>(DB[r]||[]).filter(x=>x.status!=='Inactive'&&x.aktif!=='Inactive');
const refLabel=(r,x)=>CFG[r]&&CFG[r].rl?CFG[r].rl(x):(rk(r)===rn(r)?x[rk(r)]:x[rk(r)]+' - '+x[rn(r)]);
/* Speed (the user, 09-12-2026): a code is found by an index of its list, not by reading the whole list each time.
 * The index is made again when the list is another array or has another length; a found row is checked again. */
const REFIX4=new Map(),refFind0=(r,v)=>(DB[r]||[]).find(x=>String(x[rk(r)])===String(v));
const refFind=(r,v)=>{const A=DB[r];if(!A||!A.length||v===undefined||v===null)return refFind0(r,v);let I=REFIX4.get(r);
 if(!I||I.a!==A||I.n!==A.length){const k=rk(r),m=new Map();A.forEach(x=>{const c=String(x[k]);if(!m.has(c))m.set(c,x)});I={a:A,n:A.length,k,m};REFIX4.set(r,I)}
 const x=I.m.get(String(v));if(x&&String(x[I.k])===String(v))return x;return x?refFind0(r,v):undefined};

/* ===== state ===== */
const S={v:'/personal_data_center',open:new Set(),col:false,dd:null,mob:false,auth:true,P:{},drawer:null,modal:null,cmd:null};
const pst=r=>S.P[r]||(S.P[r]={q:'',pg:1,tab:0,sel:new Set(),f:{}});
let DL=null;try{if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
/* A toast takes a little markup from the code (b, i, strong, em, br, code) but never from data: the message of a server answer can carry text a person typed, so every other tag and every attribute is dropped (pentest 13-12-2026) */
function toastHtml(m){const t=document.createElement('template');t.innerHTML=String(m==null?'':m);const ok={B:1,I:1,STRONG:1,EM:1,BR:1,CODE:1};
 (function clean(n){Array.from(n.childNodes).forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1||!ok[c.tagName]){c.replaceWith(document.createTextNode(c.textContent||''));return}
  Array.from(c.attributes).forEach(a=>{if(!(c.tagName==='CODE'&&a.name==='style'&&a.value==='user-select:all;word-break:break-all'))c.removeAttribute(a.name)});clean(c)})})(t.content);
 return t.innerHTML}
function toast(m,kind){let w=document.querySelector('.toastw');if(!w){w=document.createElement('div');w.className='toastw';w.setAttribute('role','status');document.body.appendChild(w)}
 const t=document.createElement('div');t.className='toast';t.innerHTML='<span style="display:flex;color:'+(kind==='err'?'#FCA5A5':'#86EFAC')+'">'+ic(kind==='err'?'alert':'check',17)+'</span><span>'+toastHtml(m)+'</span>';w.appendChild(t);setTimeout(()=>t.remove(),4000)}

/* ===== formatting ===== */
const OKV=['Active','Approved','Open','Yes','Posted','Disetujui','accept','Issued','Paid','Sesuai','Matched','Approved by Manager','Completed','Processed'],WAV=['Waiting Approval','Submitted','Menunggu','draft','Waiting Leader','Revised','To Process','Not booked'],BAV=['Rejected','Inactive','No','Canceled','Cancelled','Dikembalikan','failed','Closed','Tidak sesuai','Not matched','Canceled by Employee'];
function chipFor(v){if(v===''||v==null)return '';const c=OKV.includes(v)?'c-ok':WAV.includes(v)?'c-wa':BAV.includes(v)?'c-ba':'c-pr';return '<span class="chip '+c+'"><i></i>'+esc(v)+'</span>'}
function ftype(c,k){const f=(c.F||[]).find(x=>x.k===k);if(f&&f.type!=='text'&&f.type!=='ref'&&f.type!=='emp')return f.type;
 if(/^(upah|plafon|total|biaya|klaim|premi|min_gaji|maks_gaji|maximum_biaya|pendapatan|spt_1|plafon_lifetime|gaji|penghasilan|pph_21|total_limit|used|remaining)/.test(k))return 'money';
 if(/(tanggal|_date$|^date$|^start$|^end$|_at$|needed|^created$|birth|^start_date|^end_date|membership|^periode$)/.test(k))return 'date';return 'text'}
function cell(c,k,r){let v=r[k];if(c.fmtx&&c.fmtx[k])return esc(c.fmtx[k](v));if(v===''||v==null)return '';const t=ftype(c,k);
 if(k==='status'||k==='aktif'||k==='membership'||/mapping$/.test(k)||(t==='bool'||v==='Yes'||v==='No')&&!/^\d/.test(v))return chipFor(v);
 if(t==='money'&&!isNaN(+v)&&v!=='')return '<span class="num">'+rp(v)+'</span>';if(t==='pct')return '<span class="num">'+fmtN(v)+'%</span>';if(t==='date'||/^\d{4}-\d{2}-\d{2}/.test(v))return dfmt(v);if(t==='month')return pfmt(v);
 const s=String(v);return esc(s.length>70?s.slice(0,70)+'…':s)}
const isNum=(c,k)=>['money','num','pct'].includes(ftype(c,k));
function dcell(c,x,r){if(x.via){const v=r[x.k];if(v===''||v==null)return '';const o=refFind(x.via,v);return esc(o?(CFG[x.via].rl?CFG[x.via].rl(o):o[rn(x.via)]):v)}return cell(c,x.k,r)}
function dval(c,x,r){if(x.via){const o=refFind(x.via,r[x.k]);return o?o[rn(x.via)]:r[x.k]}return r[x.k]}

/* ===== inputs ===== */
function optsFor(f,cur){let o=[];
 if(f.type==='sel')o=f.opts.map(x=>[x,x]);else if(f.type==='bool')o=[['Yes','Yes'],['No','No']];
 else if(f.type==='ref')o=refRows(f.arg).map(x=>[x[rk(f.arg)],refLabel(f.arg,x)]);
 else if(f.type==='emp')o=activeEmps().map(e=>[e.nik,e.nik+' - '+e.nama]);
 if(cur!==''&&cur!=null&&!o.some(x=>String(x[0])===String(cur)))o.unshift([cur,String(cur)]);return o}
function fieldVal(f,r){if(!r)return '';if(f.type==='ref'||f.type==='emp'){const k0=f.map[0]&&f.map[0][0]!=='+'?f.map[0]:f.k;if(f.type==='ref'&&CFG[f.arg]&&CFG[f.arg].refName&&false)return '';return r[k0]!==undefined?r[k0]:r[f.k]}return r[f.k]}
function inp(f,v,err){v=v==null?'':v;const id='f_'+f.k,a=' id="'+id+'" name="'+f.k+'"'+(f.req?' aria-required="true"':'')+(err?' aria-invalid="true" aria-describedby="'+id+'_e"':'');let h;
 if(['sel','ref','emp','bool'].includes(f.type))h='<select'+a+'><option value="">'+(f.type==='emp'?'Select employee':'Select '+esc(en(f.l).replace(/\s*\(.*\)/,'')))+'</option>'+optsFor(f,v).map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select>';
 else if(f.type==='area')h='<textarea'+a+'>'+esc(v)+'</textarea>';
 else{const t={date:'date',month:'month',num:'number',money:'number',pct:'number',email:'email',time:'time'}[f.type]||'text';h='<input'+a+' type="'+t+'" value="'+esc(v)+'"'+(t==='number'?' step="any" inputmode="decimal"':'')+(f.type==='money'?' data-money':'')+'>'}
 return '<label class="lbl'+(f.type==='area'?' full':'')+'" for="'+id+'"><span>'+esc(en(f.l))+(f.req?' <span class="req" aria-hidden="true">*</span>':'')+'</span>'+h+(err?'<span class="err" id="'+id+'_e">'+err+'</span>':'')+'</label>'}

/* ===== money input (UAT #17, 09-12-2026): rupiah amounts show Indonesian thousand separators (1.234.567) while typing.
 * Any <input data-money> stays type="number" in the HTML; when it enters the page it becomes a text box that shows
 * the formatted amount, but its .value still reads and writes the raw number ("1234567" or "1234567.5"), so every
 * form, check and save sees exactly the values it saw before. Typing: "," is the decimal comma, "." is ignored
 * (the dots are put in by the box). Pasting also takes 1,234,567.00 or Rp 1.234.567. */
const MONEY_D=typeof HTMLInputElement!=='undefined'?Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'):null;
const MONEY_SIG=/[\d,-]/;
function moneyFmt(raw){const s=String(raw==null?'':raw).trim(),m=/^(-?)(\d*)(?:\.(\d*))?$/.exec(s);if(!m)return s;
 return m[1]+m[2].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(m[3]!==undefined?','+m[3]:'')}
function moneyRaw(t){t=String(t==null?'':t);if(!/^-?[\d.,]*$/.test(t))return t;const i=t.indexOf(',');
 return i<0?t.replace(/\./g,''):t.slice(0,i).replace(/\./g,'')+'.'+t.slice(i+1).replace(/[.,]/g,'')}
function moneyPaste(t){let s=String(t||'').replace(/rp\.?/ig,'').replace(/[\s ]/g,'');const neg=/^-|^\(.*\)$/.test(s);s=s.replace(/[^\d.,]/g,'');if(!/\d/.test(s))return null;
 const d=s.includes('.'),c=s.includes(',');let dec=null;if(d&&c)dec=s.lastIndexOf('.')>s.lastIndexOf(',')?'.':',';
 else if(d||c){const p=s.split(d?'.':',');if(p.length===2&&p[1].length!==3)dec=d?'.':','}
 let r;if(dec){const i=s.lastIndexOf(dec);r=s.slice(0,i).replace(/[.,]/g,'')+'.'+s.slice(i+1).replace(/[.,]/g,'')}else r=s.replace(/[.,]/g,'');return (neg?'-':'')+r}
let MONEY_LAST=null;const moneyKey=el=>el.id||el.name||JSON.stringify(el.dataset);
function moneyCaret(el,sig){const t=MONEY_D.get.call(el);let i=0,c=0;while(i<t.length&&c<sig){if(MONEY_SIG.test(t[i]))c++;i++}try{el.setSelectionRange(i,i)}catch(x){}}
function moneyType(el){const t=MONEY_D.get.call(el),pos=el.selectionStart==null?t.length:el.selectionStart;let sig=0;for(let i=0;i<pos;i++)if(MONEY_SIG.test(t[i]))sig++;
 let b=t.replace(/[^\d,]/g,'');const ci=b.indexOf(',');if(ci>=0)b=b.slice(0,ci+1)+b.slice(ci+1).replace(/,/g,'');
 const out=moneyFmt((/^\s*-/.test(t)?'-':'')+b.replace(',','.'));if(out!==t){MONEY_D.set.call(el,out);moneyCaret(el,sig)}MONEY_LAST={k:moneyKey(el),sig}}
function moneyUp(el){if(el.__mny||!MONEY_D)return;el.__mny=1;const v=MONEY_D.get.call(el);try{el.type='text'}catch(x){}el.setAttribute('inputmode','decimal');el.setAttribute('autocomplete','off');
 Object.defineProperty(el,'value',{configurable:true,get(){return moneyRaw(MONEY_D.get.call(this))},set(x){MONEY_D.set.call(this,moneyFmt(x))}});el.value=v;
 // a screen drawn again while typing: keep the caret where it was
 if(document.activeElement===el&&MONEY_LAST&&MONEY_LAST.k===moneyKey(el))moneyCaret(el,MONEY_LAST.sig)}
if(typeof document!=='undefined'&&typeof MutationObserver!=='undefined'){
 const up=n=>{if(n.nodeType!==1)return;if(n.matches('input[data-money]'))moneyUp(n);else if(n.firstElementChild)n.querySelectorAll('input[data-money]').forEach(moneyUp)};
 new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(up)}).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',()=>up(document.documentElement));
 document.addEventListener('input',e=>{if(e.target&&e.target.__mny)moneyType(e.target)},true);
 document.addEventListener('paste',e=>{const el=e.target;if(!el||!el.__mny)return;const r=moneyPaste((e.clipboardData||window.clipboardData).getData('text'));e.preventDefault();if(r==null)return;
  const s=el.selectionStart==null?MONEY_D.get.call(el).length:el.selectionStart,z=el.selectionEnd==null?s:el.selectionEnd;
  el.setRangeText(r.replace('.',','),s,z,'end');el.dispatchEvent(new Event('input',{bubbles:true}))},true)}

/* ===== UI bits ===== */
const B=(label,act,o)=>{o=o||{};return '<button class="btn'+(o.p?' p':'')+(o.d?' d':'')+(o.ok?' ok':'')+(o.sm?' sm':'')+'" data-act="'+act+'"'+(o.id!==undefined?' data-id="'+esc(o.id)+'"':'')+(o.r?' data-r="'+esc(o.r)+'"':'')+(o.dis?' disabled':'')+' type="button">'+(o.i?ic(o.i,16):'')+label+'</button>'};
function ph(t,d,act){return '<div class="ph"><div><h1>'+esc(t)+'</h1>'+(d?'<p>'+esc(d)+'</p>':'')+'</div>'+(act?'<div class="row">'+act+'</div>':'')+'</div>'}
const PGSZ=[10,25,50,100,250];function pgSize(route){const v=+((S.P[route]||{}).ps||0);return PGSZ.includes(v)?v:25}
function pgSel(route){const n=pgSize(route);return '<label class="pgsz">Show<select data-chg="pgsz" data-r="'+esc(route)+'" aria-label="Rows per page">'+PGSZ.map(x=>'<option'+(x===n?' selected':'')+'>'+x+'</option>').join('')+'</select>rows</label>'}
function pager(route,total){const P=pst(route),n=pgSize(route),pages=Math.max(1,Math.ceil(total/n));/* a page number that is missing or not a number (e.g. kept as null) showed an empty list and "Page undefined" (findings A4-01, A4-27, A4-28) */P.pg=Math.min(Math.max(1,Math.floor(+P.pg)||1),pages);const s=(P.pg-1)*n;
 let b='<button data-act="pg" data-r="'+route+'" data-id="'+(P.pg-1)+'" aria-label="Halaman sebelumnya"'+(P.pg<=1?' disabled':'')+'>‹</button>';
 for(let i=1;i<=pages;i++){if(pages>7&&i>1&&i<pages&&Math.abs(i-P.pg)>1){if(i===2||i===pages-1)b+='<span style="padding:0 4px">…</span>';continue}b+='<button class="'+(i===P.pg?'on':'')+'" data-act="pg" data-r="'+route+'" data-id="'+i+'"'+(i===P.pg?' aria-current="page"':'')+'>'+i+'</button>'}
 b+='<button data-act="pg" data-r="'+route+'" data-id="'+(P.pg+1)+'" aria-label="Halaman berikutnya"'+(P.pg>=pages?' disabled':'')+'>›</button>';
 return {s,n,html:'<div class="pg"><span class="row" style="gap:14px">'+pgSel(route)+'<span>Page '+P.pg+' of '+pages+' · '+total+' data</span></span><div class="pb">'+b+'</div></div>'}}
const BTNI={Template:'dl','Download Template':'dl',Upload:'up','Import Excel':'up','Upload Excel':'up',Import:'up',Export:'dl','Export Excel':'dl','Export BPJS TK Baru':'dl','Export BPJS TK Lanjutan':'dl'};
const ACTI={Approve:'check',Reject:'x',Cancel:'ban',Delete:'trash',Unposting:'undo',Revise:'edit'};

/* ===== generic list page ===== */
function rowsOf(route){const c=CFG[route],P=pst(route);let R=(DB[dsOf(route)]||[]).slice();
 if(c.tabs){const open=P.tab===0;R=R.filter(r=>open?r.status==='Open':r.status!=='Open')}
 if(c.ttabs){const tp=P.tab===0;R=R.filter(r=>tp?['Submitted','Revised'].includes(r.status):!['Submitted','Revised'].includes(r.status))}
 if(c.stabs&&P.tab>0){const s=c.stabs.split('|')[P.tab];R=R.filter(r=>r.status===s)}
 if(c.ptabs){const s=c.ptabs.split('|')[P.tab||0];R=R.filter(r=>r.pool===s)}
 if(c.st&&P.f.__st){const k=c.stk||(c.C.some(x=>x.k==='status')||c.tabs||c.stv?'status':'aktif');R=R.filter(r=>r[k]===P.f.__st)}
 fltDefs(c).forEach(d=>{const v=P.f[d.k];if(v)R=R.filter(r=>String(r[d.k])===String(v))});
 R=perApply(c,P,R);
 if(c.advf&&P.adv){Object.keys(P.adv).forEach(k=>{if(P.adv[k])R=R.filter(r=>r[k]===P.adv[k])})}
 const q=(P.q||'').toLowerCase();if(q)R=R.filter(r=>c.C.some(x=>String(r[x.k]==null?'':r[x.k]).toLowerCase().includes(q)));return R}
function fltDefs(c){const o=[];(c.flt||'').split('|').filter(Boolean).concat((c.fltm||'').split('|').filter(Boolean)).forEach(s=>{const m=s.match(/^([^#]+)#(\w+)(?:@(.+)|=(.+))?$/);if(m)o.push({l:m[1],k:m[2],ref:m[3],opts:m[4]?m[4].split(','):null})});return o}
function fltOpts(c,d,route){if(d.opts)return d.opts;if(d.ref)return refRows(d.ref).map(x=>x[rk(d.ref)]);return [...new Set((DB[dsOf(route)]||[]).map(r=>r[d.k]).filter(Boolean))].sort()}
function vList(route){const c=CFG[route],P=pst(route),n=IDX_R[route]||{l:c.ti},R=rowsOf(route),pg=pager(route,R.length),acts=(c.acts||'').split('|').filter(Boolean),hasSel=acts.length>0,cols=dcols(c);
 const top=(c.btn||'').split('|').filter(Boolean).map(b=>B(b,'tbtn',{i:BTNI[b]||'dl',r:route,id:b})).join('')+(c.advf?B('Advance Filter','advf',{i:'filter',r:route}):'')+(!c.noadd&&c.add?B(en(c.add),'new',{p:1,i:'plus',r:route}):'');
 let tabs='';const T=c.tabs||c.ttabs||c.stabs||c.ptabs||c.tabs1||c.tabs2;
 if(T){const all=DB[dsOf(route)]||[];tabs='<div class="tabs" role="tablist" style="padding:0 16px">'+T.split('|').map((t,i)=>{let n='';if(c.stabs)n=i===0?all.length:all.filter(r=>r.status===t).length;if(c.ptabs)n=all.filter(r=>r.pool===t).length;
  return '<button role="tab" aria-selected="'+((P.tab||0)===i)+'" class="'+((P.tab||0)===i?'on':'')+'" data-act="tab" data-r="'+route+'" data-id="'+i+'"'+(c.tabs2&&i>0?' disabled title="Next phase"':'')+'>'+esc(t)+(n!==''?'<span class="n">'+n+'</span>':'')+'</button>'}).join('')+'</div>'}
 const stv=c.stv?c.stv.split(','):['Active','Inactive'];
 const filters=(c.st?'<select data-chg="fst" data-r="'+route+'" aria-label="Status" style="width:auto"><option value="">Status: All</option>'+stv.map(o=>'<option'+(P.f.__st===o?' selected':'')+'>'+o+'</option>').join('')+'</select>':'')+
  fltDefs(c).map(d=>'<select data-chg="fk" data-r="'+route+'" data-id="'+d.k+'" aria-label="'+esc(en(d.l))+'" style="width:auto;max-width:240px"><option value="">'+esc(en(d.l))+': All</option>'+fltOpts(c,d,route).map(o=>{const x=d.ref?refFind(d.ref,o):null;return '<option value="'+esc(o)+'"'+(String(P.f[d.k])===String(o)?' selected':'')+'>'+esc(x?(CFG[d.ref].rl?CFG[d.ref].rl(x):x[rn(d.ref)]):o)+'</option>'}).join('')+'</select>').join('')+
  perFilter(c,route,P);
 const selN=[...P.sel].filter(id=>R.some(r=>String(r.id)===id)).length;
 const bulk=hasSel?'<div class="row" style="gap:6px">'+acts.filter(a=>!(a==='Unposting'&&c.tabs&&P.tab===0)&&!(['Approve','Delete','Reject','Cancel','Revise'].includes(a)&&c.tabs&&P.tab===1)&&!(c.ttabs&&P.tab===1)).map(a=>B(a+(selN?' ('+selN+')':''),'bulk',{sm:1,i:ACTI[a],r:route,id:a,dis:!selN,d:['Delete','Reject','Cancel'].includes(a),ok:a==='Approve'})).join('')+'</div>':'';
 const pageRows=R.slice(pg.s,pg.s+pg.n),allSel=pageRows.length&&pageRows.every(r=>P.sel.has(String(r.id)));
 const rowx=(c.rowx||'').split('|').filter(Boolean);
 return ph(en(c.ti||n.l),en(c.su),top)+(c.approx?'<div class="banner">'+ic('info',18)+'<span>Table columns on this page could not be fully read from the live app; they were derived from the field names in the code. Please verify.</span></div>':'')+
 '<section class="card" style="overflow:hidden">'+tabs+'<div class="tbar"><div class="row"><label class="sin">'+ic('srch',16)+'<input id="pq" data-r="'+route+'" value="'+esc(P.q)+'" placeholder="'+esc(en(c.q)||'Search...')+'" aria-label="'+esc(en(c.q)||'Search')+'"></label>'+filters+'</div>'+bulk+'</div>'+
 '<div class="tw"><table><thead><tr>'+(hasSel?'<th style="width:40px"><input type="checkbox" data-chg="selall" data-r="'+route+'" aria-label="Select all on this page"'+(allSel?' checked':'')+'></th>':'')+(c.ro&&!rowx.length?'':'<th style="width:1%">Action</th>')+cols.map(x=>'<th'+(isNum(c,x.k)?' class="r"':'')+'>'+esc(x.l)+'</th>').join('')+'</tr></thead><tbody>'+
 (pageRows.map(r=>'<tr>'+(hasSel?'<td><input type="checkbox" data-chg="sel" data-r="'+route+'" data-id="'+r.id+'" aria-label="Select row"'+(P.sel.has(String(r.id))?' checked':'')+'></td>':'')+
  (c.ro&&!rowx.length?'':'<td style="white-space:nowrap">'+(c.ro?'':'<button class="icb" data-act="open" data-r="'+route+'" data-id="'+r.id+'" aria-label="'+(c.pdc?'View detail':'Edit')+'">'+ic(c.pdc?'eye':(c.tabs&&r.status!=='Open'?'eye':'edit'),16)+'</button>')+(!c.ro&&!c.noadd&&!c.tabs&&!c.acts&&!c.pdc?'<button class="icb del" data-act="del" data-r="'+route+'" data-id="'+r.id+'" aria-label="Delete">'+ic('trash',16)+'</button>':'')+(rowx.length>2?'<button class="btn sm g" data-act="rowmenu" data-r="'+route+'" data-id="'+r.id+'" aria-label="More actions">More ▾</button>':rowx.map(x=>'<button class="btn sm g" data-act="rowx" data-r="'+route+'" data-id="'+r.id+'" data-x="'+esc(x)+'">'+esc(x)+'</button>').join(''))+'</td>')+
  cols.map(x=>'<td'+(isNum(c,x.k)?' class="r"':'')+'>'+dcell(c,x,r)+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+(cols.length+2)+'" class="empty">'+(P.q?'No matching data.':'No data')+'</td></tr>')+'</tbody></table></div>'+pg.html+'</section>'}

/* ===== drawer: add / edit / view ===== */
const rowOf=(route,id)=>(DB[dsOf(route)]||[]).find(r=>String(r.id)===String(id));
function drawerHtml(){const D=S.drawer,c=CFG[D.r],r=D.id?rowOf(D.r,D.id):null,E=D.err||{},V=D.vals||r||{};
 const locked=r&&((c.tabs&&r.status!=='Open')||(c.ttabs&&!['Submitted','Revised'].includes(r.status)&&D.r!=='/ess_medical_request'));
 let body='',foot='';const title=r?(r[c.C[0].k]||'Detail'):(c.add||'Add');
 if(c.pdc&&r&&!D.edit){const tab=D.vt||0;body='<div class="tabs" role="tablist" style="margin:-6px 0 14px">'+c.views.map((v,i)=>'<button role="tab" aria-selected="'+(tab===i)+'" class="'+(tab===i?'on':'')+'" data-act="vtab" data-id="'+i+'">'+v[0]+'</button>').join('')+'</div>'+
  '<dl class="kv">'+c.views[tab][1].map(k=>{const col=c.C.find(x=>x.k===k);let lab=col?en(col.l):({nama_perusahaan:'Company',upah:'Basic Salary',ptkp:'PTKP',template_gaji:'Salary Template'})[k]||k;let v=k==='ptkp'?(((DB['/employee_ptkp']||[]).find(x=>x.nik===r.nik)||{}).mapped_ptkp_type):k==='template_gaji'?(((DB['/employee_template_gaji']||[]).find(x=>x.nik===r.nik)||{}).salary_template):r[k];return '<dt>'+esc(lab)+'</dt><dd>'+(k==='upah'?rp(v):cell(c,k,Object.assign({},r,{[k]:v}))||'<span class="mut">—</span>')+'</dd>'}).join('')+'</dl>'+(tab===1?'<p class="mut small" style="margin-top:14px">Workforce data changes through Employee Movement and Employee Termination.</p>':'');
  foot=B('Close','close')+(tab===0?B('Edit Personal','pdcedit',{p:1,i:'edit'}):'')}
 else if(locked){body='<div class="row" style="margin-bottom:14px">'+chipFor(r.status)+'</div><dl class="kv">'+dcols(c).map(x=>'<dt>'+esc(x.l)+'</dt><dd>'+(dcell(c,x,r)||'<span class="mut">—</span>')+'</dd>').join('')+'</dl>';foot=B('Close','close')}
 else{const secs=c.sec||{};body=(D.gerr?'<div class="banner" role="alert" style="border-color:#F3C7C7;background:var(--bab);color:var(--ba);margin-bottom:14px">'+ic('alert',18)+'<span>'+D.gerr+'</span></div>':'')+'<form class="fg" id="frm" data-sub="save" novalidate>'+
  c.F.map(f=>(secs[f.k]?'<div class="fsec">'+secs[f.k]+'</div>':'')+inp(f,D.vals?V[f.k]:fieldVal(f,r),E[f.k])).join('')+
  ((c.st&&!c.stk&&!c.tabs&&!c.stv)||c.stc?(()=>{const k=c.stc||c.C.some(x=>x.k==='status')?'status':'aktif',v=(D.vals?V.__status:(r?r[k]:'Active'))||'Active';return '<label class="lbl" for="f___status"><span>Status</span><select id="f___status" name="__status"><option'+(v==='Active'?' selected':'')+'>Active</option><option'+(v==='Inactive'?' selected':'')+'>Inactive</option></select></label>'})():'')+
  '<button type="submit" hidden></button></form>';
  foot=(r&&!c.noadd&&!c.tabs&&!c.acts&&!c.pdc?B('Delete','del',{d:1,i:'trash',r:D.r,id:r.id}):'')+'<span style="flex:1"></span>'+B('Cancel','close')+B(c.addLabel&&!r?c.addLabel:'Save','save',{p:1,i:'check'})}
 return '<div class="ov r" data-close="1"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="dwt"><div class="dh"><div><div class="mut small">'+esc(en(c.ti))+'</div><h2 id="dwt" style="font-size:20px;font-weight:700;margin-top:2px">'+esc(r&&c.pdc?r.nama:en(title))+'</h2></div><button class="icb" data-act="close" aria-label="Close">'+ic('x',18)+'</button></div><div class="db">'+body+'</div><div class="df">'+foot+'</div></aside></div>'}
function readForm(){const fm=document.getElementById('frm'),c=CFG[S.drawer.r],o={};c.F.forEach(f=>{const el=fm.elements[f.k];if(!el)return;let v=el.value.trim();if(['num','money','pct'].includes(f.type)&&v!=='')v=+v;o[f.k]=v});if(fm.elements.__status)o.__status=fm.elements.__status.value;return o}
function validate(route,vals,id){const c=CFG[route],E={};c.F.forEach(f=>{const v=vals[f.k];
 if(f.req&&(v===''||v==null))E[f.k]=en(f.l).replace(/\s*\(.*\)/,'')+' is required';else if(f.type==='email'&&v&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))E[f.k]='Invalid email';else if(['num','money','pct'].includes(f.type)&&v!==''&&isNaN(v))E[f.k]='Must be a number';
 else if(f.k==='kode'&&v){if(String(v).length>20)E[f.k]='Code must be at most 20 characters';else if(!/^[A-Za-z0-9._-]+$/.test(v))E[f.k]='Code may only contain letters, numbers, dot, underscore and dash'}
 else if(f.k==='nama'&&v&&String(v).length>255)E[f.k]='Name must be at most 255 characters'});
 const uk=c.key||(c.F.some(f=>f.k==='kode')?'kode':c.F.some(f=>f.k==='code')?'code':null);if(uk&&vals[uk]&&(DB[dsOf(route)]||[]).some(r=>String(r[uk])===String(vals[uk])&&String(r.id)!==String(id)))E[uk]=en((c.F.find(f=>f.k===uk)||{l:uk}).l)+' already exists';
 return E}
function applyVals(c,r,vals){c.F.forEach(f=>{const v=vals[f.k];if(f.type==='ref'||f.type==='emp'){const src=f.type==='emp'?empBy(v):refFind(f.arg,v);const plain=f.map.filter(m=>m[0]!=='+');
  if(!plain.length)r[f.k]=v;plain.forEach((m,i)=>{r[m]=i===0?(c.refName&&plain.length===1&&f.type==='ref'&&src?src[rn(f.arg)]:v):(src?(f.type==='emp'?src.nama:(CFG[f.arg]&&CFG[f.arg].rl?CFG[f.arg].rl(src):src[rn(f.arg)])):'')});
  f.map.filter(m=>m[0]==='+').forEach(m=>{const [s,d]=m.slice(1).split('=');r[d||s]=src?src[s]:''});if(f.k!==plain[0])r[f.k]=v}else r[f.k]=v});
 if(vals.__status){const k=c.stc||c.C.some(x=>x.k==='status')?'status':'aktif';r[k]=vals.__status}if(c.calc)c.calc(r)}
function doSave(){const D=S.drawer,c=CFG[D.r],vals=readForm(),E=validate(D.r,vals,D.id);
 if(Object.keys(E).length){D.err=E;D.vals=vals;D.gerr='Please check the highlighted fields.';render();const el=document.querySelector('[aria-invalid="true"]');el&&el.focus();return}
 let r;if(D.id){r=rowOf(D.r,D.id);applyVals(c,r,vals);r.updated_at=nowS();r.updated_by=meName()}else{r={};applyVals(c,r,vals);addRow(dsOf(D.r),r)}
 S.drawer=null;save();render();toast(D.id?'Data updated successfully':'Data saved successfully')}

/* ===== bulk / workflow actions ===== */
function doBulk(route,act,reason){const c=CFG[route],P=pst(route),ids=[...P.sel],ds=dsOf(route);let n=0;const msgs=[];
 ids.forEach(id=>{const r=rowOf(route,id);if(!r)return;
  if(act==='Delete'){DB[ds]=DB[ds].filter(x=>x!==r);n++;return}
  if(act==='Approve'){r.status='Approved';r.approved_at=nowS();r.approved_by=meName();if(c.onApprove){const m=c.onApprove(r);if(m)msgs.push(m)}}
  else if(act==='Reject'){r.status='Rejected';r.rejected_at=nowS();r.rejected_by=meName();r.rejected_reason=reason||'';if(c.C.some(x=>x.k==='eliminated_reason'))r.eliminated_reason=reason}
  else if(act==='Cancel'){r.status='Canceled';r.canceled_reason=reason||'';r.cancel_reason=reason||'';r.canceled_by=meName()}
  else if(act==='Unposting'||act==='Unapprove'){r.status='Open';r.approved_at='';r.approved_by=''}
  else if(act==='Revise'){r.status='Revised'}
  r.updated_at=nowS();r.updated_by=meName();n++});
 P.sel=new Set();S.modal=null;save();render();toast(n+' record(s) '+({Approve:'approved',Reject:'rejected',Cancel:'canceled',Delete:'deleted',Unposting:'unposted',Unapprove:'returned to Open',Revise:'returned for revision'}[act]||act)+'.'+(msgs.length?' '+msgs.slice(0,2).join(' '):''))}

/* ===== modals ===== */
function modalHtml(){const M=S.modal;let h='',f='';
 if(M.k==='del'){h='<h2 style="font-size:18px;font-weight:700" id="mdt">Delete data?</h2><p class="mut" style="margin:8px 0 0">This record will be permanently deleted from '+esc(en(CFG[M.r].ti))+'.</p>';f=B('Cancel','mclose')+B('Delete','delok',{d:1,i:'trash'})}
 else if(M.k==='bulk'){const need=['Reject','Cancel'].includes(M.a);h='<h2 style="font-size:18px;font-weight:700" id="mdt">Confirmation</h2><p class="mut" style="margin:8px 0 0">'+esc(M.a)+' '+M.n+' selected record(s)?</p>'+(need?'<label class="lbl" for="bres" style="margin-top:12px">Reason <span class="req">*</span><textarea id="bres">'+esc(M.v||'')+'</textarea>'+(M.err?'<span class="err">'+M.err+'</span>':'')+'</label>':'');f=B('Cancel','mclose')+B(M.a,'bulkok',{p:!['Delete','Reject','Cancel'].includes(M.a),d:['Delete','Reject','Cancel'].includes(M.a),i:ACTI[M.a]})}
 else if(M.k==='export'){h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(M.name)+'</h2><p class="mut small" style="margin:6px 0 10px">File download is not available in this view. Copy the CSV below and paste it into Excel.</p><textarea id="csvx" readonly style="width:100%;height:220px;font:12px/1.4 ui-monospace,monospace">'+esc(M.csv)+'</textarea>';f=B('Close','mclose')+B('Copy','copy',{p:1,i:'copy'})}
 else if(M.k==='import'){const c=CFG[M.r],cols=c.F;h='<h2 style="font-size:18px;font-weight:700" id="mdt">Upload '+esc(en(c.ti))+'</h2><p class="mut small" style="margin:6px 0 10px">Choose a CSV file or paste its content. The first row is the header, in the same column order as the Template:<br><b style="color:var(--ink2)">'+cols.map(x=>esc(en(x.l))).join(', ')+'</b></p><label class="lbl">File CSV<input type="file" id="impf" accept=".csv,text/csv"></label><label class="lbl" style="margin-top:12px" for="impt">Or paste CSV<textarea id="impt" style="height:140px;font:12px/1.4 ui-monospace,monospace">'+esc(M.txt||'')+'</textarea></label>'+(M.err?'<div class="err" role="alert" style="margin-top:8px">'+M.err+'</div>':'');f=B('Template','imptpl',{i:'dl'})+'<span style="flex:1"></span>'+B('Cancel','mclose')+B('Upload','impok',{p:1,i:'up'})}
 else if(M.k==='pwd'){const E=M.err||{};h='<h2 style="font-size:18px;font-weight:700" id="mdt">Change Password</h2><form data-sub="pwdok" id="pwf" style="display:flex;flex-direction:column;gap:14px;margin-top:14px" novalidate>'+[['cur','Current password'],['nw','New password'],['cf','Confirm new password']].map(x=>'<label class="lbl" for="pw_'+x[0]+'">'+x[1]+'<input type="password" id="pw_'+x[0]+'" name="'+x[0]+'" autocomplete="'+(x[0]==='cur'?'current-password':'new-password')+'"'+(E[x[0]]?' aria-invalid="true"':'')+'>'+(E[x[0]]?'<span class="err">'+E[x[0]]+'</span>':'')+'</label>').join('')+'<p class="mut small" style="margin:0">This prototype does not store any password.</p><button type="submit" hidden></button></form>';f=B('Cancel','mclose')+B('Save','pwdok',{p:1,i:'lock'})}
 else if(M.k==='advf'){const c=CFG[M.r],P=pst(M.r),A=P.adv||{},fs=[['status','Status',['Active','Inactive']],['department','Department'],['lokasi_fisik','Work Location'],['tipe_karyawan','Employee Type'],['tingkat_jabatan','Job Level']];
  h='<h2 style="font-size:18px;font-weight:700" id="mdt">Advance Filter</h2><div class="fg" style="margin-top:14px">'+fs.map(x=>{const o=x[2]||[...new Set(EMP().map(e=>e[x[0]]))].sort();return '<label class="lbl" for="af_'+x[0]+'">'+x[1]+'<select id="af_'+x[0]+'" data-af="'+x[0]+'"><option value="">All</option>'+o.map(v=>'<option'+(A[x[0]]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}).join('')+'</div>';f=B('Reset','advreset')+'<span style="flex:1"></span>'+B('Cancel','mclose')+B('Apply','advok',{p:1,i:'filter'})}
 else if(M.k==='confirm'){h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+M.t+'</h2><p class="mut" style="margin:8px 0 0">'+M.b+'</p>'+(M.input?'<label class="lbl" for="cfin" style="margin-top:12px">'+M.input+'<'+(M.sel?'select':'input')+' id="cfin"'+(M.date?' type="date" value="'+TODAY+'"':'')+'>'+(M.sel?M.sel.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('')+'</select>':'')+'</label>':'');f=B('Cancel','mclose')+B(M.ok,M.act,{p:!M.d,d:M.d,i:M.i||'check',id:M.id,r:M.r})}
 else if(M.k==='cos'){h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+M.t+'</h2><p class="mut small" style="margin:6px 0 12px">Select one or more companies to continue.</p>'+(M.thr?'<div class="fg" style="margin-bottom:12px"><label class="lbl" for="thrg">Allowance Group<select id="thrg"><option>THR</option><option>Annual Bonus</option></select></label><label class="lbl" for="thrm">Multiplier (× wage)<input id="thrm" type="number" min="0" step="0.5" value="1"></label></div>':'')+coList(M.cos,M)+(M.err?'<div class="err" role="alert" style="margin-top:8px">'+M.err+'</div>':'');f=B('Cancel','mclose')+B('Generate','__',{p:1,i:'play'}).replace('data-act="__"','data-act="'+M.act+'"')}
 else if(M.k==='info'){h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+M.t+'</h2><div style="margin-top:10px">'+M.b+'</div>';f=B('Close','mclose',{p:1})}
 return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt"'+(M.w?' style="width:min('+M.w+'px,100%)"':'')+'><div class="mh">'+h+'</div><div class="mf">'+f+'</div></div></div>'}

/* ===== csv ===== */
const csvq=v=>{v=String(v==null?'':v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCsv=(head,rows)=>head.map(csvq).join(',')+'\n'+rows.map(r=>r.map(csvq).join(',')).join('\n');
/* every list download is an Excel file named after the report or template and the day (Temuan 1, 03-12-2026); the CSV
 * text window stays only when the browser cannot save a file. o.text (UAT 13-12-2026): the columns (header names or
 * indexes) written as text cells, as IDs and codes; without it every number-like value is a number, as before */
async function offerCsv(name,csv,o){if(typeof saveXlsx==='function'&&typeof xlsxBook==='function'){try{const R=parseCsv(csv),tx=new Set(((o&&o.text)||[]).map(c=>typeof c==='number'?c:(R[0]||[]).indexOf(c)));/* UAT 14-12-2026: an ID column (Employee ID, NIK, NPWP, KPP code) is text, never a number with thousands separators */(R[0]||[]).forEach((h,j)=>{if(/^(employee id|employee no\.?|nik|npwp|company npwp|kpp code|kpp)$/i.test(String(h).trim()))tx.add(j)});await saveXlsx(name,xlsxBook([{name:String(name).slice(0,31).replace(/[\\\/?*[\]:]/g,' '),rows:R.map((r,i)=>i?r.map((v,j)=>!tx.has(j)&&/^-?\d+(\.\d+)?$/.test(v)&&v.length<16&&!/^0\d/.test(v)?{v:+v}:xT(v)):r.map(v=>({v,s:1}))),opt:{freezeRow:1,widths:(R[0]||[]).map(h=>Math.min(40,Math.max(12,String(h).length+4)))}}]));return}catch(e){console.error(e)}}
 const fn=name.toLowerCase().replace(/[^a-z0-9]+/g,'_')+'_'+fileDay()+'.csv';
 if(DL){try{await DL.save({filename:fn,data:'﻿'+csv});toast('File '+fn+' saved.');return}catch(e){if(e&&e.code==='declined')return}}
 S.modal={k:'export',name:fn,csv};render()}
function exportRoute(route){const c=CFG[route],D=dcols(c);offerCsv(c.ti,toCsv(D.map(x=>x.l),rowsOf(route).map(r=>D.map(x=>dval(c,x,r)))))}
function parseCsv(t){const rows=[];let row=[],f='',q=false;t=t.replace(/^﻿/,'');for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===','||ch===';'){row.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=ch}if(f!==''||row.length){row.push(f);rows.push(row)}return rows.filter(r=>r.some(x=>x.trim()!==''))}
function doImport(){const M=S.modal,c=CFG[M.r],cols=c.F,t=document.getElementById('impt').value;M.txt=t;const R=parseCsv(t);
 if(R.length<2){M.err='No data rows. The first row must be the header.';render();return}
 let ok=0;const bad=[];R.slice(1).forEach((a,i)=>{const o={};cols.forEach((f,j)=>{let v=(a[j]||'').trim();if(['num','money','pct'].includes(f.type)&&v!=='')v=+v.replace(/[^\d.-]/g,'');o[f.k]=v});
  const E=validate(M.r,o,null);if(Object.keys(E).length)bad.push('Row '+(i+2)+': '+Object.values(E).join(', '));else{const r={};applyVals(c,r,o);addRow(dsOf(M.r),r);ok++}});
 if(!ok){M.err='Fix the file and upload again: '+bad.slice(0,4).join('; ');render();return}S.modal=null;save();render();toast(ok+' added'+(bad.length?', '+bad.length+' row(s) skipped.':'.'))}
