/* ===== Home of port 3200: the Home of port 3100 with totals that the server counts =====
 * Totals only (no names); each part only for the menus that the user may open, and only for the employees of the data
 * scope. The connected menus stay below. */
const XHOME={st:'',d:null,err:''};
function xHomeLoad(){XHOME.st='wait';sapi('GET','dashboard').then(d=>{XHOME.d=d;XHOME.st='ok'},e=>{XHOME.st='err';XHOME.err=e.message}).then(()=>{if(S.v==='/dashboard')render()})}
const xPairs=(o,name)=>Object.entries(o||{}).map(([k,n])=>[name?name(k):k,+n]).sort((a,b)=>b[1]-a[1]);
const xMerge=L_=>{const m=new Map();L_.forEach(([k,n])=>m.set(k,(m.get(k)||0)+n));return [...m.entries()].sort((a,b)=>b[1]-a[1])};
function xHome(){const d=XHOME.d,P=d.people,u=SRV.me,y=d.today.slice(0,4),S_=[];
 const kpi=(l,v,s,i,r)=>'<button class="card hm-k"'+(r&&canMenu(r)?' data-act="goto" data-id="'+r+'"':'')+'><span class="mut small">'+ic(i,15)+' '+l+'</span><b>'+v+'</b><span class="mut small">'+s+'</span></button>';
 const T=new Map();Object.keys(d.todo).forEach(r=>{const m=hmMod37(r),x=T.get(m)||{m,r,ap:0,po:0};x.ap+=d.todo[r].Open||0;x.po+=d.todo[r].Approved||0;T.set(m,x)});
 const todo=[...T.values()].sort((a,b)=>(b.ap+b.po)-(a.ap+a.po)),XQ=typeof window.xHomeQueue==='function'?window.xHomeQueue():[],tot=todo.reduce((a,x)=>a+x.ap+x.po,0)+XQ.reduce((a,x)=>a+x.n,0);
 let h=ph('Home',(new Date(d.today+'T00:00:00')).toLocaleDateString('en-GB',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})+' · '+esc(u.name||''));
 if(P){const avg=(P.active+P.active-P.hired+P.left)/2||1;h+='<div class="grid g4 hm-ks">'+kpi('Active employees',fmtN(P.active),'of '+fmtN(P.total)+' total','users',SRVPDC)+kpi('New hires '+y,fmtN(P.hired),'joined since January','plus',NEW)+
  kpi('Turn Over '+y,fmtN(P.left),fmtN(P.left/avg*100)+'% of average headcount','out','/employee_termination')+kpi('To-do',fmtN(tot),'approval and posting','check','')+'</div>'}
 /* a short list in half the width, next to the other cards */
 S_.push(hmCard37('To-do',fmtN(tot)+' waiting',(todo.map(x=>'<button class="row jb" data-act="gotodo" data-id="'+esc(x.r)+'" style="width:100%;padding:8px 0;border:0;border-bottom:1px solid var(--line,#e5e7eb);background:none;cursor:pointer;text-align:left;gap:10px"><b style="font-weight:600;flex:1">'+esc(x.m)+'</b>'+
  '<span class="small mut">'+(x.ap?x.ap+' to approve':'')+(x.ap&&x.po?' · ':'')+(x.po?x.po+' to post':'')+'</span>'+ic('right',16)+'</button>').join('')+XQ.map(x=>'<button class="row jb" data-act="goqueue" data-id="'+esc(x.r+'|'+(x.tab||''))+'" style="width:100%;padding:8px 0;border:0;border-bottom:1px solid var(--line,#e5e7eb);background:none;cursor:pointer;text-align:left;gap:10px"><b style="font-weight:600;flex:1">'+esc(x.m)+'</b>'+
  '<span class="small mut">'+esc(x.txt.match(/^\d/)?x.txt:x.n+' '+x.txt)+'</span>'+ic('right',16)+'</button>').join('')||'<p class="mut small" style="margin:0">Nothing to do.</p>')));
 if(P){S_.push(hmCard37('Workforce per Organization Group',fmtN(P.active)+' active',hmBars37(xMerge(xPairs(P.department,k=>orgGroupOf37({kode_department:k}))).slice(0,15))));
  S_.push(hmCard37('Workforce per Company','',hmBars37(xPairs(P.company,k=>nmOf('/perusahaan',k)||k))));
  S_.push(hmCard37('Employment Type & Gender','',hmBars37(xPairs(P.type,k=>nmOf('/tipe_karyawan',k)||k))+'<div style="height:10px"></div>'+hmBars37(xPairs(P.gender))));
  const ord=(o,K)=>K.map(k=>[k.replace('-','–'),+(o[k]||0)]);
  S_.push(hmCard37('Age & Length of Service','',hmBars37(ord(P.age,['< 25','25-34','35-44','45-54','55+']))+'<div style="height:10px"></div>'+hmBars37(ord(P.service,['< 1 year','1-3 years','3-5 years','5-10 years','10+ years']))));
  const M_=Object.entries(P.months),mx=Math.max(1,...M_.flatMap(([m,x])=>[x.hired,x.left]));
  S_.push(hmCard37('Hires vs Turn Over','last 12 months','<div class="hm-tr">'+M_.map(([m,x])=>'<div class="hm-m"><div class="hm-cols"><i class="in" style="height:'+Math.round(x.hired/mx*100)+'%" title="'+x.hired+' hired"></i><i class="out" style="height:'+Math.round(x.left/mx*100)+'%" title="'+x.left+' left"></i></div><span>'+esc(pfmt(m).split(' ')[0].slice(0,3))+'</span></div>').join('')+'</div>'));
  S_.push(hmCard37('Turn Over reasons '+y,fmtN(P.left)+' leaver(s)',hmBars37(xPairs(P.reasons,k=>nmOf('/__terminasi',k)||k).slice(0,10))));
  S_.push(hmCard37('Ahead','contracts and retirement','<div class="grid g3 hm-mini"><div><b>'+P.contracts+'</b><span class="mut small">contracts end in 90 days</span></div><div><b>'+fmtN((P.type||{}).PRB||0)+'</b><span class="mut small">on probation</span></div><div><b>'+P.retire+'</b><span class="mut small">reach retirement age within a year</span></div></div>'))}
 const pay=Object.entries(d.payroll||{});if(pay.length)S_.push(hmCard37('Payroll cost trend','gross per month, last '+pay.length+' payroll(s)',hmBars37(pay.map(([p,v])=>[pfmt(p),Math.round(+v)]),{money:1})));
 if(d.warnings){const W=xPairs(d.warnings,k=>nmOf('/tingkat_peringatan',k)||k),n=W.reduce((a,x)=>a+x[1],0);S_.push(hmCard37('Active warnings',fmtN(n)+' running',n?hmBars37(W):'<p class="mut small" style="margin:0">No running warning letter.</p>'))}
 return h+(S_.length?'<div class="grid g2 hm-g">'+S_.join('')+'</div>':'')}
const _srvHome49=srvHome;srvHome=function(){if(XHOME.st===''){xHomeLoad()}const menus=_srvHome49.apply(this,arguments).replace(/^[\s\S]*?(<h2)/,'$1');
 const top=XHOME.st==='ok'?xHome():XHOME.st==='err'?ph('Home','')+'<div class="banner" role="alert">'+esc(XHOME.err)+'</div>':ph('Home','')+'<div class="card empty" role="status">Loading…</div>';
 return top+'<details class="card" style="margin-top:18px;padding:12px 16px"><summary style="cursor:pointer;font-weight:600">All connected menus</summary><div style="margin-top:12px">'+menus+'</div></details>'};
/* a To-do row opens its list on "To process", whatever filter or period was chosen there before, and reads it at once */
ACT.gotodo=id=>{const P=pst(id);P.ttab='Todo';P.__todo37=1;P.d1='';P.d2='';delete P._d1;delete P._d2;P.pg=1;P.det=null;P.mass=null;if(typeof P.q==='string')P.q='';go(id)};
/* Home is counted again each time it is opened */
const _go49=go;go=function(r){if(r==='/dashboard')XHOME.st='';return _go49.apply(this,arguments)};
/* PPh Template and PTK Approval Rule can be changed; a new one needs a code, which the form of port 3100 does not have */
SRVVIEW.splice(0,SRVVIEW.length);const XNOADD=['/pph_template','/ptk_rule'];
const _canBtn49=canBtn;canBtn=function(r,b){return XNOADD.includes(r)&&(b==='Add'||b==='Upload')?false:_canBtn49.apply(this,arguments)};
SRVX['/report_center']=r=>V[CFG[r].t](r);
srvBoot();
