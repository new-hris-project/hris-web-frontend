/* ===== Phase 1 revision: Personnel Management (concept adopted from the Personnel Management manual) ===== */
const p2=n=>String(n).padStart(2,'0');
const dstr=x=>x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate());
const dAdd=(d,n)=>{const x=new Date(String(d).slice(0,10)+'T00:00:00');x.setDate(x.getDate()+n);return dstr(x)};
const mAdd=(d,n)=>{const x=new Date(String(d).slice(0,10)+'T00:00:00');x.setMonth(x.getMonth()+n);return dstr(x)};
const dDiff=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
const pmMonths=(a,b)=>{if(!a)return 0;const x=new Date(a+'T00:00:00'),y=new Date((b||TODAY)+'T00:00:00');let m=(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth();if(y.getDate()<x.getDate())m--;return Math.max(0,m)};
const yrs=(a,b)=>Math.floor(pmMonths(a,b)/12);
const svcTxt=(a,b)=>{const m=pmMonths(a,b);return Math.floor(m/12)+' yr '+(m%12)+' mo'};
const typeMonths=code=>+((refFind('/tipe_karyawan',code)||{}).bulan||0);
const contractEndOf=(start,m)=>dAdd(mAdd(start,m),-1);
const RETIRE_AGE=56;const retAge=()=>+(((typeof DB!=='undefined'&&DB.policy)||{}).trm||{}).retire_age||RETIRE_AGE;const remindDays=()=>+(((DB.policy||{}).emp)||{}).remind||30;
const fmtv=(f,v)=>{if(v===''||v==null)return '<span class="mut">—</span>';if(f.type==='date')return esc(dfmt(v));if(f.type==='money')return esc(rp(v));return esc(v)};

/* ---------- master: award type + award entry ---------- */
MS('/award_type','Award Type','Manage award type data','Add Award Type','Search award type...','Award Received#hadiah','Award Received#hadiah',[['OSE','Outstanding Employee of the Year','Cash Rp 10,000,000'],['BSP','Best Sales Performance','Cash Rp 5,000,000'],['LSA','Long Service Award (10 years)','Gold medal'],['SCH','Employee Child Scholarship','Tuition support'],['INO','Innovation Award','Certificate & voucher']]);
L('/award_entry',{ti:'Award',su:'Recognition given to employees (and their family) — posted awards appear in Personal Data Center',add:'Add Award',q:'Search award...',tabs:'Open|History',period:'tanggal_award',btn:'Template|Upload',acts:'Approve|Cancel|Delete',
 c:'Award No#no_award|Nik|Nama|Award Date#tanggal_award|Award Type#nama_award|Award Received#hadiah|Receive Date#tanggal_terima|Status|Created|Updated',
 f:'Employee*:emp>nik,nama|Award Date*#tanggal_award:date|Award Type*#kode_award:ref=/award_type>kode_award,nama_award|Award Received#hadiah|Receive Date#tanggal_terima:date|Notes#catatan:area',xk:['kode_award','catatan'],auto:'no_award:AWD/2026/',calc:r=>{if(!r.hadiah){const t=refFind('/award_type',r.kode_award);if(t)r.hadiah=t.hadiah}},
 seedFn:()=>[['AWD/2026/0001',EMPN(9),EMPN_(9),'2026-01-12','Outstanding Employee of the Year','Cash Rp 10,000,000','2026-01-20','Approved','OSE','Outstanding Employee 2025'],['AWD/2026/0002',EMPN(4),EMPN_(4),'2026-11-18','Innovation Award','Certificate & voucher','','Open','INO','HRIS automation idea']],
 onApprove:r=>r.nama+' — award '+r.nama_award+' posted to Personal Data Center.'});

/* ---------- enrich employees with manual attributes ---------- */
const CITIES=['Jakarta','Bandung','Surabaya','Yogyakarta','Medan','Semarang','Malang','Bogor'];
function pmEnrich(e,h){
 if(e.tempat_lahir===undefined)Object.assign(e,{tempat_lahir:CITIES[h%8],golongan_darah:['A','B','AB','O'][h%4],tinggi:155+(h*7)%28,berat:50+(h*11)%35,kewarganegaraan:'Indonesia',tenaga_asing:'No',nik_lama:h%5===0?'OLD-'+pad(1000+h):'',no_telp_rumah:h%3?'021-'+(7000000+h*313):'',homebase:e.lokasi_fisik,cost_center:(e.kode_department||'')+'-'+(e.kode_lokasi_fisik||''),npwp:h%4?p2(10+h)+'.'+(100+h*3)+'.'+(400+h)+'.'+(h%9)+'-'+(400+h)+'.000':''});
 const m=typeMonths(e.kode_tipe_karyawan);
 if(m&&!e.kontrak_akhir){if(e.kode_tipe_karyawan==='PRB'){e.kontrak_awal=e.tanggal_bergabung;e.kontrak_akhir=contractEndOf(e.tanggal_bergabung,m);e.kontrak_ke=1}else{const end=dAdd(TODAY,[-6,9,21,38,75,140][h%6]);e.kontrak_akhir=end;e.kontrak_awal=mAdd(dAdd(end,1),-m);e.kontrak_ke=1+h%3}}
 return e}
const _seedAll=seedAll;
seedAll=function(){_seedAll();EMP().forEach((e,i)=>pmEnrich(e,i));DB.__x={};DB.__tpl=SE_TPL_SEED.map(x=>JSON.parse(JSON.stringify(x)));DB.__ctr=[]};

/* ---------- employee sub-records (Data Center sections) ---------- */
const UNIS=['Universitas Indonesia','Institut Teknologi Bandung','Universitas Gadjah Mada','Universitas Airlangga','Universitas Padjadjaran','Universitas Trisakti'];
const MAJ=['Management','Accounting','Computer Science','Psychology','Industrial Engineering','Law','Communication'];
const EDUG={SMA:1,D3:2,S1:3,S2:4,S3:5};
function pmX(nik){DB.__x=DB.__x||{};if(DB.__x[nik])return DB.__x[nik];
 const i=Math.max(0,EMP().findIndex(e=>e.nik===nik)),e=empBy(nik)||{},h=i,X={},by=+(String(e.tanggal_lahir||'1990').slice(0,4)),jy=+(String(e.tanggal_bergabung||'2020').slice(0,4)),lv=e.kode_tingkat_jabatan||'S1',mgr=['D1','M1'].includes(lv)||/^[E-J]/.test(lv);
 const fam=['Wijaya','Pratiwi','Saputra','Lestari','Kusuma','Hartono'][h%6];
 X.family=[];if(['K','SP001'].includes(e.kode_status_pernikahan)){X.family.push({rel:'Spouse',nama:(e.jenis_kelamin==='Male'?['Rina','Dian','Tari'][h%3]:['Agus','Hadi','Bima'][h%3])+' '+fam,jk:e.jenis_kelamin==='Male'?'Female':'Male',tmp:CITIES[(h+2)%8],tgl:(by+1)+'-0'+(1+h%9)+'-1'+(h%9),hidup:'Yes',kawin:'Married',kerja:h%2?'Working':'Not Working',pek:h%2?'Teacher':'',pers:h%2?'SMA Negeri '+(h+3):'',pend:'S1',siswa:'No',telp:'0813'+(4000000+h*77),tanggungan:'Yes'});
  for(let k=0;k<1+h%3;k++)X.family.push({rel:'Child',nama:['Alya','Rafi','Naura','Kenzo','Salsa'][(h+k)%5]+' '+fam,jk:(h+k)%2?'Male':'Female',tmp:CITIES[h%8],tgl:(Math.max(by+26,2008)+k*3)+'-0'+(1+(h+k)%9)+'-1'+k,hidup:'Yes',kawin:'Not Married',kerja:'Not Working',pend:k?'SD':'SMP',siswa:'Yes',tanggungan:k<2?'Yes':'No'})}
 X.family.push({rel:'Mother',nama:['Siti','Sri','Ani','Yuli'][h%4]+' '+fam,jk:'Female',tmp:CITIES[h%8],tgl:(by-27)+'-05-1'+(h%9),hidup:'Yes',kawin:'Married',kerja:'Not Working',pend:'SMA',siswa:'No',tanggungan:'No'});
 X.education=[{tipe:'Formal',jenjang:'SMA',jurusan:'Science',inst:'SMA Negeri '+(1+h%20)+' '+CITIES[h%8],kota:CITIES[h%8],lulus:by+18,ipk:'',hasil:'Graduated',terakhir:'No'},{tipe:'Formal',jenjang:(lv==='S1'||/^[AB]/.test(lv))&&h%2?'D3':'S1',jurusan:MAJ[h%7],inst:UNIS[h%6],kota:['Depok','Bandung','Yogyakarta','Surabaya','Bandung','Jakarta'][h%6],lulus:by+22,ipk:(2.9+(h%10)/10).toFixed(2),hasil:'Graduated',terakhir:mgr?'No':'Yes',gelar_belakang:(lv==='S1'||/^[AB]/.test(lv))&&h%2?'A.Md':'S.'+['E','Ak','Kom','Psi','T','H','I.Kom'][h%7]}];
 if(mgr)X.education.push({tipe:'Formal',jenjang:'S2',jurusan:'Master of Management',inst:UNIS[(h+1)%6],kota:'Jakarta',lulus:by+28,ipk:'3.6'+(h%4),hasil:'Graduated',terakhir:'Yes',gelar_belakang:'M.M'});
 X.training=[{nama:['7 Habits of Highly Effective People','Basic Leadership','Excel for Business','Customer Service Excellence','Occupational Health & Safety'][h%5],tgl:(jy+1)+'-07-10',hasil:'Passed',nilai:78+h%20,grade:'B',sumber:'Request',kebutuhan:'Job Level',mulai:(jy+1)+'-07-10',selesai:(jy+1)+'-07-12'},{nama:['Data Privacy Awareness','Project Management','Negotiation Skills'][h%3],tgl:'2026-0'+(2+h%7)+'-15',hasil:'Passed',nilai:80+h%15,grade:'A',sumber:'Internal Program',kebutuhan:'Job Title',mulai:'2026-0'+(2+h%7)+'-15',selesai:'2026-0'+(2+h%7)+'-16'}];
 X.language=[{bahasa:'English',baca:['Excellent','Good','Fair'][h%3],tulis:['Good','Fair','Good'][h%3],bicara:['Good','Fair','Excellent'][h%3]}].concat(h%4===0?[{bahasa:'Mandarin',baca:'Fair',tulis:'Poor',bicara:'Fair'}]:[]);
 X.exorg=h%2?[{org:['Palang Merah Indonesia','Karang Taruna','AIESEC','Himpunan Mahasiswa'][h%4],jab:['Member','Coordinator','Secretary'][h%3],mulai:(by+19)+'-01-01',akhir:(by+21)+'-12-31'}]:[];
 X.jobexp=jy-by>25?[{pers:['PT Pantja Elektrik','PT Adidaya Sinar','PT Maju Bersama','PT Sinar Mas Retail'][h%4],jab:e.posisi?('Junior '+e.posisi.replace(/Manager|Director/,'Officer')):'Staff',mulai:(by+23)+'-03-01',akhir:(jy-1)+'-12-31',gaji_awal:3500000+h*50000,gaji_akhir:6000000+h*120000,alasan:'Better career opportunity',kota:'Jakarta'}]:[];
 X.idcard=[{tipe:'KTP',no:'3171'+p2(h)+'0'+(by%100)+'0'+(1000+h*7),penerbit:'Dukcapil '+CITIES[h%8],exp:''}].concat(e.npwp?[{tipe:'NPWP',no:e.npwp,penerbit:'DJP',exp:''}]:[]).concat(h%3===0?[{tipe:'Passport',no:'C'+(4000000+h*911),penerbit:'Imigrasi Jakarta',exp:'2029-0'+(1+h%9)+'-01'}]:[]);
 X.skill=[{skill:['Badminton','Public Speaking','Photography','Python','Guitar','Futsal'][h%6],grup:['Sport','Leadership','Art','Technical','Art','Sport'][h%6],grade:['A','B','B','A','C','B'][h%6]}];
 X.jobh=[{pcn:'PCN/'+jy+'/'+pad(h+1),tgl:e.tanggal_bergabung,efektif:e.tanggal_bergabung,tipe:'Recruit',jab:e.posisi,lvl:e.tingkat_jabatan,org:e.department,lok:e.lokasi_fisik,etype:e.tipe_karyawan}];
 const base=+e.upah||6000000;X.salary=[{no:'SAL/'+jy+'/'+pad(h+1),tgl:e.tanggal_bergabung,efektif:e.tanggal_bergabung,tpl:(LV[lv]||'Staff')+' Template',tipe:'Individual',gaji:Math.round(base*0.82/50000)*50000,st:'Not Active'}];
 if(jy<2026)X.salary.push({no:'SAL/2026/M'+pad(h+1,3),tgl:'2025-12-20',efektif:'2026-01-01',tpl:(LV[lv]||'Staff')+' Template',tipe:'Mass (Annual Increment)',gaji:base,st:'Current'});else X.salary[0].st='Current';
 X.benefit=[{nama:'Laptop',aset:['Dell Latitude 5440','Lenovo ThinkPad E14','HP ProBook 440'][h%3],tgl:e.tanggal_bergabung,skema:'Company Asset',ket:'Asset tag LT-'+pad(200+h)}].concat(mgr?[{nama:'Company Car',aset:'Toyota Innova',tgl:e.tanggal_bergabung,skema:'Car Ownership Program',ket:''}]:[]);
 X.med=[{no:'MED/2026/'+pad(h*2+1),tgl:'2026-0'+(2+h%6)+'-1'+(h%9),tipe:'Outpatient',pasien:'Employee',total:250000+h*15000,comp:250000+h*15000,emp:0,payroll:'2026-0'+(3+h%6)+'-25',st:'Paid'}].concat(h%3?[{no:'MED/2026/'+pad(h*2+2),tgl:'2026-10-0'+(1+h%8),tipe:'Dental',pasien:X.family[0].nama,total:400000+h*10000,comp:350000,emp:50000+h*10000,payroll:'2026-10-25',st:'Paid'}]:[]);
 const took=3+h%7;X.leave=[{per:'2025',mulai:'2025-01-01',exp:'2026-06-30',hak:12,tambah:0,hutang:0,pakai:12-h%4,bayar:0,hangus:h%4,sisa:0},{per:'2026',mulai:'2026-01-01',exp:'2027-06-30',hak:12,tambah:h%5===0?2:0,hutang:0,pakai:took,bayar:0,hangus:0,sisa:12+(h%5===0?2:0)-took}];
 X.career=[{per:'2024',form:'KPI & Competency',hasil:['B','A','B+','B','C'][h%5],nilai:[78,91,84,76,65][h%5],cap:'Met expectations'},{per:'2025',form:'KPI & Competency',hasil:['A','B+','B','B+','B'][h%5],nilai:[90,86,79,85,77][h%5],cap:['Exceeded target','Met target','Met target','Exceeded target','Improving'][h%5]}];
 X.oattr=[{kat:'Uniform Size',attr:['S','M','L','XL'][h%4],qty:2,uom:'pcs',ket:''},{kat:'Shoe Size',attr:String(38+h%7),qty:1,uom:'pair',ket:''}];
 X.ostat=h%9===4?[{st:'Union Member',mulai:'2024-01-01',akhir:'',ket:'Serikat Pekerja'}]:[];
 X.docs=[{nama:'Employment Agreement',no:'HR/PKS/'+jy+'/'+pad(h+1),rev:'0',tgl:e.tanggal_bergabung,exp:e.kontrak_akhir||'',file:'agreement_'+e.nik+'.pdf'},{nama:'ID Card (KTP) Scan',no:'',rev:'0',tgl:e.tanggal_bergabung,exp:'',file:'ktp_'+e.nik+'.jpg'}];
 DB.__x[nik]=X;return X}

/* section definitions: grp, id, label, fields, grid columns, read-only source */
const PGRP=[['profile','Profile'],['background','Background'],['employment','Employment'],['benefits','Benefits & Leave']];
const SEC=[
 {g:'profile',id:'personal',l:'Personal Data'},
 {g:'profile',id:'family',l:'Family',f:'Relation*#rel:sel=Spouse,Child,Father,Mother,Sibling,Heir|Name*#nama|Gender#jk:sel=Male,Female|Birth Place#tmp|Birth Date#tgl:date|Alive#hidup:bool|Marital Status#kawin:sel=Married,Not Married|Employment Status#kerja:sel=Working,Not Working|Occupation#pek|Company#pers|Education#pend:sel=SD,SMP,SMA,D3,S1,S2,S3|Student#siswa:bool|Phone#telp|Tax/Medical Dependent#tanggungan:bool',cols:'rel,nama,jk,tgl,hidup,kerja,tanggungan'},
 {g:'profile',id:'idcard',l:'Identity Card',f:'Card Type*#tipe:sel=KTP,Passport,SIM A,SIM C,NPWP,Family Card (KK),BPJS Card|Card Number*#no|Issued By#penerbit|Expiry Date#exp:date',cols:'tipe,no,penerbit,exp'},
 {g:'profile',id:'oattr',l:'Other Attributes',f:'Category*#kat:sel=Uniform Size,Shoe Size,Vehicle,Hobby,Locker|Attribute*#attr|Qty#qty:num|UOM#uom|Remark#ket',cols:'kat,attr,qty,uom,ket'},
 {g:'profile',id:'ostat',l:'Other Status',f:'Status*#st:sel=Union Member,Cooperative Member,Expatriate Assignment,Study Leave,Secondment|Start Date*#mulai:date|End Date#akhir:date|Description#ket',cols:'st,mulai,akhir,ket'},
 {g:'profile',id:'docs',l:'Documents',f:'Document Name*#nama|Document No.#no|Revision#rev|Issued Date#tgl:date|Expiry Date#exp:date|File Name#file',cols:'nama,no,tgl,exp,file'},
 {g:'background',id:'education',l:'Education',f:'Type*#tipe:sel=Formal,Non Formal|Education Level*#jenjang:sel=SMA,D3,S1,S2,S3|Major#jurusan|Institution*#inst|City#kota|Graduation Year#lulus:num|GPA#ipk|Result#hasil:sel=Graduated,Not Graduated|Front Title#gelar_depan|End Title#gelar_belakang|Last Education#terakhir:bool',cols:'jenjang,jurusan,inst,lulus,ipk,terakhir'},
 {g:'background',id:'training',l:'Training',f:'Training Name*#nama|Record Date*#tgl:date|Result#hasil:sel=Passed,Attended,Failed|Score#nilai:num|Grade#grade|Record Source#sumber:sel=Request,Internal Program,External|Needs By#kebutuhan:sel=Job Level,Job Title,Individual|Program Start#mulai:date|Program End#selesai:date|Bond Type#ikatan|Bond End#ikatan_akhir:date|Description#ket:area',cols:'nama,tgl,hasil,nilai,sumber'},
 {g:'background',id:'language',l:'Language',f:'Language*#bahasa:sel=English,Mandarin,Japanese,Arabic,Dutch,Korean,German|Reading#baca:sel=Excellent,Good,Fair,Poor|Writing#tulis:sel=Excellent,Good,Fair,Poor|Speaking#bicara:sel=Excellent,Good,Fair,Poor',cols:'bahasa,baca,tulis,bicara'},
 {g:'background',id:'skill',l:'Special Ability',f:'Skill*#skill|Skill Group#grup:sel=Technical,Language,Sport,Art,Leadership|Grade#grade:sel=A,B,C,D',cols:'skill,grup,grade'},
 {g:'background',id:'exorg',l:'Ex-Organization',f:'Organization*#org|Position#jab|Start Date#mulai:date|End Date#akhir:date',cols:'org,jab,mulai,akhir'},
 {g:'background',id:'jobexp',l:'Job Experience',f:'Company*#pers|Job Title*#jab|Start Date#mulai:date|End Date#akhir:date|First Salary#gaji_awal:money|Last Salary#gaji_akhir:money|Termination Reason#alasan|City#kota|Company Address#alamat:area|Phone#telp',cols:'pers,jab,mulai,akhir,gaji_akhir,alasan'},
 {g:'employment',id:'jobh',l:'Job History',ro:['Personnel Change (PCN)','/employee_movement'],f:'PCN No.#pcn|PCN Date#tgl:date|Effective Date#efektif:date|End Date#akhir:date|PCN Type#tipe|Company#pt|Job Title#jab|Job Level#lvl|Organization#org|Work Location#lok|Payroll Location#lokp|Employment Type#etype|Employment Type Period#etper',cols:'pcn,efektif,akhir,tipe,pt,jab,lvl,org,lok,etper'},
 {g:'employment',id:'salary',l:'Salary History',ro:['Personal Salary','/trn_personal_salary'],f:'Decision No.#no|Decision Date#tgl:date|Effective Date#efektif:date|Salary Template#tpl|Change Type#tipe|Basic Salary#gaji:money|Status#st',cols:'no,tgl,efektif,tpl,tipe,gaji,st',opt:['All','Current','Not Active']},
 {g:'employment',id:'career',l:'Performance Appraisal',f:'Period*#per|Form Type#form|Result*#hasil:sel=A,B+,B,C,D|Score#nilai:num|Achievement#cap',cols:'per,form,hasil,nilai,cap'},
 {g:'employment',id:'award',l:'Award',ro:['Award','/award_entry'],f:'Award No.#no|Award Date#tgl:date|Award Type#tipe|Award Received#hadiah|Receive Date#terima:date|Status#st|Notes#ket',cols:'no,tgl,tipe,hadiah,st'},
 {g:'employment',id:'violation',l:'Violation',ro:['Violation','/trn_pelanggaran'],f:'Violation No.#no|Violation Type#jenis|Warning Level#tingkat|Warning Date#tgl:date|Start Date#mulai:date|Expired Date#akhir:date|Status#st|Notes#ket',cols:'no,jenis,tingkat,tgl,mulai,akhir,st'},
 {g:'benefits',id:'leave',l:'Leave',ro:['Generate Leave Balance','/generate_cuti'],f:'Leave Period#per|Start Date#mulai:date|Expired Date#exp:date|Rights#hak:num|Additional#tambah:num|Last Debt#hutang:num|Realized#pakai:num|Paid#bayar:num|Expired#hangus:num|Balance#sisa:num',cols:'per,mulai,exp,hak,tambah,pakai,hangus,sisa'},
 {g:'benefits',id:'med',l:'Medical Claim',ro:['Medical Claim Process','/ess_medical_claim'],f:'Claim No.#no|Claim Date#tgl:date|Medical Type#tipe|Patient#pasien|Total Claim#total:money|Paid by Company#comp:money|Paid by Employee#emp:money|Payroll Date#payroll:date|Status#st',cols:'no,tgl,tipe,pasien,total,comp,st'},
 {g:'benefits',id:'benefit',l:'Benefit',f:'Benefit*#nama|Asset#aset|Assignment Date#tgl:date|Scheme#skema|Note#ket',cols:'nama,aset,tgl,skema,ket'},
 {g:'benefits',id:'loan',l:'Loan',ro:['Employee Loan','/employee_loan'],f:'Loan No.#no|Effective Date#tgl:date|Loan Type#tipe|Loan Amount#total:money|Tenor (months)#tenor:num|Installment#cicil:money|Status#st',cols:'no,tgl,tipe,total,tenor,cicil,st'},
 {g:'benefits',id:'tax',l:'Tax & BPJS'}];
SEC.forEach(s=>{if(s.f){s.F=pform(s.f);s.G=s.cols.split(',').map(k=>s.F.find(f=>f.k===k))}});
const secById=id=>SEC.find(s=>s.id===id);
function pmCurSec(route){const P=pst(route),gi=Math.max(0,PGRP.findIndex(g=>g[0]===P.grp)),secs=SEC.filter(s=>s.g===PGRP[gi][0]);return secs.find(s=>s.id===P.sec)||secs[0]}
/* Job History (USER DECISION F, 13-12-2026): every row ends the day before the next row starts (Lulus Probation effective 01-12-2026:
 * the row before ends 30-11-2026); the last row ends on the resign date, else it is current. Company is shown; a probation, contract,
 * acting or intern row shows its employment type with its start – end (the contract dates of the PCN, Acting months, or the row). */
const jhDay=(iso,n)=>{const d=new Date(String(iso).slice(0,10)+'T00:00:00Z');if(isNaN(d))return '';d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
function jobhRows(H,nik){const e=empAny(nik)||{},A=(H||[]).slice().sort((a,b)=>String(a.efektif).localeCompare(String(b.efektif)));
 return A.map((r,i)=>{const nx=A.slice(i+1).find(x=>String(x.efektif)>String(r.efektif)),akhir=nx?jhDay(nx.efektif,-1):(e.tanggal_resign||''),o=Object.assign({},r,{akhir,pt:r.pt||(i===A.length-1?e.nama_perusahaan||'':'')});
  const t=[r.etype,r.tipe].join(' ');if(/probation|percobaan|contract|kontrak|pkwt|acting|pjs|plt|intern|magang/i.test(t)||r.et_from||r.et_to){const a=r.et_from||r.efektif,b=r.et_to||r.akhir_kontrak||(i===A.length-1?e.kontrak_akhir||e.kontrak_selesai||e.contract_end||'':'')||akhir;
   o.etper=(r.etype||r.tipe||'')+' · '+dfmt(a)+' – '+(b?dfmt(b):'Present')}return o}).reverse()}
function secRows(s,nik){const X=pmX(nik);
 if(s.id==='jobh')return jobhRows(X.jobh,nik);
 if(s.id==='award')return (DB['/award_entry']||[]).filter(r=>r.nik===nik).map(r=>({no:r.no_award,tgl:r.tanggal_award,tipe:r.nama_award,hadiah:r.hadiah,terima:r.tanggal_terima,st:r.status==='Approved'?'Posted':r.status,ket:r.catatan}));
 if(s.id==='violation'&&typeof SRV!=='undefined'&&SRV.ready&&typeof srvLoad==='function')['/pelanggaran','/tingkat_peringatan'].forEach(m=>{if(!(DB[m]||[]).length&&!(SRV.loaded||{})[m]&&!(secRows.vio||{})[m]){(secRows.vio=secRows.vio||{})[m]=1;srvLoad(m).then(()=>render(),()=>{})}});
 if(s.id==='violation')return (DB['/trn_pelanggaran']||[]).filter(r=>r.nik===nik).map(r=>({no:r.nomor_pelanggaran,jenis:r.kode_pelanggaran?(nmOf('/pelanggaran',r.kode_pelanggaran)||r.nama_pelanggaran||r.kode_pelanggaran):(r.nama_pelanggaran||''),tingkat:r.kode_peringatan?(nmOf('/tingkat_peringatan',r.kode_peringatan)||r.nama_peringatan||r.kode_peringatan):(r.nama_peringatan||''),tgl:r.tanggal_peringatan,mulai:r.tanggal_mulai,akhir:r.tanggal_akhir,st:r.status,ket:r.catatan}));
 if(s.id==='loan')return (DB['/employee_loan']||[]).filter(r=>r.nik===nik).map(r=>({no:'LN-'+pad(r.id),tgl:r.effective_date,tipe:(refFind('/tipe_pinjaman',r.loan_type)||{}).nama||r.loan_type,total:r.total,tenor:r.tenor,cicil:r.amount_per_month,st:r.status}));
 if(s.id==='salary')return X.salary.slice().reverse();
 return X[s.id]||[]}

/* ---------- Data Center profile (shared by PDC and Search Employee) ---------- */
function pmFact(l,v,sub){return '<div class="fact"><span>'+esc(l)+'</span><b>'+(v||'<span class="mut">—</span>')+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'}
function pdcHeader(e){const m=typeMonths(e.kode_tipe_karyawan),ret=mAdd(e.tanggal_lahir,retAge()*12),ini=e.nama.split(' ').map(x=>x[0]).slice(0,2).join(''),
  dl=e.kontrak_akhir&&m?dDiff(TODAY,e.kontrak_akhir):null;
 return '<div class="card pfh"><div class="pfh-top"><div class="av xl" aria-hidden="true">'+esc(ini)+'</div><div style="min-width:0;flex:1"><div class="row" style="gap:10px;flex-wrap:wrap"><h2 class="pfn">'+esc(e.nama)+'</h2>'+chipFor(e.status)+(e.status==='Active'&&e.tanggal_resign&&String(e.tanggal_resign).slice(0,10)>=TODAY?'<span class="chip" style="background:#fef3c7;color:#92400e" title="Posted termination; Inactive the day after the resign date">Termination in progress · leaves '+esc(dfmt(String(e.tanggal_resign).slice(0,10)))+'</span>':'')+'<span class="chip">'+esc(e.tipe_karyawan)+'</span></div>'+
  '<div class="mut" style="margin-top:4px">'+esc(e.posisi)+' · '+esc(e.department)+'</div>'+
  '<div class="pfm"><span>'+ic('key',14)+'ID '+esc(e.nik)+'</span><span>'+ic('building',14)+esc(e.nama_perusahaan)+'</span><span>'+ic('map',14)+esc(e.lokasi_fisik)+'</span><span>'+ic('sliders',14)+'Level: '+esc(e.tingkat_jabatan)+'</span><span>'+ic('wallet',14)+'Cost Center: '+esc(e.cost_center||'-')+'</span></div></div></div>'+
  '<div class="facts">'+pmFact('Join Date',esc(dfmt(e.tanggal_bergabung)))+pmFact('Start Date',esc(dfmt(e.tanggal_awal||(e.kontrak_awal&&m?e.kontrak_awal:e.tanggal_bergabung))))+pmFact('Service Period',esc(svcTxt(e.tanggal_bergabung,e.tanggal_resign||TODAY)))+
  pmFact('Age',esc(yrs(e.tanggal_lahir,TODAY)+' years'),esc(dfmt(e.tanggal_lahir)))+pmFact('Est. Retirement',esc(dfmt(ret)),'Age '+retAge())+
  (e.tanggal_resign?pmFact('Termination Date',esc(dfmt(e.tanggal_resign))):m?pmFact('Contract End',esc(dfmt(e.kontrak_akhir)),dl<0?'<span style="color:var(--ba)">Overdue '+(-dl)+' days</span>':dl+' days left · contract #'+(e.kontrak_ke||1)):pmFact('Contract End','Permanent'))+'</div></div>'}
function pdcPersonal(e,edit,route){const kv=(rows)=>'<dl class="kv">'+rows.map(x=>'<dt>'+esc(x[0])+'</dt><dd>'+(x[1]===''||x[1]==null?'<span class="mut">—</span>':esc(x[1]))+'</dd>').join('')+'</dl>';
 return '<div class="grid g3 pcards">'+
  '<div class="card pc"><div class="pch">'+ic('users',16)+'Identity</div>'+kv([['Birth Place / Date',(e.tempat_lahir||'')+', '+dfmt(e.tanggal_lahir)],['Gender',e.jenis_kelamin],['Blood Type',e.golongan_darah],['Marital Status',e.status_pernikahan],['Height / Weight',(e.tinggi||'-')+' cm / '+(e.berat||'-')+' kg'],['Religion',e.agama],['Ethnicity',e.etnis],['Citizenship',e.kewarganegaraan],['Foreign Labour',e.tenaga_asing],['Old Employee ID',e.nik_lama]])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('bell',16)+'Contact</div>'+kv([['Work Email',e.email_kantor],['Personal Email',e.email_pribadi],['Mobile Phone',e.no_telp_1],['Mobile Phone 2',e.no_telp_2],['Home Phone',e.no_telp_rumah]])+'<div class="pch" style="margin-top:18px">'+ic('map',16)+'Address</div>'+kv([['Residential Address',e.alamat_domisili],['Original (KTP) Address',e.alamat_ktp]])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('brief',16)+'Working Information</div>'+kv([['Company',e.nama_perusahaan],['Organization',e.department],['Job Title',e.posisi],['Job Level',e.tingkat_jabatan],['Employment Type',e.tipe_karyawan],['Work Location',e.lokasi_fisik],['Payroll Location',e.lokasi_payroll],['Homebase Location',e.homebase],['Cost Center',e.cost_center]])+'<p class="mut small" style="margin:14px 0 0">Working information changes only through a Personnel Change Notice (PCN).</p></div></div>'+
  (edit?'<div class="row" style="justify-content:flex-end;margin-top:14px">'+B('Edit Personal Data','pdcpers',{p:1,i:'edit',id:e.nik})+'</div>':'')}
function pdcTax(e){const pt=curRow('/employee_ptkp',e.nik).mapped_ptkp_type||PTKPS[EMP().indexOf(e)%12]||'TK/0',kpp=curRow('/employee_kpp',e.nik).mapped_kpp||'-',
  dep=(pmX(e.nik).family||[]).filter(f=>f.tanggungan==='Yes'&&f.rel!=='Mother').length,kv=r=>'<dl class="kv">'+r.map(x=>'<dt>'+esc(x[0])+'</dt><dd>'+(x[1]===''||x[1]==null?'<span class="mut">—</span>':esc(x[1]))+'</dd>').join('')+'</dl>',h=EMP().indexOf(e);
 return '<div class="grid g3 pcards"><div class="card pc"><div class="pch">'+ic('wallet',16)+'PPh 21 Status</div>'+kv([['PTKP',pt],['Dependents',dep],['NPWP',e.npwp],['KPP',kpp],['Method','Gross Up'],['Tax Liable','Employer'],['Link to Payroll','Yes'],['Start Date',dfmt(e.tanggal_bergabung)]])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('shield',16)+'BPJS Ketenagakerjaan</div>'+kv([['Member No.','2'+pad(10000000+h*4321,9)],['Start Date',dfmt(e.tanggal_bergabung)],['JKK','0.24%'],['JKM','0.30%'],['JHT (Company)','3.70%'],['JHT (Employee)','2.00%'],['JP (Company / Employee)','2.00% / 1.00%']])+'</div>'+
  '<div class="card pc"><div class="pch">'+ic('heart',16)+'BPJS Kesehatan</div>'+kv([['Member No.','000'+pad(1200000+h*913,10)],['Class',(['D1','M1'].includes(e.kode_tingkat_jabatan)||/^[E-J]/.test(e.kode_tingkat_jabatan))?'Class 1':'Class 2'],['Company Share','4.00%'],['Employee Share','1.00%'],['Covered Family',dep+' person(s)']])+'</div></div>'+
  '<p class="mut small" style="margin-top:12px">Tax and BPJS data are maintained in Payroll › Employee Payroll Profile.</p>'}
function pdcSection(route,e,sid,edit){const P=pst(route),s=secById(sid);
 if(sid==='personal')return pdcPersonal(e,edit,route);
 if(sid==='tax')return pdcTax(e);
 let R=secRows(s,e.nik);if(s.opt){const o=P.sopt||'All';if(o!=='All')R=R.filter(r=>r.st===o)}
 const sel=Math.min(P.row||0,Math.max(0,R.length-1)),cur=R[sel];
 const head='<div class="tbar"><div class="row" style="gap:10px"><b>'+esc(s.l)+'</b><span class="chip">'+R.length+'</span>'+(s.opt?'<div class="seg sm">'+s.opt.map(o=>'<button class="'+((P.sopt||'All')===o?'on':'')+'" data-act="pdcopt" data-r="'+route+'" data-id="'+o+'">'+o+'</button>').join('')+'</div>':'')+'</div>'+
  (s.ro?'<span class="mut small">Maintained in <button class="lnk" data-act="goto" data-id="'+s.ro[1]+'">'+esc(s.ro[0])+'</button></span>':edit?B('Add '+s.l,'pdcadd',{p:1,sm:1,i:'plus',id:sid,r:route}):'')+'</div>';
 const tb='<div class="tw"><table><thead><tr>'+s.G.map(f=>'<th'+(['money','num'].includes(f.type)?' class="r"':'')+'>'+esc(f.l)+'</th>').join('')+'</tr></thead><tbody>'+(R.length?R.map((r,i)=>'<tr class="clk'+(i===sel?' sel':'')+'" data-act="pdcrow" data-r="'+route+'" data-id="'+i+'">'+s.G.map(f=>'<td'+(['money','num'].includes(f.type)?' class="r num"':'')+'>'+(f.k==='st'||f.k==='hasil'&&s.id!=='career'?chipFor(r[f.k]):fmtv(f,r[f.k]))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+s.G.length+'" class="empty">No '+esc(s.l.toLowerCase())+' record yet.'+(edit&&!s.ro?' Click “Add '+esc(s.l)+'”.':'')+'</td></tr>')+'</tbody></table></div>';
 const det=cur?'<div class="card pdet"><div class="pch">'+ic('clip',16)+'Detail</div><dl class="kv">'+s.F.map(f=>'<dt>'+esc(f.l)+'</dt><dd>'+fmtv(f,cur[f.k])+'</dd>').join('')+'</dl>'+(edit&&!s.ro?'<div class="row" style="gap:8px;margin-top:16px;justify-content:flex-end">'+B('Delete','pdcdel',{d:1,sm:1,i:'trash',id:sel,r:route})+B('Edit','pdcedit2',{sm:1,i:'edit',id:sel,r:route})+'</div>':'')+'</div>':'<div class="card pdet empty">Select a row to see the detail.</div>';
 return '<div class="pgrid"><div class="card" style="overflow:hidden">'+head+tb+'</div>'+det+'</div>'}
function pdcProfile(route,nik,edit){const e=empBy(nik);if(!e)return '<div class="card empty">Employee not found.</div>';
 const P=pst(route),gi=Math.max(0,PGRP.findIndex(g=>g[0]===P.grp)),g=PGRP[gi][0],secs=SEC.filter(s=>s.g===g),sid=secs.some(s=>s.id===P.sec)?P.sec:secs[0].id;
 const cnt=s=>s.F?secRows(s,nik).length:null;
 return pdcHeader(e)+'<div class="card ptabs"><div class="seg" role="tablist" aria-label="Data group">'+PGRP.map((x,i)=>'<button role="tab" aria-selected="'+(i===gi)+'" class="'+(i===gi?'on':'')+'" data-act="pdcgrp" data-r="'+route+'" data-id="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
  '<div class="tabs sc" role="tablist">'+secs.map(s=>{const n=cnt(s);return '<button role="tab" aria-selected="'+(s.id===sid)+'" class="'+(s.id===sid?'on':'')+'" data-act="pdcsec" data-r="'+route+'" data-id="'+s.id+'">'+esc(s.l)+(n!=null?'<span class="n">'+n+'</span>':'')+'</button>'}).join('')+'</div></div>'+
  '<div style="margin-top:16px">'+pdcSection(route,e,sid,edit)+'</div>'}

/* ---------- Personal Data Center page (display only) ---------- */
const PDCF=[['nama_perusahaan','Company'],['department','Organization'],['tingkat_jabatan','Job Level'],['posisi','Job Title'],['lokasi_fisik','Location'],['tipe_karyawan','Employment Type'],['status','Status']];
function pdcList(P){const F=P.pf||(P.pf={status:'Active'});return EMP().filter(e=>PDCF.every(x=>!F[x[0]]||e[x[0]]===F[x[0]]))}
V.pdc=route=>{const P=pst(route),L_=pdcList(P);if(!L_.some(e=>e.nik===P.nik))P.nik=(L_[0]||{}).nik;const idx=L_.findIndex(e=>e.nik===P.nik),F=P.pf,q=(P.q||'').toLowerCase();
 /* suggestions (the user, 15-12-2026: "ini msh ngasal"): every typed word in the ID or the name, the Status filter, active first, then names whose word starts with it */
 const sug=q?(()=>{const T=q.split(/\s+/).filter(Boolean),st=(P.pf||{}).status,W=e=>String(e.nama||'').toLowerCase().split(/\s+/);return EMP().filter(e=>e&&e.nik&&(!st||(st==='Active'?e.status==='Active':e.status!=='Active'||st===e.status))&&T.every(t=>(e.nik+' '+e.nama).toLowerCase().includes(t))).map(e=>[e,(e.status==='Active'?0:2)+(T.every(t=>String(e.nik).startsWith(t)||W(e).some(w=>w.startsWith(t)))?0:1)]).sort((a,b)=>a[1]-b[1]||String(a[0].nama).localeCompare(String(b[0].nama))).slice(0,8).map(x=>x[0])})():[];
 return ph('Personal Data Center','Complete employee profile — display only. Data is updated through Search Employee and the transaction menus.',B('Search Employee','goto',{i:'srch',id:'/search_employee'})+B('Export Profile','pdcexp',{i:'dl',id:P.nik||''}))+
  '<div class="card pnav"><div class="pnav-r"><div class="sbox"><div class="sin">'+ic('srch',16)+'<input id="pdcq" data-r="'+route+'" placeholder="Find employee by ID, name or job title…" value="'+esc(P.q||'')+'" autocomplete="off" aria-label="Find employee"></div>'+
  (sug.length?'<div class="sugg" role="listbox">'+sug.map(e=>'<button role="option" data-act="pdcnav" data-r="'+route+'" data-id="'+e.nik+'"><span class="av sm">'+esc(e.nama.split(' ').map(x=>x[0]).slice(0,2).join(''))+'</span><span><b>'+esc(e.nama)+'</b><br><small class="mut">'+esc(e.nik+' · '+e.posisi)+'</small></span>'+(e.status!=='Active'?chipFor(e.status):'')+'</button>').join('')+'</div>':q?'<div class="sugg"><div class="empty">No employee found.</div></div>':'')+'</div>'+
  '<div class="row" style="gap:8px"><button class="icb bd" data-act="pdcstep" data-r="'+route+'" data-id="-1" aria-label="Previous employee"'+(idx<=0?' disabled':'')+'>'+ic('left',18)+'</button><span class="small mut" style="min-width:74px;text-align:center"><b style="color:var(--ink)">'+(idx+1)+'</b> of '+L_.length+'</span><button class="icb bd" data-act="pdcstep" data-r="'+route+'" data-id="1" aria-label="Next employee"'+(idx>=L_.length-1?' disabled':'')+'>'+ic('right',18)+'</button></div></div>'+
  '<div class="pflt">'+PDCF.map(x=>{const o=[...new Set(EMP().map(e=>e[x[0]]))].filter(Boolean).sort();return '<label><span>'+x[1]+'</span><select data-chg="pdcf" data-r="'+route+'" data-k="'+x[0]+'"><option value="">All</option>'+o.map(v=>'<option'+(F[x[0]]===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}).join('')+
  (Object.values(F).some(Boolean)?'<button class="lnk small" data-act="pdcfclr" data-r="'+route+'">Clear filters</button>':'')+'</div></div>'+
  (P.nik?pdcProfile(route,P.nik,false):'<div class="card empty" style="margin-top:16px">No employee matches the filters.</div>')};
CFG['/personal_data_center'].t='pdc';

/* ---------- Search Employee ---------- */
const SEA=[['nik','Employee ID'],['nama','Employee Name'],['status','Status'],['nama_perusahaan','Company'],['department','Organization'],['posisi','Job Title'],['tingkat_jabatan','Job Level'],['tipe_karyawan','Employment Type'],['lokasi_fisik','Location'],['lokasi_payroll','Payroll Location'],['cost_center','Cost Center'],
 ['tanggal_bergabung','Join Date','d'],['tanggal_resign','Termination Date','d'],['kontrak_akhir','Contract End','d'],['masa_kerja','Service Period (yrs)','n'],['usia','Age','n'],['jenis_kelamin','Gender'],['tanggal_lahir','Birth Date','d'],['tempat_lahir','Birth Place'],['golongan_darah','Blood Type'],['tinggi','Height (cm)','n'],['berat','Weight (kg)','n'],
 ['status_pernikahan','Marital Status'],['agama','Religion'],['etnis','Ethnicity'],['kewarganegaraan','Citizenship'],['pendidikan','Education Level'],['email_kantor','Work Email'],['no_telp_1','Mobile Phone'],['upah','Basic Salary','n']];
const SEOPS=['all','=','<>','>','>=','<','<=','in','not in','is null','is not null','like','not like','between','not between'];
const SEINT=[['masa_kerja','Service Period'],['usia','Age'],['tinggi','Height'],['berat','Weight'],['edu','Education Grade']];
const SE_DEF_OUT=['nik','nama','posisi','department','tingkat_jabatan','tipe_karyawan','lokasi_fisik','tanggal_bergabung','masa_kerja'];
const SE_TPL_SEED=[{name:'Contract Expiry Watch',alias:'Contract & probation due',group:'Personnel',cfg:{mode:'Employee',look:'Active',attrs:{nik:{out:1},nama:{out:1},posisi:{out:1},department:{out:1},tipe_karyawan:{out:1,op:'in',ex:'Contract,Probation'},kontrak_akhir:{out:1,op:'<=',ex:'2027-03-31'}}}},
 {name:'Headcount by Organization & Service',alias:'Head count by organization',group:'Personnel',cfg:{mode:'Head Count',look:'Active',intv:1,ia:'masa_kerja',irange:5,imin:0,imax:30,icount:6,attrs:{department:{out:1}}}}];
function seInit(P){if(P.attrs)return;P.attrs={};SE_DEF_OUT.forEach(k=>P.attrs[k]={out:1});Object.assign(P,{look:'Active',mode:'Employee',asat:TODAY,useAsat:false,intv:false,ia:'masa_kerja',irange:5,imin:0,imax:30,icount:6,eid:'',enm:'',stab:0})}
const eduOf=nik=>{const L_=(pmX(nik).education||[]).filter(x=>x.tipe==='Formal');return L_.reduce((a,x)=>EDUG[x.jenjang]>(EDUG[a]||0)?x.jenjang:a,'')};
function statusAt(e,d){if(e.tanggal_bergabung>d)return 'Not Joined';return e.tanggal_resign&&e.tanggal_resign<=d?'Inactive':'Active'}
function seVal(e,k,d){switch(k){case 'masa_kerja':return yrs(e.tanggal_bergabung,e.tanggal_resign&&e.tanggal_resign<d?e.tanggal_resign:d);case 'usia':return yrs(e.tanggal_lahir,d);case 'pendidikan':return eduOf(e.nik);case 'edu':return EDUG[eduOf(e.nik)]||0;case 'status':return statusAt(e,d);default:return e[k]==null?'':e[k]}}
function seMatch(v,op,ex,t){if(!op||op==='all')return true;if(op==='is null')return v===''||v==null;if(op==='is not null')return !(v===''||v==null);
 const cv=x=>t==='n'?+x:String(x==null?'':x).trim().toLowerCase(),a=cv(v),L_=String(ex||'').split(',').map(x=>cv(x)),b=L_[0];
 const like=()=>{const pat=String(ex||'').trim().toLowerCase();if(!pat.includes('%'))return String(v).toLowerCase().includes(pat);return new RegExp('^'+pat.split('%').map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$').test(String(v).toLowerCase())};
 switch(op){case '=':return a===b;case '<>':return a!==b;case '>':return a>b;case '>=':return a>=b;case '<':return a<b;case '<=':return a<=b;case 'in':return L_.includes(a);case 'not in':return !L_.includes(a);case 'like':return like();case 'not like':return !like();case 'between':return a>=L_[0]&&a<=L_[1];case 'not between':return !(a>=L_[0]&&a<=L_[1])}return true}
function seBuckets(P){const r=Math.max(1,+P.irange||1),B_=[];let lo=+P.imin||0;for(let i=0;i<Math.max(1,+P.icount||1)&&lo<=(+P.imax);i++){const hi=Math.min(lo+r-1,+P.imax);B_.push([lo,hi]);lo+=r}return B_}
function seBucketOf(B_,v){const b=B_.find(x=>v>=x[0]&&v<=x[1]);return b?b[0]+'–'+b[1]:null}
function seRun(P){const d=P.useAsat?P.asat:TODAY,A=SEA.filter(a=>P.attrs[a[0]]),outs=SEA.filter(a=>(P.attrs[a[0]]||{}).out);
 let R=EMP().filter(e=>{const st=statusAt(e,d);if(st==='Not Joined')return false;if(P.look==='Active'&&st!=='Active')return false;if(P.look==='Terminated'&&st!=='Inactive')return false;
  if(P.eid&&!e.nik.includes(P.eid))return false;if(P.enm&&!e.nama.toLowerCase().includes(P.enm.toLowerCase()))return false;
  return A.every(a=>{const c=P.attrs[a[0]];return seMatch(seVal(e,a[0],d),c.op,c.ex,a[2])})});
 const B_=P.intv?seBuckets(P):null,iname=P.intv?(SEINT.find(x=>x[0]===P.ia)||SEINT[0])[1]:'';
 if(B_)R=R.filter(e=>seBucketOf(B_,seVal(e,P.ia,d))!=null);
 const rowOf_=e=>{const o={__nik:e.nik};outs.forEach(a=>o[a[0]]=seVal(e,a[0],d));if(B_)o.__int=seBucketOf(B_,seVal(e,P.ia,d));return o};
 if(P.mode==='Head Count'){const gk=outs.filter(a=>!['nik','nama','email_kantor','no_telp_1','tanggal_lahir'].includes(a[0])),M={};
  R.forEach(e=>{const o=rowOf_(e),key=gk.map(a=>o[a[0]]).concat(B_?[o.__int]:[]).join('¦');(M[key]=M[key]||Object.assign({__n:0},o)).__n++});
  const cols=gk.map(a=>[a[0],a[1],a[2]]).concat(B_?[['__int',iname+' interval']]:[]).concat([['__n','Head Count','n']]);
  let rows=Object.values(M);if(B_){const ord=B_.map(b=>b[0]+'–'+b[1]);rows.sort((x,y)=>gk.map(a=>String(x[a[0]])).join().localeCompare(gk.map(a=>String(y[a[0]])).join())||ord.indexOf(x.__int)-ord.indexOf(y.__int))}else rows.sort((x,y)=>y.__n-x.__n);
  return {cols,rows,total:R.length,B_,gk,iname}}
 return {cols:outs.map(a=>[a[0],a[1],a[2]]).concat(B_?[['__int',iname+' interval']]:[]),rows:R.map(rowOf_),total:R.length,B_,gk:outs.filter(a=>!['nik','nama'].includes(a[0])),iname}}
const seFmt=(c,v)=>c[2]==='d'?esc(dfmt(v)):c[0]==='upah'?esc(rp(v)):c[0]==='status'?chipFor(v):esc(v);
function seSql(P){const d=P.useAsat?P.asat:TODAY,outs=SEA.filter(a=>(P.attrs[a[0]]||{}).out),W=[],q=v=>"'"+String(v).replace(/'/g,"''")+"'";
 if(P.look==='Active')W.push("status_as_at("+q(d)+") = 'ACTIVE'");if(P.look==='Terminated')W.push("status_as_at("+q(d)+") = 'TERMINATED'");
 if(P.eid)W.push('employee_id LIKE '+q('%'+P.eid+'%'));if(P.enm)W.push('UPPER(employee_name) LIKE '+q('%'+P.enm.toUpperCase()+'%'));
 SEA.forEach(a=>{const c=P.attrs[a[0]];if(!c||!c.op||c.op==='all')return;const col=a[0],L_=String(c.ex||'').split(',').map(x=>x.trim());
  W.push(['is null','is not null'].includes(c.op)?col+' '+c.op.toUpperCase():['in','not in'].includes(c.op)?col+' '+c.op.toUpperCase()+' ('+L_.map(q).join(', ')+')':['between','not between'].includes(c.op)?col+' '+c.op.toUpperCase()+' '+q(L_[0])+' AND '+q(L_[1]||''):col+' '+c.op.toUpperCase()+' '+q(c.ex||''))});
 const sel=P.mode==='Head Count'?outs.filter(a=>!['nik','nama'].includes(a[0])).map(a=>a[0]).concat(P.intv?['interval_'+P.ia]:[]):outs.map(a=>a[0]).concat(P.intv?['interval_'+P.ia]:[]);
 return 'SELECT '+(sel.join(',\n       ')||'*')+(P.mode==='Head Count'?',\n       COUNT(*) AS head_count':'')+'\n  FROM v_employee_data_center'+(W.length?'\n WHERE '+W.join('\n   AND '):'')+(P.intv?'\n   AND '+P.ia+' BETWEEN '+P.imin+' AND '+P.imax+'  -- interval '+P.irange+' x '+P.icount:'')+(P.mode==='Head Count'&&sel.length?'\n GROUP BY '+sel.join(', '):'')+'\n ORDER BY 1;'}
V.semp=route=>{const P=pst(route);seInit(P);
 if(P.prof){const e=empBy(P.prof.nik);return '<div class="row jb" style="margin-bottom:14px;flex-wrap:wrap;gap:10px"><button class="btn" data-act="seback">'+ic('left',16)+'Back to results</button>'+
  (P.prof.edit?'<div class="banner" style="padding:10px 14px;flex:1;min-width:260px">'+ic('edit',18)+'<span><b>Edit Data Center</b> — changes to '+esc(e?e.nama:'')+' are saved directly. Working information and salary are changed through their transaction menus.</span></div>':'<span class="chip">Data Center · view only</span>')+
  (P.prof.edit?'':B('Edit Data Center','seedit',{p:1,i:'edit',id:P.prof.nik}))+'</div>'+pdcProfile(route,P.prof.nik,P.prof.edit)}
 const res=seRun(P),T=DB.__tpl||[],nOut=SEA.filter(a=>(P.attrs[a[0]]||{}).out).length,nCri=SEA.filter(a=>(P.attrs[a[0]]||{}).op&&P.attrs[a[0]].op!=='all').length;
 const top='<div class="card sef"><div class="sef-g">'+
  '<label class="lbl"><span class="row" style="gap:6px"><input type="checkbox" data-chg="se" data-k="useAsat"'+(P.useAsat?' checked':'')+'>As at date</span><input type="date" data-chg="se" data-k="asat" value="'+esc(P.asat)+'"'+(P.useAsat?'':' disabled')+'></label>'+
  '<label class="lbl">Employee ID<input id="se_eid" data-chg="se" data-k="eid" value="'+esc(P.eid)+'" placeholder="Full or part of ID"></label>'+
  '<label class="lbl">Employee Name<input id="se_enm" data-chg="se" data-k="enm" value="'+esc(P.enm)+'" placeholder="Full or part of name"></label>'+
  '<label class="lbl">Look in<select data-chg="se" data-k="look">'+['All','Active','Terminated'].map(x=>'<option value="'+x+'"'+(P.look===x?' selected':'')+'>'+(x==='All'?'All Employees':x+' Employees')+'</option>').join('')+'</select></label>'+
  '<div class="lbl">Search for<div class="seg">'+['Employee','Head Count'].map(x=>'<button class="'+(P.mode===x?'on':'')+'" data-act="semode" data-id="'+x+'">'+x+'</button>').join('')+'</div></div></div>'+
  '<div class="sef-i"><label class="row small" style="gap:8px;font-weight:600"><input type="checkbox" data-chg="se" data-k="intv"'+(P.intv?' checked':'')+'>Group by interval</label>'+
  '<select data-chg="se" data-k="ia" aria-label="Interval attribute"'+(P.intv?'':' disabled')+'>'+SEINT.map(x=>'<option value="'+x[0]+'"'+(P.ia===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select>'+
  [['irange','Range'],['imin','Min'],['imax','Max'],['icount','Count']].map(x=>'<label class="row small" style="gap:6px">'+x[1]+'<input type="number" data-chg="se" data-k="'+x[0]+'" value="'+esc(P[x[0]])+'" style="width:72px"'+(P.intv?'':' disabled')+'></label>').join('')+
  '<span style="flex:1"></span>'+B('Reset','sereset')+B('Run Search','serun',{p:1,i:'srch'})+'</div></div>';
 const tabs='<div class="tabs" role="tablist" style="margin:18px 0 0">'+[['Search Option',nOut+' output · '+nCri+' criteria'],['Result',res.total],['Query','SQL']].map((x,i)=>'<button role="tab" aria-selected="'+(P.stab===i)+'" class="'+(P.stab===i?'on':'')+'" data-act="setab" data-id="'+i+'">'+x[0]+'<span class="n">'+x[1]+'</span></button>').join('')+'</div>';
 let body='';
 if(P.stab===0){body='<div class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><div class="row" style="gap:8px;flex-wrap:wrap"><b>Attributes</b><span class="mut small">Tick <b>Output</b> to show a column; set <b>Criteria</b> and <b>Expression</b> to filter. Lists use commas; <i>between</i> uses “min,max”; <i>like</i> accepts %.</span></div>'+
  '<div class="row" style="gap:8px;flex-wrap:wrap"><select id="se_tpl" aria-label="Report template"><option value="">Report template…</option>'+T.map((t,i)=>'<option value="'+i+'"'+(P.tpl===String(i)?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>'+B('Open','setplopen',{sm:1,i:'dl'})+B('Save as Template','setplsave',{sm:1,i:'check'})+B('Delete','setpldel',{sm:1,d:1,i:'trash'})+'</div></div>'+
  '<div class="tw"><table class="cmp"><thead><tr><th style="width:1%">Output</th><th>Attribute</th><th style="width:180px">Criteria</th><th>Expression</th><th style="width:1%"></th></tr></thead><tbody>'+SEA.map(a=>{const c=P.attrs[a[0]]||{},op=c.op||'all',noex=['all','is null','is not null'].includes(op);
   return '<tr'+(c.out||op!=='all'?' class="sel"':'')+'><td style="text-align:center"><input type="checkbox" aria-label="Output '+esc(a[1])+'" data-chg="sea" data-k="'+a[0]+'" data-f="out"'+(c.out?' checked':'')+'></td><td><b style="font-weight:600">'+esc(a[1])+'</b>'+(a[2]==='n'?' <span class="mut small">number</span>':a[2]==='d'?' <span class="mut small">date</span>':'')+'</td>'+
   '<td><select aria-label="Criteria '+esc(a[1])+'" data-chg="sea" data-k="'+a[0]+'" data-f="op" style="height:34px">'+SEOPS.map(o=>'<option'+(o===op?' selected':'')+'>'+o+'</option>').join('')+'</select></td>'+
   '<td><input aria-label="Expression '+esc(a[1])+'" data-chg="sea" data-k="'+a[0]+'" data-f="ex" value="'+esc(c.ex||'')+'" style="height:34px;width:100%"'+(noex?' disabled placeholder="—"':' placeholder="'+(a[2]==='d'?'YYYY-MM-DD':a[2]==='n'?'e.g. 5':'e.g. '+esc(String(seVal(EMP()[0],a[0],TODAY)).split(' ')[0]))+'"')+'></td>'+
   '<td>'+(c.out||op!=='all'?'<button class="icb" data-act="seclr" data-id="'+a[0]+'" aria-label="Clear '+esc(a[1])+'">'+ic('x',16)+'</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div></div>'}
 else if(P.stab===1){const cols=res.cols,piv=P.pivot&&res.gk.length;
  body='<div class="card" style="overflow:hidden;margin-top:16px"><div class="tbar"><div class="row" style="gap:10px"><b>'+(P.mode==='Head Count'?'Head Count':'Employees')+'</b><span class="chip">'+res.total+' employee(s)</span>'+(P.useAsat?'<span class="chip c-in">As at '+esc(dfmt(P.asat))+'</span>':'')+'</div><div class="row" style="gap:8px">'+
  (res.gk.length?'<div class="seg sm"><button class="'+(piv?'':'on')+'" data-act="sepiv" data-id="0">Table</button><button class="'+(piv?'on':'')+'" data-act="sepiv" data-id="1">Pivot</button></div>':'')+B('Save to Excel','seexp',{sm:1,i:'dl'})+'</div></div>';
  if(piv){const rk_=res.gk[0],ck=res.B_?['__int',res.iname+' interval']:res.gk[1]||null,E=seRun(Object.assign({},P,{mode:'Employee',attrs:Object.assign({},P.attrs,{[rk_[0]]:Object.assign({},P.attrs[rk_[0]],{out:1})}).valueOf()})).rows;
   const d=P.useAsat?P.asat:TODAY,src=EMP().filter(e=>E.some(x=>x.__nik===e.nik)),rv=e=>seVal(e,rk_[0],d),cv=e=>ck?(ck[0]==='__int'?seBucketOf(res.B_,seVal(e,P.ia,d)):seVal(e,ck[0],d)):'Total';
   const RV=[...new Set(src.map(rv))].sort(),CV=ck&&ck[0]==='__int'?res.B_.map(b=>b[0]+'–'+b[1]):[...new Set(src.map(cv))].sort();P._piv={rk:rk_,ck,RV,CV,src,rv,cv};
   body+='<div class="tw"><table class="piv"><thead><tr><th>'+esc(rk_[1])+(ck?' \\ '+esc(ck[1]):'')+'</th>'+CV.map(c=>'<th class="r">'+esc(c)+'</th>').join('')+'<th class="r">Total</th></tr></thead><tbody>'+
   RV.map(r=>{const rr=src.filter(e=>rv(e)===r);return '<tr><td><b style="font-weight:600">'+esc(r||'(blank)')+'</b></td>'+CV.map(c=>{const n=rr.filter(e=>cv(e)===c).length;return '<td class="r num"'+(n?' style="background:rgba(79,70,229,'+(0.06+Math.min(.5,n/Math.max(1,src.length)*2))+')"':'')+'>'+(n||'<span class="mut">·</span>')+'</td>'}).join('')+'<td class="r num"><b>'+rr.length+'</b></td></tr>'}).join('')+
   '<tr class="tot"><td><b>Total</b></td>'+CV.map(c=>'<td class="r num"><b>'+src.filter(e=>cv(e)===c).length+'</b></td>').join('')+'<td class="r num"><b>'+src.length+'</b></td></tr></tbody></table></div></div>'}
  else{const pgP=pst('/search_employee#res'),pz=pgSize('/search_employee#res'),pages=Math.max(1,Math.ceil(res.rows.length/pz));if(pgP.pg>pages)pgP.pg=pages;const s0=(pgP.pg-1)*pz;
   body+='<div class="tw"><table><thead><tr>'+cols.map(c=>'<th'+(c[2]==='n'?' class="r"':'')+'>'+esc(c[1])+'</th>').join('')+(P.mode==='Employee'?'<th style="width:1%">Data Center</th>':'')+'</tr></thead><tbody>'+
   (res.rows.length?res.rows.slice(s0,s0+pz).map(r=>'<tr>'+cols.map(c=>'<td'+(c[2]==='n'?' class="r num"':'')+'>'+(c[0]==='__n'?'<b>'+r.__n+'</b>':seFmt(c,r[c[0]]))+'</td>').join('')+(P.mode==='Employee'?'<td><div class="row" style="gap:6px">'+B('View','seview',{sm:1,i:'srch',id:r.__nik})+B('Edit','seedit',{sm:1,p:1,i:'edit',id:r.__nik})+'</div></td>':'')+'</tr>').join('')+(P.mode==='Head Count'?'<tr class="tot">'+cols.map((c,i)=>'<td'+(c[2]==='n'?' class="r num"':'')+'>'+(i===0?'<b>Total</b>':c[0]==='__n'?'<b>'+res.total+'</b>':'')+'</td>').join('')+'</tr>':''):'<tr><td colspan="'+(cols.length+1)+'" class="empty">No employee matches the search criteria.</td></tr>')+'</tbody></table></div>'+
   (res.rows.length>10?'<div class="pg"><span class="mut small row" style="gap:14px">'+pgSel('/search_employee#res')+'Showing '+(s0+1)+'–'+Math.min(s0+pz,res.rows.length)+' of '+res.rows.length+'</span><div class="pb">'+Array.from({length:pages},(_,i)=>'<button class="'+(pgP.pg===i+1?'on':'')+'" data-act="sepg" data-id="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div></div>':'')+'</div>'}}
 else body='<div class="card" style="margin-top:16px;overflow:hidden"><div class="tbar"><b>Generated query</b>'+B('Copy','secopy',{sm:1,i:'copy'})+'</div><pre class="sql" id="se_sql">'+esc(seSql(P))+'</pre><p class="mut small" style="padding:0 16px 16px;margin:0">Read-only. The query follows the options on the Search Option tab and is what the report engine runs.</p></div>';
 return ph('Search Employee','Search and analyse every employee attribute, build report templates, and open the Data Center to view or edit an employee.',B('Personal Data Center','goto',{i:'users',id:'/personal_data_center'}))+top+tabs+body};
L('/search_employee',{t:'semp',ti:'Search Employee'});

/* ---------- Temporary Employee (contract / probation due status) ---------- */
function tmpRows(P){const until=P.until||dAdd(TODAY,90);return activeEmps().filter(e=>typeMonths(e.kode_tipe_karyawan)>0&&e.kontrak_akhir).filter(e=>(!P.type||e.kode_tipe_karyawan===P.type)&&(!P.useUntil||e.kontrak_akhir<=until)&&(e.kontrak_ke||1)>=(+P.minc||0)&&(!P.minScore||(+e.eval_nilai||0)>=+P.minScore)).sort((a,b)=>a.kontrak_akhir.localeCompare(b.kontrak_akhir))}
V.temp=route=>{const P=pst(route);if(P.useUntil===undefined){P.useUntil=true;P.until=dAdd(TODAY,90)}const R=tmpRows(P),pgT=pager(route,R.length),all=activeEmps().filter(e=>typeMonths(e.kode_tipe_karyawan)>0),H=(DB.__ctr||[]).slice().reverse(),tab=P.tab||0;
 const od=all.filter(e=>e.kontrak_akhir<TODAY).length,d30=all.filter(e=>e.kontrak_akhir>=TODAY&&dDiff(TODAY,e.kontrak_akhir)<=30).length;
 const kpi=(l,v,s,c)=>'<div class="card kpi"><span class="mut small">'+l+'</span><b style="font-size:26px'+(c?';color:'+c:'')+'">'+v+'</b><span class="mut small">'+s+'</span></div>';
 let body;
 if(tab===0){body='<div class="card" style="overflow:hidden"><div class="tbar"><div class="pflt" style="padding:0;border:0">'+
  '<label><span>Employment Type</span><select data-chg="tmp" data-k="type"><option value="">All period types</option>'+refRows('/tipe_karyawan').filter(t=>+t.bulan>0).map(t=>'<option value="'+t.kode+'"'+(P.type===t.kode?' selected':'')+'>'+esc(t.nama)+' ('+t.bulan+' months)</option>').join('')+'</select></label>'+
  '<label><span class="row" style="gap:6px"><input type="checkbox" data-chg="tmp" data-k="useUntil"'+(P.useUntil?' checked':'')+'>Due date until</span><input type="date" data-chg="tmp" data-k="until" value="'+esc(P.until)+'"'+(P.useUntil?'':' disabled')+'></label>'+
  '<label><span>Min. contract count</span><input type="number" min="0" data-chg="tmp" data-k="minc" value="'+esc(P.minc||0)+'" style="width:90px"></label>'+
  '<label><span>Min. evaluation score</span><input type="number" min="0" max="100" data-chg="tmp" data-k="minScore" value="'+esc(P.minScore||0)+'" style="width:90px"></label></div><span class="chip">'+R.length+' employee(s)</span></div>'+
  '<div class="tw"><table><thead><tr><th>Employee</th><th>Job Title / Organization</th><th>Contract</th><th>Contract Period</th><th>Due Status</th><th>Last Evaluation</th><th style="width:1%">Action</th></tr></thead><tbody>'+
  (R.length?R.slice(pgT.s,pgT.s+pgT.n).map(e=>{const dl=dDiff(TODAY,e.kontrak_akhir);return '<tr><td><button class="lnk" data-act="openemp" data-id="'+e.nik+'">'+esc(e.nama)+'</button><br><span class="mut small">'+esc(e.nik)+'</span></td><td>'+esc(e.posisi)+'<br><span class="mut small">'+esc(e.department)+'</span></td><td>'+esc(e.tipe_karyawan)+'<br><span class="mut small">Contract #'+(e.kontrak_ke||1)+'</span></td><td>'+esc(dfmt(e.kontrak_awal))+' –<br><b style="font-weight:600">'+esc(dfmt(e.kontrak_akhir))+'</b></td>'+
   '<td>'+(dl<0?'<span class="chip c-ba">Overdue '+(-dl)+'d</span>':dl<=30?'<span class="chip c-wa">Due in '+dl+'d</span>':'<span class="chip c-ok">'+dl+' days left</span>')+'</td><td>'+(e.eval_nilai!=null&&e.eval_nilai!==''?'<b>'+esc(e.eval_nilai)+'</b> <span class="mut small">· '+esc(e.eval_rek||'')+'</span>':'<span class="mut small">Not evaluated</span>')+'</td>'+
   '<td><div style="display:grid;grid-template-columns:auto auto;gap:6px">'+B('Evaluate','tmpev',{sm:1,id:e.nik})+B('Extend','tmpext',{sm:1,id:e.nik})+B('Permanent','tmpperm',{sm:1,ok:1,id:e.nik})+B('End','tmpend',{sm:1,d:1,id:e.nik})+'</div></td></tr>'}).join(''):'<tr><td colspan="7" class="empty">No temporary employee matches the options.</td></tr>')+'</tbody></table></div>'+(R.length>pgT.n?pgT.html:'')+'</div>'}
 else body='<div class="card" style="overflow:hidden"><div class="tw"><table><thead><tr><th>Date</th><th>Employee</th><th>Action</th><th>Detail</th><th>By</th></tr></thead><tbody>'+(H.length?H.map(h=>'<tr><td>'+esc(dfmt(h.tgl))+'</td><td>'+esc(h.nama)+'<br><span class="mut small">'+esc(h.nik)+'</span></td><td>'+chipFor(h.aksi)+'</td><td style="white-space:normal">'+esc(h.det)+'</td><td>'+esc(h.by)+'</td></tr>').join(''):'<tr><td colspan="5" class="empty">No evaluation, extension, appointment or termination recorded yet.</td></tr>')+'</tbody></table></div></div>';
 return ph('Temporary Employee','Contract, probation and intern employees — evaluate, extend, make permanent or end the contract before the due date.')+
  '<div class="grid g4" style="margin-bottom:16px">'+kpi('Temporary employees',all.length,'with a contract period')+kpi('Overdue',od,'contract end passed',od?'var(--ba)':'')+kpi('Due in 30 days',d30,'action needed soon',d30?'var(--wa)':'')+kpi('Evaluated',all.filter(e=>e.eval_nilai!=null&&e.eval_nilai!=='').length,'have an evaluation score')+'</div>'+
  '<div class="tabs" style="margin-bottom:16px">'+['Employee Due Status','Evaluation & Contract History'].map((x,i)=>'<button class="'+(tab===i?'on':'')+'" aria-selected="'+(tab===i)+'" data-act="tab" data-r="'+route+'" data-id="'+i+'">'+x+'<span class="n">'+(i?H.length:R.length)+'</span></button>').join('')+'</div>'+body};
L('/temporary_employee',{t:'temp',ti:'Temporary Employee'});
function ctrLog(e,aksi,det){(DB.__ctr=DB.__ctr||[]).push({tgl:TODAY,nik:e.nik,nama:e.nama,aksi,det,by:meName()})}
function jobLog(e,tipe,ef){const X=pmX(e.nik);X.jobh.push({pcn:'PCN/2026/'+pad(900+X.jobh.length+(DB.__ctr||[]).length),tgl:TODAY,efektif:ef||TODAY,tipe,jab:e.posisi,lvl:e.tingkat_jabatan,org:e.department,lok:e.lokasi_fisik,etype:e.tipe_karyawan})}

/* ---------- generic form modal ---------- */
const _modalHtml=modalHtml;
modalHtml=function(){const M=S.modal;if(M.k!=='pmf')return _modalHtml();const E=M.err||{},V_=M.vals||{};
 const h='<h2 style="font-size:18px;font-weight:700" id="mdt">'+esc(M.t)+'</h2>'+(M.sub?'<p class="mut small" style="margin:6px 0 0">'+M.sub+'</p>':'')+'<form class="fg pmf" id="pmff" data-sub="pmf" novalidate style="margin-top:14px">'+pform(M.fs).map(f=>inp(f,V_[f.k],E[f.k])).join('')+'<button type="submit" hidden></button></form>';
 return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min('+(M.w||640)+'px,100%)"><div class="mh">'+h+'</div><div class="mf">'+B(M.no||'Cancel','mclose')+B(M.ok||'Save','pmfok',{p:!M.d,d:M.d,i:M.i||'check'})+'</div></div></div>'};
function pmfRead(){const M=S.modal,o={},E={};pform(M.fs).forEach(f=>{const el=document.getElementById('f_'+f.k);let v=el?String(el.value).trim():'';if(['num','money'].includes(f.type)&&v!=='')v=+v;o[f.k]=v;if(f.req&&v==='')E[f.k]=f.l+' is required'});return {o,E}}
const PMOK={};
SUB.pmf=()=>ACT.pmfok();

/* ---------- actions ---------- */
const pmProfRoute=()=>S.v==='/search_employee'?'/search_employee':'/personal_data_center';
const pmProfNik=r=>r==='/search_employee'?(pst(r).prof||{}).nik:pst(r).nik;
Object.assign(ACT,{
 openemp:id=>{const P=pst('/personal_data_center');P.nik=id;P.q='';if(empBy(id)&&!pdcList(P).some(e=>e.nik===id))P.pf={};S.drawer=null;S.modal=null;go('/personal_data_center')},
 pdcnav:(id,b)=>{const P=pst(b.dataset.r);P.nik=id;P.q='';P.row=0;render()},
 pdcstep:(id,b)=>{const P=pst(b.dataset.r),L_=pdcList(P),i=L_.findIndex(e=>e.nik===P.nik)+(+id);if(L_[i]){P.nik=L_[i].nik;P.row=0}render()},
 pdcfclr:(id,b)=>{pst(b.dataset.r).pf={};render()},
 pdcgrp:(id,b)=>{const P=pst(b.dataset.r);P.grp=id;P.sec=null;P.row=0;P.sopt='All';render()},
 pdcsec:(id,b)=>{const P=pst(b.dataset.r);P.sec=id;P.row=0;P.sopt='All';render()},
 pdcrow:(id,b)=>{pst(b.dataset.r).row=+id;render()},
 pdcopt:(id,b)=>{const P=pst(b.dataset.r);P.sopt=id;P.row=0;render()},
 pdcpers:id=>{const e=empBy(id);if(e)openDrawer('/personal_data_center',e.id,{edit:true})},
 pdcadd:(id,b)=>{const r=b.dataset.r,s=secById(id);openModal({k:'pmf',t:'Add '+s.l,sub:esc(empName(pmProfNik(r))),fs:s.f,act:'pdcrec',ctx:{r,sid:id,idx:null},vals:{},w:760})},
 pdcedit2:(id,b)=>{const r=b.dataset.r,sec=pmCurSec(r);const R=secRows(sec,pmProfNik(r));openModal({k:'pmf',t:'Edit '+sec.l,sub:esc(empName(pmProfNik(r))),fs:sec.f,act:'pdcrec',ctx:{r,sid:sec.id,idx:+id},vals:Object.assign({},R[+id]),w:760})},
 pdcdel:(id,b)=>{const r=b.dataset.r,s=pmCurSec(r);openModal({k:'confirm',t:'Delete '+esc(s.l)+' record?',b:'This record will be removed from the employee Data Center.',ok:'Delete',act:'pdcdelok',d:1,i:'trash',id,r})},
 pdcdelok:(id,b)=>{const r=b.dataset.r,P=pst(r),s=pmCurSec(r),nik=pmProfNik(r),X=pmX(nik),R=secRows(s,nik),row=R[+id];X[s.id]=X[s.id].filter(x=>x!==row);P.row=0;S.modal=null;save();render();toast(s.l+' record deleted.')},
 pdcexp:id=>{const e=empBy(id);if(!e)return;const rows=[];SEC.forEach(s=>{if(s.id==='personal'){[['Employee ID',e.nik],['Name',e.nama],['Job Title',e.posisi],['Organization',e.department],['Job Level',e.tingkat_jabatan],['Employment Type',e.tipe_karyawan],['Location',e.lokasi_fisik],['Join Date',e.tanggal_bergabung],['Birth Date',e.tanggal_lahir],['Gender',e.jenis_kelamin],['Religion',e.agama],['Marital Status',e.status_pernikahan]].forEach(x=>rows.push(['Personal Data',x[0],x[1]]));return}if(!s.F)return;secRows(s,e.nik).forEach((r,i)=>rows.push([s.l+' #'+(i+1),s.G.map(f=>f.l).join(' / '),s.G.map(f=>r[f.k]).join(' / ')]))});offerCsv('Data Center '+e.nik,toCsv(['Section','Field','Value'],rows))},
 pmfok:()=>{const M=S.modal,{o,E}=pmfRead();if(PMOK[M.act+'_v'])Object.assign(E,PMOK[M.act+'_v'](o,M));if(Object.keys(E).length){M.err=E;M.vals=o;render();return}PMOK[M.act](o,M)},
 /* search employee */
 semode:id=>{pst('/search_employee').mode=id;render()},
 setab:id=>{pst('/search_employee').stab=+id;render()},
 serun:()=>{const P=pst('/search_employee');['eid','enm'].forEach(k=>{const el=$('#se_'+k);if(el)P[k]=el.value.trim()});P.stab=1;pst('/search_employee#res').pg=1;render()},
 sereset:()=>{const P=pst('/search_employee');delete P.attrs;P.tpl='';P.pivot=false;seInit(P);render();toast('Search options reset to default.')},
 seclr:id=>{delete pst('/search_employee').attrs[id];render()},
 sepg:id=>{pst('/search_employee#res').pg=+id;render()},
 sepiv:id=>{pst('/search_employee').pivot=id==='1';render()},
 seview:id=>{const P=pst('/search_employee');P.prof={nik:id,edit:false};P.grp=null;P.sec=null;P.row=0;render();window.scrollTo(0,0)},
 seedit:id=>{const P=pst('/search_employee');P.prof={nik:id,edit:true};if(!P.grp){P.sec=null;P.row=0}render();window.scrollTo(0,0)},
 seback:()=>{pst('/search_employee').prof=null;render()},
 secopy:()=>{const t=($('#se_sql')||{}).textContent||'';try{navigator.clipboard.writeText(t).then(()=>toast('Query copied.'),()=>toast('Copy is not available here.'))}catch(e){toast('Copy is not available here.')}},
 seexp:()=>{const P=pst('/search_employee'),res=seRun(P);if(P.pivot&&P._piv){const X=P._piv;offerCsv('Search Employee pivot',toCsv([X.rk[1]].concat(X.CV,['Total']),X.RV.map(r=>{const rr=X.src.filter(e=>X.rv(e)===r);return [r].concat(X.CV.map(c=>rr.filter(e=>X.cv(e)===c).length),[rr.length])})));return}
  offerCsv(((x=>x&&x.value!==''?x.options[x.selectedIndex].text:'')(document.querySelector('select[aria-label="Report template"]'))||'Search Employee result'),toCsv(res.cols.map(c=>c[1]),res.rows.map(r=>res.cols.map(c=>c[0]==='__n'?r.__n:r[c[0]]))))},
 setplopen:()=>{const P=pst('/search_employee'),i=($('#se_tpl')||{}).value;if(i===''||i==null){toast('Choose a report template first.');return}const t=DB.__tpl[+i];delete P.attrs;seInit(P);Object.assign(P,JSON.parse(JSON.stringify(t.cfg)),{tpl:String(i)});render();toast('Template “'+t.name+'” opened.')},
 setplsave:()=>openModal({k:'pmf',t:'Save Report Template',sub:'Saves outputs, criteria and interval. Data-access filters follow each user’s access rights and are not saved.',fs:'Report Name*#name|Alias Name#alias|Report Group*#group:sel=Personnel,Payroll,Recruitment,Management',vals:{group:'Personnel'},act:'setpl'}),
 setpldel:()=>{const i=($('#se_tpl')||{}).value;if(i===''||i==null){toast('Choose a report template to delete.');return}openModal({k:'confirm',t:'Delete report template?',b:'Template “'+esc(DB.__tpl[+i].name)+'” will be deleted.',ok:'Delete',act:'setpldelok',d:1,i:'trash',id:i})},
 setpldelok:id=>{const n=DB.__tpl[+id].name;DB.__tpl.splice(+id,1);pst('/search_employee').tpl='';S.modal=null;save();render();toast('Template “'+n+'” deleted.')},
 /* temporary employee */
 tmpev:id=>{const e=empBy(id);openModal({k:'pmf',t:'Evaluate — '+e.nama,sub:esc(e.tipe_karyawan+' · contract #'+(e.kontrak_ke||1)+' · ends '+dfmt(e.kontrak_akhir)),fs:'Evaluation Date*#tgl:date|Score (0–100)*#nilai:num|Recommendation*#rek:sel=Extend Contract,Permanent Appointment,End Contract|Evaluator#by|Notes#ket:area',vals:{tgl:TODAY,by:meName()},act:'tmpev',ctx:{nik:id}})},
 tmpext:id=>{const e=empBy(id),m=typeMonths(e.kode_tipe_karyawan)||12;openModal({k:'pmf',t:'Extend Contract — '+e.nama,sub:'Current contract ends '+esc(dfmt(e.kontrak_akhir))+'. The new contract starts the next day.',fs:'Extension (months)*#bulan:num|New End Date (auto if empty)#akhir:date|Notes#ket:area',vals:{bulan:m},act:'tmpext',ctx:{nik:id}})},
 tmpperm:id=>{const e=empBy(id);openModal({k:'pmf',t:'Permanent Appointment — '+e.nama,sub:'Employment type changes to Permanent and is recorded in Job History.',fs:'Effective Date*#tgl:date|Notes#ket:area',vals:{tgl:dAdd(e.kontrak_akhir,1)},act:'tmpperm',ctx:{nik:id},ok:'Make Permanent'})},
 tmpend:id=>{const e=empBy(id);openModal({k:'pmf',t:'End Contract — '+e.nama,sub:'A termination request (End of Contract) is created in Employee Termination for approval.',fs:'Termination Date*#tgl:date|Notes#ket:area',vals:{tgl:e.kontrak_akhir},act:'tmpend',ctx:{nik:id},ok:'Create Termination',d:1,i:'x'})}
});
PMOK.pdcrec=(o,M)=>{const c=M.ctx,s=secById(c.sid),X=pmX(pmProfNik(c.r));if(c.idx==null){X[s.id].push(o);pst(c.r).row=X[s.id].length-1}else{const row=secRows(s,pmProfNik(c.r))[c.idx];Object.assign(row,o)}S.modal=null;save();render();toast(s.l+' saved.')};
PMOK.setpl=(o)=>{const P=pst('/search_employee'),cfg={};['mode','look','intv','ia','irange','imin','imax','icount','useAsat','asat','eid','enm'].forEach(k=>cfg[k]=P[k]);cfg.attrs=JSON.parse(JSON.stringify(P.attrs));DB.__tpl=DB.__tpl||[];DB.__tpl.push({name:o.name,alias:o.alias,group:o.group,cfg});P.tpl=String(DB.__tpl.length-1);S.modal=null;save();render();toast('Template “'+o.name+'” saved.')};
PMOK.setpl_v=o=>(DB.__tpl||[]).some(t=>t.name.toLowerCase()===String(o.name).toLowerCase())?{name:'A template with this name already exists'}:{};
PMOK.tmpev_v=o=>o.nilai!==''&&(o.nilai<0||o.nilai>100)?{nilai:'Score must be between 0 and 100'}:{};
PMOK.tmpev=(o,M)=>{const e=empBy(M.ctx.nik);e.eval_nilai=o.nilai;e.eval_rek=o.rek;ctrLog(e,'Evaluated','Score '+o.nilai+' — '+o.rek+(o.ket?'. '+o.ket:''));S.modal=null;save();render();toast('Evaluation for '+e.nama+' saved.')};
PMOK.tmpext_v=o=>!(o.bulan>0)?{bulan:'Enter the number of months'}:{};
PMOK.tmpext=(o,M)=>{const e=empBy(M.ctx.nik),st=dAdd(e.kontrak_akhir,1),end=o.akhir||contractEndOf(st,o.bulan);e.kontrak_awal=st;e.kontrak_akhir=end;e.kontrak_ke=(e.kontrak_ke||1)+1;e.eval_nilai='';e.eval_rek='';ctrLog(e,'Extended','Contract #'+e.kontrak_ke+': '+dfmt(st)+' – '+dfmt(end)+(o.ket?'. '+o.ket:''));jobLog(e,'Contract Extension',st);S.modal=null;save();render();toast(e.nama+' extended until '+dfmt(end)+'.')};
PMOK.tmpperm=(o,M)=>{const e=empBy(M.ctx.nik);e.kode_tipe_karyawan=MAPC('/tipe_karyawan','PKWTT');e.tipe_karyawan=nmOf('/tipe_karyawan',e.kode_tipe_karyawan)||'Permanent';e.kontrak_awal='';e.kontrak_akhir='';e.updated_at=nowS();ctrLog(e,'Permanent','Permanent as of '+dfmt(o.tgl)+(o.ket?'. '+o.ket:''));jobLog(e,'Permanent Appointment',o.tgl);S.modal=null;save();render();toast(e.nama+' is now a permanent employee.')};
PMOK.tmpend=(o,M)=>{const e=empBy(M.ctx.nik);addRow('/employee_termination',{nik:e.nik,nama_lengkap:e.nama,tanggal_efektif:o.tgl,kode_terminasi:'HK',nama_terminasi:'End of Contract',proporsional_payroll:'Yes',status:'Open',deskripsi:o.ket||'Contract not extended',created_at:nowS(),created_by:meName(),updated_at:''});ctrLog(e,'End Contract','Termination request created, effective '+dfmt(o.tgl));S.modal=null;save();render();toast('Termination request for '+e.nama+' created in Employee Termination.')};

Object.assign(CHG,{
 pdcf:el=>{const P=pst(el.dataset.r);P.pf=P.pf||{};P.pf[el.dataset.k]=el.value;P.row=0},
 se:el=>{const P=pst('/search_employee');P[el.dataset.k]=el.type==='checkbox'?el.checked:el.value},
 sea:el=>{const P=pst('/search_employee'),k=el.dataset.k,c=P.attrs[k]=P.attrs[k]||{};c[el.dataset.f]=el.type==='checkbox'?el.checked:el.value;if(el.dataset.f==='op'&&['all','is null','is not null'].includes(el.value))c.ex='';if(!c.out&&(!c.op||c.op==='all'))delete P.attrs[k]},
 tmp:el=>{const P=pst('/temporary_employee');P[el.dataset.k]=el.type==='checkbox'?el.checked:el.value}});
document.addEventListener('input',e=>{const el=e.target;if(el.id==='pdcq'){pst(el.dataset.r).q=el.value;render()}});

/* ---------- forms: Working Information panel + contract period rules ---------- */
/* Job Level: the code only (UAT 13-12-2026, Loan Working Information; the name of a level is its code, and it was empty while the list was not loaded) */
function wipHtml(nik,title){const e=empBy(nik);if(!e)return '';const it=(l,v)=>'<div><span>'+l+'</span><b>'+esc(v||'—')+'</b></div>';
 return '<div class="wip full" aria-live="polite"><div class="wip-h">'+ic('brief',16)+(title||'Working Information')+'<span class="mut small" style="font-weight:500">· '+esc(e.nama)+'</span></div><div class="wip-g">'+it('Company',e.nama_perusahaan)+it('Join Date',dfmt(e.tanggal_bergabung))+it('Termination Date',e.tanggal_resign?dfmt(e.tanggal_resign):'')+(e.tanggal_resign||e.terminasi?it('Termination Reason',e.terminasi||e.kode_terminasi):'')+it('Job Title',e.posisi)+it('Job Level',e.kode_tingkat_jabatan||e.tingkat_jabatan)+it('Organization',e.department)+it('Work Location',e.lokasi_fisik)+it('Payroll Location',e.lokasi_payroll)+it('Employment Type',e.tipe_karyawan)+it('Service Period',svcTxt(e.tanggal_bergabung))+'</div></div>'}
const drawerCur=()=>{const D=S.drawer;if(!D)return {};return D.vals||(D.id?rowOf(D.r,D.id):null)||{}};
const _inp=inp;
inp=function(f,v,err){const D=S.drawer;
 if(D&&D.r==='/new_employee'&&!S.modal&&(f.k==='kontrak_awal'||f.k==='tanggal_akhir')){const cur=drawerCur(),m=typeMonths(cur.kode_tipe_karyawan);if(!m)return f.k==='kontrak_awal'?'<div class="lbl hint"><span>Contract Period</span><div class="mut small" style="font-weight:400;padding-top:10px">'+(cur.kode_tipe_karyawan?'Not required — this employment type has no period.':'Shown when the selected employee type has a contract period.')+'</div></div>':'';
  f=Object.assign({},f,{req:true});if(f.k==='tanggal_akhir'&&!v&&cur.kontrak_awal)v=contractEndOf(cur.kontrak_awal,m);
  return _inp(f,v,err).replace('</span>','</span>'.concat(f.k==='kontrak_awal'?'':' <small class="mut" style="font-weight:500">('+m+' months)</small>'))}
 let h=_inp(f,v,err);if(f.type==='emp'&&v&&!S.modal)h+=wipHtml(v,D&&D.r==='/employee_movement'?'Present Status':'Working Information');return h};
const DYN_K=['kode_tipe_karyawan','kontrak_awal'];
document.addEventListener('change',e=>{const el=e.target;if(!S.drawer||!el.closest||!el.closest('#frm'))return;const c=CFG[S.drawer.r],f=(c.F||[]).find(x=>x.k===el.name);if(!f)return;if(f.type==='emp'||DYN_K.includes(f.k)){const st=S.drawer.vals&&S.drawer.vals.__status;S.drawer.vals=readForm();if(st&&!S.drawer.vals.__status)S.drawer.vals.__status=st;render();const n=document.getElementById('f_'+f.k);n&&n.focus()}});
const _validate=validate;
validate=function(route,vals,id){const E=_validate(route,vals,id);
 if(route==='/new_employee'){const m=typeMonths(vals.kode_tipe_karyawan);if(!m){delete E.kontrak_awal;delete E.tanggal_akhir;vals.kontrak_awal='';vals.tanggal_akhir=''}else{if(!vals.tanggal_akhir&&vals.kontrak_awal)vals.tanggal_akhir=contractEndOf(vals.kontrak_awal,m);if(!vals.kontrak_awal)E.kontrak_awal='Start Contract is required';if(!vals.tanggal_akhir)E.tanggal_akhir='End Contract is required';else if(vals.kontrak_awal&&vals.tanggal_akhir<vals.kontrak_awal)E.tanggal_akhir='End Contract must be after Start Contract'}}
 if(route==='/employee_movement'){if(!['after','after_department','after_level','after_type','after_location','after_payroll_location'].some(k=>vals[k]))E.after='Fill at least one proposed change';const e=empBy(vals.nik);if(e&&vals.after&&vals.after===e.kode_posisi&&!['after_department','after_level','after_type','after_location'].some(k=>vals[k]))E.after='Proposed job title is the same as the present one'}
 return E};

/* ---------- workflow hooks ---------- */
(function(){const c=CFG['/new_employee'],orig=c.onApprove;c.onApprove=r=>{const msg=orig(r),e=EMP()[0];if(e){pmEnrich(e,EMP().length);Object.assign(e,{golongan_darah:r.golongan_darah||e.golongan_darah,tenaga_asing:r.tenaga_asing||'No',homebase:(refFind('/lokasi',r.homebase)||{}).nama||e.lokasi_fisik,cost_center:r.kode_department+'-'+r.kode_lokasi_fisik});
  if(typeMonths(r.kode_tipe_karyawan)){e.kontrak_awal=r.kontrak_awal||r.tanggal_bergabung;e.kontrak_akhir=r.tanggal_akhir||contractEndOf(e.kontrak_awal,typeMonths(r.kode_tipe_karyawan));e.kontrak_ke=1}else{e.kontrak_awal='';e.kontrak_akhir=''}}return msg}})();
CFG['/employee_movement'].onApprove=r=>{const e=empBy(r.nik);if(!e)return;const before=e.posisi+' / '+e.department+' / '+e.tingkat_jabatan,g=(rt,k)=>(refFind(rt,k)||{}).nama;
 if(r.after){const p=refFind('/posisi',r.after),pp=POS.find(x=>x[0]===r.after);if(p){e.kode_posisi=r.after;e.posisi=p.nama;if(pp&&!r.after_department){e.kode_department=pp[2];e.department=DEPN[pp[2]]||g('/department',pp[2])}if(pp&&!r.after_level){e.kode_tingkat_jabatan=pp[3];e.tingkat_jabatan=LV[pp[3]]}}}
 if(r.after_department&&g('/department',r.after_department)){e.kode_department=r.after_department;e.department=g('/department',r.after_department)}
 if(r.after_level&&g('/tingkat_jabatan',r.after_level)){e.kode_tingkat_jabatan=r.after_level;e.tingkat_jabatan=g('/tingkat_jabatan',r.after_level)}
 if(r.after_type&&g('/tipe_karyawan',r.after_type)){e.kode_tipe_karyawan=r.after_type;e.tipe_karyawan=g('/tipe_karyawan',r.after_type);const m=typeMonths(r.after_type);if(m){e.kontrak_awal=r.tanggal_efektif;e.kontrak_akhir=contractEndOf(r.tanggal_efektif,m);e.kontrak_ke=1}else{e.kontrak_awal='';e.kontrak_akhir=''}}
 if(r.after_location&&g('/lokasi',r.after_location)){e.kode_lokasi_fisik=r.after_location;e.lokasi_fisik=g('/lokasi',r.after_location)}
 if(r.after_payroll_location&&g('/lokasi',r.after_payroll_location))e.kode_lokasi_payroll=r.after_payroll_location;
 /* the cost center has its own code: a PCN does not change it */
 e.updated_at=nowS();
 const X=pmX(e.nik);X.jobh.push({pcn:'PCN/2026/'+pad(r.id),tgl:String(r.created_at||TODAY).slice(0,10),efektif:r.tanggal_efektif,tipe:r.tipe_pcn,jab:e.posisi,lvl:e.tingkat_jabatan,org:e.department,lok:e.lokasi_fisik,etype:e.tipe_karyawan});
 diary(e,'Personnel Change (PCN)',before,e.posisi+' / '+e.department+' / '+e.tingkat_jabatan,r.tipe_pcn);return e.nama+' — PCN posted. Job History updated.'};

/* Award Entry: choosing the Award Type fills Award Received from that type, unless the user typed another one (QA, 08-12-2026).
 * Before, Award Received stayed empty in the form and was only filled when saved in the prototype. */
document.addEventListener('change',e=>{const t=e.target;if(!t||t.name!=='kode_award'||!S.drawer||S.drawer.r!=='/award_entry')return;
 const h=document.getElementsByName('hadiah')[0];if(!h)return;const ty=refFind('/award_type',t.value),v=(ty&&ty.hadiah)||'';
 if(!h.value||h.value===h.dataset.auto){h.value=v;h.dataset.auto=v;h.dispatchEvent(new Event('input',{bubbles:true}))}},true);
