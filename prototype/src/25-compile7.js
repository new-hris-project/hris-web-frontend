/* ===== Compile batch 24 Nov (6): defaults (effective date, proportional payroll, severance, rehire),
   Excel upload for every Upload button, dd-mm-yyyy, master codes ===== */

/* ---------- 1. Defaults on new forms ---------- */
const EFFK=['tanggal_efektif','tgl_efektif','effective_date'];
const _fieldVal25=fieldVal;fieldVal=function(f,r){if(r)return _fieldVal25.apply(this,arguments);const D=S.drawer||{};
 if(EFFK.includes(f.k))return TODAY;
 if(D.r==='/employee_termination'){if(f.k==='proporsional_payroll')return pol('trm').prop==='No'?'No':'Yes';if(f.k==='hitung_pesangon')return 'Yes';if(f.k==='tanggal_pengajuan')return TODAY}
 return _fieldVal25.apply(this,arguments)};
/* termination reason master: severance and rehire eligibility */
addF('/__terminasi','Severance Eligible#sev_ok:sel=Yes,No|Eligible for Rehire#rehire_ok:sel=Yes,No');
(function(){const c=CFG['/__terminasi'];if(c&&!c.C.some(x=>x.k==='rehire_ok')){c.C.splice(c.C.length-2,0,{k:'sev_ok',l:'Severance Eligible'},{k:'rehire_ok',l:'Eligible for Rehire'})}})();
const REHIRE_NO=['PLG','PHKB','MANGKIR'];
function termSeed(){(DB['/__terminasi']||[]).forEach(r=>{if(!r.sev_ok)r.sev_ok=(+r.faktor>0||r.upmk==='Yes')?'Yes':'No';if(!r.rehire_ok)r.rehire_ok=REHIRE_NO.includes(r.kode)||/violation|misconduct|pelanggaran/i.test(r.nama||'')?'No':'Yes'})}
const _load25=load;load=function(){const r=_load25.apply(this,arguments);if(r)termSeed();return r};
const _seedAll25=seedAll;seedAll=function(){const r=_seedAll25.apply(this,arguments);termSeed();return r};
function termApply(code){const R=refFind('/__terminasi',code),D=S.drawer;if(!R||!D||D.r!=='/employee_termination'||!document.getElementById('frm'))return;
 const v=readForm();v.kode_terminasi=code;v.hitung_pesangon=R.sev_ok==='No'?'No':'Yes';v.rehire=R.rehire_ok==='No'?'No':'Yes';D.vals=Object.assign({},D.vals||{},v);
 D.trWhy={hitung_pesangon:(R.sev_ok==='No'?'Not eligible: ':'Eligible: ')+R.nama+' (Termination Reason master)',rehire:(R.rehire_ok==='No'?'Not eligible: ':'Eligible: ')+R.nama+' (Termination Reason master)'};render()}
document.addEventListener('change',e=>{const n=e.target&&(e.target.name||'');if(n==='kode_terminasi'){const v=e.target.value;setTimeout(()=>termApply(v),0)}});
const _drawer25=drawerHtml;drawerHtml=function(){let h=_drawer25();const D=S.drawer;if(D&&D.r==='/employee_termination'&&D.trWhy)Object.keys(D.trWhy).forEach(k=>{h=h.replace(new RegExp('(<select id="f_'+k+'"[\\s\\S]*?</select>)'),'$1<span class="tr-why mut small">'+esc(D.trWhy[k])+'</span>')});return h};

/* ---------- 2. Minimal Excel (.xlsx) writer and reader — no library needed ---------- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zipStore(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 files.forEach(([name,txt])=>{const nb=enc.encode(name),db=typeof txt==='string'?enc.encode(txt):txt,crc=crc32(db),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,db.length,true);h.setUint32(22,db.length,true);h.setUint16(26,nb.length,true);
  parts.push(new Uint8Array(h.buffer),nb,db);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,db.length,true);c.setUint32(24,db.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
  cd.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+db.length});
 const cdl=cd.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdl,true);e.setUint32(16,off,true);
 const all=parts.concat(cd,[new Uint8Array(e.buffer)]),out=new Uint8Array(all.reduce((a,x)=>a+x.length,0));let p=0;all.forEach(x=>{out.set(x,p);p+=x.length});return out}
async function zipRead(buf){const u=new Uint8Array(buf),v=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--){if(v.getUint32(i,true)===0x06054b50){e=i;break}}if(e<0)throw new Error('not a zip');
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out={},dec=new TextDecoder();
 for(let i=0;i<n;i++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl));
  const lnl=v.getUint16(lo+26,true),lxl=v.getUint16(lo+28,true),ds=lo+30+lnl+lxl,data=u.subarray(ds,ds+cs);out[name]={m,data};p+=46+nl+xl+cl}
 const get=async name=>{const f=out[name];if(!f)return null;if(f.m===0)return dec.decode(f.data);if(f.m===8){if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot read compressed Excel files');const s=new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return await new Response(s).text()}throw new Error('unsupported zip method')};
 return {names:Object.keys(out),get}}
const xesc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const colL=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
function sheetXml(rows,opt){opt=opt||{};const tc=opt.textCols||[],w=opt.widths||[];
 const cols=(w.length||tc.length)?'<cols>'+(rows[0]||[]).map((_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(w[i]||18)+'"'+(tc.includes(i)?' style="2"':'')+' customWidth="1"/>').join('')+'</cols>':'';
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">'+(opt.freeze?'<pane ySplit="'+(+opt.freeze)+'" topLeftCell="A'+(+opt.freeze+1)+'" activePane="bottomLeft" state="frozen"/>':'')+'</sheetView></sheetViews>'+cols+'<sheetData>'+
  rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((v,ci)=>v===''||v==null?'':'<c r="'+colL(ci)+(ri+1)+'" t="inlineStr"'+(ri===0&&opt.head||(opt.bold||[]).includes(ri)?' s="1"':tc.includes(ci)?' s="2"':'')+'><is><t xml:space="preserve">'+xesc(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>'}
function xlsxBuild(sheets){const ws=sheets.map((s,i)=>'<sheet name="'+xesc(s.name.slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('');
 const files=[['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+ws+'</sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
  ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE0E7FF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="49" applyNumberFormat="1"/></cellXfs></styleSheet>']];
 sheets.forEach((s,i)=>files.push(['xl/worksheets/sheet'+(i+1)+'.xml',sheetXml(s.rows,s.opt)]));return zipStore(files)}
async function xlsxRead(buf){const z=await zipRead(buf),ss=[];const sst=await z.get('xl/sharedStrings.xml');const P=new DOMParser();
 if(sst){const d=P.parseFromString(sst,'application/xml');[...d.getElementsByTagName('si')].forEach(si=>ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join('')))}
 let first='xl/worksheets/sheet1.xml';try{const wb=P.parseFromString(await z.get('xl/workbook.xml'),'application/xml'),rels=P.parseFromString(await z.get('xl/_rels/workbook.xml.rels'),'application/xml'),sh=wb.getElementsByTagName('sheet')[0],rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');const rel=[...rels.getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===rid);if(rel){const t=rel.getAttribute('Target');first=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'')}}catch(e){}
 const x=await z.get(first);if(!x)throw new Error('no worksheet');const d=P.parseFromString(x,'application/xml'),rows=[];
 [...d.getElementsByTagName('row')].forEach(r=>{const ri=+r.getAttribute('r')-1,row=[];[...r.getElementsByTagName('c')].forEach(c=>{const ref=c.getAttribute('r')||'',col=ref.replace(/\d+/g,'').split('').reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1,t=c.getAttribute('t'),vEl=c.getElementsByTagName('v')[0];let v='';
   if(t==='s')v=ss[+(vEl&&vEl.textContent)]||'';else if(t==='inlineStr')v=[...c.getElementsByTagName('t')].map(z=>z.textContent).join('');else if(vEl){v=vEl.textContent;if(t!=='str'&&t!=='b'&&v!==''&&!isNaN(+v))v={num:+v}}row[col]=v});rows[ri]=row});
 return rows.map((r,i)=>r&&Object.assign(Array.from(r,c=>c==null?'':c),{rn:i+1})).filter(Boolean)}
async function saveXlsx(name,bytes){const fn=String(name).replace(/[\\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim()+'_'+fileDay()+'.xlsx';
 if(DL){try{await DL.save({filename:fn,data:bytes});toast('File '+fn+' saved.');return}catch(e){if(e&&e.code==='declined')return}}
 try{const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},1500);toast('File '+fn+' downloaded.')}catch(e){toast('Download is not available in this view.')}}

/* ---------- 3. Upload rules: Excel, dd-mm-yyyy, master codes ---------- */
const UPSKIP=['family','education','experience','allow','nik_rehire','salary_widget'];
/* f.noUp: a field the form fills itself and locks (e.g. Loan Amount per month = Loan Amount / Tenor), so it is no column of the upload */
/* a text box the user fills (description, notes) is a column too; catatan = Description of Violation, Notes of Award (the user, 15-12-2026) */
const UPTXT=['deskripsi','keterangan','alasan','ket','reason','catatan'];
const upCols=c=>c.upF||(c.F||[]).filter(f=>!f.noUp&&!UPSKIP.includes(f.k)&&(f.type!=='area'||f.req||UPTXT.includes(f.k)));
/* the mark of a required column: " (*)"; a header with " *", " (*)" or no mark is read the same (the user, 12-12-2026) */
const UPMK=/\s*(?:\(\*\)|\*)\s*$/,upMk=s=>String(s==null?'':s).replace(UPMK,'').trim();
function upHead(f){let s=en(f.l).replace(UPMK,'');if(f.type==='ref')s+=' (Code)';else if(f.type==='emp')s+=' (Employee ID)';else if(f.type==='date')s+=' (dd-mm-yyyy)';else if(f.type==='bool')s+=' (Yes/No)';else if(['num','money','pct'].includes(f.type))s+=' (number)';else if(f.type==='sel'&&f.opts&&f.opts.join('/').length<40)s+=' ('+f.opts.join('/')+')';return s+(f.req?' (*)':'')}
const upActive=r=>refRows(r).filter(x=>x.aktif!=='Inactive'&&x.status!=='Inactive');
/* The choices of a "sel" column are always the choices of the form. f.upm = the master they come from: its code can be used too.
 * v = the value that is saved, c = code in the master, n = name */
function upSel(f){let o;try{o=optsFor(f,'').map(x=>[String(x[0]),String(x[1]==null?x[0]:x[1])]).filter(x=>x[0]!=='')}catch(x){o=(f.opts||[]).map(x=>[String(x),String(x)])}
 const M=f.upm?refRows(f.upm):[];return o.map(x=>{const m=M.find(y=>String(y.nama||'').trim()===x[0].trim());return {v:x[0],c:m&&m.kode!=null?String(m.kode):'',n:x[1]}})}
const upU=x=>String(x==null?'':x).trim().toUpperCase().replace(/\s+/g,' ');
/* the exact value first, then the code, then a name that only one record has */
function upPick(L,v,code,name){const s=upU(v),one=A=>A.length===1?A[0]:null;return L.find(x=>String(code(x))===v)||one(L.filter(x=>upU(code(x))===s))||one(L.filter(x=>upU(name(x))===s))}
function upTemplate(route){const c=CFG[route],F=upCols(c),head=F.map(upHead),tc=F.map((f,i)=>f.type==='date'||f.type==='ref'||f.type==='emp'?i:-1).filter(i=>i>=0);
 const codes=[['Code lists for '+en(c.ti),'',''],['Use the Code in the upload sheet, not the name. Dates as dd-mm-yyyy (e.g. 24-11-2026).','',''],['','','']],bold=[0];
 F.forEach(f=>{if(f.type==='ref'&&CFG[f.arg]){bold.push(codes.length);codes.push([upHead(f).replace(UPMK,''),'Code','Name']);upActive(f.arg).slice(0,2000).forEach(x=>codes.push(['',x.kode!=null?x.kode:x.id,x[rn(f.arg)]||x.nama||'']));codes.push(['','',''])}
  else if(f.type==='emp'){bold.push(codes.length);codes.push([upHead(f).replace(UPMK,''),'Employee ID','Name']);activeEmps().forEach(e=>codes.push(['',e.nik,e.nama]));codes.push(['','',''])}
  else if(f.type==='sel'||f.type==='bool'){bold.push(codes.length);codes.push([upHead(f).replace(UPMK,''),'Value','']);if(f.upm){codes[codes.length-1]=[upHead(f).replace(UPMK,''),'Code','Name'];upSel(f).forEach(x=>codes.push(['',x.c||x.v,x.n]))}else (f.type==='bool'?['Yes','No']:upSel(f).map(x=>x.v)).forEach(o=>codes.push(['',o,'']));codes.push(['','',''])}});
 return xlsxBuild([{name:'Upload',rows:[head],opt:{head:1,freeze:1,textCols:tc,widths:head.map(h=>Math.min(40,Math.max(14,h.length+2)))}},{name:'Code list',rows:codes,opt:{bold,widths:[34,18,44]}}])}
function upDate(v){if(v&&typeof v==='object'&&v.num!=null){const d=new Date(Math.round((v.num-25569)*86400000));return isNaN(d)?null:d.toISOString().slice(0,10)}const s=String(v||'').trim();const m=s.match(/^(\d{2})-(\d{2})-(\d{4})$/);if(!m)return null;const iso=m[3]+'-'+m[2]+'-'+m[1];return dtOk(+m[3],+m[2],+m[1])===iso?iso:null}
const cellS=v=>v&&typeof v==='object'?String(v.num):String(v==null?'':v).trim();
function upCheck(route,rows){const c=CFG[route],F=upCols(c),head=F.map(upHead),errs=[],ok=[];
 const h=(rows[0]||[]).map(cellS);const miss=head.filter((x,i)=>upMk(h[i])!==upMk(x));if(miss.length)return {fatal:'The columns do not match the template. Download the Template again and keep its first row as it is. Expected column '+(head.findIndex((x,i)=>upMk(h[i])!==upMk(x))+1)+': “'+miss[0]+'”.'};
 rows.slice(1).forEach((a,i)=>{const rn_=i+2,o={},E=[];if(!a.some(x=>cellS(x)!==''))return;
  F.forEach((f,j)=>{const raw=a[j],v=cellS(raw),col=head[j].replace(UPMK,'');if(v===''){o[f.k]='';if(f.req)E.push([col,'is required']);return}
   if(f.type==='date'){const d=upDate(raw);if(!d)E.push([col,'“'+v+'” is not dd-mm-yyyy']);else o[f.k]=d}
   else if(f.type==='ref'){const x=upPick(upActive(f.arg),v,y=>y.kode!=null?y.kode:y.id,y=>y[rn(f.arg)]||y.nama||'');if(!x)E.push([col,'Code '+v+' not found in '+en((CFG[f.arg]||{}).ti||f.arg)+(refRows(f.arg).some(y=>String(y.kode)===v)?' (inactive)':'')]);else o[f.k]=x.kode!=null?x.kode:x.id}
   else if(f.type==='emp'){const e=(DB['/personal_data_center']||[]).find(y=>y.nik===v);if(!e)E.push([col,'Employee ID '+v+' not found']);else if(e.status!=='Active'&&!(typeof UP_INACTIVE_OK!=='undefined'&&UP_INACTIVE_OK.has(route))&&!(typeof upLeaver37==='function'&&upLeaver37(route,e)))E.push([col,'Employee '+v+' is not active']);else o[f.k]=v}
   else if(f.type==='bool'){if(!['Yes','No'].includes(v))E.push([col,'use Yes or No']);else o[f.k]=v}
   else if(f.type==='sel'){const L=upSel(f),x=L.find(y=>y.v===v)||(f.upm&&L.find(y=>y.c===v))||upPick(L,v,y=>f.upm?y.c||y.v:y.v,y=>y.v)||upPick(L,v,y=>y.n,y=>y.n);if(!x)E.push([col,(f.upm?'“'+v+'” is not an active choice in '+en((CFG[f.upm]||{}).ti||f.upm)+'. Use one of: ':'use one of: ')+L.map(y=>y.c?y.c+' - '+y.n:y.v).join(', ')]);else o[f.k]=x.v}
   /* a rupiah amount typed as text may have thousand separators (1.500.000), read the same way as in the form (moneyPaste) */
   else if(['num','money','pct'].includes(f.type)){const n=raw&&typeof raw==='object'?raw.num:f.type==='money'&&typeof moneyPaste==='function'?+moneyPaste(v):+v.replace(/[^\d.-]/g,'');if(isNaN(n)||v.replace(/[\d.,\s-]/g,'')!=='')E.push([col,'“'+v+'” is not a number']);else o[f.k]=n}
   else o[f.k]=v});
  c.F.forEach(f=>{if(o[f.k]===undefined)o[f.k]=''});
  if(!E.length&&c.upNorm){const V=c.upNorm(o)||{};Object.keys(V).forEach(k=>{const j=F.findIndex(f=>f.k===k);E.push([head[j<0?0:j].replace(UPMK,''),V[k]])})}
  if(!E.length&&c.upCheckRow){const m=c.upCheckRow(o);if(m)E.push([head[0].replace(UPMK,''),m])}
  else if(!E.length){const V=validate(route,o,null);Object.keys(V).forEach(k=>{if(F.some(f=>f.k===k))E.push([head[F.findIndex(f=>f.k===k)].replace(UPMK,''),String(V[k]).replace(/<[^>]+>/g,'')])})}
  if(E.length)E.forEach(x=>errs.push([rn_,x[0],x[1]]));else ok.push(o)});
 return {ok,errs,total:rows.length-1}}
ACT.tbtn=(id,b)=>{const r=b.dataset.r,c=CFG[r];if(/Template/.test(id))saveXlsx(en(c.ti)+' template',upTemplate(r));else if(/Upload|Import/.test(id))openModal({k:'import',r});else if(/Export/.test(id))exportRoute(r)};
ACT.imptpl=()=>{const c=CFG[S.modal.r];saveXlsx(en(c.ti)+' template',upTemplate(S.modal.r))};
const _modal25=modalHtml;modalHtml=function(){const M=S.modal;if(!M||(M.k!=='import'&&M.k!=='impres'))return _modal25();const c=CFG[M.r];let h,f;
 if(M.k==='import'){h='<h2 style="font-size:18px;font-weight:700" id="mdt">Upload '+esc(en(c.ti))+'</h2><ul class="up-rules"><li>Excel file (<b>.xlsx</b>) made from the <b>Template</b>: keep the first row as it is.</li><li>Dates as <b>dd-mm-yyyy</b>, e.g. '+TODAY.split('-').reverse().join('-')+'.</li><li>Columns that refer to a master use the master <b>Code</b> (see the “Code list” sheet), e.g. Employee ID, Reason code.</li><li>Only valid rows are imported'+(TRX[M.r]?', as <b>Open</b>':'')+'; the others are listed with the reason.</li></ul>'+
  '<label class="lbl up-drop" for="impx">'+ic('up',20)+'<span>'+(M.fname?'<b>'+esc(M.fname)+'</b> — choose another file':'Choose an Excel file (.xlsx)')+'</span><input type="file" id="impx" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label>'+(M.err?'<div class="err" role="alert" style="margin-top:8px">'+esc(M.err)+'</div>':'');
  f=B('Template','imptpl',{i:'dl'})+'<span style="flex:1"></span>'+B('Cancel','mclose')+B('Check file','impok',{p:1,i:'check',dis:!M.rows})}
 else{const R=M.res;h='<h2 style="font-size:18px;font-weight:700" id="mdt">Upload result · '+esc(en(c.ti))+'</h2><p class="mut small" style="margin:6px 0 12px">'+esc(M.fname||'')+'</p><div class="row" style="gap:10px;margin-bottom:12px"><span class="chip c-ok">'+R.ok.length+' valid row(s)</span><span class="chip'+(R.errs.length?' c-ba':'')+'">'+new Set(R.errs.map(e=>e[0])).size+' row(s) with errors</span></div>'+
  (R.errs.length?'<div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr><th>Row</th><th>Column</th><th>Problem</th></tr></thead><tbody>'+R.errs.slice(0,300).map(e=>'<tr><td class="num">'+e[0]+'</td><td>'+esc(e[1])+'</td><td>'+esc(e[2])+'</td></tr>').join('')+'</tbody></table></div>':'<p>All rows are valid.</p>');
  f=B('Back','impback',{i:'left'})+'<span style="flex:1"></span>'+B('Cancel','mclose')+B('Import '+R.ok.length+' valid row(s)','impgo',{p:1,i:'up',dis:!R.ok.length})}
 return '<div class="ov c" data-close="1"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(720px,100%)"><div class="mh">'+h+'</div><div class="mf">'+f+'</div></div></div>'};
document.addEventListener('change',async e=>{if(!e.target||e.target.id!=='impx'||!S.modal)return;const file=e.target.files&&e.target.files[0],M=S.modal;if(!file)return;M.fname=file.name;M.rows=null;M.err=null;
 if(!/\.xlsx$/i.test(file.name)){M.err='Only Excel files (.xlsx) can be uploaded. Download the Template, fill it in and save it as .xlsx.';render();return}
 try{M.rows=await xlsxRead(await file.arrayBuffer());if(M.rows.length<2)M.err='The file has no data rows under the header.'}catch(x){M.err='This file cannot be read as an Excel workbook ('+x.message+').'}render()});
ACT.impok=()=>{const M=S.modal;if(!M.rows){M.err='Choose the Excel file first.';render();return}const R=upCheck(M.r,M.rows);if(R.fatal){M.err=R.fatal;render();return}S.modal={k:'impres',r:M.r,fname:M.fname,rows:M.rows,res:R};render()};
ACT.impback=()=>{const M=S.modal;S.modal={k:'import',r:M.r,fname:M.fname,rows:M.rows};render()};
ACT.impgo=()=>{const M=S.modal,c=CFG[M.r];let n=0;M.res.ok.forEach(o=>{if(c.upApply){c.upApply(o);n++;return}const r={};applyVals(c,r,o);if(o.status&&!r.status)r.status=o.status;if(c.calc)c.calc(r);addRow(dsOf(M.r),r);n++});S.modal=null;save();render();toast(n+' row(s) imported'+(TRX[M.r]?' as Open':'')+'.'+(M.res.errs.length?' '+new Set(M.res.errs.map(e=>e[0])).size+' row(s) skipped.':''))};
/* attendance upload follows the same rules */
ACT.atpl=()=>saveXlsx('attendance template',xlsxBuild([{name:'Upload',rows:[['Employee ID (*)','Date (dd-mm-yyyy) (*)','Time (HH:MM) (*)']],opt:{head:1,freeze:1,textCols:[0,1,2],widths:[18,22,16]}},{name:'Code list',rows:[['Employee ID','Name']].concat(activeEmps().map(e=>[e.nik,e.nama])),opt:{head:1,widths:[18,40]}}]));
document.addEventListener('change',async e=>{if(!e.target||e.target.id!=='attf')return;e.stopImmediatePropagation();const file=e.target.files&&e.target.files[0];if(!file)return;
 if(!/\.xlsx$/i.test(file.name)){toast('Only Excel files (.xlsx) can be uploaded.','err');return}let rows;try{rows=await xlsxRead(await file.arrayBuffer())}catch(x){toast('This file cannot be read as an Excel workbook.','err');return}
 let add=0,dup=0;const bad=[];rows.slice(1).forEach((r,i)=>{const nik=cellS(r[0]),date=upDate(r[1]),time=cellS(r[2]);if(!nik&&!r[1])return;if(!(DB['/personal_data_center']||[]).some(x=>x.nik===nik)||!date||!/^\d{1,2}:\d{2}$/.test(time)){bad.push(i+2);return}if(DB.att.find(a=>a.nik===nik&&a.date===date&&a.time===time)){dup++;return}DB.att.unshift({nik,date,time,src:file.name});add++});
 save();render();toast(add+' tap(s) added'+(dup?', '+dup+' already there':'')+(bad.length?'. Rows with errors (Employee ID not found, date not dd-mm-yyyy or time not HH:MM): '+bad.slice(0,8).join(', '):'.'),bad.length?'err':'')},true);
const _page25=page;page=function(){let h=_page25();if(h.indexOf('accept=".csv,text/csv"')>=0)h=h.split('accept=".csv,text/csv"').join('accept=".xlsx"').replace('CSV format: nik, date (YYYY-MM-DD), time (HH:MM). Each row is one tap.','Excel (.xlsx) from the Template: Employee ID, Date (dd-mm-yyyy), Time (HH:MM). Each row is one tap.');return h};
