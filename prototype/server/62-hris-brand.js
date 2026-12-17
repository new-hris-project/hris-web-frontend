/* ===== Company logo (the user, 05-12-2026): the "i" of the sidebar and of the sign-in page becomes the logo the company
   uploads in System Manager › Company Logo; the name INFORMANCE is written in capitals. The logo is read without a session,
   so the sign-in page shows it too. ===== */
const XBR='/brand_setting';
L(XBR,{t:'xbr',ti:'Company Logo',c:'',f:''});LIVE.add(XBR);navAdd30('sys',N('Company Logo',XBR));
/* what the company has not filled in shows as on the sign-in page (the user, 17-12-2026): no logo = the Informance logo in the
   colours of server-ui/app.js; no name = "Informance HRIS, Human Capital Suite" */
const INFLOGO='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2215%22 fill=%22%23fff%22/%3E%3Crect x=%2211.5%22 y=%2237%22 width=%2210.5%22 height=%2215%22 rx=%223%22 fill=%22%23A5B4FC%22/%3E%3Crect x=%2226.75%22 y=%2230%22 width=%2210.5%22 height=%2222%22 rx=%223%22 fill=%22%236366F1%22/%3E%3Crect x=%2242%22 y=%2223%22 width=%2210.5%22 height=%2229%22 rx=%223%22 fill=%22%23312E81%22/%3E%3Ccircle cx=%2247.25%22 cy=%2214%22 r=%226%22 fill=%22%23F59E0B%22/%3E%3C/svg%3E';
const brandText=(n,px)=>n?'<b class="brn62"'+(px?' style="font-size:'+px+'px"':'')+'>INFORMANCE</b><span>'+esc(n)+'</span>':'<b class="brn62 brn62h"'+(px?' style="font-size:'+px+'px"':'')+'>Informance HRIS</b><span>Human Capital Suite</span>';
let BRAND={logo:'',name:''};
const brandLoad=()=>fetch('/hris-api/brand',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.data){BRAND=j.data;brandPaint()}}).catch(()=>{});
/* the logo in place of the "i" (the Informance logo while none is uploaded), the name in capitals */
const brandImg=()=>'<img alt="Logo" style="width:100%;height:100%;object-fit:contain;border-radius:inherit">';
function brandPaint(){if(typeof document==='undefined')return;const src=BRAND.logo||INFLOGO;
 document.querySelectorAll('.rlogo,.brand>b,.lg-l>.row:first-child>span:first-child').forEach(el=>{if(!el.querySelector('img'))el.innerHTML=brandImg();const im=el.querySelector('img');if(im.getAttribute('src')!==src)im.src=src;
  el.classList.add('br62');el.classList.toggle('br62i',!BRAND.logo)});
 document.querySelectorAll('.sbtop>div').forEach(d=>{const n=BRAND.name||'';if(d.dataset.br62==='n'+n)return;d.dataset.br62='n'+n;d.innerHTML=brandText(n)})}
{const st=document.createElement('style');st.textContent='.brn62{font-weight:800;letter-spacing:.14em;font-size:15px;color:#312E81!important}.brn62h{letter-spacing:0;font-size:16px}'+
 '.rlogo.br62,.brand>b.br62{background:#fff!important;padding:3px;box-shadow:0 0 0 1px rgba(99,102,241,.25)}'+
 '.rlogo.br62i,.brand>b.br62i,.lg-l .br62i{padding:0}.xbrt>span{display:block;font-size:13px;color:var(--ink3,#667085)}';document.head.appendChild(st)}
{const _r=render;render=function(){const out=_r.apply(this,arguments);try{brandPaint()}catch(e){}return out}}
brandLoad();

SRVX[XBR]=r=>{const P=xp(r);P.ed=P.ed||{logo:BRAND.logo,name:BRAND.name};
 if(!xLoad(r,async p=>{const d=await sapi('GET','settings/values?keys=brand');p.ver=(d.brand||{}).version||0;const v=(d.brand||{}).value||{};p.ed={logo:v.logo||'',name:v.name||''}}))return xWait(r,'Company Logo');
 const can=xBtn(r,'Edit'),ed=can&&P.editing,E=P.ed;
 return ph('Company Logo','The logo and the company name shown in the menu and on the sign-in page')+
  '<section class="card" style="padding:18px;max-width:620px;display:grid;gap:14px">'+
  '<div class="row" style="gap:16px;align-items:center"><div style="width:72px;height:72px;border-radius:16px;display:grid;place-items:center;border:1px solid var(--line,#e4e7ec);background:#fff;overflow:hidden">'+
   '<img alt="Logo" src="'+esc(E.logo||INFLOGO)+'" style="width:100%;height:100%;object-fit:contain">'+'</div>'+
   '<div class="xbrt">'+brandText(E.name,20)+'</div></div>'+
  (ed?'<label class="small">Logo (PNG, JPG or WebP, at most 300 KB; a square picture looks best; without a logo the menu shows the Informance logo, as the sign-in page)<input type="file" accept="image/png,image/jpeg,image/webp" data-chg="xbrfile"></label>'+
   '<label class="small">Company name under INFORMANCE (empty = Informance HRIS, Human Capital Suite, as the sign-in page)<input data-chg="xbrname" value="'+esc(E.name||'')+'" maxlength="40" style="width:100%"></label>'+
   '<div class="row" style="gap:8px;justify-content:flex-end">'+(E.logo?B('Remove logo','xbrdel',{i:'trash'}):'')+B('Cancel','xbrcxl')+B('Save','xbrsave',{p:1,i:'check'})+'</div>'
   :can?'<div class="row" style="justify-content:flex-end">'+B('Edit','xbredit',{p:1,i:'edit'})+'</div>':'<p class="mut small">You may view the logo; changing it needs the Edit right of this menu.</p>')+'</section>'};
CHG.xbrname=el=>{xp(XBR).ed.name=el.value};
CHG.xbrfile=el=>{const f=el.files&&el.files[0];if(!f)return;if(!/^image\/(png|jpeg|webp)$/.test(f.type))return toast('Choose a PNG, JPG or WebP picture.','err');if(f.size>300*1024)return toast('The picture is larger than 300 KB.','err');
 const rd=new FileReader();rd.onload=()=>{xp(XBR).ed.logo=String(rd.result);render()};rd.readAsDataURL(f)};
/* view only until Edit; Save or Cancel locks it again (as the other setups) */
ACT.xbredit=()=>{xp(XBR).editing=true;render()};
ACT.xbrcxl=()=>{const P=xp(XBR);P.editing=false;xAgain(XBR)};
ACT.xbrdel=()=>{xp(XBR).ed.logo='';render()};
ACT.xbrsave=()=>{const P=xp(XBR);xDo(XBR,'Saving…',()=>sapi('PUT','settings/values/brand',{version:P.ver||0,value:{logo:P.ed.logo||'',name:(P.ed.name||'').trim()}}),
 d=>{P.editing=false;P.ver=d.version;BRAND={logo:d.value.logo||'',name:d.value.name||''};document.querySelectorAll('[data-br62]').forEach(x=>delete x.dataset.br62);brandPaint();return 'Company logo saved.'})};
