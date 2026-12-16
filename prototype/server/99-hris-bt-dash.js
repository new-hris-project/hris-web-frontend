/* ===== Business Trip · Dashboard and Purchase Report, as in the old HRIS app (the user, 09-12-2026) =====
   Old app: lib/modules/ess/om_transaction/dinas_dashboard (screen_dinas_dashboard.dart) and dinas_purchase_report.
   API (copied from api-hris 20be3777 / ead9e057 into hris-backend): GET dashboard_dinas?from&to&kode_perusahaan,
   GET report_dinas_ticket|report_dinas_hotel?from&to&text&page&limit (realised lines, by realisation date).
   Rights: menu /ess_dinas_dashboard (view); menu /ess_dinas_purchase_report (view) + its Export button.
   The dashboard reuses the look of the Recruitment Dashboard (.rd-* of 97). Texts are those of the old screens. */
{const DSH='/ess_dinas_dashboard',PR='/ess_dinas_purchase_report',enc=encodeURIComponent;
 L(DSH,{ti:'Business Trip Dashboard',c:'',f:''});LIVE.add(DSH);navAdd30('trip',N('Business Trip Dashboard',DSH),true);
 LIVE.add(PR);
 const int=v=>Math.round(+v||0);
 const money=v=>'Rp '+int(v).toLocaleString('id-ID');
 const num=v=>int(v).toLocaleString('id-ID');
 const p2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
 const dmy=v=>{if(!v)return '-';const s=String(v).slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(s)?s.slice(8,10)+'-'+s.slice(5,7)+'-'+s.slice(0,4):String(v)};
 const thisMonth=()=>{const n=new Date();return [ymd(new Date(n.getFullYear(),n.getMonth(),1)),ymd(new Date(n.getFullYear(),n.getMonth()+1,0))]};
 /* the presets of the old date range field (appMonthPresets) */
 const PRESETS=()=>{const n=new Date(),y=n.getFullYear(),m=n.getMonth();return [
  ['This month',ymd(new Date(y,m,1)),ymd(new Date(y,m+1,0))],['Last month',ymd(new Date(y,m-1,1)),ymd(new Date(y,m,0))],
  ['Last 3 months',ymd(new Date(y,m-2,1)),ymd(new Date(y,m+1,0))],['This year',y+'-01-01',y+'-12-31'],['Last year',(y-1)+'-01-01',(y-1)+'-12-31']]};
 const rangeBar=(r,label)=>{const P=xp(r),pr=PRESETS(),on=pr.find(x=>x[1]===P.from&&x[2]===P.to);
  return '<div class="rd-seg" role="group" aria-label="'+esc(label)+' presets">'+pr.map((x,i)=>'<button type="button" class="'+(on===x?'on':'')+'" data-act="btdpre" data-id="'+esc(r+'|'+i)+'">'+esc(x[0])+'</button>').join('')+'</div>'+
   '<label class="small mut">'+esc(label)+' <input type="date" value="'+esc(P.from)+'" data-chg="btdrng" data-r="'+esc(r)+'" data-k="from" aria-label="'+esc(label)+' from"></label>'+
   '<label class="small mut">to <input type="date" value="'+esc(P.to)+'" data-chg="btdrng" data-r="'+esc(r)+'" data-k="to" aria-label="'+esc(label)+' to"></label>'};
 {const s=document.createElement('style');s.textContent=
  '.btd-g5{grid-template-columns:repeat(5,minmax(0,1fr))}@media(max-width:1200px){.btd-g5{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:760px){.btd-g5{grid-template-columns:1fr 1fr}}'+
  '.btd-kpi{padding:16px 18px;min-height:112px;box-sizing:border-box;display:flex;flex-direction:column}.btd-kpi .l{display:flex;gap:8px;align-items:center;font-size:12.5px;font-weight:600;color:#475569}.btd-kpi .l i{width:9px;height:9px;border-radius:50%;flex:none}'+
  '.btd-kpi .v{font-size:24px;font-weight:800;color:#0F172A;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.btd-kpi .d{font-size:12px;color:#64748B;margin-top:auto;padding-top:6px}'+
  '.btd-q{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:13px;color:#334155}.btd-q .n{flex:1;min-width:0}.btd-q .b{width:130px;height:8px}.btd-q .c{width:40px;text-align:right;font-weight:700;color:#0F172A}.btd-q .o{width:84px;text-align:right;font-size:11.5px;color:#64748B}'+
  '.btd-pipe{display:flex;gap:8px;align-items:flex-end;height:150px}.btd-pipe>div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;text-align:center;font-size:13px;font-weight:700;color:#0F172A}.btd-pipe>div i{display:block;border-radius:8px 8px 4px 4px;margin-top:4px}'+
  '.btd-pl{display:flex;gap:8px;margin-top:6px}.btd-pl span{flex:1;text-align:center;font-size:11px;color:#475569}.btd-facts{display:flex;gap:18px;flex-wrap:wrap;border-top:1px solid #E2E8F0;margin-top:14px;padding-top:12px;font-size:12px;color:#475569}.btd-facts b{color:#0F172A}'+
  '.btd-who{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.btd-who>div{border-radius:12px;padding:14px}.btd-who .t{font-size:12px;font-weight:600}.btd-who .v{font-size:19px;font-weight:700;color:#0F172A;margin-top:6px}.btd-who .s{font-size:12px;color:#475569}.btd-who .m{font-size:13px;font-weight:600;color:#0F172A;margin:6px 0}'+
  '.btd-row{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#0F172A}.btd-row>span:first-child{flex:3;min-width:0}.btd-row>span:last-child{flex:2;text-align:right;font-weight:700}'+
  '.btd-mix{display:flex;height:14px;border-radius:8px;overflow:hidden;margin-bottom:12px;background:#EEF2F7}.btd-ch{display:flex;align-items:center;gap:10px;padding:4px 0;font-size:13px;color:#0F172A}.btd-ch i{width:10px;height:10px;border-radius:3px;flex:none}.btd-ch .n{flex:1;min-width:0}.btd-ch .a{width:110px;text-align:right;font-weight:700}.btd-ch .c{width:90px;text-align:right}.btd-ch .p{width:46px;text-align:right;color:#475569}'+
  '.btd-fig{padding:16px 18px}.btd-fig .l{font-size:12.5px;font-weight:600;color:#475569}.btd-fig .v{font-size:22px;font-weight:800;color:#0F172A;margin-top:6px}.btd-fig .d{font-size:12px;color:#64748B;margin-top:4px}'+
  '.btd-tab{display:inline-flex;gap:6px;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:4px}.btd-tab button{all:unset;cursor:pointer;padding:8px 20px;border-radius:11px;font-size:12px;font-weight:700;color:#475569;display:inline-flex;gap:6px;align-items:center}.btd-tab button.on{background:#0F172A;color:#fff}.btd-tab button:focus-visible{outline:2px solid #2563EB}'+
  '.btd-stat{display:inline-flex;gap:10px;align-items:center;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:10px 16px 10px 12px}.btd-stat .ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center}.btd-stat .l{font-size:11.5px;color:#64748B}.btd-stat .v{font-size:16px;font-weight:700;color:#0F172A}';
  document.head.appendChild(s)}
 const card=(t,hint,body,trail)=>'<div class="rd-c rd-p"><div class="rd-ph"><div><h3>'+esc(t)+'</h3>'+(hint?'<div class="sub">'+esc(hint)+'</div>':'')+'</div>'+(trail?'<div style="margin-left:auto">'+trail+'</div>':'')+'</div>'+body+'</div>';
 const empty=t=>'<div class="rd-emp">'+esc(t||'No data in this period')+'</div>';
 const bar=(f,c,h)=>'<div class="rd-bar" style="height:'+(h||8)+'px"><i style="width:'+Math.max(0,Math.min(100,f*100)).toFixed(1)+'%;background:'+c+'"></i></div>';
 const TONE={blue:['#EFF6FF','#1D4ED8','#2563EB'],amber:['#FFFBEB','#B45309','#F59E0B'],green:['#ECFDF5','#047857','#10B981'],red:['#FEF2F2','#B91C1C','#EF4444'],grey:['#F1F5F9','#475569','#94A3B8']};
 const pill=(t,k)=>{const c=TONE[k]||TONE.grey;return '<span class="rd-pill" style="background:'+c[0]+';color:'+c[1]+'">'+esc(t)+'</span>'};
 const table=(H,fl,rows,emp)=>{const tot=fl.reduce((a,b)=>a+b,0),w=i=>'style="flex:'+fl[i]+' 1 0;'+(H[i][1]?'text-align:right':'')+'"';
  return rows.length?'<div class="rd-t" role="table"><div class="rd-th" role="row">'+H.map((h,i)=>'<div role="columnheader" '+w(i)+'>'+esc(h[0])+'</div>').join('')+'</div>'+
   rows.map(r=>'<div class="rd-tr" role="row">'+r.map((c,i)=>'<div role="cell" '+w(i)+'>'+c+'</div>').join('')+'</div>').join('')+'</div>':empty(emp)};
 const m=(t,b,c)=>'<div class="rd-m'+(b?' b':'')+'"'+(c?' style="color:'+c+'"':'')+'>'+t+'</div>';

 /* ---------- Dashboard ---------- */
 const QL={needs_booking:['Needs booking','#2563EB'],waiting_acceptance:['Waiting for the requester','#94A3B8'],ready_to_issue:['Ready to issue','#10B981'],
  needs_new_offer:['Needs a new offer','#F59E0B'],supplier_follow_up:['Supplier follow-up','#EF4444'],reschedule_to_process:['Reschedule to process','#6366F1']};
 const dst=()=>{const P=xp(DSH);if(!P.from){[P.from,P.to]=thisMonth();P.co=''}return P};
 const dload=()=>{const P=dst(),me=P.rq=(P.rq||0)+1;P.busy=1;
  btApi('GET','dashboard_dinas?from='+P.from+'&to='+P.to+(P.co?'&kode_perusahaan='+enc(P.co):'')).then(j=>{if(me!==P.rq)return;P.d=j;P.err=''},
   e=>{if(me===P.rq){P.err=e.message;toast('Oops! Something went wrong. '+esc(e.message),'err')}}).finally(()=>{if(me===P.rq){P.busy=0;if(S.v===DSH)render()}})};
 /* a failed load is tried again when the menu is opened again */
 window.addEventListener('hashchange',()=>[DSH,PR].forEach(r=>{const P=xp(r);if(!P.busy&&!(r===DSH?P.d:P.res))P.err=''}));
 const dashView=()=>{const P=dst();if(!P.d&&!P.busy&&!P.err)dload();const d=P.d;
  const cos=((d&&d.filter_options||{}).perusahaan)||[];
  const head=ph('Business Trip Dashboard','Trips, Office Management work and spend')+
   '<div class="rd-c rd-fb">'+rangeBar(DSH,'Period')+'<select data-chg="btdco" aria-label="Company"'+(P.co?' class="on"':'')+'><option value="">All companies</option>'+cos.map(o=>'<option value="'+esc(o.kode)+'"'+(o.kode===P.co?' selected':'')+'>'+esc(o.nama)+'</option>').join('')+'</select>'+
   '<span style="flex:1"></span>'+B('Refresh','btdashref',{sm:1,i:'refresh'})+'</div>'+(d&&P.err?'<div class="banner" role="alert" style="margin-top:12px">'+ic('alert',18)+'<span><b>These figures are not for the chosen filters: the dashboard could not be loaded.</b> '+esc(P.err)+'</span></div>':'');
  if(!d)return '<div class="rd">'+head+(P.err?'<div class="rd-c rd-p" style="margin-top:16px;text-align:center"><p>Something went wrong while loading the dashboard.<br>'+esc(P.err)+'</p>'+B('Try again','btdashref',{p:1})+'</div>':'<div class="card empty" role="status" style="margin-top:16px">Loading from the server…</div>')+'</div>';
  const k=d.kpi||{},today=k.on_trip_today||{},sp=k.spend||{};
  const kpi=(l,v,n,dot,nc)=>'<div class="rd-c btd-kpi"><div class="l"><i style="background:'+dot+'"></i>'+esc(l)+'</div><div class="v" title="'+esc(v)+'">'+esc(v)+'</div><div class="d"'+(nc?' style="color:'+nc+'"':'')+'>'+esc(n)+'</div></div>';
  const kpis='<div class="rd-g btd-g5">'+kpi('On a trip today',num(today.people),'people on '+num(today.trips)+' trips','#2563EB')+kpi('Waiting for OM',num(k.waiting_om),'rows to book, issue or answer','#F59E0B')+
   kpi('Leaving in 7 days, not booked',num(k.leaving_soon_not_booked),'book these first','#EF4444',int(k.leaving_soon_not_booked)>0?'#B91C1C':'')+
   kpi('Spend (issued)',money(sp.total),'ticket '+money(sp.ticket)+' · hotel '+money(sp.hotel),'#10B981')+kpi('Average per trip',money(k.avg_per_trip),'trips with an issued ticket or hotel','#6366F1')+'</div>';
  // OM work queue
  const Q=d.queues||[],qmax=Math.max(1,...Q.map(q=>int(q.count)));
  const queues=card('OM work queue','',Q.map(q=>{const L=QL[q.key]||[q.key,'#2563EB'];return '<div class="btd-q"><span class="n">'+esc(L[0])+'</span><span class="b">'+bar(int(q.count)/qmax,L[1])+'</span><span class="c">'+num(q.count)+'</span><span class="o"'+(int(q.oldest_days)>3?' style="color:#B91C1C"':'')+'>'+(q.oldest_days==null?'':'oldest '+num(q.oldest_days)+' d')+'</span></div>'}).join('')+
   '<div class="mut small">Oldest = days since the trip was approved.</div>',canMenu('/ess_transport_accommodation')?B('Open','btdgo',{sm:1,id:'/ess_transport_accommodation'}):'');
  // pipeline
  const p=d.pipeline||{},ST=[['Waiting approval',p.waiting_superior,'#CBD5E1'],['To book',p.to_book,'#93C5FD'],['Booking',p.booking,'#60A5FA'],['Issued',p.issued,'#2563EB'],['Finished',p.finished,'#1E40AF'],['Realised',p.realised,'#10B981']],pmax=Math.max(1,...ST.map(s=>int(s[1])));
  const pipe=card('Trip pipeline','Trips that start in the period','<div class="btd-pipe" role="img" aria-label="'+esc(ST.map(s=>s[0]+' '+int(s[1])).join(', '))+'">'+ST.map(s=>'<div>'+num(s[1])+'<i style="height:'+(8+100*int(s[1])/pmax)+'px;background:'+s[2]+'"></i></div>').join('')+'</div>'+
   '<div class="btd-pl">'+ST.map(s=>'<span>'+esc(s[0])+'</span>').join('')+'</div><div class="btd-facts"><span>Rejected <b>'+num(p.rejected)+'</b></span><span>Canceled <b>'+num(p.canceled)+'</b></span>'+
   '<span>Approval to issue <b>'+(p.approval_to_issue_days==null?'-':esc(String(p.approval_to_issue_days))+' days avg')+'</b></span><span>Issued ≥ 3 days before departure <b>'+(p.issued_3_days_before_pct==null?'-':esc(String(p.issued_3_days_before_pct))+'%')+'</b></span></div>');
  // spend trend (stacked columns, SVG)
  const T=d.spend_trend||[],tmax=Math.max(1,...T.map(x=>int(x.ticket)+int(x.hotel))),W=560,H=190,bw=T.length?W/T.length:W;
  const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const trend=card('Spend, last 12 months','',T.length?'<svg class="rd-svg" viewBox="0 0 '+W+' '+(H+22)+'" width="100%" role="img" aria-label="Spend per month">'+T.map((x,i)=>{const t=int(x.ticket),h=int(x.hotel),ht=H*t/tmax,hh=H*h/tmax,X=i*bw+bw*.2,w=bw*.6;
    return '<g class="h"><rect x="'+X+'" y="'+(H-ht)+'" width="'+w+'" height="'+ht+'" fill="#2563EB" rx="2"/><rect x="'+X+'" y="'+(H-ht-hh)+'" width="'+w+'" height="'+hh+'" fill="#93C5FD" rx="2"/>'+
     '<text x="'+(X+w/2)+'" y="'+(H+16)+'" text-anchor="middle">'+MON[(+String(x.month).slice(5,7)||1)-1]+'</text><title>'+esc(x.month+': ticket '+money(t)+' · hotel '+money(h))+'</title></g>'}).join('')+'</svg>':empty(),
   '<div class="rd-lg"><span><i style="background:#2563EB"></i>Ticket</span><span><i style="background:#93C5FD"></i>Hotel</span></div>');
  const BC=(d.by_company||[]).slice(0,6),bcmax=Math.max(1,...BC.map(r=>int(r.amount)));
  const byCo=card('Spend by company','',BC.length?BC.map(r=>'<div class="btd-q"><span class="n" style="flex:0 0 200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+esc(r.nama)+'">'+esc(r.nama)+'</span><span class="b" style="flex:1">'+bar(int(r.amount)/bcmax,'#6366F1')+'</span><span class="o" style="width:auto;color:#0F172A;font-weight:600">'+money(r.amount)+' · '+num(r.trips)+' trips</span></div>').join(''):empty());
  // travellers
  const tr=d.travellers||{},ttot=['employee','guest','candidate'].reduce((a,x)=>a+int((tr[x]||{}).amount),0);
  const box=(key,t,people,tone)=>{const x=tr[key]||{},sh=ttot?int(x.amount)/ttot:0,c=TONE[tone];return '<div style="background:'+c[0]+'"><div class="t" style="color:'+c[1]+'">'+esc(t)+'</div><div class="v">'+num(x.trips)+' trips</div><div class="s">'+esc(people)+'</div><div class="m">'+money(x.amount)+'</div>'+bar(sh,c[2],6)+'<div class="s" style="font-size:11px;margin-top:4px">'+Math.round(sh*100)+'% of spend</div></div>'};
  const e=tr.employee||{},g=tr.guest||{},c=tr.candidate||{};
  const who=card('Who travelled','Trips and spend by traveller','<div class="btd-who">'+box('employee','Employee',num(e.people)+' employees','blue')+box('guest','Guest',num(g.people)+' guests · requested by '+num(g.requesters)+' employees','amber')+box('candidate','Candidate (relocation)',num(c.candidates)+' candidates · '+num(c.family)+' family','green')+'</div>');
  const guests=card('Guest trips by employee','Employees who requested trips for guests',table([['Requested by'],['Trips',1],['Guests',1],['Spend',1]],[5,2,2,3],(d.guest_requesters||[]).map(r=>[m(esc(r.nama),1)+'<div class="rd-s">'+esc(r.perusahaan||'-')+'</div>',m(num(r.trips)),m(num(r.guests)),m(money(r.amount),1)]),'No guest trip in this period'));
  // departures
  const TN={issued:['Issued','green'],booking:['Booking','amber'],not_booked:['Not booked','red']},dp=s=>{const x=TN[s]||['Not needed','grey'];return pill(x[0],x[1])};
  const when=n=>n===0?'Today':n===1?'Tomorrow':'In '+n+' days';
  const deps=card('Departing in the next 7 days','Work left first',table([['Trip'],['Who'],['Route'],['Departs'],['Transport'],['Hotel']],[4,5,4,3,3,3],(d.departures||[]).map(r=>[m(esc(String(r.id)),1,'#1D4ED8'),m(esc(r.who||'')),m(esc(r.route||'')),m(esc(when(int(r.days_left))),1,int(r.days_left)<=1?'#B91C1C':''),dp(r.transport),dp(r.hotel)]),'Nobody leaves in the next 7 days'));
  // routes, hotels
  const list=(t,rows,right,key)=>card(t,'Issued in the period',rows.length?rows.map(r=>'<div class="btd-row"><span>'+esc(r[key]||'')+'</span><span>'+esc(right(r))+'</span></div>').join(''):empty());
  const rh=list('Top routes',d.top_routes||[],r=>num(r.count)+' trips · '+money(r.amount),'route')+list('Top hotels',d.top_hotels||[],r=>num(r.nights)+' nights · '+money(r.amount),'nama');
  // channels (travel agent)
  const PAL=['#2563EB','#60A5FA','#6366F1','#A5B4FC','#F59E0B','#CBD5E1'],ch=d.channels||{};
  const chan=(t,unit,rows)=>{const tot=rows.reduce((a,r)=>a+int(r.amount),0),cnt=rows.reduce((a,r)=>a+int(r.count),0),col=(i,r)=>r.nama==='Not recorded'?'#E2E8F0':PAL[i%PAL.length];
   return card(t,'Travel agent · '+cnt+' '+unit,rows.length?'<div class="btd-mix">'+rows.map((r,i)=>int(r.amount)>0?'<i style="flex:'+int(r.amount)+';background:'+col(i,r)+'" title="'+esc(r.nama)+'"></i>':'').join('')+'</div>'+
    rows.map((r,i)=>'<div class="btd-ch"><i style="background:'+col(i,r)+'"></i><span class="n">'+esc(r.nama)+'</span><span class="c">'+num(r.count)+' '+unit+'</span><span class="a">'+money(r.amount)+'</span><span class="p">'+(tot?Math.round(int(r.amount)*100/tot)+'%':'-')+'</span></div>').join(''):empty())};
  // finance follow-up
  const f=d.finance||{},op=f.not_realised||{},ca=f.cancellations||{},rs=f.reschedules||{};
  const fig=(l,v,n,nc)=>'<div class="rd-c btd-fig"><div class="l">'+esc(l)+'</div><div class="v">'+esc(v)+'</div><div class="d"'+(nc?' style="color:'+nc+'"':'')+'>'+esc(n)+'</div></div>';
  const fin='<div class="rd-g rd-g3">'+fig('Issued, not realised yet',num(op.lines)+' lines',op.oldest_days==null?'Nothing to hand to finance':'Oldest issued '+num(op.oldest_days)+' days ago · '+money(op.amount),int(op.oldest_days)>7?'#B45309':'')+
   fig('Cancellations and refunds',num(ca.count),num(ca.pending)+' waiting · refund '+money(ca.refund))+
   fig('Reschedules',num(rs.count),num(rs.waiting_superior)+' waiting superior · '+num(rs.with_om)+' with OM · fee '+money(rs.fee))+'</div>';
  return '<div class="rd">'+head+'<div class="rd-body'+(P.busy?' ld':'')+'" aria-busy="'+(P.busy?'true':'false')+'">'+kpis+'<div class="rd-g rd-g2">'+queues+pipe+'</div><div class="rd-g rd-g2">'+trend+byCo+'</div><div class="rd-g rd-g2">'+who+guests+'</div>'+
   '<div class="rd-g">'+deps+'</div><div class="rd-g rd-g2">'+rh+'</div><div class="rd-g rd-g2">'+chan('Where tickets were bought','tickets',ch.ticket||[])+chan('Where hotels were booked','nights',ch.hotel||[])+'</div>'+fin+'</div></div>'};
 CHG.btdco=el=>{dst().co=el.value;dload();render()};
 ACT.btdashref=()=>{const P=xp(S.v);if(S.v===DSH){P.err='';dload();render()}else{prLoad(P.pg)}};
 ACT.btdgo=r=>go(r);
 ACT.btdpre=id=>{const [r,i]=id.split('|'),x=PRESETS()[+i],P=xp(r);P.from=x[1];P.to=x[2];r===DSH?(dload(),render()):prLoad(1)};
 CHG.btdrng=el=>{const r=el.dataset.r,P=xp(r);if(!el.value)return;P[el.dataset.k]=el.value;if(P.from>P.to){toast('The start date must be before the end date.','err');return}r===DSH?(dload(),render()):prLoad(1)};

 /* ---------- Purchase Report ---------- */
 const TCOL=[['tanggal_pemesanan','Tanggal Pemesanan','date'],['media_pemesanan','Media Pemesanan'],['nik_pemesan','NIK Pemesan'],['nama_pemesan','Nama Pemesan'],['nik_penumpang','NIK Penumpang'],['gender','Gender'],['nama','Nama'],['gol','Gol'],
  ['perusahaan','Perusahaan'],['status','Status'],['rute','Rute'],['tgl_berangkat','Tgl Berangkat','date'],['maskapai_keberangkatan','Maskapai Keberangkatan'],['kelas_keberangkatan','Kelas'],['tgl_kepulangan','Tgl Kepulangan','date'],
  ['maskapai_kepulangan','Maskapai Kepulangan'],['kelas_kepulangan','Kelas Kepulangan'],['payment_method','Payment Method'],['no_ticket','No Ticket'],['biaya','Biaya','money'],['tgl_realisasi','Tgl Realisasi','date'],['dept','Dept'],['coa','COA'],['refund','Refund','money'],['keterangan','Keterangan']];
 const HCOL=[['tanggal_pemesanan','Tanggal Pemesanan','date'],['nomor_gl','Nomor GL'],['nama_hotel','Nama Hotel'],['bintang','Bintang'],['tipe_kamar','Tipe Kamar'],['smoking','Non/Smoking'],['jumlah_kamar','Jumlah Kamar','number'],['nik_pemesan','NIK Pemesan'],
  ['nama_pemesan','Nama Pemesan'],['nik_tamu','NIK Tamu'],['gender','Gender'],['nama_tamu','Nama Tamu'],['gol_tamu','Gol Tamu'],['pt','PT'],['status','Status'],['no_order','No Order'],['check_in','Check In','date'],['check_out','Check Out','date'],['day','Day','number'],
  ['biaya_kamar','Biaya Kamar','money'],['laundry','Laundry','money'],['total','Total','money'],['tgl_realisasi','Tgl Realisasi','date'],['cover_laundry','Cover Laundry'],['dept','Dept'],['keterangan','Keterangan']];
 const TABS=[['ticket','Tiket','report_dinas_ticket',TCOL,'plane'],['hotel','Hotel','report_dinas_hotel',HCOL,'home']];
 const pst=()=>{const P=xp(PR);if(!P.from){[P.from,P.to]=thisMonth();P.tab='ticket';P.per=10;P.pg=1;P.text=''}return P};
 const tabOf=t=>TABS.find(x=>x[0]===t)||TABS[0];
 const qs=(P,pg,lim)=>'from='+P.from+'&to='+P.to+'&page='+pg+'&limit='+lim+(P.text?'&text='+enc(P.text):'');
 const prLoad=pg=>{const P=pst(),me=P.rq=(P.rq||0)+1;P.pg=pg||1;P.busy=1;render();
  btApi('GET',tabOf(P.tab)[2]+'?'+qs(P,P.pg,P.per)).then(j=>{if(me!==P.rq)return;P.res=j;P.err=''},e=>{if(me===P.rq){P.err=e.message||'Something went wrong. Try again.';P.res=null}})
   .finally(()=>{if(me===P.rq){P.busy=0;if(S.v===PR)render()}})};
 const cellOf=(c,v)=>{if(v==null||v==='')return '-';if(c[2]==='date')return dmy(v);if(c[2]==='money')return num(v);return String(v)};
 const prView=()=>{const P=pst();if(!P.res&&!P.busy&&!P.err)prLoad(1);const T=tabOf(P.tab),res=P.res||{},rows=res.data||[],pages=Math.max(1,int(res.total_page)||1),pg=int(res.current_page)||P.pg,start=(pg-1)*P.per;
  const canX=xBtn(PR,'Export');
  const tabs='<div class="btd-tab" role="tablist">'+TABS.map(t=>'<button type="button" role="tab" aria-selected="'+(t[0]===P.tab)+'" class="'+(t[0]===P.tab?'on':'')+'" data-act="btprtab" data-id="'+t[0]+'">'+ic(t[4],14)+esc(t[1])+'</button>').join('')+'</div>';
  const pr=PRESETS(),cap=(pr.find(x=>x[1]===P.from&&x[2]===P.to)||[dmy(P.from)+' – '+dmy(P.to)])[0];
  const head=ph('Business Trip Purchase Report','Realised ticket and hotel purchases, by realisation date',tabs+(canX?' '+B(P.xing?'Exporting…':'Export Excel','btprx',{i:'dl',dis:P.xing})+'<span class="mut small" style="margin-left:6px">Tiket + Hotel · '+esc(cap)+'</span>':''));
  const bar='<div class="rd-c rd-fb"><input type="search" placeholder="Search trip, NIK, name or ticket / booking no..." value="'+esc(P.text||'')+'" data-recinp="btprq" aria-label="Search" style="min-width:320px">'+rangeBar(PR,'Realisation date')+'<span style="flex:1"></span>'+B('Refresh','btdashref',{sm:1,i:'refresh'})+'</div>';
  const stat=(icn,l,v,tone)=>{const c=TONE[tone];return '<div class="btd-stat"><span class="ic" style="background:'+c[0]+';color:'+c[2]+'">'+ic(icn,18)+'</span><div><div class="l">'+esc(l)+'</div><div class="v">'+esc(v)+'</div></div></div>'};
  const stats='<div class="row" style="gap:12px;flex-wrap:wrap;margin:12px 0">'+stat('listb',P.tab==='ticket'?'Tickets':'Hotel guests',P.res?num(res.total):'-','blue')+stat('money','Total cost',P.res?money(res.total_biaya):'-','green')+'</div>';
  const H=[['No',1]].concat(T[3].map(c=>[c[1],c[2]==='money'||c[2]==='number']));
  const body=!P.res&&P.busy?'<div class="card empty" role="status">Loading…</div>':P.err&&!P.res?'<div style="padding:14px"><div class="banner" role="alert">'+ic('alert',18)+'<span><b>The report could not be loaded.</b> '+esc(P.err)+'</span></div><p style="margin:10px 0">'+B('Try again','btdashref',{sm:1,i:'refresh'})+'</p></div>':
   xTable(H,rows.map((x,i)=>'<tr><td class="r">'+(start+i+1)+'</td>'+T[3].map(c=>'<td'+(c[2]==='money'||c[2]==='number'?' class="r"':'')+' style="white-space:nowrap">'+esc(cellOf(c,x[c[0]]))+'</td>').join('')+'</tr>'),
    'No realised '+(P.tab==='ticket'?'ticket':'hotel')+' in this period. Realise them in Accommodation & Transport › Realization.');
  const pager='<div class="row" style="justify-content:space-between;gap:8px;margin-top:8px;align-items:center"><label class="mut small">Rows per page <select data-chg="btprper">'+[10,25,50,100].map(n=>'<option'+(P.per===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span class="row" style="gap:8px;align-items:center">'+(pg>1?B('Previous','btprpg',{sm:1,id:pg-1}):'')+'<span class="mut small">Page '+pg+' of '+pages+'</span>'+(pg<pages?B('Next','btprpg',{sm:1,id:pg+1}):'')+'</span></div>';
  return head+bar+stats+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'" aria-busy="'+(P.busy?'true':'false')+'">'+body+'</section>'+pager};
 ACT.btprtab=t=>{const P=pst();if(P.tab===t)return;P.tab=t;P.res=null;prLoad(1)};
 ACT.btprpg=pg=>prLoad(+pg);
 CHG.btprper=el=>{pst().per=+el.value;prLoad(1)};
 RECINP.btprq=el=>{const P=pst();clearTimeout(P.tq);P.tq=setTimeout(()=>{P.text=el.value.trim();prLoad(1)},400)};
 /* Export: both sheets (Tiket, Hotel) for the same range and search, as the file "Laporan Pembelian Tiket": header on row 2 from column B, No first */
 ACT.btprx=async()=>{const P=pst();if(P.xing)return;P.xing=1;render();
  try{const data=[];for(const t of TABS){const j=await btApi('GET',t[2]+'?'+qs(P,1,5000));data.push([t,j.data||[]])}
   if(data.every(x=>!x[1].length)){toast('Nothing to export. No realised ticket or hotel in this period.','warn');return}
   const hd=v=>({v,s:XS.hd}),sheets=data.map(([t,rows])=>({name:t[1],opt:{freezeRow:2,widths:[3,6].concat(t[3].map(c=>c[2]==='date'?14:c[2]==='money'?15:c[2]==='number'?10:22))},
    rows:[[],[null,hd('No')].concat(t[3].map(c=>hd(c[1])))].concat(rows.map((x,i)=>[null,i+1].concat(t[3].map(c=>{const v=x[c[0]];if(v==null||v==='')return null;
     if(c[2]==='date')return /^\d{4}-\d\d-\d\d/.test(String(v))?{d:String(v).slice(0,10)}:String(v);if(c[2]==='money'||c[2]==='number')return int(v);return String(v)}))))}));
   saveXlsx('Laporan Pembelian Tiket '+P.from+' sd '+P.to,xlsxBook(sheets))}
  catch(e){toast('Oops! Something went wrong. '+esc(e.message),'err')}
  finally{P.xing=0;render()}};

 const _page99=page;page=function(){const r=S.v;if(SRV.ready&&S.auth&&canMenu(r)){if(r===DSH)return dashView();if(r===PR)return prView()}return _page99.apply(this,arguments)}}
