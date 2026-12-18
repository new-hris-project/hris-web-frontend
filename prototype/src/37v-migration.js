/* ---------- UAT4-09: Data Migration module ----------
 * A separate module for the first implementation: every setup and data list that has to be loaded, in loading order,
 * with its record count and Template / Upload / Open, so loading needs no developer. It can be hidden after go-live
 * (then only an Administrator still sees it). The old "UAT & Data Migration" page and "Work Location History
 * (migration)" move here. */
const MIG='/data_migration';
const MIGSTEPS=[
 ['1 · Company & Location',[['/group_bisnis','Business Group'],['/unit_bisnis','Business Unit'],['/perusahaan','Company'],['/lokasi_group','Location Group'],['/tipe_lokasi','Location Type'],['/lokasi','Location'],['/detail_perusahaan','Company Location']]],
 ['2 · Organization & Job',[['/org_level','Organization Level'],['/org_group','Organization Group'],['/department','Organization'],['/jl_group','Job Level Group'],['/tingkat_jabatan','Job Level'],['/golongan','Golongan'],['/posisi','Job Title'],['/trn_posisi','Job Title by Organization']]],
 ['3 · General & Personnel Masters',[['/negara','Country'],['/provinsi','Province'],['/kota','City'],['/agama','Religion'],['/status_pernikahan','Marital Status'],['/jenjang_pendidikan','Education Level'],['/family_relation','Family Relation'],['/tipe_karyawan','Employee Type'],['/pcn_type','Changes Type'],['/__terminasi','Termination Reason'],['/trn_hari_libur','Holiday']]],
 ['4 · Payroll, Tax & BPJS Setup',[['/bank','Bank'],['/group_komponen_gaji','Salary Item Group'],['/komponen_gaji','Salary Item'],['/template_gaji','Salary Template'],['/ptkp','PTKP Master'],['/kpp','KPP Master'],['/npwp_perusahaan','Company NPWP'],['/npp_bpjs_kes','BU BPJS Kesehatan'],['/npp_bpjs_tk','BU BPJS Ketenagakerjaan']]],
 ['5 · Employee Data',[['/new_employee','Employees (New Employee upload)'],['/employee_location_history','Work Location History'],['/employee_bank_account','Employee Bank Account'],['/employee_ptkp','Employee PTKP'],['/employee_kpp','Employee KPP'],['/employee_bpjs_tk','BPJS TK Membership'],['/employee_bpjs_kesehatan','BPJS Kesehatan Membership']]],
 ['6 · Salary & Balances',[['/trn_personal_salary','Salary (SK: basic and individual items)'],['/kriteria_gaji','Salary by Criteria'],['/salary_by_schedule','Salary by Schedule'],['/leave_adjust','Leave Balance'],['/employee_loan','Employee Loan']]]];
L(MIG,{t:'mig37',ti:'Data Migration',c:'',f:''});LIVE.add(MIG);
(function(){const sys=SECTS.find(s=>/system/i.test(s.l))||SECTS[SECTS.length-1];if(!sys||sys.k.some(m=>m.g==='mig'))return;
 const leaf=(l,r)=>{const n=IDX_R[r]||{l,r};n.l=l;return n},take=r=>{const n=IDX_R[r];if(!n)return;(IDX[r]||[]).slice(0,-1).forEach(g=>{if(g.k)g.k=g.k.filter(x=>x!==n)})};
 ['/uat_data','/employee_location_history'].forEach(take);
 const mod={g:'mig',l:'Data Migration',i:'up',k:[{g:'mig-a',l:'Migration',k:[leaf('Migration Checklist',MIG),leaf('Backup & Environment','/uat_data'),leaf('Work Location History','/employee_location_history')]}]};
 /* U-02: the module overview /module/mig needs its own route like the other modules (13-crystal builds them before this module exists) */
 TOPS.push(mod);MODDESC.mig='Load the first data of a new implementation: checklist, backup and work location history.';L('/module/mig',{t:'mhome',ti:mod.l,mod:'mig'});IDX['/module/mig']=[mod];LIVE.add('/module/mig');
 sys.k.push(mod);const at=NAV.indexOf(sys.k[sys.k.length-2]);NAV.splice(at<0?NAV.length:at+1,0,mod);
 (function walk(list,path){list.forEach(n=>{if(n.sec)return;if(!n.k){n.top=path[0]||n;IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;if(!LEAVES.includes(n))LEAVES.push(n);return}IDX['g:'+n.g]=path.concat([n]);walk(n.k,path.concat([n]))})})([mod],[])})();
/* hidden after go-live: only an Administrator keeps it */
const _side37mig=side;side=function(){const m=IDX['g:mig'],n=m&&m[0];const hide=!!DB.__migHide&&!isAdm();const keep=n&&n.k;if(hide&&n)n.k=[];try{return _side37mig.apply(this,arguments)}finally{if(n)n.k=keep}};
const migCount37=r=>(DB[r]||[]).filter(x=>!['Canceled','Rejected','Draft'].includes(x.status)).length;
V.mig37=route=>{const P=pst(route);let done=0,tot=0;
 const steps=MIGSTEPS.map(([t,R])=>{const rows=R.filter(([r])=>CFG[r]).map(([r,l])=>{const n=migCount37(r);tot++;if(n)done++;
   return '<tr><td><b style="font-weight:600">'+esc(l)+'</b><div class="mut small">'+esc((IDX[r]||[]).map(x=>x.l).join(' › ')||'')+'</div></td><td class="r num">'+fmtN(n)+'</td><td>'+(n?'<span class="chip c-ok"><i></i>Loaded</span>':'<span class="chip c-wa"><i></i>To load</span>')+'</td>'+
    '<td style="white-space:nowrap">'+B('Template','tbtn',{sm:1,i:'dl',id:'Template',r})+B('Upload','tbtn',{sm:1,i:'up',id:'Upload',r})+B('Open','goto',{sm:1,i:'right',id:r})+'</td></tr>'}).join('');
  return '<section class="card" style="overflow:hidden;margin-bottom:14px"><div class="tbar"><b>'+esc(t)+'</b></div><div class="tw"><table><thead><tr><th>Data</th><th class="r">Records</th><th>Status</th><th style="width:1%"></th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'}).join('');
 return ph('Data Migration','Load the first data of a new implementation in this order: download the Template, fill it in Excel, upload it. Every upload is checked before it is saved. Hide this module after go-live.',
   (DB.__migHide?B('Show module to users','mighide',{i:'eye',id:'0'}):B('Hide module after go-live','mighide',{i:'ban',id:'1'})))+
  '<div class="card tbar" style="margin-bottom:14px;gap:12px"><b>'+done+' of '+tot+' lists loaded</b><span class="hm-bt" style="flex:1;max-width:420px"><i style="width:'+Math.round(done/Math.max(1,tot)*100)+'%"></i></span>'+(DB.__migHide?'<span class="chip c-wa"><i></i>Hidden from users</span>':'')+'</div>'+steps};
ACT.mighide=id=>{DB.__migHide=id==='1';save();render();toast(DB.__migHide?'Data Migration is hidden from users; Administrators still see it.':'Data Migration is shown again.')};
