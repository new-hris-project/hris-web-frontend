/* ===== Recruitment: Contract Letters, made like the old recruitment app (the user, 09-12-2026) =====
   screen_contract_letter.dart: payroll finds every PKWT / PKWTT letter numbered at onboarding and downloads it again
   (the PDF is rendered again from current data with the same number, date and revision). Spec: recruitment-parity/specs/spec-contract-letters.md.
   L1 GET contract-letters (page, per_page 10, search, jenis, kode_perusahaan, from, to) · L2 GET onboardings/{id}/letter/pdf. */
{const R='/recruitment_contract_letter',enc=encodeURIComponent;RECTODO.delete(R);
 const st=()=>{const P=xp(R);if(!P.init){Object.assign(P,{init:1,pg:1,q:'',jenis:null,co:null,from:'',to:'',rows:[],sum:{},cos:[],meta:{},dl:{}})}return P};
 const dt=v=>{if(!v)return '-';const d=new Date(String(v).slice(0,10)+'T00:00:00');return isNaN(d)?'-':d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})};
 const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const month=(o)=>{const n=new Date(),a=new Date(n.getFullYear(),n.getMonth()+(o||0),1),b=new Date(n.getFullYear(),n.getMonth()+(o||0)+1,0);return [ymd(a),ymd(b)]};
 const PRESETS={this:['This month',()=>month(0)],last:['Last month',()=>month(-1)],last3:['Last 3 months',()=>[month(-2)[0],month(0)[1]]],year:['This year',()=>{const y=new Date().getFullYear();return [y+'-01-01',y+'-12-31']}]};
 const isThisMonth=P=>{const [a,b]=month(0);return P.from===a&&P.to===b};
 const hasFilter=P=>!!(P.q||P.jenis||P.co||P.from||P.to);
 const fname=x=>String(x.nomor_surat||'letter').replace(/[^A-Za-z0-9]+/g,'_')+(x.nama?' - '+x.nama:'')+'.pdf';
 {const s=document.createElement('style');s.textContent=
  '.rcl-kpi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:14px 0}@media(max-width:900px){.rcl-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '.rcl-kpi button{all:unset;box-sizing:border-box;cursor:pointer;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;position:relative}.rcl-kpi button:hover{border-color:#BFDBFE}.rcl-kpi button.on{box-shadow:inset 0 0 0 2px #1D4ED8;border-color:#1D4ED8}.rcl-kpi button:focus-visible{outline:2px solid #2563EB;outline-offset:2px}'+
  '.rcl-kpi .l{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:500;color:#475569}.rcl-kpi .l i{width:10px;height:10px;border-radius:50%}.rcl-kpi b{display:block;font-size:23px;color:#0F172A;margin-top:8px}.rcl-kpi small{display:block;font-size:11.5px;color:#64748B;margin-top:6px}'+
  '.rcl-bar{display:flex;flex-wrap:wrap;gap:10px 8px;align-items:center;margin-bottom:12px}.rcl-chip{all:unset;cursor:pointer;height:38px;box-sizing:border-box;display:inline-flex;gap:8px;align-items:center;padding:0 12px;border-radius:10px;border:1px solid #E2E8F0;background:#fff;font-size:12px;font-weight:600;color:#334155}'+
  '.rcl-chip.on{background:#EFF6FF;border-color:#1D4ED8;color:#1D4ED8}.rcl-chip span{border-radius:20px;padding:1px 7px;font-size:11px;font-weight:700;background:color-mix(in srgb,var(--t) 12%,transparent);color:var(--t)}.rcl-chip.on span{background:#1D4ED8;color:#fff}.rcl-chip:focus-visible{outline:2px solid #2563EB;outline-offset:2px}'+
  '.rcl-sep{width:1px;height:24px;background:#E2E8F0;margin:0 6px}.rcl-bar select{height:40px;min-width:220px;max-width:320px;border-radius:10px}.rcl-bar select.on{border-color:#BFDBFE}'+
  '.rcl-date{display:inline-flex;gap:8px;align-items:center;height:46px;box-sizing:border-box;padding:0 10px 0 6px;background:#fff;border:1px solid #E2E8F0;border-radius:12px}.rcl-date.on{border-color:#BFDBFE}'+
  '.rcl-date .ic{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#2563EB,#4F46E5)}.rcl-date .lb{font-size:9.5px;font-weight:700;letter-spacing:.5px;color:#64748B}.rcl-date input{height:26px;min-height:0;border:0;padding:0 2px;font-size:12px;background:transparent}.rcl-date select{height:28px;min-height:0;min-width:0;border-radius:7px;font-size:11.5px}'+
  '.rcl-days{font-size:10.5px;font-weight:600;color:#1D4ED8;background:#EFF6FF;border-radius:20px;padding:2px 7px}.rcl-lnk{all:unset;cursor:pointer;display:inline-flex;gap:4px;align-items:center;font-size:12px;font-weight:600;color:#64748B}.rcl-lnk:hover{color:#0F172A}'+
  '.rcl-tbl{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:16px 16px 12px}.rcl-g{display:grid;grid-template-columns:minmax(0,18fr) minmax(0,9fr) minmax(0,18fr) minmax(0,17fr) minmax(0,15fr) minmax(0,10fr) 112px;gap:12px;align-items:center}'+
  '.rcl-h{padding:8px;border-bottom:1px solid #E2E8F0;font-size:10.5px;font-weight:600;letter-spacing:.3px;color:#64748B}.rcl-r{padding:11px 8px;border-bottom:1px solid #F1F5F9}.rcl-r>div{min-width:0}'+
  '.rcl-m{font-size:12.5px;color:#0F172A;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rcl-m.b{font-weight:600}.rcl-s{font-size:11px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}'+
  '.rcl-bd{display:inline-block;border-radius:20px;padding:2px 7px;font-size:10.5px;font-weight:600}.rcl-prog{height:2px;background:#DBEAFE;overflow:hidden;position:relative}.rcl-prog:after{content:"";position:absolute;inset:0;width:30%;background:#2563EB;animation:clp 1s linear infinite}@keyframes clp{from{left:-30%}to{left:100%}}'+
  '.rcl-emp{text-align:center;padding:40px 10px}.rcl-emp .c{width:56px;height:56px;border-radius:50%;background:#EFF6FF;color:#2563EB;display:grid;place-items:center;margin:0 auto 12px}'+
  '.rcl-ft{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:12px}.rcl-pg{display:flex;align-items:center;gap:4px;margin-left:auto}.rcl-pg button{min-width:32px;height:32px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;font-size:12px;font-weight:500;color:#334155;cursor:pointer}'+
  '.rcl-pg button.on{background:#1E3A8A;border-color:#1E3A8A;color:#fff;font-weight:700;cursor:default}.rcl-pg button:disabled{color:#CBD5E1;cursor:default}'+
  '@media(max-width:1320px){.rcl-tbl{overflow-x:auto;min-width:0}.rcl-g{min-width:980px}}';
  document.head.appendChild(s)}

 /* L1, with a request counter (a stale answer is dropped; a failure keeps the old rows) */
 const load=()=>{const P=st(),me=P.rq=(P.rq||0)+1;P.busy=true;
  const q=['page='+P.pg,'per_page=10'];if(P.q)q.push('search='+enc(P.q));if(P.jenis)q.push('jenis='+P.jenis);if(P.co)q.push('kode_perusahaan='+enc(P.co));
  if(P.from)q.push('from='+P.from);if(P.to)q.push('to='+P.to);
  return rpApi('GET','contract-letters?'+q.join('&')).then(j=>{if(me!==P.rq)return;P.rows=j.data||[];P.meta=j.meta||{};P.sum=j.summary||{};P.cos=j.perusahaan||[];P.pg=P.meta.current_page||P.pg;P.ok=1},
   e=>{if(me===P.rq){P.ok=1;toast('Oops! Something went wrong. '+esc(e.message),'err')}}).finally(()=>{if(me===P.rq){P.busy=false;if(S.v===R)render()}})};
 const re=()=>{st().pg=1;load();render()};

 const kpi=(P)=>{const s=P.sum||{},c=(on,act,l,v,n,dot,tip)=>'<button type="button" class="'+(on?'on':'')+'" data-act="'+act+'" title="'+esc(tip)+'" aria-pressed="'+on+'"><div class="l">'+l+'<i style="background:'+dot+'"></i></div><b>'+(+v||0)+'</b><small>'+n+'</small></button>';
  return '<div class="rcl-kpi">'+c(!hasFilter(P),'clall','All letters',s.total,'issued so far','#4F46E5','Show every letter')+
   c(P.jenis==='PKWTT','cltype" data-id="PKWTT','PKWTT',s.pkwtt,'permanent and probation','#16A34A',P.jenis==='PKWTT'?'Click to show every type again':'Click to list PKWTT letters')+
   c(P.jenis==='PKWT','cltype" data-id="PKWT','PKWT',s.pkwt,'fixed-term contracts','#2563EB',P.jenis==='PKWT'?'Click to show every type again':'Click to list PKWT letters')+
   c(isThisMonth(P),'clmonth','Issued this month',s.this_month,'by letter date','#F59E0B',isThisMonth(P)?'Click to show every period again':'Click to list the letters of this month')+'</div>'};
 const chip=(on,id,l,n,tone)=>'<button type="button" class="rcl-chip'+(on?' on':'')+'" data-act="cltype" data-id="'+id+'" style="--t:'+tone+'" aria-pressed="'+on+'">'+l+'<span>'+(+n||0)+'</span></button>';
 const days=P=>P.from&&P.to?Math.round((new Date(P.to)-new Date(P.from))/864e5)+1:0;
 const bar=P=>{const s=P.sum||{},known=P.co&&(P.cos||[]).some(c=>c.kode===P.co);
  return '<div class="rcl-bar">'+chip(!P.jenis,'','All types',s.total,'#1D4ED8')+chip(P.jenis==='PKWTT','PKWTT','PKWTT',s.pkwtt,'#15803D')+chip(P.jenis==='PKWT','PKWT','PKWT',s.pkwt,'#1D4ED8')+'<span class="rcl-sep"></span>'+
   '<select data-chg="clco" aria-label="Company" class="'+(known?'on':'')+'"><option value="">All companies</option>'+(P.cos||[]).map(c=>'<option value="'+esc(c.kode)+'"'+(c.kode===P.co?' selected':'')+'>'+esc(c.nama||c.kode)+'</option>').join('')+'</select>'+
   '<div class="rcl-date'+(P.from||P.to?' on':'')+'"><span class="ic">'+ic('cal',16)+'</span><div><div class="lb">LETTER DATE</div><div style="display:flex;align-items:center;gap:2px">'+
    '<input type="date" data-chg="clfrom" value="'+esc(P.from)+'" aria-label="Letter date from"><span class="mut small">–</span><input type="date" data-chg="clto" value="'+esc(P.to)+'" aria-label="Letter date to"></div></div>'+
    '<select data-chg="clpre" aria-label="Quick select"><option value="">Quick select</option>'+Object.keys(PRESETS).map(k=>'<option value="'+k+'">'+PRESETS[k][0]+'</option>').join('')+'</select>'+
    (days(P)>0?'<span class="rcl-days">'+days(P)+' days</span>':'')+'</div>'+
   (P.from||P.to?'<button type="button" class="rcl-lnk" data-act="clnodate">× Any date</button>':'')+
   (hasFilter(P)?'<button type="button" class="rcl-lnk" data-act="clall">× Reset filters</button>':'')+'</div>'};
 const pager=P=>{const lp=Math.max(1,P.meta.last_page||1),cp=P.meta.current_page||P.pg||1;if(lp<=1)return '';
  let L=[];if(lp<=7)for(let i=1;i<=lp;i++)L.push(i);else{L=[...new Set([1,lp,cp-1,cp,cp+1])].filter(i=>i>=1&&i<=lp).sort((a,b)=>a-b)}
  const out=[];L.forEach((n,i)=>{if(i&&n-L[i-1]>1)out.push('<span class="mut">…</span>');out.push('<button type="button" data-act="clpg" data-id="'+n+'"'+(n===cp?' class="on" aria-current="page"':'')+'>'+n+'</button>')});
  return '<div class="rcl-pg"><span class="mut small" style="margin-right:6px">Page '+cp+' of '+lp+'</span><button type="button" data-act="clpg" data-id="'+(cp-1)+'"'+(cp<=1?' disabled':'')+' aria-label="Previous page">‹</button>'+out.join('')+
   '<button type="button" data-act="clpg" data-id="'+(cp+1)+'"'+(cp>=lp?' disabled':'')+' aria-label="Next page">›</button></div>'};
 const row=(x,i,can,P)=>{const pk=x.jenis_kontrak==='PKWT',ty=!x.jenis_kontrak?'<div class="rcl-s">-</div>':
   '<span class="rcl-bd" style="'+(pk?'color:#1D4ED8;background:#EFF6FF':'color:#15803D;background:#F0FDF4')+'">'+esc(x.jenis_kontrak)+'</span>'+(pk&&x.durasi_kontrak_bulan?'<div class="rcl-s" style="margin-top:3px">'+esc(x.durasi_kontrak_bulan)+' months</div>':'');
  const pos=x.posisi?(x.posisi.nama||x.posisi.kode):null,dl=P.dl[x.id];
  return '<div class="rcl-g rcl-r">'+
   '<div><div class="rcl-m b">'+esc(x.nomor_surat||'-')+(+x.revisi_surat>0?' <span class="rcl-bd" style="color:#B45309;background:#FFFBEB;margin-left:6px">rev '+(+x.revisi_surat)+'</span>':'')+'</div><div class="rcl-s">Issued '+dt(x.tanggal_surat)+'</div></div>'+
   '<div>'+ty+'</div>'+
   '<div><div class="rcl-m b">'+esc(x.nama||'-')+'</div><div class="rcl-s">'+esc((x.kode_candidate||'-')+(x.kode_talent_request?' · '+x.kode_talent_request:''))+'</div></div>'+
   '<div><div class="rcl-m">'+esc(pos||'-')+'</div>'+(x.tingkat_jabatan?'<div class="rcl-s">'+esc(x.tingkat_jabatan)+'</div>':'')+'</div>'+
   '<div><div class="rcl-m">'+esc((x.perusahaan&&x.perusahaan.nama)||'-')+'</div></div>'+
   '<div><div class="rcl-m">'+dt(x.tanggal_mulai)+'</div>'+(x.tanggal_bergabung&&x.tanggal_bergabung!==x.tanggal_mulai?'<div class="rcl-s">joined '+dt(x.tanggal_bergabung)+'</div>':'')+'</div>'+
   '<div style="text-align:right">'+(can?'<button type="button" class="btn sm" data-act="cldl" data-id="'+i+'"'+(dl?' disabled':'')+'>'+ic('dl',14)+' '+(dl?'Preparing…':'Download')+'</button>':
    '<span title="Only payroll can download contract letters" aria-label="Only payroll can download contract letters" style="color:#94A3B8">'+ic('lock',18)+'</span>')+'</div></div>'};
 const page=P=>{if(!P.ok&&!P.busy)load();const rows=P.rows||[],can=recCan('recruitment_contract_letter.download'),f=hasFilter(P),tot=+(P.meta.total!=null?P.meta.total:rows.length)||0;
  const head='<div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h1 style="font-size:22px;font-weight:700;margin:0;color:#1E293B">Contract Letters</h1>'+
   '<p style="font-size:12.5px;color:#64748B;margin:4px 0 0">PKWT and PKWTT letters issued at onboarding: find a letter and download it again</p></div>'+
   '<div style="width:340px;max-width:100%;position:relative"><input type="search" data-recinp="clq" value="'+esc(P.q)+'" maxlength="100" placeholder="Search name, candidate code or letter no." aria-label="Search contract letters" style="width:100%;height:40px;border-radius:10px"></div></div>';
  const body=P.busy&&!rows.length?'<div class="rcl-emp" role="status">'+spin()+'</div>':!rows.length?'<div class="rcl-emp"><div class="c">'+ic(f?'srch':'file',26)+'</div>'+
    (f?'<div style="font-size:13.5px;font-weight:600;color:#0F172A">No letter matches the filters</div><div class="mut small" style="margin-top:4px">Try another name, letter number or period.</div><button type="button" class="btn sm" data-act="clall" style="margin-top:12px">Reset filters</button>':
     '<div style="font-size:13.5px;font-weight:600;color:#0F172A">No contract letter yet</div><div class="mut small" style="margin-top:4px">Letters appear here once the recruiter generates the PKWT / PKWTT at onboarding.</div>')+'</div>':
   rows.map((x,i)=>row(x,i,can,P)).join('');
  return '<div style="width:100%;max-width:1280px;margin:0 auto">'+head+kpi(P)+bar(P)+'<div class="rcl-tbl"><div class="rcl-g rcl-h"><div>LETTER</div><div>TYPE</div><div>EMPLOYEE</div><div>POSITION</div><div>COMPANY</div><div>START DATE</div><div></div></div>'+
   '<div style="height:2px">'+(P.busy&&rows.length?'<div class="rcl-prog"></div>':'')+'</div>'+body+
   '<div class="rcl-ft"><span class="mut" style="font-size:11.5px">'+tot+' letter'+(tot===1?'':'s')+'</span>'+pager(P)+'</div></div></div>'};
 const spin=()=>'<span class="mut small">Loading…</span>';

 /* live search, 300 ms after typing (as the old screen), plus Enter */
 RECINP.clq=(el,e)=>{const P=st(),v=String(el.value||'').trim();clearTimeout(P.tq);const go=()=>{if(st().q!==v){st().q=v;re();setTimeout(()=>{const n=document.querySelector('[data-recinp=clq]');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},0)}};
  if(e&&e.type==='keydown'){if(e.key==='Enter')go();return}P.tq=setTimeout(go,300)};
 ACT.cltype=(v,el)=>{const P=st(),t=(el&&el.dataset.id)||v||null;P.jenis=!t?null:P.jenis===t?null:t;re()};
 ACT.clall=()=>{const P=st();Object.assign(P,{q:'',jenis:null,co:null,from:'',to:''});re()};
 ACT.clmonth=()=>{const P=st();if(isThisMonth(P)){P.from='';P.to=''}else[P.from,P.to]=month(0);re()};
 ACT.clnodate=()=>{const P=st();P.from='';P.to='';re()};
 ACT.clpg=(v,el)=>{const P=st(),n=+((el&&el.dataset.id)||v);if(!n||n<1||n>(P.meta.last_page||1)||n===P.pg)return;P.pg=n;load();render()};
 CHG.clco=el=>{st().co=el.value||null;re()};
 CHG.clpre=el=>{const p=PRESETS[el.value];if(!p)return;const P=st();[P.from,P.to]=p[1]();re()};
 CHG.clfrom=el=>{const P=st();P.from=el.value||'';if(P.to&&P.from&&P.from>P.to)P.to=P.from;re()};
 CHG.clto=el=>{const P=st();P.to=el.value||'';if(P.from&&P.to&&P.to<P.from)P.from=P.to;re()};
 ACT.cldl=(v,el)=>{const P=st(),x=(P.rows||[])[+((el&&el.dataset.id)||v)];if(!x||P.dl[x.id])return;P.dl[x.id]=1;render();
  recDownload('onboardings/'+x.id+'/letter/pdf',fname(x)).catch(e=>toast('Oops! Something went wrong. '+esc(e.message),'err')).finally(()=>{delete P.dl[x.id];if(S.v===R)render()})};

 document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.recinp==='clq'&&e.key==='Enter'){e.preventDefault();RECINP.clq(t,e)}});
 RPX[R]=()=>page(st());
}
