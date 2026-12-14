/* ===== Uploads: check, correct in HRIS, then import ===== */
const RVHELP=/^(code list|how to fill|petunjuk|lists|job map)$/i;
const rvEmp=nik=>{const e=(DB['/personal_data_center']||[]).find(x=>String(x.nik)===String(nik));return nik?nik+(e?' – '+e.nama:''):''};
const rvNum=v=>typeof v==='number'&&v>0;
/* every sheet is read to show its name and to tell which sheets are not used */
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('change',async e=>{const M=S.modal;if(!e.target||e.target.id!=='impx'||!M||M.r==='/new_employee')return;const f=e.target.files&&e.target.files[0];M.book=null;if(!f||!/\.xlsx$/i.test(f.name))return;try{const b=await xlsxReadAll(await f.arrayBuffer());if(S.modal===M)M.book=b}catch(x){}},true);
function rvSheets(book,first){return Object.keys(book||{}).filter(k=>k!==first&&!RVHELP.test(k)&&book[k].filter(r=>r.some(v=>cellS(v)!=='')).length>1).map(k=>({s:k,n:book[k].length-1,skip:1}))}

const rvVal=(v,f)=>v&&typeof v==='object'&&v.num!=null&&(!f||f.type==='date')?dmy(upDate(v)):cellS(v);
/* one sheet: the template of the other modules */
function rvList(route,rows,book){const c=CFG[route],F=upCols(c),H=F.map(upHead),src=upAdapt37(route,rows),map=src.cols||H.map((x,i)=>i),s=Object.keys(book||{})[0]||'Upload',R=upCheck(route,rows),items=[],hr=(src[0]&&src[0].rn)||1;
 if(R.fatal){const got=(src[0]||[]).map(v=>upMk(cellS(v)));H.forEach((x,i)=>{if(got[i]===upMk(x))return;const j=got.indexOf(upMk(x));items.push({s,row:hr,title:1,cell:colL(i)+hr,col:x.replace(UPMK,''),val:got[i]||'',who:'',msg:j>=0?'This title is in column '+colL(j)+' but must be in column '+colL(i)+'.':'This column title is missing'+(got[i]?': column '+colL(i)+' has another title':'')+'.'})});
  if(!items.length)return {fatal:R.fatal};return {ok:[],errs:R.errs||[],total:0,rev:{unit:'row',ready:0,total:0,title:1,items,sheets:[{s,n:Math.max(0,rows.length-1)}].concat(rvSheets(book,s))}}}
 const ei=F.findIndex(f=>f.type==='emp'),who=r=>r?(ei>=0?rvEmp(cellS(r[ei])):cellS(r[0])):'';
 R.errs.forEach(e=>{const r=src[e[0]-1],row=(r&&r.rn)||e[0],i=H.findIndex(h=>h.replace(UPMK,'')===e[1]),ci=i<0?-1:map[i];items.push({s,row,ci,cell:ci>=0?colL(ci)+row:'',col:e[1],val:r&&i>=0?rvVal(r[i],F[i]):'',who:who(r),msg:e[2]})});
 /* a row that is fully the same as an earlier row of the file is refused and not sent (the user, 14-12-2026); R.ok has one entry per row without errors, in file order */
 const seen=new Map(),eRow=new Set(R.errs.map(e=>e[0])),drop=new Set();let oi=0;src.slice(1).forEach((r,i)=>{if(!r||!r.some(v=>cellS(v)!==''))return;const fine=!eRow.has(i+2),k=H.map((h,j)=>cellS(r[j])).join('\u0001'),a=seen.get(k);
  if(a){items.push({s,row:r.rn||0,cell:'',col:'Whole row',val:'',who:who(r),msg:'Is the same as row '+a+'. Remove one of the two rows.'});eRow.add(i+2);if(fine)drop.add(oi)}else seen.set(k,r.rn||0);if(fine)oi++});
 if(drop.size)R.ok=R.ok.filter((o,j)=>!drop.has(j));
 const bad=eRow.size,total=R.ok.length+bad;return Object.assign(R,{rev:{unit:'row',ready:R.ok.length,total,items,sheets:[{s,n:total}].concat(rvSheets(book,s))}})}

/* several sheets: New Employee */
function rvHire(book){const R=nhCheck(book);if(R.fatal)return R;const items=(R.items||[]).map(q=>{const B=book[q.s]||[],h=B[nhHi(B)],H=h?h.map(nhT):[],ci=H.indexOf(q.col),r=rvNum(q.row)&&B.find(x=>x.rn===q.row);
  return Object.assign({},q,{ci,cell:q.cell||(r&&ci>=0?colL(ci)+q.row:''),val:r&&ci>=0&&!q.title?rvVal(r[ci],{type:(((NHS.find(d=>d.s===q.s)||{}).cols||[]).find(c=>c.l===q.col)||{}).ty==='date'?'date':'text'}):''})});
 return Object.assign(R,{rev:{unit:'employee',ready:R.ok.length,total:R.total,title:!!R.title,items,emps:R.emps||[],sheets:R.sheets||[]}})}

/* ---------- the upload opens in HRIS ----------
 * The whole file is shown as it is, one tab per sheet. A row with a problem says what is wrong and its cells are red; every
 * cell can be corrected here and is checked again at once. The file is kept as an upload draft (DB.__updraft, one per module)
 * until its records are imported or it is deleted. Draft rows are no records: they cannot be approved or posted. */
const RVPG=50,rvHire_=r=>r==='/new_employee';
const rvName=r=>r==='/upload_attendance'?'Attendance':en((CFG[r]||{}).ti||r),rvPl=(n,w)=>n+' '+w+(n===1?'':'s');
function rvCheck(M){const s0=Object.keys(M.sh)[0];M.rows=M.sh[s0];M.book=M.sh;let R;try{R=rvHire_(M.r)?rvHire(M.sh):M.att?rvAtt(M.rows,M.sh,M.fname):rvList(M.r,M.rows,M.sh)}catch(x){console.error(x);R={fatal:'The file could not be checked: '+x.message}}
 if(R.fatal)R={fatal:R.fatal,ok:[],errs:[],total:0,rev:{unit:rvHire_(M.r)?'employee':'row',ready:0,total:0,title:1,emps:[],items:[{s:s0,row:0,col:'',val:'',who:'',title:1,msg:R.fatal}],sheets:Object.keys(M.sh).map(s=>({s,n:0}))}};
 R.rev.sheets=R.rev.sheets.concat(M.sk||[]);M.res=R;M.rev=R.rev;return R}
function rvStore(M){const p=M.rev.items.filter(q=>!q.warn).length,sh={};Object.keys(M.sh).forEach(s=>{sh[s]=M.sh[s].map((r,i)=>[r.rn||i+1,Array.from(r)])});
 DB.__updraft=DB.__updraft||{};DB.__updraft[M.r]={fname:M.fname,at:M.at,by:M.by,att:M.att?1:0,sh,sk:M.sk||[],p,ready:M.rev.ready,total:M.rev.total,unit:M.rev.unit};save()}
function rvLoad(r){const D=(DB.__updraft||{})[r];if(!D)return null;const sh={};Object.keys(D.sh).forEach(s=>{sh[s]=D.sh[s].map(x=>Object.assign(x[1].slice(),{rn:x[0]}))});return {k:'impres',r,fname:D.fname,at:D.at,by:D.by,att:D.att,sk:D.sk,sh,nh:rvHire_(r)?1:0}}
const rvFirst=M=>{const x=M.rev.sheets.find(z=>M.rev.items.some(q=>q.s===z.s&&!q.warn))||M.rev.sheets.find(z=>M.rev.items.some(q=>q.s===z.s))||M.rev.sheets[0];return x?x.s:''};
function rvStart(o,keep){const M=Object.assign({k:'impres',at:nowS(),by:meName(),nh:rvHire_(o.r)?1:0},o),R=rvCheck(M);if(R.fatal&&!keep)return R.fatal;M.tab=rvFirst(M);if(!keep)rvStore(M);S.modal=M;render();return ''}
ACT.impok=function(){const M=S.modal;if(!M)return;if(!M.rows){M.err='Choose the Excel file first.';render();return}const hire=rvHire_(M.r);if(hire&&!M.book){M.err='The file is still being read. Click Upload file again in a moment.';render();return}
 const s0=Object.keys(M.book||{})[0]||'Upload',sh={};if(hire)Object.keys(M.book).forEach(s=>{if(!RVHELP.test(s))sh[s]=M.book[s]});else sh[s0]=M.rows;
 const e=rvStart({r:M.r,fname:M.fname,sh,sk:hire?[]:rvSheets(M.book,s0)});if(e){M.err=e;render()}};
ACT.rvopen=r=>{const M=rvLoad(r);if(M)rvStart(M,1)};
ACT.rvtab=id=>{const M=S.modal;if(!M||!M.rev)return;Object.assign(M,{tab:id,all:0,pg:0,ed:null,same:null});render();rvTop()};
ACT.rvall=id=>{const M=S.modal;if(!M||!M.rev)return;Object.assign(M,{all:id==='1'?1:2,pg:0,ed:null});render();rvTop()};
ACT.rvpg=id=>{const M=S.modal;if(!M||!M.rev)return;M.pg=+id;M.ed=null;render();rvTop()};
ACT.rvback=()=>{const M=S.modal;if(!M)return;if(M.att){S.modal=null;render();const f=document.getElementById('attf');if(f){f.value='';f.click()}return}S.modal={k:'import',r:M.r};render()};
ACT.rvdel=r=>{openModal({k:'confirm',t:'Delete this upload?',b:'The uploaded file and the corrections made here are deleted. Records that were already imported stay.',ok:'Delete upload',act:'rvdelok',arg:r,d:1});S.rvDel=r};
ACT.rvdelok=()=>{const r=S.rvDel;if(r&&DB.__updraft)delete DB.__updraft[r];S.modal=null;save();render();toast('Upload deleted.')};
/* Excel list of the problems */
ACT.rvdl=()=>{const M=S.modal,R=M&&M.rev;if(!R)return;const H=a=>a.map(v=>({v,s:XS.hd}));
 saveXlsx('Upload problems '+rvName(M.r),xlsxBook([{name:'Problems',rows:[H(['No.','Type','Sheet','Row','Cell','Column','Value in the file',R.unit==='employee'?'Employee':'Record','Problem'])].concat(R.items.map((q,i)=>[i+1,q.warn?'Warning':'Problem',q.s,rvNum(q.row)?q.row:'',q.cell||'',q.col,xT(q.val),xT(q.who),q.msg+(q.hint?'. '+q.hint:'')])),opt:{freezeRow:1,widths:[6,10,20,8,8,26,30,38,80]}}]))};

/* the titles, the rows and the choices of one sheet */
function rvMeta(M,s){const A=M.sh[s];if(!A)return {hi:-1,H:[],rows:[],cols:[]};let hi=0,def=()=>null;
 if(rvHire_(M.r)){const d=NHS.find(x=>x.s===s);hi=nhHi(A);def=(h,ci)=>{const c=d&&d.cols.find(x=>x.l===nhT(h));return c&&{date:c.ty==='date',free:c.free,opts:c.li?()=>NHL[c.li]().map(x=>[x.c,x.n===x.c?'':x.n]):null}}}
 else if(M.att)def=(h,ci)=>({date:ci===1,opts:ci===0?()=>activeEmps().map(e=>[e.nik,e.nama]):null});
 else{const F=upCols(CFG[M.r]),src=upAdapt37(M.r,A),map=src.cols||F.map((f,i)=>i),hr=(src[0]&&src[0].rn)||1;hi=Math.max(0,A.findIndex(r=>r.rn===hr));
  def=(h,ci)=>{const f=F[map.indexOf(ci)];return f&&{date:f.type==='date',opts:f.type==='emp'?()=>activeEmps().map(e=>[e.nik,e.nama]):f.type==='ref'&&CFG[f.arg]?()=>upActive(f.arg).map(x=>[x.kode!=null?x.kode:x.id,x[rn(f.arg)]||x.nama||'']):f.type==='bool'?()=>[['Yes',''],['No','']]:f.type==='sel'&&f.opts?()=>upSel(f).map(x=>x.c?[x.c,x.n]:[x.v,x.n===x.v?'':x.n]):null}}}
 if(hi<0)return {hi,H:[],rows:[],cols:[]};const rows=A.slice(hi+1).filter(r=>r.some(v=>cellS(v)!==''));let n=Math.max(A[hi].length,...rows.map(r=>r.length));while(n>1&&cellS(A[hi][n-1])===''&&!rows.some(r=>cellS(r[n-1])!==''))n--;
 const H=Array.from({length:n},(x,i)=>cellS(A[hi][i]));return {hi,hr:A[hi].rn||1,H,rows,cols:H.map((h,i)=>def(h,i)||{}),id:H.findIndex(h=>nhT(h)==='id')}}

const _modal37zn=modalHtml;modalHtml=function(){const M=S.modal;
 if(M&&M.k==='import'){const D=(DB.__updraft||{})[M.r];return _modal37zn.apply(this,arguments).replace('Check file','Upload file').replace('</ul>','</ul>'+(D?'<p class="rv-note warn">'+ic('info',16)+'<span>The upload <b>'+esc(D.fname)+'</b> is still open. A new file replaces it, with the corrections made in HRIS.</span></p>':''))}
 if(!M||M.k!=='impres'||!M.rev)return _modal37zn.apply(this,arguments);
 const R=M.rev,E=R.items.filter(q=>!q.warn),cnt=(s,w)=>R.items.filter(q=>q.s===s&&!!q.warn===!!w).length,T=R.sheets.find(x=>x.s===M.tab)||R.sheets[0]||{s:''},s=T.s,X=rvMeta(M,s),un=R.unit;
 const tabs='<div class="rv-tabs" role="tablist" aria-label="Sheets">'+R.sheets.map(x=>{const e=cnt(x.s),w=cnt(x.s,1),c=x.skip?'warn':e?'bad':w?'warn':x.n&&!R.title?'ok':'';return '<button type="button" role="tab" aria-selected="'+(x.s===s)+'" class="rv-tab '+c+(x.s===s?' on':'')+'" data-act="rvtab" data-id="'+esc(x.s)+'">'+esc(x.s)+(x.skip?' <i>Not read</i>':e?' <i title="'+rvPl(e,'problem')+'">'+e+'</i>':w?' <i title="'+rvPl(w,'warning')+'">!</i>':c==='ok'?' '+ic('check',14):'')+'</button>'}).join('')+'</div>';
 /* problems by row; a missing row becomes a new row to fill in */
 const P=R.items.filter(q=>q.s===s),by=new Map(),notes=[];P.forEach(q=>{let k=rvNum(q.row)?q.row:X.hi>=0&&!q.title&&q.no!=null?'new'+q.no:null;if(k===null||X.hi<0||q.title||(rvNum(k)&&k<=X.hr)){notes.push(q);return}if(!by.has(k))by.set(k,[]);by.get(k).push(q)});
 const add=[...by.keys()].filter(k=>!rvNum(k)).map(k=>{const r=X.H.map(()=>'');if(X.id>=0)r[X.id]=k.slice(3);return Object.assign(r,{rn:k})}),badN=by.size,all=M.all?M.all===1:!badN;
 const L=(all?X.rows:X.rows.filter(r=>by.has(r.rn))).concat(add),pages=Math.max(1,Math.ceil(L.length/RVPG)),pg=Math.min(M.pg||0,pages-1),V=L.slice(pg*RVPG,(pg+1)*RVPG),used=new Set();
 const PF=un==='employee'&&s!==NHS[0].s?rvMeta(M,NHS[0].s):null,NM=new Map();if(PF&&PF.hi>=0){const ni=PF.H.findIndex(h=>nhT(h)==='nama');PF.rows.forEach(r=>NM.set(nhS(r[PF.id]),nhS(r[ni])))}
 const other=r=>{if(un!=='employee'||s!==NHS[0].s)return '';const no=+nhS(r[X.id]),o=R.sheets.filter(x=>x.s!==s&&E.some(q=>q.s===x.s&&q.no===no));return o.length?'<div class="rv-oth">See also: '+o.map(x=>'<button type="button" class="rv-lk" data-act="rvtab" data-id="'+esc(x.s)+'">'+esc(x.s)+'</button>').join(', ')+'</div>':''};
 const line=r=>{const Q=by.get(r.rn)||[],ci=q=>q.ci!=null?q.ci:-1,nw=!rvNum(r.rn),o=other(r),e=Q.some(q=>!q.warn),B_=new Map();Q.forEach(q=>{if(ci(q)>=0)B_.set(ci(q),(B_.has(ci(q))?B_.get(ci(q))+'; ':'')+q.msg)});
  return '<tr class="'+(e?'bad':Q.length?'warn':'')+'"><td class="rv-no">'+(nw?'New':'<b>'+r.rn+'</b><button type="button" class="rv-rm" data-act="rvrm" data-id="'+r.rn+'" aria-label="Remove row '+r.rn+'" title="Remove this row from the upload">'+ic('x',12)+'</button>')+'</td><td class="rv-pb">'+(NM.get(nhS(r[X.id]))?'<div class="rv-who">'+esc(NM.get(nhS(r[X.id])))+'</div>':'')+(Q.length?Q.map(q=>'<div>'+(ci(q)>=0&&!(nw&&ci(q)===X.id)?'<button type="button" class="rv-lk" data-act="rvgo" data-id="'+r.rn+'_'+ci(q)+'" title="Go to this cell">'+esc(q.col)+'</button>':'<b>'+esc(q.col)+'</b>')+': '+esc(q.msg)+'</div>').join(''):o||R.title?'':'<span class="rv-okt">'+ic('check',14)+' OK</span>')+o+'</td>'+
   X.H.map((h,c)=>{const v=rvVal(r[c],{type:X.cols[c].date?'date':'text'}),id='rv_'+r.rn+'_'+c,b=B_.get(c),ed=M.ed===r.rn+'_'+c;if(!b&&!ed&&!nw)return '<td><button type="button" class="rv-v" data-act="rved" data-id="'+r.rn+'_'+c+'" title="Click to correct">'+(v===''?'&nbsp;':esc(v))+'</button></td>';
    if(nw&&c===X.id)return '<td>'+esc(v)+'</td>';const op=X.cols[c].opts?X.cols[c]._o||(X.cols[c]._o=X.cols[c].opts()):null;if(op&&op.length<=60&&!X.cols[c].free){const cur=op.find(o=>String(o[0]).toUpperCase()===v.toUpperCase()||(o[1]&&String(o[1]).toUpperCase()===v.toUpperCase()));return '<td><select id="'+id+'" class="rv-in'+(b?' bad':'')+'" data-rvn="'+r.rn+'" data-rvc="'+c+'" data-v="'+esc(v)+'" aria-label="'+esc(h+', row '+r.rn)+'"'+(b?' aria-invalid="true" title="'+esc(b)+'"':'')+'><option value="'+(cur?'':esc(v))+'">'+(cur||!v?'(empty)':esc(v)+(b?' (choose…)':''))+'</option>'+(!cur&&v?'<option value="">(empty)</option>':'')+op.map(o=>'<option value="'+esc(cur===o?v:String(o[0]))+'"'+(cur===o?' selected':'')+'>'+esc(o[0]+(o[1]?' - '+o[1]:''))+'</option>').join('')+'</select></td>'}if(op)used.add(c);return '<td><input id="'+id+'" class="rv-in'+(b?' bad':'')+'" autocomplete="off" data-rvn="'+r.rn+'" data-rvc="'+c+'" data-v="'+esc(v)+'" value="'+esc(v)+'"'+(X.cols[c].opts?' list="rvl_'+c+'"':'')+' aria-label="'+esc(h+', row '+r.rn)+'"'+(b?' aria-invalid="true" title="'+esc(b)+'"':'')+(X.cols[c].date?' placeholder="dd-mm-yyyy"':'')+'></td>'}).join('')+'</tr>'};
 const body=V.map(line).join(''),dl=[...used].map(c=>'<datalist id="rvl_'+c+'">'+X.cols[c].opts().slice(0,1200).map(o=>'<option value="'+esc(String(o[0]))+'"'+(o[1]?' label="'+esc(String(o[1]))+'"':'')+'></option>').join('')+'</datalist>').join('');
 const sum=R.title?'<b class="rv-red">The sheets or column titles do not match the template.</b> Correct them in Excel and upload the file again.':E.length?'<b class="rv-red">'+rvPl(E.length,'problem')+'</b> · '+R.ready+' of '+rvPl(R.total,un)+' ready':'<b class="rv-grn">No problems.</b> '+rvPl(R.ready,un)+' ready to import.';
 const bar=X.hi<0?'':'<div class="rv-bar">'+(badN&&X.rows.length?'<div class="seg"><button type="button" class="'+(all?'':'on')+'" data-act="rvall" data-id="0">Rows with problems ('+badN+')</button><button type="button" class="'+(all?'on':'')+'" data-act="rvall" data-id="1">All rows ('+X.rows.length+')</button></div>':'<span class="mut small">'+rvPl(X.rows.length,'row')+'</span>')+'<span class="rv-sumt" role="status">'+sum+'</span><span style="flex:1"></span>'+(pages>1?'<span class="small">Page '+(pg+1)+' of '+pages+'</span>'+B('Previous','rvpg',{id:pg-1,dis:!pg})+B('Next','rvpg',{id:pg+1,dis:pg>=pages-1}):'')+'</div>';
 const nr=notes.filter(q=>q.unread),note=(nr.length?'<p class="rv-note warn">'+ic('info',16)+'<span>Not in the template, so not read: '+nr.map(q=>'<b>'+esc(q.col)+'</b> ('+esc(q.cell.replace(/\d+$/,''))+')').join(', ')+'</span></p>':'')+notes.filter(q=>!q.unread).map(q=>'<p class="rv-note '+(q.warn?'warn':'bad')+'">'+ic('info',16)+'<span>'+(q.cell?'<b>'+esc(q.cell)+'</b> · ':'')+(q.col&&q.col!=='Sheet'?'<b>'+esc(q.col)+'</b>: ':'')+esc(q.msg)+(q.who?' ('+esc(q.who)+')':'')+'</span></p>').join('')+(T.skip&&!notes.length?'<p class="rv-note warn">'+ic('info',16)+'<span>This sheet is not read: this upload uses only the first sheet.</span></p>':'');
 const grid=X.hi<0?'':V.length?'<div class="rv-grid" tabindex="0" role="region" aria-label="Rows of sheet '+esc(s)+'"><table class="nogrid"><thead><tr><th class="rv-no">Row</th><th class="rv-pb">Problem</th>'+X.H.map(h=>'<th>'+esc(h||'(no title)')+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'+dl:'<p class="rv-empty">This sheet has no rows.</p>';
 const same=M.same&&M.same.tab===s?'<p class="rv-note same" role="status">'+ic('info',16)+'<span>“<b>'+esc(M.same.old)+'</b>” in '+esc(M.same.col)+' is also wrong in '+rvPl(M.same.n,'other row')+'.</span>'+B(M.same.rm?'Remove '+(M.same.n===1?'this row':'these '+M.same.n+' rows')+' too':'Change all to “'+esc(M.same.v)+'”','rvsame',{p:1,sm:1})+B('No','rvnosame',{sm:1})+'</p>':'';
 const foot=B('Upload corrected file','rvback',{i:'up'})+(R.items.length?B('Download problem list','rvdl',{i:'dl'}):'')+B('Delete upload','rvdel',{id:M.r})+B('Import '+rvPl(R.ready,'ready '+un),'impgo',{p:1,i:'check',dis:!R.ready});
 return '<div class="ov c"><div class="md rv-md" role="dialog" aria-modal="true" aria-labelledby="mdt"><span class="mx" hidden></span><div class="rv-head"><div class="rv-top">'+B('Back','mclose',{i:'left'})+'<div class="rv-ti"><h2 id="mdt">Upload · '+esc(rvName(M.r))+'</h2><span class="mut small">'+esc(M.fname||'')+'</span></div><span style="flex:1"></span>'+foot+'</div>'+tabs+'</div><div class="rv-body">'+note+same+bar+(X.hi<0?'<p class="rv-sumt">'+sum+'</p>':'')+grid+'</div></div></div>'};

/* the same wrong value in other rows: change or remove them together */
function rvSameOf(M,c,old,v,rm){M.same=null;if(!old)return;const X=rvMeta(M,M.tab),bad=new Set(M.rev.items.filter(q=>q.s===M.tab&&!q.warn&&q.ci===c&&rvNum(q.row)).map(q=>q.row)),n=X.rows.filter(r=>bad.has(r.rn)&&rvVal(r[c],{type:X.cols[c].date?'date':'text'})===old);if(n.length)M.same={tab:M.tab,c,col:X.H[c],old,v,rm:rm?1:0,rows:n.map(r=>r.rn),n:n.length}}
ACT.rvsame=()=>{const M=S.modal,q=M&&M.same;if(!q||!M.sh[q.tab])return;const W=new Set(q.rows);if(q.rm)M.sh[q.tab]=M.sh[q.tab].filter(r=>!W.has(r.rn));else M.sh[q.tab].forEach(r=>{if(W.has(r.rn)){while(r.length<=q.c)r.push('');r[q.c]=q.v}});M.same=null;M.ed=null;rvCheck(M);rvStore(M);rvDraw();toast(rvPl(q.n,'row')+(q.rm?' removed from this upload.':' changed to '+q.v+'.'))};
ACT.rvnosame=()=>{const M=S.modal;if(M){M.same=null;rvDraw()}};

/* the scroll position and the cell being typed in survive a new check */
let rvBusy=false;const rvTop=()=>{const g=document.querySelector('.rv-grid');if(g){g.scrollTop=0;g.scrollLeft=0}const t=document.querySelector('.rv-tab.on');if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest',inline:'nearest'})};
function rvDraw(){const g=document.querySelector('.rv-grid'),tb=document.querySelector('.rv-tabs'),p=g?[g.scrollLeft,g.scrollTop]:null,tl=tb?tb.scrollLeft:0,a=document.activeElement,id=a&&a.id,val=a&&a.dataset&&a.dataset.rvn?a.value:null;rvBusy=true;try{render()}finally{rvBusy=false}
 const h=document.querySelector('.rv-grid'),t2=document.querySelector('.rv-tabs');if(h&&p){h.scrollLeft=p[0];h.scrollTop=p[1]}if(t2)t2.scrollLeft=tl;if(val!=null){const n=document.getElementById(id);if(n){n.value=val;n.focus({preventScroll:true});if(n.setSelectionRange)n.setSelectionRange(val.length,val.length)}}}
let rvT=0;const rvLater=()=>{clearTimeout(rvT);rvT=setTimeout(()=>{if(S.modal&&S.modal.k==='impres'&&S.modal.rev)rvDraw()},250)};
ACT.rvgo=id=>{const n=document.getElementById('rv_'+id),g=document.querySelector('.rv-grid');if(!n)return;const td=n.closest('td'),pb=g&&g.querySelector('td.rv-pb'),w=pb&&getComputedStyle(pb).position==='sticky'?pb.offsetWidth+64:0;if(g&&td)g.scrollLeft=Math.max(0,td.offsetLeft-w-16);n.focus({preventScroll:true});if(n.select)n.select()};
ACT.rved=id=>{const M=S.modal;if(!M||!M.rev)return;M.ed=id;rvDraw();const n=document.getElementById('rv_'+id);if(n){n.focus({preventScroll:true});if(n.select)n.select()}};
ACT.rvrm=id=>{const M=S.modal;if(!M||!M.rev||!M.sh[M.tab])return;const r0=M.sh[M.tab].find(r=>String(r.rn)===String(id)),q0=r0&&M.rev.items.find(q=>q.s===M.tab&&q.row===r0.rn&&!q.warn&&q.ci>=0&&/Remove this row/.test(q.msg));M.sh[M.tab]=M.sh[M.tab].filter(r=>String(r.rn)!==String(id));M.ed=null;rvCheck(M);if(q0)rvSameOf(M,q0.ci,cellS(r0[q0.ci]),'',1);else M.same=null;rvStore(M);rvDraw();toast('Row '+id+' is removed from this upload.')};
function rvSet(n,c,v){const M=S.modal;if(!M||!M.rev)return;const A=M.sh[M.tab];if(!A)return;let r=A.find(x=>String(x.rn)===String(n));
 if(!r&&/^new/.test(n)){const X=rvMeta(M,M.tab);r=Object.assign(X.H.map(()=>''),{rn:Math.max(0,...A.map(x=>x.rn||0))+1});if(X.id>=0)r[X.id]=n.slice(3);A.push(r)}
 if(!r)return;while(r.length<=c)r.push('');const X=rvMeta(M,M.tab),old=rvVal(r[c],{type:X.cols[c]&&X.cols[c].date?'date':'text'}),was=M.rev.items.some(q=>q.s===M.tab&&q.row===r.rn&&q.ci===c&&!q.warn);r[c]=v.trim();M.ed=null;rvCheck(M);M.same=null;if(was&&v.trim()&&!M.rev.items.some(q=>q.s===M.tab&&q.row===r.rn&&q.ci===c&&!q.warn&&/not found/.test(q.msg)))rvSameOf(M,c,old,v.trim());rvStore(M);rvLater()}
if(typeof document!=='undefined'&&document.addEventListener){
 const done=e=>{const t=e.target;if(rvBusy||!t||!t.dataset||!t.dataset.rvn)return;if(t.dataset.t===''&&!t.value){t.value=t.dataset.v;delete t.dataset.t}if(t.value.trim()!==t.dataset.v){t.dataset.v=t.value.trim();rvSet(t.dataset.rvn,+t.dataset.rvc,t.value)}else if(S.modal&&S.modal.ed===t.dataset.rvn+'_'+t.dataset.rvc){S.modal.ed=null;rvLater()}};
 document.addEventListener('focusin',e=>{const t=e.target;if(rvBusy||!t||!t.dataset||!t.dataset.rvn||!t.getAttribute('list')||!t.classList.contains('bad')||!t.value)return;t.placeholder=t.value;t.value='';t.dataset.t=''});
 document.addEventListener('focusout',done);document.addEventListener('change',done);
 document.addEventListener('keydown',e=>{if(e.target&&e.target.dataset&&e.target.dataset.t===''&&(e.key==='Delete'||e.key==='Backspace'))e.target.dataset.t='1';if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.rvn){e.preventDefault();e.target.blur()}})}

BTNSEL.Upload.push('[data-act="rvopen"]','[data-act="rvdel"]');
/* an open upload is shown on the page of its module */
const _page37zn=page;page=function(){const h=_page37zn.apply(this,arguments),D=DB.__updraft||{};if(!S.auth||typeof h!=='string')return h;
 const L=Object.keys(D).filter(r=>r===S.v||h.includes('data-act="tbtn" data-r="'+r+'"'));if(!L.length)return h;
 const b=L.map(r=>{const d=D[r];return '<div class="rv-ban '+(d.p?'bad':'ok')+'">'+ic(d.p?'info':'check',18)+'<span><b>Upload in progress: '+esc(d.fname)+'</b><br><span class="small">'+(d.p?rvPl(d.p,'problem')+' · ':'')+d.ready+' of '+rvPl(d.total,d.unit)+' ready · '+esc(d.by||'')+'</span></span><span style="flex:1"></span>'+B('Open upload','rvopen',{id:r,p:1})+B('Delete upload','rvdel',{id:r})+'</div>'}).join(''),i=h.search(/<div class="card[ "]/);return i<0?b+h:h.slice(0,i)+b+h.slice(i)};

/* ---------- attendance: the same check before anything is saved ---------- */
function rvAtt(rows,book,fname){const s=Object.keys(book||{})[0]||'Upload',items=[],ok=[],H=['Employee ID','Date (dd-mm-yyyy)','Time (HH:MM)'],has=new Set((DB.att||[]).map(a=>a.nik+'|'+a.date+'|'+a.time)),niks=new Set((DB['/personal_data_center']||[]).map(e=>String(e.nik))),seen=new Map(),bad=new Set();let n=0;
 rows.slice(1).forEach((r,i)=>{const row=r.rn||i+2,v=[0,1,2].map(k=>rvVal(r[k],{type:k===1?'date':'text'}));if(!v.some(x=>x))return;n++;const date=upDate(r[1]),who=rvEmp(v[0]),E=(k,m,warn)=>{items.push({s,row,ci:k,cell:colL(k)+row,col:H[k],val:v[k],who,msg:m,warn});if(!warn)bad.add(row)};
  if(!v[0])E(0,'is required');else if(!niks.has(v[0]))E(0,'Employee ID '+v[0]+' not found');if(!v[1])E(1,'is required');else if(!date)E(1,'“'+v[1]+'” is not dd-mm-yyyy');
  const t=v[2].match(/^(\d{1,2}):(\d{2})$/);if(!v[2])E(2,'is required');else if(!t||+t[1]>23||+t[2]>59)E(2,'“'+v[2]+'” is not HH:MM');if(bad.has(row))return;
  const k=v[0]+'|'+date+'|'+v[2];if(has.has(k)){E(2,'This time is already in the attendance data; it is not added again.',1);return}if(seen.has(k)){E(2,'Is the same as row '+seen.get(k)+'; it is added only once.',1);return}seen.set(k,row);ok.push({nik:v[0],date,time:v[2],src:fname})});
 return {ok,errs:[],total:n,rev:{unit:'row',ready:ok.length,total:n,items,sheets:[{s,n}].concat(rvSheets(book,s))}}}
if(IS_UAT&&typeof window!=='undefined'&&window.addEventListener)window.addEventListener('change',async e=>{if(!e.target||e.target.id!=='attf')return;e.stopImmediatePropagation();const f=e.target.files&&e.target.files[0];if(!f)return;if(!/\.xlsx$/i.test(f.name)){toast('Only Excel files (.xlsx) can be uploaded.','err');return}
 try{const buf=await f.arrayBuffer(),rows=await xlsxRead(buf),book=await xlsxReadAll(buf),s0=Object.keys(book)[0]||'Upload';if(rows.length<2){toast('The file has no data rows under the header.','err');return}const er=rvStart({r:'/upload_attendance',fname:f.name,sh:{[s0]:rows},sk:rvSheets(book,s0),att:1});if(er)toast(er,'err')}catch(x){console.error(x);toast('This file cannot be read as an Excel workbook.','err')}},true);
/* ---------- import: the ready records; the rows with a problem stay in the upload ---------- */
const _impgo37zn=ACT.impgo;ACT.impgo=function(){const M=S.modal;if(!M||!M.rev)return _impgo37zn.apply(this,arguments);clearTimeout(rvT);rvCheck(M);if(!M.rev.ready){render();return}
 const hire=rvHire_(M.r),X=hire?null:rvMeta(M,Object.keys(M.sh)[0]),ok=hire?new Set(M.res.ok.map(x=>x.no)):null,bad=new Set(M.rev.items.filter(q=>!q.warn&&rvNum(q.row)).map(q=>q.row)),n=M.res.ok.length;
 if(M.att){DB.att=DB.att||[];M.res.ok.forEach(o=>DB.att.unshift(o));const skip=M.rev.total-n;S.modal=null;audit({action:'Upload',route:'/upload_attendance',record:M.fname||'',detail:n+' tap(s) added, '+skip+' not added'});save();render();toast(n+' tap(s) added.'+(skip?' '+skip+' row(s) not added.':''))}
 else _impgo37zn.apply(this,arguments);
 if(S.modal===M)return;
 Object.keys(M.sh).forEach(s=>{if(hire){const A=M.sh[s],hi=nhHi(A),id=hi<0?-1:A[hi].findIndex(h=>nhT(h)==='id');if(hi>=0)M.sh[s]=A.filter((r,i)=>i<=hi||!ok.has(+nhS(r[id])))}else M.sh[s]=M.sh[s].filter(r=>r.rn<=X.hr||bad.has(r.rn))});
 rvCheck(M);if(!M.res.fatal&&M.rev.items.some(q=>!q.warn))rvStore(M);else{if(DB.__updraft)delete DB.__updraft[M.r];save()}render()};
