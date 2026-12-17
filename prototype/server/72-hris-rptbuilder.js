/* ===== Report Builder of Payroll, Medical and Recruitment (the user, 05-12-2026) =====
   As Salary Analysis and THR Analysis of the old system: the user ticks the attributes to show (Output), filters them
   (Criteria), picks the amounts, the period from-to and what to search for (Summary, Detail item horizontal or vertical,
   Detail item group), groups the result with subtotals, numbers it (continue or repeat per group) and downloads Excel.
   A design is kept as a report template on the server (settings rptPay, rptMed, rptRec), shared by the users who may open
   the report. Only the data the user may see is used: the payroll of the screen, and the medical and recruitment data
   that the server gives within the data scope of the user. */
var RB={};
{const RBS={},RBST={};
 const st=g=>RBST[g]||(RBST[g]={tab:0,out:{},crit:{},meas:{},view:'',gb:0,seq:'cont',res:null,data:{},tpl:null,tplv:0,tplErr:'',tsel:''});
 const uniq=a=>[...new Set(a)];
 const blank='(blank)';
 const dv=v=>v==null||v===''?blank:String(v);
 /* Criteria as Search Employee (the user, 06-12-2026): an operator and an expression per attribute and per amount;
    lists use commas, between uses "min,max", like accepts %. An old template keeps one value: that is "=". */
 const RBOPS=['all','=','<>','>','>=','<','<=','in','not in','is null','is not null','like','not like','between','not between'];
 const critOf=(S,k)=>{const c=S.crit[k];return !c?{op:'all',ex:''}:typeof c==='string'?{op:'=',ex:c}:{op:c.op||'all',ex:c.ex||''}};
 const critOn=(S,k)=>critOf(S,k).op!=='all';
 const rbMatch=(v,c,t)=>{if(c.op==='all')return true;const raw=v==null||v===blank?'':v;if(typeof seMatch==='function')return seMatch(t==='n'?+raw||0:raw,c.op,c.ex,t);return String(raw).toLowerCase()===String(c.ex).toLowerCase()};
 const PERL=p=>/^\d{4}-\d{2}$/.test(p)?perLabel(p):String(p);
 /* a source: {id, g (group), label, ptype 'list'|'month'|'year', periods(S), dims(S) [[k,label]], meas [[k,label]], items (bool),
    emp (bool), views, prep(S) async, facts(S) -> [{d,per,m,it:[{g,c,a}]}]} */
 RB.add=s=>{RBS[s.id]=s};
 const srcs=g=>Object.values(RBS).filter(s=>s.g===g);
 const VIEWS_I=[['sum','Summary'],['hor','Detail item (horizontal)'],['ver','Detail item (vertical)'],['grp','Detail item group (horizontal)']],VIEWS_R=[['sum','Summary'],['det','Detail (one row each)']];
 const viewsOf=s=>s.items?VIEWS_I:VIEWS_R;

 /* ---------- result ---------- */
 function compute(s,S){
  const dims=s.dims(S),out=dims.filter(d=>S.out[d[0]]),from=S.from||'',to=S.to||'';
  let F=s.facts(S).filter(f=>(!from||String(f.per)>=from)&&(!to||String(f.per)<=to));
  F=F.filter(f=>dims.every(([k])=>rbMatch(f.d[k],critOf(S,k)))&&s.meas.every(([k])=>rbMatch(f.m?f.m[k]:0,critOf(S,k),'n')));
  const pers=uniq(F.map(f=>String(f.per))).sort(),multi=pers.length>1&&s.ptype!=='none';
  const meas=s.meas.filter(m=>S.meas[m[0]]),view=S.view||viewsOf(s)[0][0];
  const keyOf=f=>out.map(d=>dv(f.d[d[0]])).join('\u0001');
  const cols=[],rows=new Map();
  const row=(k,f)=>{let r=rows.get(k);if(!r){r={a:out.map(d=>dv(f.d[d[0]])),v:{},emps:new Set(),n:0};rows.set(k,r)}return r};
  const add=(r,c,v)=>{r.v[c]=(r.v[c]||0)+(+v||0)};
  if(view==='det'){
   cols.push(...meas.map(m=>[m[0],m[1]]));
   const R=F.map(f=>({a:out.map(d=>dv(f.d[d[0]])).concat([PERL(f.per)]),v:Object.fromEntries(meas.map(m=>[m[0],+f.m[m[0]]||0]))}));
   return {head:out.map(d=>d[1]).concat([s.ptype==='year'?'Year':'Period']),cols,R,n:F.length}}
  if(view==='ver'){
   F.forEach(f=>(f.it||[]).forEach(i=>{if(!i.a)return;const r=row(keyOf(f)+'\u0001'+i.g+'\u0001'+i.c,f);if(r.a.length===out.length)r.a=r.a.concat([i.g,i.c]);add(r,'p:'+f.per,i.a);add(r,'tot',i.a);if(i.u!=null)add(r,'q:'+f.per,i.u)}));
   const wc=F.some(f=>(f.it||[]).some(i=>i.u!=null));pers.forEach(p=>{cols.push(['p:'+p,PERL(p)]);if(wc)cols.push(['q:'+p,PERL(p)+' Current'])});if(multi)cols.push(['tot','Total']);
   const R=[...rows.values()].sort((x,y)=>x.a.join('|').localeCompare(y.a.join('|'),undefined,{numeric:true}));
   return {head:out.map(d=>d[1]).concat(['Item Group','Item']),cols,R,n:F.length}}
  F.forEach(f=>{const r=row(keyOf(f),f);r.n++;if(f.emp)r.emps.add(f.emp);
   meas.forEach(m=>{add(r,(multi?'p:'+f.per+'|':'')+m[0],f.m[m[0]]);if(multi)add(r,'t|'+m[0],f.m[m[0]])});
   if(view==='hor')(f.it||[]).forEach(i=>{add(r,'i:'+i.g+'\u0001'+i.c,i.a);if(i.u!=null)add(r,'u:'+i.g+'\u0001'+i.c,i.u)});
   if(view==='grp')(f.it||[]).forEach(i=>add(r,'g:'+i.g,i.a))});
  [...rows.values()].forEach(r=>{r.v['#e']=r.emps.size;r.v['#n']=r.n});
  if(s.emp&&!S.out.emp)cols.push(['#e','Employee Count']);if(!s.emp&&!s.meas.some(m=>m[0]==='cnt'))cols.push(['#n','Records']);
  if(view==='hor'){const its=uniq(F.flatMap(f=>(f.it||[]).filter(i=>i.a).map(i=>i.g+'\u0001'+i.c)));const go=s.igo||[];
   its.sort((a,b)=>{const [ga,ca]=a.split('\u0001'),[gb,cb]=b.split('\u0001');return (go.indexOf(ga)-go.indexOf(gb))||ca.localeCompare(cb,undefined,{numeric:true})});
   const wu=new Set(F.flatMap(f=>(f.it||[]).filter(i=>i.u!=null).map(i=>i.g+'\u0001'+i.c)));
   its.forEach(i=>{cols.push(['i:'+i,i.split('\u0001')[1]+' ('+i.split('\u0001')[0]+')']);if(wu.has(i))cols.push(['u:'+i,i.split('\u0001')[1]+' Current'])})}
  if(view==='grp'){const gs=uniq(F.flatMap(f=>(f.it||[]).map(i=>i.g)));const go=s.igo||[];gs.sort((a,b)=>go.indexOf(a)-go.indexOf(b)).forEach(g=>cols.push(['g:'+g,g]))}
  meas.forEach(m=>{if(multi){pers.forEach(p=>cols.push(['p:'+p+'|'+m[0],PERL(p)+' ('+m[1]+')']));cols.push(['t|'+m[0],'Total ('+m[1]+')'])}else cols.push([m[0],m[1]])});
  const R=[...rows.values()].sort((x,y)=>x.a.join('|').localeCompare(y.a.join('|'),undefined,{numeric:true}));
  return {head:out.map(d=>d[1]),cols,R,n:F.length}}

 /* the rows to show: with Group By, a heading and a subtotal per value of the first output column */
 /* Group By as Blue (the user, 06-12-2026): drag a column header of the result to the panel above it; several columns give
    groups inside groups, each with a subtotal. A template of before with "Group by the first column" groups by the first column. */
 const grpOf=(S,res)=>(S.grp?S.grp:S.gb?[res.head[0]]:[]).map(l=>res.head.indexOf(l)).filter(i=>i>=0&&res.head.length>1);
 function lay(S,res){const G=grpOf(S,res),keep=res.head.map((_,i)=>i).filter(i=>!G.includes(i)),L_=[];let no=0;
  const R=G.length?res.R.map((r,i)=>[r,i]).sort((x,y)=>{for(const g of G){const c=String(x[0].a[g]).localeCompare(String(y[0].a[g]),undefined,{numeric:true});if(c)return c}return x[1]-y[1]}).map(x=>x[0]):res.R;
  const cur=G.map(()=>null),sub=G.map(()=>null);
  const closeFrom=d=>{for(let j=G.length-1;j>=d;j--){if(sub[j])L_.push({t:'sub',lab:'Subtotal '+cur[j],v:sub[j],lv:j});sub[j]=null;cur[j]=null}};
  R.forEach(r=>{const d=G.findIndex((g,j)=>r.a[g]!==cur[j]);
   if(d>=0){closeFrom(d);for(let j=d;j<G.length;j++){cur[j]=r.a[G[j]];sub[j]={};L_.push({t:'grp',lab:res.head[G[j]]+': '+cur[j],lv:j})}if(S.seq==='rep')no=0}
   no++;L_.push({t:'row',no,a:keep.map(i=>r.a[i]),v:r.v});sub.forEach(x=>{if(x)res.cols.forEach(([k])=>{x[k]=(x[k]||0)+(+r.v[k]||0)})})});
  closeFrom(0);const tot={};res.R.forEach(r=>res.cols.forEach(([k])=>{tot[k]=(tot[k]||0)+(+r.v[k]||0)}));
  return {L:L_,tot,head:keep.map(i=>res.head[i]),G:G.map(i=>res.head[i])}}
 // one listener for the page (no inline handlers): a header with data-rbl is dragged, the panel with data-rbdrop takes it
 let rbDragged='';
 document.addEventListener('dragstart',e=>{const th=e.target.closest&&e.target.closest('[data-rbl]');if(!th)return;rbDragged=th.dataset.rbl;try{e.dataTransfer.setData('text/plain',rbDragged);e.dataTransfer.effectAllowed='move'}catch(x){}});
 document.addEventListener('dragover',e=>{if(rbDragged&&e.target.closest&&e.target.closest('[data-rbdrop]'))e.preventDefault()});
 document.addEventListener('drop',e=>{const p=e.target.closest&&e.target.closest('[data-rbdrop]');if(!p||!rbDragged)return;e.preventDefault();const l=rbDragged;rbDragged='';ACT.rbgrp(p.dataset.rbdrop+'|'+l)});
 document.addEventListener('dragend',()=>{rbDragged=''});

 /* ---------- templates ---------- */
 const TKEY={pay:'rptPay',med:'rptMed',rec:'rptRec',pph:'rptPph'};
 async function tplLoad(g){const S=st(g),k=TKEY[g];try{const d=await sapi('GET','settings/values?keys='+k);S.tpl=(d[k]&&d[k].value)||[];S.tplv=(d[k]&&d[k].version)||0;S.tplErr=''}
  catch(e){S.tpl=[];S.tplErr='Report templates are saved on the server after its next update ('+(e.message||'not available')+').'}if(S.view!==undefined)render()}
 async function tplPut(g,list,msg){const S=st(g),k=TKEY[g];try{const d=await sapi('PUT','settings/values/'+k,{version:S.tplv,value:list});S.tpl=d.value||list;S.tplv=d.version;toast(msg)}
  catch(e){toast(e.message||'Not saved.');await tplLoad(g)}render()}
 const cfgOf=(S,src)=>({src,view:S.view,out:Object.keys(S.out).filter(k=>S.out[k]),crit:Object.assign({},S.crit),meas:Object.keys(S.meas).filter(k=>S.meas[k]),gb:S.gb,grp:S.grp||null,seq:S.seq,cur:S.cur||'0',from:S.from||'',to:S.to||''});

 /* ---------- screen ---------- */
 const cell=v=>'<td class="r num">'+rpN(v)+'</td>';
 RB.view=(g,srcId,title,sub)=>{const S=st(g),s=RBS[srcId];if(!s)return '';
  if(S.src!==srcId){S.src=srcId;S.res=null;if(!S.view||!viewsOf(s).some(v=>v[0]===S.view))S.view=viewsOf(s)[0][0];if(!Object.keys(S.meas).some(k=>S.meas[k]&&s.meas.some(m=>m[0]===k)))(s.defMeas||[s.meas[0]&&s.meas[0][0]]).forEach(k=>{if(k)S.meas[k]=1});
   if(!Object.keys(S.out).some(k=>S.out[k]))(s.defOut||[]).forEach(k=>S.out[k]=1)}
  if(S.tpl===null){S.tpl=[];tplLoad(g)}
  if(s.prep&&S.data[srcId+'|st']!=='ok'){if(S.data[srcId+'|st']!=='wait'&&S.data[srcId+'|st']!=='err'){S.data[srcId+'|st']='wait';s.prep(S).then(()=>{S.data[srcId+'|st']='ok'},e=>{S.data[srcId+'|st']='err';S.data[srcId+'|err']=e.message}).then(()=>render())}
   if(S.data[srcId+'|st']!=='ok')return (title?ph(title,sub||''):'')+'<div class="card" style="padding:18px">'+(S.data[srcId+'|st']==='err'?'<span class="warn">'+esc(S.data[srcId+'|err']||'Not available.')+'</span> '+B('Try again','rbretry',{sm:1,id:g}):'Loading the data from the server…')+'</div>'}
  const dims=s.dims(S),pers=s.periods?s.periods(S):[];
  if(s.ptype==='list'&&pers.length){if(!pers.includes(S.from))S.from=pers[pers.length-1];if(!pers.includes(S.to))S.to=pers[pers.length-1];if(S.from>S.to)S.to=S.from}
  const sel=(k,v,opts,lab)=>'<label class="row small" style="gap:6px">'+lab+'<select data-chg="rbset" data-g="'+g+'" data-k="'+k+'" aria-label="'+esc(lab)+'">'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select></label>';
  const perSel=k=>s.ptype==='list'?sel(k,S[k],pers.map(p=>[p,PERL(p)]),k==='from'?'From':'To'):s.ptype==='none'?'':'<label class="row small" style="gap:6px">'+(k==='from'?'From':'To')+'<input type="'+(s.ptype==='year'?'number':'month')+'" data-chg="rbset" data-g="'+g+'" data-k="'+k+'" value="'+esc(S[k]||'')+'" style="width:'+(s.ptype==='year'?'90':'150')+'px"></label>';
  const others=srcs(g);
  const T=S.tpl||[];
  const bar='<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">'+(others.length>1&&!s.fixed?sel('src',srcId,others.map(x=>[x.id,x.label]),'Data'):'')+perSel('from')+perSel('to')+sel('view',S.view,viewsOf(s),'Search for')+
   
   (s.cur?sel('cur',S.cur||'0',[['0','No'],['1','Yes']],'Show current'):'')+sel('seq',S.seq,[['cont','Continue'],['rep','Repeat per group']],'Numbering')+'<span style="flex:1"></span>'+B('Run','rbrun',{p:1,i:'play',id:g})+B('Excel','rbxl',{sm:1,i:'dl',id:g,dis:!S.res})+'</div>'+
   '<div class="card tbar" style="gap:8px;flex-wrap:wrap;margin-bottom:12px"><b class="small">Report template</b><select id="rbtpl_'+g+'" data-chg="rbtsel" data-g="'+g+'" aria-label="Report template"><option value="">Choose…</option>'+T.map((t,i)=>'<option value="'+i+'"'+(S.tsel===String(i)?' selected':'')+'>'+esc(t.name)+(t.by?' · '+esc(t.by):'')+'</option>').join('')+'</select>'+
   B('Open','rbtopen',{sm:1,id:g})+B('Save as Template','rbtsave',{sm:1,i:'check',id:g,dis:!!S.tplErr})+B('Delete','rbtdel',{sm:1,d:1,i:'trash',id:g,dis:!!S.tplErr})+(S.tplErr?'<span class="mut small">'+esc(S.tplErr)+'</span>':'')+'</div>';
  const tabs='<div class="tabs" role="tablist" style="margin:0 0 12px">'+[['Data Option',dims.filter(d=>S.out[d[0]]).length+' output'],['Result',S.res?S.res.R.length:'–']].map((x,i)=>'<button role="tab" aria-selected="'+(S.tab===i)+'" class="'+(S.tab===i?'on':'')+'" data-act="rbtab" data-id="'+g+'|'+i+'">'+x[0]+'<span class="n">'+x[1]+'</span></button>').join('')+'</div>';
  let body;
  if(S.tab===0){
   const row=(k,l,chg,on,t)=>{const c=critOf(S,k),noex=['all','is null','is not null'].includes(c.op);
    return '<tr'+(on||c.op!=='all'?' class="sel"':'')+'><td>'+esc(l)+'</td><td style="text-align:center"><input type="checkbox" aria-label="Output '+esc(l)+'" data-chg="'+chg+'" data-g="'+g+'" data-k="'+esc(k)+'"'+(on?' checked':'')+'></td>'+
    '<td><select aria-label="Criteria '+esc(l)+'" data-chg="rbcrit" data-f="op" data-g="'+g+'" data-k="'+esc(k)+'" style="height:34px">'+RBOPS.map(o=>'<option value="'+o+'"'+(o===c.op?' selected':'')+'>'+(o==='all'?'(all)':o)+'</option>').join('')+'</select></td>'+
    '<td><div class="row" style="gap:4px;flex-wrap:nowrap"><input aria-label="Expression '+esc(l)+'" data-chg="rbcrit" data-f="ex" data-g="'+g+'" data-k="'+esc(k)+'" value="'+esc(c.ex)+'" style="height:34px;width:100%"'+(noex?' disabled placeholder="—"':' placeholder="'+(t==='n'?'e.g. 5000000 or 1000000,5000000':'value, or a,b,c for in')+'"')+'>'+
    (t==='n'?'':'<button class="btn sm" data-act="rbpick" data-id="'+g+'|'+esc(k)+'" aria-label="Choose values" title="Choose from list">'+ic('list',15)+'</button>')+'</div></td>'+
    '<td>'+(on||c.op!=='all'?'<button class="icb" data-act="rbclr" data-id="'+g+'|'+esc(k)+'" aria-label="Clear '+esc(l)+'">'+ic('x',16)+'</button>':'')+'</td></tr>'};
   body='<section class="card" style="overflow:hidden;margin-bottom:12px"><div class="tbar"><b>Attributes</b><div class="row" style="gap:6px">'+B('Check all','rball',{sm:1,id:g})+B('Clear all','rbnone',{sm:1,id:g})+'</div></div><div class="tw"><table><thead><tr><th>Attributes</th><th style="width:1%;text-align:center">Output</th><th style="width:150px">Criteria</th><th>Expressions</th><th style="width:1%"></th></tr></thead><tbody>'+
    dims.map(([k,l])=>row(k,l,'rbout',S.out[k],'')).join('')+
    s.meas.map(([k,l])=>row(k,l,'rbmeas',S.meas[k],'n')).join('')+
    '</tbody></table></div></section>'}
  else if(!S.res)body='<div class="card empty">Choose the options, then click Run.</div>';
  else{const {L:LL,tot,head,G}=lay(S,S.res),cols=S.res.cols,ps=S.ps||25,np=Math.max(1,Math.ceil(LL.length/ps)),pg=Math.min(Math.max(1,S.pg||1),np),th=h=>'<th draggable="true" data-rbl="'+esc(h)+'" style="cursor:grab" title="Drag to the panel above to group by this column">'+esc(h)+'</th>',span=head.length+1;
   body='<div class="card" data-rbdrop="'+g+'" style="padding:10px 14px;margin-bottom:8px;border:1px dashed var(--line);display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-height:44px">'+
    (G.length?G.map((l,i)=>(i?'<span class="mut">›</span>':'')+'<span class="chip">'+esc(l)+' <button class="icb" data-act="rbungrp" data-id="'+g+'|'+esc(l)+'" aria-label="Remove group '+esc(l)+'" style="margin-left:2px">'+ic('x',12)+'</button></span>').join(''):'<span class="mut small">Drag a column header here to group by that column</span>')+'</div>'+
    '<section class="card" style="overflow:hidden"><div class="tw sa-w"><table class="sa-t"><thead><tr><th>No</th>'+head.map(th).join('')+cols.map(c=>'<th class="r">'+esc(c[1])+'</th>').join('')+'</tr></thead><tbody>'+
    LL.slice((pg-1)*ps,pg*ps).map(x=>x.t==='grp'?'<tr><td colspan="'+(span+cols.length)+'" style="font-weight:700;background:var(--soft,#f4f6f8);padding-left:'+(12+x.lv*22)+'px">'+esc(x.lab)+'</td></tr>':x.t==='sub'?'<tr class="tot" style="font-weight:600"><td colspan="'+span+'">'+esc(x.lab)+'</td>'+cols.map(c=>cell(x.v[c[0]])).join('')+'</tr>':
     '<tr><td>'+x.no+'</td>'+x.a.map(v=>'<td>'+esc(v)+'</td>').join('')+cols.map(c=>cell(x.v[c[0]])).join('')+'</tr>').join('')+
    (S.res.R.length?'<tr class="sa-tot" style="font-weight:700"><td colspan="'+span+'">Total</td>'+cols.map(c=>cell(tot[c[0]])).join('')+'</tr>':'<tr><td colspan="'+(span+cols.length)+'" class="empty">No data for these options.</td></tr>')+'</tbody></table></div>'+
    '<div style="display:flex;gap:8px;align-items:center;justify-content:flex-end;padding:8px 14px;border-top:1px solid var(--line)"><span class="mut small">Rows per page</span><select data-chg="rbps" data-g="'+g+'" aria-label="Rows per page">'+[10,25,50,100,250].map(v=>'<option'+(v===ps?' selected':'')+'>'+v+'</option>').join('')+'</select><span class="mut small">'+(LL.length?((pg-1)*ps+1)+'–'+Math.min(pg*ps,LL.length):0)+' of '+LL.length+'</span><button class="btn sm" data-act="rbpg" data-id="'+g+'|1"'+(pg<2?' disabled':'')+' aria-label="First page">«</button><button class="btn sm" data-act="rbpg" data-id="'+g+'|'+(pg-1)+'"'+(pg<2?' disabled':'')+' aria-label="Previous page">‹</button><span class="small">Page '+pg+' / '+np+'</span><button class="btn sm" data-act="rbpg" data-id="'+g+'|'+(pg+1)+'"'+(pg>=np?' disabled':'')+' aria-label="Next page">›</button><button class="btn sm" data-act="rbpg" data-id="'+g+'|'+np+'"'+(pg>=np?' disabled':'')+' aria-label="Last page">»</button></div></section><p class="mut small" style="margin:8px 0 0">'+S.res.n+' record(s) read · '+S.res.R.length+' row(s).</p>'}
  return (title?ph(title,sub||''):'')+bar+tabs+body};

 const rebuild=g=>{const S=st(g),s=RBS[S.src];if(!s)return;S.res=compute(s,S);S.pg=1};
 CHG.rbset=el=>{const g=el.dataset.g,S=st(g),k=el.dataset.k;if(k==='gb')S.gb=el.checked?1:0;else if(k==='src'){S.src='';S.res=null;S.pick=el.value;if(RB.onSrc[g])RB.onSrc[g](el.value)}else S[k]=el.value;
  if(S.res&&k!=='src'){rebuild(g)}render()};
 RB.onSrc={};
 CHG.rbout=el=>{const S=st(el.dataset.g);S.out[el.dataset.k]=el.checked?1:0;render()};
 CHG.rbcrit=el=>{const S=st(el.dataset.g),k=el.dataset.k,c=critOf(S,k);c[el.dataset.f||'ex']=el.value;if(el.dataset.f==='ex'&&c.op==='all'&&el.value!=='')c.op=el.value.includes(',')?'in':'=';S.crit[k]=c;render()};
 CHG.rbps=el=>{const R=st(el.dataset.g);R.ps=+el.value||25;R.pg=1;render()};
ACT.rbpg=id=>{const i=String(id).indexOf("|");st(id.slice(0,i)).pg=+id.slice(i+1)||1;render()};
ACT.rbgrp=id=>{const i=String(id).indexOf('|'),g=id.slice(0,i),l=id.slice(i+1),R=st(g);const cur=R.grp?R.grp.slice():R.gb&&R.res?[R.res.head[0]]:[];if(!cur.includes(l))cur.push(l);R.grp=cur;R.gb=0;R.pg=1;render()};
 ACT.rbungrp=id=>{const i=String(id).indexOf('|'),g=id.slice(0,i),l=id.slice(i+1),R=st(g);const cur=(R.grp||(R.gb&&R.res?[R.res.head[0]]:[])).filter(x=>x!==l);R.grp=cur;R.gb=0;R.pg=1;render()};
 ACT.rbclr=id=>{const [g,k]=String(id).split('|'),S=st(g);delete S.crit[k];S.out[k]=0;S.meas[k]=0;render()};
 ACT.rbpick=id=>{const [g,k]=String(id).split('|'),S=st(g),s=RBS[S.src];if(!s)return;const d=s.dims(S).find(x=>x[0]===k),c=critOf(S,k),cur=new Set(String(c.ex).split(',').map(x=>x.trim()).filter(Boolean));
  const V=uniq(s.facts(S).map(f=>f.d[k]).filter(v=>v!=null&&v!=='').map(String)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).slice(0,2000);
  openModal({k:'info',w:560,t:'Choose '+esc(d?d[1]:k),b:'<div class="cks rbpl" style="flex-direction:column;flex-wrap:nowrap;max-height:calc(100vh - 300px);min-height:140px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px">'+
   (V.length?V.map(x=>'<label><input type="checkbox" value="'+esc(x)+'"'+(cur.has(x)?' checked':'')+'> '+esc(x)+'</label>').join(''):'<span class="mut small">No values in the chosen period.</span>')+'</div>'+
   '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">'+B('Apply selection','rbpickok',{p:1,id:g+'|'+k})+'</div>'})};
 ACT.rbpickok=id=>{const [g,k]=String(id).split('|'),R=st(g),sel=[...document.querySelectorAll('.rbpl input:checked')].map(x=>x.value);R.crit[k]={op:sel.length>1?'in':sel.length?'=':'all',ex:sel.join(',')};R.out[k]=1;S.modal=null;render()};
 CHG.rbmeas=el=>{const S=st(el.dataset.g);S.meas[el.dataset.k]=el.checked?1:0;render()};
 CHG.rbtsel=el=>{st(el.dataset.g).tsel=el.value};
 ACT.rbtab=id=>{const [g,i]=String(id).split('|');st(g).tab=+i;render()};
 ACT.rbretry=g=>{const S=st(g);delete S.data[S.src+'|st'];render()};
 ACT.rball=g=>{const S=st(g),s=RBS[S.src];s.dims(S).forEach(d=>S.out[d[0]]=1);render()};
 ACT.rbnone=g=>{const S=st(g);S.out={};S.crit={};render()};
 ACT.rbrun=g=>{const S=st(g),s=RBS[S.src];if(!s.dims(S).some(d=>S.out[d[0]])&&!s.meas.some(m=>S.meas[m[0]])){toast('Tick at least one attribute or amount.');return}
  if(s.ptype==='list'&&S.from&&S.to&&S.from>S.to){toast('From is after To.');return}
  const go=()=>{rebuild(g);S.tab=1;render()};if(s.load){s.load(S).then(go,e=>toast(e.message||'Not available.'))}else go()};
 ACT.rbxl=g=>{const S=st(g),s=RBS[S.src];if(!S.res)return;const {L:LL,tot,head}=lay(S,S.res),cols=S.res.cols,hd=v=>({v,s:XS.hd});
  const rows=[['No'].concat(head,cols.map(c=>c[1])).map(hd)];
  LL.forEach(x=>{if(x.t==='grp')rows.push([{v:x.lab,s:XS.tot}]);else if(x.t==='sub')rows.push([{v:x.lab,s:XS.tot}].concat(head.map(()=>''),cols.map(c=>({v:Math.round(x.v[c[0]]||0),s:XS.numtot}))));
   else rows.push([x.no].concat(x.a,cols.map(c=>Math.round(+x.v[c[0]]||0))))});
  rows.push([{v:'Total',s:XS.tot}].concat(head.map(()=>''),cols.map(c=>({v:Math.round(tot[c[0]]||0),s:XS.numtot}))));
  saveXlsx(s.label+' '+(S.from||'')+(S.to&&S.to!==S.from?' to '+S.to:''),xlsxBook([{name:'Report',rows,opt:{freezeRow:1}}]))};
 ACT.rbtopen=g=>{const S=st(g),i=(document.getElementById('rbtpl_'+g)||{}).value;if(i===''||i==null){toast('Choose a report template first.');return}const t=(S.tpl||[])[+i];if(!t)return;const c=t.cfg||{};
  if(c.src&&RBS[c.src]&&RB.onSrc[g])RB.onSrc[g](c.src);S.src=c.src||S.src;S.view=c.view||S.view;S.out={};(c.out||[]).forEach(k=>S.out[k]=1);S.crit=Object.assign({},c.crit||{});S.meas={};(c.meas||[]).forEach(k=>S.meas[k]=1);S.gb=c.gb||0;S.grp=c.grp||undefined;S.seq=c.seq||'cont';S.cur=c.cur||'0';
  if(c.from)S.from=c.from;if(c.to)S.to=c.to;S.tsel=String(i);S.res=null;S.tab=0;render();toast('Template “'+t.name+'” opened. Click Run.')};
 ACT.rbtsave=g=>openModal({k:'pmf',t:'Save as Report Template',sub:'Everyone who may open this report sees the template.',fs:'Report Name*#name',vals:{name:''},act:'rbtsave',ok:'Save',i:'check',id:g});
 PMOK.rbtsave_v=o=>{const g=S.modal&&S.modal.id,T=(st(g).tpl||[]);return !String(o.name||'').trim()?{name:'Required'}:T.some(t=>t.name.toLowerCase()===String(o.name).trim().toLowerCase())?{name:'A template with this name already exists'}:{}};
 PMOK.rbtsave=o=>{const g=S.modal&&S.modal.id,St=st(g);S.modal=null;const T=(St.tpl||[]).concat([{name:String(o.name).trim(),by:(SRV.me&&SRV.me.name)||'',at:TODAY,cfg:cfgOf(St,St.src)}]);St.tsel=String(T.length-1);tplPut(g,T,'Template “'+String(o.name).trim()+'” saved.')};
 ACT.rbtdel=g=>{const S_=st(g),i=(document.getElementById('rbtpl_'+g)||{}).value;if(i===''||i==null){toast('Choose a report template to delete.');return}const t=S_.tpl[+i];
  openModal({k:'confirm',t:'Delete report template?',b:'Template “'+esc(t.name)+'” will be deleted for every user.',ok:'Delete',act:'rbtdelok',id:g+'|'+i,d:1,i:'trash'})};
 ACT.rbtdelok=id=>{const [g,i]=String(id).split('|'),St=st(g);S.modal=null;const T=(St.tpl||[]).filter((_,j)=>j!==+i);St.tsel='';tplPut(g,T,'Template deleted.')};
}

/* Current = the salary in Salary Information (salary decisions) in force on the last day of the payroll month, not the prorated
   amount the payroll paid (the user, 06-12-2026: someone who resigned on 20 Nov has Basic Salary prorated, Basic Salary Current = the real
   salary). An item that is not in Salary Information (by criteria or by schedule) is the paid amount before the prorate of that month. */
const salDay=p=>{const [y,m]=String(p).split('-').map(Number),d=new Date(Date.UTC(y,m,0)).toISOString().slice(0,10);return typeof TODAY==='string'&&d>TODAY?TODAY:d};
const SALWAIT={};
function salCur(nik,per,code,paid,calc){const d=salDay(per);let s=null;
 if(typeof xSal==='function'){const ok=xSal(d);if(ok===true)s=xSalOf(nik,d);else if(ok===false&&!SALWAIT[d])SALWAIT[d]=setInterval(()=>{if(XSAL.d[d]){clearInterval(SALWAIT[d]);SALWAIT[d]=0;render()}},400)}
 if(s){if(code==='I01'&&+s.basic)return +s.basic;if(s.items&&s.items[code]!=null&&+s.items[code])return +s.items[code]}
 const p=+(calc&&calc.prorate);return p>0&&p<1?Math.round((+paid||0)/p):(+paid||0)}

/* ---------- Payroll: Wage & Non-Wage, THR and Bonus, inside Salary Analysis ---------- */
{const IGO=['Income THP','Deduction THP','Income NonTHP'];
 const kindOf=x=>{const g=String(x.nama_grup_tunjangan||'').toLowerCase(),s=(DB['/thr_setup']||[]).find(r=>[r.kode,r.nama,r.nama_thr].some(v=>v&&String(v).toLowerCase()===g));if(s&&s.jenis)return s.jenis==='Bonus'?'Bonus':'THR';return /bonus/i.test(String(x.nama_grup_tunjangan||'')+' '+String(x.thr_name||''))?'Bonus':'THR'};
 const PDIMS=[['co','Company'],['ploc','Payroll Location'],['wloc','Work Location'],['org','Organization'],['jl','Job Level'],['pos','Job Title'],['et','Employment Type'],['emp','Employee ID + Name'],['ptkp','PTKP'],['join','Join Date'],['resign','Termination Date']];
 RB.add({id:'pay',g:'pay',fixed:1,cur:1,label:'Wage & Non-Wage (Upah & Non Upah)',ptype:'list',items:1,emp:1,igo:IGO,defOut:['co'],defMeas:['thp'],
  periods:()=>postedRuns().map(r=>r.period).sort(),dims:()=>PDIMS,
  meas:[['thp','THP'],['ti','Total Income THP'],['td','Total Deduction'],['tn','Income NonTHP'],['gross','Total Income'],['thpUpah','THP Upah'],['thpNon','THP Non Upah'],['thpIk','THP IK']],
  facts:S=>{const out=[];postedRuns().forEach(run=>{if(S.from&&run.period<S.from||S.to&&run.period>S.to)return;run.rows.forEach(x=>{if(x.is_posted!=='Yes')return;const l=payLines(x),e=payEmp(x);
   out.push({per:run.period,emp:x.nik,d:{co:x.nama_perusahaan||e.nama_perusahaan||x.kode_perusahaan,ploc:x.nama_lokasi_payroll||e.lokasi_payroll,wloc:x.nama_lokasi_fisik||e.lokasi_fisik,org:x.nama_department||e.department,jl:x.tingkat_jabatan||e.tingkat_jabatan,pos:x.nama_posisi||e.posisi,et:x.tipe_karyawan||e.tipe_karyawan,emp:x.nik+' - '+x.nama,ptkp:l.ptkp,join:x.tanggal_bergabung?dfmt(x.tanggal_bergabung):'',resign:x.tanggal_resign?dfmt(x.tanggal_resign):''},
    m:{thp:l.thp,ti:l.ti,td:l.td,tn:l.tn,gross:l.ti+l.tn,thpUpah:l.thpUpah,thpNon:l.thpNon,thpIk:l.thpIk},
    it:l.inc.map(z=>({g:IGO[0],c:z.code+' - '+z.nama,a:z.amt,u:S.cur==='1'&&!['I56','I59'].includes(z.code)?salCur(x.nik,run.period,z.code,z.amt,x.calc):undefined})).concat(l.ded.map(z=>({g:IGO[1],c:z.code+' - '+z.nama,a:z.amt})),l.non.map(z=>({g:IGO[2],c:z.code+' - '+z.nama,a:z.amt})))})})});return out}});
 const TDIMS=[['co','Company'],['ploc','Payroll Location'],['org','Organization'],['jl','Job Level'],['et','Employment Type'],['emp','Employee ID + Name'],['name','THR / Bonus Name'],['rel','Religion'],['ptkp','PTKP'],['join','Join Date']];
 const thrK=K=>({id:K.toLowerCase(),g:'pay',fixed:1,label:K,ptype:'list',items:1,emp:1,igo:IGO.slice(0,2),defOut:['co'],defMeas:['thp'],
  periods:()=>(DB.thr||[]).filter(r=>(r.rows||[]).some(x=>kindOf(x)===K)).map(r=>r.period).sort(),dims:()=>TDIMS,
  meas:[['thp','THP'],['inc','Total Income'],['ded','Total Deduction']],
  facts:S=>{const out=[];(DB.thr||[]).forEach(run=>{if(S.from&&run.period<S.from||S.to&&run.period>S.to)return;const o=thrRows({per:run.period});(o.R||[]).forEach(z=>{if(kindOf(z.x)!==K)return;const x=z.x,e=z.e||{};
   out.push({per:run.period,emp:x.nik,d:{co:x.nama_perusahaan||e.nama_perusahaan||e.kode_perusahaan,ploc:x.nama_lokasi_payroll||e.lokasi_payroll,org:e.department||x.nama_department,jl:e.tingkat_jabatan,et:e.tipe_karyawan,emp:x.nik+' - '+x.nama,name:z.name,rel:e.agama,ptkp:ptkpOf(x.nik),join:e.tanggal_bergabung?dfmt(e.tanggal_bergabung):''},
    m:{thp:z.thp,inc:z.inc,ded:z.ded},it:[{g:IGO[0],c:'I52 - Tunjangan PPh-21',a:z.gu},{g:IGO[0],c:K==='Bonus'?'Bonus':'T01 - THR',a:z.thr},{g:IGO[0],c:'T04 - Bantuan THR',a:z.bantu},{g:IGO[1],c:'D04 - PPh-21',a:z.pph}]})})});return out}});
 RB.add(thrK('THR'));RB.add(thrK('Bonus'));
 /* Salary Analysis: Summary · Detail · Report Builder; the Payroll choice picks the data */
 const SAR='/salary_analysis',_v=V.salan;
 RB.onSrc.pay=src=>{const P=pst(SAR);P.sak=src==='pay'?'pay':src;render()};
 V.salan=route=>{const P=pst(route);let h;
  if(P.sav==='bld'){const save=P.sav;P.sav='sum';h=_v(route);P.sav=save;const i=h.search(/<div class="card tbar" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><label class="row small" style="gap:6px"><b>Payroll<\/b>/);
   const bar=i>=0?h.slice(i,h.indexOf('</div></div>',i)+12):'';
   return ph('Salary Analysis','Report Builder: tick the attributes and amounts, set the criteria and the period, then Run. Save the design as a report template for next month.')+bar.replace('data-act="saview" data-id="sum">Summary','data-act="saview" data-id="sum">Summary').replace(/<button class="on" data-act="saview"/,'<button class="" data-act="saview"')+RB.view('pay',P.sak==='thr'?'thr':P.sak==='bonus'?'bonus':'pay')}
  return _v(route)};
 /* the third view button */
 const _v2=V.salan;V.salan=route=>{const P=pst(route);return _v2(route).replace(/(data-act="saview" data-id="det">Detail<\/button>)/,'$1<button class="'+(P.sav==='bld'?'on':'')+'" data-act="saview" data-id="bld">Report Builder</button>')}}

/* ---------- Medical ---------- */
{const RBM='/medical_report_builder';
 L(RBM,{t:'xrbm',ti:'Medical Report Builder',c:'',f:''});LIVE.add(RBM);navAdd30('med',N('Medical Report Builder',RBM));
 RB.add({id:'medclaim',g:'med',label:'Medical Claims (ESS)',ptype:'month',emp:1,defOut:['type'],defMeas:['amount'],
  prep:async S=>{S.data.claims=await sapi('GET','medical/claims-payroll')},
  dims:()=>[['co','Company'],['emp','Employee ID + Name'],['type','Medical Type'],['status','Status'],['pm','Payroll Month'],['doc','Document Date'],['claim','ESS Claim No']],
  meas:[['amount','Amount']],
  facts:S=>(S.data.claims||[]).map(x=>({per:String(x.period||x.document_date||'').slice(0,7),emp:x.employee_no,d:{co:x.company_code,emp:x.employee_no+' - '+x.full_name,type:x.medical_type,status:x.status,pm:x.period,doc:x.document_date?dfmt(x.document_date):'',claim:x.claim_no},m:{amount:x.status==='Canceled'||x.status==='Error'?0:+x.amount||0}}))});
 RB.add({id:'medlimit',g:'med',label:'Medical Limits (Generate)',ptype:'year',emp:1,defOut:['type'],defMeas:['limit','used','remaining'],
  prep:async S=>{S.data.limY={};},
  load:async S=>{const y0=+(S.from||TODAY.slice(0,4)),y1=+(S.to||S.from||TODAY.slice(0,4));for(let y=Math.min(y0,y1);y<=Math.max(y0,y1)&&y-Math.min(y0,y1)<10;y++)if(!S.data.limY[y])S.data.limY[y]=await sapi('GET','medical/balances?year='+y)},
  dims:()=>[['emp','Employee ID + Name'],['tpl','Medical Template'],['type','Medical Type']],
  meas:[['limit','Limit'],['used','Used'],['remaining','Remaining']],
  facts:S=>Object.entries(S.data.limY||{}).flatMap(([y,R])=>(R||[]).map(x=>({per:String(y),emp:x.employee_no,d:{emp:x.employee_no+' - '+x.full_name,tpl:x.template,type:nmOf('/ess_medical_type',x.medical_type)||x.medical_type},m:{limit:+x.limit||0,used:+x.used||0,remaining:+x.remaining||0}})))});
 const st0={};RB.onSrc.med=src=>{st0.med=src};
 SRVX[RBM]=r=>RB.view('med',st0.med||'medclaim','Medical Report Builder','Build a report of the medical claims of ESS or the medical limits: tick the attributes and amounts, set the criteria and the period, then Run. Save the design as a report template.');
 V.xrbm=r=>SRVX[RBM](r);
 RB.onSrc.rec=src=>{st0.rec=src};
 /* ---------- Recruitment: the records of the server, every field can be an attribute ---------- */
 const RBR='/recruitment_report_builder',RC=[['talent-requests','Employee Requests (PTK)'],['vacancy','Job Vacancies'],['applied-candidates','Applied Candidates'],['candidate-database','Candidate Database']];
 L(RBR,{t:'xrbr',ti:'Recruitment Report Builder',c:'',f:''});LIVE.add(RBR);navAdd30('rec',N('Recruitment Report Builder',RBR));
 /* the attributes of every source: [key, label, value]; before 17-12-2026 the raw column names of the portal were listed (Kode Candidate, Cv Path …) */
 const nm1=v=>v&&typeof v==='object'?(v.nama||v.name||''):(v==null?'':v),dy=v=>v?String(v).slice(0,10):'',yn1=v=>v==null||v===''?'':(v===true||v===1||v==='1'?'Yes':'No'),
  tc=v=>v==null?'':String(v).replace(/_/g,' ').replace(/^./,c=>c.toUpperCase()),full1=x=>[x.nama_depan,x.nama_belakang].filter(Boolean).join(' ');
 const REF={};const refOf=async(k,path)=>{if(!REF[k]){const j=await rpApi('GET',path).catch(()=>({data:[]}));REF[k]={};(j.data||[]).forEach(r=>REF[k][r.kode]=r.nama)}};
 const KAT={penambahan:'New position',penggantian:'Replacement'},SX={L:'Male',P:'Female'},SRCN={job_portal:'E-Portal',talent_search:'Talent Search',talent_pool:'Candidate Pool'},SLA={on_track:'On track',at_risk:'At risk',overdue:'Overdue'};
 const JOB=[['posisi','Position',x=>nm1(x.posisi)],['department','Department',x=>nm1(x.department)],['lokasi','Location',x=>nm1(x.lokasi)],['perusahaan','Company',x=>nm1(x.perusahaan)],['tipe_karyawan','Employee Type',x=>nm1(x.tipe_karyawan)],['recruiter','Recruiter',x=>nm1(x.recruiter)],
  ['tanggal_dibutuhkan','Date Needed',x=>dy(x.tanggal_dibutuhkan)],['tanggal_posting','Posting Date',x=>dy(x.tanggal_posting)],['jumlah_kebutuhan','Number Needed',x=>nm1(x.jumlah_kebutuhan)],
  ['cnt_app','Applicants',x=>(x.counts||{}).applicants??x.applicants??''],['cnt_in','In Process',x=>(x.counts||{}).in_process??x.in_process??''],['sla_days','SLA Days Used',x=>(x.sla||{}).days??''],['sla','SLA (days)',x=>(x.sla||{}).sla??''],['sla_status','SLA Status',x=>{const v=(x.sla||{}).status;return v?SLA[v]||tc(v):''}]];
 const FLD={
  'talent-requests':[['status','Status',x=>tc(x.status)],['kode','PTK No.',x=>x.kode],['requester','Requester',x=>nm1(x.requester)],['requester_jabatan','Requester Position',x=>nm1(x.requester_jabatan)],['kategori','Request Type',x=>KAT[x.kategori_kebutuhan]||tc(x.kategori_kebutuhan)],['alasan','Reason',x=>x.alasan_permohonan||''],...JOB,
   ['grup','Job Level Group',x=>nm1(x.grup_tingkat_jabatan)],['rahasia','Confidential',x=>yn1(x.is_rahasia)],['iklan','Advertised',x=>yn1(x.is_diiklankan)],['created','Request Date',x=>dy(x.created_at)],['closed','Closed Date',x=>dy(x.closed_at)],['canceled','Canceled Date',x=>dy(x.canceled_at)]],
  vacancy:[['status','Status',x=>tc(x.status)],['job_id','Job ID',x=>x.job_id],['ptk','PTK No.',x=>x.kode_talent_request||''],...JOB,['group_company','Business Unit',x=>nm1(x.group_company)],['aktif_dari','Active From',x=>dy(x.tanggal_aktif)],['aktif_sd','Active Until',x=>dy(x.tanggal_nonaktif)]],
  'applied-candidates':[['status','Status',x=>tc(x.status)],['kode','Applicant Code',x=>x.kode],['nama','Candidate',full1],['ptk','PTK No.',x=>x.kode_talent_request||''],['sumber','Source',x=>(REF.sumber||{})[x.kode_sumber_kandidat]||x.kode_sumber_kandidat||''],['email','Email',x=>x.email||''],['hp','Phone Number',x=>x.no_hp||''],['lahir','Birth Date',x=>dy(x.tanggal_lahir)],
   ['domisili','Domicile',x=>(REF.prov||{})[x.kode_domisili]||x.kode_domisili||''],['pendidikan','Education',x=>x.pendidikan_terakhir||''],['fresh','Fresh Graduate',x=>yn1(x.is_fresh_graduate)],['tahun','Experience (years)',x=>x.tahun_pengalaman??''],['posisi_p','Last Position',x=>x.posisi_pengalaman||''],['pers_p','Last Company',x=>x.perusahaan_terakhir||''],
   ['catatan','Screening Note',x=>x.catatan_screening||''],['rev','Reviewed By',x=>x.reviewed_by_nama||''],['revd','Reviewed On',x=>dy(x.reviewed_at)],['created','Application Date',x=>dy(x.created_at)]],
  'candidate-database':[['stage','Stage',x=>tc(x.stage==='talent_pool'?'candidate_pool':x.stage==='shortlisted'?'prescreen':x.stage)],['kode','Candidate Code',x=>x.kode_candidate||''],['nama','Candidate',full1],['ptk','PTK No.',x=>(x.candidates||[]).map(c=>c.kode_talent_request).filter(Boolean).join(', ')],['proses','Recruitment Status',x=>tc(((x.candidates||[])[0]||{}).status_rekrutmen)],
   ['stype','Source Type',x=>SRCN[x.source_type]||tc(x.source_type)],['sname','Source Name',x=>x.source_name||''],['black','Blacklisted',x=>yn1(x.blacklisted)],['email','Email',x=>x.email||''],['hp','Phone Number',x=>x.no_hp||''],['jk','Gender',x=>SX[x.jenis_kelamin]||''],['lahir','Birth Date',x=>dy(x.tanggal_lahir)],['tmp','Place of Birth',x=>x.tempat_lahir_nama||x.tempat_lahir||x.tempat_lahir_lainnya||''],
   ['nikah','Marital Status',x=>nm1(x.status_pernikahan)],['agama','Religion',x=>nm1(x.agama)],['negara','Nationality',x=>x.kewarganegaraan_nama||x.kewarganegaraan||''],['domisili','Domicile',x=>nm1(x.domisili)],['alamat','Current Address',x=>x.alamat_saat_ini||''],['ktp','ID Number',x=>x.no_identitas||''],['sosmed','Social Media',x=>x.media_sosial||''],['tinggi','Height (cm)',x=>x.tinggi_badan==null?'':+x.tinggi_badan],['berat','Weight (kg)',x=>x.berat_badan==null?'':+x.berat_badan],
   ['jenjang','Education',x=>(x.pendidikan_terakhir||{}).jenjang||''],['inst','Institution',x=>(x.pendidikan_terakhir||{}).institusi||''],['pers_p','Last Company',x=>(x.pengalaman||{}).nama_perusahaan||''],['posisi_p','Last Position',x=>(x.pengalaman||{}).posisi||''],['tahun','Experience (years)',x=>(x.pengalaman||{}).tahun_pengalaman??''],['created','Application Date',x=>dy(x.application_date)],['upd','Last Updated',x=>dy(x.last_updated)]]};
 const PER={vacancy:x=>x.tanggal_posting||x.posted_at,'candidate-database':x=>x.application_date};
 RC.forEach(([c,lab])=>RB.add({id:'rec:'+c,g:'rec',label:lab,ptype:'month',emp:0,
  prep:async S=>{let L_=[];if(c==='applied-candidates')await Promise.all([refOf('sumber','sumber-kandidat'),refOf('prov','provinsi')]);
   for(let p=1;p<=200;p++){const j=await rpApi('GET',c+'?page='+p+'&per_page=100');const d=Array.isArray(j.data)?j.data:((j.data||{}).data||[]);L_=L_.concat(d);const m=j.meta||(j.data||{}).meta||{},last=+(m.last_page||j.last_page||j.total_page||(j.data||{}).last_page)||0;if(!d.length||(last?p>=last:d.length<100))break}
   S.data[c]=L_.map(x=>{const o={};FLD[c].forEach(([k,,f])=>{o[k]=f(x)});o._per=String((PER[c]?PER[c](x):x.created_at||x.tanggal)||'').slice(0,7);return o})},
  dims:()=>FLD[c].map(([k,l])=>[k,l]),meas:[['cnt','Count']],defMeas:['cnt'],defOut:[FLD[c][0][0]],
  facts:S=>(S.data[c]||[]).map(o=>({per:o._per,d:o,m:{cnt:1}}))}));
 SRVX[RBR]=r=>RB.view('rec',st0.rec||'rec:'+RC[0][0],'Recruitment Report Builder','Build a report of the employee requests (PTK), job vacancies and candidates of the recruitment portal: every field can be an output column or a criteria. Count shows how many; Detail lists each record.');
 V.xrbr=r=>SRVX[RBR](r);
 /* the users who may open the medical claims or a recruitment list may open its report builder */
 const _su=srvUser;srvUser=function(){const M=SRV.me&&SRV.me.menus;if(M){if(M['/ess_medical_claims']||M['/generate_medical'])M[RBM]=M[RBM]||['Export'];if(['/recruitment_employee_request','/recruitment_job_vacancy','/recruitment_candidate_database','/recruitment_process'].some(c=>M[c]))M[RBR]=M[RBR]||['Export']}return _su.apply(this,arguments)};
 if(typeof XNEW!=='undefined')XNEW.push(RBM,RBR)}
