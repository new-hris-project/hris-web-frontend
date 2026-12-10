/* ===== Medical · Medical Dashboard and Medical Recap, as in the old HRIS app (the user, 10-12-2026) =====
   Old app: lib/modules/ess/om_transaction/{medical_dashboard, medical_recap}. Spec: recruitment-parity/specs/spec-medical.md.
   API (copied from api-hris d91fdc6f into hris-backend, without the data scope): GET dashboard_medical?from&to&kode_perusahaan&kode_department,
   GET report_medical_rekap?from&to&kode_perusahaan&kode_department&text (approved claims by request date).
   Rights: menu /ess_medical_dashboard (view); menu /ess_medical_recap (view) + its Export button.
   The Medical Recap of 56 (module_records, HRIS medical) is replaced by this one. Texts are those of the old screens. */
{const MDSH='/ess_medical_dashboard',MRC='/ess_medical_recap',enc=encodeURIComponent;
 L(MDSH,{ti:'Medical Dashboard',c:'',f:''});LIVE.add(MDSH);navAdd30('med',N('Medical Dashboard',MDSH),true);
 const int=v=>Math.round(+v||0),rp=v=>'Rp '+int(v).toLocaleString('id-ID'),juta=v=>(int(v)/1e6).toLocaleString('id-ID',{maximumFractionDigits:1});
 const tbl=(H,R,e)=>xTable(H.map(h=>Array.isArray(h)?h:[h]),R,e);
 const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
 /* cut-off: the 12th of last month to the 11th of this month */
 const cut=b=>{const n=new Date();return [ymd(new Date(n.getFullYear(),n.getMonth()-1-b,12)),ymd(new Date(n.getFullYear(),n.getMonth()-b,11))]};
 const PRE=()=>[['This cut-off (12–11)'].concat(cut(0)),['Previous cut-off'].concat(cut(1))];
 const st=r=>{const P=xp(r);if(!P.from){[P.from,P.to]=cut(0);P.co='';P.dp='';P.q=''}return P};
 const qs=P=>'from='+P.from+'&to='+P.to+(P.co?'&kode_perusahaan='+enc(P.co):'')+(P.dp?'&kode_department='+enc(P.dp):'');
 const load=(r,api)=>{const P=st(r);P.busy=1;render();medApi('GET',api+'?'+qs(P)+(r===MRC&&P.q?'&text='+enc(P.q):'')).then(j=>{P.res=j;P.err=''},e=>{P.err=e.message}).then(()=>{P.busy=0;if(S.v===r)render()})};
 const filters=(r,label)=>{const P=st(r),fo=(P.res&&P.res.filter_options)||{},pr=PRE(),on=pr.find(x=>x[1]===P.from&&x[2]===P.to);
  const sel=(k,all,L)=>'<select data-chg="mdf" data-r="'+r+'" data-k="'+k+'" aria-label="'+esc(all)+'"><option value="">'+esc(all)+'</option>'+(L||[]).map(o=>'<option value="'+esc(o.kode)+'"'+(String(P[k])===String(o.kode)?' selected':'')+'>'+esc(o.nama)+'</option>').join('')+'</select>';
  return '<div class="rd-c rd-fb" style="margin-bottom:12px"><div class="rd-seg" role="group" aria-label="'+esc(label)+' presets">'+pr.map((x,i)=>'<button type="button" class="'+(on===x?'on':'')+'" data-act="mdpre" data-id="'+r+'|'+i+'">'+esc(x[0])+'</button>').join('')+'</div>'+
   '<label class="small mut">'+esc(label)+' <input type="date" value="'+esc(P.from)+'" data-chg="mdrng" data-r="'+r+'" data-k="from" aria-label="'+esc(label)+' from"></label><label class="small mut">to <input type="date" value="'+esc(P.to)+'" data-chg="mdrng" data-r="'+r+'" data-k="to" aria-label="'+esc(label)+' to"></label>'+
   '<label class="small mut">Company '+sel('co','All companies',fo.perusahaan)+'</label><label class="small mut">Division '+sel('dp','All divisions',fo.department)+'</label></div>'};
 const reload=r=>load(r,r===MDSH?'dashboard_medical':'report_medical_rekap');
 ACT.mdpre=id=>{const [r,i]=id.split('|'),P=st(r),x=PRE()[+i];P.from=x[1];P.to=x[2];reload(r)};
 CHG.mdrng=el=>{const r=el.dataset.r,P=st(r);if(!el.value)return;P[el.dataset.k]=el.value;if(P.from>P.to){if(el.dataset.k==='from')P.to=P.from;else P.from=P.to}reload(r)};
 CHG.mdf=el=>{const r=el.dataset.r;st(r)[el.dataset.k]=el.value;reload(r)};
 const card=(t,hint,body,trail)=>'<div class="rd-c rd-p"><div class="rd-ph"><div><h3>'+esc(t)+'</h3>'+(hint?'<div class="sub">'+esc(hint)+'</div>':'')+'</div>'+(trail?'<div style="margin-left:auto">'+trail+'</div>':'')+'</div>'+body+'</div>';
 const empty=t=>'<div class="rd-emp">'+esc(t)+'</div>';
 const bar=(f,c)=>'<div class="rd-bar" style="height:8px"><i style="width:'+Math.max(0,Math.min(100,f*100)).toFixed(1)+'%;background:'+c+'"></i></div>';
 const SL={waiting_superior:'Waiting superior',waiting_om:'Waiting OM',pending_superior:'Waiting superior',approved:'Approved',rejected:'Rejected'};
 const stPill=s=>btPill(SL[s]||s,s==='approved'?'green':s==='waiting_om'?'amber':s==='rejected'?'red':'grey');

 /* ---------- Medical Dashboard (screen_medical_dashboard.dart) ---------- */
 const dash=()=>{const r=MDSH,P=st(r);if(!P.res&&!P.busy&&!P.err)reload(r);
  const head=ph('Medical Dashboard','Claims in process and approved spend, by request date')+filters(r,'Cut-off');
  if(P.err&&!P.res)return head+'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.err)+'</span></div>';
  if(!P.res)return head+'<div class="card" style="padding:18px">Loading…</div>';
  const d=P.res,k=d.kpi||{},om=k.waiting_om||{},sup=k.waiting_superior||{},ap=k.approved||{},rj=k.rejected||{},dec=int(rj.decided);
  const kpi=(c,l,v,n)=>'<div class="rd-c btd-kpi"><div class="l"><i style="background:'+c+'"></i>'+esc(l)+'</div><div class="v">'+esc(v)+'</div><div class="d">'+esc(n||'')+'</div></div>';
  const avgN=k.prev_avg_per_claim==null?'No approved claim in the previous cut-off':(int(k.avg_per_claim)>=int(k.prev_avg_per_claim)?'▲ ':'▼ ')+'vs '+rp(k.prev_avg_per_claim)+' previous cut-off';
  const kpis='<div class="btd-g5" style="display:grid;gap:12px;margin-bottom:12px">'+kpi('#D97706','Waiting for OM',String(int(om.count)),om.oldest_days==null?'Nothing waiting':'Oldest '+om.oldest_days+' days')+
   kpi('#64748B','Waiting for superior',String(int(sup.count)),sup.oldest_days==null?'Nothing waiting':'Oldest '+sup.oldest_days+' days')+kpi('#16A34A','Approved this cut-off',rp(ap.amount),int(ap.count)+' claims')+
   kpi('#2563EB','Average per claim',rp(k.avg_per_claim),avgN)+kpi('#DC2626','Rejected this cut-off',String(int(rj.count)),dec?Math.round(int(rj.count)*100/dec)+'% of decided claims':'No claim decided')+'</div>';
  const go=canMenu(MPRO)?B('Open Medical Process','mdgo',{sm:1,id:MPRO}):'';
  const aging=card('Claims in process, by age','',tbl(['STAGE',['0-2',1],['3-5',1],['OVER 5 DAYS',1]],(d.aging||[]).map(a=>'<tr><td>'+esc(SL[a.stage]||a.stage)+'</td><td class="r">'+int(a.d0_2)+'</td><td class="r">'+int(a.d3_5)+'</td><td class="r"'+(int(a.d6_plus)?' style="color:#B91C1C;font-weight:700"':'')+'>'+int(a.d6_plus)+'</td></tr>'),'')+
   '<div class="btd-facts"><span>Submit to approved <b>'+(d.submit_to_approved_days==null?'-':d.submit_to_approved_days+' days')+'</b></span><span>Adjusted by OM <b>'+(d.adjusted_pct==null?'-':d.adjusted_pct+'%')+'</b></span><span>Rejected <b>'+int(rj.count)+'</b></span></div>',go);
  const bt=(d.by_type||[]).filter(x=>int(x.count)>0).sort((a,b)=>int(b.amount)-int(a.amount)),btMax=Math.max(1,...bt.map(x=>int(x.amount)));
  const byType=card('Approved by medical type','',bt.length?bt.map(x=>'<div class="btd-q"><span class="n">'+esc(x.nama)+'</span><span class="b">'+bar(int(x.amount)/btMax,'#2563EB')+'</span><span class="o" style="width:150px">'+esc(rp(x.amount))+' · '+int(x.count)+'</span></div>').join(''):empty('No approved claim in this cut-off'));
  const tr=d.trend||[],tMax=Math.max(1,...tr.map(x=>int(x.amount))),MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const trend=card('Approved per cut-off, last 12 periods','Rp juta. Each bar is a 12th–11th cut-off, like Medical Recap.','<div class="btd-pipe" style="height:170px">'+tr.map(x=>'<div title="'+esc(x.from+' – '+x.to+': '+rp(x.amount)+' · '+int(x.count)+' claims')+'"><span class="small">'+(int(x.amount)?juta(x.amount):'')+'</span><i style="height:'+(130*int(x.amount)/tMax).toFixed(0)+'px;background:#2563EB;min-height:2px"></i></div>').join('')+'</div>'+
   '<div class="btd-pl">'+tr.map(x=>'<span>'+MN[+String(x.month).slice(5,7)-1]+'</span>').join('')+'</div>');
  const pf=d.paid_first||{},e=pf.employee||{},c=pf.company||{},tt=int(e.amount)+int(c.amount);
  const who=card('Who paid first','','<div class="btd-mix">'+(tt?'<i style="width:'+(int(e.amount)*100/tt)+'%;background:#2563EB"></i><i style="width:'+(int(c.amount)*100/tt)+'%;background:#16A34A"></i>':'')+'</div>'+
   [['Karyawan (reimburse)',e,'#2563EB'],['Perusahaan (direct)',c,'#16A34A']].map(([l,x,col])=>'<div class="btd-ch"><i style="background:'+col+'"></i><span class="n">'+esc(l)+'</span><b>'+esc(rp(x.amount))+'</b><span class="mut small" style="width:90px;text-align:right">'+int(x.count)+' claims</span></div>').join(''));
  const PL={employee:'Employee',spouse:'Spouse',child:'Child',other:'Other family'},pa=d.patients||[],pMax=Math.max(1,...pa.map(x=>int(x.amount)));
  const treated=card('Who was treated','',pa.map(x=>'<div class="btd-q"><span class="n">'+esc(PL[x.key]||x.key)+'</span><span class="b">'+bar(int(x.amount)/pMax,'#7C3AED')+'</span><span class="o" style="width:150px">'+esc(rp(x.amount))+' · '+int(x.count)+'</span></div>').join('')||empty('No approved claim in this cut-off'));
  const lg=card('Largest claims this cut-off','Top 10 · rejected and canceled left out',tbl(['Employee','Type','Patient',['Claimed',1],'Status'],(d.largest||[]).map(x=>'<tr><td><b>'+esc(x.nama||x.nik)+'</b><br><span class="mut small">'+esc(x.nik)+'</span></td><td>'+esc(x.type||'-')+'</td><td>'+esc(PL[x.patient]||x.patient||'-')+'</td><td class="r">'+rp(x.amount)+'</td><td>'+stPill(x.status)+'</td></tr>'),'No claim in this cut-off'),go?B('Open in Medical Process','mdgo',{sm:1,id:MPRO}):'');
  const bc=card('By company','',tbl(['Company',['Claims',1],['Approved',1],['Per claim',1]],(d.by_company||[]).map(x=>'<tr><td>'+esc(x.nama)+'</td><td class="r">'+int(x.count)+'</td><td class="r">'+rp(x.amount)+'</td><td class="r">'+rp(x.avg)+'</td></tr>'),'No approved claim in this cut-off'),canMenu(MRC)?B('Open Medical Recap for the full list','mdgo',{sm:1,id:MRC}):'');
  const g2=(a,b)=>'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:12px;margin-bottom:12px">'+a+b+'</div>';
  return '<div class="rd" style="'+(P.busy?'opacity:.55':'')+'">'+head+kpis+g2(aging,byType)+'<div style="margin-bottom:12px">'+trend+'</div>'+g2(who,treated)+g2(lg,bc)+'</div>'};
 ACT.mdgo=r=>{const P=st(r);if(r===MRC){const D=st(MDSH);P.from=D.from;P.to=D.to;P.co=D.co;P.dp=D.dp;delete P.res}go(r)};

 /* ---------- Medical Recap (screen_medical_recap.dart) ---------- */
 const recap=()=>{const r=MRC,P=st(r);if(!P.res&&!P.busy&&!P.err)reload(r);
  const head=ph('Medical Recap','Approved medical claims per employee and medical type, by the date they were requested');
  const bar0='<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;align-items:center"><input type="search" placeholder="Search NIK or employee name..." value="'+esc(P.q||'')+'" data-recinp="mrq" aria-label="Search" style="min-width:260px"><span style="flex:1"></span>'+
   B('Refresh','mrref',{i:'refresh'})+(xBtn(MRC,'Export')?' '+B('Export','mrx',{i:'download'}):'')+'</div>';
  if(P.err&&!P.res)return head+filters(r,'Request date')+bar0+'<div class="banner" role="alert">'+ic('alert',18)+'<span>'+esc(P.err)+'</span></div>';
  if(!P.res)return head+filters(r,'Request date')+'<div class="card" style="padding:18px">Loading…</div>';
  const d=P.res,rows=d.data||[],T=d.types||[];
  const stat=(l,v)=>'<div class="btd-stat"><div><div class="l">'+esc(l)+'</div><div class="v" style="font-weight:800;font-size:18px">'+esc(v)+'</div></div></div>';
  const stats='<div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap">'+stat('Employees',String(rows.length))+stat('Claims',String(rows.reduce((a,x)=>a+int(x.jumlah_klaim),0)))+stat('Total paid',rp(d.grand_total))+'</div>';
  const H=['Employee Id','Employee Name','Company Name','Gol','Diagnosa','Pembayaran Muka'].concat(T.map(t=>[esc(String(t.nama).toUpperCase()),1])).concat([['PAYMENT TO EMPLOYEE',1]]);
  const R=rows.map(x=>'<tr><td>'+esc(x.nik)+'</td><td>'+esc(x.nama||'')+'</td><td>'+esc(x.perusahaan||'')+'</td><td>'+esc(x.gol||'')+'</td><td style="max-width:260px">'+esc(x.diagnosa||'')+'</td><td>'+esc(x.pembayaran_muka||'')+'</td>'+
   T.map(t=>'<td class="r">'+(int((x.per_type||{})[t.kode])?esc(int(x.per_type[t.kode]).toLocaleString('id-ID')):'')+'</td>').join('')+'<td class="r"><b>'+esc(int(x.total).toLocaleString('id-ID'))+'</b></td></tr>');
  if(rows.length)R.push('<tr style="font-weight:800;background:#F8FAFC"><td>TOTAL</td><td colspan="5"></td>'+T.map(t=>'<td class="r">'+esc(int((d.totals||{})[t.kode]).toLocaleString('id-ID'))+'</td>').join('')+'<td class="r">'+esc(int(d.grand_total).toLocaleString('id-ID'))+'</td></tr>');
  return head+filters(r,'Request date')+bar0+stats+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'">'+tbl(H,R,'No approved medical claim requested in this period')+'</section>'};
 RECINP.mrq=el=>{const P=st(MRC);clearTimeout(P.tq);P.tq=setTimeout(()=>{P.q=el.value.trim();reload(MRC)},400)};
 ACT.mrref=()=>reload(MRC);
 /* Export: "Rekap Medical <from> sd <to>.xlsx", sheet Rekap, as the old app */
 ACT.mrx=()=>{const P=st(MRC),d=P.res||{},rows=d.data||[],T=d.types||[];if(!rows.length){toast('Nothing to export. No approved medical claim in this period.','warn');return}
  const fo=d.filter_options||{},dv=P.dp?((fo.department||[]).find(o=>String(o.kode)===String(P.dp))||{}).nama||P.dp:'SEMUA DIVISI';
  const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],n=new Date(),tgl=v=>{const s=String(v);return +s.slice(8,10)+' '+BLN[+s.slice(5,7)-1]+' '+s.slice(0,4)};
  const hd=v=>({v,s:XS.hd}),nm=v=>({v:int(v),s:XS.num}),fixed=['Employee Id','Employee Name','Company Name','Gol','Diagnosa','Pembayaran Muka'],nc=fixed.length+T.length+1,col=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
  const meta=[['JENIS','Medical Claim Rekap'],['DIVISI',dv],['PERIODE',tgl(P.from)+' - '+tgl(P.to)],['TANGGAL DIBUAT',n.getDate()+' '+BLN[n.getMonth()]+' '+n.getFullYear()],['DIBUAT OLEH',(SRV.me&&(SRV.me.name||SRV.me.username))||'']];
  const out=[[{v:'REPORT MEDICAL CLAIM REKAP',s:XS.title}]].concat(meta.map(([a,b])=>[{v:a,s:XS.hd},': '+b]));
  out.push(fixed.map(hd).concat([hd('MEDICAL TYPE')]).concat(T.slice(1).map(()=>hd(''))).concat([hd('PAYMENT TO EMPLOYEE')]));
  out.push(fixed.map(()=>hd('')).concat(T.map(t=>hd(String(t.nama).toUpperCase()))).concat([hd('')]));
  rows.forEach(x=>out.push([x.nik,x.nama||'',x.perusahaan||'',x.gol||'',x.diagnosa||'',x.pembayaran_muka||''].concat(T.map(t=>nm((x.per_type||{})[t.kode]))).concat([nm(x.total)])));
  out.push([{v:'TOTAL',s:XS.tot},'','','','',''].concat(T.map(t=>({v:int((d.totals||{})[t.kode]),s:XS.numtot}))).concat([{v:int(d.grand_total),s:XS.numtot}]));
  const merges=['A1:'+col(nc-1)+'1'].concat(fixed.map((_,i)=>col(i)+'7:'+col(i)+'8')).concat(T.length>1?[col(fixed.length)+'7:'+col(fixed.length+T.length-1)+'7']:[]).concat([col(nc-1)+'7:'+col(nc-1)+'8']);
  saveXlsx('Rekap Medical '+P.from+' sd '+P.to,xlsxBook([{name:'Rekap',rows:out,opt:{merges,freezeRow:8,widths:[14,28,28,6,30,16].concat(T.map(()=>16)).concat([20])}}]))};
 const _page103=page;page=function(){const r=S.v;if(SRV.ready&&S.auth&&canMenu(r)){if(r===MDSH)return dash();if(r===MRC)return recap()}return _page103.apply(this,arguments)};
 const _go103=go;go=function(r){if(r===MDSH||r===MRC){const P=xp(r);delete P.res;P.err=''}return _go103.apply(this,arguments)}}
