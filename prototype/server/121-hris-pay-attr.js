// Finding 2 (the user, 11-12-2026): a payroll report shows the employee as the payroll of that month saved him (company,
// organization, job title, level, locations, employment type, join and resign date), not as the employee is today. A month
// before HRIS without these values falls back to the employee data. x = a row of reports/payroll.
function payEmp(x){
 const e=empAny(x&&x.nik),o=Object.assign({},e);if(!x)return o;
 [['kode_perusahaan','kode_perusahaan'],['nama_perusahaan','nama_perusahaan'],['kode_department','kode_department'],['nama_department','department'],
  ['kode_posisi','kode_posisi'],['nama_posisi','posisi'],['kode_tingkat_jabatan','kode_tingkat_jabatan'],['tingkat_jabatan','tingkat_jabatan'],
  ['kode_tipe_karyawan','kode_tipe_karyawan'],['tipe_karyawan','tipe_karyawan'],['kode_lokasi_payroll','kode_lokasi_payroll'],['nama_lokasi_payroll','lokasi_payroll'],
  ['kode_lokasi_fisik','kode_lokasi_fisik'],['nama_lokasi_fisik','lokasi_fisik'],['kode_cost_center','kode_cost_center'],
  ['tanggal_bergabung','tanggal_bergabung'],['tanggal_resign','tanggal_resign']].forEach(([r,k])=>{const v=x[r];if(v!=null&&v!=='')o[k]=v});
 return o}
