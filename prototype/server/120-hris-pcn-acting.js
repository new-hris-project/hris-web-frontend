/* PCN (findings 11-12-2026): when the employment type becomes Acting, Acting (months) is filled with the Months of that
 * type in the Employee Type master (ACTING = 6). The user may still change it; left empty, the server takes the master too. */
const actMonths120=code=>{const t=(DB['/tipe_karyawan']||[]).find(x=>String(x.kode)===String(code||''));if(!t)return '';
 return (String(t.kode)==='ACT'||/acting/i.test(String(t.nama||'')))&&+t.bulan>0?String(Math.round(+t.bulan)):''};
function actFill120(){const f=document.getElementById('frm');if(!f||!isPCN())return;const ty=f.querySelector('[name="after_type"]'),a=f.querySelector('[name="acting_bulan"]');
 if(!ty||!a||String(a.value||'').trim())return;const m=actMonths120(ty.value);if(!m)return;a.value=m;if(S.drawer&&S.drawer.vals)S.drawer.vals.acting_bulan=m}
document.addEventListener('change',e=>{const n=e.target&&e.target.name;if(n!=='after_type'&&n!=='tipe_pcn')return;setTimeout(actFill120,0);setTimeout(actFill120,120)});
/* Policy PCN › KPP change (the user, 11-12-2026): the KPP always changes on the PCN effective date; a PCN that changes it must be
 * entered before the payroll of the month(s) before is processed (default 1). This replaces "If PPh 21 has been processed, effective
 * date of KPP changes" and "KPP change starts … months after the PCN month" of 09-12-2026. */
(function(){const d=POLDEF.emp;if(d.pcn_kpp_close==null)d.pcn_kpp_close=1;if(DB.policy&&DB.policy.emp&&DB.policy.emp.pcn_kpp_close==null)DB.policy.emp.pcn_kpp_close=1;
 const pg=POLPAGES.find(p=>p.k==='emp');if(!pg)return;pg.tabs.forEach(t=>{if(typeof t.f!=='string'||!t.f.includes('#pcn_kpp'))return;
  const P=t.f.split('|').filter(x=>!/#pcn_kpp(_months)?:/.test(x)),i=P.findIndex(x=>x.includes('#pcn_bpjstk:'));
  P.splice(i<0?P.length:i,0,'KPP change – payroll months before the PCN effective month that must still be open (the PPh 21 of the old KPP is closed there; 0 = no check)#pcn_kpp_close:num');t.f=P.join('|')})})();
