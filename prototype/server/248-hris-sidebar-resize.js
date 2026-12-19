/* ===== U-35 (the user, 19-12-2026): the sidebar menu can be made wider or narrower by dragging its right edge.
   The width (200-520 px) is kept in this browser; a double click on the edge puts it back to 272 px. Wide screens only. ===== */
const SBW248={min:200,max:520,def:272,key:'hris.sidebar.width'};
const sbwGet248=()=>{try{const v=parseInt(window.localStorage.getItem(SBW248.key),10);return v>=SBW248.min&&v<=SBW248.max?v:SBW248.def}catch(e){return SBW248.def}};
const sbwSet248=(w,save)=>{w=Math.max(SBW248.min,Math.min(SBW248.max,Math.round(w)));document.documentElement.style.setProperty('--sbw248',w+'px');
 if(save)try{window.localStorage.setItem(SBW248.key,String(w))}catch(e){}return w};
(()=>{const st=document.createElement('style');
 st.textContent='@media(min-width:901px){.app:not(.collapsed) nav.sbx{width:var(--sbw248,272px);min-width:var(--sbw248,272px);flex:none;position:relative}'+
  '.app:not(.collapsed) nav.sbx>.sbg248{position:absolute;top:0;right:-4px;width:8px;height:100%;cursor:col-resize;z-index:30}'+
  '.app:not(.collapsed) nav.sbx>.sbg248:hover,body.sbdrag248 nav.sbx>.sbg248{background:linear-gradient(90deg,transparent 3px,#6366F1 3px,#6366F1 5px,transparent 5px)}}'+
  '@media(max-width:900px){nav.sbx>.sbg248{display:none}}body.sbdrag248{cursor:col-resize;user-select:none}';
 document.head.appendChild(st);sbwSet248(sbwGet248(),false)})();
const sbwGrip248=()=>{const n=document.querySelector('nav.sbx');if(!n||n.querySelector(':scope>.sbg248'))return;
 const g=document.createElement('div');g.className='sbg248';g.title='Drag to make the menu wider or narrower (double click: default width)';
 g.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const x0=e.clientX,w0=n.offsetWidth,z=(n.getBoundingClientRect().width/n.offsetWidth)||1;document.body.classList.add('sbdrag248');
  const mv=ev=>sbwSet248(w0+(ev.clientX-x0)/z,false),up=ev=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);
   document.body.classList.remove('sbdrag248');sbwSet248(w0+(ev.clientX-x0)/z,true)};
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up)});
 g.addEventListener('dblclick',()=>sbwSet248(SBW248.def,true));n.appendChild(g)};
const _render248=render;render=function(){const r=_render248.apply(this,arguments);sbwGrip248();return r};
