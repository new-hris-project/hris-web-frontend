/* ===== New Hire notes (Notes HRIS New Hire, 15-12-2026) =====
 * 1. Dates in a table (Family Date of Birth, Work Experience From/To) can be typed or pasted as dd-mm-yyyy, as the Date of Birth
 *    of Personal Information: a browser date box takes no paste. The date box stays the holder of the value (yyyy-mm-dd).
 * 2. Family: Student (Yes/No) per member (the field "siswa" of the family record).
 * 3. Salary: the Amount header sorts the filled items first, then the empty ones first, then as the template.
 * 4. Salary: an item of the template calculated by another module (e.g. I15 B. Perjalanan Cuti by Leave Travel Allowance) is
 *    shown as paid automatically: it is not an amount of the employee.
 * 5. PPh 21 Status: KTP as NPWP (the server takes the 16 digits of the KTP as the NPWP). */

/* ---------- 1. dd-mm-yyyy for the date boxes of the New Hire tables ---------- */
const nh193Dmy=s=>{s=String(s||'').trim();if(!s)return '';let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return dtOk(+m[1],+m[2],+m[3]);
 m=s.match(/^(\d{1,2})[-/.\s](\d{1,2})[-/.\s](\d{4})$/)||s.match(/^(\d{2})(\d{2})(\d{4})$/);return m?dtOk(+m[3],+m[2],+m[1]):(typeof dtParse==='function'?dtParse(s):null)};
const nh193Wrap=n=>{if(n.dataset.nh193||n.classList.contains('dt-nat'))return;n.dataset.nh193='1';
 const box=document.createElement('span');box.className='nh193';box.style.cssText='position:relative;display:inline-flex;align-items:center;gap:4px';
 const t=document.createElement('input');t.className='nh193-t';t.placeholder='dd-mm-yyyy';t.autocomplete='off';t.inputMode='numeric';t.style.width='118px';t.value=dtShow(n.value);t.setAttribute('aria-label',n.getAttribute('aria-label')||'Date');
 const b=document.createElement('button');b.type='button';b.className='icb';b.title='Open calendar';b.setAttribute('aria-label','Open calendar');b.innerHTML=ic('cal',16);
 n.parentNode.insertBefore(box,n);box.appendChild(t);box.appendChild(b);box.appendChild(n);
 n.style.cssText='position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none';n.tabIndex=-1;
 const put=iso=>{if(n.value===iso)return;n.value=iso;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}))};
 const take=()=>{const iso=nh193Dmy(t.value);if(iso===null){t.setAttribute('aria-invalid','true');t.title='Use dd-mm-yyyy, e.g. 21-08-1998';return}t.removeAttribute('aria-invalid');t.title='';t.value=dtShow(iso);put(iso)};
 t.addEventListener('change',take);t.addEventListener('blur',take);t.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();take()}});
 t.addEventListener('paste',()=>setTimeout(take,0));
 b.addEventListener('click',()=>{try{n.showPicker()}catch(x){n.focus()}});n.addEventListener('change',()=>{t.value=dtShow(n.value);t.removeAttribute('aria-invalid')})};
new MutationObserver(()=>{const f=document.getElementById('frm');if(f)f.querySelectorAll('.tw input[type=date],.fam input[type=date],table input[type=date]').forEach(nh193Wrap)}).observe(document.body,{childList:true,subtree:true});

/* ---------- 2. Family: Student ---------- */
{const _fw=famWidget;famWidget=function(v){const h=_fw.apply(this,arguments);if(typeof h!=='string'||!isNE()||h.indexOf('data-fam=')<0&&h.indexOf('No family member yet')<0)return h;const R=famRows(v);
 const sel=i=>{const x=String((R[i]||{}).siswa||'');return '<select data-fam="'+i+'.siswa" aria-label="Student"><option value=""'+(x?'':' selected')+'></option><option'+(x==='Yes'?' selected':'')+'>Yes</option><option'+(x==='No'?' selected':'')+'>No</option></select>'};
 return h.replace(/(Employment Status<\/th>)/,'$1<th title="Is the family member a student (school or university)?">Student</th>')
  .replace(/(<select data-fam="(\d+)\.kerja"[\s\S]*?<\/select><\/td>)/g,(m,a,i)=>a+'<td>'+sel(+i)+'</td>').replace('colspan="10"','colspan="11"')}}
{const _nd=neData;neData=function(){const d=_nd.apply(this,arguments);((d&&d.lists&&d.lists.family)||[]).forEach(x=>{if(x&&typeof x==='object'){const s=String(x.siswa||'');x.siswa=s==='Yes'||s==='true'||s==='1'?'Yes':s?'No':''}});return d}}

/* ---------- 3 and 4. Salary: sort by filled; items calculated by another module ---------- */
let NH193S='';/* '' template order, 'filled' filled first, 'empty' empty first */
const nh193Sort=(tb,mode)=>{const rows=[...tb.querySelectorAll('tr')],key=r=>{const i=r.querySelector('input[data-allow]');return i&&String(i.value).trim()!==''&&+i.value!==0?0:1};
 rows.forEach((r,i)=>{if(!r.dataset.o)r.dataset.o=i});rows.sort((a,b)=>mode?(mode==='filled'?key(a)-key(b):key(b)-key(a))||(a.dataset.o-b.dataset.o):a.dataset.o-b.dataset.o).forEach(r=>tb.appendChild(r))};
{const _sw=salaryWidget;salaryWidget=function(cur){let h=_sw.apply(this,arguments);if(typeof h!=='string'||h.indexOf('data-allow=')<0)return h;
 const lab=NH193S==='filled'?' ↓ filled first':NH193S==='empty'?' ↓ empty first':' ⇅';
 h=h.replace(/<th style="width:240px">Amount \(Rp \/ month\)<\/th>/g,'<th style="width:240px"><button type="button" class="linkbtn" data-nh193sort="1" title="Sort: filled first, empty first, template order" style="font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-transform:inherit;letter-spacing:inherit">Amount (Rp / month)'+lab+'</button></th>');
 const t=refFind('/template_gaji',cur.salary_tpl),items=t?tplItems(t):[];
 const other=items.map(k=>[k,refFind('/komponen_gaji',k)]).filter(([k,m])=>m&&m.aktif!=='Inactive'&&String(m.sistem||'')!==''&&['Individual','Editable'].includes(String(m.metode||'')));
 if(other.length)h=h.replace(/<\/div>$/,'<div class="mut small" style="margin-top:8px">Paid automatically, not entered here: '+other.map(([k,m])=>esc((m.nama||k)+' ('+k+')')+' by '+esc(m.sistem)).join(' · ')+'.</div></div>');
 if(NH193S)setTimeout(()=>document.querySelectorAll('#frm [data-nh193sort]').forEach(b=>{const tb=b.closest('table').querySelector('tbody');if(tb)nh193Sort(tb,NH193S)}),0);
 return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nh193sort]');if(!b)return;e.preventDefault();NH193S=NH193S===''?'filled':NH193S==='filled'?'empty':'';
 document.querySelectorAll('#frm [data-nh193sort]').forEach(x=>{x.innerHTML='Amount (Rp / month)'+(NH193S==='filled'?' ↓ filled first':NH193S==='empty'?' ↓ empty first':' ⇅');const tb=x.closest('table').querySelector('tbody');if(tb)nh193Sort(tb,NH193S)})});

/* ---------- 5. PPh 21 Status: KTP as NPWP ---------- */
(function(){const c=CFG[NEW];if(!c||c.F.some(f=>f.k==='nh_ktpnpwp'))return;const i=c.F.findIndex(f=>f.k==='nh_npwp');if(i<0)return;
 c.F.splice(i,0,...pform('KTP as NPWP#nh_ktpnpwp:sel=No,Yes'));NETF.nh_ktpnpwp='ktpnpwp';NEQ['tax.ktp_as_npwp']='tax.ktpnpwp';c._D=null})();
const nh193Npwp=()=>{const f=document.getElementById('frm');if(!f)return;const s=f.querySelector('[name=nh_ktpnpwp]'),n=f.querySelector('[name=nh_npwp]');if(!s||!n)return;const on=s.value==='Yes';
 if(n.readOnly!==on){n.readOnly=on;n.placeholder=on?'The 16 digits of the KTP (filled on Save)':'';if(on)n.value=''}};
document.addEventListener('change',e=>{if(e.target&&e.target.name==='nh_ktpnpwp')nh193Npwp()});
new MutationObserver(()=>nh193Npwp()).observe(document.body,{childList:true,subtree:true});
