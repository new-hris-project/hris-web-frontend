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

/* ---------- 6. BU BPJS Kesehatan › Members: Not registered (the user, 15-12-2026: every Magang has no BPJS Kesehatan) ----------
 * Rows {npp:'', none:'Yes', reason, co, loc, ploc, lvl, typ} of nppKesMem. A matching row wins over every BU: New Employee
 * saves the employee as not a member, with the reason of the row (Membership::notRegistered on the server). */
{const KES='/npp_bpjs_kes',K='nppKesMem',rows=()=>DB[K]=Array.isArray(DB[K])?DB[K]:[];
 const ck=(t,k,i,R,on,ed)=>'<div class="lbl"><span>'+t+' <span class="mut small">(none ticked = any)</span></span><div class="cks" style="max-height:160px;overflow:auto">'+
  R.map(x=>'<label><input type="checkbox" data-chg="nr193" data-i="'+i+'" data-k="'+k+'" value="'+esc(x[0])+'"'+(on.includes(x[0])?' checked':'')+(ed?'':' disabled')+'> '+esc(x[1])+'</label>').join('')+'</div></div>';
 const nrCard=()=>{const ed=canBtn(KES,'Edit'),M=rows(),mine=M.map((m,i)=>[m,i]).filter(([m])=>m.none==='Yes');
  const CO=refRows('/perusahaan').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]),LO=refRows('/lokasi').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]),LV=refRows('/tingkat_jabatan').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]),
   TY=refRows('/tipe_karyawan').filter(x=>(x.aktif||'Active')!=='Inactive').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]),RS=refRows('/bpjs_kes_reason').filter(x=>(x.aktif||'Active')!=='Inactive');
  const one=([m,i],n)=>'<div class="card" style="padding:12px 16px;display:grid;gap:12px"><div class="row jb"><b>Not registered '+(n+1)+'</b>'+(ed?B('Remove','nr193del',{sm:1,i:'trash',id:i}):'')+'</div>'+
   '<label class="lbl"><span>Reason *</span><select data-chg="nr193r" data-i="'+i+'"'+(ed?'':' disabled')+'><option value="">Choose the reason</option>'+RS.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===m.reason?' selected':'')+'>'+esc(x.kode+' · '+(x.nama||''))+'</option>').join('')+'</select></label>'+
   ck('Employee Type','typ',i,TY,m.typ||[],ed)+ck('Company','co',i,CO,m.co||[],ed)+ck('Work Location','loc',i,LO,m.loc||[],ed)+ck('Payroll Location','ploc',i,LO,m.ploc||[],ed)+ck('Job Level','lvl',i,LV,m.lvl||[],ed)+'</div>';
  return '<div style="margin-top:16px">'+card('Not registered (no BPJS Kesehatan)',mine.length+' combination(s) · an employee that matches is not a BPJS Kesehatan member, whatever BU matches (e.g. every Magang by Employee Type)',
   '<div style="padding:12px 16px;display:grid;gap:12px">'+(mine.length?mine.map(one).join(''):'<div class="mut">No combination yet.</div>')+
   (ed?'<div class="row" style="gap:8px">'+B('Add combination','nr193add',{sm:1,i:'plus'})+B('Save','nr193save',{sm:1,p:1,i:'check'})+'</div>':'')+'</div>')+'</div>'};
 CHG.nr193=el=>{const m=rows()[+el.dataset.i];if(!m)return;const s=new Set(m[el.dataset.k]||[]);el.checked?s.add(el.value):s.delete(el.value);m[el.dataset.k]=[...s]};
 CHG.nr193r=el=>{const m=rows()[+el.dataset.i];if(m)m.reason=el.value};
 ACT.nr193add=()=>{rows().push({npp:'',none:'Yes',reason:'',co:[],loc:[],ploc:[],lvl:[],typ:[]});render()};
 ACT.nr193del=id=>{rows().splice(+id,1);render()};
 ACT.nr193save=()=>{const bad=rows().filter(m=>m.none==='Yes').map((m,n)=>!m.reason?'Not registered '+(n+1)+': choose the reason.':!['co','loc','ploc','lvl','typ'].some(k=>(m[k]||[]).length)?'Not registered '+(n+1)+': tick at least one list.':'').filter(Boolean);
  if(bad.length)return srvInfo('Not saved',bad);save();render()};
 const _pg=page;page=function(){const h=_pg.apply(this,arguments);return typeof h==='string'&&S.v===KES&&SRVX[KES]&&!S.drawer&&h.includes('data-chg="nmsel"')?h+nrCard():h};
}
