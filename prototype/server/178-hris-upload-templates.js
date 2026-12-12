/* ===== Upload templates follow the input forms (the user, 12-12-2026) =====
 * - a column the form fills itself is not in the template: Violation › End Date follows the Issue Date and the level
 *   (the server sets it), so it leaves the Violation template;
 * - the New Employee template (37zm-newhire.js) has no GPA, no marriage date, no dependent, and no KPP, PPh 21 template
 *   or BPJS NPP (those come from the mapping);
 * - a required column has " (*)" in its title; a file with " *" or no mark is read the same (upMk in 25-compile7.js). */
{const c=CFG['/trn_pelanggaran'];if(c)(c.F||[]).forEach(f=>{if(f.k==='tanggal_akhir')f.noUp=true})}
/* Numbering Manual (Personnel Policy › Numbering): the form asks "Number *", so the template has a last column Number (*).
 * Individual Salary Changes has its own SK Number column (140-hris-findings-1211.js). The number of a row is sent with it. */
Object.keys(TRXNUM).filter(r=>r!=='/trn_personal_salary'&&CFG[r]).forEach(r=>{const c=CFG[r],own=Object.getOwnPropertyDescriptor(c,'upF');
 const base=()=>own?own.value:(c.F||[]).filter(f=>!f.noUp&&!UPSKIP.includes(f.k)&&(f.type!=='area'||f.req||['deskripsi','keterangan','alasan','ket','reason'].includes(f.k)));
 if(own&&!('value' in own))return;
 Object.defineProperty(c,'upF',{configurable:true,get(){const F=base();return trxManual(r)?F.concat([{k:'__number',l:'Number',type:'text',req:true}]):own?own.value:undefined}})});
{const _av=applyVals;applyVals=function(c,r,vals){const x=_av.apply(this,arguments);if(vals&&vals.__number)SRVNUM=String(vals.__number).trim();return x}}
