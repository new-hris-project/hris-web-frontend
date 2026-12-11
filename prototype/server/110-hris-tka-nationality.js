/* Foreign Labour (TKA) follows the Nationality (the user, 10-12-2026): Indonesia = No, another country = Yes. The field cannot be changed
   by hand on any form that has a Nationality; the server sets it the same way when it saves, so JP, THR and the TKA rules follow it. */
{
 const home110=()=>{const r=(refRows('/negara')||[]).find(x=>/^indonesia$/i.test(String(x[rn('/negara')]||x.nama||x.name||'')));return r?String(r[rk('/negara')]||'').toUpperCase():'INA'};
 const foreign110=c=>{c=String(c||'').trim().toUpperCase();return c!==''&&c!==home110()&&!['ID','IDN','WNI','INA'].includes(c)};
 const sync110=fm=>{if(!fm||!fm.elements)return;const n=fm.elements.kode_negara,t=fm.elements.tenaga_asing;if(!n||!t||!t.tagName)return;
  t.setAttribute('aria-readonly','true');t.tabIndex=-1;t.style.pointerEvents='none';t.style.background='var(--bg2,#f4f5f7)';t.title='Follows Nationality';
  if(n.value)t.value=foreign110(n.value)?'Yes':'No'};
 const _render110=render;render=function(){_render110.apply(this,arguments);if(typeof document==='undefined'||!document.querySelectorAll)return;document.querySelectorAll('form').forEach(sync110)};
 if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('change',e=>{const t=e.target;if(t&&t.name==='kode_negara')sync110(t.form)},true);
}
