/* ---------- Working Information under every employee field (the user, 10-12-2026) ----------
 * Each form field that chooses an employee (the employee picker of a pop-up, an employee list field of a form, a search box
 * with the employee list) shows the Working Information card of the chosen employee (wipHtml: Company, Join Date,
 * Termination Date, Job Title, Job Level, Organization, Work Location, Payroll Location, Employment Type, Service Period),
 * so the right person is chosen. A form that already shows the card (the drawer forms) gets no second one. */
const xeiNik=el=>{const v=String(el.value||'').trim(),m=v.match(/^(\d{4,})\b/);return m&&empBy(m[1])?m[1]:''};
/* the employee fields: the hidden value of the picker, and a text field with a list of employees */
function xeiFields(){const L=[];document.querySelectorAll('.ep input[type=hidden]').forEach(h=>L.push([h,h.closest('.ep')]));
 document.querySelectorAll('input[list]').forEach(i=>{const dl=document.getElementById(i.getAttribute('list')),o=dl&&dl.querySelector('option');if(o&&/^\d{4,}\s+-\s/.test(o.value))L.push([i,i])});return L}
/* the card of the form itself (not ours) */
const xeiHasOwn=el=>{const f=el.closest('#frm,form,.md,.drw,section'),n=f&&f.nextElementSibling;return !!(f&&(f.querySelector('.wip:not(.xei)')||n&&n.matches&&n.matches('div')&&n.querySelector('.wip:not(.xei)')))};
/* the card goes after the grid cell of the field (full width, as the card of the other forms), not inside the field */
const xeiCell=n=>{let c=n;while(c.parentElement&&c.parentElement!==document.body){const d=getComputedStyle(c.parentElement).display;if(d==='grid'||d==='inline-grid')return c;c=c.parentElement}return n};
function xeiShow(el,after){after=xeiCell(after);let box=after.nextElementSibling;if(!(box&&box.classList.contains('xei')))box=null;
 const nik=xeiNik(el);if(!nik||xeiHasOwn(after)){if(box)box.remove();return}
 if(box&&box.dataset.nik===nik)return;
 const t=document.createElement('div');t.innerHTML=wipHtml(nik).replace('class="wip full"','class="wip xei"');const n=t.firstElementChild;if(!n)return;
 n.dataset.nik=nik;n.style.marginTop='8px';if(box)box.replaceWith(n);else after.insertAdjacentElement('afterend',n)}
function xeiScan(){try{xeiFields().forEach(([el,after])=>xeiShow(el,after))}catch(_){/* a form without employees */}}
{const _r=render;render=function(){const out=_r.apply(this,arguments);xeiScan();return out}}
['change','input'].forEach(t=>document.addEventListener(t,e=>{const el=e.target;if(!el||el.tagName!=='INPUT')return;
 if(el.type==='hidden'&&el.closest('.ep'))xeiShow(el,el.closest('.ep'));else if(el.getAttribute('list'))xeiScan()},true));
