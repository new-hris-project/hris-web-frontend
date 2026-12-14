/* ===== Recruitment › Configuration › Letterhead & District (full-api B, the user 12-12-2026) =====
   Two masters the recruitment portal reads that were tables of the old hr_master database: the letterhead of a company (kop surat:
   the addresses in the header of the Offering Letter and the MCU letter, the city of address 1 as the place of the letter, the logo;
   was mst_kop_surat + mst_logo_perusahaan) and the districts (kecamatan) of a candidate address (was mst_kecamatan). Copied once into
   the HRIS masters /kop_surat and /kecamatan (hris-backend database/full-api/recruitment-letterhead-district-from-hr-master.sql);
   HR changes them here, the portal reads them through API v1 (masters/letterheads, masters/districts). One menu with a tab per
   master, as C&B Proposal Settings (176); its User Group rights (View / Add / Edit) cover both tabs (schema.json menus). */
const RLH='/recruitment_letter_settings';
{const RLT=[
 ['/kop_surat','Letterhead','The letterhead of a company on the Offering Letter and the MCU letter: the header shows the addresses only when "Show Addresses in Header" is on, else the company name alone; the city of address 1 is the place of the letter. A company without an active letterhead cannot issue these letters.',
  'Company#kode_perusahaan|Company Name#nama_perusahaan|City of Address 1#kota_alamat_1|Address 1#alamat_1|Show Addresses#show_alamat_di_kop|Updated',
  'Company*:ref=/perusahaan>kode_perusahaan,nama_perusahaan|City of Address 1*#kota_alamat_1|Address 1*#alamat_1:area|City of Address 2#kota_alamat_2|Address 2#alamat_2:area|Show Addresses in Header#show_alamat_di_kop:bool|Logo#logo'],
 ['/kecamatan','District','The districts (kecamatan) a candidate picks for an Indonesian address on the career site and in the candidate profile; a city shows in the address only when it has an active district.',
  'Code#kode|District#nama|City#kode_kota|City Name#nama_kota|Updated',
  'City*:ref=/kota>kode_kota,nama_kota|Code*#kode|District*#nama']];
L(RLH,{t:'rlhset',ti:'Letterhead & District',c:'',f:''});LIVE.add(RLH);
RLT.forEach(([r,t,d,c,f])=>{L(r,{ti:'Letterhead & District',su:t+': '+d,add:'Add '+t,q:'Search '+t.toLowerCase()+'...',st:1,c,f});LIVE.add(r)});
/* the menu: Recruitment › Configuration, after C&B Proposal Settings */
{const path=IDX['g:rec-t'],grp=path&&path[path.length-1];
 if(grp&&!grp.k.some(x=>x.r===RLH)){const n=I('Letterhead & District',RLH,'R',null,'Configuration'),i=grp.k.findIndex(x=>x.r==='/recruitment_cnb_settings');
  grp.k.splice(i<0?grp.k.length:i+1,0,n);n.top=path[0];IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;LEAVES.push(n)}}
/* the tabs have the rights of the menu */
{const SUB=new Set(RLT.map(x=>x[0]));const _cm=canMenu;canMenu=function(r){return SUB.has(r)?canMenu(RLH):_cm.apply(this,arguments)};
 const loaded={};
 V.rlhset=()=>{const P=pst(RLH),i=Math.min(RLT.length-1,Math.max(0,+P.rlh||0)),r=RLT[i][0];
  const tabs='<div class="tabs" role="tablist" style="padding:0 16px">'+RLT.map((x,j)=>'<button role="tab" aria-selected="'+(j===i)+'" class="'+(j===i?'on':'')+'" data-act="rlhtab" data-id="'+j+'">'+esc(x[1])+'</button>').join('')+'</div>';
  if(!SRV.cols[r]||!SRV.cols[r].full)return ph('Letterhead & District','')+'<section class="card">'+tabs+'<div class="empty" style="padding:40px">'+ic('key',22)+'<p style="margin:10px 0 0">Your user group cannot open this setting.</p></div></section>';
  if(!loaded[r]&&!SRV.cols[r].inB){srvLoad(r).then(()=>{loaded[r]=1;if(S.v===RLH)render()},()=>{loaded[r]=1;render()});return ph('Letterhead & District','')+'<section class="card">'+tabs+'<div class="empty" style="padding:40px" role="status">Loading data from the server…</div></section>'}
  return vList(r).replace('<section class="card" style="overflow:hidden">','<section class="card" style="overflow:hidden">'+tabs)};
 ACT.rlhtab=id=>{pst(RLH).rlh=+id;render()};
 const _pg=page;page=function(){if(S.v===RLH&&S.auth&&SRV.ready)return canMenu(RLH)?V.rlhset():srvLock(RLH);return _pg.apply(this,arguments)}}
/* the letterhead logo: an image picked here, reduced to 256 px, kept in the record as a data URI (no inline handler: CSP) */
{const _inp=inp;inp=function(f,v,err){if(f.k==='logo'&&S.drawer&&S.drawer.r==='/kop_surat'){
  return '<div class="lbl"><span>Logo</span><input type="hidden" id="f_logo" name="logo" value="'+esc(v||'')+'"><div class="row" style="gap:12px;align-items:center"><span class="co-logo" data-rlh-logo-box>'+(v?'<img src="'+esc(v)+'" alt="Letterhead logo">':ic('building',22))+'</span>'+
   '<label class="btn sm">'+ic('up',14)+' Choose image<input type="file" accept="image/*" data-rlh-logo style="display:none"></label>'+(v?'<button type="button" class="lnk small" data-rlh-logo-clear>Remove</button>':'')+'</div><span class="mut small">PNG or JPG; it is reduced to 256 px. Without a logo the letter shows none.</span>'+(err?'<span class="err" role="alert">Logo: '+err+'</span>':'')+'</div>'}
 return _inp.apply(this,arguments)};
 document.addEventListener('change',e=>{const el=e.target;if(!el||!el.matches||!el.matches('input[data-rlh-logo]'))return;const f=el.files&&el.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,256/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
   const d=c.toDataURL('image/png'),h=document.getElementById('f_logo');if(h)h.value=d;const b=el.closest('.lbl').querySelector('[data-rlh-logo-box]');if(b)b.innerHTML='<img src="'+d+'" alt="Letterhead logo">'};im.src=rd.result};rd.readAsDataURL(f)});
 document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-rlh-logo-clear]');if(!b)return;const h=document.getElementById('f_logo');if(h)h.value='';const x=b.closest('.lbl').querySelector('[data-rlh-logo-box]');if(x)x.innerHTML=ic('building',22)})}}
/* the logo in the view panel too (the user, 14-12-2026): the panel lists the table columns only, so the logo was seen only after Edit */
{const _dh=drawerHtml;drawerHtml=function(){const D=S.drawer;
 /* the server's error of the logo names its field in the banner too (the logo has no text box to mark) */
 if(D&&D.r==='/kop_surat'&&D.err&&D.err.logo&&D.gerr===D.err.logo)D.gerr='Logo: '+D.err.logo;
 const h=_dh.apply(this,arguments);
 if(!D||D.r!=='/kop_surat'||!D.id||D.edit||D.err||D.vals)return h;const r=rowOf(D.r,D.id);if(!r)return h;
 const v=String(r.logo||''),i=h.indexOf('</dl>');if(i<0)return h;
 const dd=/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)?'<span class="co-logo" style="width:auto;min-width:56px;max-width:160px;padding:4px"><img src="'+esc(v)+'" alt="Letterhead logo"></span>':'<span class="mut">—</span>';
 return h.slice(0,i)+'<dt>Logo</dt><dd>'+dd+'</dd>'+h.slice(i)}}
