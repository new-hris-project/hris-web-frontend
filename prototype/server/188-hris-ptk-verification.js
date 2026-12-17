/* ===== Recruitment › Configuration › PTK Verification (the user, 17-12-2026) =====
   Some PTKs are verified by one more person after the superiors approved in MSS and before OD: the PTKs whose location is listed
   here. One row = a location and an employee who verifies; several rows of a location = any one of them is enough. A location
   without an active row needs no verification. HRIS master /ptk_verification (schema.json), read by api-employee-self-service and
   the recruitment portal through API v1 (masters/ptk-verifiers). Whether a PTK needs it is kept on the PTK when it is made. */
const PTKV='/ptk_verification';
L(PTKV,{ti:'PTK Verification',su:'Who verifies a PTK of a location, after the superiors approve it in MSS and before OD. Add a row per person; one of them is enough. A location that is not listed goes straight to OD.',
 add:'Add Verifier',q:'Search location or employee...',st:1,c:'Location#kode_lokasi|Location Name#nama_lokasi|NIK#nik|Verified By#nama|Updated',
 f:'Location*:ref=/lokasi>kode_lokasi,nama_lokasi|Verified By*#nik:emp>nik,nama'});LIVE.add(PTKV);
/* the menu: after PTK Rule */
{const path=IDX['g:rec-t'],grp=path&&path[path.length-1];
 if(grp&&!grp.k.some(x=>x.r===PTKV)){const n=I('PTK Verification',PTKV,'R',null,'Configuration'),i=grp.k.findIndex(x=>x.r==='/ptk_rule');
  grp.k.splice(i<0?grp.k.length:i+1,0,n);n.top=path[0];IDX[n.r]=path.concat([n]);IDX_R[n.r]=n;LEAVES.push(n)}}
/* the server keeps the NIK; the name comes from the employee list on the screen */
{const pg0=page;page=function(){if(S.v===PTKV)(DB[dsOf(PTKV)]||[]).forEach(r=>{const e=empAny(r.nik);if(e&&e.nama)r.nama=e.nama});return pg0.apply(this,arguments)}}
/* a short list: searched on the screen, because the location and employee names are not stored in the server's record */
{const on0=xmOn;xmOn=function(r){return r===PTKV?false:on0.apply(this,arguments)}}
