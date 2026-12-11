/* ===== Salary Component: PPh 21 treatment and BPJS base; BPJS TK: JP wage cap (UAT 27 Nov 2026) =====
 * Two settings per salary component drive 07b-paybase: "PPh 21" (Taxable / Not taxable / Reduces taxable income for a
 * deduction) and "BPJS base" (Yes = the component is added to the basic salary for BPJS). The BPJS TK template gets its
 * JP wage cap (maks_gaji_jp, already a column of the database). Reports read the BPJS parts stored by the calculation. */
addF('/komponen_gaji','PPh 21#pph21:sel=Taxable,Not taxable,Reduces taxable income|PPh Component (1721-A1)#kode_komponen_pph:ref=/komponen_pph|BPJS base#bpjs_base:sel=No,Yes');
addF('/komponen_gaji','BPJS Kesehatan base - empty = as BPJS base#bpjs_kes_base:sel=Same as BPJS base,No,Yes','bpjs_base');
addF('/bpjs_tk','JP Wage Cap#maks_gaji_jp:money|JP Max Age (years)#maks_umur_jp:num|Minimum Wage Base#min_gaji:money','jp_tk');
addF('/bpjs_tk','JP Wage Cap by Start Month (YYYY-MM=amount; ...), e.g. 2025-03=10547400; 2026-03=11086300 - empty = JP Wage Cap#jp_cap_hist:area','maks_gaji_jp');
addF('/bpjs_tk','Wage Base Formula#formula:sel=Salary Template,Job Level,Highest UMP vs Salary,Minimum Wage (UMK)|Wage Base per Job Level (LEVEL=amount; ...)#level_base:area','min_gaji');
(function(){const c=CFG['/komponen_gaji'];if(c&&!(c.C||[]).some(x=>x.k==='pph21')){const i=(c.C||[]).findIndex(x=>/created/i.test(x.l));c.C.splice(i<0?c.C.length:i,0,{l:'PPh 21',k:'pph21'},{l:'BPJS base',k:'bpjs_base'});c._D=null}
 const t=CFG['/bpjs_tk'];if(t&&!(t.C||[]).some(x=>x.k==='maks_gaji_jp')){const i=(t.C||[]).findIndex(x=>/created/i.test(x.l));t.C.splice(i<0?t.C.length:i,0,{l:'JP Wage Cap',k:'maks_gaji_jp'});t._D=null}})();
function paySetupSeed(){(DB['/komponen_gaji']||[]).forEach(k=>{if(!k.pph21)k.pph21=/non\s*tax/i.test(k.nama||'')?'Not taxable':'Taxable';if(!k.bpjs_base)k.bpjs_base='No'});
 (DB['/bpjs_tk']||[]).forEach(t=>{if(t.maks_gaji_jp==null||t.maks_gaji_jp==='')t.maks_gaji_jp=11086300;if(t.maks_umur_jp==null||t.maks_umur_jp==='')t.maks_umur_jp=59;if(!+t.min_gaji)t.min_gaji=1000000})}
const _load37h=load;load=function(){const r=_load37h.apply(this,arguments);if(r&&!DB.__s37h){paySetupSeed();DB.__s37h=1;save()}return r};
const _seedAll37h=seedAll;seedAll=function(){const r=_seedAll37h.apply(this,arguments);paySetupSeed();DB.__s37h=1;return r};
/* reports: the BPJS parts of the calculation (base = basic + BPJS-base components) */
const _tkParts37h=tkParts;tkParts=function(c){const t=c&&c.tk;if(!t)return _tkParts37h.apply(this,arguments);
 return {jkk:t.jkk,jkm:t.jkm,jhtC:t.jhtC,jhtE:t.jhtE,jpC:t.jpC,jpE:t.jpE,tkC:t.jkk+t.jkm+t.jhtC+t.jpC,tkE:t.jhtE+t.jpE}};
const _bpjsRows37h=bpjsRows;bpjsRows=function(p){const R=_bpjsRows37h.apply(this,arguments),run=runOf(p);if(!run)return R;
 return R.map(o=>{const x=run.rows.find(z=>z.nik===o.nik),t=x&&x.calc&&x.calc.tk;return t?Object.assign(o,{base:t.base,jkk:t.jkk,jkm:t.jkm,jhtC:t.jhtC,jhtE:t.jhtE,jpC:t.jpC,jpE:t.jpE,kesC:t.kesC,kesE:t.kesE}):o})};
