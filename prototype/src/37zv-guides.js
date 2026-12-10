/* ===== Process guides of the modules (the user, 03-12-2026): like the Payroll Process Guide, one page per module with
 * manual input, upload, approval and correction, and the rules that matter for the payroll. Each guide sits in the menu
 * group of its module and the module page has a "Guide" button. Keep a guide up to date in the same change as its rule. */
const GUIDES={};
const gdSt=(n,t,body)=>'<section class="card" style="padding:18px 20px;margin-bottom:14px"><div class="row" style="gap:10px;align-items:flex-start;flex-wrap:nowrap"><span class="ps-n" style="background:var(--ps);color:var(--pri)">'+n+'</span><div style="min-width:0"><b style="font-size:15px">'+t+'</b><div style="margin-top:6px" class="small">'+body+'</div></div></div></section>';
const gdUl=a=>'<ul style="margin:4px 0 0;padding-left:18px">'+a.map(x=>'<li style="margin:3px 0">'+x+'</li>').join('')+'</ul>';
const gdL=(l,r)=>'<button class="lnk" data-act="nav" data-id="'+r+'">'+esc(l)+'</button>';
/* the steps every transaction shares */
const gdFlow=(r,post)=>gdUl(['Record baru berstatus <b>In Progress</b> → <b>Approve</b> → <b>Post</b>. '+post,
 'Di '+gdL('Policies','/policy_payroll')+' posting bisa diatur <b>No approval</b>: record langsung di-Approve dan di-Post saat disimpan (tetap tercatat di audit).',
 'Pilih beberapa record dengan kotak centang untuk Approve / Post sekaligus.']);
const gdFix=extra=>gdUl(['Belum di-Post: buka record → <b>Unapprove</b> (kalau sudah Approved) → <b>Edit</b> → simpan → Approve → Post. Atau <b>Delete</b> lalu input / upload ulang.',
 'Sudah di-Post: buka record → <b>Unpost</b> (hanya grup user yang diberi hak Unpost) → perbaiki → Post lagi.',
 'Kalau payroll bulan itu sudah di-Post, Unpost payroll karyawan tersebut dulu di '+gdL('Monthly Salary','/payroll_process')+', lalu Post lagi setelah dikoreksi.'].concat(extra||[]));
const gdUp=(sheets,extra)=>gdUl(['Klik <b>Template</b> untuk mengunduh file Excel. Catatan pengisian ada di baris atas setiap sheet; daftar kode ada di sheet Code List.',
 'Isi '+sheets+', lalu klik <b>Upload</b> dan pilih file.',
 'Layar verifikasi menampilkan setiap sheet sebagai tab. Sel yang salah berwarna merah dengan keterangannya, dan bisa diperbaiki langsung di layar. Setelah semua benar, klik <b>Import</b>.',
 'File yang belum di-Import tersimpan sebagai draft upload dan bisa dibuka lagi.'].concat(extra||[]));
function gdPage(r){const g=GUIDES[r];return ph(g.ti,g.su,B('Print','pgprint',{i:'dl'}))+g.body()}

GUIDES['/guide_new_hire']={mod:'/new_employee',ti:'New Hire Guide',su:'Karyawan baru: input manual, upload, Approve dan Post. Klik nama menu untuk membukanya.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('New Employee','/new_employee')+' → <b>+ New Employee</b>. Form punya 12 langkah: Personal Information sampai Work Experience.',
  '<b>Join Date</b> = tanggal masuk grup. <b>Start Date</b> = tanggal mulai digaji di perusahaan ini (mis. karyawan transfer). Kosong = sama dengan Join Date. Start Date tidak boleh sebelum Join Date.',
  '<b>Salary</b>: pilih Salary Template, lalu isi komponen bertipe <b>Individual</b> — tabel <b>Income</b> (gaji pokok wajib) dan <b>Deduction</b> (mis. D99). Komponen <b>Salary by Criteria</b> (biaya lokasi, transport, dll.) dihitung otomatis dari lokasi, job level, tipe karyawan.',
  '<b>Bank Account</b>, <b>PPh 21 Status</b> (PTKP, template, KPP, NPWP), <b>BPJS Kesehatan</b> (NPP, no. kartu, tanggal mulai) dan <b>BPJS Ketenagakerjaan</b> (template, NPP, no. member, tanggal mulai) punya langkah sendiri.']))+
 gdSt('2','Upload',gdUp('sheet <b>Employee Profile</b> (satu baris per karyawan, kolom <b>id</b> = nomor urut) dan sheet lain (Contact, Address, Identity Card, Family, Education, Job Experience, Emergency Contact, Bank Account, PPH-21 Status, Salary, BPJS TK, BPJS Kesehatan) dengan <b>id</b> yang sama',
  ['Kolom <b>tanggal_awal</b> di Employee Profile = Start Date (dan awal kontrak). <b>tanggal_akhir</b> = akhir kontrak; kosong = dihitung dari tipe karyawan.',
   'Sheet <b>Salary</b>: satu baris per komponen. Hanya komponen bertipe Individual yang dibaca; komponen lain diberi peringatan.']))+
 gdSt('3','Approve dan Post',gdFlow('/new_employee','<b>Post</b> membuat karyawan di '+gdL('Personal Data Center','/personal_data_center')+' beserta gaji, PPh 21, BPJS dan rekening bank.')+
  gdUl(['Sebelum Post, klik tombol <b>Salary</b> di daftar untuk melihat total gaji, termasuk komponen Salary by Criteria.']))+
 gdSt('4','Koreksi',gdFix(['Unpost New Hire menghapus karyawan itu dari Personal Data Center (dengan gaji, PPh dan BPJS-nya); record kembali ke Approved.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Komponen Individual berlaku sejak tanggal mulai dan <b>berulang setiap bulan</b> sampai diubah dengan '+gdL('Individual Salary Changes','/trn_personal_salary')+'.',
  'Potongan (Deduction) dipotong <b>penuh</b>, tidak di-prorate. Pendapatan di-prorate sesuai Payroll Policy bila masuk di tengah bulan.',
  'Karyawan yang resign di bulan yang sama: <b>Post New Hire dulu</b>, baru Post terminasinya.']))};

GUIDES['/guide_pcn']={mod:'/employee_movement',ti:'PCN Guide',su:'Promosi, mutasi, demosi, perpanjangan kontrak dan acting.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Personnel Change (PCN)','/employee_movement')+' → <b>Add</b>, pilih karyawan, tipe PCN dan <b>tanggal efektif</b>.',
  'Isi data jabatan sesudah perubahan (company, organisasi, job title, job level, lokasi, tipe karyawan). Yang tidak berubah biarkan.',
  'Perpanjangan kontrak: isi <b>Extension (months)</b> dan/atau <b>Contract End</b>; kontrak baru mulai di tanggal efektif. Acting: isi <b>Acting (months)</b>.',
  'Kalau gaji ikut berubah, isi gaji baru di PCN. Approve / Post PCN juga meng-Approve / Post perubahan gajinya.']))+
 gdSt('2','Upload',gdUp('satu baris per PCN (nik, tipe PCN, tanggal efektif, data jabatan baru)'))+
 gdSt('3','Approve dan Post',gdFlow('/employee_movement','<b>Post</b> mengubah data jabatan karyawan mulai tanggal efektif.')+
  gdUl(['Komponen Salary by Criteria (biaya lokasi, dll.) ikut menyesuaikan jabatan / lokasi yang baru secara otomatis.']))+
 gdSt('4','Koreksi',gdFix(['Unpost PCN mengembalikan data jabatan karyawan seperti sebelum PCN.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Post PCN <b>sebelum</b> payroll bulan itu di-Post, supaya gaji memakai jabatan yang baru.',
  'Satu karyawan tidak boleh punya dua SK gaji di tanggal yang sama.']))};

GUIDES['/guide_termination']={mod:'/employee_termination',ti:'Termination Guide',su:'Karyawan yang keluar: resign, habis kontrak, PHK dan lainnya.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Regular Termination','/employee_termination')+' → <b>Add</b>, pilih karyawan, isi <b>tanggal terminasi</b>, <b>last working date</b> dan alasan (internal / eksternal).']))+
 gdSt('2','Upload',gdUp('satu baris per karyawan (nik, tanggal terminasi, kode alasan)'))+
 gdSt('3','Approve dan Post',gdFlow('/employee_termination','<b>Post</b> membuat karyawan tidak aktif sesudah tanggal terminasi.'))+
 gdSt('4','Koreksi',gdFix(['Unpost terminasi mengaktifkan karyawan kembali.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Selesaikan dulu perubahan gaji (Salary Change, potongan rutin) <b>sebelum</b> terminasi di-Post: sesudah itu Salary Change untuk karyawan tersebut ditolak.',
  'Bulan resign: gaji di-prorate, dan <b>TP serta PPh 21 diselesaikan final</b> di bulan itu.',
  'Karyawan yang resign dan juga kena SP di bulan terakhir: TP-nya 0.',
  'Payroll bulan resign harus di-Generate ulang bila terminasi di-Post sesudah Generate.']))};

GUIDES['/guide_violation']={mod:'/trn_pelanggaran',ti:'Violation (SP) Guide',su:'Surat peringatan yang memotong TP.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Violation','/trn_pelanggaran')+' → <b>Add</b>, pilih karyawan, tingkat SP dan tanggal.','Besar potongan TP mengikuti master tingkat peringatan.']))+
 gdSt('2','Upload',gdUp('satu baris per SP'))+
 gdSt('3','Approve dan Post',gdFlow('/trn_pelanggaran','SP yang sudah di-Post memotong TP di payroll.'))+
 gdSt('4','Koreksi / pembatalan',gdFix(['SP yang dibatalkan: Unpost record SP-nya, lalu Cancel atau Delete. Lakukan sebelum payroll bulan itu di-Post.']))+
 gdSt('!','Yang perlu diingat',gdUl(['SP di bulan terakhir karyawan (resign) memotong seluruh TP-nya: TP menjadi 0.']))};

GUIDES['/guide_loan']={mod:'/employee_loan',ti:'Loan Guide',su:'Pinjaman karyawan dan cicilannya.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Loan Application','/employee_loan')+' → <b>Add</b>, pilih karyawan, jenis pinjaman, jumlah dan cicilan.']))+
 gdSt('2','Upload',gdUp('satu baris per pinjaman'))+
 gdSt('3','Approve dan Post',gdFlow('/employee_loan','<b>Post</b> mencairkan pinjaman; cicilan dipotong otomatis di payroll setiap bulan.'))+
 gdSt('4','Koreksi',gdFix(['Pinjaman yang dihentikan atau dilunasi: '+gdL('Loan Elimination','/loan_elimination')+'.']))};

GUIDES['/guide_salary_change']={mod:'/trn_personal_salary',ti:'Salary Change Guide',su:'SK gaji: perubahan gaji pokok dan komponen Individual.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Individual Salary Changes','/trn_personal_salary')+' → <b>Add</b>, pilih karyawan dan <b>tanggal efektif</b>.',
  'Isi nilai baru untuk komponen bertipe Individual (gaji pokok, tunjangan, potongan rutin). Nilai 0 menghentikan komponen.']))+
 gdSt('2','Upload',gdUp('satu baris per karyawan per komponen'))+
 gdSt('3','Approve dan Post',gdFlow('/trn_personal_salary','Gaji baru berlaku mulai tanggal efektif dan seterusnya.'))+
 gdSt('4','Koreksi',gdFix())+
 gdSt('!','Yang perlu diingat',gdUl(['Satu karyawan tidak boleh punya dua SK gaji di tanggal yang sama.',
  'Salary Change ditolak untuk karyawan yang sudah resign — input sebelum terminasi di-Post.',
  'Pendapatan di-prorate sesuai Payroll Policy bila berubah di tengah bulan; potongan dipotong penuh.',
  'Komponen yang hanya untuk satu bulan pakai '+gdL('Other Income & Deduction','/ScreenSalaryAdjustment')+', bukan Salary Change.']))};

GUIDES['/guide_other_income']={mod:'/ScreenSalaryAdjustment',ti:'Other Income & Deduction Guide',su:'Komponen satu bulan: lembur, insentif, potongan, upload TP.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Other Income & Deduction','/ScreenSalaryAdjustment')+' → <b>Add</b>, pilih karyawan, komponen (tipe Editable), periode payroll dan nilai.']))+
 gdSt('2','Upload',gdUp('satu baris per karyawan per komponen',['Nilai TP (Tunjangan Prestasi) juga bisa diupload di sini bila TP karyawan itu harus mengikuti angka tertentu.']))+
 gdSt('3','Approve dan Post',gdFlow('/ScreenSalaryAdjustment','Komponen hanya masuk ke payroll periode yang dipilih.'))+
 gdSt('4','Koreksi',gdFix())+
 gdSt('!','Yang perlu diingat',gdUl(['Post semua Other Income & Deduction <b>sebelum</b> payroll bulan itu di-Post. Kalau muncul "Payroll already posted", Unpost payroll karyawan itu dulu.']))};

GUIDES['/guide_schedule']={mod:'/salary_by_schedule',ti:'Salary by Schedule Guide',su:'Komponen berkala per karyawan dengan tanggal mulai, akhir dan interval.',body:()=>
 gdSt('1','Input manual',gdUl(['Buka '+gdL('Salary by Schedule','/salary_by_schedule')+' → <b>Add</b>, pilih karyawan, komponen, nilai per periode, <b>interval</b> (setiap berapa bulan), tanggal mulai dan akhir.']))+
 gdSt('2','Upload',gdUp('satu baris per karyawan per komponen'))+
 gdSt('3','Approve dan Post',gdFlow('/salary_by_schedule','Komponen dibayar setiap interval selama tanggal mulai sampai akhir.'))+
 gdSt('4','Koreksi',gdFix())+
 gdSt('!','Yang perlu diingat',gdUl(['Untuk karyawan resign masih boleh, asal tanggalnya tidak melewati tanggal resign.']))};

/* ===== setup before the end users start, and the modules that had no guide (the user, 04-12-2026: "Ya, lengkapi") */
GUIDES['/guide_setup']={mod:'/data_migration',ti:'System Setup Guide',su:'Urutan menyiapkan HRIS sebelum dipakai end user: master, policy, user, saldo awal, uji payroll pertama dan go-live.',body:()=>
 gdSt('1','Master data (ikuti urutan)',gdUl(['Buka '+gdL('Migration Checklist','/data_migration')+' dan kerjakan berurutan: <b>1</b> Company & Location → <b>2</b> Organization & Job → <b>3</b> General & Personnel Masters → <b>4</b> Payroll, Tax & BPJS Setup → <b>5</b> Employee Data → <b>6</b> Salary & Balances.',
  'Upload memakai kode atau nama dari master; master harus lengkap dulu sebelum data karyawan diupload.',
  'Komponen gaji, tarif BPJS, PTKP/TER dan KPP dicek bersama tim Payroll/Tax sebelum lanjut ke langkah 5.']))+
 gdSt('2','Policies',gdUl(['<b>'+gdL('Personnel','/policy_personnel')+'</b>: penomoran NIK, PCN, pelanggaran, penghargaan; approval & posting.',
  '<b>'+gdL('Payroll','/policy_payroll')+'</b>: prorate (tidak / hari kalender / hari kerja), pembulatan, tanggal bayar Upah & Non Upah, penomoran SK.',
  '<b>'+gdL('PPh 21','/policy_pph')+'</b>: TER tiap bulan, true-up di Desember atau bulan terminasi, penomoran 1721-A1.',
  '<b>'+gdL('Leave','/policy_leave')+'</b>, <b>'+gdL('Termination','/policy_termination')+'</b> (usia pensiun, clearance), <b>'+gdL('Loan','/policy_loan')+'</b>, <b>'+gdL('BPJS','/policy_bpjs')+'</b>, <b>'+gdL('Security','/policy_security')+'</b> (aturan password).',
  'Posting <b>No approval</b> hanya untuk transaksi yang memang tidak perlu dua orang.']))+
 gdSt('3','User, role dan akses',gdUl(['Buat role per fungsi (HR Admin, Payroll, Tax, Manager, ESS) di '+gdL('User Manager','/user_manager')+': menu yang boleh dibuka, hak Approve/Post/Unpost, dan <b>data scope</b> (company/lokasi/organisasi).',
  'Hak <b>Unpost</b> dan buka gaji diberikan ke sesedikit mungkin orang.',
  'User baru dan reset password mendapat password sekali pakai yang wajib diganti saat login pertama.',
  'Setelah go-live, cek '+gdL('Audit Trail','/audit_trail')+' secara berkala.']))+
 gdSt('4','Saldo awal (opening balance)',gdUl(['<b>Penghasilan & PPh 21 Januari s/d bulan sebelum mulai</b> (dari payroll lama) di '+gdL('Previous Employer Income','/pph_income_master')+' — tanpa ini PPh 21 Desember / 1721-A1 salah.',
  'Data PPh karyawan: PTKP, NPWP, metode, KPP di '+gdL('PPh-21 Employee Define','/employee_ptkp')+'.',
  'Saldo cuti: '+gdL('Generate Leave Balance','/generate_cuti')+' (atau upload saldo awal).',
  'Sisa pinjaman berjalan: '+gdL('Loan Application','/employee_loan')+' dengan sisa pokok dan cicilan.',
  'Plafon medical tahun berjalan: '+gdL('Generate Medical Balance','/generate_medical')+'.']))+
 gdSt('5','Uji payroll pertama (parallel run)',gdUl(['Jalankan '+gdL('Monthly Salary','/payroll_process')+' untuk satu bulan yang sudah dibayar di sistem lama.',
  'Bandingkan dengan '+gdL('Compare with Manual or Previous Payroll','/payroll_process')+' (file Excel payroll lama) dan selesaikan semua selisih; catat setiap selisih yang memang disengaja.',
  'Buka Payroll Closing Checklist: semua item harus selesai sebelum Post.',
  'Cek '+gdL('Salary Slip','/salary_slip')+', '+gdL('Salary Payment','/rpt_salary_payment')+', laporan BPJS dan '+gdL('TER report','/report_ter')+'.',
  'Ulangi minimal 2 bulan sampai selisih nol (atau semua selisih dijelaskan).']))+
 gdSt('6','Kriteria go-live',gdUl(['Master lengkap dan Migration Checklist semua langkah selesai.',
  'Parallel run 2 bulan cocok; PPh 21 dan BPJS cocok.',
  'Semua user end user sudah dibuat, role & data scope diuji dengan login masing-masing.',
  'Backup harian berjalan dan restore sudah dicoba ('+gdL('Backup & Environment','/uat_data')+').',
  'Saldo awal pajak, cuti, pinjaman dan medical sudah diperiksa oleh pemiliknya.',
  'Tanda tangan persetujuan dari HR, Payroll/Finance dan IT.']))};

GUIDES['/guide_thr']={mod:'/bonus_thr',ti:'THR & Bonus Guide',su:'Proses THR dan bonus dari setup sampai dibayar.',body:()=>
 gdSt('1','Setup (sekali)',gdUl(['Di '+gdL('THR Setup','/thr_setup')+' atur policy, masa kerja (proporsional di bawah 12 bulan), nama THR per hari raya dan komponen dasarnya.',
  'Pastikan agama karyawan terisi di data karyawan — THR mengikuti hari raya agamanya.']))+
 gdSt('2','Generate',gdUl(['Buka '+gdL('THR & Bonus','/bonus_thr')+', pilih periode → <b>Generate</b>, pilih company dan kode THR. Bisa juga untuk karyawan tertentu saja.',
  'Hasil per karyawan bisa dibuka (slip) untuk dicek; <b>Ungenerate</b> menghapus hasil yang belum di-Post.']))+
 gdSt('3','Cek dan Post',gdUl(['Cek dengan '+gdL('THR Analysis','/thr_analysis')+'.',
  '<b>Post</b> mengunci hasil; PPh 21 atas THR dihitung dengan TER bulan pembayaran dan masuk ke perhitungan tahunan.']))+
 gdSt('4','Koreksi',gdUl(['Belum di-Post: perbaiki data (gaji, masa kerja, agama) lalu Generate ulang.',
  'Sudah di-Post: <b>Unpost</b> (hak khusus) → perbaiki → Generate → Post lagi.']))};

GUIDES['/guide_leave']={mod:'/generate_cuti',ti:'Leave Guide',su:'Saldo cuti tahunan, pengajuan dan posting.',body:()=>
 gdSt('1','Policy',gdUl(['Di '+gdL('Leave Policy','/policy_leave')+' atur jumlah hari, masa kerja minimal, setengah hari, pemberitahuan dan penomoran.']))+
 gdSt('2','Generate saldo',gdUl(['Buka '+gdL('Annual Leave Posting','/generate_cuti')+' → Generate untuk tahun itu. Saldo dihitung dari riwayat cuti; tahun yang sama tidak pernah ditambah dua kali.',
  'Saat go-live, saldo awal diambil dari sistem lama (lihat '+gdL('System Setup Guide','/guide_setup')+').']))+
 gdSt('3','Pengajuan cuti',gdUl(['Karyawan mengajukan dari ESS, atau HR menginput untuknya.',
  'Alur: In Progress → Approve → Post. Saldo berkurang saat Post.']))+
 gdSt('4','Koreksi',gdFix())+
 gdSt('!','Yang perlu diingat',gdUl(['Cuti boleh diinput sampai dengan tanggal resign.',
  'Sisa cuti saat terminasi dibayar lewat '+gdL('Severance','/severance')+' bila diatur.']))};

GUIDES['/guide_attendance']={mod:'/upload_attendance',ti:'Attendance Guide',su:'Upload data absensi dari mesin.',body:()=>
 gdSt('1','Upload',gdUp('satu baris per tap (NIK, tanggal, jam)'))+
 gdSt('2','Cara membaca',gdUl(['Tap pertama di hari itu = jam masuk, tap terakhir = jam keluar.',
  'Hari libur diatur di Holiday Master.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Payroll <b>tidak</b> memakai data absensi. Lembur dan potongan dimasukkan lewat '+gdL('Other Income & Deduction','/ScreenSalaryAdjustment')+'.']))};

GUIDES['/guide_medical']={mod:'/generate_medical',ti:'Medical Guide',su:'Plafon, pengajuan dan klaim medical.',body:()=>
 gdSt('1','Setup',gdUl(['Isi plafon per jenis medical dan job level di '+gdL('Medical Plafon','/ess_medical_plafon')+'.',
  'Buat template di '+gdL('Medical Template','/ess_medical_template')+' lalu pasang ke karyawan di '+gdL('Template Assignment','/ess_medical_template_assignment')+'.']))+
 gdSt('2','Generate saldo',gdUl(['Buka '+gdL('Generate Medical Balance','/generate_medical')+': plafon tahunan untuk karyawan aktif yang punya template.',
  'Terpakai = pengajuan yang Approved dan Closed. Generate ulang mengganti saldo, riwayat tetap ada di '+gdL('Log Generate Medical','/log_generate_medical')+'.']))+
 gdSt('3','Pengajuan dan klaim',gdUl(['Karyawan mengajukan di '+gdL('Medical Request','/ess_medical_request')+' (ESS).',
  'HR memproses di '+gdL('Medical Claim Process','/ess_medical_claim')+'.']))};

GUIDES['/guide_severance']={mod:'/severance',ti:'Severance Guide',su:'Pesangon untuk terminasi yang sudah di-Approve.',body:()=>
 gdSt('1','Setup (sekali)',gdUl(['Di '+gdL('Severance Setup','/severance_setup')+' atur faktor per alasan terminasi, tabel UP/UPMK dan komponen dasar. Bisa diubah tanpa programmer.']))+
 gdSt('2','Hitung',gdUl(['Terminasi harus sudah diinput dan di-Approve di '+gdL('Regular Termination','/employee_termination')+'.',
  'Buka '+gdL('Severance Pay Process','/severance')+': uang pesangon × faktor alasan, uang penghargaan masa kerja, dan kompensasi sisa cuti.',
  'PPh 21 final atas pesangon dihitung otomatis.']))+
 gdSt('3','Pajak setelah payroll',gdUl(['Bila terminasi di-Post setelah payroll bulan itu, hitung pajak akhirnya di '+gdL('PPh21 Final','/pph_correction')+'. Payroll, pembayaran dan THR tidak berubah.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Pelanggaran, penghargaan, gaji terjadwal dan cuti masih boleh diinput sampai tanggal resign — selesaikan dulu sebelum menghitung pesangon.']))};

GUIDES['/guide_pph']={mod:'/pph_21',ti:'PPh 21 Guide',su:'Pajak bulanan TER, true-up tahunan dan 1721-A1.',body:()=>
 gdSt('1','Data pajak karyawan',gdUl(['PTKP, NPWP, metode dan KPP per tanggal mulai di '+gdL('PPh-21 Employee Define','/employee_ptkp')+'.',
  'Penghasilan dari pemberi kerja sebelumnya / sebelum go-live di '+gdL('Previous Employer Income','/pph_income_master')+'.']))+
 gdSt('2','Bulanan',gdUl(['PPh 21 dihitung otomatis saat payroll (TER). Cek dengan '+gdL('TER Report','/report_ter')+'.',
  'Simulasi untuk satu karyawan: '+gdL('Tax Simulation','/tax_simulation')+'.']))+
 gdSt('3','Tahunan / terminasi',gdUl(['Desember (atau bulan terminasi) memakai tarif Pasal 17 setahun; selisih dengan TER Jan–Nov dipotong/dikembalikan.',
  'Proses di '+gdL('PPh 21 Process','/pph_21')+', lalu cetak 1721-A1 dan laporan '+gdL('Final','/report_final')+'.',
  'Terminasi yang di-Post setelah payroll: '+gdL('PPh21 Final','/pph_correction')+'.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Karyawan pindahan (transfer) di tengah tahun: pastikan penghasilan sebelumnya sudah diinput sebelum payroll Desember.']))};

GUIDES['/guide_data_change']={mod:'/personal_data_change',ti:'Personal Data Change Guide',su:'Perubahan data pribadi karyawan dengan persetujuan.',body:()=>
 gdSt('1','Pengajuan',gdUl(['Dari '+gdL('Personal Data Center','/personal_data_center')+' › Identity › <b>Request Change</b> (karyawan lewat ESS atau HR).']))+
 gdSt('2','Persetujuan',gdUl(['Di '+gdL('Personal Data Change','/personal_data_change')+': Open → <b>Approve</b> → <b>Post</b>. Data karyawan berubah saat Post.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Perubahan status kawin / tanggungan mengubah PTKP — cek '+gdL('PPh-21 Employee Define','/employee_ptkp')+' setelah Post.',
  'Perubahan rekening bank harus selesai sebelum payroll bulan itu di-Post.']))};

GUIDES['/guide_reports']={mod:'/report_center',ti:'Reports Guide',su:'Laporan apa dipakai kapan.',body:()=>
 gdSt('1','Setiap bulan setelah Post',gdUl([gdL('Salary Slip','/salary_slip')+' — slip per karyawan (PDF, satu slip per halaman).',
  gdL('Salary Payment','/rpt_salary_payment')+' — daftar transfer bank (Upah dan Non Upah).',
  gdL('BPJS Kesehatan','/rpt_bpjs_kes')+', '+gdL('Jamsostek','/rpt_jamsostek')+', '+gdL('BPJS Premium','/bpjs_premium')+' — iuran BPJS.',
  gdL('TER Report','/report_ter')+' — PPh 21 bulanan.']))+
 gdSt('2','Tahunan dan khusus',gdUl([gdL('Final','/report_final')+' — PPh 21 tahunan / 1721-A1.',gdL('THR Analysis','/thr_analysis')+' — THR per karyawan.']))+
 gdSt('3','Laporan sendiri',gdUl(['Setiap menu laporan punya Report Builder sendiri — pilih kolom dan filter, simpan untuk dipakai lagi.']))+
 gdSt('!','Yang perlu diingat',gdUl(['Laporan gaji hanya menampilkan data sesuai data scope user.','Laporan payroll memakai data yang sudah di-Post.']))};

GUIDES['/guide_access']={mod:'/user_manager',ti:'User & Access Guide',su:'User, role, hak akses dan data scope.',body:()=>
 gdSt('1','Role',gdUl(['Buat role per fungsi, pilih menu yang boleh dibuka dan hak Add / Edit / Approve / Post / Unpost.']))+
 gdSt('2','User',gdUl(['Di '+gdL('User Manager','/user_manager')+' → Add: pilih karyawan (untuk ESS), role, dan data scope (company / lokasi / organisasi).',
  'Password sekali pakai diberikan saat user dibuat atau di-reset; wajib diganti saat login pertama. Aturan password di '+gdL('Security Policy','/policy_security')+'.']))+
 gdSt('3','Kontrol',gdUl(['Nonaktifkan user yang resign pada hari terakhirnya.','Tinjau role dan '+gdL('Audit Trail','/audit_trail')+' setiap bulan (gaji dan password tidak ditampilkan di audit).']))};

/* the pages and their place in the menu: in the group of the module, as the first item */
Object.keys(GUIDES).forEach(r=>{const g=GUIDES[r];L(r,{t:'mguide',ti:g.ti,c:'',f:''});LIVE.add(r);
 const p=IDX[g.mod];if(!p)return;const grp=p[p.length-2],n=I(g.ti,r,'PS');if(grp&&grp.k&&!grp.k.some(x=>x.r===r)){grp.k.unshift(n);n.top=p[0];IDX[r]=p.slice(0,-1).concat([n]);IDX_R[r]=n;LEAVES.push(n)}});
V.mguide=r=>gdPage(r||S.v);
/* a Guide button on the page of the module */
const _ph37zv=ph;ph=function(t,su,acts){const g=Object.keys(GUIDES).find(r=>GUIDES[r].mod===S.v);return _ph37zv(t,su,(g?B('Guide','nav',{i:'info',id:g}):'')+(acts||''))};
/* the guides are not in the menu groups any more but in one Guides card on the overview of their module
 * (the user, 03-12-2026: the guides in the menus looked messy) */
const GDTOP={};
(function(){Object.keys(GUIDES).concat(typeof PGD!=='undefined'?[PGD]:[]).forEach(r=>{const p=IDX[r];if(!p)return;GDTOP[r]=p[0];
 const grp=p[p.length-2];if(grp&&grp.k){const i=grp.k.findIndex(x=>x.r===r);if(i>=0)grp.k.splice(i,1)}})})();
const _mhome37zv=V.mhome;V.mhome=route=>{const h=_mhome37zv(route),n=TOPS.find(x=>x.g===(CFG[route]||{}).mod),R=n?Object.keys(GDTOP).filter(r=>GDTOP[r]===n):[];if(!R.length)return h;
 const card='<section class="card" style="margin:0 0 16px;padding:14px 18px"><div class="msh">'+ic('info',16)+'Guides</div><ul class="row" style="list-style:none;margin:8px 0 0;padding:0;gap:6px 18px;flex-wrap:wrap">'+
  R.map(r=>'<li><button class="mlink" data-act="nav" data-id="'+r+'">'+ic('right',14)+'<span>'+esc((IDX_R[r]||{}).l||r)+'</span></button></li>').join('')+'</ul></section>';
 const i=h.indexOf('<div class="msecs"');return i<0?h+card:h.slice(0,i)+card+h.slice(i)};
