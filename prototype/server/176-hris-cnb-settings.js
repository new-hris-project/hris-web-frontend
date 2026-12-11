/* ===== Recruitment › Configuration › C&B Proposal Settings (the user, 12-12-2026) =====
   The settings the C&B proposal of the recruitment portal reads besides the payroll masters of HRIS: which salary items the sheet
   shows and how, the salary templates of a company, the BPJS base formula per template, and which BPJS, NPP, KPP and PPh template
   a company + location + job level / employee type gets. They were tables of the old payroll database (payroll_2026: C&B columns of
   mst_komponen_gaji, trn_template_gaji_perusahaan, mst_bpjs_*_formula, mst_bpjs_*_detail, mst_npp_*_detail, mst_kpp_detail,
   mst_template_pph_detail_kriteria), copied once into the HRIS masters /cnb_setting/* (hris-backend
   database/full-api/cnb-settings-from-payroll.sql). HR changes them here, never in the database; the portal reads them through
   API v1. One menu with a tab per setting; its User Group rights (View / Add / Edit) cover every tab (schema.json menus). */
const CNBS='/recruitment_cnb_settings';
{const CO='Company*:ref=/perusahaan>kode_perusahaan,nama_perusahaan',LO='Location*:ref=/lokasi>kode_lokasi,nama_lokasi',
 JL='Job Level*:ref=/tingkat_jabatan>kode_tingkat_jabatan,nama_tingkat_jabatan',ET='Employee Type*:ref=/tipe_karyawan>kode_tipe_karyawan,nama_tipe_karyawan',
 TPL='Salary Template*:ref=/template_gaji>kode_template_gaji,nama_template_gaji';
const COc='Company#kode_perusahaan|Company Name#nama_perusahaan',LOc='Location#kode_lokasi|Location Name#nama_lokasi',JLc='Job Level#kode_tingkat_jabatan',ETc='Employee Type#kode_tipe_karyawan';
/* [collection, tab, what it decides, columns, fields] */
const CNBT=[
 ['/cnb_setting/item','Salary Items','How a salary item shows on the C&B proposal: shown or not, its section (gross / net / annual), its formula (codes joined by +), shown empty at Generate, its C&B type (BPJS, PPh-21 and Items by Criteria rows are calculated), the BPJS employee share it holds, and its row order.',
  'Code#kode|Salary Item#nama_komponen|C&B Type#jenis|On C&B#tampil|Section#kategori|Formula#rumus|Shown at Generate#tampil_awal|BPJS Share#bpjs|Order#urutan|Updated',
  'Salary Item*:ref=/komponen_gaji>kode,nama_komponen|C&B Type*#jenis:sel=Individual,Editable,Items by Criteria,Items by Schedule,BPJS Ketenagakerjaan,BPJS Kesehatan by Employee,BPJS Kesehatan by Company,PPh-21|Show on C&B Proposal#tampil:bool|Section#kategori:sel=gross,net,annual|Formula (codes joined by +)#rumus|Shown at Generate#tampil_awal:bool|BPJS Employee Share#bpjs:sel=jht_tk,jp_tk|Row Order#urutan:num'],
 ['/cnb_setting/company_template','Company Templates','The salary templates a company offers on the C&B proposal; the default one is picked first. A company without a row offers every active template.',
  COc+'|Salary Template#kode_template_gaji|Template Name#nama_template_gaji|Default#is_default|Updated',CO+'|'+TPL+'|Default#is_default:bool'],
 ['/cnb_setting/bpjs_formula','BPJS Formula','The salary items whose sum is the BPJS base, per salary template and BPJS template (codes joined by +, e.g. I01+I19). A BPJS template without a formula for the salary template cannot be picked.',
  'Salary Template#kode_template_gaji|BPJS#jenis|BPJS Template#kode_bpjs|Base Formula#rumus|Updated',TPL+'|BPJS*#jenis:sel=BPJS TK,BPJS Kesehatan|BPJS Template Code*#kode_bpjs|Base Formula (codes joined by +)*#rumus'],
 ['/cnb_setting/bpjs_tk_map','BPJS TK','The BPJS Ketenagakerjaan template of a company + payroll location and employee type (the first by code that has a rate and a formula for the salary template).',
  COc+'|'+LOc+'|'+ETc+'|BPJS TK Template#kode_bpjs_tk|Updated',CO+'|'+LO+'|'+ET+'|BPJS TK Template*:ref=/bpjs_tk>kode_bpjs_tk'],
 ['/cnb_setting/bpjs_kes_map','BPJS Kesehatan','The BPJS Kesehatan template of a job level (the first by code that has a rate and a formula for the salary template).',
  JLc+'|BPJS Kesehatan Template#kode_bpjs_kes|Updated',JL+'|BPJS Kesehatan Template*:ref=/bpjs_kesehatan>kode_bpjs_kes'],
 ['/cnb_setting/npp_tk_map','NPP BPJS TK','The BPJS Ketenagakerjaan NPP of a company + payroll location and job level.',
  COc+'|'+LOc+'|'+JLc+'|NPP#kode_npp|Updated',CO+'|'+LO+'|'+JL+'|NPP*:ref=/npp_bpjs_tk>kode_npp'],
 ['/cnb_setting/npp_kes_map','NPP BPJS Kesehatan','The BPJS Kesehatan NPP of a company and job level.',
  COc+'|'+JLc+'|NPP#kode_npp|Updated',CO+'|'+JL+'|NPP*:ref=/npp_bpjs_kes>kode_npp'],
 ['/cnb_setting/kpp_map','KPP','The tax office (KPP) of a company + payroll location and job level.',
  COc+'|'+LOc+'|'+JLc+'|KPP#kode_kpp|Updated',CO+'|'+LO+'|'+JL+'|KPP*:ref=/kpp>kode_kpp'],
 ['/cnb_setting/pph_template_map','PPh Template','The PPh 21 template of a company + payroll location and employee type: it decides which salary items are taxed on the C&B proposal.',
  COc+'|'+LOc+'|'+ETc+'|PPh Template#kode_pph_template|Updated',CO+'|'+LO+'|'+ET+'|PPh Template*:ref=/pph_template>kode_pph_template']];
L(CNBS,{t:'cnbset',ti:'C&B Proposal Settings',c:'',f:''});LIVE.add(CNBS);
CNBT.forEach(([r,t,d,c,f])=>{L(r,{ti:'C&B Proposal Settings',su:t+': '+d,add:'Add '+t.replace(/s$/,'')+' Setting',q:'Search '+t.toLowerCase()+'...',st:1,c,f});LIVE.add(r)});
/* the menu: Recruitment › Configuration, after Recruitment SLA */
{const path=IDX['g:rec-t'],grp=path&&path[path.length-1];
 if(grp&&!grp.k.some(x=>x.r===CNBS)){const n=I('C&B Proposal Settings',CNBS,'R',null,'Configuration'),i=grp.k.findIndex(x=>x.r==='/recruitment_config/recruitment_sla');
  grp.k.splice(i<0?grp.k.length:i+1,0,n);n.top=path[0];IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;LEAVES.push(n)}}
/* the tabs have the rights of the menu */
{const SUB=new Set(CNBT.map(x=>x[0]));const _cm=canMenu;canMenu=function(r){return SUB.has(r)?canMenu(CNBS):_cm.apply(this,arguments)};
 const loaded={};
 V.cnbset=()=>{const P=pst(CNBS),i=Math.min(CNBT.length-1,Math.max(0,+P.cnb||0)),r=CNBT[i][0];
  const tabs='<div class="tabs" role="tablist" style="padding:0 16px">'+CNBT.map((x,j)=>'<button role="tab" aria-selected="'+(j===i)+'" class="'+(j===i?'on':'')+'" data-act="cnbtab" data-id="'+j+'">'+esc(x[1])+'</button>').join('')+'</div>';
  if(!SRV.cols[r]||!SRV.cols[r].full)return ph('C&B Proposal Settings','')+'<section class="card">'+tabs+'<div class="empty" style="padding:40px">'+ic('key',22)+'<p style="margin:10px 0 0">Your user group cannot open this setting.</p></div></section>';
  if(!loaded[r]&&!SRV.cols[r].inB){srvLoad(r).then(()=>{loaded[r]=1;if(S.v===CNBS)render()},()=>{loaded[r]=1;render()});return ph('C&B Proposal Settings','')+'<section class="card">'+tabs+'<div class="empty" style="padding:40px" role="status">Loading data from the server…</div></section>'}
  return vList(r).replace('<section class="card" style="overflow:hidden">','<section class="card" style="overflow:hidden">'+tabs)};
 ACT.cnbtab=id=>{pst(CNBS).cnb=+id;render()};
 /* the page is a menu, not a master: the server wrapper would lock it */
 const _pg=page;page=function(){if(S.v===CNBS&&S.auth&&SRV.ready)return canMenu(CNBS)?V.cnbset():srvLock(CNBS);return _pg.apply(this,arguments)}}}
