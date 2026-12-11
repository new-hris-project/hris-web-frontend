/* Choices that come from the masters, not from a fixed list (the user, 11-12-2026: "cek seluruh form harus sesuai dengan tabel master").
 * Report: docs/audit-hardcoded-choices.md.
 * A. Personal Data Center > Family: Marital Status offers the names of the master Status Pernikahan (the server only takes those;
 *    "Married" / "Not Married" were refused). A value that is no longer in the master stays selectable on its own row.
 * B. Job Level Category: PTK Order is the rank A to J; "I" was missing. */
(function(){
 if(typeof secSpec==='function'&&typeof optList==='function'){
  const _secSpec173=secSpec;
  secSpec=function(sid,v){const s=_secSpec173.apply(this,arguments);if(sid!=='family'||typeof s!=='string')return s;
   const names=actNames('/status_pernikahan');if(!names.length)return s;
   return s.replace(/(#kawin:sel=)[^|>]*/,(m,a)=>a+optList(names,(v||{}).kawin))};
 }
 const c=CFG['/jl_group'],f=c&&(c.F||[]).find(x=>x.k==='urutan_ptk'&&x.type==='sel');
 if(f)f.opts='ABCDEFGHIJ'.split('');
})();
