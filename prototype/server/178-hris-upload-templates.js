/* ===== Upload templates follow the input forms (the user, 12-12-2026) =====
 * - a column the form fills itself is not in the template: Violation › End Date follows the Issue Date and the level
 *   (the server sets it), so it leaves the Violation template;
 * - the New Employee template (37zm-newhire.js) has no GPA, no marriage date, no dependent, and no KPP, PPh 21 template
 *   or BPJS NPP (those come from the mapping);
 * - a required column has " (*)" in its title; a file with " *" or no mark is read the same (upMk in 25-compile7.js). */
{const c=CFG['/trn_pelanggaran'];if(c)(c.F||[]).forEach(f=>{if(f.k==='tanggal_akhir')f.noUp=true})}
