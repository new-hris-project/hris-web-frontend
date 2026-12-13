/* ===== Choice lists in the forms (the user, 13-12-2026: "settingan lagi2 masih pakai comma") =====
 * A field that takes several codes of a master is ticked, never typed: Label#key:cks=/collection shows the active rows of the
 * master as checkboxes; Label#key:emps lets the user search the active employees and tick them. The value stays a comma list
 * (the server reads it as before), kept in a hidden input that pmfRead and the master forms read by its id. */
const X182Q={};
const x182Master=c=>refRows(c).filter(r=>r.kode&&r.aktif!=='Inactive').map(r=>[String(r.kode),String(r.nama||'')]);
const x182Sel=v=>String(v==null?'':v).split(/[,;\s]+/).map(s=>s.trim()).filter(Boolean);
const x182Box=(k,code,label,on)=>'<label><input type="checkbox" data-x182="'+esc(k)+'" value="'+esc(code)+'"'+(on?' checked':'')+'> '+esc(label)+'</label>';
const x182Emps=(k,sel)=>{const E=activeEmps(),q=String(X182Q[k]||'').toLowerCase().trim();
 const ticked=sel.map(n=>E.find(e=>String(e.nik)===n)||{nik:n,nama:''});
 const found=q.length>=2?E.filter(e=>!sel.includes(String(e.nik))&&(e.nik+' '+(e.nama||'')).toLowerCase().includes(q)).slice(0,30):[];
 return ticked.concat(found).map(e=>x182Box(k,String(e.nik),e.nik+(e.nama?' - '+e.nama:''),sel.includes(String(e.nik)))).join('')||'<span class="mut small">Search to add employees.</span>'};
{const _inp=inp;inp=function(f,v,err){if(f.type!=='cks'&&f.type!=='emps')return _inp.apply(this,arguments);
 const id='f_'+f.k,sel=x182Sel(v);let h;
 if(f.type==='cks'){const L=x182Master(f.arg);h='<div class="cks" role="group" aria-label="'+esc(en(f.l))+'">'+(L.length?L.map(([c,n])=>x182Box(f.k,c,n&&n!==c?c+' - '+n:c,sel.includes(c))).join(''):'<span class="mut small">The master has no active rows.</span>')+'</div>'}
 else h='<input type="search" data-x182q="'+esc(f.k)+'" value="'+esc(X182Q[f.k]||'')+'" placeholder="Search employee ID or name (2 letters or more)" aria-label="Search employees" style="margin-bottom:8px"><div class="cks" role="group" data-x182l="'+esc(f.k)+'" aria-label="'+esc(en(f.l))+'">'+x182Emps(f.k,sel)+'</div>';
 return '<div class="lbl full"><span>'+esc(en(f.l))+(f.req?' <span class="req" aria-hidden="true">*</span>':'')+'</span>'+h+'<input type="hidden" id="'+id+'" name="'+esc(f.k)+'" value="'+esc(sel.join(','))+'">'+(err?'<span class="err" id="'+id+'_e">'+err+'</span>':'')+'</div>'}}
document.addEventListener('change',ev=>{const el=ev.target;if(!el||!el.dataset||el.dataset.x182===undefined)return;const k=el.dataset.x182,hid=document.getElementById('f_'+k);if(!hid)return;
 const now=x182Sel(hid.value).filter(c=>c!==el.value);if(el.checked)now.push(el.value);hid.value=now.join(',');if(S.modal&&S.modal.vals)S.modal.vals[k]=hid.value},true);
document.addEventListener('input',ev=>{const el=ev.target;if(!el||!el.dataset||el.dataset.x182q===undefined)return;const k=el.dataset.x182q;X182Q[k]=el.value;
 const box=document.querySelector('[data-x182l="'+k+'"]'),hid=document.getElementById('f_'+k);if(box&&hid)box.innerHTML=x182Emps(k,x182Sel(hid.value))},true);

/* the forms that still asked for typed codes */
{const c=CFG['/__terminasi'];if(c)c.F.forEach(f=>{if(f.k==='tipe_karyawan'){f.type='cks';f.arg='/tipe_karyawan';f.l='Employment Types (none ticked = all types)'}})}
{const c=CFG['/thr_setup'];if(c)c.F.forEach(f=>{if(f.k==='agama'){f.type='cks';f.arg='/agama';f.l='Religions (none ticked = all)'}if(f.k==='excl_type'){f.type='cks';f.arg='/tipe_karyawan';f.l='Excluded Employment Types'}})}
