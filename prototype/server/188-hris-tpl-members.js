/* ===== PPh 21 Template › Members and BPJS TK Template › Members (the user, 14-12-2026: migrasi 100%) =====
   As the old HRIS (mst_template_pph_detail_kriteria, mst_bpjs_tk_detail): a member row is company + work location + employment
   type; New Employee, PCN and Transfer take the template of the row that matches (Membership::pphTemplate / bpjsTkTemplate).
   Without rows the PPh 21 template follows the companies of the template and the BPJS TK template the payroll location, as before. */
{
 const opts=r=>refRows(r).filter(x=>(x.aktif||x.status||'Active')!=='Inactive').map(x=>[x.kode,x.kode+' · '+(x.nama||'')]);
 const DIMS=[['Company','co','/perusahaan'],['Work Location','loc','/lokasi'],['Employment Type','typ','/tipe_karyawan']];
 const PAGES=[['/pph_template','pphTplMem','PPh 21 template'],['/bpjs_tk','bpjsTkTplMem','BPJS TK template']];
 PAGES.forEach(([r,k])=>{XSET[r]=(XSET[r]||[]).filter(x=>x!==k).concat(k)});
 const rows=k=>DB[k]=Array.isArray(DB[k])?DB[k]:[];
 const card188=(r,k,what)=>{const P=pst(r),ed=canBtn(r,'Edit'),T=opts(r),M=rows(k),O={};DIMS.forEach(d=>O[d[1]]=opts(d[2]));
  const nm=(c,v)=>(O[c].find(x=>x[0]===v)||[v,v])[1],tn=v=>(T.find(x=>x[0]===v)||[v,v])[1];
  const tpl=P.m188t||'',q=String(P.m188q||'').toLowerCase(),per=50;
  const show=M.map((m,i)=>[m,i]).filter(([m])=>(!tpl||m.tpl===tpl)&&(!q||[m.tpl].concat(m.co||[],m.loc||[],m.typ||[]).join(' ').toLowerCase().includes(q)));
  const pages=Math.max(1,Math.ceil(show.length/per)),pg=Math.min(Math.max(1,P.m188p||1),pages);P.m188p=pg;
  const cell=(m,c)=>(m[c]||[]).length?esc((m[c]||[]).map(v=>nm(c,v)).join(', ')):'<span class="mut">any</span>';
  const head='<div class="row" style="gap:8px;flex-wrap:wrap;padding:12px 16px;align-items:flex-end"><label class="lbl" style="min-width:220px"><span>Template</span><select data-chg="m188t" data-r="'+r+'" data-keep><option value="">All templates</option>'+
   T.map(x=>'<option value="'+esc(x[0])+'"'+(x[0]===tpl?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></label><label class="lbl" style="min-width:220px"><span>Search</span><input data-chg="m188q" data-r="'+r+'" value="'+esc(P.m188q||'')+'" placeholder="Code of company, location or type"></label></div>';
  const body='<div class="tw"><table><thead><tr><th style="width:60px">No</th><th>Template</th>'+DIMS.map(d=>'<th>'+d[0]+'</th>').join('')+(ed?'<th style="width:90px"></th>':'')+'</tr></thead><tbody>'+
   (show.length?show.slice((pg-1)*per,pg*per).map(([m,i],n)=>'<tr><td>'+((pg-1)*per+n+1)+'</td><td>'+esc(tn(m.tpl))+'</td>'+DIMS.map(d=>'<td>'+cell(m,d[1])+'</td>').join('')+(ed?'<td>'+B('Remove','m188del',{sm:1,i:'trash',id:r+'|'+i})+'</td>':'')+'</tr>').join('')
    :'<tr><td colspan="'+(5+(ed?1:0))+'" class="mut">No member row.</td></tr>')+'</tbody></table></div>'+
   '<div class="row" style="gap:8px;padding:8px 16px;align-items:center">'+B('Previous','m188pg',{sm:1,id:r+'|'+(pg-1),dis:pg<=1})+'<span class="small">Page '+pg+' of '+pages+' · '+show.length+' row(s)</span>'+B('Next','m188pg',{sm:1,id:r+'|'+(pg+1),dis:pg>=pages})+'</div>';
  const sel=(id,list,any)=>'<select id="'+id+'">'+(any?'<option value="">Any</option>':'')+list.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select>';
  const add=ed?'<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end;padding:12px 16px"><label class="lbl" style="min-width:200px"><span>Template</span>'+sel('m188_tpl',T,false)+'</label>'+
   DIMS.map(d=>'<label class="lbl" style="min-width:200px"><span>'+d[0]+'</span>'+sel('m188_'+d[1],O[d[1]],true)+'</label>').join('')+B('Add member','m188add',{sm:1,i:'plus',id:r})+B('Save members','m188save',{sm:1,p:1,i:'check'})+'</div>':'';
  return card('Members','Company + work location + employment type → '+what+' · '+M.length+' row(s) · the row that matches the most parts wins; without rows the '+(r==='/pph_template'?'companies of the template count':'payroll location gives the template'),head+body+add)};
 CHG.m188t=el=>{const P=pst(el.dataset.r);P.m188t=el.value;P.m188p=1;render()};
 CHG.m188q=el=>{const P=pst(el.dataset.r);P.m188q=el.value;P.m188p=1;render()};
 ACT.m188pg=id=>{const [r,p]=id.split('|');pst(r).m188p=+p;render()};
 ACT.m188del=id=>{const [r,i]=id.split('|'),k=PAGES.find(x=>x[0]===r)[1];rows(k).splice(+i,1);render()};
 ACT.m188add=r=>{const k=PAGES.find(x=>x[0]===r)[1],v=id=>(document.getElementById(id)||{}).value||'',m={tpl:v('m188_tpl'),co:[],loc:[],typ:[]};
  if(!m.tpl){toast('Choose a template.','err');return}DIMS.forEach(d=>{const x=v('m188_'+d[1]);if(x)m[d[1]]=[x]});
  const key=x=>JSON.stringify([x.co||[],x.loc||[],x.typ||[]]);const same=rows(k).find(x=>key(x)===key(m));
  if(same){toast('This combination is already a member'+(same.tpl!==m.tpl?' of '+same.tpl:'')+'.','err');return}rows(k).push(m);render()};
 ACT.m188save=()=>{save();render()};
 PAGES.forEach(([r,k,what])=>{const own=SRVX[r];const me=p=>{const st=xSetLoad(p);if(st==='wait')return srvWait(p);
   let h;if(own)h=own(p);else{delete SRVX[p];try{h=page(p)}finally{SRVX[p]=me}}
   if(typeof h!=='string'||S.drawer)return h;return h+(st==='err'?'<div class="banner" role="alert">'+esc(XSETV.err||'')+'</div>':card188(p,k,what))};SRVX[r]=me});
}
