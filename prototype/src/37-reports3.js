/* ===== 37 · Reports module: Report Center grouped by category, payroll / tax / BPJS / loan recaps, Facecard.
   Everything the reports need is set in the UI: Report Settings (letterhead, memo text, facecard, BPJS Kesehatan lag, currency),
   Report Category (business group + region + job level group), Report Signatory, Company › Report Region,
   Salary Component Group › Payroll Report Column (Upah / Non Upah). ===== */

/* ---------- small helpers ---------- */
const prevP=p=>{let y=+p.slice(0,4),m=+p.slice(5,7)-1;if(!m){y--;m=12}return y+'-'+pad(m,2)};
const nextP=p=>{let y=+p.slice(0,4),m=+p.slice(5,7)+1;if(m>12){y++;m=1}return y+'-'+pad(m,2)};
const addMon=(p,n)=>{let r=p;for(let i=0;i<Math.abs(n);i++)r=n>0?nextP(r):prevP(r);return r};
const perShort=p=>MONTHS_EN[+p.slice(5,7)-1].slice(0,3)+'-'+p.slice(2,4);
const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dMon=d=>d?String(+d.slice(8,10)).padStart(2,'0')+' '+MON3[+d.slice(5,7)-1]+' '+d.slice(0,4):'';
const dMonY2=d=>d?String(+d.slice(8,10)).padStart(2,'0')+' '+MON3[+d.slice(5,7)-1]+' '+d.slice(2,4):'';
const dDash=d=>d?String(+d.slice(8,10)).padStart(2,'0')+'-'+MON3[+d.slice(5,7)-1]+'-'+d.slice(0,4):'';
function ymDiff(a,b){if(!a)return {y:0,m:0};const A=new Date(a+'T00:00:00'),B=new Date((b||TODAY)+'T00:00:00');let m=(B.getFullYear()-A.getFullYear())*12+(B.getMonth()-A.getMonth());if(B.getDate()<A.getDate())m--;m=Math.max(0,m);return {y:Math.floor(m/12),m:m%12}}
const ymStr=o=>pad(o.y,2)+' Years '+pad(o.m,2)+' Months';
const allPers37=()=>{const s=new Set((DB.payruns||[]).filter(r=>r.rows.some(x=>x.is_posted==='Yes')).map(r=>r.period));if(!s.size)s.add(TODAY.slice(0,7));return [...s].sort().reverse()};
function runRows37(p){const out=[];(DB.payruns||[]).forEach(r=>{if(r.period!==p)return;r.rows.forEach(x=>{if(x.is_posted==='Yes'&&x.calc)out.push(x)})});return out}
const coOf37=x=>x.kode_perusahaan||payEmp(x).kode_perusahaan||'';
const coRow=k=>refFind('/perusahaan',k)||{};
/* region = location group of the employees' payroll location (majority in a report row) */
const regCode=x=>{const e=payEmp(x),l=refFind('/lokasi',x.kode_lokasi_payroll||e.kode_lokasi_payroll);return l&&l.kode_lokasi_grup||''};
const rgAdd=(o,x)=>{const c=regCode(x);(o.rg||(o.rg={}))[c]=(o.rg[c]||0)+1};
const rgName=o=>{const m=(o&&o.rg)||{},k=Object.keys(m).sort((a,b)=>m[b]-m[a])[0];const r=k?refFind('/lokasi_group',k):null;return r?r.nama:(k||'')};
const rptSet=()=>pol('rpt');

/* ---------- BPJS TK split per programme (rates from the BPJS TK template, same as the payroll engine) ---------- */
function tkParts(c){const tk=actv('/bpjs_tk')[0]||{jht_p:3.7,jht_tk:2,jp_p:2,jp_tk:1,jkk:.24,jk:.3,maks_gaji_jp:10547400};const g=+c.gross||+c.basic||0,jb=Math.min(g,+tk.maks_gaji_jp||g);
 const jkk=Math.round(g*(+tk.jkk||0)/100),jkm=Math.round(g*(+tk.jk||0)/100),jhtC=Math.round(g*(+tk.jht_p||0)/100),jhtE=Math.round(g*(+tk.jht_tk||0)/100);
 const tkC=c.tkC!=null?+c.tkC:jkk+jkm+jhtC+Math.round(jb*(+tk.jp_p||0)/100),tkE=c.tkE!=null?+c.tkE:jhtE+Math.round(jb*(+tk.jp_tk||0)/100);
 return {jkk,jkm,jhtC,jhtE,jpC:Math.max(0,tkC-jkk-jkm-jhtC),jpE:Math.max(0,tkE-jhtE),tkC,tkE}}

/* payroll lines: component codes from the payroll data, BPJS rates from the templates, deductions counted once */
const compByName=(n,ded)=>{const R=refRows('/komponen_gaji'),s=String(n||'').toLowerCase();const k=R.find(x=>String(x.nama).toLowerCase()===s&&(ded?x.iod==='Deduction':x.iod!=='Deduction'));return k?k.kode:''};
/* the loan lines as the slip has them (PayrollService::loanLines): one line per loan item (D01, D02, ...) when the parts add up to the loan, else all in D01; a loan paid from the THR in D01 */
const loanLines37=c=>{const L=c.loans&&typeof c.loans==='object'?Object.entries(c.loans):[],loan=+c.loan||0,thr=+c.thrLoan||0,ln=(k,v)=>({code:k,nama:kgName(k,k==='D01'?'Pinjaman Perusahaan':k),amt:+v||0});
 if(!L.length||Math.round((L.reduce((s,[,v])=>s+(+v||0),0)-loan)*100))return [ln('D01',loan+thr)];return L.map(([k,v])=>ln(k,v)).concat(thr?[ln('D01',thr)]:[])};
payLines=function(x){const c=x.calc||{},gross=+c.gross||(+c.basic||+x.upah||0),t=tkParts(Object.assign({},c,{gross})),jkk=t.jkk+t.jkm;
 /* Income or Deduction from the salary item master (iod); only an item without a master goes by its sign (a zero D98 was shown as income) */
 const comps=(c.comp||[]).map(a=>{const m=a[2]&&refFind('/komponen_gaji',a[2]),neg=m?m.iod==='Deduction':(+a[1]||0)<0,code=a[2]||compByName(a[0],neg)||(neg?'D99':compCode(a[0]));return {code,nama:kgName(code,a[0]),raw:a[0],amt:+a[1]||0,neg}});
 const inc=[{code:'I01',nama:kgName('I01','Basic Salary'),amt:+c.basic||0}].concat(comps.filter(l=>!l.neg),[{code:'I56',nama:kgName('I56','JKK JKM'),amt:jkk},{code:'I59',nama:kgName('I59','BPJS Company'),amt:+c.kesC||0}]);
 const ded=[{code:'D03',nama:kgName('D03','Jamsostek 2%'),amt:t.jhtE},{code:'D04',nama:kgName('D04','PPh-21'),amt:c.dt?0:+c.pph||0},{code:'D05',nama:kgName('D05','Pot. JKK JKM'),amt:jkk},{code:'D06',nama:kgName('D06','BPJS Employee'),amt:+c.kesE||0},{code:'D07',nama:kgName('D07','BPJS Company (Ded)'),amt:+c.kesC||0},{code:'D08',nama:kgName('D08','Jaminan Pensiun Emp'),amt:t.jpE},].concat(loanLines37(c),comps.filter(l=>l.neg).map(l=>Object.assign({},l,{amt:-l.amt})));
 const non=[{code:'I60',nama:kgName('I60','Jaminan Pensiun Comp'),amt:t.jpC},{code:'I62',nama:kgName('I62','JHT Company'),amt:t.jhtC}];
 const ti=inc.reduce((a,l)=>a+l.amt,0),td=ded.reduce((a,l)=>a+l.amt,0),tn=non.reduce((a,l)=>a+l.amt,0),thp=ti-td,varAmt=comps.filter(l=>!l.neg&&VARCOMP.test(l.raw)).reduce((a,l)=>a+l.amt,0),ik=comps.filter(l=>!l.neg&&IKCOMP.test(l.raw)).reduce((a,l)=>a+l.amt,0);
 return {inc,ded,non,ti,td,tn,thp,thpUpah:thp-varAmt,thpNon:varAmt-ik,thpIk:ik,jkk,jht:t.jhtE,jpE:t.jpE,bruto:+c.bruto||ti,rate:+c.rate||0,ptkp:c.ptkp||ptkpOf(x.nik)}};

/* ---------- settings in the UI ---------- */
POLDEF.rpt={letter_name:'FIRST RESOURCES GROUP',addr1:'APL Tower Central Park, lantai 28',addr2:'Jl. Letj. S. Parman kav. 28, Agung Podomoro City Jakarta Barat 11470',phone:'Telp. (021) 29298888, Fax. (021) 29298878',
 memo_title:'INTERNAL MEMO',memo_to:'Direktur Keuangan & Akuntansi',memo_cc:'MD',memo_re:'Pelunasan Hutang/Mutasi Karyawan',memo_open:'Dengan hormat,',memo_body:'Bersama ini kami sampaikan daftar Karyawan yang telah Lunas atau selesai atas hutang dan mutasi karyawan untuk periode bulan {period}',
 note_trf:'MUTASI',note_trm:'RESIGN',note_paid:'LUNAS',fc_title:'FIRST RESOURCES',fc_pa:3,fc_pdr:3,kes_lag:1,currency:'IDR'};
if(!POLPAGES.some(x=>x.k==='rpt')){POLPAGES.push({k:'rpt',r:'/report_settings',t:'Report Settings',d:'Texts and options printed on the reports. Nothing on the reports is fixed in the program: change it here.',tabs:[
 {l:'Letterhead',f:'Group name#letter_name|Address line 1#addr1|Address line 2#addr2|Phone / fax line#phone|Currency shown on reports#currency',use:'Employee Receivable Memo, Facecard and the report titles.'},
 {l:'Receivable memo',f:'Memo title#memo_title|To#memo_to|Cc#memo_cc|Re#memo_re|Opening#memo_open|Body ({period} is replaced by the month)#memo_body|Note for company transfer#note_trf|Note for termination#note_trm|Note for loans paid off#note_paid',use:'Reports › Loan Reports › Employee Receivable Memo.'},
 {l:'Facecard',f:'Title on the facecard#fc_title|Performance appraisal years shown#fc_pa:num|PDR years shown#fc_pdr:num',use:'Reports › Employee Reports › Facecard.'},
 {l:'BPJS Kesehatan recap',f:'Months between salary month and BPJS invoice#kes_lag:num',use:'Reports › BPJS Reports › Rekap BPJS Kesehatan: salary of month M is compared with the BPJS invoice of month M + this number.'}]});
 L('/report_settings',{t:'policy',ti:'Report Settings'});LIVE.add('/report_settings')}

addF('/group_komponen_gaji','Payroll Report Column#rpt_type:sel=Upah,Non Upah,Not shown|Report Order#rpt_order:num');
(function(){[['/group_komponen_gaji','Report Column','rpt_type'],['/group_komponen_gaji','Order','rpt_order']].forEach(([r,l,k])=>{const c=CFG[r];if(!c||c.C.some(x=>x.k===k))return;const i=c.C.findIndex(x=>/created/i.test(x.l));c.C.splice(i<0?c.C.length:i,0,{l,k})})})();
MS('/report_category','Report Category','Groups of companies and employees used to filter the recap reports (e.g. FR Riau, FR Riau – Non Staff)','Add Category','Search category...','Business Group#grp|Region#reg|Job Level Group#jlg','Business Group#grp:ref=/group_bisnis|Region#reg:ref=/lokasi_group|Job Level Group#jlg:ref=/jl_group',
 [['FR','First Resources','FR','',''],['FR-RIAU','FR Riau','FR','RIAU',''],['FR-RIAU-NS','FR Riau - Non Staff','FR','RIAU','NS'],['FR-KALBAR','FR Kalbar','FR','KALBAR',''],['FR-CORP','FR Corporate','FR','CORP','']]);
CFG['/report_category'].sk=['kode','nama','grp','reg','jlg'];
const RPT_NAMES=['All Reports','Rekap PPh 21','Rekap Jamsostek','Rekap Astek','Rekap BPJS Kesehatan','Rekap & Detail Upah','Rekap & Detail Non Upah','Loan Monthly','Employee Receivable Memo','Facecard'];
MS('/report_signatory','Report Signatory','Names and titles printed in the signature block of each report. A row for a specific report and category wins over "All Reports".','Add Signatory','Search...','Report#report|Category#cat|Prepared#prep_title|Acknowledged#ack_title|Approved#appr_title',
 'Report*#report:sel='+RPT_NAMES.join(',')+'|Category (empty = all)#cat:ref=/report_category|Prepared by#prep:emp>prep,prep_name|Prepared title#prep_title|Acknowledged by#ack:emp>ack,ack_name|Acknowledged title#ack_title|Approved by#appr:emp>appr,appr_name|Approved title#appr_title',
 [['SIG-ALL','Default signatories','All Reports','','','Payroll Officer','','C&B Manager','','VP Human Resources']]);
CFG['/report_signatory'].sk=['kode','nama','report','cat','prep','prep_title','ack','ack_title','appr','appr_title'];
MS('/pa_rating','Appraisal Rating','Ratings used in the performance appraisal result','Add Rating','Search rating...','','',[['A','Outstanding'],['B','Exceeds Expectation'],['C','Meets Expectation'],['D','Needs Improvement'],['E','Unsatisfactory']]);
L('/performance_appraisal',{ti:'Performance Appraisal Result',su:'Yearly appraisal rating per employee (used on the Facecard)',add:'Add Result',q:'Search employee...',c:'Nik|Name|Year|Rating|Remarks',f:'Employee*:emp>nik,name|Year*#year:num|Rating*#rating:ref=/pa_rating|Remarks#remarks',seed:[]});
L('/pdr_result',{ti:'People Development Review (PDR)',su:'Yearly PDR result per employee (used on the Facecard)',add:'Add PDR',q:'Search employee...',c:'Nik|Name|Year|Result',f:'Employee*:emp>nik,name|Year*#year:num|Result*#result',seed:[]});
['/report_category','/report_signatory','/pa_rating','/performance_appraisal','/pdr_result'].forEach(r=>LIVE.add(r));
if(typeof MASTER_KEEP!=='undefined')['/report_category','/report_signatory','/pa_rating'].forEach(r=>MASTER_KEEP.add(r));
if(typeof SELFUP!=='undefined'){SELFUP.push(['/performance_appraisal','Performance appraisal result (Facecard)']);SELFUP.push(['/pdr_result','PDR result (Facecard)'])}
navAdd30('dev',I('Performance Appraisal Result','/performance_appraisal','D'));navAdd30('dev',I('People Development Review (PDR)','/pdr_result','D'));navAdd30('dev',I('Appraisal Rating','/pa_rating','D'));

const UPAH_SEED=['FIN','BPJ','ITA','JAM','RPL','OIN','OIP','OSL','OTP','OVT','BPS','DTA','JSD','KOP','ODE','PER','PTS'],NU_SEED=['I08','I10','I1101','I13','I14','I15','I1701','I21','I26','I27','I28','I29','I34','I35','I36','I32','I54','I61'];
function rpt37Seed(){(DB['/group_komponen_gaji']||[]).forEach(g=>{if(g.rpt_type)return;const a=UPAH_SEED.indexOf(g.kode),b=NU_SEED.indexOf(g.kode);g.rpt_type=a>=0?'Upah':b>=0?'Non Upah':'Not shown';if(g.rpt_order==null||g.rpt_order==='')g.rpt_order=a>=0?a+1:b>=0?b+1:''});
 ['/report_category','/report_signatory','/pa_rating'].forEach(r=>{if(!(DB[r]||[]).length){const c=CFG[r];DB[r]=c.seed.map((a,i)=>toRow(c,a,i))}});
 if(UAT_ENV!=='UAT'&&!(DB['/performance_appraisal']||[]).length){const RT=['B','C','B','A','C','C','B','D','C','B'],pa=[],pdr=[];let id=1,id2=1;
  EMP().slice(0,40).forEach((e,i)=>{[2025,2024,2023].forEach((y,j)=>{if(+String(e.tanggal_bergabung).slice(0,4)>y)return;pa.push({id:id++,nik:e.nik,name:e.nama,year:y,rating:RT[(i+j)%RT.length],remarks:'',created_at:y+1+'-02-15 09:00',created_by:'System'});
   const s=3+((i+j)%2);pdr.push({id:id2++,nik:e.nik,name:e.nama,year:y,result:'C1:'+s+'; C2:3; C3:'+s+'; C4:3; D1:3; D2:'+(4-((i+j)%2))+'; D3:3',created_at:y+1+'-03-01 09:00',created_by:'System'})})});
  DB['/performance_appraisal']=pa;DB['/pdr_result']=pdr}}
const _load37=load;load=function(){const r=_load37.apply(this,arguments);if(r&&!DB.__r37){rpt37Seed();DB.__r37=1;save()}return r};
const _seedAll37=seedAll;seedAll=function(){const r=_seedAll37.apply(this,arguments);rpt37Seed();DB.__r37=1;return r};

/* ---------- category, signatories ---------- */
const catRow=k=>k?(DB['/report_category']||[]).find(c=>c.kode===k):null;
function inCat(cat,x){if(!cat)return true;const co=coRow(coOf37(x));if(cat.grp&&co.kode_grup_bisnis!==cat.grp)return false;if(cat.reg&&regCode(x)!==cat.reg)return false;
 if(cat.jlg){const e=payEmp(x),jl=refFind('/tingkat_jabatan',e.kode_tingkat_jabatan)||(DB['/tingkat_jabatan']||[]).find(t=>t.nama===(x.tingkat_jabatan||e.tingkat_jabatan))||{};if(jl.kode_jl_group!==cat.jlg)return false}return true}
const catLabel=cat=>cat?cat.nama:'All';
const catPick=(route,P)=>'<select data-chg="repf" data-r="'+route+'" data-k="cat" aria-label="Category" style="width:auto;max-width:260px"><option value="">Category: All</option>'+actv('/report_category').map(c=>'<option value="'+esc(c.kode)+'"'+(P.cat===c.kode?' selected':'')+'>'+esc(c.nama)+'</option>').join('')+'</select>';
function sigFor(rep,catK){const R=actv('/report_signatory');return R.find(s=>s.report===rep&&s.cat&&s.cat===catK)||R.find(s=>s.report===rep&&!s.cat)||R.find(s=>s.report==='All Reports'&&s.cat&&s.cat===catK)||R.find(s=>s.report==='All Reports'&&!s.cat)||{}}
const sigName=(s,k)=>s[k]?empName(s[k]):(s[k+'_name']||'');
function sigCols(rep,catK,two){const s=sigFor(rep,catK),A=[['Dibuat Oleh,',sigName(s,'prep'),s.prep_title||''],['Diketahui Oleh,',sigName(s,'ack'),s.ack_title||''],['Disetujui Oleh,',sigName(s,'appr'),s.appr_title||'']];return two?[['Yang Membuat,',A[0][1],A[0][2]],['Mengetahui,',A[1][1],A[1][2]]]:A}
const sigHtml=(rep,catK,two)=>'<div class="rp-sig">'+sigCols(rep,catK,two).map(c=>'<div><span>'+esc(c[0])+'</span><b>'+esc(c[1]||' ')+'</b><small>'+esc(c[2])+'</small></div>').join('')+'</div>';
function sigRows(rep,catK,cols,two){const S=sigCols(rep,catK,two),r1=[],r2=[],r3=[];S.forEach((c,i)=>{const at=cols[i]||0;r1[at]=c[0];r2[at]={v:c[1]||'',s:XS.hd};r3[at]=c[2]});return [[],r1,[],[],[],r2,r3]}

/* ---------- generic table → html + excel ---------- */
const nCell=v=>'<td class="r num">'+rpN(v)+'</td>';
function hd2Html(H){/* H: [{l,span,sub:[...]}] or plain strings */const top=H.map(h=>typeof h==='string'?'<th rowspan="2">'+esc(h)+'</th>':'<th colspan="'+h.sub.length+'" class="c">'+esc(h.l)+'</th>').join(''),sub=H.filter(h=>typeof h!=='string').flatMap(h=>h.sub).map(s=>'<th class="r">'+esc(s)+'</th>').join('');return '<thead><tr>'+top+'</tr><tr>'+sub+'</tr></thead>'}
function hd2Xl(H,r0){/* returns [row1,row2,merges] starting at excel row r0 (1-based) */const a=[],b=[],m=[];let c=0;H.forEach(h=>{if(typeof h==='string'){a[c]={v:h,s:XS.hd};b[c]={v:'',s:XS.hd};m.push(colL(c)+r0+':'+colL(c)+(r0+1));c++}else{h.sub.forEach((s,i)=>{a[c+i]={v:i?'':h.l,s:XS.hd};b[c+i]={v:s,s:XS.hd}});if(h.sub.length>1)m.push(colL(c)+r0+':'+colL(c+h.sub.length-1)+r0);c+=h.sub.length}});return [a,b,m]}
const xlTitle=(t)=>[{v:t,s:XS.title}];
function rptPrint(html){let w=document.getElementById('rptprint');if(!w){w=document.createElement('div');w.id='rptprint';document.body.appendChild(w)}w.innerHTML=html;document.body.classList.add('printing-rpt');const done=()=>{document.body.classList.remove('printing-rpt');w.innerHTML=''};try{window.print()}catch(e){toast('Printing is not available in this view. Open the HRIS in a browser tab to print.')}setTimeout(done,500)}
const rpBar=(route,P,extra,acts)=>'<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:16px">'+extra+'<span style="flex:1"></span>'+acts+'</div>';
const rpNote=t=>'<div class="banner" style="margin-bottom:12px;padding:10px 14px">'+ic('info',18)+'<span>'+t+'</span></div>';

/* =====================================================================
   TAX · Rekap PPh 21 (company × KPP, previous and current month)
   ===================================================================== */
function pphRekap(p,catK){const cat=catRow(catK),keyOf=x=>{const k=kppOf(x.nik);return coOf37(x)+'|'+(k.code||'')};
 const agg=per=>{const m={};runRows37(per).filter(x=>inCat(cat,x)).forEach(x=>{const c=x.calc,k=keyOf(x),o=m[k]||(m[k]={hc:0,bruto:0,pph:0,dtp:0});o.hc++;rgAdd(o,x);o.bruto+=+c.bruto||0;o.pph+=+c.pph||0;o.dtp+=+c.dtp||0});return m};
 /* over-payment of a month is carried to the next month: chain from January of the previous month's year */
 const start=prevP(p).slice(0,4)+'-01',res={};let carry={},q=start;for(let i=0;i<30&&q<=p;i++){const m=agg(q),o={};new Set(Object.keys(m).concat(Object.keys(carry))).forEach(k=>{const a=m[k]||{hc:0,bruto:0,pph:0,dtp:0},kel=carry[k]||0,ter=a.pph+kel;o[k]=Object.assign({},a,{kel,ter,paid:Math.max(0,ter-a.dtp)})});res[q]=o;carry={};Object.keys(o).forEach(k=>{if(o[k].ter<0)carry[k]=o[k].ter});q=nextP(q)}
 const A=res[prevP(p)]||{},B=res[p]||{},keys=[...new Set(Object.keys(A).concat(Object.keys(B)))].sort();
 return keys.map(k=>{const [co,kpp]=k.split('|'),np=(DB['/npwp_perusahaan']||[]).find(n=>n.kode_kpp===kpp)||{},km=refFind('/kpp',kpp)||{};return {co,coName:nmOf('/perusahaan',co)||co,reg:rgName(B[k]||A[k]),npwp:np.npwp||'',kpp,kppName:np.nama_kpp||km.nama||'',a:A[k]||{},b:B[k]||{}}})}
const PPHF=[['hc','HC'],['bruto','Bruto'],['pph','PPh21'],['kel','Kelebihan pajak bulan lalu'],['ter','PPh21 terutang'],['dtp','DTP'],['paid','PPh 21 yang dibayar']];
L('/rpt_pph_rekap',{t:'rpph',ti:'Rekap PPh 21',c:'',f:''});
V.rpph=route=>{const P=pst(route),pers=allPers37();if(!pers.includes(P.per))P.per=pers[0];const R=pphRekap(P.per,P.cat),cat=catRow(P.cat),pv=prevP(P.per);
 const H=['No','Region','Company Code','Company Name','NPWP','KPP Code','KPP Name',{l:perShort(pv),sub:PPHF.map(f=>f[1])},{l:perShort(P.per),sub:PPHF.map(f=>f[1])}],tot=s=>PPHF.map(f=>R.reduce((a,r)=>a+(+r[s][f[0]]||0),0));
 const body=R.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.reg)+'</td><td>'+esc(r.co)+'</td><td>'+esc(r.coName)+'</td><td>'+esc(r.npwp)+'</td><td>'+esc(r.kpp)+'</td><td>'+esc(r.kppName)+'</td>'+PPHF.map(f=>nCell(r.a[f[0]])).join('')+PPHF.map(f=>nCell(r.b[f[0]])).join('')+'</tr>').join('');
 return ph('Rekap PPh 21','PPh 21 per company and tax office (KPP) for the previous and the selected month. An over-payment (negative PPh) is carried to the next month as "Kelebihan pajak bulan lalu".')+
  rpBar(route,P,perPick(route,P,pers)+catPick(route,P),B('Excel','rpphxl',{p:1,i:'dl'}))+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>Rekap PPh21 '+esc(catLabel(cat))+' Periode '+perShort(P.per)+'</b><span class="mut small">'+R.length+' row(s)</span></div><div class="tw"><table class="sa-t">'+hd2Html(H)+'<tbody>'+(body||'<tr><td colspan="21" class="mut">No posted payroll for these months.</td></tr>')+'</tbody>'+(R.length?'<tfoot><tr><td colspan="7"><b>Total</b></td>'+tot('a').concat(tot('b')).map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'</tr></tfoot>':'')+'</table></div>'+sigHtml('Rekap PPh 21',P.cat)+'</section>'};
ACT.rpphxl=()=>{const route='/rpt_pph_rekap',P=pst(route),R=pphRekap(P.per,P.cat),cat=catRow(P.cat),pv=prevP(P.per),H=['No','Region','Company Code','Company Name','NPWP','KPP Code','KPP Name',{l:perShort(pv),sub:PPHF.map(f=>f[1])},{l:perShort(P.per),sub:PPHF.map(f=>f[1])}];
 const [h1,h2,m]=hd2Xl(H,6),rows=[xlTitle(rptSet().letter_name),xlTitle('Rekap PPh21 '+catLabel(cat)+' Periode '+perShort(P.per)),['Periode',perLabel(P.per)],['Kategori',catLabel(cat)],[],h1,h2];
 R.forEach((r,i)=>rows.push([i+1,r.reg,xT(r.co),r.coName,xT(r.npwp),xT(r.kpp),r.kppName].concat(PPHF.map(f=>xN(r.a[f[0]])),PPHF.map(f=>xN(r.b[f[0]])))));
 rows.push([{v:'Total',s:XS.tot},'','','','','',''].concat(['a','b'].flatMap(s=>PPHF.map(f=>({v:R.reduce((a,r)=>a+(+r[s][f[0]]||0),0),s:XS.numtot})))));
 saveXlsx('Rekap_PPh21_'+P.per,xlsxBook([{name:'Rekap PPh21',rows:rows.concat(sigRows('Rekap PPh 21',P.cat,[1,9,16])),opt:{merges:m,freezeRow:7,widths:[6,10,12,34,22,14,18].concat(Array(14).fill(15))}}]));audit({action:'Export',route,record:'Rekap PPh 21 '+P.per,detail:R.length+' row(s)'})};

/* =====================================================================
   BPJS · Rekap Jamsostek, Rekap Astek, Rekap BPJS Kesehatan
   ===================================================================== */
/* NPP: the employee's NPP history, else the NPP of the BPJS TK membership (migration) */
const tkNpp=nik=>{const R=(DB['/employee_npp_bpjs_tk']||[]).filter(x=>x.nik===nik).sort((a,b)=>String(b.start_date).localeCompare(a.start_date));if(R[0]&&(R[0].mapped_npp||R[0].npp))return R[0].mapped_npp||R[0].npp;const M=(DB['/employee_bpjs_tk']||[]).filter(x=>x.nik===nik).sort((a,b)=>String(b.start_date).localeCompare(a.start_date));return M[0]?(M[0].mapped_npp||M[0].npp||''):''};
const kesBu=nik=>{const R=(DB['/employee_npp_bpjs_kesehatan']||[]).filter(x=>x.nik===nik).sort((a,b)=>String(b.start_date).localeCompare(a.start_date));if(R[0]&&R[0].bu)return R[0].bu;const M=(DB['/employee_bpjs_kesehatan']||[]).filter(x=>x.nik===nik).sort((a,b)=>String(b.start_date).localeCompare(a.start_date));return M[0]?(M[0].mapped_bu||M[0].bu||''):''};
const nppName=k=>{const r=(DB['/npp_bpjs_tk']||[]).find(x=>x.kode===k);return r?(r.nama||''):''};
const BIN=()=>DB.__bpjsIn||(DB.__bpjsIn={tk:{},kes:{}});
function tkAgg(per,cat){const m={};runRows37(per).filter(x=>inCat(cat,x)).forEach(x=>{const c=x.calc,t=tkParts(c);if(!t.tkC&&!t.tkE)return;const co=coOf37(x),n=tkNpp(x.nik)||'',k=co+'|'+n,o=m[k]||(m[k]={co,npp:n,hc:0,sys:0,jkk:0,jkm:0,jhtC:0,jhtE:0,jpC:0,jpE:0});o.hc++;rgAdd(o,x);o.sys+=t.tkC+t.tkE;['jkk','jkm','jhtC','jhtE','jpC','jpE'].forEach(f=>o[f]+=t[f])});return m}
/* Rekap Jamsostek */
L('/rpt_jamsostek',{t:'rjam',ti:'Rekap Jamsostek (BPJS TK)',c:'',f:''});
function jamRows(P){const cat=catRow(P.cat),pv=prevP(P.per),A=tkAgg(pv,cat),Bm=tkAgg(P.per,cat),keys=[...new Set(Object.keys(A).concat(Object.keys(Bm)))].sort(),inA=BIN().tk[pv]||{},inB=Object.assign({},BIN().tk[P.per]||{},P.buf||{});
 return keys.map(k=>{const o=A[k]||Bm[k],n=o.npp;return {k,co:o.co,coName:nmOf('/perusahaan',o.co)||o.co,reg:rgName(Bm[k]||A[k]),npp:n,nppName:nppName(n),a:Object.assign({hc:0,sys:0},A[k]||{},inA[k]||{}),b:Object.assign({hc:0,sys:0},Bm[k]||{},inB[k]||{})}})}
const JAMF=[['hc','HC'],['sys','Iuran by Sistem'],['sipp','Iuran by SIPP'],['epay','e-payment']];
V.rjam=route=>{const P=pst(route),pers=allPers37();if(!pers.includes(P.per))P.per=pers[0];const R=jamRows(P),cat=catRow(P.cat),ed=!!P.edit;
 const H=['No','Wil','Comp Code','Comp Name','Provider Code','Provider Name',{l:perShort(prevP(P.per)),sub:JAMF.map(f=>f[1])},{l:perShort(P.per),sub:JAMF.map(f=>f[1])}];
 const inp=(r,f)=>'<td><input class="num" data-chg="rjamin" data-k="'+esc(r.k)+'" data-f="'+f+'" value="'+esc(r.b[f]==null?'':r.b[f])+'" style="width:130px;text-align:right" aria-label="'+f+' '+esc(r.npp)+'"></td>';
 const body=R.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.reg)+'</td><td>'+esc(r.co)+'</td><td>'+esc(r.coName)+'</td><td>'+esc(r.npp||'(no NPP)')+'</td><td>'+esc(r.nppName)+'</td>'+nCell(r.a.hc)+nCell(r.a.sys)+nCell(r.a.sipp)+'<td>'+esc(r.a.epay||'')+'</td>'+nCell(r.b.hc)+nCell(r.b.sys)+(ed?inp(r,'sipp')+inp(r,'epay'):nCell(r.b.sipp)+'<td>'+esc(r.b.epay||'')+'</td>')+'</tr>').join('');
 const acts=ed?B('Cancel','rjamcancel')+B('Save','rjamsave',{p:1,i:'check'}):B('Enter SIPP & e-payment','rjamedit',{i:'edit'})+B('Excel','rjamxl',{p:1,i:'dl'});
 return ph('Rekap Jamsostek (BPJS TK)','HC and contributions per company and BPJS TK provider (NPP) for the previous and the selected month. "Iuran by Sistem" comes from payroll; "Iuran by SIPP" and the e-payment code are typed from the BPJS SIPP portal.')+
  rpBar(route,P,perPick(route,P,pers)+catPick(route,P),acts)+(ed?rpNote('Type the SIPP figures for '+perLabel(P.per)+' and click Save. Nothing is stored until you save.'):'')+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>REKAP JAMSOSTEK '+esc(catLabel(cat))+' Periode '+perShort(P.per)+'</b><span class="mut small">'+R.length+' provider(s)</span></div><div class="tw"><table class="sa-t">'+hd2Html(H)+'<tbody>'+(body||'<tr><td colspan="14" class="mut">No posted payroll for these months.</td></tr>')+'</tbody></table></div>'+sigHtml('Rekap Jamsostek',P.cat)+'</section>'};
ACT.rjamedit=()=>{const P=pst('/rpt_jamsostek');P.edit=1;P.buf={};render()};
ACT.rjamcancel=()=>{const P=pst('/rpt_jamsostek');P.edit=0;P.buf=null;render()};
CHG.rjamin=el=>{const P=pst('/rpt_jamsostek'),k=el.dataset.k,f=el.dataset.f;const v=f==='epay'?el.value.trim():(el.value.replace(/[^\d-]/g,'')===''?'':+el.value.replace(/[^\d-]/g,''));(P.buf[k]||(P.buf[k]=Object.assign({},(BIN().tk[P.per]||{})[k]||{})))[f]=v};
ACT.rjamsave=()=>{const P=pst('/rpt_jamsostek'),T=BIN().tk,m=T[P.per]||(T[P.per]={});Object.keys(P.buf||{}).forEach(k=>{m[k]=Object.assign({},m[k]||{},{sipp:P.buf[k].sipp,epay:P.buf[k].epay})});audit({action:'Edit',route:'/rpt_jamsostek',record:'SIPP figures '+P.per,detail:Object.keys(P.buf||{}).length+' provider(s)'});P.edit=0;P.buf=null;save();render();toast('SIPP figures saved.')};
ACT.rjamxl=()=>{const route='/rpt_jamsostek',P=pst(route),R=jamRows(P),cat=catRow(P.cat),H=['No','Wil','Comp Code','Comp Name','Provider Code','Provider Name',{l:perShort(prevP(P.per)),sub:JAMF.map(f=>f[1])},{l:perShort(P.per),sub:JAMF.map(f=>f[1])}],[h1,h2,m]=hd2Xl(H,6);
 const rows=[xlTitle('REKAP JAMSOSTEK '+catLabel(cat)+' Periode '+perShort(P.per)),[],['Periode',perLabel(P.per)],['Kategori',catLabel(cat)],[],h1,h2];
 R.forEach((r,i)=>rows.push([i+1,r.reg,xT(r.co),r.coName,xT(r.npp),r.nppName,xN(r.a.hc),xN(r.a.sys),xN(r.a.sipp),xT(r.a.epay||''),xN(r.b.hc),xN(r.b.sys),xN(r.b.sipp),xT(r.b.epay||'')]));
 rows.push([{v:'Total',s:XS.tot},'','','','',''].concat(['a','b'].flatMap(s=>JAMF.map(f=>f[0]==='epay'?'':{v:R.reduce((a,r)=>a+(+r[s][f[0]]||0),0),s:XS.numtot}))));
 saveXlsx('Rekap_Jamsostek_'+P.per,xlsxBook([{name:'Rekap Jamsostek',rows:rows.concat(sigRows('Rekap Jamsostek',P.cat,[1,6,11])),opt:{merges:m,freezeRow:7,widths:[6,10,10,34,18,18,8,15,15,16,8,15,15,16]}}]));audit({action:'Export',route,record:'Rekap Jamsostek '+P.per,detail:R.length+' row(s)'})};

/* Rekap Astek */
L('/rpt_astek',{t:'rast',ti:'Rekap Astek (BPJS TK Programmes)',c:'',f:''});
const ASTF=[['jkk','JKK'],['jkm','JKM'],['jhtC','JHT-C'],['jhtE','JHT-E'],['jpC','JP-C'],['jpE','JP-E']];
const astRows=P=>{const m=tkAgg(P.per,catRow(P.cat));return Object.keys(m).sort().map(k=>{const o=m[k];return Object.assign({},o,{coName:nmOf('/perusahaan',o.co)||o.co,nppName:nppName(o.npp),tot:ASTF.reduce((a,f)=>a+o[f[0]],0)})})};
V.rast=route=>{const P=pst(route),pers=allPers37();if(!pers.includes(P.per))P.per=pers[0];const R=astRows(P),cat=catRow(P.cat);
 return ph('Rekap Astek (BPJS TK Programmes)','BPJS Ketenagakerjaan contributions per company and provider, split by programme (JKK, JKM, JHT, JP). Rates come from the BPJS TK Template.')+
  rpBar(route,P,perPick(route,P,pers)+catPick(route,P),B('Excel','rastxl',{p:1,i:'dl'}))+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>REKAP ASTEK '+esc(perLabel(P.per))+' · '+esc(catLabel(cat))+'</b><span class="mut small">'+R.length+' provider(s)</span></div><div class="tw"><table class="sa-t"><thead><tr><th>No</th><th>Company Code</th><th>Company Name</th><th>Provider Code</th><th>Provider Name</th>'+ASTF.map(f=>'<th class="r">'+f[1]+'</th>').join('')+'<th class="r">Total</th></tr></thead><tbody>'+
  (R.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.co)+'</td><td>'+esc(r.coName)+'</td><td>'+esc(r.npp||'(no NPP)')+'</td><td>'+esc(r.nppName)+'</td>'+ASTF.map(f=>nCell(r[f[0]])).join('')+nCell(r.tot)+'</tr>').join('')||'<tr><td colspan="12" class="mut">No posted payroll for this month.</td></tr>')+'</tbody>'+(R.length?'<tfoot><tr><td colspan="5"><b>TOTAL</b></td>'+ASTF.map(f=>'<td class="r num"><b>'+rpN(R.reduce((a,r)=>a+r[f[0]],0))+'</b></td>').join('')+'<td class="r num"><b>'+rpN(R.reduce((a,r)=>a+r.tot,0))+'</b></td></tr></tfoot>':'')+'</table></div>'+sigHtml('Rekap Astek',P.cat)+'</section>'};
ACT.rastxl=()=>{const route='/rpt_astek',P=pst(route),R=astRows(P),cat=catRow(P.cat),hd=v=>({v,s:XS.hd});
 const rows=[[xlTitle('REKAP ASTEK')[0],'','',perLabel(P.per)],[catLabel(cat)],[],['No','Company Code','Company Name','Provider Code','Provider Name'].concat(ASTF.map(f=>f[1]),['Total']).map(hd)];
 R.forEach((r,i)=>rows.push([i+1,xT(r.co),r.coName,xT(r.npp),r.nppName].concat(ASTF.map(f=>xN(r[f[0]])),[xN(r.tot)])));
 rows.push([{v:'TOTAL',s:XS.tot},'','','',''].concat(ASTF.map(f=>({v:R.reduce((a,r)=>a+r[f[0]],0),s:XS.numtot})),[{v:R.reduce((a,r)=>a+r.tot,0),s:XS.numtot}]));
 saveXlsx('Rekap_Astek_'+P.per,xlsxBook([{name:'REKAP',rows:rows.concat(sigRows('Rekap Astek',P.cat,[1,6,10])),opt:{freezeRow:4,widths:[6,12,34,18,18,14,14,14,14,14,14,15]}}]));audit({action:'Export',route,record:'Rekap Astek '+P.per,detail:R.length+' row(s)'})};

/* Rekap BPJS Kesehatan: salary month vs BPJS invoice month (lag from Report Settings) */
L('/rpt_bpjs_kes',{t:'rkes',ti:'Rekap BPJS Kesehatan',c:'',f:''});
function kesAgg(per,cat){const m={};runRows37(per).filter(x=>inCat(cat,x)).forEach(x=>{const c=x.calc,iur=(+c.kesE||0)+(+c.kesC||0);if(!iur)return;const co=coOf37(x),bu=kesBu(x.nik),k=co+'|'+bu,o=m[k]||(m[k]={co,bu,hc:0,iur:0});o.hc++;rgAdd(o,x);o.iur+=iur});return m}
function kesRows(P){const cat=catRow(P.cat),lag=Math.max(0,+rptSet().kes_lag||0),inv2=P.per,inv1=prevP(inv2),s2=addMon(inv2,-lag),s1=prevP(s2),S1=kesAgg(s1,cat),S2=kesAgg(s2,cat),I1=BIN().kes[inv1]||{},I2=Object.assign({},BIN().kes[inv2]||{},P.buf||{});
 const keys=[...new Set(Object.keys(S1).concat(Object.keys(S2),Object.keys(I1),Object.keys(I2)))].sort();
 return {inv1,inv2,s1,s2,rows:keys.map(k=>{const [co,bu]=k.split('|'),c=coRow(co),blk=(S,I)=>{const s=S[k]||{hc:0,iur:0},i=I[k]||{};return {shc:s.hc,siur:s.iur,ihc:i.hc,iiur:i.iur,rec:i.rec,dhc:s.hc-(+i.hc||0),diur:s.iur-(+i.iur||0)}};
  return {k,co,coName:nmOf('/perusahaan',co)||co,grp:[c.kode_grup_bisnis||'',rgName(S2[k]||S1[k])].filter(Boolean).join(' '),bu,a:blk(S1,I1),b:blk(S2,I2),ket:(I2[k]||{}).ket||''}})}}
const KESF=[['shc','HC'],['siur','Iuran'],['ihc','HC'],['iiur','Iuran'],['rec','Recalculated'],['dhc','HC'],['diur','Iuran']];
V.rkes=route=>{const P=pst(route),lag=Math.max(0,+rptSet().kes_lag||0),pers=[...new Set(allPers37().map(p=>addMon(p,lag)))];if(!pers.includes(P.per))P.per=pers[0];const D=kesRows(P),cat=catRow(P.cat),ed=!!P.edit;
 const grpH=(s,i)=>'<th colspan="2" class="c">Salary Analysis '+perShort(s)+'</th><th colspan="3" class="c">BPJS Kesehatan '+perShort(i)+'</th><th colspan="2" class="c">Selisih</th>';
 const inp=(r,f,w)=>'<td><input data-chg="rkesin" data-k="'+esc(r.k)+'" data-f="'+f+'" value="'+esc(f==='ket'?r.ket:(r.b[f==='hc'?'ihc':f==='iur'?'iiur':'rec']==null?'':r.b[f==='hc'?'ihc':f==='iur'?'iiur':'rec']))+'" style="width:'+(w||110)+'px'+(f==='ket'?'':';text-align:right')+'" aria-label="'+f+' '+esc(r.bu)+'"></td>';
 const blkH=b=>KESF.map(f=>nCell(b[f[0]])).join('');
 const body=D.rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.grp)+'</td><td>'+esc(r.co)+'</td><td>'+esc(r.coName)+'</td><td>'+esc(r.bu||'(no BU)')+'</td>'+blkH(r.a)+(ed?nCell(r.b.shc)+nCell(r.b.siur)+inp(r,'hc',70)+inp(r,'iur')+inp(r,'rec')+nCell(r.b.dhc)+nCell(r.b.diur)+inp(r,'ket',180):blkH(r.b)+'<td>'+esc(r.ket)+'</td>')+'</tr>').join('');
 const acts=ed?B('Cancel','rkescancel')+B('Save','rkessave',{p:1,i:'check'}):B('Enter BPJS invoice','rkesedit',{i:'edit'})+B('Excel','rkesxl',{p:1,i:'dl'});
 return ph('Rekap BPJS Kesehatan','Payroll BPJS Kesehatan (Salary Analysis) compared with the BPJS invoice, per company and BU code. Salary of month M is compared with the invoice of month M + '+lag+' (Report Settings). Invoice figures are typed from the BPJS portal.')+
  rpBar(route,P,'<select data-chg="repf" data-r="'+route+'" data-k="per" aria-label="Invoice period" style="width:auto">'+pers.map(p=>'<option value="'+p+'"'+(P.per===p?' selected':'')+'>Invoice '+perLabel(p)+'</option>').join('')+'</select>'+catPick(route,P),acts)+(ed?rpNote('Type the BPJS Kesehatan invoice for '+perLabel(P.per)+' and click Save. Nothing is stored until you save.'):'')+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>Rekap Pembayaran BPJS Kesehatan · '+esc(catLabel(cat))+' · '+perLabel(P.per)+'</b><span class="mut small">'+D.rows.length+' row(s)</span></div><div class="tw"><table class="sa-t"><thead><tr><th rowspan="3">No</th><th rowspan="3">Group</th><th rowspan="3">Company Code</th><th rowspan="3">Company Name</th><th rowspan="3">Kode BU</th><th colspan="7" class="c">'+perLabel(D.inv1)+'</th><th colspan="7" class="c">'+perLabel(D.inv2)+'</th><th rowspan="3">Keterangan</th></tr><tr>'+grpH(D.s1,D.inv1)+grpH(D.s2,D.inv2)+'</tr><tr>'+KESF.concat(KESF).map(f=>'<th class="r">'+f[1]+'</th>').join('')+'</tr></thead><tbody>'+(body||'<tr><td colspan="20" class="mut">No data for these months.</td></tr>')+'</tbody>'+
  (D.rows.length?'<tfoot><tr><td colspan="5"><b>TOTAL</b></td>'+['a','b'].flatMap(s=>KESF.map(f=>'<td class="r num"><b>'+rpN(D.rows.reduce((a,r)=>a+(+r[s][f[0]]||0),0))+'</b></td>')).join('')+'<td></td></tr></tfoot>':'')+'</table></div>'+sigHtml('Rekap BPJS Kesehatan',P.cat)+'</section>'};
ACT.rkesedit=()=>{const P=pst('/rpt_bpjs_kes');P.edit=1;P.buf={};render()};
ACT.rkescancel=()=>{const P=pst('/rpt_bpjs_kes');P.edit=0;P.buf=null;render()};
CHG.rkesin=el=>{const P=pst('/rpt_bpjs_kes'),k=el.dataset.k,f=el.dataset.f,o=P.buf[k]||(P.buf[k]=Object.assign({},(BIN().kes[P.per]||{})[k]||{}));o[f]=f==='ket'?el.value:(el.value.replace(/[^\d-]/g,'')===''?'':+el.value.replace(/[^\d-]/g,''))};
ACT.rkessave=()=>{const P=pst('/rpt_bpjs_kes'),T=BIN().kes,m=T[P.per]||(T[P.per]={});Object.keys(P.buf||{}).forEach(k=>{m[k]=Object.assign({},m[k]||{},P.buf[k])});audit({action:'Edit',route:'/rpt_bpjs_kes',record:'BPJS Kesehatan invoice '+P.per,detail:Object.keys(P.buf||{}).length+' row(s)'});P.edit=0;P.buf=null;save();render();toast('BPJS Kesehatan invoice saved.')};
ACT.rkesxl=()=>{const route='/rpt_bpjs_kes',P=pst(route),D=kesRows(P),cat=catRow(P.cat),hd=v=>({v,s:XS.hd}),E=(n)=>Array(n).fill(hd(''));
 const r9=[hd('No'),hd('Group'),hd('Company Code'),hd('Company Name'),hd('Kode BU'),hd(perLabel(D.inv1))].concat(E(6),[hd(perLabel(D.inv2))],E(6),[hd('Keterangan')]),
  r10=E(5).concat([hd('Salary Analysis '+perShort(D.s1)),hd(''),hd('BPJS Kesehatan '+perShort(D.inv1)),hd(''),hd(''),hd('Selisih'),hd(''),hd('Salary Analysis '+perShort(D.s2)),hd(''),hd('BPJS Kesehatan '+perShort(D.inv2)),hd(''),hd(''),hd('Selisih'),hd(''),hd('')]),
  r11=E(5).concat(KESF.concat(KESF).map(f=>hd(f[1])),[hd('')]);
 const mg=['A9:A11','B9:B11','C9:C11','D9:D11','E9:E11','F9:L9','M9:S9','T9:T11','F10:G10','H10:J10','K10:L10','M10:N10','O10:Q10','R10:S10'];
 const rows=[[],[],[],[xlTitle('Rekap Pembayaran BPJS Kesehatan')[0]],[],['','','','Group :',catLabel(cat)],['','','','Periode :',perLabel(P.per)],[],r9,r10,r11];
 D.rows.forEach((r,i)=>rows.push([i+1,r.grp,xT(r.co),r.coName,xT(r.bu)].concat(['a','b'].flatMap(s=>KESF.map(f=>xN(r[s][f[0]]))),[r.ket])));
 rows.push([{v:'TOTAL',s:XS.tot},'','','',''].concat(['a','b'].flatMap(s=>KESF.map(f=>({v:D.rows.reduce((a,r)=>a+(+r[s][f[0]]||0),0),s:XS.numtot})))));
 saveXlsx('Rekap_BPJS_Kesehatan_'+P.per,xlsxBook([{name:'Rekap BPJS Kesehatan',rows:rows.concat(sigRows('Rekap BPJS Kesehatan',P.cat,[1,7,14])),opt:{merges:mg,freezeRow:11,widths:[6,16,12,34,14].concat(Array(14).fill(13),[30])}}]));audit({action:'Export',route,record:'Rekap BPJS Kesehatan '+P.per,detail:D.rows.length+' row(s)'})};
/* leaving a BPJS input with unsaved figures */
const _go37=go;go=function(r){const cur=S.v;if((cur==='/rpt_jamsostek'||cur==='/rpt_bpjs_kes')&&r!==cur){const P=pst(cur);if(P.edit&&P.buf&&Object.keys(P.buf).length){openModal({k:'confirm',t:'Leave without saving?',b:'You typed BPJS figures that are not saved yet. If you leave now they will be lost.',ok:'Leave without saving',act:'rbleave',d:1,i:'out',id:r});return}if(P.edit){P.edit=0;P.buf=null}}return _go37(r)};
ACT.rbleave=id=>{const P=pst(S.v);P.edit=0;P.buf=null;S.modal=null;_go37(id)};

/* =====================================================================
   PAYROLL · Rekap & Detail Upah / Non Upah (columns = salary component groups)
   ===================================================================== */
const grpOfCode=code=>{const k=refFind('/komponen_gaji',code);return k&&k.kode_grup_komponen_gaji||''};
const grpSide=g=>{const K=refRows('/komponen_gaji').filter(k=>k.kode_grup_komponen_gaji===g),d=K.filter(k=>k.iod==='Deduction').length;return K.length&&d>K.length/2?'D':'I'};
function upRptCols(kind){const G=refRows('/group_komponen_gaji').filter(g=>g.rpt_type===kind).sort((a,b)=>(+a.rpt_order||999)-(+b.rpt_order||999)||String(a.kode).localeCompare(b.kode));
 return {inc:kind==='Upah'?G.filter(g=>grpSide(g.kode)==='I'):G,ded:kind==='Upah'?G.filter(g=>grpSide(g.kode)==='D'):[]}}
function upVals(x,kind){const L=payLines(x),typ=g=>{const r=refFind('/group_komponen_gaji',g);return r&&r.rpt_type||''},v={},o={oi:0,od:0};
 L.inc.forEach(l=>{const g=grpOfCode(l.code),t=typ(g);if(t===kind)v[g]=(v[g]||0)+l.amt;else if(kind==='Upah'&&(!t||t==='Not shown'))o.oi+=l.amt});
 L.ded.forEach(l=>{const g=grpOfCode(l.code),t=typ(g);if(t===kind)v[g]=(v[g]||0)+(kind==='Upah'?l.amt:-l.amt);else if(kind==='Upah'&&(!t||t==='Not shown'))o.od+=l.amt});return Object.assign(v,o)}
function upData(P,kind){const cat=catRow(P.cat),C=upRptCols(kind),R=runRows37(P.per).filter(x=>inCat(cat,x)),rowsE=R.map(x=>{const e=payEmp(x),v=upVals(x,kind);return {x,e,co:coOf37(x),loc:x.kode_lokasi_payroll||e.kode_lokasi_payroll||'',locName:x.nama_lokasi_payroll||e.lokasi_payroll||'',v}});
 const hasOi=rowsE.some(r=>r.v.oi),hasOd=rowsE.some(r=>r.v.od),inc=C.inc.map(g=>[g.kode,g.kode+' - '+g.nama]).concat(hasOi?[['oi','Others']]:[]),ded=C.ded.map(g=>[g.kode,g.kode+' - '+g.nama]).concat(hasOd?[['od','Others']]:[]);
 const tI=v=>inc.reduce((a,c)=>a+(+v[c[0]]||0),0),tD=v=>ded.reduce((a,c)=>a+(+v[c[0]]||0),0);rowsE.forEach(r=>{r.ti=tI(r.v);r.td=tD(r.v);r.thp=r.ti-r.td});
 const by=(A,f)=>{const m=new Map();A.forEach(a=>{const k=f(a);if(!m.has(k))m.set(k,[]);m.get(k).push(a)});return [...m.entries()].sort((a,b)=>String(a[0]).localeCompare(b[0]))};
 const comps=by(rowsE,r=>r.co).map(([co,A])=>({co,coName:nmOf('/perusahaan',co)||co,locs:by(A,r=>r.loc).map(([loc,B])=>({loc,locName:B[0].locName,emps:B.sort((a,b)=>String(a.x.nik).localeCompare(b.x.nik))}))}));
 return {cat,inc,ded,comps,all:rowsE}}
const sumV=(A,k)=>A.reduce((a,r)=>a+(k==='ti'||k==='td'||k==='thp'?r[k]:(+r.v[k]||0)),0);
function upLine(D,A){return D.inc.map(c=>sumV(A,c[0])).concat([sumV(A,'ti')],D.ded.length?D.ded.map(c=>sumV(A,c[0])).concat([sumV(A,'td')]):[],[sumV(A,'thp')])}
function upRptHead(D){return D.ded.length?[{l:'Income THP',sub:D.inc.map(c=>c[1]).concat(['Total'])},{l:'Deduction THP',sub:D.ded.map(c=>c[1]).concat(['Total'])},{l:'THP',sub:['THP']}]:[{l:'Income THP',sub:D.inc.map(c=>c[1]).concat(['Total'])},{l:'THP',sub:['THP']}]}
function upView(route,kind){const P=pst(route),pers=allPers37();if(!pers.includes(P.per))P.per=pers[0];P.tab=P.tab||'rekap';const D=upData(P,kind),lab=kind==='Upah'?'UPAH':'NU',nc=upRptHead(D).reduce((a,h)=>a+h.sub.length,0);
 const totRow=(l,A,cls)=>'<tr class="'+(cls||'sub')+'"><td></td><td colspan="'+(P.tab==='rekap'?1:5)+'"><b>'+esc(l)+'</b></td>'+upLine(D,A).map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'</tr>';
 let body='';
 if(P.tab==='rekap')D.comps.forEach((c,ci)=>{body+='<tr class="grp"><td>'+(ci+1)+'</td><td colspan="'+(1+nc)+'"><b>Company Code + Name: '+esc(c.co+' - '+c.coName)+'</b></td></tr>';c.locs.forEach((l,li)=>{body+='<tr><td>'+(li+1)+'</td><td>'+esc(l.loc+' - '+l.locName)+'</td>'+upLine(D,l.emps).map(nCell).join('')+'</tr>'});body+=totRow('TOTAL',c.locs.flatMap(l=>l.emps))});
 else D.comps.forEach((c,ci)=>{body+='<tr class="grp"><td>'+(ci+1)+'</td><td colspan="'+(5+nc)+'"><b>Company Code + Name: '+esc(c.co+' - '+c.coName)+'</b></td></tr>';c.locs.forEach((l,li)=>{body+='<tr class="grp"><td></td><td colspan="'+(5+nc)+'">Location Code + Name: '+esc(l.loc+' - '+l.locName)+'</td></tr>';l.emps.forEach((r,i)=>{body+='<tr><td>'+(i+1)+'</td><td>'+esc(r.x.nik)+'</td><td>'+esc(r.x.nama)+'</td><td>'+esc(r.e.kode_tingkat_jabatan||'')+'</td><td>'+dmy31(r.x.tanggal_bergabung||r.e.tanggal_bergabung||'')+'</td><td>'+dmy31(r.x.tanggal_resign||r.e.tanggal_resign||'')+'</td>'+upLine(D,[r]).map(nCell).join('')+'</tr>'});body+=totRow('Total '+l.locName,l.emps)});body+=totRow('TOTAL '+c.co+' - '+c.coName,c.locs.flatMap(l=>l.emps))});
 const H=(P.tab==='rekap'?['No.','Location Code + Name']:['No.','Employee ID','Employee Name','Job Level Code','Join Date','End Date']).concat(upRptHead(D));
 const t=(P.tab==='rekap'?'REKAP ':'DETAIL ')+lab+' '+catLabel(D.cat)+' · '+perLabel(P.per);
 return ph(kind==='Upah'?'Rekap & Detail Upah':'Rekap & Detail Non Upah',(kind==='Upah'?'Wage components (Upah)':'Non-wage components (Non Upah)')+' of posted payroll per company and payroll location. The columns are the Salary Component Groups marked "'+kind+'" in Salary Component Group › Payroll Report Column.')+
  rpBar(route,P,perPick(route,P,pers)+catPick(route,P)+'<div class="seg" role="tablist"><button class="'+(P.tab==='rekap'?'on':'')+'" data-act="uptab" data-id="rekap" data-r="'+route+'">Rekap</button><button class="'+(P.tab==='detail'?'on':'')+'" data-act="uptab" data-id="detail" data-r="'+route+'">Detail</button></div>',B('Excel (Rekap + Detail)','upxl',{p:1,i:'dl',r:route}))+
  (D.inc.length?'':rpNote('No Salary Component Group is marked "'+kind+'" yet. Set it in Payroll › Salary Component Group (Payroll Report Column).'))+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>'+esc(t)+'</b><span class="mut small">'+D.all.length+' employee(s)</span></div><div class="tw"><table class="sa-t up-t">'+hd2Html(H)+'<tbody>'+(body||'<tr><td colspan="'+(H.length+nc)+'" class="mut">No posted payroll for this month.</td></tr>')+'</tbody>'+(D.all.length?'<tfoot>'+totRow('TOTAL ALL',D.all,'tot')+'</tfoot>':'')+'</table></div>'+sigHtml(kind==='Upah'?'Rekap & Detail Upah':'Rekap & Detail Non Upah',P.cat)+'</section>'}
L('/rpt_upah',{t:'rupah',ti:'Rekap & Detail Upah',c:'',f:''});L('/rpt_nonupah',{t:'rnu',ti:'Rekap & Detail Non Upah',c:'',f:''});
V.rupah=route=>upView(route,'Upah');V.rnu=route=>upView(route,'Non Upah');
ACT.uptab=(id,b)=>{pst(b.dataset.r).tab=id;render()};
ACT.upxl=(id,b)=>{const route=b.dataset.r,kind=route==='/rpt_upah'?'Upah':'Non Upah',P=pst(route),D=upData(P,kind),lab=kind==='Upah'?'UPAH':'NU',cat=D.cat,rep=kind==='Upah'?'Rekap & Detail Upah':'Rekap & Detail Non Upah';
 const head=(t)=>[['','','',{v:'Group',s:XS.hd},cat&&cat.grp||'All'],['','','',{v:'Region',s:XS.hd},cat&&cat.reg?(refFind('/lokasi_group',cat.reg)||{}).nama||cat.reg:'All'],[],['','','',xlTitle(t+' '+catLabel(cat))[0]],['','','',perLabel(P.per)],[]];
 const tline=(l,A,pre)=>[''].concat(Array(pre).fill(''),[{v:l,s:XS.tot}],Array(Math.max(0,(pre?5:1)-1-pre)).fill(''),upLine(D,A).map(v=>({v,s:XS.numtot})));
 /* Rekap */
 const Hr=['No.','Location Code + Name'].concat(upRptHead(D)),[a1,a2,m1]=hd2Xl(Hr,7),R1=head('REKAP '+lab).concat([a1,a2]);
 D.comps.forEach((c,ci)=>{R1.push([ci+1,{v:'Company Code + Name: '+c.co+' - '+c.coName,s:XS.hd}]);c.locs.forEach((l,li)=>R1.push([li+1,l.loc+' - '+l.locName].concat(upLine(D,l.emps).map(xN))));R1.push(['',{v:'TOTAL',s:XS.tot}].concat(upLine(D,c.locs.flatMap(l=>l.emps)).map(v=>({v,s:XS.numtot}))))});
 R1.push(['',{v:'TOTAL ALL',s:XS.tot}].concat(upLine(D,D.all).map(v=>({v,s:XS.numtot}))));
 /* Detail */
 const Hd=['No.','Employee ID','Employee Name','Job Level Code','Join Date','End Date'].concat(upRptHead(D)),[b1,b2,m2]=hd2Xl(Hd,7),R2=head('DETAIL '+lab).concat([b1,b2]);
 D.comps.forEach((c,ci)=>{R2.push([ci+1,{v:'Company Code + Name: '+c.co+' - '+c.coName,s:XS.hd}]);c.locs.forEach((l,li)=>{R2.push([li+1,{v:'Location Code + Name: '+l.loc+' - '+l.locName,s:XS.hd}]);l.emps.forEach((r,i)=>R2.push([i+1,xT(r.x.nik),r.x.nama,r.e.kode_tingkat_jabatan||'',xD(r.x.tanggal_bergabung||r.e.tanggal_bergabung),xD(r.x.tanggal_resign||r.e.tanggal_resign)].concat(upLine(D,[r]).map(xN))));R2.push(['',{v:'Total '+l.locName,s:XS.tot},'','','',''].concat(upLine(D,l.emps).map(v=>({v,s:XS.numtot}))))});R2.push(['',{v:'TOTAL '+c.co+' - '+c.coName,s:XS.tot},'','','',''].concat(upLine(D,c.locs.flatMap(l=>l.emps)).map(v=>({v,s:XS.numtot}))))});
 R2.push(['',{v:'TOTAL ALL',s:XS.tot},'','','',''].concat(upLine(D,D.all).map(v=>({v,s:XS.numtot}))));
 const nc=upRptHead(D).reduce((a,h)=>a+h.sub.length,0);
 saveXlsx((kind==='Upah'?'Rekap_Detail_Upah_':'Rekap_Detail_Non_Upah_')+P.per,xlsxBook([{name:'Rekap '+(kind==='Upah'?'Upah':'NU'),rows:R1.concat(sigRows(rep,P.cat,[1,Math.floor(nc/2),nc])),opt:{merges:m1,freezeRow:8,freezeCol:2,widths:[6,34].concat(Array(nc).fill(15))}},{name:'Detail '+(kind==='Upah'?'Upah':'NU'),rows:R2.concat(sigRows(rep,P.cat,[1,Math.floor(nc/2)+4,nc+4])),opt:{merges:m2,freezeRow:8,freezeCol:3,widths:[6,14,28,10,12,12].concat(Array(nc).fill(15))}}]));
 audit({action:'Export',route,record:rep+' '+P.per,detail:D.all.length+' employee(s)'})};

/* =====================================================================
   LOAN · Loan Monthly and Employee Receivable Memo
   ===================================================================== */
const loanInst=l=>+l.amount_per_month||Math.round(lnOwn(l)/(+l.tenor||1));
const loanNo=l=>{const d=l.effective_date||String(l.created_at||'').slice(0,10)||TODAY;return pad(l.id,4)+'/'+(l.loan_type||'')+'/'+d.slice(5,7)+'/'+d.slice(2,4)};
const loanEnd=l=>{const p=addMon(String(l.effective_date).slice(0,7),Math.max(0,(+l.tenor||1)-1));return p+'-'+String(l.effective_date).slice(8,10)};
/* paid instalments and balance at the end of period p */
function loanAt(l,p){const n=Math.max(0,Math.min(+l.tenor||1,monthsBetween(l.effective_date,p)+1)),inst=loanInst(l),tot=lnOwn(l),cum=n>=(+l.tenor||1)?tot:Math.min(tot,n*inst),prevCum=n<=1?0:(n-1>=(+l.tenor||1)?tot:Math.min(tot,(n-1)*inst));return {n,cum,out:tot-cum,now:cum-prevCum}}
const postedLoans=()=>(DB['/employee_loan']||[]).filter(l=>l.status==='Posted'&&l.effective_date);
L('/rpt_loan_monthly',{t:'rloan',ti:'Loan Monthly',c:'',f:''});
function loanMonthly(P){const p=P.per,R=postedLoans().filter(l=>l.effective_date.slice(0,7)<=p).map(l=>{const e=empAny(l.nik),a=loanAt(l,p);return {l,e,a,co:e.kode_perusahaan||'',org:e.kode_department||'',orgName:e.department||''}}).filter(r=>(r.a.out>0||r.a.now>0)&&(!P.co||r.co===P.co));
 const by=(A,f)=>{const m=new Map();A.forEach(a=>{const k=f(a);if(!m.has(k))m.set(k,[]);m.get(k).push(a)});return [...m.entries()].sort((a,b)=>String(a[0]).localeCompare(b[0]))};
 return by(R,r=>r.co).map(([co,A])=>({co,coName:nmOf('/perusahaan',co)||co,types:by(A,r=>r.l.loan_type).map(([t,B])=>({t,tName:nmOf('/tipe_pinjaman',t)||t,orgs:by(B,r=>r.org).map(([o,C])=>({o,oName:C[0].orgName,rows:C}))}))}))}
const LMF=['Loan Amount','Principle Cummulative','Outstanding','Principal','Interest'];
const lmVals=A=>[A.reduce((a,r)=>a+lnOwn(r.l),0),A.reduce((a,r)=>a+r.a.cum,0),A.reduce((a,r)=>a+r.a.out,0),A.reduce((a,r)=>a+r.a.now,0),0];
V.rloan=route=>{const P=pst(route),pers=[...new Set([TODAY.slice(0,7)].concat(allPers37()))].sort().reverse();if(!pers.includes(P.per))P.per=pers[0];const D=loanMonthly(P),cur=rptSet().currency||'IDR',all=D.flatMap(c=>c.types.flatMap(t=>t.orgs.flatMap(o=>o.rows)));
 const cos=[...new Set(postedLoans().map(l=>empAny(l.nik).kode_perusahaan).filter(Boolean))].sort().map(k=>[k,nmOf('/perusahaan',k)||k]);
 const tot=(l,A,cls)=>'<tr class="'+(cls||'sub')+'"><td colspan="9"><b>'+esc(l)+'</b></td>'+lmVals(A).map(v=>'<td class="r num"><b>'+rpN(v)+'</b></td>').join('')+'</tr>';
 /* one page of loans on screen (100 by default): 11,000 rows froze the browser. Group headers repeat on each page, a group total shows on the page of its last loan; the grand total and Excel cover all loans (UI crawl 13-12-2026) */
 if(!P.ps)P.ps=100;const pg=pager(route,all.length),lo=pg.s,hi=pg.s+pg.n,vis=(a,b)=>a<hi&&b>lo,endV=b=>b>lo&&b<=hi;let n=0,body='';
 D.forEach(c=>{const cR=c.types.flatMap(t=>t.orgs.flatMap(o=>o.rows)),c0=n;if(!vis(c0,c0+cR.length)){n+=cR.length;return}body+='<tr class="grp"><td colspan="14"><b>Company Code + Name: '+esc(c.co+' - '+c.coName)+'</b></td></tr>';c.types.forEach(t=>{const tR=t.orgs.flatMap(o=>o.rows),t0=n;if(!vis(t0,t0+tR.length)){n+=tR.length;return}body+='<tr class="grp"><td colspan="14" style="padding-left:24px"><b>Loan Type Code + Name: '+esc(t.t+' - '+t.tName)+'</b></td></tr>';t.orgs.forEach(o=>{if(!vis(n,n+o.rows.length)){n+=o.rows.length;return}body+='<tr class="grp"><td colspan="14" style="padding-left:44px">Organization Code + Name: '+esc(o.o+' - '+o.oName)+'</td></tr>';o.rows.forEach(r=>{n++;if(n-1<lo||n-1>=hi)return;body+='<tr><td>'+n+'</td><td>'+esc(r.l.nik)+'</td><td>'+esc(r.e.nama||r.l.name||'')+'</td><td>'+esc(loanNo(r.l))+'</td><td>'+dmy31(String(r.l.created_at||r.l.effective_date).slice(0,10))+'</td><td>No Interest</td><td>'+dmy31(loanEnd(r.l))+'</td><td>'+esc(cur)+'</td><td></td>'+lmVals([r]).map(nCell).join('')+'</tr>'});if(endV(n))body+=tot('Total '+o.oName,o.rows)});if(endV(t0+tR.length))body+=tot('Total '+t.tName,tR)});if(endV(c0+cR.length))body+=tot('Total '+c.coName,cR)});
 return ph('Loan Monthly','Employee loans per company, loan type and organization: amount, principal paid so far, outstanding and this month\'s instalment. Loans in the HRIS carry no interest, so Interest is 0.')+
  rpBar(route,P,perPick(route,P,pers)+coPick(route,P,cos),B('Excel','rloanxl',{p:1,i:'dl'}))+
  '<section class="card" style="overflow:hidden"><div class="tbar"><b>Loan Monthly · '+perLabel(P.per)+'</b><span class="mut small">'+all.length+' loan(s)</span></div><div class="tw"><table class="sa-t"><thead><tr><th>No.</th><th>Employee ID</th><th>Employee Name</th><th>Application No.</th><th>Apply Date</th><th>Interest Method</th><th>End of Loan</th><th>Currency</th><th></th>'+LMF.map(f=>'<th class="r">'+f+'</th>').join('')+'</tr></thead><tbody>'+(body||'<tr><td colspan="14" class="mut">No active loan in this month.</td></tr>')+'</tbody>'+(all.length?'<tfoot>'+tot('Total',all,'tot')+'</tfoot>':'')+'</table></div>'+(all.length>pg.n?pg.html:'')+'</section>'};
ACT.rloanxl=()=>{const route='/rpt_loan_monthly',P=pst(route),D=loanMonthly(P),cur=rptSet().currency||'IDR',hd=v=>({v,s:XS.hd}),rows=[['No.','','','','Employee ID','Employee Name','Application No.','Apply Date','Interest Method','End of Loan','Currency'].concat(LMF).map(hd)];let n=0;const tl=(A,lab)=>{const r=Array(11).fill('');r[0]=lab?{v:lab,s:XS.tot}:'';return r.concat(lmVals(A).map(v=>({v,s:XS.numtot})))};
 D.forEach(c=>{rows.push([{v:'Company Code + Name: '+c.co+' - '+c.coName,s:XS.hd}]);c.types.forEach(t=>{rows.push(['',{v:'Loan Type Code + Name: '+t.t+' - '+t.tName,s:XS.hd}]);t.orgs.forEach(o=>{rows.push(['','',{v:'Organization Code + Name: '+o.o+' - '+o.oName,s:XS.hd}]);o.rows.forEach(r=>{n++;rows.push(['','','',n,xT(r.l.nik),r.e.nama||r.l.name||'',xT(loanNo(r.l)),xD(String(r.l.created_at||r.l.effective_date).slice(0,10)),'No Interest',xD(loanEnd(r.l)),cur].concat(lmVals([r]).map(xN)))});rows.push(tl(o.rows))});rows.push(tl(t.orgs.flatMap(o=>o.rows)))});rows.push(tl(c.types.flatMap(t=>t.orgs.flatMap(o=>o.rows))))});
 rows.push(tl(D.flatMap(c=>c.types.flatMap(t=>t.orgs.flatMap(o=>o.rows))),'Total'));
 saveXlsx('Loan_Monthly_'+P.per,xlsxBook([{name:'Loan Monthly',rows,opt:{freezeRow:1,widths:[6,4,4,6,14,26,18,12,14,12,9,15,16,15,14,10]}}]));audit({action:'Export',route,record:'Loan Monthly '+P.per,detail:n+' loan(s)'})};

/* Employee Receivable Memo: loans paid off, and loans of employees transferred to another company or terminated, in a date range */
L('/rpt_loan_memo',{t:'rmemo',ti:'Employee Receivable Memo',c:'',f:''});
function memoRows(P){const a=P.a,b=P.b,s=rptSet(),out=[];
 /* movements and terminations grouped by employee once, not filtered again for every loan (the memo froze for about a minute, UI crawl 13-12-2026) */
 const grp=A=>{const m=new Map();(A||[]).forEach(x=>{if(!m.has(x.nik))m.set(x.nik,[]);m.get(x.nik).push(x)});return m},MV=grp(DB['/employee_movement']),TM=grp(DB['/employee_termination']);
 postedLoans().forEach(l=>{const e=empAny(l.nik),endP=loanEnd(l).slice(0,7),notes=[];
  (MV.get(l.nik)||[]).filter(m=>m.status==='Posted'&&m.after_company&&m.tanggal_efektif>=a&&m.tanggal_efektif<=b).forEach(m=>{const from=m.before_company||(m.before&&m.before.co)||'';if(from&&from===m.after_company)return;notes.push((s.note_trf||'')+' '+(from?from+' - ':'')+m.after_company)});
  (TM.get(l.nik)||[]).filter(t=>t.status==='Posted'&&t.tanggal_efektif>=a&&t.tanggal_efektif<=b).forEach(t=>notes.push((s.note_trm||'')+(t.nama_terminasi?' ('+t.nama_terminasi+')':'')));
  const lastDayPaid=endP+'-'+String(l.effective_date).slice(8,10),paidOff=lastDayPaid>=a&&lastDayPaid<=b;if(paidOff)notes.push(s.note_paid||'');
  if(!notes.length)return;const at=loanAt(l,b.slice(0,7));if(P.co&&e.kode_perusahaan!==P.co)return;
  out.push({l,e,at,co:nmOf('/perusahaan',e.kode_perusahaan)||e.kode_perusahaan||'',item:nmOf('/tipe_pinjaman',l.loan_type)||l.loan_type,range:dMon(l.effective_date)+' sd '+dMonY2(loanEnd(l)),note:notes.filter(Boolean).join('; ')})});
 return out.sort((x,y)=>String(x.co).localeCompare(y.co)||String(x.l.nik).localeCompare(y.l.nik))}
function memoDoc(P,R){const s=rptSet(),per=MON3[+P.b.slice(5,7)-1]+' '+P.b.slice(0,4),body=(s.memo_body||'').replace('{period}',per),cur=s.currency||'IDR';
 return '<div class="memo-doc"><div class="memo-lh"><b>'+esc(s.letter_name||'')+'</b><span>'+esc(s.addr1||'')+'</span><span>'+esc(s.addr2||'')+'</span><span>'+esc(s.phone||'')+'</span></div><h2>'+esc(s.memo_title||'')+'</h2>'+
  '<div class="memo-hd"><div><span>To</span>: '+esc(s.memo_to||'')+'</div><div class="r">From : '+esc(dMonY2(P.a))+' sd '+esc(dMonY2(P.b))+'</div><div><span>Cc</span>: '+esc(s.memo_cc||'')+'</div><div class="r">Date: '+esc(dMon(TODAY))+'</div><div><span>Re</span>: '+esc(s.memo_re||'')+'</div></div>'+
  '<p>'+esc(s.memo_open||'')+'</p><p>'+esc(body)+'</p><table class="memo-t"><thead><tr><th>NO.</th><th>Employee ID</th><th>Nama Karyawan</th><th>Perusahaan</th><th>No. Perjanjian</th><th>Nama Barang</th><th class="r">Nilai Perolehan</th><th class="r">Beban Karyawan</th><th>Periode Pemotongan &amp; Pelunasan</th><th class="r">Saldo Terakhir Per '+esc(dMon(P.b))+'</th><th>Periode Pelunasan</th><th>Catatan</th></tr></thead><tbody>'+
  (R.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.l.nik)+'</td><td>'+esc(r.e.nama||r.l.name||'')+'</td><td>'+esc(r.co)+'</td><td>'+esc(loanNo(r.l))+'</td><td>'+esc(r.item)+'</td>'+nCell(r.l.total)+nCell(loanInst(r.l))+'<td>'+esc(r.range)+'</td>'+nCell(r.at.out)+'<td>'+r.at.n+'/'+(+r.l.tenor||1)+'</td><td>'+esc(r.note)+'</td></tr>').join('')||'<tr><td colspan="12" class="mut">No loan paid off, transferred or terminated in this period.</td></tr>')+'</tbody></table><p class="mut small">Amounts in '+esc(cur)+'.</p>'+sigHtml('Employee Receivable Memo','',true)+'</div>'}
V.rmemo=route=>{const P=pst(route);P.b=P.b||TODAY;P.a=P.a||(TODAY.slice(0,7)+'-01');const R=memoRows(P),cos=[...new Set(postedLoans().map(l=>empAny(l.nik).kode_perusahaan).filter(Boolean))].sort().map(k=>[k,nmOf('/perusahaan',k)||k]);
 return ph('Employee Receivable Memo','Internal memo to Finance listing loans that were paid off, and loans of employees transferred to another company or terminated, in the selected period. Letterhead, recipients and texts are set in Report Settings.')+
  rpBar(route,P,'<label class="small">From <input data-chg="rmemod" data-k="a" value="'+dmy31(P.a)+'" placeholder="dd-mm-yyyy" style="width:120px"></label><label class="small">to <input data-chg="rmemod" data-k="b" value="'+dmy31(P.b)+'" placeholder="dd-mm-yyyy" style="width:120px"></label>'+coPick(route,P,cos),B('Print','rmemoprint',{i:'dl'})+B('Excel','rmemoxl',{p:1,i:'dl'}))+
  '<section class="card" style="padding:18px 20px;overflow:auto">'+memoDoc(P,R)+'</section>'};
CHG.rmemod=el=>{const P=pst('/rpt_loan_memo'),m=el.value.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);if(!m){toast('Use dd-mm-yyyy','err');return}P[el.dataset.k]=m[3]+'-'+m[2]+'-'+m[1];render()};
ACT.rmemoprint=()=>{const P=pst('/rpt_loan_memo');rptPrint('<div class="rp-page">'+memoDoc(P,memoRows(P))+'</div>')};
ACT.rmemoxl=()=>{const route='/rpt_loan_memo',P=pst(route),R=memoRows(P),s=rptSet(),per=MON3[+P.b.slice(5,7)-1]+' '+P.b.slice(0,4),hd=v=>({v,s:XS.hd});
 const rows=[[],['',xlTitle(s.letter_name||'')[0]],[],[],['',s.addr1||''],['',s.addr2||''],['',s.phone||''],[],[],[],['',xlTitle(s.memo_title||'')[0]],[],['','To    :',s.memo_to||'','','','','','','','','From : '+dMonY2(P.a)+' sd '+dMonY2(P.b)],['','Cc   :',s.memo_cc||'','','','','','','','','Date: '+dMon(TODAY)],['','Re   :',s.memo_re||''],[],['',s.memo_open||''],[],['',(s.memo_body||'').replace('{period}',per)],[],
  ['',hd('NO.'),hd('Employee ID'),hd('Nama Karyawan'),hd('Perusahaan'),hd('No.Perjanjian'),hd('Nama Barang'),hd('Nilai Perolehan'),hd('Beban karyawan'),hd('Periode Pemotongan & Pelunasan'),hd('Saldo Terakhir Per '+dMon(P.b)),hd('Periode pelunasan'),hd('Catatan')]];
 R.forEach((r,i)=>rows.push(['',i+1,xT(r.l.nik),r.e.nama||r.l.name||'',r.co,xT(loanNo(r.l)),r.item,xN(r.l.total),xN(loanInst(r.l)),r.range,xN(r.at.out),xT(r.at.n+'/'+(+r.l.tenor||1)),r.note]));
 const sg=sigRows('Employee Receivable Memo','',[1,8],true).map(r=>[''].concat(r));
 saveXlsx('Memo_Piutang_Karyawan_'+P.b,xlsxBook([{name:'Memo',rows:rows.concat(sg),opt:{merges:['B2:M2','B5:M5','B6:M6','B7:M7','B11:M11'],widths:[2,6,14,26,30,16,20,15,14,26,18,12,24]}}]));audit({action:'Export',route,record:'Employee Receivable Memo',detail:R.length+' loan(s)'})};

/* =====================================================================
   EMPLOYEE · Facecard
   ===================================================================== */
L('/rpt_facecard',{t:'rface',ti:'Facecard',c:'',f:''});
function fcData(e){const X=pmX(e.nik)||{},s=rptSet(),jl=refFind('/tingkat_jabatan',e.kode_tingkat_jabatan)||{},ed=(X.education||[]).filter(z=>z.tipe!=='Non Formal'),hi=ed.find(z=>z.terakhir==='Yes')||ed.slice().sort((a,b)=>(+b.lulus||0)-(+a.lulus||0))[0]||{};
 const pa=(DB['/performance_appraisal']||[]).filter(r=>r.nik===e.nik).sort((a,b)=>b.year-a.year).slice(0,Math.max(1,+s.fc_pa||3)),pdr=(DB['/pdr_result']||[]).filter(r=>r.nik===e.nik).sort((a,b)=>b.year-a.year).slice(0,Math.max(1,+s.fc_pdr||3));
 const jh=(X.jobh||[]).slice().sort((a,b)=>String(b.efektif).localeCompare(a.efektif)),dayBefore=d=>{const t=new Date(d+'T00:00:00');t.setDate(t.getDate()-1);return dstr(t)};
 const hist=jh.map((h,i)=>'- '+dMon(h.efektif)+' - '+(i?dMon(dayBefore(jh[i-1].efektif)):'Present')+' ('+(h.jab||'')+(h.lvl?' Gol '+(!i&&h.lvl===e.tingkat_jabatan&&e.kode_tingkat_jabatan?e.kode_tingkat_jabatan:(((DB['/tingkat_jabatan']||[]).find(t=>t.nama===h.lvl)||{}).kode||h.lvl)):'')+')');
 const exp=(X.jobexp||[]).slice().sort((a,b)=>String(b.mulai).localeCompare(a.mulai)).map(j=>'- '+(j.pers||'')+' ( '+dDash(j.mulai)+' - '+(j.akhir?dDash(j.akhir):'Present')+' ) - '+(j.jab||''));
 return {e,title:s.fc_title||'',los:ymStr(ymDiff(e.tanggal_bergabung)),age:ymStr(ymDiff(e.tanggal_lahir)),birth:[e.tempat_lahir,dDash(e.tanggal_lahir)].filter(Boolean).join(' - '),lvl:[e.kode_tingkat_jabatan,jl.nama||e.tingkat_jabatan].filter(Boolean).join(' - '),ptkp:ptkpOf(e.nik)||'',edu:{lvl:hi.jenjang||'',maj:hi.jurusan||'',inst:hi.inst||''},pa,pdr,hist,exp,nPa:Math.max(1,+s.fc_pa||3),nPdr:Math.max(1,+s.fc_pdr||3)}}
function fcHtml(d,no){const e=d.e,kv=(a,b)=>'<div><span>'+esc(a)+'</span><b>'+esc(b||'-')+'</b></div>',yrs=(A,n,f)=>{const o=A.slice();while(o.length<n)o.push(null);return o};
 const paY=yrs(d.pa,d.nPa),pdrY=yrs(d.pdr,d.nPdr);
 return '<div class="fc-doc"><div class="fc-no">No '+no+'</div><div class="fc-title">'+esc(d.title)+'</div><h3>Employee Personal Data</h3><div class="fc-kv">'+kv('Employee ID',e.nik)+kv('Join Date',dDash(e.tanggal_bergabung))+kv('Employee Name',e.nama)+kv('LoS',d.los)+kv('Job Title',e.posisi)+kv('Birth Place & Date',d.birth)+kv('Job Level',d.lvl)+kv('Age',d.age)+kv('Employment Type',e.tipe_karyawan)+kv('PTKP Status',d.ptkp)+'</div>'+
  '<h3>Education</h3><table class="fc-t"><tr><th>Education Level</th><th>Education Major</th><th>Institution</th></tr><tr><td>'+esc(d.edu.lvl||'-')+'</td><td>'+esc(d.edu.maj||'-')+'</td><td>'+esc(d.edu.inst||'-')+'</td></tr></table>'+
  '<h3>Performance Appraisal</h3><table class="fc-t"><tr>'+paY.map((r,i)=>'<th>PA '+(r?r.year:'')+'</th>').join('')+'</tr><tr>'+paY.map(r=>'<td>'+esc(r?r.rating:'-')+'</td>').join('')+'</tr></table>'+
  '<h3>People Development Review (PDR)</h3><table class="fc-t"><tr>'+pdrY.map(r=>'<th>PDR '+(r?r.year:'')+'</th>').join('')+'</tr><tr>'+pdrY.map(r=>'<td>'+esc(r?r.result:'-')+'</td>').join('')+'</tr></table>'+
  '<h3>Job History</h3><div class="fc-l">'+(d.hist.map(esc).join('<br>')||'-')+'</div><h3>Job Experience</h3><div class="fc-l">'+(d.exp.map(esc).join('<br>')||'-')+'</div></div>'}
function fcSheet(d,no){const e=d.e,T=v=>({v,s:XS.hd}),rows=[[],[],[],['','',T('No'),no],[],[],[],['','',xlTitle(d.title)[0]],[],['','',T('Employee Personal Data')],[],[],
  ['','','Employee ID',xT(e.nik),'','Join Date',xD(e.tanggal_bergabung)],['','','Employee Name',e.nama,'','LoS',d.los],['','','Job Title',e.posisi||'','','Birth Place & Date',d.birth],['','','Job Level',d.lvl,'','Age',d.age],['','','Employment Type',e.tipe_karyawan||'','','PTKP Status',d.ptkp],[],
  ['','',T('Education')],[],['','',T('Education Level'),'',T('Education Major'),'',T('Institution')],['','',d.edu.lvl,'',d.edu.maj,'',d.edu.inst],[],['','',T('Performance Appraisal')],[]];
 const three=(A,n,lab,f)=>{const o=A.slice(0,3);while(o.length<3)o.push(null);return [['','',T(lab+' '+(o[0]?o[0].year:'')),'',T(lab+' '+(o[1]?o[1].year:'')),'',T(lab+' '+(o[2]?o[2].year:''))],['','',o[0]?o[0][f]:'','',o[1]?o[1][f]:'','',o[2]?o[2][f]:'']]};
 rows.push(...three(d.pa,d.nPa,'PA','rating'));rows.push([],['','',T('People Development Review (PDR)')],[]);rows.push(...three(d.pdr,d.nPdr,'PDR','result'));rows.push([],['','',T('Job History')],[]);d.hist.forEach(h=>rows.push(['','',h]));rows.push([],['','',T('Job Experience')],[]);d.exp.forEach(h=>rows.push(['','',h]));
 const mg=['C10:H10','C19:H19','C21:D21','E21:F21','G21:H21','C22:D22','E22:F22','G22:H22','C24:H24','C26:D26','E26:F26','G26:H26','C27:D27','E27:F27','G27:H27','C29:H29','C31:D31','E31:F31','G31:H31','C32:D32','E32:F32','G32:H32'];
 return {rows,opt:{merges:mg,widths:[1.7,0.5,22,26,4,23,22,10]}}}
/* nothing is listed until Search, Enter or a chosen employee (the user, 15-12-2026: the screen must not be heavy); every word of the search counts, in any order */
function fcRows(P){if(!P.go)return [];const T=String(P.qa||'').toLowerCase().split(/[\s.,;]+/).filter(Boolean),co=P.coa||'';
 return EMP().filter(e=>{if(!e||!e.nik||(co&&e.kode_perusahaan!==co))return false;if(!T.length)return true;const t=(e.nik+' '+e.nama+' '+(e.posisi||'')).toLowerCase();return T.every(w=>t.includes(w))})}
const fcGo=()=>{const P=pst('/rpt_facecard'),i=document.getElementById('fcq');if(i)P.q=i.value;P.qa=String(P.q||'').trim();P.coa=P.co||'';P.go=1;P.cur='';P.sel=[];render()};
ACT.fcgo=()=>fcGo();
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='fcq'){e.preventDefault();setTimeout(fcGo,0)}});
V.rface=route=>{const P=pst(route),R=fcRows(P),sel=new Set(P.sel||[]);if(!R.some(e=>e.nik===P.cur))P.cur=R[0]&&R[0].nik;const cur=R.find(e=>e.nik===P.cur);
 const cos=[...new Set(EMP().map(e=>e.kode_perusahaan))].sort().map(k=>[k,nmOf('/perusahaan',k)||k]);
 return ph('Facecard','One-page profile per employee: personal data, education, performance appraisal, PDR, job history and job experience. Select employees and export to Excel (one sheet per employee) or print.',B('Print selected ('+sel.size+')','fcprint',{i:'dl',dis:!sel.size})+B('Excel selected ('+sel.size+')','fcxl',{p:1,i:'dl',dis:!sel.size}))+
  '<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:16px">'+coPick(route,P,cos)+'<label class="sin">'+ic('srch',16)+'<input id="fcq" data-chg="fcq" value="'+esc(P.q||'')+'" placeholder="Search employee ID or name" aria-label="Search employee" autocomplete="off"></label>'+B('Search','fcgo',{sm:1,p:1,i:'srch'})+'<span class="mut small">'+(P.go?R.length+' employee(s)':'')+'</span></div>'+
  '<div class="grid" style="grid-template-columns:minmax(260px,340px) minmax(0,1fr);gap:16px;align-items:start"><section class="card" style="overflow:hidden"><div class="tbar"><label class="small"><input type="checkbox" data-chg="fcall"'+(R.length&&R.every(e=>sel.has(e.nik))?' checked':'')+' aria-label="Select all"> Select all</label></div><div class="sl-list">'+R.slice(0,300).map(e=>'<div class="sl-it'+(e.nik===P.cur?' on':'')+'"><input type="checkbox" data-chg="fcsel" data-id="'+esc(e.nik)+'"'+(sel.has(e.nik)?' checked':'')+' aria-label="Select '+esc(e.nama)+'"><button data-act="fccur" data-id="'+esc(e.nik)+'"><b>'+esc(e.nama)+'</b><small>'+esc(e.nik)+' · '+esc(e.posisi||'')+'</small></button></div>').join('')+(R.length>300?'<p class="mut small" style="padding:8px 12px">Showing 300 of '+R.length+'. Narrow the search.</p>':'')+'</div></section>'+
  '<section class="card" style="padding:18px 20px">'+(cur?fcHtml(fcData(cur),1):'<p class="empty">'+(P.go?'No employee.':'Choose the company or type an employee ID or name, then Search (or Enter, or choose a suggestion).')+'</p>')+'</section></div>'};
ACT.fccur=id=>{pst('/rpt_facecard').cur=id;render()};
CHG.fcq=el=>{pst('/rpt_facecard').q=el.value;if(el.dataset.eschosen==='1'){delete el.dataset.eschosen;fcGo()}};
CHG.fcsel=el=>{const P=pst('/rpt_facecard'),s=new Set(P.sel||[]);el.checked?s.add(el.dataset.id):s.delete(el.dataset.id);P.sel=[...s];render()};
CHG.fcall=el=>{const P=pst('/rpt_facecard');P.sel=el.checked?fcRows(P).map(e=>e.nik):[];render()};
const fcSel=()=>(pst('/rpt_facecard').sel||[]).map(empBy).filter(Boolean);
ACT.fcprint=()=>{const E=fcSel();if(!E.length)return;rptPrint(E.map((e,i)=>'<div class="rp-page">'+fcHtml(fcData(e),i+1)+'</div>').join(''));audit({action:'Print',route:'/rpt_facecard',record:'Facecard',detail:E.length+' employee(s)'})};
ACT.fcxl=()=>{const E=fcSel();if(!E.length)return;const used={};saveXlsx('Facecard',xlsxBook(E.map((e,i)=>{let n=String(e.nik).slice(0,28)||('FC'+(i+1));while(used[n])n=n+'_';used[n]=1;return Object.assign({name:n},fcSheet(fcData(e),i+1))})));audit({action:'Export',route:'/rpt_facecard',record:'Facecard',detail:E.length+' employee(s)'})};

/* =====================================================================
   REPORT CENTER · one place, grouped by category, and the Reports menu built from it
   ===================================================================== */
const RCAT=[
 {g:'rpt-emp',p:'EMP',l:'Employee Reports',i:'users',items:[['Facecard','/rpt_facecard','One-page profile per employee: personal data, education, appraisal, PDR, job history and experience.',1],['Employee Standard Reports','/search_employee','Templates 01–09 in Search Employee (personal data, family, education, address, …): choose a template and export.',0,'nonav']]},
 {g:'rpt-pay',p:'PAY',l:'Payroll Reports',i:'wallet',items:[['Salary Slip','/salary_slip','Payslip per employee, print or save as PDF.'],['Salary Analysis','/salary_analysis','Payroll per employee and component for a month.'],['Rekap & Detail Upah','/rpt_upah','Wage components per company and payroll location, with employee detail.',1],['Rekap & Detail Non Upah','/rpt_nonupah','Non-wage components per company and payroll location, with employee detail.',1],['Salary Payment','/rpt_salary_payment','Paid salary per employee and bank account, Upah and Non Upah apart, as the Excel file of the payment.',1],['Payroll Report TER','/report_ter','Monthly PPh 21 TER per employee.'],['Payroll Report Final','/report_final','Year-end PPh 21 per employee.'],['THR Analysis','/thr_analysis','THR per employee (THR Lebaran and THR Natal).'],['C&B Diary','/trn_cnb_diary','Log of salary changes.']]},
 {g:'rpt-tax',p:'TAX',l:'Tax (PPh 21) Reports',i:'file',items:[['Rekap PPh 21','/rpt_pph_rekap','PPh 21 per company and KPP, previous vs selected month, with over-payment carried forward.',1],['e-Bupot 21 Monthly (BPMP)','/bupot_bulanan','Upload file for e-Bupot monthly.'],['e-Bupot A1 Resign / KPP Move','/bupot_a1','A1 for resigned employees or KPP moves.'],['PPh21 Final','/pph_correction','PPh 21 before and after, for a termination that was posted after the payroll of its month.',0,'nonav']]},
 {g:'rpt-bpjs',p:'BPJ',l:'BPJS Reports',i:'shield',items:[['Rekap Jamsostek (BPJS TK)','/rpt_jamsostek','HC and contributions per provider: system vs SIPP, with e-payment code.',1],['Rekap Astek (BPJS TK Programmes)','/rpt_astek','JKK, JKM, JHT and JP per company and provider.',1],['Rekap BPJS Kesehatan','/rpt_bpjs_kes','Payroll vs BPJS Kesehatan invoice per company and BU code.',1],['BPJS TK Upload Files','/bpjs_tk_report','SIPP upload files: template_tk (new worker, new member), template_tk_lanjutan (new worker, existing member), template_tk_na (resigned).',1]]},
 {g:'rpt-loan',p:'LOAN',l:'Loan Reports',i:'list',items:[['Loan Monthly','/rpt_loan_monthly','Loan amount, paid principal and outstanding per company, loan type and organization.',1],['Employee Receivable Memo','/rpt_loan_memo','Memo to Finance: loans paid off, transferred or terminated employees.',1]]},
 {g:'rpt-chk',p:'CHK',l:'Checks & Reconciliation',i:'check',items:[['Performance Allowance, Prorate & Leave Travel Check','/payroll_rule_check','Check the special payroll rules per employee.']]},
 {g:'rpt-set',p:'SET',l:'Report Setup',i:'sliders',items:[['Report Settings','/report_settings','Letterhead, memo texts, facecard and BPJS options.'],['Report Category','/report_category','Business group, region and job level group used as report filters.'],['Report Signatory','/report_signatory','Names and titles in the signature blocks.']]}];
(function(){const top=NAV.find(n=>n.g==='rpt');if(!top||top.__37)return;top.__37=1;top.l='Reports';
 const take=r=>{const p=IDX[r];if(!p)return null;const n=p[p.length-1],par=p.length>1?p[p.length-2]:null;if(par&&par.k){const i=par.k.indexOf(n);if(i>=0)par.k.splice(i,1)}return n};
 const rc=take('/report_center')||N('Report Center','/report_center');
 /* each report sits in a "Report" group of its own module (the user, 03-12-2026); the Reports menu keeps the Report Center,
    the builders and the report setup */
 const HOME={'rpt-emp':'emp','rpt-pay':'pay','rpt-tax':'tax','rpt-bpjs':'bpjs','rpt-loan':'loan'},ONE={'/payroll_rule_check':'pay'};
 const rptGroup=m=>{const mod=NAV.find(n=>n.g===m);if(!mod||!mod.k)return null;let g=mod.k.find(x=>x.g===m+'-rpt');
  if(!g){g={g:m+'-rpt',l:'Report',k:[]};const i=mod.k.findIndex(x=>x.k&&/^setup/i.test(x.l||''));i<0?mod.k.push(g):mod.k.splice(i,0,g);IDX['g:'+g.g]=[mod,g]}return [mod,g]};
 const groups=RCAT.map(c=>{const g={g:c.g,l:c.l,k:[]};c.items.forEach(it=>{if(it[4]==='nonav')return;let n=take(it[1]);if(!n){n=N(it[0],it[1]);LEAVES.push(n)}
  const home=rptGroup(ONE[it[1]]||HOME[c.g]);const [owner,grp]=home||[top,g];grp.k.push(n);n.top=owner;IDX[it[1]]=[owner,grp,n];IDX_R[it[1]]=n;LIVE.add(it[1])});IDX['g:'+c.g]=[top,g];return g}).filter(g=>g.k.length);
 top.k=[rc].concat(groups);rc.top=top;IDX['/report_center']=[top,rc];IDX_R['/report_center']=rc;if(!LEAVES.includes(rc))LEAVES.push(rc);LIVE.add('/report_center');
 const prune=list=>{for(let i=list.length-1;i>=0;i--){const n=list[i];if(n.k&&n!==top){prune(n.k);if(!n.k.length)list.splice(i,1)}}};prune(NAV);
 const tr=IDX['g:tax-r'];if(tr)tr[tr.length-1].l='Tools'})();
/* Salary Payment reads the payments of the server (port 3200); 41-hris-payroll.js gives the page */
L('/rpt_salary_payment',{t:'rsp',ti:'Salary Payment',c:'',f:''});V.rsp=()=>ph('Salary Payment','')+'<div class="card empty">This report reads the payments on the server (port 3200).</div>';
L('/report_center',{t:'rcenter',ti:'Report Center',c:'',f:''});
V.rcenter=()=>{let n=0;return ph('Report Center','All reports in one place, grouped by category. Click a report to open it.')+
 '<div class="rc-grid">'+RCAT.map(c=>'<section class="card rc-card"><div class="rc-h">'+ic(c.i,18)+'<b>'+esc(c.l)+'</b><span class="mut small">'+c.items.length+' report(s)</span></div><ol class="rc-l">'+c.items.map((it,i)=>{n++;return '<li><button data-act="nav" data-id="'+esc(it[1])+'"><span class="rc-code">'+c.p+'-'+pad(i+1,2)+'</span><span><b>'+esc(it[0])+(it[3]?' <span class="rc-new">New</span>':'')+'</b><small>'+esc(it[2])+'</small></span></button></li>'}).join('')+'</ol></section>').join('')+'</div>'};
const _mhome37=V.mhome;V.mhome=route=>CFG[route]&&CFG[route].mod==='rpt'?V.rcenter():_mhome37(route);
