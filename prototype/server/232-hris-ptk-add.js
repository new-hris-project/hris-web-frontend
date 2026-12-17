/* ===== Add PTK in HRIS (the user, 17-12-2026) =====
   A PTK is made by a superior in MSS. A vacant position without a superior who can request it (e.g. a G position with no H above) is
   requested here by whoever has Add on Employee Request. The portal lists those positions (talent-requests/slots) and refuses the
   others. Approvers above the position still approve (PTK Rule); without one the PTK is approved at once. The fields are the ones of the
   MSS form (api-portal-recruitment TalentRequestStoreRequest). */
{const R='/recruitment_employee_request';
 const nm=o=>o?(o.nama||o.nik||''):'';
 const LV=[['tidak_perlu','Not needed'],['dasar','Basic'],['menengah','Intermediate'],['mahir','Advanced']],LANG=[['English','en'],['Mandarin','zh'],['Indonesia','id']];
 const LNAME={English:'English',Mandarin:'Mandarin',Indonesia:'Indonesian'};
 const where=s=>[nm(s.department),nm(s.lokasi),s.kode_group_tingkat_jabatan?'Level '+s.kode_group_tingkat_jabatan:''].filter(Boolean).join(' · ');
 const names=L=>L.map(nm).filter(Boolean).join(L.length>1?', ':'');
 const box=(c,t)=>'<div class="rec-note" style="--nc:'+c+'">'+t+'</div>';

 const openAdd=(s,pre,types)=>{const old=s.last_holder,ap=pre.approvers||[],vf=pre.verifiers||[];
  const month=v=>(types.find(x=>x.kode===v)||{}).bulan||0;
  const both=(k,l)=>v=>!v['lw_'+k]===!v['ls_'+k]?'':'Choose both levels of '+l;
  const F=[{g:'Request'},
   {k:'tanggal_dibutuhkan',l:'Needed Date',t:'date',req:1,chk:v=>v.tanggal_dibutuhkan&&v.tanggal_dibutuhkan<recToday()?'The date cannot be before today':''},
   {k:'kode_tipe_karyawan',l:'Kind of Hire',t:'sel',req:1,opts:()=>types.map(x=>[x.kode,x.nama]),clr:['durasi_bulan']},
   {k:'durasi_bulan',l:'Duration',lf:v=>'Duration in Months ('+month(v.kode_tipe_karyawan)+' when empty)',t:'int',show:v=>month(v.kode_tipe_karyawan)>0,chk:v=>{const n=+v.durasi_bulan;return v.durasi_bulan&&(n<1||n>600)?'Use 1 to 600 months':''}}];
  if(old)F.push({k:'keterangan_penggantian',l:'Why '+(nm(old)||'this person')+' Is Replaced',t:'sel',req:1,msg:'Choose why this person is replaced',opts:()=>[['resign','Resigned'],['promosi','Promoted'],['mutasi','Transferred'],['terminasi','Terminated'],['pensiun','Retired']]},
   {k:'tanggal_terakhir_bekerja',l:'Last Working Day',t:'date'});
  F.push({k:'alasan_permohonan',l:'Reason for the Request',t:'area',req:1,w:1,max:2000},
   {k:'is_dianggarkan',l:'Budgeted',t:'tog',def:true},{k:'is_rahasia',l:'Confidential',t:'tog'},
   {k:'is_diiklankan',l:'Post to Web Career',t:'tog',def:true,show:v=>!v.is_rahasia},
   {g:'Job'},{k:'deskripsi_pekerjaan',l:'Tasks & Responsibilities',t:'area',rows:5,w:1},{k:'kompetensi_wajib',l:'Must-have Competencies',t:'area',w:1},{k:'kompetensi_tambahan',l:'Nice-to-have Competencies',t:'area',w:1},
   {g:'Candidate'},{k:'pendidikan_minimum',l:'Minimum Education',t:'sel',opts:()=>['SMA/SMK','D1/D2/D3','D4/S1','S2/S3'].map(x=>[x,x])},{k:'jurusan',l:'Major',t:'text',max:255},
   {k:'pengalaman_minimum_tahun',l:'Minimum Experience (Years)',t:'dec',req:1,def:0,chk:v=>{const n=recNum(v.pengalaman_minimum_tahun);return n!=null&&(n<0||n>99.9)?'Use 0 to 99.9 years':''}},
   {k:'status_pernikahan',l:'Marital Status',t:'sel',opts:()=>[['menikah','Married'],['lajang','Single'],['tidak_ditentukan','Not specified']]},
   {k:'usia_min',l:'Minimum Age',t:'int',chk:v=>v.usia_min&&(+v.usia_min<15||+v.usia_min>99)?'Use 15 to 99':''},
   {k:'usia_maks',l:'Maximum Age',t:'int',chk:v=>v.usia_maks&&(+v.usia_maks<15||+v.usia_maks>99)?'Use 15 to 99':v.usia_maks&&v.usia_min&&+v.usia_maks<+v.usia_min?'Cannot be below the minimum age':''},
   {g:'Languages'});
  LANG.forEach(([l,k])=>F.push({k:'lw_'+k,l:LNAME[l]+' Written',t:'sel',opts:()=>LV,chk:both(k,LNAME[l])},{k:'ls_'+k,l:LNAME[l]+' Spoken',t:'sel',opts:()=>LV}));
  F.push({g:'Preferences'},{k:'preferensi_industri',l:'Industries',t:'area',rows:2},{k:'preferensi_wilayah',l:'Regions',t:'area',rows:2},{k:'preferensi_perusahaan_universitas',l:'Companies / Universities',t:'area',rows:2},{k:'informasi_lain',l:'Other Information',t:'area',rows:2});
  recForm({t:'Add PTK',sub:nm(s.posisi)+' · '+where(s),w:820,ok:'Submit PTK',F,
   prep:v=>{['deskripsi_pekerjaan','kompetensi_wajib','kompetensi_tambahan'].forEach(k=>v[k]=pre[k]||'');if(old)v.tanggal_terakhir_bekerja=old.tanggal_terakhir_bekerja||''},
   top:()=>'<p class="small" style="margin:0 0 8px">'+(old?'Replacement of <b>'+esc(nm(old))+'</b> ('+esc(old.nik)+')':'New position: nobody held this seat before')+'</p>'+
    (ap.length?box('#2563eb','Approved in MSS by <b>'+esc(names(ap))+'</b>'+(vf.length?', then verified by <b>'+esc(vf.map(nm).join(' or '))+'</b>':'')+', then OD verifies it.'):
     box('#16a34a','<b>Auto approved</b>: there is no approver above this position in the structure. '+(vf.length?'It goes to <b>'+esc(vf.map(nm).join(' or '))+'</b> for verification, then to OD.':'It goes straight to OD verification.'))),
   body:(v,b)=>{const o={id_struktur_organisasi_detail:s.id_struktur_organisasi_detail,alasan_kebutuhan:old?'penggantian':'posisi_baru',kategori_kebutuhan:old?'penggantian':'penambahan',bahasa:[]};
    Object.keys(b).forEach(k=>{if(!/^l[ws]_/.test(k))o[k]=b[k]});
    if(old)o.nik_digantikan=old.nik;
    o.is_diiklankan=!b.is_rahasia&&!!b.is_diiklankan;
    const m=month(b.kode_tipe_karyawan);o.durasi_bulan=m?b.durasi_bulan||m:null;
    LANG.forEach(([l,k])=>{if(b['lw_'+k])o.bahasa.push({bahasa:l,level_tertulis:b['lw_'+k],level_lisan:b['ls_'+k]})});return o},
   go:b=>rpApi('POST','talent-requests',b),
   after:j=>{const P=xp(R);P.st='';P.pg=1;P.f='';P.card='';if(j&&j.data&&j.data.kode)P.sel=j.data.kode;render()}})};

 let busy=false;
 ACT.pqadd=()=>{let L=[];
  recPick({t:'Add PTK: choose the vacant position',search:async q=>{L=(await rpApi('GET','talent-requests/slots?search='+encodeURIComponent(q))).data||[];
    if(!L.length)throw new Error(q?'No such position. Only a vacant position that nobody above it can request in MSS is listed here.':'No position to request here: every vacant position has a superior who can request it in MSS.');
    return L.map(s=>[String(s.id_struktur_organisasi_detail),[nm(s.posisi),where(s)].filter(Boolean).join(' · ')])},
   done:async id=>{const s=L.find(x=>String(x.id_struktur_organisasi_detail)===String(id));if(!s||busy)return;busy=true;
    try{const [p,t]=await Promise.all([rpApi('GET','talent-requests/prefill?id_struktur_organisasi_detail='+id),rpApi('GET','tipe-karyawan/dropdown')]);
     openAdd(s,p.data||{},(t.data||[]).filter(x=>x.check_so))}catch(e){toast(e.message,'err')}busy=false}})};
}
