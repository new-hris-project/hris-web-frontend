/* ===== Recruitment: Dashboard, made like the old recruitment app (the user, 09-12-2026) =====
   screen_recruitment_dashboard.dart + tab_overview/action/process/recruiters/demand.dart. Spec: recruitment-parity/specs/spec-dashboard.md.
   D1 recruitment-dashboard/options · D2 recruitment-dashboard · D3 /action · D4 /process · D5 /recruiters · D6 /demand (tahun, bulan?, department?).
   Charts are drawn in SVG (the old app used fl_chart); only the open tab is fetched, a filter change marks every tab stale. */
{const R='/recruitment_dashboard',enc=encodeURIComponent;RECTODO.delete(R);
 const S1='#2563EB',S2='#EB6834',TR='#EEF2F7',MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const TABS=[['ov','Overview','grid',''],['act','Action Needed','bell','/action'],['proc','Process','route','/process'],['rec','Recruiters','users','/recruiters'],['dem','Demand & Cost','pie','/demand']];
 const STEP={screening:'Screening',interview:'Interview',technical_test:'Technical Test',psychotest:'Psychotest',offering:'Offering',mcu:'MCU',onboarding:'Onboarding',hired:'Hired',closed:'Closed'};
 const sl=t=>t==null?'-':STEP[t]||String(t);
 const num=v=>v==null||isNaN(+v)?'—':(+v).toLocaleString('id-ID',{maximumFractionDigits:2});
 const pct=v=>v==null?'—':num(v)+'%';
 const rp=v=>'Rp '+Math.round(+v||0).toLocaleString('id-ID');
 const crp=v=>{v=+v||0;return v>=1e9?num(v/1e9)+' M':v>=1e6?num(v/1e6)+' jt':v>=1e3?num(v/1e3)+' rb':num(v)};
 const st=()=>{const P=xp(R);if(!P.init)Object.assign(P,{init:1,tab:'ov',year:new Date().getFullYear(),month:null,dep:null,d:{},fresh:{},opt:null,rk:null});return P};
 {const s=document.createElement('style');s.textContent=
  '.rd{max-width:1320px;margin:0 auto}.rd-c{background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 6px 16px rgba(15,23,42,.04)}'+
  '.rd-fb{display:flex;align-items:center;gap:12px;padding:12px 16px;margin-top:12px;flex-wrap:wrap}.rd-seg{display:inline-flex;background:#EEF2F7;border-radius:10px;padding:3px;gap:2px;max-width:100%;overflow-x:auto}'+
  '.rd-seg button{all:unset;cursor:pointer;padding:6px 12px;border-radius:8px;font-size:12.5px;font-weight:500;color:#475569;white-space:nowrap;transition:all .15s}.rd-seg button.on{background:#fff;color:#0F172A;font-weight:700;box-shadow:0 1px 3px rgba(15,23,42,.12)}.rd-seg button:focus-visible{outline:2px solid #2563EB}'+
  '.rd-fb select{height:36px;border-radius:10px;max-width:260px;font-weight:600}.rd-fb select.on{background:#EFF6FF;border-color:#BFDBFE}'+
  '.rd-tabs{display:flex;gap:24px;border-bottom:1px solid #E2E8F0;margin-top:12px;overflow-x:auto}.rd-tabs button{all:unset;cursor:pointer;display:flex;gap:6px;align-items:center;padding:10px 4px;font-size:13.5px;font-weight:500;color:#475569;border-bottom:2px solid transparent;white-space:nowrap}'+
  '.rd-tabs button svg{color:#64748B}.rd-tabs button.on{color:#0F172A;font-weight:700;border-color:#2563EB}.rd-tabs button.on svg{color:#2563EB}.rd-tabs button:focus-visible{outline:2px solid #2563EB}.rd-bdg{background:#DC2626;color:#fff;border-radius:10px;padding:1px 7px;font-size:11px;font-weight:700}'+
  '.rd-body{margin-top:16px;transition:opacity .2s}.rd-body.ld{opacity:.5}.rd-g{display:grid;gap:16px;margin-bottom:16px}.rd-g4{grid-template-columns:repeat(4,minmax(0,1fr))}.rd-g3{grid-template-columns:repeat(3,minmax(0,1fr))}.rd-g2{grid-template-columns:repeat(2,minmax(0,1fr))}.rd-g32{grid-template-columns:3fr 2fr}'+
  '@media(max-width:1280px){.rd-g4,.rd-g3{grid-template-columns:repeat(2,minmax(0,1fr))}.rd-g2,.rd-g32{grid-template-columns:1fr}}'+
  '.rd-kpi{padding:18px;min-height:132px;box-sizing:border-box;display:flex;flex-direction:column}.rd-ic{width:40px;height:40px;border-radius:12px;background:#EFF6FF;color:#2563EB;display:grid;place-items:center;flex:none}'+
  '.rd-kpi .l{font-size:13px;font-weight:600;color:#475569;margin-top:14px}.rd-kpi .v{font-size:28px;font-weight:800;color:#0F172A;letter-spacing:-.5px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-kpi .v small{font-size:13px;font-weight:500;color:#64748B;letter-spacing:0}.rd-kpi .d{font-size:12px;color:#64748B;margin-top:auto;padding-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.rd-rate{padding:18px;min-height:132px;box-sizing:border-box;display:flex;gap:16px;align-items:center}.rd-rate b{display:block;font-size:14px;color:#1E293B}.rd-rate span{display:block;font-size:12px;color:#64748B;margin-top:6px}'+
  '.rd-p{padding:18px 20px 16px}.rd-p h3{margin:0;font-size:15px;font-weight:700;color:#1E293B}.rd-p .sub{font-size:12px;color:#64748B;margin-top:2px}.rd-ph{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}.rd-lg{display:flex;gap:14px;margin-left:auto;font-size:12px;color:#475569;flex-wrap:wrap}.rd-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}'+
  '.rd-hint{display:flex;gap:8px;align-items:flex-start;background:#EFF6FF;border:1px solid #DBEAFE;border-radius:12px;padding:10px 14px;font-size:12.5px;color:#334155;line-height:1.4;margin-bottom:16px}.rd-hint svg{color:#1D4ED8;flex:none;margin-top:1px}'+
  '.rd-emp{text-align:center;padding:24px 0;color:#64748B;font-size:12.5px}.rd-emp svg{display:block;margin:0 auto 6px;color:#94A3B8}'+
  '.rd-bar{background:#EEF2F7;border-radius:4px;overflow:hidden;display:flex;gap:2px}.rd-bar i{display:block;height:100%;transition:width .4s}'+
  '.rd-pill{display:inline-flex;gap:4px;align-items:center;border-radius:20px;padding:4px 8px;font-size:11.5px;font-weight:700;white-space:nowrap}'+
  '.rd-t{width:100%}.rd-th{display:flex;background:#F7F9FC;border-radius:8px;padding:10px 0;font-size:11px;font-weight:700;color:#64748B;letter-spacing:.4px;text-transform:uppercase}.rd-tr{display:flex;align-items:center;padding:12px 0;border-bottom:1px solid #E2E8F0}'+
  '.rd-t{overflow-x:auto}.rd-tr.ck{cursor:pointer}.rd-tr.ck:hover,.rd-tr.ck:focus-visible{background:#EFF6FF;outline:0}.rd-th>div,.rd-tr>div{padding:0 8px;min-width:0}.rd-m{font-size:13px;color:#0F172A;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-m.b{font-weight:700}.rd-s{font-size:11.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.rd-risk{all:unset;box-sizing:border-box;cursor:pointer;padding:16px;display:flex;gap:12px;align-items:center}.rd-risk:focus-visible{outline:2px solid #2563EB}.rd-risk .t{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none}'+
  '.rd-big{padding:18px}.rd-big .l{font-size:13px;font-weight:600;color:#475569}.rd-big .v{font-size:26px;font-weight:800;color:#0F172A;margin-top:6px}.rd-big .d{font-size:12px;color:#64748B;margin-top:4px}'+
  '.rd-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}.rd-chip{background:#F7F9FC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 14px;display:inline-flex;gap:10px;align-items:center;font-size:13px;color:#334155}.rd-chip b{font-size:16px;font-weight:800;color:#0F172A}'+
  '.rd-svg text{font-size:11px;fill:#64748B}.rd-svg .tip{opacity:0;pointer-events:none}.rd-svg g.h:hover .tip{opacity:1}';
  document.head.appendChild(s)}
 [['bell','<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>'],['pie','<path d="M21.2 15.9A10 10 0 1 1 8 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>'],['users','<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-5-6.7"/>'],
  ['grid','<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
  ['route','<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>'],['inbox','<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>'],
  ['refresh','<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'],['briefcase','<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>'],['taskok','<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'],
  ['timer','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>'],['money','<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>'],['alert','<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'],
  ['warn','<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>'],['hand','<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7 .9l.2.2 2.4-2.4M3 7l3-3 7 7"/>'],
  ['hour','<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2"/>'],['trenddown','<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>'],['listb','<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'],
  ['info','<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'],['person','<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],['badge','<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M15 10h3M15 14h3M6 17a3 3 0 0 1 6 0"/>'],
  ['logout','<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'],['xx','<path d="M18 6 6 18M6 6l12 12"/>'],['tune','<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>']].forEach(([k,v])=>{if(!IC[k])IC[k]=v});

 /* ---------- data ---------- */
 const qs=P=>'tahun='+P.year+(P.month?'&bulan='+P.month:'')+(P.dep?'&department='+enc(P.dep):'');
 const loadOpt=()=>rpApi('GET','recruitment-dashboard/options').then(j=>{st().opt=j.data||null},e=>toast('Oops! Something went wrong. '+esc(e.message),'err'));
 const loadTab=t=>{const P=st(),tb=TABS.find(x=>x[0]===t),me=P.rq=(P.rq||0)+1;P.busy=true;
  return rpApi('GET','recruitment-dashboard'+tb[3]+'?'+qs(P)).then(j=>{if(me!==P.rq)return;if(j.data!=null){P.d[t]=j.data;P.fresh[t]=1}else P.err=1},
   e=>{if(me===P.rq){P.err=1;toast('Oops! Something went wrong. '+esc(e.message),'err')}}).finally(()=>{if(me===P.rq){P.busy=false;if(S.v===R)render()}})};
 const stale=()=>{const P=st();P.fresh={};P.err=0;loadTab(P.tab);render()};

 /* ---------- shared pieces ---------- */
 const hint=t=>'<div class="rd-hint">'+ic('info',16)+'<div>'+t+'</div></div>';
 const panel=(t,sub,lg,body,cls)=>'<div class="rd-c rd-p'+(cls?' '+cls:'')+'"><div class="rd-ph"><div><h3>'+esc(t)+'</h3>'+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div>'+
  (lg?'<div class="rd-lg">'+lg.map(([n,c])=>'<span><i style="background:'+c+'"></i>'+esc(n)+'</span>').join('')+'</div>':'')+'</div>'+body+'</div>';
 const empty=t=>'<div class="rd-emp">'+ic('inbox',28)+esc(t)+'</div>';
 const bar=(v,max,c,h)=>'<div class="rd-bar" style="height:'+(h||10)+'px"><i style="width:'+(max>0?Math.max(0,Math.min(100,(+v||0)/max*100)):0)+'%;background:'+(c||S1)+'"></i></div>';
 const sbar=(segs,max,h)=>{const tot=segs.reduce((a,s)=>a+(+s[0]||0),0);return '<div class="rd-bar" style="height:'+(h||12)+'px;background:transparent"><div style="display:flex;gap:2px;width:'+(max>0?tot/max*100:0)+'%">'+
  segs.filter(s=>+s[0]>0).map(s=>'<i style="flex:'+s[0]+';background:'+s[1]+';border-radius:3px;height:'+(h||12)+'px"></i>').join('')+'</div><div style="flex:1;background:#EEF2F7;border-radius:4px"></div></div>'};
 const pill=(l,i,c,bg)=>'<span class="rd-pill" style="color:'+c+';background:'+bg+'">'+(i?ic(i,13):'')+esc(l)+'</span>';
 const table=(cols,rows,click)=>'<div class="rd-t"><div class="rd-th">'+cols.map(([l,f])=>'<div style="flex:'+f+'">'+esc(l)+'</div>').join('')+'</div>'+
  rows.map((cells,i)=>'<div class="rd-tr'+(click?' ck" role="button" tabindex="0" data-act="'+click+'" data-id="'+i:'')+'">'+cells.map((c,j)=>'<div style="flex:'+cols[j][1]+'">'+c+'</div>').join('')+'</div>').join('')+'</div>';
 const cell=(t,sub,b)=>'<div class="rd-m'+(b?' b':'')+'">'+esc(t)+'</div>'+(sub!=null&&sub!==''?'<div class="rd-s">'+esc(sub)+'</div>':'');
 const period=P=>P.month?MON[P.month-1]+' '+P.year:'Year '+P.year;
 const scale=m=>{if(!(m>0))return [4,1];const raw=m/4,k=Math.pow(10,Math.floor(Math.log10(raw)));const step=[1,2,2.5,5,10].map(x=>x*k).find(x=>x>=raw)||10*k;return [step*4,step]};
 const ring=v=>{const r=Math.max(0,Math.min(100,+v||0)),C=2*Math.PI*38.5;
  return '<svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label="'+pct(v)+'" style="flex:none"><circle cx="46" cy="46" r="38.5" fill="none" stroke="'+TR+'" stroke-width="9"/>'+
   (v!=null&&r>0?'<circle cx="46" cy="46" r="38.5" fill="none" stroke="'+S1+'" stroke-width="9" stroke-dasharray="'+(C*r/100)+' '+C+'" transform="rotate(-90 46 46)"/>':'')+
   '<text x="46" y="51" text-anchor="middle" style="font-size:16px;font-weight:800;fill:#0F172A">'+(v==null?'—':num(v)+'%')+'</text></svg>'};
 /* the chart frame: 4 grid steps from 0, the month labels below; f(x,y) = point */
 const W=640,H=250,L=52,B=24,T=10,Rt=8;
 const frame=(top,step,yl)=>{let g='';for(let i=0;i<=4;i++){const y=T+(H-T-B)*(1-i/4);g+='<line x1="'+L+'" x2="'+(W-Rt)+'" y1="'+y+'" y2="'+y+'" stroke="'+TR+'"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+esc(yl(step*i))+'</text>'}
  MON.forEach((m,i)=>{g+='<text x="'+(L+(W-L-Rt)*(i+.5)/12)+'" y="'+(H-6)+'" text-anchor="middle">'+m+'</text>'});return g};
 const lineChart=tr=>{const mx=Math.max(4,...tr.map(x=>Math.max(+x.ptk_approved||0,+x.ptk_closed||0))),[top,step]=scale(mx);
  const X=i=>L+(W-L-Rt)*(i+.5)/12,Y=v=>T+(H-T-B)*(1-(+v||0)/top);
  const ln=(k,c)=>{const p=tr.map((x,i)=>[X(i),Y(x[k])]);let d='M'+p[0][0]+','+p[0][1];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],cx=(a[0]+b[0])/2;d+=' C'+cx+','+a[1]+' '+cx+','+b[1]+' '+b[0]+','+b[1]}
   return '<path d="'+d+' L'+p[p.length-1][0]+','+Y(0)+' L'+p[0][0]+','+Y(0)+'Z" fill="'+c+'" opacity=".08"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round"/>'+p.map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="4" fill="'+c+'" stroke="#fff" stroke-width="2"/>').join('')};
  const tips=tr.map((x,i)=>'<g class="h"><rect x="'+(X(i)-24)+'" y="'+T+'" width="48" height="'+(H-T-B)+'" fill="transparent"/><g class="tip"><rect x="'+(Math.min(W-118,X(i)+8))+'" y="'+(T+4)+'" width="110" height="40" rx="8" fill="#0F172A"/>'+
   '<text x="'+(Math.min(W-118,X(i)+8)+10)+'" y="'+(T+20)+'" style="fill:#fff;font-weight:600;font-size:12px">Approved: '+(+x.ptk_approved||0)+'</text><text x="'+(Math.min(W-118,X(i)+8)+10)+'" y="'+(T+36)+'" style="fill:#fff;font-weight:600;font-size:12px">Closed: '+(+x.ptk_closed||0)+'</text></g></g>').join('');
  return '<svg class="rd-svg" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="PTK per month">'+frame(top,step,v=>String(Math.round(v)))+ln('ptk_approved',S1)+ln('ptk_closed',S2)+tips+'</svg>'};
 const barChart=tr=>{const mx=Math.max(0,...tr.map(x=>Math.max(+x.cost_alat_kerja||0,+x.cost_kandidat||0))),[top,step]=scale(mx);
  const X=i=>L+(W-L-Rt)*(i+.5)/12,Y=v=>T+(H-T-B)*(1-(+v||0)/top),h=v=>Y(0)-Y(v);
  const rod=(x,v,c,lab)=>'<g class="h"><rect x="'+x+'" y="'+Y(v)+'" width="10" height="'+Math.max(0,h(v))+'" rx="3" fill="'+c+'"/><rect x="'+x+'" y="'+T+'" width="10" height="'+(H-T-B)+'" fill="transparent"/>'+
   '<g class="tip"><rect x="'+Math.min(W-170,x+12)+'" y="'+(T+4)+'" width="160" height="40" rx="8" fill="#0F172A"/><text x="'+(Math.min(W-170,x+12)+10)+'" y="'+(T+20)+'" style="fill:#fff;font-weight:600;font-size:12px">'+esc(lab)+'</text><text x="'+(Math.min(W-170,x+12)+10)+'" y="'+(T+36)+'" style="fill:#fff;font-weight:600;font-size:12px">'+rp(v)+'</text></g></g>';
  return '<svg class="rd-svg" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Recruitment cost per month">'+frame(top,step,crp)+
   tr.map((x,i)=>rod(X(i)-11,+x.cost_alat_kerja||0,S1,MON[i]+' · Work tools')+rod(X(i)+1,+x.cost_kandidat||0,S2,MON[i]+' · Candidate')).join('')+'</svg>'};

 /* ---------- Overview ---------- */
 const tabOv=P=>{const d=P.d.ov;if(!d)return P.busy?'<div class="rd-emp">Loading…</div>':'<div class="rd-emp">The dashboard could not be loaded.</div>';
  const p=d.productivity||{},q=d.quality||{},c=d.cost||{},lt=d.lead_time||{},a=p.active_ptk||{},cl=p.closed_ptk||{},tr=(d.trend||[]).slice(0,12);while(tr.length<12)tr.push({});
  const kpi=(i,l,v,u,dt)=>'<div class="rd-c rd-kpi"><span class="rd-ic">'+ic(i,20)+'</span><div class="l">'+l+'</div><div class="v">'+v+(u&&v!=='—'?' <small>'+u+'</small>':'')+'</div><div class="d">'+esc(dt)+'</div></div>';
  const rate=(l,v,dt)=>'<div class="rd-c rd-rate">'+ring(v)+'<div><b>'+l+'</b><span>'+esc(dt)+'</span></div></div>';
  const funnel=[['CV sent to user',+q.cv_sent||0],['Interviewed',+q.interview||0],['Hired',+cl.total||0]],f0=funnel[0][1];
  const tot=(+c.alat_kerja||0)+(+c.kandidat||0),sh=v=>tot>0?(+v||0)/tot:0;
  return '<div class="rd-g rd-g4">'+kpi('briefcase','Active PTK',num(a.total||0),'positions','Staff '+(a.staff||0)+' · Non Staff '+(a.non_staff||0))+kpi('taskok','Closed PTK',num(cl.total||0),'positions','Staff '+(cl.staff||0)+' · Non Staff '+(cl.non_staff||0))+
    kpi('timer','Average Lead Time',lt.average_days==null?'—':num(lt.average_days),'working days','Approval to offering Pass · '+(lt.ptk_count||0)+' PTK')+
    kpi('money','Avg Cost / Hire',c.avg_per_hire==null?'—':rp(c.avg_per_hire),'',(c.hires||0)+' hire'+(+c.hires===1?'':'s')+' · '+period(P))+'</div>'+
   '<div class="rd-g rd-g4">'+rate('Fulfillment Rate',p.fulfillment_rate,'Closed / (Active + Closed)')+rate('CV to Hire',q.cv_to_hire_ratio,(cl.total||0)+' hired of '+(q.cv_sent||0)+' CVs sent')+
    rate('SLA Achievement',lt.sla_achievement,(lt.sla_met||0)+' of '+(lt.sla_total||0)+' closed PTK on time')+rate('Probation Pass Rate',q.probation?q.probation.rate:null,q.probation?(q.probation.passed||0)+' of '+(q.probation.end||0)+' passed':'Waits for the Pass to HRIS link')+'</div>'+
   '<div class="rd-g rd-g32">'+panel('PTK per month','Approved and closed in '+P.year,[['Approved',S1],['Closed',S2]],lineChart(tr))+
    panel('Candidate funnel','Closed PTK · '+period(P),null,'<div style="display:flex;flex-direction:column;justify-content:space-around;min-height:250px">'+funnel.map(([n,v],i)=>'<div><div style="display:flex;align-items:baseline;gap:8px;margin-bottom:8px"><span style="font-size:13px;font-weight:600;color:#334155;flex:1">'+n+'</span><b style="font-size:15px;color:#0F172A">'+num(v)+'</b><span style="width:56px;text-align:right;font-size:12px;color:#64748B">'+(i&&f0>0?num(v/f0*100)+'%':'')+'</span></div>'+bar(v,f0||1,S1,14)+'</div>').join('')+'</div>')+'</div>'+
   '<div class="rd-g rd-g32">'+panel('Recruitment cost per month','By entry date in '+P.year,[['Work tools',S1],['Candidate',S2]],barChart(tr))+
    panel('Cost breakdown',period(P),null,'<div style="display:flex;flex-direction:column;min-height:250px"><div class="mut small">Total cost</div><div style="font-size:30px;font-weight:800;color:#0F172A;margin:4px 0 16px">'+rp(tot)+'</div>'+
     (tot>0?'<div style="display:flex;gap:'+((+c.alat_kerja>0&&+c.kandidat>0)?2:0)+'px;height:14px">'+(+c.alat_kerja>0?'<i style="flex:'+Math.max(1,sh(c.alat_kerja)*1000)+';background:'+S1+';border-radius:4px"></i>':'')+(+c.kandidat>0?'<i style="flex:'+Math.max(1,sh(c.kandidat)*1000)+';background:'+S2+';border-radius:4px"></i>':'')+'</div>':'<div class="rd-bar" style="height:14px"></div>')+
     '<div style="flex:1"></div>'+[['Work tools',c.alat_kerja,S1],['Candidate',c.kandidat,S2]].map(([n,v,col],i)=>(i?'<div style="border-top:1px solid #E2E8F0;margin:12px 0"></div>':'')+'<div style="display:flex;align-items:center;gap:10px"><i style="width:10px;height:10px;border-radius:3px;background:'+col+'"></i><span style="flex:1;font-size:13px;color:#334155">'+n+'</span><b style="font-size:14px">'+rp(v)+'</b><span style="width:56px;text-align:right;font-size:12px;color:#64748B">'+(tot>0?num((+v||0)/tot*100)+'%':'—')+'</span></div>').join('')+'</div>')+'</div>'};

 /* ---------- Action Needed ---------- */
 const RISK={overdue:['Overdue','#DC2626','#FEF2F2','alert','Past the SLA, no offer passed yet'],at_risk:['At risk','#B45309','#FFFBEB','warn','75% or more of the SLA used'],on_track:['On track','#16A34A','#F0FDF4','taskok','Within 75% of the SLA'],offer_passed:['Offer passed','#2563EB','#EFF6FF','hand','Offer passed, waiting to onboard']};
 const rk=s=>s==='offer_passed_late'?'offer_passed':RISK[s]?s:'on_track';
 const tabAct=P=>{const d=P.d.act;if(!d)return '<div class="rd-emp">Loading…</div>';const sm=(d.ptk||{}).summary||{},rows=((d.ptk||{}).rows)||[],sk=d.stuck||{},sr=sk.rows||[],sd=d.stuck_days||7;
  const fr=P.rk?rows.filter(x=>rk(x.status)===P.rk):rows,mx=Math.max(1,...rows.map(x=>+x.sla||0));
  return hint('Today\'s state (the month filter is not used). Days are working days since the PTK was approved, compared with the SLA of its location. At risk = 75% of the SLA used; a candidate is stuck after '+sd+' days without any activity.')+
   '<div class="rd-g rd-g4">'+Object.keys(RISK).map(k=>{const r=RISK[k],on=P.rk===k;return '<button type="button" class="rd-c rd-risk" data-act="rdrisk" data-id="'+k+'" aria-pressed="'+on+'" style="'+(on?'border:2px solid '+r[1]:'')+'"><span class="t" style="background:'+r[2]+';color:'+r[1]+'">'+ic(r[3],22)+'</span><div style="min-width:0"><div style="font-size:13px;font-weight:600;color:#475569">'+r[0]+'</div><div style="font-size:24px;font-weight:800;color:#0F172A">'+(+sm[k]||0)+' PTK</div><div class="rd-s">'+r[4]+'</div></div></button>'}).join('')+'</div>'+
   panel('PTK against SLA',P.rk?'Showing '+RISK[P.rk][0]+' only · click the card again to show all':'Most urgent first · click a card above to filter',null,
    !fr.length?empty('No PTK in this group.'):table([['PTK',3],['Recruiter',2],['Progress vs SLA',4],['Candidates',2],['Status',2]],fr.map(x=>{const r=RISK[rk(x.status)],over=+x.days>+x.sla;
     return [cell(x.kode,[x.posisi,x.lokasi].filter(v=>v!=null).join(' · '),1),cell(x.recruiter||'Not assigned'),
      '<div style="font-size:12.5px;color:#334155;margin-bottom:6px">'+(+x.days||0)+' of '+(+x.sla||0)+' days · '+(over?(x.days-x.sla)+' over':(x.remaining!=null?x.remaining:Math.max(0,x.sla-x.days))+' left')+'</div>'+bar(x.days,mx,r[1],8),
      cell((+x.candidates_in_process||0)+' in process',x.furthest_step?'Furthest: '+sl(x.furthest_step):'No candidate yet'),pill(r[0],r[3],r[1],r[2])]})))+'<div style="height:16px"></div>'+
   panel('Stuck candidates',sr.length+' candidate'+(sr.length===1?'':'s')+' with no activity for '+sd+'+ days'+(+(sk.summary||{}).waiting_user>0?' · '+sk.summary.waiting_user+' waiting for the PTK user in MSS':'')+' · click a row to open the candidate',null,
    !sr.length?empty('Every candidate in process moved recently.'):table([['Candidate',3],['PTK',3],['Waiting at',2],['Idle',2],['Waiting on',2]],sr.map(x=>[cell(x.nama,x.kode,1),cell(x.kode_talent_request||'-',[x.posisi,x.recruiter].filter(v=>v!=null).join(' · ')),cell(sl(x.tahap)),
     cell((+x.idle_days||0)+' days','since '+(x.last_activity||'-'),1),x.waiting_on==='ptk_user'?pill('PTK user (MSS)','person','#B45309','#FFFBEB'):pill('Recruiter','badge','#1D4ED8','#EFF6FF')]),'rdstuck'))};

 /* ---------- Process ---------- */
 const tabProc=P=>{const d=P.d.proc;if(!d)return '<div class="rd-emp">Loading…</div>';
  const steps=(d.steps||[]).map(s=>Object.assign({},s,{dec:(+s.passed||0)+(+s.failed||0)+(+s.withdrawn||0)})).filter(s=>s.dec>0||s.avg_days!=null),rs=d.reasons||[];
  const slow=steps.filter(s=>s.avg_days!=null).sort((a,b)=>b.avg_days-a.avg_days)[0],leak=steps.filter(s=>+s.drop_rate>0).sort((a,b)=>b.drop_rate-a.drop_rate)[0];
  const ins=(i,t,v,dt)=>'<div class="rd-c rd-risk" style="cursor:default"><span class="t" style="background:#EFF6FF;color:#2563EB">'+ic(i,22)+'</span><div style="min-width:0"><div style="font-size:12.5px;font-weight:600;color:#475569">'+t+'</div><div class="rd-m" style="font-size:20px;font-weight:800">'+esc(v)+'</div><div class="rd-s">'+esc(dt)+'</div></div></div>';
  const mxd=Math.max(0,...steps.map(s=>+s.avg_days||0)),mxc=Math.max(0,...steps.map(s=>s.dec)),mxr=Math.max(0,...rs.map(r=>+r.count||0));
  return hint('Steps decided in the selected period. Days are working days from the end of the previous step (or the day the candidate was picked) to the decision. Drop-off = failed + withdrawn at that step.')+
   '<div class="rd-g rd-g3">'+ins('hour','Slowest step',slow?sl(slow.tahapan):'—',slow?num(slow.avg_days)+' working days on average':'No step decided yet')+
    ins('trenddown','Most candidates lost at',leak?sl(leak.tahapan):'—',leak?pct(leak.drop_rate)+' dropped ('+((+leak.failed||0)+(+leak.withdrawn||0))+' of '+leak.dec+')':'No candidate failed or withdrew')+
    ins('listb','Top reason',rs[0]?rs[0].nama:'—',rs[0]?rs[0].count+' candidate'+(+rs[0].count===1?'':'s'):'No reason recorded yet')+'</div>'+
   '<div class="rd-g rd-g2">'+panel('Average days per step','Working days, longest bar = the bottleneck',null,!steps.length?empty('No step decided in this period.'):steps.map(s=>'<div style="display:flex;align-items:center;gap:12px;padding:8px 0"><span style="width:120px;font-size:13px;font-weight:600;color:#334155">'+sl(s.tahapan)+'</span><div style="flex:1">'+bar(s.avg_days||0,mxd,S1,12)+'</div><div style="width:110px;text-align:right"><b style="font-size:13px">'+(s.avg_days==null?'—':num(s.avg_days)+(+s.avg_days===1?' day':' days'))+'</b><div style="font-size:11px;color:#64748B">'+s.dec+' decided</div></div></div>').join(''))+
    panel('Drop-off per step','Candidates decided at each step',[['Passed','#16A34A'],['Failed','#DC2626'],['Withdrew','#F59E0B']],!steps.length?empty('No step decided in this period.'):steps.map(s=>'<div style="display:flex;align-items:center;gap:12px;padding:8px 0" title="Passed '+(+s.passed||0)+' · Failed '+(+s.failed||0)+' · Withdrew '+(+s.withdrawn||0)+'"><span style="width:120px;font-size:13px;font-weight:600;color:#334155">'+sl(s.tahapan)+'</span><div style="flex:1">'+sbar([[s.passed,'#16A34A'],[s.failed,'#DC2626'],[s.withdrawn,'#F59E0B']],mxc)+'</div><div style="width:110px;text-align:right"><b style="font-size:13px">'+(s.drop_rate==null?'—':pct(s.drop_rate)+' drop')+'</b><div style="font-size:11px;color:#64748B">'+((+s.failed||0)+(+s.withdrawn||0))+' of '+s.dec+'</div></div></div>').join(''))+'</div>'+
   panel('Why candidates leave','Top reasons of failures and withdrawals in the period',null,!rs.length?empty('No failure or withdrawal in this period.'):rs.map((r,i)=>{const w=r.type==='withdrawn';
    return '<div style="display:flex;align-items:center;gap:12px;padding:7px 0"><span style="width:28px;font-size:13px;font-weight:700;color:#64748B">'+(i+1)+'</span><span style="flex:4;min-width:0;font-size:13px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(r.nama)+'</span><span style="width:96px">'+(w?pill('Withdrew','logout','#B45309','#FFFBEB'):pill('Failed','xx','#B91C1C','#FEF2F2'))+'</span><div style="flex:5">'+bar(r.count,mxr,w?'#F59E0B':'#DC2626',10)+'</div><b style="width:48px;text-align:right;font-size:13px">'+(+r.count||0)+'</b></div>'}).join(''))};

 /* ---------- Recruiters ---------- */
 const inits=n=>{const w=String(n||'').trim().split(/\s+/).filter(Boolean);return ((w[0]||'')[0]||'').concat((w[1]||'')[0]||'').toUpperCase()||'?'};
 const tabRec=P=>{const d=P.d.rec;if(!d)return '<div class="rd-emp">Loading…</div>';const rows=Array.isArray(d)?d:[],mx=Math.max(0,...rows.map(r=>+r.active_ptk||0));
  return hint('Workload is today\'s state: PTK still open and their candidates in process. Closed PTK, lead time and SLA count the PTK closed in the selected period.')+
   panel('Recruiters',rows.length+' recruiter'+(rows.length===1?'':'s')+' with PTK',null,!rows.length?empty('No PTK has a recruiter yet.'):table([['Recruiter',3],['Workload today',4],['Candidates in process',2],['Closed PTK',2],['Avg lead time',2],['SLA achievement',3]],rows.map(r=>{const s=r.sla_achievement;
    return ['<div style="display:flex;align-items:center;gap:10px;min-width:0"><span class="rd-av" style="'+(r.nama?'background:#EFF6FF;color:#1D4ED8':'background:#EEF2F7;color:#64748B')+'">'+esc(r.nama?inits(r.nama):'?')+'</span>'+cell(r.nama||'Not assigned',null,1)+'</div>',
     '<div style="display:flex;align-items:center;gap:10px"><div style="flex:1">'+bar(r.active_ptk,mx,S1,8)+'</div><b style="font-size:13px;white-space:nowrap">'+(+r.active_ptk||0)+' PTK</b></div>',cell(String(+r.candidates_in_process||0)),cell(String(+r.closed_ptk||0)),
     cell(r.avg_lead_time==null?'—':num(r.avg_lead_time)+' days'),s==null?cell('—','No closed PTK'):s>=80?pill(pct(s),'taskok','#16A34A','#F0FDF4'):s>=50?pill(pct(s),'warn','#B45309','#FFFBEB'):pill(pct(s),'alert','#DC2626','#FEF2F2')]})))};

 /* ---------- Demand & Cost ---------- */
 const RSN={resign:'Resignation',promosi:'Promotion',mutasi:'Transfer',terminasi:'Termination',pensiun:'Retirement','-':'Not stated'};
 const tabDem=P=>{const d=P.d.dem;if(!d)return '<div class="rd-emp">Loading…</div>';const bd=d.by_department||[],bl=d.by_location||[],rr=d.replacement_reasons||[],ci=d.cost_by_item||[],cd=d.cost_by_department||[];
  const tot=bd.reduce((a,x)=>a+(+x.total||0),0),rep=bd.reduce((a,x)=>a+(+x.replacement||0),0),cost=ci.reduce((a,x)=>a+(+x.total||0),0);
  const big=(l,v,dt)=>'<div class="rd-c rd-big"><div class="l">'+l+'</div><div class="v">'+v+'</div><div class="d">'+esc(dt)+'</div></div>';
  const dem=(rows)=>{if(!rows.length)return empty('No PTK approved in this period.');const mx=Math.max(0,...rows.map(x=>+x.total||0));
   return rows.slice(0,10).map(x=>'<div style="display:flex;align-items:center;gap:12px;padding:7px 0" title="Replacement '+(+x.replacement||0)+' · New position '+(+x.new_position||0)+'"><span style="flex:4;min-width:0;font-size:13px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(x.nama)+'</span><div style="flex:5">'+sbar([[x.replacement,S2],[x.new_position,S1]],mx)+'</div><b style="width:48px;text-align:right;font-size:13px">'+(+x.total||0)+'</b></div>').join('')+
    (rows.length>10?'<div class="mut" style="font-size:12px;margin-top:6px">+ '+(rows.length-10)+' more</div>':'')};
  const cst=(rows)=>{if(!rows.length)return empty('No cost entered in this period.');const mx=Math.max(0,...rows.map(x=>+x.total||0));
   return rows.slice(0,10).map(x=>'<div style="display:flex;align-items:center;gap:12px;padding:7px 0"><span style="flex:5;min-width:0;font-size:13px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+esc(x.nama)+'">'+esc(x.nama)+'</span><div style="flex:4">'+bar(x.total,mx,x.tipe==='kandidat'?S2:S1,10)+'</div><b style="width:130px;text-align:right;font-size:13px">'+rp(x.total)+'</b></div>').join('')};
  const LG=[['Replacement',S2],['New position',S1]];
  return hint('Demand counts the PTK approved in the selected period. Replacement = someone left the seat; new position = an extra seat. Costs count the amounts entered in the period.')+
   '<div class="rd-g rd-g3">'+big('PTK approved',num(tot),'in the period')+big('Replacement',tot?pct(rep/tot*100):'—',rep+' PTK replace someone who left')+big('Total cost',rp(cost),ci.length+' cost item'+(ci.length===1?'':'s')+' used')+'</div>'+
   '<div class="rd-g rd-g2">'+panel('Demand by department',null,LG,dem(bd))+panel('Demand by location',null,LG,dem(bl))+'</div>'+
   '<div style="margin-bottom:16px">'+panel('Why seats need replacing','Replacement PTK by the reason the person left · a signal of turnover',null,!rr.length?empty('No replacement PTK in this period.'):'<div style="display:flex;flex-wrap:wrap;gap:10px">'+rr.map(r=>'<span class="rd-chip">'+esc(RSN[r.reason]||r.reason)+'<b>'+(+r.count||0)+'</b></span>').join('')+'</div>')+'</div>'+
   '<div class="rd-g rd-g2">'+panel('Cost by item',null,[['Work tools',S1],['Candidate',S2]],cst(ci))+panel('Cost by department',null,null,cst(cd))+'</div>'};

 /* ---------- shell ---------- */
 const page=P=>{if(!P.optLd){P.optLd=1;loadOpt().finally(()=>{if(S.v===R)render()})}if(!P.fresh[P.tab]&&!P.busy&&!P.err)loadTab(P.tab);
  const o=P.opt||{},yrs=(o.tahun&&o.tahun.length?o.tahun:[new Date().getFullYear()]),deps=o.departments||[],ad=P.d.act,urg=ad?(+((ad.ptk||{}).summary||{}).overdue||0)+(+((ad.ptk||{}).summary||{}).at_risk||0)+((ad.stuck||{}).rows||[]).length:0;
  const head='<div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1"><h1 style="font-size:20px;font-weight:700;margin:0;color:#1E293B">Recruitment Dashboard</h1><p style="font-size:12px;color:#94A3B8;margin:4px 0 0">Where recruitment stands, what needs action, and where time and money go</p></div>'+
   '<button type="button" class="btn sm" data-act="rdref" style="color:#2563EB">'+ic('refresh',15)+' Refresh</button></div>';
  const fb='<div class="rd-c rd-fb"><span style="color:#64748B">'+ic('tune',18)+'</span><div class="rd-seg" role="group" aria-label="Year">'+yrs.map(y=>'<button type="button" data-act="rdyear" data-id="'+y+'" class="'+(+y===P.year?'on':'')+'" aria-pressed="'+(+y===P.year)+'">'+y+'</button>').join('')+'</div>'+
   '<div class="rd-seg" role="group" aria-label="Month"><button type="button" data-act="rdmon" data-id="0" class="'+(!P.month?'on':'')+'">All year</button>'+MON.map((m,i)=>'<button type="button" data-act="rdmon" data-id="'+(i+1)+'" class="'+(P.month===i+1?'on':'')+'" aria-pressed="'+(P.month===i+1)+'">'+m+'</button>').join('')+'</div>'+
   '<select data-chg="rddep" aria-label="Department" title="Department" class="'+(P.dep?'on':'')+'"><option value="">All departments</option>'+deps.map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===P.dep?' selected':'')+'>'+esc(x.nama||x.kode)+'</option>').join('')+
    (P.dep&&!deps.some(x=>x.kode===P.dep)?'<option value="'+esc(P.dep)+'" selected>'+esc(P.dep)+'</option>':'')+'</select></div>';
  const tabs='<div class="rd-tabs" role="tablist">'+TABS.map(([k,l,i])=>'<button type="button" role="tab" aria-selected="'+(P.tab===k)+'" class="'+(P.tab===k?'on':'')+'" data-act="rdtab" data-id="'+k+'">'+ic(i,17)+l+(k==='act'&&urg>0?'<span class="rd-bdg">'+urg+'</span>':'')+'</button>').join('')+'</div>';
  const body={ov:tabOv,act:tabAct,proc:tabProc,rec:tabRec,dem:tabDem}[P.tab](P);
  return '<div class="rd">'+head+fb+tabs+'<div class="rd-body'+(P.busy&&P.d[P.tab]?' ld':'')+'">'+body+'</div></div>'};
 ACT.rdtab=(v,el)=>{const P=st(),t=(el&&el.dataset.id)||v;if(!TABS.some(x=>x[0]===t))return;P.tab=t;P.err=0;if(!P.fresh[t])loadTab(t);render()};
 ACT.rdyear=(v,el)=>{const P=st();P.year=+((el&&el.dataset.id)||v)||P.year;stale()};
 ACT.rdmon=(v,el)=>{const P=st(),m=+((el&&el.dataset.id)||v);P.month=m>=1&&m<=12?m:null;stale()};
 CHG.rddep=el=>{st().dep=el.value||null;stale()};
 ACT.rdref=()=>{const P=st();P.fresh={};P.err=0;loadOpt();loadTab(P.tab);render()};
 ACT.rdrisk=(v,el)=>{const P=st(),k=(el&&el.dataset.id)||v;P.rk=P.rk===k?null:k;render()};
 ACT.rdstuck=(v,el)=>{const P=st(),x=(((P.d.act||{}).stuck||{}).rows||[])[+((el&&el.dataset.id)||v)];if(!x)return;
  if(['screening','interview','technical_test','psychotest','offering','mcu','onboarding'].includes(x.tahap)&&window.recOpenCandidate)window.recOpenCandidate(x.kode,x.tahap);else go('/recruitment_process')};
 document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('rd-tr')&&t.dataset.act==='rdstuck'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ACT.rdstuck(t.dataset.id,t)}});

 RPX[R]=()=>page(st());
}
