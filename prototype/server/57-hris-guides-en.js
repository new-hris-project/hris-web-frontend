/* ===== The process guides in English on the server (port 3200), the user 05-12-2026. Port 3100 keeps its Indonesian guides
 * (src/37zv-guides.js, src/37m-uat3.js); only the words change here, the pages, links and menu places stay. Excel report titles stay
 * in Indonesian. Keep a guide up to date in the same change as its rule. */
{const st=gdSt,ul=gdUl,L_=gdL;
 const flow=post=>ul(['A new record is <b>Open</b> → <b>Approve</b> → <b>Post</b>. '+post,
  'In '+L_('Policies','/policy_payroll')+' posting can be set to <b>No approval</b>: the record is approved and posted when it is saved (it is still in the audit trail).',
  'Tick several records to Approve / Post them at once.']);
 const fix=extra=>ul(['Not posted yet: open the record → <b>Unapprove</b> (if it is Approved) → <b>Edit</b> → save → Approve → Post. Or <b>Delete</b> it and enter / upload it again.',
  'Already posted: open the record → <b>Unpost</b> (only the user groups with the Unpost right) → correct it → Post again.',
  'If the payroll of that month is already posted, first unpost the payroll of that employee in '+L_('Monthly Salary','/payroll_process')+', and post it again after the correction.'].concat(extra||[]));
 const up=(rows,extra)=>ul(['Click <b>Template</b> to download the Excel file. Notes for filling it in are on the top rows of each sheet; the codes are in the Code List sheet.',
  'Fill in '+rows+', then click <b>Upload</b> and choose the file.',
  'The check screen shows every sheet as a tab. A wrong cell is red with the reason, and it can be corrected on the screen. When everything is right, click <b>Import</b>.',
  'A file that is not imported yet is kept as an upload draft and can be opened again.'].concat(extra||[]));
 const remember='Keep in mind';
 const G=(r,su,body)=>{if(GUIDES[r]){GUIDES[r].su=su;GUIDES[r].body=body}};

 G('/guide_new_hire','New employees: manual input, upload, Approve and Post. Click a menu name to open it.',()=>
  st('1','Manual input',ul(['Open '+L_('New Employee','/new_employee')+' → <b>+ New Employee</b>. The form has 12 steps: Personal Information to Work Experience.',
   '<b>Join Date</b> = the date the employee joined the group. <b>Start Date</b> = the date the salary starts in this company (e.g. a transferred employee). Empty = the same as the Join Date. The Start Date cannot be before the Join Date.',
   '<b>Salary</b>: choose the Salary Template, then fill in the items of the method <b>Individual</b> — the <b>Income</b> table (the basic salary is required) and <b>Deduction</b> (e.g. D99). Items of <b>Salary by Criteria</b> (location, transport, etc.) are calculated from the location, job level and employee type.',
   '<b>Bank Account</b>, <b>PPh 21 Status</b> (PTKP, template, KPP, NPWP), <b>BPJS Kesehatan</b> (NPP, card no., start date) and <b>BPJS Ketenagakerjaan</b> (template, NPP, member no., start date) each have their own step.']))+
  st('2','Upload',up('the sheet <b>Employee Profile</b> (one row per employee, column <b>id</b> = a running number) and the other sheets (Contact, Address, Identity Card, Family, Education, Job Experience, Emergency Contact, Bank Account, PPH-21 Status, Salary, BPJS TK, BPJS Kesehatan) with the same <b>id</b>',
   ['Column <b>tanggal_awal</b> in Employee Profile = the Start Date (and the start of the contract). <b>tanggal_akhir</b> = the end of the contract; empty = from the employee type.',
    'Sheet <b>Salary</b>: one row per item. Only items of the method Individual are read; other items get a warning.']))+
  st('3','Approve and Post',flow('<b>Post</b> creates the employee in '+L_('Personal Data Center','/personal_data_center')+' with the salary, PPh 21, BPJS and bank account.')+
   ul(['Before Post, click the <b>Salary</b> button in the list to see the total salary, including the items of Salary by Criteria.']))+
  st('4','Correction',fix(['Unposting a New Hire removes the employee from Personal Data Center (with the salary, PPh and BPJS); the record goes back to Approved.']))+
  st('!',remember,ul(['Individual items apply from the start date and <b>repeat every month</b> until they are changed with '+L_('Individual Salary Changes','/trn_personal_salary')+'.',
   'Deductions are taken in <b>full</b>, not prorated. Income is prorated by the Payroll Policy when the employee joins in the middle of the month.',
   'An employee who resigns in the same month: <b>post the New Hire first</b>, then post the termination.'])));

 G('/guide_pcn','Promotion, transfer, demotion, contract extension and acting.',()=>
  st('1','Manual input',ul(['Open '+L_('Personnel Change (PCN)','/employee_movement')+' → <b>Add</b>, choose the employee, the PCN type and the <b>effective date</b>.',
   'Fill in the job after the change (company, organization, job title, job level, location, employee type). Leave what does not change.',
   'Contract extension: fill in <b>Extension (months)</b> and/or <b>Contract End</b>; the new contract starts on the effective date. Acting: fill in <b>Acting (months)</b>.',
   'The PCN has no salary fields. If the salary changes too, enter it in '+L_('Individual Salary Changes','/trn_personal_salary')+' for the same employee with the <b>same effective date</b>. Approving the PCN also approves that salary change (Unapprove sets it back to In Progress); post the salary change in Individual Salary Changes.']))+
  st('2','Upload',up('one row per PCN (nik, PCN type, effective date, the new job)'))+
  st('3','Approve and Post',flow('<b>Post</b> changes the job of the employee from the effective date.')+
   ul(['Items of Salary by Criteria (location allowance, etc.) follow the new job / location by themselves.']))+
  st('4','Correction',fix(['Unposting a PCN puts the job of the employee back as before the PCN.']))+
  st('!',remember,ul(['Post the PCN <b>before</b> the payroll of that month is posted, so the salary uses the new job.',
   'An employee cannot have two salary decisions on the same date.'])));

 G('/guide_termination','Employees who leave: resignation, end of contract, dismissal and others.',()=>
  st('1','Manual input',ul(['Open '+L_('Regular Termination','/employee_termination')+' → <b>Add</b>, choose the employee, fill in the <b>termination date</b>, the <b>last working date</b> and the reason (internal / external).']))+
  st('2','Upload',up('one row per employee (nik, termination date, reason code)'))+
  st('3','Approve and Post',flow('<b>Post</b> makes the employee inactive after the termination date.'))+
  st('4','Correction',fix(['Unposting a termination makes the employee active again.']))+
  st('!',remember,ul(['Finish the salary changes (Salary Change, regular deductions) <b>before</b> the termination is posted: after it, a Salary Change for that employee is refused.',
   'The month of leaving: the salary is prorated, and <b>the performance allowance (TP) and PPh 21 are settled as final</b> in that month.',
   'An employee who leaves and also has a warning letter (SP) in the last month: the TP is 0.',
   'Generate the payroll of the month of leaving again if the termination is posted after Generate.'])));

 G('/guide_violation','Warning letters that reduce the performance allowance (TP).',()=>
  st('1','Manual input',ul(['Open '+L_('Violation','/trn_pelanggaran')+' → <b>Add</b>, choose the employee, the SP level and the date.','The TP reduction follows the master of the warning levels.']))+
  st('2','Upload',up('one row per SP'))+
  st('3','Approve and Post',flow('A posted SP reduces the TP in the payroll.'))+
  st('4','Correction / cancellation',fix(['A canceled SP: unpost the SP record, then Cancel or Delete it. Do it before the payroll of that month is posted.']))+
  st('!',remember,ul(['An SP in the last month of the employee (leaving) takes the whole TP: the TP becomes 0.'])));

 G('/guide_loan','Employee loans and their installments.',()=>
  st('1','Manual input',ul(['Open '+L_('Loan Application','/employee_loan')+' → <b>Add</b>, choose the employee, the loan type, the amount and the installments.']))+
  st('2','Upload',up('one row per loan'))+
  st('3','Approve and Post',flow('<b>Post</b> pays out the loan; the installment is deducted by the payroll every month.'))+
  st('4','Correction',fix(['A loan that is stopped or paid off: '+L_('Loan Elimination','/loan_elimination')+'.'])));

 G('/guide_salary_change','Salary decisions: changes of the basic salary and the Individual items.',()=>
  st('1','Manual input',ul(['Open '+L_('Individual Salary Changes','/trn_personal_salary')+' → <b>Add</b>, choose the employee and the <b>effective date</b>.',
   'Fill in the new amounts of the Individual items (basic salary, allowances, regular deductions). An amount of 0 stops the item.']))+
  st('2','Upload',up('one row per employee per item'))+
  st('3','Approve and Post',flow('The new salary applies from the effective date onward.'))+
  st('4','Correction',fix())+
  st('!',remember,ul(['An employee cannot have two salary decisions on the same date.',
   'A Salary Change is refused for an employee who already left — enter it before the termination is posted.',
   'Income is prorated by the Payroll Policy when it changes in the middle of the month; deductions are taken in full.',
   'An item for one month only goes in '+L_('Other Income & Deduction','/ScreenSalaryAdjustment')+', not in a Salary Change.'])));

 G('/guide_other_income','Items of one month: overtime, incentives, deductions, bonus, TP upload.',()=>
  st('1','Manual input',ul(['Open '+L_('Other Income & Deduction','/ScreenSalaryAdjustment')+' → <b>Add</b>, choose the employee, the item (method Editable), the payroll period and the amount.']))+
  st('2','Upload',up('one row per employee per item',['The performance allowance (TP) can also be uploaded here when the TP of that employee must be a given amount.',
   'A <b>bonus</b> is uploaded here on its Editable item of '+L_('THR Setup','/thr_setup')+' (e.g. B01 = Editable); it is paid by '+L_('THR & Bonus','/bonus_thr')+', not by the monthly payroll.']))+
  st('3','Approve and Post',flow('The item goes only into the payroll of the chosen period.'))+
  st('4','Correction',fix())+
  st('!',remember,ul(['Post every Other Income & Deduction <b>before</b> the payroll of that month is posted. If "Payroll already posted" appears, unpost the payroll of that employee first.'])));

 G('/guide_schedule','Recurring items per employee with a start date, an end date and an interval.',()=>
  st('1','Manual input',ul(['Open '+L_('Salary by Schedule','/salary_by_schedule')+' → <b>Add</b>, choose the employee, the item, the amount per period, the <b>interval</b> (every how many months), the start date and the end date.']))+
  st('2','Upload',up('one row per employee per item'))+
  st('3','Approve and Post',flow('The item is paid every interval from the start date to the end date.'))+
  st('4','Correction',fix())+
  st('!',remember,ul(['Allowed for an employee who leaves, as long as the dates do not pass the leaving date.',
   'An item of the type <b>Non Upah</b> is calculated in the payroll of its month and transferred with the Non Upah part, on the Non Upah transfer date (e.g. calculated in May, transferred on 1 June).'])));

 G('/guide_setup','The order to prepare HRIS before the end users start: masters, policies, users, opening balances, the first payroll test and go-live.',()=>
  st('1','Master data (in this order)',ul(['Open '+L_('Migration Checklist','/data_migration')+' and work in order: <b>1</b> Company & Location → <b>2</b> Organization & Job → <b>3</b> General & Personnel Masters → <b>4</b> Payroll, Tax & BPJS Setup → <b>5</b> Employee Data → <b>6</b> Salary & Balances.',
   'Uploads use the codes or names of the masters; the masters must be complete before the employee data are uploaded.',
   'Salary items, BPJS rates, PTKP/TER and KPP are checked with the Payroll/Tax team before step 5.']))+
  st('2','Policies',ul(['<b>'+L_('Personnel','/policy_personnel')+'</b>: numbering of employee ID, PCN, violations, awards; approval & posting.',
   '<b>'+L_('Payroll','/policy_payroll')+'</b>: proration (none / calendar days / working days), rounding, payment dates of Upah & Non Upah, numbering of salary decisions.',
   '<b>'+L_('PPh 21','/policy_pph')+'</b>: TER every month, the true-up in December or the month of leaving, numbering of the 1721-A1.',
   '<b>'+L_('Leave','/policy_leave')+'</b>, <b>'+L_('Termination','/policy_termination')+'</b> (retirement age, clearance), <b>'+L_('Loan','/policy_loan')+'</b>, <b>'+L_('BPJS','/policy_bpjs')+'</b>, <b>'+L_('Security','/policy_security')+'</b> (password rules).',
   'Posting with <b>No approval</b> only for transactions that really do not need two people.']))+
  st('3','Users, roles and access',ul(['Make a role per function (HR Admin, Payroll, Tax, Manager) in '+L_('User Manager','/user_manager')+': the menus it may open, the Approve/Post/Unpost rights, and the <b>data scope</b> (company/location/organization).',
   'Give the <b>Unpost</b> right and the right to see salaries to as few people as possible.',
   'A new user and a password reset get a one-time password that must be changed at the first login.',
   'After go-live, check the '+L_('Audit Trail','/audit_trail')+' regularly.']))+
  st('4','Opening balances',ul(['<b>Income & PPh 21 from January to the month before the start</b> (from the old payroll) in '+L_('Previous Employer Income','/pph_income_master')+' — without it the December PPh 21 / 1721-A1 is wrong.',
   'Tax data of the employees: PTKP, NPWP, method, KPP in '+L_('PPh-21 Employee Define','/employee_ptkp')+'.',
   'Leave balances: '+L_('Generate Leave Balance','/generate_cuti')+' (or upload the opening balances).',
   'Running loans: '+L_('Loan Application','/employee_loan')+' with the remaining principal and installments.']))+
  st('5','First payroll test (parallel run)',ul(['Run '+L_('Monthly Salary','/payroll_process')+' for a month that was already paid in the old system.',
   'Compare it with '+L_('Compare with Manual or Previous Payroll','/payroll_process')+' (the Excel file of the old payroll) and settle every difference; write down every difference that is on purpose.',
   'Open the Payroll Closing Checklist: every item must be done before Post.',
   'Check the '+L_('Salary Slip','/salary_slip')+', '+L_('Salary Payment','/rpt_salary_payment')+', the BPJS reports and the '+L_('TER report','/report_ter')+'.',
   'Repeat for at least 2 months until there is no difference (or every difference is explained).']))+
  st('6','Go-live criteria',ul(['The masters are complete and every step of the Migration Checklist is done.',
   'The parallel run of 2 months matches; PPh 21 and BPJS match.',
   'All end users are created; the roles & data scopes are tested with their own logins.',
   'The daily backup runs and a restore was tried ('+L_('Backup & Environment','/uat_data')+').',
   'The opening balances of tax, leave and loans are checked by their owners.',
   'Sign-off by HR, Payroll/Finance and IT.'])));

 G('/guide_thr','THR and bonus from the setup to the payment, as in Blue.',()=>
  st('1','Setup (once)',ul(['In '+L_('THR Setup','/thr_setup')+' make one record per THR or bonus (e.g. THR Idul Fitri, THR Natal, Bonus): who gets it (religion, employee types, foreign workers) and its <b>Components</b>, one per line:',
   '<b>T01 = I01+I02+I16+I99</b> — the sum of salary items of the employee; <b>T04 = 2*I01</b> — a rule such as 2× the basic salary (+, - and * with a number are allowed).',
   '<b>B01 = Editable</b> — a bonus: the amount is uploaded in '+L_('Other Income & Deduction','/ScreenSalaryAdjustment')+' of the month on that item; it is not prorated and the monthly payroll does not pay it again.',
   '<b>Length of Service</b>: months=times, e.g. <b>12=1; 60=2</b> (from 12 months 1×, from 60 months 2×). Below 12 months the formula items are prorated (days worked / 365 by default).',
   '<b>Reference Date</b> (Join Date or Start Date), <b>Minimum Days of Service</b> and <b>Max Days after Leaving</b> (an employee who left that many days before the cut-off is still paid).',
   'Every salary item in the components must exist in Salary Items; the server refuses a line it cannot read.']))+
  st('2','Generate',ul(['Open '+L_('THR & Bonus','/bonus_thr')+', choose the period → <b>Generate</b>, the company, the THR code and the <b>cut-off date</b>. It can also be for some employees only.',
   'The result per employee can be opened (slip) to check it; <b>Ungenerate</b> removes a result that is not posted.']))+
  st('3','Check and Post',ul(['Check it with the '+L_('THR Analysis','/thr_analysis')+'.',
   '<b>Post</b> locks the result. The PPh 21 of the THR / bonus is taken first: what it adds to the TER of the month before.',
   'The monthly payroll of the THR month then <b>finalizes</b> the tax: the TER of the month on the salary and the THR together, minus the tax already taken from the THR.']))+
  st('4','Correction',ul(['Not posted yet: correct the data (salary, service, religion, setup) and generate again.',
   'Already posted: <b>Unpost</b> (a special right) → correct → Generate → Post again.'])));

 G('/guide_leave','Annual leave balances, requests and posting.',()=>
  st('1','Policy',ul(['In the '+L_('Leave Policy','/policy_leave')+' set the number of days, the minimum service, half days, the notice and the numbering.']))+
  st('2','Generate the balances',ul(['Open '+L_('Annual Leave Posting','/generate_cuti')+' → Generate for that year. The balance comes from the leave history; the same year is never added twice.',
   'At go-live, the opening balances come from the old system (see the '+L_('System Setup Guide','/guide_setup')+').']))+
  st('3','Leave requests',ul(['The employee requests it in ESS (it comes into HRIS when it is approved there), or HR enters it for the employee.',
   'Flow: Open → Approve → Post. The balance goes down at Post.']))+
  st('4','Correction',fix())+
  st('!',remember,ul(['Leave can be entered up to the leaving date.',
   'The leave left at termination is paid by '+L_('Severance','/severance')+' when it is set so.'])));

 G('/guide_attendance','Upload of the attendance of the machines.',()=>
  st('1','Upload',up('one row per tap (employee ID, date, time)'))+
  st('2','How it is read',ul(['The first tap of the day = time in, the last tap = time out.',
   'Attendance corrections approved in ESS replace the time in / out of that day.',
   'The holidays are set in the Holiday Master.']))+
  st('!',remember,ul(['The payroll does <b>not</b> use the attendance. Overtime and deductions are entered in '+L_('Other Income & Deduction','/ScreenSalaryAdjustment')+'.'])));

 G('/guide_medical','Medical limits, requests and claims.',()=>
  st('1','Setup',ul(['Fill in the limit per medical type and job level in '+L_('Medical Plafon','/ess_medical_plafon')+'.',
   'Make a template in '+L_('Medical Template','/ess_medical_template')+' and assign it to the employees in '+L_('Template Assignment','/ess_medical_template_assignment')+'.']))+
  st('2','Generate the balances',ul(['Open '+L_('Generate Medical Balance','/generate_medical')+': the yearly limit of the active employees with a template.',
   'Used = the requests that are Approved and Closed. Generating again replaces the balance; the history stays in the '+L_('Log Generate Medical','/log_generate_medical')+'.']))+
  st('3','Requests and claims',ul(['The employee requests it in ESS; a claim approved by HRD that the employee paid first is paid back by the payroll, on the salary item calculated by <b>Medical Claim (ESS)</b>.'])));

 G('/guide_severance','Severance pay for an approved termination.',()=>
  st('1','Setup (once)',ul(['In '+L_('Severance Setup','/severance_setup')+' set the factor per termination reason, the UP/UPMK tables and the base items. It can be changed without a programmer.']))+
  st('2','Calculate',ul(['The termination must be entered and approved in '+L_('Regular Termination','/employee_termination')+'.',
   'Open '+L_('Severance Pay Process','/severance')+': the severance pay × the reason factor, the long-service pay, and the compensation of the leave left.',
   'The final PPh 21 of the severance is calculated by itself.']))+
  st('3','Tax after the payroll',ul(['If the termination is posted after the payroll of that month, calculate its final tax in '+L_('PPh21 Final','/pph_correction')+'. The payroll, the payment and the THR do not change.']))+
  st('!',remember,ul(['Violations, awards, scheduled salary and leave can still be entered up to the leaving date — finish them before the severance is calculated.'])));

 G('/guide_pph','Monthly TER tax, the yearly true-up and the 1721-A1.',()=>
  st('1','Tax data of the employee',ul(['PTKP, NPWP, method and KPP per start date in '+L_('PPh-21 Employee Define','/employee_ptkp')+'; a PTKP change of the next year in PTKP Changes.',
   'Income from a previous employer / before go-live in '+L_('Previous Employer Income','/pph_income_master')+'.']))+
  st('2','Monthly',ul(['The PPh 21 is calculated by the payroll (TER). In a month with a THR or bonus, the payroll finalizes the TER on the salary and the THR together, minus the tax already taken from the THR.',
   'Check it with the '+L_('TER Report','/report_ter')+'.',
   'A simulation for one employee: '+L_('Tax Simulation','/tax_simulation')+'.']))+
  st('3','Yearly / termination',ul(['December (or the month of leaving) uses the Article 17 rates of the year; the difference with the TER of January–November is deducted or paid back.',
   'Process it in '+L_('PPh 21 Process','/pph_21')+', then print the 1721-A1 and the '+L_('Final','/report_final')+' report.',
   'A termination posted after the payroll: '+L_('PPh21 Final','/pph_correction')+'.']))+
  st('!',remember,ul(['An employee transferred in the middle of the year: make sure the earlier income is entered before the December payroll.'])));

 G('/guide_data_change','Changes of the personal data of an employee, with approval.',()=>
  st('1','Request',ul(['From '+L_('Personal Data Center','/personal_data_center')+' › Identity › <b>Request Change</b> (by HR, or by the employee in ESS).']))+
  st('2','Approval',ul(['In '+L_('Personal Data Change','/personal_data_change')+': Open → <b>Approve</b> → <b>Post</b>. The data of the employee change at Post.']))+
  st('!',remember,ul(['A change of the marital status / dependents changes the PTKP — check '+L_('PPh-21 Employee Define','/employee_ptkp')+' after Post.',
   'A change of the bank account must be done before the payroll of that month is posted.'])));

 G('/guide_reports','Which report is used when.',()=>
  st('1','Every month after Post',ul([L_('Salary Slip','/salary_slip')+' — the slip per employee (PDF, one slip per page).',
   L_('Salary Payment','/rpt_salary_payment')+' — the bank transfer list (Upah and Non Upah).',
   L_('BPJS Kesehatan','/rpt_bpjs_kes')+', '+L_('Jamsostek','/rpt_jamsostek')+', '+L_('BPJS Premium','/bpjs_premium')+' — the BPJS contributions.',
   L_('TER Report','/report_ter')+' — the monthly PPh 21.']))+
  st('2','Yearly and special',ul([L_('Final','/report_final')+' — the yearly PPh 21 / 1721-A1.',L_('THR Analysis','/thr_analysis')+' — THR per employee.']))+
  st('3','Your own reports',ul(['Every report menu has its own Report Builder — choose the columns and filters, and save them to use again.']))+
  st('!',remember,ul(['Salary reports show only the data of the data scope of the user.','Payroll reports use the posted data.','The titles of the Excel reports stay in Indonesian.'])));

 G('/guide_access','Users, roles, rights and data scope.',()=>
  st('1','Role',ul(['Make a role per function; choose the menus it may open and the Add / Edit / Approve / Post / Unpost rights.']))+
  st('2','User',ul(['In '+L_('User Manager','/user_manager')+' → Add: choose the employee, the role and the data scope (company / location / organization).',
   'A one-time password is given when the user is created or reset; it must be changed at the first login. The password rules are in the '+L_('Security Policy','/policy_security')+'.']))+
  st('3','Control',ul(['Make a user Inactive on the last day of an employee who leaves.','Review the roles and the '+L_('Audit Trail','/audit_trail')+' every month (salaries and passwords are not shown in the audit).'])));

 /* the Payroll Process Guide (V.pguide of src/37m-uat3.js) */
 V.pguide=()=>ph('Payroll Process Guide','The steps of the monthly payroll, in short. Click a menu name to open it.',B('Print','pgprint',{i:'dl'}))+
  st('A','Before the payroll — make sure all the data of this month are posted',ul([
   L_('New Employee','/new_employee')+' (Upload: Import Excel · Template) — with the Salary Template & the individual salary items.',
   L_('Personnel Change (PCN)','/employee_movement')+' — promotion, transfer, demotion (Upload / Template).',
   L_('Regular Termination','/employee_termination')+' — employees who leave this month (Upload / Template).',
   L_('Violation','/trn_pelanggaran')+' — SP that reduces the TP (Upload / Template).',
   L_('Loan Application','/employee_loan')+' — new loans (Upload / Template); '+L_('Loan Elimination','/loan_elimination')+' — loans that are stopped.',
   L_('Individual Salary Changes','/trn_personal_salary')+' — salary changes / salary decisions.',
   L_('Salary by Schedule','/salary_by_schedule')+' — recurring items per employee (uploadable).',
   L_('Other Income & Deduction','/ScreenSalaryAdjustment')+' — <b>the uploadable items of this month</b> (overtime, deductions, incentives …): Template → fill in → Upload → Approve → Post.',
   L_('Performance Allowance Rate','/tp_rate_annual')+' is posted for this year; the exceptions in '+L_('Performance Allowance Rate (Exceptions)','/tp_ik_rate')+'.',
   'Every monthly upload file (HRIS template: nik, tanggal_efektif …) can be uploaded in its own menu.']))+
  st('1','Generate — the employees to process',ul(['Open '+L_('Monthly Salary','/payroll_process')+', choose the period, click <b>Generate</b>, choose the company.','Check the number of employees in the list (new, leaving, transferred).']))+
  st('2','Post — calculate the salary',ul(['In the Editor tab: <b>Post all</b>, or choose employees and <b>Post selected</b>. Posting calculates the salary of those employees again.']))+
  st('3','Check the result',ul(['Click <b>Salary Analysis</b> (or '+L_('Salary Analysis','/salary_analysis')+') and <b>Compare with last month</b> for the comparison with last month (Excel).','See also the salary slip (eye icon) per employee.']))+
  st('4','Correct what is wrong',ul(['Choose the employees → <b>Unpost selected</b> (or <b>Unpost all</b>), correct the data, then Post again.','A wrong New Hire / PCN / Termination: open the posted record → <b>Unpost</b> (only the user groups with the Unpost right).']))+
  st('5','Transfer → Payment → Bank file',ul(['Step 3 <b>Prepare Transfer</b>, then step 4 <b>Confirm Payment</b>. Upah is paid first; Non Upah has its own transfer date (e.g. the payroll of May, Non Upah transferred on 1 June).','After Payment: <b>Bank File (CSV)</b> to upload to the bank (accounts from '+L_('Employee Bank Account','/employee_bank_account')+').','Wrong after transfer/payment: Cancel Payment → Cancel Transfer → Unpost.']))+
  st('6','THR & Bonus',ul(['Set the THRs and bonuses in '+L_('THR Setup','/thr_setup')+' (components, length of service, religion, employee types).','Process them in '+L_('THR & Bonus','/bonus_thr')+': Generate (THR code and cut-off date) → Post → Transfer → Payment. Post the THR before the monthly payroll of that month, which finalizes the tax.']));
}
