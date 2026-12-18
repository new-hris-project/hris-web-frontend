/* ===== Schedule Leave & Absence › Leave requests: "Take from ESS" (tracker U-20, the user 18-12-2026) =====
   The leave, permits, attendance corrections and medical claims approved in ESS reach HRIS automatically every N minutes (the
   HRIS server runs hris:ess-pull --auto) and at once by the button. N is chosen here (dropdown; 0 = Off, default 15) and saved
   as the setting essPull (PUT settings/values/essPull, right Edit of Schedule Leave & Absence, audited).
   API (PullFromEssController): GET ess-pull {enabled, minutes, version, next_at, runs[], can_run}; POST ess-pull → the counts.
   Only adds a bar above the period of the tab "Leave requests" (111-hris-leave-request.js is not changed). */
{const LS='/leave_schedule',CHOICES=[0,5,10,15,30,60,120,360,720,1440];
 const P=()=>{const s=xp(LS);return s.ep||(s.ep={d:null,busy:0,err:''})};
 const when=t=>{if(!t)return '-';const d=new Date(String(t).replace(' ','T')+'Z');if(isNaN(d))return String(t);const p=n=>String(n).padStart(2,'0');
  return p(d.getDate())+'-'+p(d.getMonth()+1)+'-'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())};
 const every=m=>m===0?'Off':m===1440?'Once a day':'Every '+(m<60?m+' minutes':m===60?'hour':(m/60)+' hours');
 const counts=r=>'taken '+(r.taken||0)+', reversed '+(r.reversed||0)+', with a problem '+(r.errors||0);
 const load=async()=>{const E=P();E.busy=1;try{E.d=await sapi('GET','ess-pull');E.err=''}catch(e){E.err=e.message||'The runs from ESS could not be read.'}E.busy=0;if(S.v===LS&&!S.drawer)render()};
 CHG.epmin=el=>{const E=P(),m=+el.value;if(!E.d||!E.d.can_run||!CHOICES.includes(m))return;
  srvWork('Saving…',async()=>{try{const x=await sapi('PUT','settings/values/essPull',{version:E.d.version||0,value:{minutes:m}});E.d.version=x.version;toast('Taken from ESS automatically: '+esc(every(m).toLowerCase()))}
   catch(e){toast(esc(e.message||'The setting could not be saved.'),'err')}await load()})};
 ACT.eprun=()=>{const E=P();if(!E.d||!E.d.can_run)return;
  srvWork('Taking the approved requests from ESS…',async()=>{try{const r=await sapi('POST','ess-pull');toast(esc('Taken from ESS: '+counts(r)+'.'),r.errors?'err':undefined)}
   catch(e){toast(esc(e.message||'Taking from ESS failed.'),'err')}
   await load();const R=xp(LS).lr;if(R&&R.d1&&R.d2&&ACT.lrview)ACT.lrview()})};
 const bar=()=>{const E=P(),d=E.d;if(!d)return '<div class="card tbar" style="margin-bottom:12px"><span class="mut small">'+(E.err?esc(E.err):'Reading the runs from ESS…')+'</span></div>';
  const m=+d.minutes,opts=CHOICES.includes(m)?CHOICES:CHOICES.concat([m]).sort((a,b)=>a-b),last=(d.runs||[])[0];
  const sel='<label class="row small" style="gap:6px">Take automatically<select data-chg="epmin" aria-label="How often HRIS takes from ESS"'+(d.can_run&&d.enabled?'':' disabled')+'>'+
   opts.map(o=>'<option value="'+o+'"'+(o===m?' selected':'')+'>'+esc(every(o))+(o===d.default_minutes?' (default)':'')+'</option>').join('')+'</select></label>';
  const info=!d.enabled?'<span class="err small">ESS is off on this server (HRIS_ESS), so nothing is taken.</span>':
   '<span class="mut small">Last run: '+(last?esc(when(last.at)+' ('+last.by+(last.user?' '+last.user:'')+') · '+counts(last)):'none yet')+(d.next_at?' · next: '+esc(when(d.next_at)):'')+'</span>';
  const hist=(d.runs||[]).length?'<details style="width:100%"><summary class="small" style="cursor:pointer">Last runs</summary><div class="tw"><table><thead><tr><th>When</th><th>By</th><th>Taken</th><th>Reversed</th><th>With a problem</th><th>Detail</th></tr></thead><tbody>'+
   d.runs.map(r=>'<tr><td>'+esc(when(r.at))+'</td><td>'+esc(r.by+(r.user?' · '+r.user:''))+'</td><td>'+(r.taken||0)+'</td><td>'+(r.reversed||0)+'</td><td>'+(r.errors||0)+'</td><td class="small">'+
    esc(Object.entries(r.kinds||{}).map(([k,v])=>k+': '+(v.failed?'not read ('+v.failed+')':v.taken+'/'+v.reversed+'/'+v.errors)).join(' · '))+'</td></tr>').join('')+
   '</tbody></table></div><p class="mut small">Detail per kind: taken / reversed / with a problem. A request with a problem is tried again in the next run.</p></details>':'';
  return '<div class="card tbar" style="gap:10px;margin-bottom:12px;flex-wrap:wrap"><b class="small">From ESS</b>'+sel+info+
   (d.can_run&&d.enabled?B('Take from ESS','eprun',{sm:1,p:1}):'')+hist+'</div>'};
 const _page250=page;page=function(){const h=_page250.apply(this,arguments);
  if(S.v!==LS||!SRV.ready||!S.auth||!canMenu(LS)||typeof h!=='string')return h;const R=xp(LS).lr;if(!R||R.tab!=='req')return h;
  const E=P();if(!E.d&&!E.busy&&!E.err){E.busy=1;setTimeout(load,0)}
  const at=h.indexOf('<div class="card tbar" style="gap:10px;margin-bottom:12px');return at<0?h:h.slice(0,at)+bar()+h.slice(at)};
 /* opening the menu again reads the runs again */
 const _go250=go;go=function(r){if(r===LS&&P().d)setTimeout(load,0);return _go250.apply(this,arguments)}}
