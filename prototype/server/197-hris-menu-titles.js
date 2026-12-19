/* ===== Page titles follow the menu names (the user, 15-12-2026: "Judulnya diganti sesuai dengan nama menu ... jgn sampai judul
   dengan nama menunya beda") =====
   The main title of these screens was an older name. Only that exact old title on its own screen is replaced by the menu name,
   so titles of forms and sub-pages (Add …, a detail) stay as they are. Found by opening every menu (302) on 15-12-2026. */
{const OLD={'/employee_movement':'Personnel Change Notice (PCN)','/department':'Department','/trn_department':'Department by Location','/posisi':'Position',
  '/trn_posisi':'Position by Department','/jl_group':'Job Level Category','/current_salary':'Current Employee Salary','/trn_personal_salary':'Personal Salary',
  '/ScreenSalaryAdjustment':'Upload Other Income & Deduction','/employee_template_gaji':'Salary Template','/employee_template_pph':'PPh-21 Employee Define',
  '/ptkp':'PTKP','/pph_template':'PPh 21 Template','/npp_bpjs_kes':'BU BPJS Kesehatan','/npp_bpjs_tk':'NPP BPJS TK','/employee_loan':'Employee Loan',
  '/tipe_pinjaman':'Loan Type','/upload_attendance':'Attendance','/trn_hari_libur':'Holiday','/ess_shift_detail':'ESS Shift Detail','/ess_activity':'ESS Activity',
  '/ess_medical_claim':'Medical Process','/ess_medical_plafon':'Medical Plafon','/ess_kelas_kamar':'Kelas Kamar','/dinas_target_access':'Dinas Special Access',
  '/recruitment_dashboard':'Recruitment Dashboard','/ptk_rule':'PTK Approval Rule','/idp':'Individual Development Plan','/user_access':'User Manager','/access_role':'User Manager',
  '/tp_ik_rate':'Performance Allowance Rate (Exceptions)','/data_migration':'Data Migration','/pph_ptkp_changes':'PTKP Changes','/ess_mass_leave':'Mass Leave (Cuti Bersama)',
  '/ess_dinas_purchase_report':'Business Trip Purchase Report','/clearance_item':'Clearance Item','/exit_question':'Exit Interview Question','/unpaid_leave_approval':'Unpaid Leave Approval'};
 const menu=r=>String((IDX_R[r]||{}).l||'').replace(/\s*\((right|access)\)\s*$/i,'');
 const p0=ph;ph=function(t){if(OLD[S.v]===t&&menu(S.v)&&!S.drawer){const a=[...arguments];a[0]=menu(S.v);return p0.apply(this,a)}return p0.apply(this,arguments)}}
