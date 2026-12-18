/* ===== Business Trip · Create trip (employee, guest, candidate), as in the old HRIS app (the user, 10-12-2026) =====
   Old app: lib/modules/ess/om_transaction/dinas_reservation/widgets/{dinas_create_wizard, dialog_create_dinas, dialog_create_dinas_candidate,
   dialog_form_dinas_row, dialog_form_dinas_passenger}.dart (spec: recruitment-parity/specs/spec-bt-C-create.md). The rules of the create are
   those of api-hris 72a54e7a, copied into hris-backend (DinasOMCreateController, DinasRuleService, GET kota?area=, GET provinsi).
   API through /hris-api/business-trip/: GET dinas_types, dinas_employees, dinas_companies, kota, provinsi, dinas_locations, dinas_operators,
   dinas_hotels, dinas_candidates, dinas_candidate_family; POST trn_dinas (employee / guest), POST dinas_candidate (candidate).
   Rights (User Group): Employee and Guest = Add of /ess_dinas_reservation (create, create_for_all, create_guest), Candidate = Add of
   /ess_transport_accommodation (om_dinas_reservation.create). Called by the Create button of 100 (window.btCreate). */
{[['badge','<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17a3.5 3.5 0 0 1 7 0M15 9h3M15 13h3"/>'],
  ['people','<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a5.5 5.5 0 0 1 3.5 5.5"/>'],
  ['work','<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>'],
  ['bcarr','<path d="M5 12h14M13 6l6 6-6 6"/>'],['bcmap','<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'],
  ['bcok','<path d="M20 6 9 17l-5-5"/>'],['bcpl','<path d="M12 5v14M5 12h14"/>'],['bced','<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'],
  ['bcbin','<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'],['bcx','<path d="M18 6 6 18M6 6l12 12"/>'],['bcmin','<path d="M5 12h14"/>'],
  ['bcbed','<path d="M2 20V8M2 16h20M22 20v-8a2 2 0 0 0-2-2H10v6"/><circle cx="6" cy="12" r="2"/>'],['bcpin','<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>']]
  .forEach(([k,v])=>{if(!IC[k])IC[k]=v});
 const s=document.createElement('style');s.textContent=
 '.bc-ov{position:fixed;inset:0;z-index:48;background:rgba(15,23,42,.28);display:flex;justify-content:flex-end}'+
 '.bc-pn{background:#fff;height:100%;width:min(var(--bcw),100vw);display:flex;flex-direction:column;box-shadow:-12px 0 32px rgba(15,23,42,.16)}.bc-pn.an{animation:bcin .26s ease-out}@keyframes bcin{from{transform:translateX(40px);opacity:.4}to{transform:none;opacity:1}}'+
 '.bc-hd{display:flex;gap:12px;align-items:center;padding:16px 20px;border-bottom:1px solid #E2E8F0}.bc-hd .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none}.bc-hd h2{font-size:17px;font-weight:700;margin:0;color:#0F172A}.bc-hd p{margin:2px 0 0;font-size:12.5px;color:#64748B}'+
 '.bc-x{all:unset;cursor:pointer;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#475569}.bc-x:hover{background:#F1F5F9}.bc-x:focus-visible{outline:2px solid #2563EB}.bc-x[disabled]{opacity:.4;cursor:not-allowed}'+
 '.bc-st{display:flex;align-items:center;gap:8px;padding:10px 20px;border-bottom:1px solid #E2E8F0;overflow-x:auto;font-size:12.5px}.bc-st .s{display:flex;align-items:center;gap:6px;white-space:nowrap;color:#64748B}.bc-st .s b{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:11px;border:1.5px solid #CBD5E1;color:#64748B}'+
 '.bc-st .s.on{color:#0F172A;font-weight:600}.bc-st .s.on b{border-color:#2563EB;background:#2563EB;color:#fff}.bc-st .s.ok b{border-color:#16A34A;background:#16A34A;color:#fff}.bc-st .ln{flex:1;min-width:16px;height:2px;background:#E2E8F0}.bc-st .ln.ok{background:#16A34A}'+
 '.bc-bd{flex:1;overflow:auto;background:#F6F8FB;padding:16px 20px}.bc-cols{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:14px;align-items:start}.bc-cols.w380{grid-template-columns:minmax(0,1fr) 380px}@media(max-width:899px){.bc-cols,.bc-cols.w380{grid-template-columns:minmax(0,1fr)}}'+
 '.bc-ft{display:flex;gap:8px;align-items:center;padding:12px 20px;border-top:1px solid #E2E8F0;background:#fff}.bc-ft .sp{flex:1;font-size:12.5px;color:#64748B}'+
 '.bc-cd{background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;margin-bottom:12px}.bc-cd.er{border-color:#FCA5A5}.bc-cd>.h{display:flex;gap:8px;align-items:flex-start;margin-bottom:10px}.bc-cd>.h>div{flex:1;min-width:0}.bc-cd>.h b{font-size:13.5px;color:#0F172A}.bc-cd>.h small{display:block;font-size:11.5px;color:#64748B;margin-top:1px}'+
 '.bc-cd .em{color:#B91C1C;font-size:12px;margin-top:6px}.bc-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}.bc-g .w{grid-column:1/-1}@media(max-width:599px){.bc-g{grid-template-columns:minmax(0,1fr)}}'+
 '.bc-f{display:block;min-width:0}.bc-f>span{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:4px}.bc-f>span.err{color:#B42318;margin:4px 0 0}.bc-f input,.bc-f textarea,.bc-f select{width:100%;box-sizing:border-box}.bc-f input[disabled]{background:#F1F5F9;color:#94A3B8}'+
 '.bc-lk{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:6px;align-items:center;width:100%;min-height:36px;border:1px solid #CBD5E1;border-radius:8px;padding:6px 10px;background:#fff;font-size:13px;color:#0F172A}.bc-lk .p{color:#94A3B8;flex:1;min-width:0}.bc-lk .v{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bc-lk:focus-visible{outline:2px solid #2563EB}.bc-lk[disabled]{background:#F1F5F9;cursor:not-allowed;color:#94A3B8}'+
 '.bc-seg{display:inline-flex;flex-wrap:wrap;gap:4px;background:#F1F5F9;border-radius:10px;padding:3px}.bc-seg button{all:unset;cursor:pointer;padding:6px 12px;border-radius:8px;font-size:12.5px;font-weight:600;color:#475569}.bc-seg button.on{background:#fff;color:#1D4ED8;box-shadow:0 1px 2px rgba(15,23,42,.12)}.bc-seg button:focus-visible{outline:2px solid #2563EB}'+
 '.bc-sw{all:unset;cursor:pointer;display:inline-flex;gap:8px;align-items:center;font-size:12.5px;color:#334155}.bc-sw i{width:34px;height:20px;border-radius:999px;background:#CBD5E1;position:relative;flex:none}.bc-sw i:after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}.bc-sw.on i{background:#2563EB}.bc-sw.on i:after{left:16px}.bc-sw:focus-visible{outline:2px solid #2563EB}'+
 '.bc-big{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:center;justify-content:center;width:100%;border:1.5px dashed #93C5FD;border-radius:12px;padding:16px;color:#1D4ED8;font-weight:600;font-size:13px;background:#F8FBFF}.bc-big:focus-visible{outline:2px solid #2563EB}'+
 '.bc-who{display:flex;gap:10px;align-items:center;border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px}.bc-who>div{flex:1;min-width:0}.bc-who b{display:block;font-size:13px}.bc-who small{color:#64748B;font-size:11.5px}'+
 '.bc-av{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;font-weight:700;font-size:13px}'+
 '.bc-row{display:flex;gap:10px;align-items:center;border:1px solid #E2E8F0;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:12.5px}.bc-row>div{flex:1;min-width:0}.bc-row b{display:block;font-size:13px;color:#0F172A}.bc-row small{color:#64748B}'+
 '.bc-ib{all:unset;cursor:pointer;width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:#475569}.bc-ib:hover{background:#F1F5F9}.bc-ib.d{color:#B91C1C}.bc-ib:focus-visible{outline:2px solid #2563EB}'+
 '.bc-dst{border:1px solid #E2E8F0;border-radius:12px;padding:12px;margin-bottom:10px}.bc-dst.er{border-color:#FCA5A5;background:#FFFBFB}.bc-dst .t{display:flex;align-items:center;margin-bottom:8px;font-weight:700;font-size:12.5px;color:#334155}.bc-dst .t span{flex:1}'+
 '.bc-chips{display:flex;flex-wrap:wrap;gap:6px}.bc-chip{all:unset;cursor:pointer;border:1px solid #CBD5E1;border-radius:999px;padding:4px 10px;font-size:12px;color:#334155;background:#fff}.bc-chip.on{background:#EFF5FF;border-color:#93C5FD;color:#1D4ED8;font-weight:600}.bc-chip:focus-visible{outline:2px solid #2563EB}'+
 '.bc-pill{display:inline-flex;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:600;border:1px solid}.bc-pill.g{color:#166534;background:#F0FDF4;border-color:#BBF7D0}.bc-pill.r{color:#B91C1C;background:#FEF2F2;border-color:#FECACA}.bc-pill.a{color:#92400E;background:#FFFBEB;border-color:#FDE68A}.bc-pill.n{color:#475569;background:#F1F5F9;border-color:#E2E8F0}'+
 '.bc-nx{counter-reset:n;margin:0;padding:0;list-style:none}.bc-nx li{counter-increment:n;display:flex;gap:10px;margin-bottom:10px;font-size:12.5px;color:#334155}.bc-nx li:before{content:counter(n);width:22px;height:22px;border-radius:50%;background:#EFF5FF;color:#1D4ED8;font-weight:700;font-size:11px;display:grid;place-items:center;flex:none}.bc-nx small{display:block;color:#64748B}'+
 '.bc-kv{display:grid;grid-template-columns:130px minmax(0,1fr);gap:6px 12px;font-size:12.5px}.bc-kv span{color:#64748B}.bc-kv b{color:#0F172A;font-weight:600}.bc-kv i{display:block;font-style:normal;color:#64748B;font-weight:400;font-size:11.5px}'+
 '.bc-tl{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid #F1F5F9;font-size:12.5px}.bc-tl:first-of-type{border-top:0}.bc-tl>div{flex:1;min-width:0}.bc-tl b{display:block;color:#0F172A}.bc-tl small{color:#64748B}'+
 '.bc-ck{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;margin-bottom:8px}.bc-ck .d{width:8px;height:8px;border-radius:50%;margin-top:5px;flex:none}'+
 '.bc-info{border-radius:12px;padding:12px 14px;font-size:12.5px;line-height:1.5}.bc-info.b{background:#EFF5FF;color:#1E3A8A}.bc-info.g{background:#F0FDF4;color:#14532D}.bc-info.a{background:#FFFBEB;color:#78350F;border:1px solid #FDE68A}'+
 '.bc-kind{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:flex-start;width:100%;border:1.5px solid #E2E8F0;border-radius:14px;padding:14px;margin-bottom:10px;background:#fff}.bc-kind.on{border-color:#2563EB;background:#F8FBFF}.bc-kind:focus-visible{outline:2px solid #2563EB}'+
 '.bc-kind .r{width:18px;height:18px;border-radius:50%;border:2px solid #CBD5E1;flex:none;margin-top:2px;box-sizing:border-box}.bc-kind.on .r{border:5px solid #2563EB}.bc-kind b{display:block;font-size:14px}.bc-kind small{display:block;color:#64748B;font-size:12px;margin:2px 0 8px}'+
 '.bc-flow{display:flex;gap:6px;align-items:center;font-size:11.5px;color:#475569}.bc-flow span{background:#F1F5F9;border-radius:999px;padding:2px 8px}'+
 '.bc-sub{position:fixed;inset:0;z-index:49;background:rgba(15,23,42,.25);display:flex;justify-content:flex-end}.bc-sub .bc-pn{width:min(var(--bcw),100vw)}'+
 '.bc-fam{display:flex;gap:10px;align-items:center;padding:8px 10px;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:6px;font-size:12.5px;cursor:pointer}.bc-fam>div{flex:1;min-width:0}.bc-fam small{color:#64748B}';
 document.head.appendChild(s)}

{const enc=encodeURIComponent,R=BTREQ;
 let W=null;
 const T=()=>W.types||{};
 /* ---------- small helpers ---------- */
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const dObj=v=>{if(!v)return null;const d=new Date(String(v).slice(0,10)+'T00:00:00');return isNaN(d)?null:d};
 const dLong=v=>{const d=dObj(v);return d?DAY[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear():'-'};
 const dShort=v=>{const d=dObj(v);return d?d.getDate()+' '+MON[d.getMonth()]:'-'};
 const dMed=v=>{const d=dObj(v);return d?String(d.getDate()).padStart(2,'0')+' '+MON[d.getMonth()]+' '+d.getFullYear():'-'};
 const nights=(a,b)=>{const x=dObj(a),y=dObj(b);return x&&y?Math.round((y-x)/864e5):0};
 const mx=(a,b)=>!a?b:!b?a:a>b?a:b,mn=(a,b)=>!a?b:!b?a:a<b?a:b;
 const ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
 const pill=(t,k)=>'<span class="bc-pill '+k+'">'+esc(t)+'</span>';
 const toastWarn=m=>toast('<b>Not complete yet</b><br>'+esc(m),'err');
 const oops=e=>toast('<b>Oops! Something went wrong</b><br>'+esc(e&&e.message||e),'err');
 /* path get/set on W: "legs.0.dep" */
 const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],W);
 const put=(p,v)=>{const a=p.split('.'),l=a.pop(),o=a.reduce((o,k)=>o[k],W);o[l]=v};
 /* ---------- field widgets ---------- */
 const fld=(l,inner,o={})=>'<label class="bc-f'+(o.w?' w':'')+'"'+(o.st?' style="'+o.st+'"':'')+'><span>'+esc(l)+(o.req?' *':'')+'</span>'+inner+(o.note?'<small class="mut" style="display:block;font-size:11.5px;margin-top:3px">'+esc(o.note)+'</small>':'')+'</label>';
 const txt=(k,o={})=>'<input data-recinp="bcw" data-k="'+k+'" value="'+esc(get(k)||'')+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.num?' inputmode="numeric"':'')+(o.dis?' disabled':'')+'>';
 const area=(k,o={})=>'<textarea data-recinp="bcw" data-k="'+k+'" rows="'+(o.rows||2)+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+'>'+esc(get(k)||'')+'</textarea>';
 const date=(k,o={})=>'<input type="date" data-chg="bcw" data-k="'+k+'" value="'+esc(get(k)||'')+'"'+(o.min?' min="'+o.min+'"':'')+(o.max?' max="'+o.max+'"':'')+(o.dis?' disabled':'')+'>';
 const time=(k,o={})=>'<input type="time" data-chg="bcw" data-k="'+k+'" value="'+esc(get(k)||'')+'"'+(o.dis?' disabled':'')+'>';
 const seg=(k,opts,o={})=>{const cur=get(k);if(!opts.length)return '<span class="mut small">Loading...</span>';
  return '<div class="bc-seg" role="radiogroup">'+opts.map(([v,l])=>'<button type="button" role="radio" aria-checked="'+(String(cur)===String(v))+'" class="'+(String(cur)===String(v)?'on':'')+'" data-act="bcseg" data-id="'+esc(k+'|'+v)+'">'+esc(l)+'</button>').join('')+'</div>'};
 const segF=(l,k,opts,o={})=>'<div class="bc-f'+(o.w?' w':'')+'"><span>'+esc(l)+(o.req?' *':'')+'</span>'+seg(k,opts)+(o.note?'<small class="mut" style="display:block;font-size:11.5px;margin-top:4px">'+esc(o.note)+'</small>':'')+'</div>';
 const sw=(k,yes,no)=>{const on=!!get(k);return '<button type="button" role="switch" aria-checked="'+on+'" class="bc-sw'+(on?' on':'')+'" data-act="bcsw" data-id="'+k+'"><i></i>'+esc(on?yes:no)+'</button>'};
 /* a lookup field: the value is {kode,nama} at path k, the picker is LOOK[kind] */
 const look=(l,k,kind,o={})=>{const v=get(k),lab=v==='other'?'Other':v?(o.show?o.show(v):v.nama+'  ('+v.kode+')'):'';
  return '<div class="bc-f'+(o.w?' w':'')+'"><span>'+esc(l)+(o.req?' *':'')+'</span><div style="display:flex;gap:4px"><button type="button" class="bc-lk" data-act="bcpk" data-id="'+esc(kind+'|'+k)+'"'+(o.dis?' disabled':'')+'>'+
   (o.icon?ic(o.icon,15):'')+(lab?'<span class="v">'+esc(lab)+'</span>':'<span class="p">'+esc(o.dis&&o.disText?o.disText:o.ph||'Choose...')+'</span>')+'</button>'+
   (v&&o.clear!==false&&!o.dis?'<button type="button" class="bc-ib" title="Clear" aria-label="Clear '+esc(l)+'" data-act="bcclr" data-id="'+esc(k)+'">'+ic('bcx',14)+'</button>':'')+'</div>'+(o.note?'<small class="mut" style="display:block;font-size:11.5px;margin-top:3px">'+esc(o.note)+'</small>':'')+'</div>'};
 const card=(t,hint,body,o={})=>'<div class="bc-cd'+(o.err?' er':'')+'"><div class="h"><div><b>'+esc(t)+'</b>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>'+(o.trail||'')+'</div>'+body+(o.err?'<div class="em" role="alert">'+esc(o.err)+'</div>':'')+'</div>';
 const ibtn=(t,act,id,icn,d)=>'<button type="button" class="bc-ib'+(d?' d':'')+'" title="'+esc(t)+'" aria-label="'+esc(t)+'" data-act="'+act+'" data-id="'+esc(id)+'">'+ic(icn,15)+'</button>';

 /* ---------- master codes (ControllerDinasTripForm) ---------- */
 const tt=k=>(T().transport_types||[]).find(x=>x.kode===k)||{};
 const tripCode=()=>{const x=(T().trip_types||[]).find(t=>btYes(t.is_international)===!!W.intl);return x&&x.kode};
 const routeOf=r=>(T().route_types||[]).find(x=>r==='round'?btYes(x.is_round_trip):r==='single'?!btYes(x.is_round_trip)&&btYes(x.end_date_estimable):!btYes(x.is_round_trip)&&!btYes(x.end_date_estimable));
 const reqCode=(t,h)=>{const x=(T().request_types||[]).find(r=>btYes(r.allow_ticket)===!!t&&btYes(r.allow_hotel)===!!h);return x&&x.kode};
 const place=k=>({AIRPORT:'airport',STATION:'station',PORT:'port',BUS_TERM:'bus terminal'})[tt(k).kode_location_type]||'place';
 const isAir=k=>k==='AIRPLANE',isRent=k=>k==='RENTAL',isBus=k=>k==='BUS',usesLoc=k=>!!tt(k).kode_location_type,inter=k=>btYes(tt(k).is_intercity);
 const defType=()=>{const a=T().transport_types||[];return (a.find(x=>x.kode==='AIRPLANE')||a[0]||{}).kode||''};
 const guestTrip=()=>W.kind==='guest';
 const refs=()=>guestTrip()?W.guests.map(g=>g.ref):['employee'];
 const paxName=r=>r==='employee'?(W.emp?W.emp.nama:'Employee'):((W.guests.find(g=>g.ref===r)||{}).guest_name||r);
 const origin=()=>W.legs[0]&&W.legs[0].from;
 const backHome=(l,i)=>W.route==='multi'&&i>0&&l.to&&origin()&&l.to.kode===origin().kode;
 const tripStart=()=>W.legs[0]&&W.legs[0].dep||'';
 const tripEnd=()=>{const L=W.legs;if(W.route==='round')return L[0]&&L[0].ret||'';if(W.route==='single')return W.estRet||'';const l=L[L.length-1]||{};return mx(l.dep,l.ret)||''};
 const winOf=i=>({from:W.legs[i]&&W.legs[i].dep||'',to:i<W.legs.length-1?(W.legs[i+1].dep||''):tripEnd()});
 const steps=()=>W.kind==='cand'?['Candidate & family','Travel','Review']:['Trip'].concat(W.incT?['Transport']:[]).concat(W.incH?['Hotel']:[]).concat(['Review']);
 const stepName=()=>steps()[W.step];

 /* ---------- open ---------- */
 const kinds=()=>[btCan('ess.create')||btCan('ess.create_for_all')?'emp':null,btCan('ess.create_guest')?'guest':null,btCan('om.create')?'cand':null].filter(Boolean);
 const KIND={emp:['badge','#2563EB','#EFF5FF','Employee','You, or an employee you may book for',['Superior','OM books']],
  guest:['people','#D97706','#FFFBEB','Guest','People outside the company, requested by an employee',["Requester's superior",'OM books']],
  cand:['work','#16A34A','#F0FDF4','Candidate','Relocation of a candidate who passed MCU, with family',['Approved at once','OM books']]};
 const fresh=kind=>({kind,step:0,types:W&&W.types,saving:0,e:{},
  emp:null,comp:null,guests:[],gseq:0,purpose:'',intl:0,area:'NATIONAL',prov:null,desc:'',route:'round',legs:[{from:null,to:null,dep:'',ret:''}],estRet:'',
  incT:1,incH:1,tkType:'',tk:[],pass:{no:'',exp:''},ht:[],
  cand:null,fam:null,famSel:{},famPass:{},ctrav:1,cfrom:null,cto:null,ctt:'',crt:'',ccomp:null,cpurpose:'',cdesc:'',cpno:'',cpexp:'',rows:[]});
 const loadTypes=()=>{if(W.types){prep();return}W.tload=1;W.terr=0;render();
  btApi('GET','dinas_types').then(j=>{if(!W)return;W.types=j.data||{};W.tload=0;prep();render()},e=>{if(!W)return;W.tload=0;W.terr=1;render()})};
 const prep=()=>{if(!W.tkType)W.tkType=defType();if(W.kind==='cand'){const rq=(T().request_types||[]).filter(r=>btYes(r.allow_ticket));if(!W.crt&&rq[0])W.crt=rq[0].kode;const t0=(T().trip_types||[])[0];if(!W.ctt&&t0)W.ctt=t0.kode}};
 const start=kind=>{W=fresh(kind);W.types=W.types||null;S.modal={k:'btcw'};loadTypes();render()};
 window.btCreate=()=>{const k=kinds();if(!k.length){toast('You have no right to create a business trip.','err');return}
  if(k.length===1){start(k[0]);return}W=fresh(null);W.pick=k[0];W.choose=k;S.modal={k:'btcw'};render()};
 ACT.bckind=k=>{if(W)W.pick=k;render()};
 ACT.bckgo=()=>{if(W)start(W.pick)};
 ACT.bcclose=()=>{if(W&&W.saving)return;W=null;S.modal=null;render()};
 ACT.bcretry=()=>{if(W)loadTypes()};

 /* ---------- value changes and their side effects ---------- */
 const clearCities=()=>W.legs.forEach(l=>{l.from=null;l.to=null});
 const after=(k,v)=>{
  if(k==='intl'||k==='area'){clearCities();if(k==='intl'&&+v)W.prov=null}
  if(k==='route'){if(v!=='multi')W.legs=W.legs.slice(0,1);if(v!=='round'&&v!=='multi')W.legs.forEach(l=>l.ret='');if(v==='round')W.legs.forEach(l=>l.ret=l.ret||'');if(v!=='single')W.estRet=''}
  if(k==='incT'||k==='incH'){}
  let m;if((m=k.match(/^legs\.(\d+)\.(dep|ret)$/))){const i=+m[1],L=W.legs;
   if(m[2]==='dep'&&L[i].ret&&L[i].ret<v)L[i].ret='';
   const floor=mx(L[i].dep,L[i].ret);for(let j=i+1;j<L.length;j++){if(L[j].dep&&L[j].dep<floor)L[j].dep='';if(L[j].ret&&L[j].ret<(L[j].dep||floor))L[j].ret=''}
   if(W.estRet&&W.estRet<(L[L.length-1].dep||''))W.estRet=''}
  if((m=k.match(/^tk\.(\d+)\.type$/))){const t=W.tk[+m[1]];t.op=null;t.opText='';t.oloc=null;t.dloc=null;if(!inter(v)){t.rdate='';t.rtime=''}if(isRent(v)){t.rentSame=1}}
  if(k==='tkType'){W.tk.filter(t=>!t.extra).forEach(t=>{if(t.type!==v){t.type=v;t.op=null;t.opText='';t.oloc=null;t.dloc=null;if(!inter(v)){t.rdate='';t.rtime=''}}})}
  if((m=k.match(/^ht\.(\d+)\.(ci|co)$/)))W.ht[+m[1]].auto=0;
  if((m=k.match(/^ht\.(\d+)\.partner$/))){const h=W.ht[+m[1]];h.hotel=null;h.other=''}
  if((m=k.match(/^ht\.(\d+)\.leg$/))){const h=W.ht[+m[1]];h.hotel=null;h.auto=1;autoHotel(h)}
  W.e={}};
 const coerce=(k,v)=>/^(intl|incT|incH|ctrav|ht\.\d+\.(partner|smoke|rooms|leg)|tk\.\d+\.(rentSame|busRt))$/.test(k)?+v:v;
 ACT.bcseg=id=>{if(!W)return;const i=id.indexOf('|'),k=id.slice(0,i),v=coerce(k,id.slice(i+1));if(String(get(k))===String(v))return;
  if(k==='crt'||k==='cfrom'||k==='cto'){candGuard(k,v);return}put(k,v);after(k,v);render()};
 ACT.bcsw=k=>{if(!W)return;const v=get(k)?0:1;put(k,v);after(k,v);render()};
 RECINP.bcw=el=>{if(W)put(el.dataset.k,el.value)};
 CHG.bcw=el=>{if(!W)return;put(el.dataset.k,el.value);after(el.dataset.k,el.value);render()};
 ACT.bcclr=k=>{if(!W)return;put(k,null);if(k==='emp')W.ht.forEach(h=>{if(h.partner)h.hotel=null});if(/^legs\.\d+\.(from|to)$/.test(k)||k==='prov'){if(k==='prov')clearCities()}W.e={};render()};

 /* ---------- lookups (pickers of the old app) ---------- */
 const rowsOf=j=>j.data||[];
 const LOOK={
  emp:{t:()=>guestTrip()?'Requested by':'Who travels',s:async q=>rowsOf(await btApi('GET','dinas_employees?text='+enc(q))).map(x=>[x,x.nama+' · NIK '+x.nik+(x.has_superior?'':' · superior not set, the trip will be refused')])},
  comp:{t:()=>'Company',s:async q=>rowsOf(await btApi('GET','dinas_companies?text='+enc(q))).map(x=>[x,x.nama+'  ('+x.kode+')'])},
  prov:{t:()=>'Province',s:async q=>rowsOf(await btApi('GET','provinsi?page=1&limit=100&text='+enc(q))).filter(x=>!x.kode_negara||x.kode_negara==='INA').map(x=>[x,x.nama+'  ('+x.kode+')'])},
  city:{t:()=>'City',s:async q=>{const a=W.intl?'international':W.area==='REGIONAL'?'regional':'national';
   return rowsOf(await btApi('GET','kota?area='+a+(a==='regional'&&W.prov?'&kode_provinsi='+enc(W.prov.kode):'')+'&text='+enc(q)+'&limit=50')).map(x=>[x,x.nama+' · '+(x.nama_provinsi||'')])}},
  ccity:{t:()=>'City',s:async q=>rowsOf(await btApi('GET','kota?page=1&limit=30&aktif=1&text='+enc(q))).map(x=>[x,x.nama+' · '+(x.nama_provinsi||'')])},
  op:{t:()=>'Preferred airline',s:async(q,k)=>{const t=get(k.replace(/\.op$/,'.type'))||'AIRPLANE';const a=rowsOf(await btApi('GET','dinas_operators?kode_transport_type='+enc(t)));
   const f=a.filter(x=>!q||(x.nama+' '+x.kode).toLowerCase().includes(q.toLowerCase())).map(x=>[x,x.nama+'  ('+x.kode+')']);return f.concat([['other','Other']])}},
  loc:{t:()=>'Location',s:async(q,k)=>{const m=k.match(/^tk\.(\d+)\.(oloc|dloc)$/),t=W.tk[+m[1]],l=W.legs[t.leg],city=m[2]==='oloc'?l.from:l.to;
   const a=rowsOf(await btApi('GET','dinas_locations?kode_kota='+enc(city.kode)+'&kode_location_type='+enc(tt(t.type).kode_location_type||'')+'&text='+enc(q)+'&limit=50'));
   return a.map(x=>[x,'('+(x.short_code||x.kode)+') '+x.nama]).concat([['other','Other']])}},
  hotel:{t:()=>'Preferred hotel',s:async(q,k)=>{const h=W.ht[+k.split('.')[1]],l=W.legs[h.leg];
   const a=rowsOf(await btApi('GET','dinas_hotels?kode_kota='+enc(l.to.kode)+'&nik='+enc(W.emp.nik)));return a.filter(x=>!q||x.nama.toLowerCase().includes(q.toLowerCase())).map(x=>[x,x.nama+(x.nama_hotel_stars?' · '+x.nama_hotel_stars:'')])}},
  cand:{t:()=>'Candidate',s:async q=>rowsOf(await btApi('GET','dinas_candidates?text='+enc(q))).map(x=>[x,x.nama+' · '+x.kode+(x.can_travel?'':' · cannot travel again')])}};
 ACT.bcpk=id=>{if(!W)return;const i=id.indexOf('|'),kind=id.slice(0,i),k=id.slice(i+1),L=LOOK[kind];if(!L)return;
  recPick({t:L.t(),search:q=>L.s(q,k),done:v=>{if(!W)return;
   if(kind==='emp'){if(!W.emp||W.emp.nik!==v.nik)W.ht.forEach(h=>{if(h.partner)h.hotel=null})}
   if(kind==='prov'&&(!W.prov||W.prov.kode!==v.kode))clearCities();
   if(kind==='cand'){pickCand(v);return}
   if(kind==='ccity'){candGuard(k,v);return}
   if(kind==='city'){v={kode:v.kode,nama:v.nama,kode_provinsi:v.kode_provinsi,nama_provinsi:v.nama_provinsi}}
   put(k,v);W.e={};render()}})};

 /* ======================= employee / guest trip ======================= */
 /* ---------- step Trip ---------- */
 const whoCard=()=>{const g=guestTrip(),all=btCan('ess.create_for_all'),e=W.emp;
  const body=!e?'<button type="button" class="bc-big" data-act="bcpk" data-id="emp|emp">'+ic('users',18)+esc(g?'Choose the employee who requests':'Choose who travels')+'</button>':
   '<div class="bc-who"><span class="bc-av" style="background:#EFF5FF;color:#1D4ED8">'+esc(ini(e.nama))+'</span><div><b>'+esc(e.nama)+'</b><small>NIK '+esc(e.nik)+'</small><div style="margin-top:4px">'+
   (e.has_superior?pill('Superior set','g'):pill('No superior: the trip will be refused','r'))+'</div></div>'+B('Change','bcpk',{sm:1,id:'emp|emp'})+'</div>';
  return card(g?'Requested by':'Who travels',all?'You can choose any active employee':'You can choose yourself and the people set for you in Dinas Special Access',body+
   '<div style="margin-top:10px">'+look(g?'Company that pays':"Charged to company (default: traveller's)",'comp','comp',{req:g})+'</div>')};
 const guestCard=()=>card('Guests · '+W.guests.length,'People outside the company who travel',
  W.guests.map((g,i)=>'<div class="bc-row"><span style="color:#D97706">'+ic('people',18)+'</span><div><b>'+esc(g.guest_name)+'</b><small>'+esc([g.guest_ktp?'KTP '+g.guest_ktp:'',g.guest_phone,g.passport_number?'Passport '+g.passport_number:''].filter(Boolean).join(' · '))+'</small></div>'+
   ibtn('Edit','bcged',i,'bced')+ibtn('Remove','bcgrm',i,'bcbin',1)+'</div>').join('')+B('Add a guest','bcgadd',{sm:1,i:'bcpl'}));
 const tripCard=()=>{const reg=!W.intl&&W.area==='REGIONAL';
  return card('The trip','','<div class="bc-g">'+fld('Purpose',txt('purpose',{max:255,ph:'e.g. Audit of field office'}),{req:1,w:1})+
   segF('Trip type','intl',[[0,'Domestic'],[1,'International']])+
   (W.intl?'':segF('Domestic area','area',[['NATIONAL','National'],['REGIONAL','Regional']],{note:W.area==='REGIONAL'?'Inside one province':'Between provinces'}))+
   (reg?look('Province','prov','prov',{req:1,icon:'bcmap',w:1}):'')+
   fld('Description (optional)',area('desc',{ph:'Anything Office Management should know'}),{w:1})+'</div>')};
 const RT={single:['Single trip','One way. Give an estimated return date.'],round:['Round trip','Out and back on one return ticket.'],multi:['Multi trip','Several destinations in one trip.']};
 const routeCard=()=>{const reg=!W.intl&&W.area==='REGIONAL',noProv=reg&&!W.prov,L=W.legs;
  const legs=L.map((l,i)=>{const prevEnd=i?mx(L[i-1].dep,L[i-1].ret):'',home=backHome(l,i),err=W.e['leg'+i];
   const col2=W.route==='round'?fld('Return date',date('legs.'+i+'.ret',{min:l.dep,dis:!l.dep}),{req:1}):W.route==='multi'&&!home?fld('End date',date('legs.'+i+'.ret',{min:l.dep,dis:!l.dep}),{req:1}):'';
   return '<div class="bc-dst'+(err?' er':'')+'"><div class="t"><span>'+esc(W.route==='multi'?'Destination '+(i+1):'Destination')+'</span>'+(W.route==='multi'&&L.length>1?ibtn('Remove destination','bclrm',i,'bcbin',1):'')+'</div>'+
    '<div class="bc-g">'+look('From city','legs.'+i+'.from','city',{req:1,dis:noProv,disText:'Pick the province first',icon:'bcpin',show:c=>c.nama})+look('To city','legs.'+i+'.to','city',{req:1,dis:noProv,disText:'Pick the province first',icon:'bcpin',show:c=>c.nama})+
    fld('Start date',date('legs.'+i+'.dep',{min:prevEnd}),{req:1})+col2+'</div>'+(err?'<div class="em" role="alert">'+esc(err)+'</div>':'')+'</div>'}).join('');
  return card('Route',RT[W.route][1],segF('Route type','route',[['single','Single trip'],['round','Round trip'],['multi','Multi trip']])+'<div style="margin-top:12px">'+legs+'</div>'+
   (W.route==='multi'?B('Add destination','bcladd',{sm:1,i:'bcpl'}):'')+
   (W.route==='single'?'<div class="bc-g" style="margin-top:6px">'+fld('Estimated return date',date('estRet',{min:L[L.length-1].dep,dis:!L[L.length-1].dep}),{req:1})+'</div>':''))};
 const nextCard=()=>{const g=guestTrip();return card('What happens next','','<ol class="bc-nx"><li><div>'+esc(g?"Requester's superior approves":'Their superior approves')+'<small>In MSS, before anything is booked</small></div></li>'+
  '<li><div>OM books and offers<small>'+esc(g?'The requester accepts each item':'The traveller accepts each item')+'</small></div></li><li><div>OM issues the tickets<small>Files appear in the trip</small></div></li></ol>')};
 const stepTrip=()=>'<div class="bc-cols"><div>'+whoCard()+(guestTrip()?guestCard():'')+tripCard()+routeCard()+'</div><div>'+
  card('Bookings','Turn off what Office Management does not need to book','<div style="display:grid;gap:10px"><div class="bc-f"><span>Include transport</span>'+sw('incT','Yes','No')+'</div><div class="bc-f"><span>Include hotel</span>'+sw('incH','Yes','No')+'</div></div>')+
  card('Trip dates','Taken from the route, not typed in','<b style="font-size:14px">'+(tripStart()&&tripEnd()?esc(dMed(tripStart())+' – '+dMed(tripEnd())):'-')+'</b>')+nextCard()+'</div></div>';
 ACT.bcladd=()=>{const L=W.legs,l=L[L.length-1];L.push({from:l.to,to:null,dep:'',ret:''});render()};
 ACT.bclrm=i=>{W.legs.splice(+i,1);W.tk=W.tk.filter(t=>t.leg!==+i).map(t=>Object.assign(t,{leg:t.leg>+i?t.leg-1:t.leg}));W.ht=W.ht.filter(h=>h.leg!==+i).map(h=>Object.assign(h,{leg:h.leg>+i?h.leg-1:h.leg}));render()};
 /* the guest panel (DialogFormDinasPassenger) */
 const GF=[['guest_name','Name',1,100],['guest_ktp','KTP',1,20],['guest_phone','Phone',1,20],['guest_gender','Gender'],['guest_birth_date','Birth Date'],['passport_number','Passport Number',0,30],['passport_expiry','Passport Expiry']];
 ACT.bcgadd=()=>{W.sub={k:'guest',i:-1,v:{guest_name:'',guest_ktp:'',guest_phone:'',guest_gender:'',guest_birth_date:'',passport_number:'',passport_expiry:''},e:{}};render()};
 ACT.bcged=i=>{W.sub={k:'guest',i:+i,v:Object.assign({},W.guests[+i]),e:{}};render()};
 ACT.bcgrm=i=>{const g=W.guests.splice(+i,1)[0];if(g)W.tk.concat(W.ht).forEach(x=>{x.pax=x.pax.filter(r=>r!==g.ref)});render()};
 const guestSub=()=>{const v=W.sub.v,e=W.sub.e,f=(k,l,req,max,o={})=>'<label class="bc-f"><span>'+esc(l)+(req?' *':'')+'</span><input data-recinp="bcsub" data-k="'+k+'" value="'+esc(v[k]||'')+'"'+(max?' maxlength="'+max+'"':'')+(o.num?' inputmode="numeric"':'')+'>'+(e[k]?'<span class="err" style="font-size:11.5px">'+esc(e[k])+'</span>':'')+'</label>';
  const d=(k,l)=>'<label class="bc-f"><span>'+esc(l)+'</span><input type="date" data-recinp="bcsub" data-k="'+k+'" value="'+esc(v[k]||'')+'"></label>';
  return subFrame(520,'Guest',W.sub.i<0?'Add Guest':'Edit Guest',"Guest data for tickets and hotel",'<div class="bc-g">'+f('guest_name','Name',1,100)+f('guest_ktp','KTP',1,20,{num:1})+f('guest_phone','Phone',1,20)+
   '<label class="bc-f"><span>Gender</span><select data-recinp="bcsub" data-k="guest_gender"><option value="">- None -</option><option value="L"'+(v.guest_gender==='L'?' selected':'')+'>Male</option><option value="P"'+(v.guest_gender==='P'?' selected':'')+'>Female</option></select></label>'+
   d('guest_birth_date','Birth Date')+f('passport_number','Passport Number',0,30)+d('passport_expiry','Passport Expiry')+'</div>',W.sub.i<0?'Add':'Save Changes','bcgsave')};
 RECINP.bcsub=el=>{if(W&&W.sub){W.sub.v[el.dataset.k]=el.value;if(W.sub.e[el.dataset.k]){W.sub.e[el.dataset.k]=''}}};
 document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.recinp==='bcsub'&&W&&W.sub)W.sub.v[t.dataset.k]=t.value});
 ACT.bcgsave=()=>{const s=W.sub,v=s.v,e={};[['guest_name','Name'],['guest_ktp','KTP'],['guest_phone','Phone']].forEach(([k,l])=>{v[k]=String(v[k]||'').trim();if(!v[k])e[k]=l+' is required'});if(v.guest_ktp&&!/^\d{16}$/.test(v.guest_ktp))e.guest_ktp='The KTP number has 16 digits';/* as the mobile app */
  s.e=e;if(Object.keys(e).length){render();return}
  if(s.i<0){const ref='guest_'+(++W.gseq);W.guests.push(Object.assign({ref},v));W.tk.forEach(t=>t.pax.push(ref));W.ht.forEach(h=>h.pax.push(ref))}else Object.assign(W.guests[s.i],v);
  W.sub=null;render()};
 ACT.bcsubx=()=>{if(W){W.sub=null;render()}};
 const subFrame=(w,eyebrow,t,sub,body,ok,act)=>{const an=W.sub._an?'':' an';W.sub._an=1;return '<div class="bc-sub"><div class="bc-pn'+an+'" role="dialog" aria-modal="true" aria-label="'+esc(t)+'" style="--bcw:'+w+'px"><div class="bc-hd"><div style="flex:1"><small class="mut" style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em">'+esc(eyebrow)+'</small><h2>'+esc(t)+'</h2><p>'+esc(sub)+'</p></div>'+
  '<button type="button" class="bc-x" data-act="bcsubx" title="Close" aria-label="Close">'+ic('bcx',18)+'</button></div><div class="bc-bd" style="background:#fff">'+body+'</div><div class="bc-ft"><span class="sp"></span>'+B('Cancel','bcsubx')+B(ok,act,{p:1})+'</div></div></div>'};
 /* the checks of Next on the Trip step */
 const checkTrip=()=>{const g=guestTrip(),L=W.legs,E={};const fail=(m,k)=>{if(k)E[k]=m;W.e=E;return m};
  if(!W.emp)return fail(g?'Choose the employee who requests the guest trip':'Choose who travels');
  if(g&&!W.guests.length)return fail('Add at least one guest');
  if(g&&!W.comp)return fail('Pick the company that pays for this trip');
  if(!String(W.purpose||'').trim())return fail('Enter the purpose');
  if(!W.intl&&W.area==='REGIONAL'&&!W.prov)return fail('Pick the province');
  for(let i=0;i<L.length;i++){const l=L[i],p=L[i-1],k='leg'+i,home=backHome(l,i);
   if(!l.from||!l.to||!l.dep)return fail('Fill in from, to and start date',k);
   if(l.from.kode===l.to.kode)return fail('From and to must be different cities',k);
   if(p&&p.to&&p.to.kode!==l.from.kode)return fail('This destination must start where the previous one ends ('+p.to.nama+')',k);
   if(p&&p.dep&&l.dep<p.dep)return fail('The start date must not be before the previous destination',k);
   if(p&&p.ret&&l.dep<p.ret)return fail('The start date must not be before the end date of the previous destination',k);
   if(W.route==='round'){if(!l.ret)return fail('Pick the return date',k);if(l.ret<l.dep)return fail('The return date must not be before the departure',k)}
   if(W.route==='multi'&&!home){if(!l.ret)return fail('Pick the end date',k);if(l.ret<l.dep)return fail('The end date must not be before the start date',k)}}
  if(W.route==='single'){if(!W.estRet)return fail('Pick an estimated return date');if(W.estRet<L[L.length-1].dep)return fail('The estimated return must not be before the departure')}
  const rt=routeOf(W.route);
  if(W.route==='multi'){const min=+((rt||{}).min_legs)||2;if(L.length<min)return fail('A multi trip needs at least '+min+' destinations');
   if((rt?btYes(rt.must_return_to_origin):true)&&L[L.length-1].to.kode!==L[0].from.kode)return fail('A multi trip must end back at '+(L[0].from?L[0].from.nama:'the origin city'));
   if(W.incH&&!L.some((l,i)=>!backHome(l,i)&&winOf(i).to>l.dep))return fail('No nights away for a hotel. Change the dates or turn off Include hotel')}
  if(!tripCode()||!rt)return fail('This trip type is not available right now');
  if(!reqCode(W.incT,W.incH))return fail(W.incT||W.incH?'This trip type is not available right now':'A trip without transport or a hotel is not available yet');
  W.e={};return ''};
 /* entering Transport: one main ticket per destination, kept dates inside its window, passengers synced */
 const syncTickets=()=>{const R_=refs();const keep=[];
  W.legs.forEach((l,i)=>{const w=winOf(i);let main=W.tk.find(t=>!t.extra&&t.leg===i);
   if(!main)main={leg:i,extra:0,type:W.tkType||defType(),op:null,opText:'',oloc:null,otext:'',dloc:null,dtext:'',date:l.dep,time:'08:00',rdate:'',rtime:'',pax:R_.slice(),desc:'',rentSame:1,busRt:0};
   if(main.date&&(main.date<w.from||main.date>w.to))main.date='';if(!main.date)main.date=l.dep;
   if(main.rdate&&(main.rdate<main.date||main.rdate>(l.ret||w.to)))main.rdate='';if(W.route==='round'&&inter(main.type)&&!main.rdate)main.rdate=l.ret||'';
   if(main.oloc&&main.oloc!=='other'&&main.oloc.kode_kota&&l.from&&main._of!==l.from.kode)main.oloc=null;if(main.dloc&&main.dloc!=='other'&&l.to&&main._dt!==l.to.kode)main.dloc=null;
   main._of=l.from&&l.from.kode;main._dt=l.to&&l.to.kode;keep.push(main);W.tk.filter(t=>t.extra&&t.leg===i).forEach(t=>keep.push(t))});
  keep.forEach(t=>{t.pax=t.pax.filter(r=>R_.includes(r));if(!t.pax.length)t.pax=R_.slice()});W.tk=keep};
 const autoHotel=h=>{const l=W.legs[h.leg];if(!l)return;const prev=W.ht.filter(x=>x!==h&&x.leg===h.leg&&x.co).map(x=>x.co).sort().pop();h.ci=prev||l.dep;h.co=winOf(h.leg).to};
 const nightLegs=()=>W.legs.map((l,i)=>i).filter(i=>{const l=W.legs[i];return l.to&&!(origin()&&l.to.kode===origin().kode&&W.route==='multi')&&winOf(i).to>l.dep});
 const syncHotels=()=>{const R_=refs();if(!W.ht.length){const leg=W.route==='multi'?(nightLegs()[0]??0):0;const h={leg,partner:1,hotel:null,other:'',ci:'',co:'',auto:1,rooms:1,bf:'',smoke:0,pax:R_.slice(),desc:''};autoHotel(h);W.ht.push(h)}
  W.ht.forEach(h=>{if(W.route!=='multi')h.leg=0;if(h.auto)autoHotel(h);h.pax=h.pax.filter(r=>R_.includes(r));if(!h.pax.length)h.pax=R_.slice()})};

 /* ---------- step Transport ---------- */
 const paxChips=(k,o)=>{if(!guestTrip())return '<div class="mut small" style="margin-top:8px">Traveller: '+esc(W.emp?W.emp.nama:'-')+'</div>';const cur=get(k);
  return '<div class="bc-f w" style="margin-top:8px"><span>'+(String(k)[0]==='h'?'Guests in this hotel':'On this ticket')+' *</span><div class="bc-chips">'+W.guests.map(g=>'<button type="button" class="bc-chip'+(cur.includes(g.ref)?' on':'')+'" aria-pressed="'+cur.includes(g.ref)+'" data-act="bcpax" data-id="'+esc(k+'|'+g.ref)+'">'+esc(g.guest_name)+'</button>').join('')+'</div></div>'};
 ACT.bcpax=id=>{const i=id.lastIndexOf('|'),k=id.slice(0,i),r=id.slice(i+1),a=get(k);const j=a.indexOf(r);j<0?a.push(r):a.splice(j,1);render()};
 const typeOpts=noAir=>(T().transport_types||[]).filter(x=>!noAir||x.kode!=='AIRPLANE').map(x=>[x.kode,x.nama]);
 const placeFields=(i,t,l)=>{const k='tk.'+i,w=winOf(t.leg),word=place(t.type),fromC=l.from;
  if(isRent(t.type))return fld('Pickup location',txt(k+'.otext',{ph:'e.g. Airport arrival hall'}),{req:1})+'<div class="bc-f"><span>Return at the pickup location</span>'+sw(k+'.rentSame','Yes','No, another place')+'</div>'+
   (t.rentSame?'':fld('Dropoff location',txt(k+'.dtext'),{req:1}))+
   fld('Pickup date',date(k+'.date',{min:w.from,max:w.to,dis:!t.extra}),{req:1})+fld('Pickup time',time(k+'.time'),{req:1})+
   fld('Dropoff date',date(k+'.rdate',{min:t.date||w.from,max:w.to}),{req:1})+fld('Dropoff time',time(k+'.rtime'),{req:1});
  let h='';
  if(usesLoc(t.type)&&(!t.extra||['STATION','PORT'].includes(tt(t.type).kode_location_type))){
   h+=look('From '+word+' (optional)',k+'.oloc','loc',{dis:!fromC,show:x=>'('+(x.short_code||x.kode)+') '+x.nama})+(t.oloc==='other'?fld('Name of the '+word,txt(k+'.otext',{max:255})):'');
   h+=look('To '+word+' (optional)',k+'.dloc','loc',{dis:!l.to,show:x=>'('+(x.short_code||x.kode)+') '+x.nama})+(t.dloc==='other'?fld('Name of the '+word,txt(k+'.dtext',{max:255})):'')}
  else h+=fld('From',txt(k+'.otext',{max:255,ph:t.extra?'City or place':'Departure city'}),{req:1})+fld('To',txt(k+'.dtext',{max:255,ph:t.extra?'City or place':'Destination city'}),{req:1});
  h+=fld(t.extra?'Date':'Departure date',date(k+'.date',{min:w.from,max:w.to}),{req:1})+fld(t.extra?'Time':'Departure time',time(k+'.time'),{req:1});
  if(t.extra&&isBus(t.type))h+='<div class="bc-f w"><span>Round trip</span>'+sw(k+'.busRt','Yes','No')+'</div>'+(t.busRt?fld('Return date',date(k+'.rdate',{min:t.date||w.from,max:w.to}),{req:1})+fld('Return time',time(k+'.rtime'),{req:1}):'');
  return h};
 const ticketCard=(t,i,n,num)=>{const l=W.legs[t.leg]||{},k='tk.'+i,route=(l.from?l.from.nama:'-')+' → '+(l.to?l.to.nama:'-'),err=W.e['tk'+i];
  const title=W.route==='round'?'Departure ticket · '+route:n>1?'Ticket '+num+' · '+route:'Ticket · '+route;
  let b='<div class="bc-f w" style="margin-bottom:10px"><span>Type of transport</span>'+seg(k+'.type',typeOpts())+'</div><div class="bc-g">';
  if(isAir(t.type))b+=look('Preferred airline (optional)',k+'.op','op',{show:x=>x.nama})+(t.op==='other'?fld('Airline name (optional)',txt(k+'.opText',{max:150,ph:'Type the name'})):'');
  b+=placeFields(i,t,l)+'</div>';
  if(W.route==='round'&&inter(t.type)&&!isRent(t.type))b+='<div style="margin-top:12px;font-weight:700;font-size:12.5px;color:#334155">Return ticket · '+esc((l.to?l.to.nama:'-')+' → '+(l.from?l.from.nama:'-'))+'</div><div class="bc-g" style="margin-top:6px">'+
   fld('Return date',date(k+'.rdate',{min:t.date,max:l.ret}),{req:1})+fld('Return time',time(k+'.rtime'),{req:1})+'</div>';
  b+=paxChips(k+'.pax')+'<div style="margin-top:10px">'+fld('Notes (optional)',area(k+'.desc',{ph:inter(t.type)?'Seat, baggage...':'Anything Office Management should know'}),{w:1})+'</div>';
  W.tk.forEach((x,j)=>{if(!x.extra||x.leg!==t.leg)return;const kk='tk.'+j,xe=W.e['tk'+j];
   b+='<div class="bc-dst'+(xe?' er':'')+'" style="margin-top:12px;background:#FAFBFD"><div class="t"><span>Other transport</span>'+ibtn('Remove transport','bcxrm',j,'bcbin',1)+'</div>'+
    '<div class="bc-f w" style="margin-bottom:10px"><span>Type of transport</span>'+seg(kk+'.type',typeOpts(1))+'</div><div class="bc-g">'+placeFields(j,x,l)+'</div>'+paxChips(kk+'.pax')+
    '<div style="margin-top:10px">'+fld('Notes (optional)',area(kk+'.desc',{ph:'Pick-up details...'}),{w:1})+'</div>'+(xe?'<div class="em" role="alert">'+esc(xe)+'</div>':'')+'</div>'});
  b+='<div style="margin-top:10px">'+B('Add other transport','bcxadd',{sm:1,i:'bcpl',id:t.leg})+'</div>';
  return card(title,dLong(t.date||l.dep),b,{err})};
 ACT.bcxadd=leg=>{const o=typeOpts(1);if(!o.length){toast('No other type of transport is set up','err');return}const l=W.legs[+leg];
  W.tk.push({leg:+leg,extra:1,type:o[0][0],op:null,opText:'',oloc:null,otext:'',dloc:null,dtext:'',date:l.dep,time:'08:00',rdate:'',rtime:'',pax:refs(),desc:'',rentSame:1,busRt:0});render()};
 ACT.bcxrm=i=>{W.tk.splice(+i,1);render()};
 const needPass=()=>!guestTrip()&&W.intl&&W.tk.some(t=>isAir(t.type));
 const guestsNoPass=()=>guestTrip()&&W.intl?W.guests.filter(g=>W.tk.some(t=>isAir(t.type)&&t.pax.includes(g.ref))&&(!g.passport_number||!g.passport_expiry)).map(g=>g.guest_name):[];
 const stepTransport=()=>{const mains=W.tk.filter(t=>!t.extra);let n=0;
  const left=card('Type of transport','Used for every ticket; change it per ticket below',seg('tkType',typeOpts()))+W.tk.map((t,i)=>t.extra?'':ticketCard(t,i,mains.length,++n)).join('')+
   (needPass()?card('Passport · '+(W.emp?W.emp.nama:''),'International flight: needed before Office Management books','<div class="bc-g">'+fld('Passport number',txt('pass.no',{max:30}),{req:1})+fld('Passport expiry',date('pass.exp',{min:tripEnd()}),{req:1})+'</div>',{err:W.e.pass}):'');
  const gp=guestsNoPass();
  return '<div class="bc-cols"><div>'+left+'</div><div>'+card('How to fill','','<p style="margin:0;font-size:12.5px;line-height:1.55;color:#334155;white-space:pre-line">One ticket per destination. The airline and airport are your wishes: Office Management decides the final ones when booking.\n\nAdd other transport for the way to the airport, a rental car or a bus at the destination.</p>')+
   (gp.length?'<div class="bc-info a"><b>Guest passports</b><br>International flight: add the passport of '+esc(gp.join(', '))+' in the guest data (Trip step).</div>':'')+'</div></div>'};
 const tmOk=v=>/^\d{2}:\d{2}$/.test(v||'');
 const checkTransport=()=>{const E={};let first='';const fail=(k,m)=>{if(!E[k])E[k]=m;if(!first)first=m};
  W.tk.forEach((t,i)=>{const k='tk'+i,w=winOf(t.leg),l=W.legs[t.leg],at=(d,h)=>d+' '+h;if(E[k])return;
   if(isRent(t.type)){if(!String(t.otext||'').trim()||(!t.rentSame&&!String(t.dtext||'').trim()))return fail(k,t.rentSame?'Fill in the pickup location':'Fill in the pickup and dropoff locations')}
   else if(!(usesLoc(t.type)&&(!t.extra||['STATION','PORT'].includes(tt(t.type).kode_location_type)))&&(!String(t.otext||'').trim()||!String(t.dtext||'').trim()))return fail(k,'Fill in from and to');
   if(t.extra){if(!t.date)return fail(k,'Pick the date');if(t.date<w.from||t.date>w.to)return fail(k,'Pick a date from '+dShort(w.from)+' to '+dShort(w.to))}
   if(!t.date)return fail(k,'Pick the date');
   if(!tmOk(t.time))return fail(k,isRent(t.type)?'Pick the pickup time':'Pick the departure time');
   if(isRent(t.type)){if(!t.rdate||!tmOk(t.rtime))return fail(k,'Pick the dropoff date and time');if(t.rdate>w.to)return fail(k,'Pick a dropoff date up to '+dShort(w.to));if(at(t.rdate,t.rtime)<=at(t.date,t.time))return fail(k,'The dropoff must be after the pickup')}
   if(t.extra&&isBus(t.type)&&t.busRt){if(!t.rdate||!tmOk(t.rtime))return fail(k,'Pick the return date and time');if(t.rdate>w.to)return fail(k,'Pick a return date up to '+dShort(w.to));if(at(t.rdate,t.rtime)<=at(t.date,t.time))return fail(k,'The return must be after the departure')}
   if(!t.extra&&W.route==='round'&&inter(t.type)&&!isRent(t.type)){if(!t.rdate)return fail(k,'Pick the return date');if(!tmOk(t.rtime))return fail(k,'Pick the return time');if(t.rdate===t.date&&t.rtime<=t.time)return fail(k,'The return time must be after the departure time')}
   if(!t.pax.length)return fail(k,'Pick at least one passenger');
   if(!t.extra){const p=W.tk.filter((x,j)=>j<i&&!x.extra).pop();if(p&&p.date===t.date&&p.pax.some(r=>t.pax.includes(r))&&t.time<=p.time){const pl=W.legs[p.leg];return fail(k,'This must depart after the '+(pl&&pl.from?pl.from.nama:'previous')+' ticket on the same day')}}});
  if(!first&&needPass()){const p=W.pass;if(!String(p.no||'').trim())fail('pass','Enter the passport number');else if(!p.exp)fail('pass','Pick the passport expiry date');else if(p.exp<tripEnd())fail('pass','This passport expires before the trip ends')}
  const gp=guestsNoPass();if(!first&&gp.length)fail('gp','Add the passport of '+gp.join(', ')+' in the guest data (Trip step)');
  W.e=E;return first};

 /* ---------- step Hotel ---------- */
 const hotelCard=(h,i)=>{const k='ht.'+i,l=W.legs[h.leg]||{},w=winOf(h.leg),n=nights(h.ci,h.co),err=W.e['ht'+i];
  let b='';if(W.route==='multi')b+='<div class="bc-f w" style="margin-bottom:10px"><span>Trip *</span>'+seg(k+'.leg',nightLegs().map(j=>[j,(W.legs[j].from?W.legs[j].from.nama:'-')+' → '+(W.legs[j].to?W.legs[j].to.nama:'-')]))+'</div>';
  b+='<div class="bc-f w" style="margin-bottom:10px"><span>Hotel</span>'+seg(k+'.partner',[[1,'Partner hotel'],[0,'Other hotel']])+'</div><div class="bc-g">';
  b+=h.partner?look('Preferred hotel',k+'.hotel','hotel',{req:1,w:1,dis:!l.to||!W.emp,show:x=>x.nama,icon:'bcbed'}):fld('Hotel name',txt(k+'.other',{max:255,ph:'Type the hotel name'}),{req:1,w:1});
  b+=fld('Check-in',date(k+'.ci',{min:w.from,max:w.to}),{req:1})+fld('Check-out',date(k+'.co',{min:h.ci||w.from,max:w.to}),{req:1,note:n>0?n+(n===1?' night':' nights'):''});
  b+='<div class="bc-f"><span>Rooms *</span><div style="display:flex;gap:6px;align-items:center">'+ibtn('Fewer rooms','bcrm',i+'|-1','bcmin')+'<b style="min-width:26px;text-align:center">'+h.rooms+'</b>'+ibtn('More rooms','bcrm',i+'|1','bcpl')+'</div></div>';
  b+='<div class="bc-f"><span>Smoking room</span>'+sw(k+'.smoke','Smoking','Non-smoking')+'</div>';
  b+=segF('Breakfast',k+'.bf',[['','No preference'],['1','Include breakfast'],['0','No breakfast']],{w:1})+'</div>';
  b+=paxChips(k+'.pax')+'<div style="margin-top:10px">'+fld('Accommodation requests (optional)',area(k+'.desc',{ph:'Late check-in, high floor...'}),{w:1})+'</div>';
  return card(W.ht.length>1?'Hotel '+(i+1):'Hotel','In '+(l.to?l.to.nama:'-'),b,{err,trail:W.ht.length>1?ibtn('Remove hotel','bchrm',i,'bcbin',1):''})};
 ACT.bcrm=id=>{const [i,d]=id.split('|'),h=W.ht[+i];h.rooms=Math.max(1,Math.min(50,h.rooms+ +d));render()};
 ACT.bchadd=()=>{const nl=nightLegs(),leg=W.route==='multi'?(nl[nl.length-1]??0):0,h={leg,partner:1,hotel:null,other:'',ci:'',co:'',auto:1,rooms:1,bf:'',smoke:0,pax:refs(),desc:''};autoHotel(h);W.ht.push(h);render()};
 ACT.bchrm=i=>{W.ht.splice(+i,1);render()};
 const stepHotel=()=>'<div class="bc-cols"><div>'+W.ht.map(hotelCard).join('')+B('Add hotel','bchadd',{sm:1,i:'bcpl'})+'</div><div>'+
  card('How to fill','','<p style="margin:0;font-size:12.5px;line-height:1.55;color:#334155;white-space:pre-line">Dates follow the route until you change them. Add another hotel if the trip moves to a different hotel.\n\nOffice Management confirms the room type and breakfast per room after the trip is approved.</p>')+'</div></div>';
 const checkHotel=()=>{const E={};let first='';const fail=(k,m)=>{if(!E[k])E[k]=m;if(!first)first=m};
  W.ht.forEach((h,i)=>{const k='ht'+i,w=winOf(h.leg),l=W.legs[h.leg];
   if(W.route==='multi'&&!nightLegs().includes(h.leg))return fail(k,'Pick the trip for this hotel');
   if(h.partner&&!h.hotel)return fail(k,'Pick the hotel');if(!h.partner&&!String(h.other||'').trim())return fail(k,'Type the hotel name');
   if(!h.ci||!h.co||h.co<=h.ci)return fail(k,'Check-out must be after check-in');
   if(h.ci<w.from||h.co>w.to)return fail(k,'This stay must end by '+dShort(w.to)+', when the next part of the trip starts');
   const o=W.ht.findIndex((x,j)=>j<i&&x.ci<h.co&&h.ci<x.co&&x.pax.some(r=>h.pax.includes(r)));if(o>=0)return fail(k,'These nights overlap with hotel '+(o+1));
   if(!h.pax.length)return fail(k,'Pick at least one guest')});W.e=E;return first};

 /* ---------- step Review ---------- */
 const tileT=t=>{const l=W.legs[t.leg]||{},from=isRent(t.type)?t.otext:t.oloc&&t.oloc!=='other'?t.oloc.nama:t.otext||(l.from||{}).nama,to=isRent(t.type)?(t.rentSame?t.otext:t.dtext):t.dloc&&t.dloc!=='other'?t.dloc.nama:t.dtext||(l.to||{}).nama;
  const op=t.op==='other'?t.opText:t.op?t.op.nama:'';
  return '<div class="bc-tl"><span style="color:#2563EB">'+ic('plane',16)+'</span><div><b>'+esc((tt(t.type).nama||t.type)+' '+(from||'-')+' → '+(to||'-'))+'</b><small>'+esc([dMed(t.date)+' '+t.time,op,t.pax.map(paxName).join(', ')].filter(Boolean).join(' · '))+'</small></div></div>'};
 const tileH=h=>'<div class="bc-tl"><span style="color:#16A34A">'+ic('bcbed',16)+'</span><div><b>'+esc(h.partner?(h.hotel||{}).nama||'-':h.other)+'</b><small>'+esc(dMed(h.ci)+' – '+dMed(h.co)+' · '+h.rooms+(h.rooms===1?' room':' rooms')+(h.bf===''?'':h.bf==='1'?' · breakfast':' · no breakfast')+' · '+(h.smoke?'smoking':'non-smoking')+(guestTrip()?' · '+h.pax.map(paxName).join(', '):''))+'</small></div></div>';
 const rcard=(t,step,body)=>card(t,'',body,{trail:B('Edit','bcto',{sm:1,id:step})});
 const stepReview=()=>{const g=guestTrip(),e=W.emp||{},area=W.intl?'International':'Domestic · '+(W.area==='REGIONAL'?'Regional ('+(W.prov?W.prov.nama:'-')+')':'National');
  const kv=[[g?'Requested by':'Traveller',e.nama,'NIK '+e.nik]].concat(g?[['Guests',String(W.guests.length),W.guests.map(x=>x.guest_name).join(', ')]]:[])
   .concat([['Trip',area,RT[W.route][0]],['Dates',dMed(tripStart())+' – '+dMed(tripEnd()),W.route==='single'?'Return date estimated':'']]).concat(W.comp?[['Company',W.comp.nama,'']]:[]).concat([['Purpose',W.purpose,'']]);
  const left=rcard('Trip information',0,'<div class="bc-kv">'+kv.map(([a,b,c])=>'<span>'+esc(a)+'</span><b>'+esc(b||'-')+(c?'<i>'+esc(c)+'</i>':'')+'</b>').join('')+'</div>')+
   rcard('Route',0,W.legs.map(l=>'<div class="bc-tl"><span style="color:#64748B">'+ic('bcpin',16)+'</span><div><b>'+esc((l.from||{}).nama+' → '+(l.to||{}).nama)+'</b><small>'+esc(dMed(l.dep)+(l.ret?' – '+dMed(l.ret):''))+'</small></div></div>').join(''))+
   (W.incT?rcard('Transport',steps().indexOf('Transport'),W.tk.map(tileT).join('')):'')+(W.incH?rcard('Hotel',steps().indexOf('Hotel'),W.ht.map(tileH).join('')):'');
  const ck=(ok,t)=>'<div class="bc-ck"><span class="d" style="background:'+(ok?'#16A34A':'#D97706')+'"></span><span>'+esc(t)+'</span></div>',n=W.legs.length;
  const right=card('Checks','',ck(!!e.has_superior,e.has_superior?'Superior is set':'No superior: the trip will be refused')+ck(1,n+(n===1?' destination':' destinations'))+(W.incT?ck(1,W.tk.length+' transport'):'')+(W.incH?ck(1,W.ht.length+' hotel'):''))+
   '<div class="bc-info b">'+esc('After you submit, '+(e.nama||'-')+"'s superior gets it in MSS. Then Office Management books and sends the offers to "+(e.nama||'-')+'.')+'</div>';
  return '<div class="bc-cols"><div>'+left+'</div><div>'+right+'</div></div>'};
 ACT.bcto=i=>{if(W&&+i>=0){W.step=+i;W.e={};render()}};
 /* ---------- POST trn_dinas (§2.5) ---------- */
 const at=(d,t)=>d+' '+t+':00';
 const bodyTrip=()=>{const g=guestTrip(),L=W.legs,b={nik:W.emp.nik,employee_travels:g?0:1,start_date:tripStart(),end_date:tripEnd(),end_date_estimated:W.route==='single'?1:0,purpose:W.purpose.trim(),
   kode_trip_type:tripCode(),kode_route_type:routeOf(W.route).kode,kode_request_type:reqCode(W.incT,W.incH)};
  if(String(W.desc||'').trim())b.deskripsi=W.desc.trim();if(!W.intl)b.domestic_area=W.area;if(W.comp)b.kode_perusahaan=W.comp.kode;
  if(!g)b.employee=needPass()?{passport_number:W.pass.no.trim(),passport_expiry:W.pass.exp}:{passport_number:'',passport_expiry:''};
  b.guests=g?W.guests.map(x=>{const o={ref:x.ref};GF.forEach(([k])=>o[k]=String(x[k]||'').trim());return o}):[];
  b.destinations=L.map((l,i)=>{const d={origin_city:l.from.kode,destination_city:l.to.kode,departure_date:l.dep};
   if(l.ret&&(W.route==='round'||(W.route==='multi'&&!backHome(l,i))))d.return_date=l.ret;
   d.transports=[];if(W.incT)W.tk.filter(t=>t.leg===i).forEach(t=>{const r={kode_transport_type:t.type};if(t.extra)r.is_extra=1;
    if(isAir(t.type)){if(t.op==='other'){if(String(t.opText||'').trim())r.operator_requested_text=t.opText.trim()}else if(t.op)r.kode_operator_requested=t.op.kode}
    if(isRent(t.type)){r.origin_text=t.otext.trim();r.destination_text=t.rentSame?t.otext.trim():t.dtext.trim();r.return_at=at(t.rdate,t.rtime)}
    else if(usesLoc(t.type)&&(!t.extra||['STATION','PORT'].includes(tt(t.type).kode_location_type))){
     if(t.oloc==='other'){if(String(t.otext||'').trim())r.origin_text=t.otext.trim()}else if(t.oloc)r.origin_location=t.oloc.kode;
     if(t.dloc==='other'){if(String(t.dtext||'').trim())r.destination_text=t.dtext.trim()}else if(t.dloc)r.destination_location=t.dloc.kode}
    else{r.origin_text=t.otext.trim();r.destination_text=t.dtext.trim()}
    r.departure_at=at(t.date,t.time);if(!t.extra&&W.route==='round'&&inter(t.type)&&!isRent(t.type))r.return_at=at(t.rdate,t.rtime);
    if(String(t.desc||'').trim())r.deskripsi=t.desc.trim();r.passengers=t.pax.slice();d.transports.push(r);
    if(t.extra&&isBus(t.type)&&t.busRt)d.transports.push({kode_transport_type:t.type,is_extra:1,origin_text:t.dtext.trim(),destination_text:t.otext.trim(),departure_at:at(t.rdate,t.rtime),passengers:t.pax.slice()})});
   d.hotels=[];if(W.incH)W.ht.filter(h=>h.leg===i).forEach(h=>{const r=h.partner?{kode_hotel:h.hotel.kode}:{hotel_lainnya:h.other.trim()};
    Object.assign(r,{jumlah_kamar:h.rooms,smoking_requested:h.smoke?1:0,check_in:h.ci,check_out:h.co});if(h.bf!=='')r.breakfast_requested=+h.bf;if(String(h.desc||'').trim())r.deskripsi=h.desc.trim();r.passengers=h.pax.slice();d.hotels.push(r)});
   return d});
  return b};

 /* ======================= candidate trip ======================= */
 const pickCand=v=>{W.cand=Object.assign({},v,{checking:1});W.fam=null;W.famSel={};W.famPass={};W.rows.forEach(r=>{r.pax=r.pax.filter(x=>x==='candidate')});W.e={};render();
  btApi('GET','dinas_candidate_family?kode='+enc(v.kode)).then(j=>{if(!W||!W.cand||W.cand.kode!==v.kode)return;const d=j.data||{};Object.assign(W.cand,d.candidate||{},{checking:0});W.fam=d.family||[];
   W.ctrav=W.cand.can_travel?1:0;if(!W.ctrav)W.rows.forEach(r=>{r.pax=r.pax.filter(x=>x!=='candidate')});render()},e=>{if(W&&W.cand){W.cand.checking=0;W.fam=[];oops(e);render()}})};
 const cpax=()=>(W.ctrav?['candidate']:[]).concat(Object.keys(W.famSel).filter(k=>W.famSel[k]).map(k=>'family_'+k));
 const cName=r=>r==='candidate'?(W.cand||{}).nama+' (candidate)':(((W.fam||[]).find(f=>'family_'+f.id===r)||{}).nama||r)+' (family)';
 const lastTrip=f=>{const h=(f.dinas_history||[]).filter(x=>!/cancel|reject/i.test(x.status||'')&&!x.passenger_removed_at).map(x=>x.start_date).sort().pop();return h?'Travelled '+dMed(h):'Never travelled'};
 const candGuard=(k,v)=>{const hasT=W.rows.some(r=>r.k==='t'),hasH=W.rows.some(r=>r.k==='h');let msg=null,drop=null;
  if(k==='cfrom'&&hasT&&(!W.cfrom||W.cfrom.kode!==v.kode)){msg=['Remove transport rows?','This change removes the transport rows already added.'];drop=r=>r.k!=='t'}
  if(k==='cto'&&(hasT||hasH)&&(!W.cto||W.cto.kode!==v.kode)){msg=[hasT&&hasH?'Remove transport and hotel rows?':hasT?'Remove transport rows?':'Remove hotel rows?','This change removes the '+(hasT&&hasH?'transport and hotel':hasT?'transport':'hotel')+' rows already added.'];drop=()=>false}
  if(k==='crt'){const r=(T().request_types||[]).find(x=>x.kode===v);if(r&&!btYes(r.allow_hotel)&&hasH){msg=['Remove hotel rows?','This change removes the hotel rows already added.'];drop=r=>r.k!=='h'}}
  const apply=()=>{if(drop)W.rows=W.rows.filter(drop);put(k,k==='crt'?v:{kode:v.kode,nama:v.nama,kode_provinsi:v.kode_provinsi});W.e={};render()};
  if(!msg){apply();return}recAsk({t:msg[0],msg:esc(msg[1]),ok:'Yes',go:()=>{if(W)apply()}})};
 ACT.bcfam=id=>{W.famSel[id]=!W.famSel[id];if(!W.famSel[id])W.rows.forEach(r=>{r.pax=r.pax.filter(x=>x!=='family_'+id)});render()};
 ACT.bcctrav=v=>{W.ctrav=+v;if(!W.ctrav)W.rows.forEach(r=>{r.pax=r.pax.filter(x=>x!=='candidate')});render()};
 const intlC=()=>{const t=(T().trip_types||[]).find(x=>x.kode===W.ctt);return t&&btYes(t.is_international)};
 const crq=()=>(T().request_types||[]).find(x=>x.kode===W.crt)||{};
 const stepCand=()=>{const c=W.cand;
  const cbody=!c?'<button type="button" class="bc-big" data-act="bcpk" data-id="cand|cand">'+ic('work',18)+'Choose the candidate</button>':
   '<div class="bc-who"><span class="bc-av" style="background:#F0FDF4;color:#166534">'+esc(ini(c.nama))+'</span><div><b>'+esc(c.nama)+'</b><small>'+esc(c.kode)+'</small><div style="margin-top:4px">'+
   (c.checking?pill('Checking...','n'):c.can_travel?pill('Can travel','g'):pill(c.travel_refusal_reason||'Cannot travel again','a'))+'</div></div>'+B('Change','bcpk',{sm:1,id:'cand|cand'})+'</div>';
  let who='';if(c&&!c.checking){const fam=W.fam;
   who=card('Who travels','',(W.ctrav?'<label class="bc-fam" style="cursor:default"><input type="checkbox" checked disabled><div><b>'+esc(c.nama)+'</b><br><small>Candidate</small></div></label>':'')+
    (fam==null?'<div class="mut small">Loading family...</div>':!fam.length?'<div class="mut small">No spouse or child recorded for this candidate</div>':
     fam.map(f=>'<label class="bc-fam"><input type="checkbox"'+(W.famSel[f.id]?' checked':'')+' data-act="bcfam" data-id="'+f.id+'"><div><b>'+esc(f.nama)+'</b><br><small>'+esc(f.nama_hubungan||'Family')+'</small></div><small>'+esc(lastTrip(f))+'</small></label>').join(''))+
    '<p class="mut small" style="margin:8px 0 0">'+esc("Spouse and children from the candidate's family data in the recruitment portal. Family can also travel later in a family-only trip.")+'</p>',
    {trail:'<div class="bc-seg">'+(c.can_travel?'<button type="button" class="'+(W.ctrav?'on':'')+'" data-act="bcctrav" data-id="1">Candidate + family</button>':'')+'<button type="button" class="'+(W.ctrav?'':'on')+'" data-act="bcctrav" data-id="0">Family only</button></div>'})}
  const intl=intlC(),famPass=intl?Object.keys(W.famSel).filter(k=>W.famSel[k]).map(id=>{const f=(W.fam||[]).find(x=>String(x.id)===String(id))||{};W.famPass[id]=W.famPass[id]||{no:'',exp:''};
   return fld('Passport number · '+(f.nama||id),txt('famPass.'+id+'.no',{max:30}))+fld('Passport expiry · '+(f.nama||id),date('famPass.'+id+'.exp'))}).join(''):'';
  const reloc=card('Relocation','','<div class="bc-g">'+look('From city','cfrom','ccity',{req:1,icon:'bcpin',show:x=>x.nama})+look('To city','cto','ccity',{req:1,icon:'bcpin',show:x=>x.nama})+
   segF('Trip type','ctt',(T().trip_types||[]).map(x=>[x.kode,x.nama]),{req:1,w:1})+segF('Needs','crt',(T().request_types||[]).filter(r=>btYes(r.allow_ticket)).map(x=>[x.kode,x.nama]),{req:1,w:1})+
   look('Charged to company','ccomp','comp',{req:1,w:1})+fld('Purpose',txt('cpurpose',{max:255}),{req:1,w:1})+fld('Notes for OM (optional)',area('cdesc'),{w:1})+
   (intl&&W.ctrav?fld('Candidate passport number',txt('cpno',{max:30}),{req:1})+fld('Candidate passport expiry',date('cpexp'),{req:1}):'')+famPass+'</div>'+
   '<p class="mut small" style="margin:10px 0 0">One way, one destination. Dates come from the transport and hotel in the next step.</p>');
  return '<div class="bc-cols w380"><div>'+card('Candidate','Candidates who passed MCU and are not onboarded yet',cbody)+who+'</div><div>'+reloc+'</div></div>'};
 const checkCand=()=>{const fail=m=>m;if(!W.cand)return fail('Choose the candidate');if(!W.ctrav&&!cpax().length)return fail('Choose at least one family member for a family-only trip');
  if(!W.cfrom||!W.cto)return fail('Choose where they move from and to');if(!W.ctt)return fail('Choose the trip type');if(!W.crt)return fail('Choose what is needed');if(!W.ccomp)return fail('Choose the company');
  if(!String(W.cpurpose||'').trim())return fail('Purpose is required');if(intlC()&&W.ctrav&&!String(W.cpno||'').trim())return fail('Passport number is required for an international trip');return ''};
 /* the travel rows (DialogFormDinasRow, request only, one way) */
 const rowTile=(r,i)=>r.k==='t'?'<div class="bc-row"><span style="color:#2563EB">'+ic('plane',18)+'</span><div><b>'+esc((tt(r.type).nama||r.type)+' '+(r.oloc?r.oloc.nama:r.otext||'-')+' → '+(r.dloc?r.dloc.nama:r.dtext||'-'))+'</b><small>'+esc(dMed(r.dep)+' '+String(r.dep).slice(11,16)+' · '+r.pax.map(cName).join(', '))+'</small></div>'+ibtn('Edit','bcred',i,'bced')+ibtn('Remove','bcrrm',i,'bcbin',1)+'</div>':
  '<div class="bc-row"><span style="color:#16A34A">'+ic('bcbed',18)+'</span><div><b>'+esc('Hotel '+(r.hotel?r.hotel.nama:r.other||'-'))+'</b><small>'+esc(dMed(r.ci)+' – '+dMed(r.co)+' · '+r.pax.map(cName).join(', '))+'</small></div>'+ibtn('Edit','bcred',i,'bced')+ibtn('Remove','bcrrm',i,'bcbin',1)+'</div>';
 const stepTravel=()=>{const has=W.rows.some(r=>r.k==='t'&&inter(r.type));
  return '<div class="bc-cols"><div>'+card(W.cfrom.nama+' → '+W.cto.nama,'One way relocation',(W.rows.length?W.rows.map(rowTile).join(''):'<div class="mut small" style="margin-bottom:10px">No transport or hotel yet</div>')+
   '<div style="display:flex;gap:8px;flex-wrap:wrap">'+B('Add transport','bcradd',{sm:1,i:'bcpl',id:'t',p:!has})+(btYes(crq().allow_hotel)?B('Add hotel','bcradd',{sm:1,i:'bcpl',id:'h'}):'')+'</div>',{err:W.e.rows})+'</div><div>'+
   card('Who travels','',cpax().map(r=>'<div class="bc-ck"><span class="d" style="background:#16A34A"></span><span>'+esc(cName(r))+'</span></div>').join(''))+
   card('How to fill','','<p style="margin:0;font-size:12.5px;line-height:1.55;color:#334155">'+esc(W.ctrav?'The candidate needs one intercity transport. Family members travel with it or on their own transport, never before the candidate.':'At least one family member needs an intercity transport. The trip starts on the earliest one.')+'</p>')+'</div></div>'};
 ACT.bcradd=k=>{const p=cpax();W.sub={k:'row',i:-1,v:k==='t'?{k:'t',type:defType(),dep:'',oloc:null,dloc:null,otext:'',dtext:'',op:null,pax:p,desc:''}:{k:'h',hotel:null,other:'',ci:'',co:'',rooms:'1',bf:'',pax:p,desc:''},e:{}};render()};
 ACT.bcred=i=>{const r=W.rows[+i];W.sub={k:'row',i:+i,v:JSON.parse(JSON.stringify(r)),e:{}};render()};
 ACT.bcrrm=i=>{W.rows.splice(+i,1);render()};
 const rowSub=()=>{const v=W.sub.v,e=W.sub.e,t=v.k==='t',err=k=>e[k]?'<span class="err" style="font-size:11.5px;display:block">'+esc(e[k])+'</span>':'';
  const inp=(k,l,o={})=>'<label class="bc-f'+(o.w?' w':'')+'"><span>'+esc(l)+(o.req?' *':'')+'</span><input data-recinp="bcsub" data-k="'+k+'"'+(o.type?' type="'+o.type+'"':'')+' value="'+esc(v[k]||'')+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.dis?' disabled':'')+'>'+err(k)+'</label>';
  const lk=(k,l,kind,o={})=>{const x=v[k];return '<div class="bc-f'+(o.w?' w':'')+'"><span>'+esc(l)+(o.req?' *':'')+'</span><div style="display:flex;gap:4px"><button type="button" class="bc-lk" data-act="bcrpk" data-id="'+kind+'|'+k+'">'+(x?'<span class="v">'+esc(o.show?o.show(x):x.nama)+'</span>':'<span class="p">Choose...</span>')+'</button>'+
   (x&&!o.req?'<button type="button" class="bc-ib" title="Clear" aria-label="Clear" data-act="bcrclr" data-id="'+k+'">'+ic('bcx',14)+'</button>':'')+'</div>'+err(k)+'</div>'};
  const route='Route 1: '+W.cfrom.nama+' → '+W.cto.nama;let b='<div class="bc-g">';
  if(t){const ty=v.type;b+='<label class="bc-f w"><span>Transport Type *</span><select data-chg="bcrty">'+(T().transport_types||[]).map(x=>'<option value="'+esc(x.kode)+'"'+(x.kode===ty?' selected':'')+'>'+esc(x.nama+(btYes(x.is_intercity)?'':' (local)'))+'</option>').join('')+'</select></label>';
   b+=inp('dep','Departure',{type:'datetime-local',req:1,w:1});
   b+=usesLoc(ty)?lk('oloc','Origin ('+W.cfrom.nama+')','rloc',{req:1,show:x=>'('+(x.short_code||x.kode)+') '+x.nama})+lk('dloc','Destination ('+W.cto.nama+')','rloc',{req:1,show:x=>'('+(x.short_code||x.kode)+') '+x.nama}):
    inp('otext','Origin',{req:1,max:255})+inp('dtext','Destination',{req:1,max:255});
   b+=lk('op','Operator Requested','rop',{w:1})}
  else{b+=lk('hotel','Hotel ('+W.cto.nama+')','rhotel',{w:1})+inp('other','Other Hotel (if not in the list)',{max:255,w:1,dis:!!v.hotel})+inp('ci','Check-in',{type:'date',req:1})+inp('co','Check-out',{type:'date',req:1})+
   inp('rooms','Rooms',{req:1,max:2})+'<label class="bc-f"><span>Breakfast Requested</span><select data-recinp="bcsub" data-k="bf"><option value="">- None -</option><option value="1"'+(v.bf==='1'?' selected':'')+'>Yes</option><option value="0"'+(v.bf==='0'?' selected':'')+'>No</option></select></label>'}
  b+='<div class="bc-f w"><span>Passengers *</span><div class="bc-chips">'+cpax().map(r=>'<button type="button" class="bc-chip'+(v.pax.includes(r)?' on':'')+'" aria-pressed="'+v.pax.includes(r)+'" data-act="bcrpax" data-id="'+esc(r)+'">'+esc(cName(r))+'</button>').join('')+'</div>'+err('pax')+'</div>';
  b+='<label class="bc-f w"><span>Note</span><textarea data-recinp="bcsub" data-k="desc" rows="2">'+esc(v.desc||'')+'</textarea></label></div>';
  return subFrame(620,'Itinerary',(W.sub.i<0?'Add ':'Edit ')+(t?'Transport':'Hotel'),route,b,W.sub.i<0?'Add':'Save Changes','bcrsave')};
 CHG.bcrty=el=>{const v=W.sub.v;v.type=el.value;v.oloc=v.dloc=v.op=null;render()};
 ACT.bcrpax=r=>{const a=W.sub.v.pax,j=a.indexOf(r);j<0?a.push(r):a.splice(j,1);render()};
 ACT.bcrclr=k=>{W.sub.v[k]=null;render()};
 ACT.bcrpk=id=>{const [kind,k]=id.split('|'),v=W.sub.v,sub=W.sub;let s,t;
  if(kind==='rloc'){const city=k==='oloc'?W.cfrom:W.cto;t='Location';s=async q=>rowsOf(await btApi('GET','dinas_locations?kode_kota='+enc(city.kode)+'&kode_location_type='+enc(tt(v.type).kode_location_type||'')+'&text='+enc(q)+'&limit=50')).map(x=>[x,'('+(x.short_code||x.kode)+') '+x.nama])}
  else if(kind==='rop'){t='Operator Requested';s=async q=>rowsOf(await btApi('GET','dinas_operators?kode_transport_type='+enc(v.type))).filter(x=>!q||x.nama.toLowerCase().includes(q.toLowerCase())).map(x=>[x,x.nama+'  ('+x.kode+')'])}
  else{t='Hotel';s=async q=>rowsOf(await btApi('GET','dinas_hotels?kode_kota='+enc(W.cto.kode)+'&kode_candidate='+enc(W.cand.kode))).filter(x=>!q||x.nama.toLowerCase().includes(q.toLowerCase())).map(x=>[x,x.nama+(x.nama_hotel_stars?' · '+x.nama_hotel_stars:'')])}
  recPick({t,search:s,done:x=>{if(!W||W.sub!==sub)return;v[k]=x;sub.e[k]='';if(k==='hotel')v.other='';render()}})};
 ACT.bcrsave=()=>{const s=W.sub,v=s.v,e={};
  if(v.k==='t'){if(!v.dep)e.dep='Departure is required';if(usesLoc(v.type)){if(!v.oloc)e.oloc='Please select Origin';if(!v.dloc)e.dloc='Please select Destination'}else{if(!String(v.otext||'').trim())e.otext='Origin is required';if(!String(v.dtext||'').trim())e.dtext='Destination is required'}}
  else{if(!v.hotel&&!String(v.other||'').trim())e.other='Pick a hotel or fill in another hotel';if(!v.ci)e.ci='Check-in is required';if(!v.co)e.co='Check-out is required';else if(v.ci&&v.co<=v.ci)e.co='Check-out must be after check-in';
   const n=+v.rooms;if(!/^\d{1,2}$/.test(String(v.rooms||'').trim())||n<1||n>50)e.rooms='Rooms must be 1 to 50'}
  s.e=e;if(Object.keys(e).length){render();return}
  if(!v.pax.length){toast('Select at least one passenger','err');return}
  if(s.i<0)W.rows.push(v);else W.rows[s.i]=v;W.sub=null;render()};
 const checkTravel=()=>{const p=cpax(),T_=W.rows.filter(r=>r.k==='t'&&inter(r.type));
  if(W.ctrav&&!T_.some(r=>r.pax.includes('candidate')))return 'The candidate needs an intercity transport';
  if(!W.ctrav&&!T_.some(r=>r.pax.length))return 'The family needs an intercity transport';
  if(!W.ctrav&&!p.some(r=>r!=='candidate'))return 'A family-only trip needs at least one family member';
  if(W.rows.some(r=>!r.pax.filter(x=>p.includes(x)).length))return 'Every transport and hotel needs at least one passenger';return ''};
 const stepCandReview=()=>{const c=W.cand,p=cpax(),tt_=(T().trip_types||[]).find(x=>x.kode===W.ctt)||{};
  const kv=[['Candidate',c.nama,W.ctrav?'Travels':'Family-only trip'],['Relocation',W.cfrom.nama+' → '+W.cto.nama,(tt_.nama||'')+' · '+(crq().nama||'')],['Company',W.ccomp.nama,''],['Purpose',W.cpurpose,''],['Travellers',String(p.length),p.map(cName).join(', ')]];
  const ok=!checkTravel();
  return '<div class="bc-cols"><div>'+rcard('Candidate and relocation',0,'<div class="bc-kv">'+kv.map(([a,b,x])=>'<span>'+esc(a)+'</span><b>'+esc(b||'-')+(x?'<i>'+esc(x)+'</i>':'')+'</b>').join('')+'</div>')+
   rcard('Travel',1,W.rows.map(r=>rowTile(r,-1).replace(/<button[\s\S]*?<\/button>/g,'')).join(''))+'</div><div>'+
   card('Checks','',['<div class="bc-ck"><span class="d" style="background:#16A34A"></span><span>'+esc(W.ctrav?'Candidate can travel':'Family-only trip: the candidate keeps their own trip')+'</span></div>',
    '<div class="bc-ck"><span class="d" style="background:'+(W.rows.length?'#16A34A':'#D97706')+'"></span><span>'+W.rows.length+' transport and hotel items</span></div>',
    '<div class="bc-ck"><span class="d" style="background:'+(ok?'#16A34A':'#D97706')+'"></span><span>Every item has a traveller</span></div>'].join(''))+
   '<div class="bc-info g">After you submit, the trip is approved at once. Office Management books it and confirms the offers for the candidate.</div></div></div>'};
 const bodyCand=()=>{const p=cpax(),intl=intlC();
  return {kode_candidate:W.cand.kode,candidate_travels:W.ctrav,purpose:W.cpurpose.trim(),deskripsi:String(W.cdesc||'').trim(),kode_trip_type:W.ctt,kode_request_type:W.crt,kode_perusahaan:W.ccomp.kode,
   candidate:{passport_number:intl&&W.ctrav?String(W.cpno||'').trim():'',passport_expiry:intl&&W.ctrav?W.cpexp||'':''},
   family:p.filter(r=>r!=='candidate').map(r=>{const id=r.slice(7),fp=W.famPass[id]||{};const o={id_candidate_family:+id,ref:r};if(intl){o.passport_number=String(fp.no||'').trim();o.passport_expiry=fp.exp||''}return o}),
   destination:{origin_city:W.cfrom.kode,destination_city:W.cto.kode,
    transports:W.rows.filter(r=>r.k==='t').map(r=>({deskripsi:String(r.desc||'').trim(),passengers:r.pax.filter(x=>p.includes(x)),kode_transport_type:r.type,origin_location:r.oloc?r.oloc.kode:'',destination_location:r.dloc?r.dloc.kode:'',
     origin_text:usesLoc(r.type)?'':r.otext.trim(),destination_text:usesLoc(r.type)?'':r.dtext.trim(),departure_at:String(r.dep).replace('T',' ').slice(0,16),return_at:'',kode_operator_requested:r.op?r.op.kode:''})),
    hotels:W.rows.filter(r=>r.k==='h').map(r=>({deskripsi:String(r.desc||'').trim(),passengers:r.pax.filter(x=>p.includes(x)),kode_hotel:r.hotel?r.hotel.kode:'',hotel_lainnya:r.hotel?'':String(r.other||'').trim(),
     jumlah_kamar:+r.rooms,breakfast_requested:r.bf||'',check_in:r.ci,check_out:r.co}))}}};

 /* ======================= navigation ======================= */
 ACT.bcback=()=>{if(!W||W.saving)return;if(W.step===0){ACT.bcclose();return}W.step--;W.e={};render()};
 ACT.bcnext=()=>{if(!W||W.saving)return;const st=stepName(),last=W.step===steps().length-1;
  if(last){submit();return}
  let m='';
  if(W.kind==='cand')m=st==='Candidate & family'?checkCand():st==='Travel'?checkTravel():'';
  else m=st==='Trip'?checkTrip():st==='Transport'?checkTransport():st==='Hotel'?checkHotel():'';
  if(m){toastWarn(m);render();return}
  if(W.kind!=='cand'&&st==='Trip'&&!W.intl&&W.area==='NATIONAL'){const pv=[...new Set(W.legs.flatMap(l=>[l.from,l.to]).map(c=>c&&c.kode_provinsi))];
   if(pv.length===1&&pv[0]){const c=W.legs[0].from;recAsk({t:'All cities are in '+(c.nama_provinsi||pv[0]),msg:esc('A trip inside one province is a Regional trip. Use Regional with the same cities?'),ok:'Yes',
    go:()=>{if(!W)return;W.area='REGIONAL';W.prov={kode:pv[0],nama:c.nama_provinsi||pv[0]};render()}});return}}
  W.step++;W.e={};const nx=stepName();if(nx==='Transport')syncTickets();if(nx==='Hotel')syncHotels();if(nx==='Review'){if(W.incT)syncTickets();if(W.incH)syncHotels()}render()};
 const submit=async()=>{const cand=W.kind==='cand',me=W;let body;
  if(cand){const m=checkCand()||checkTravel();if(m){toastWarn(m);return}body=bodyCand()}else body=bodyTrip();
  me.saving=1;render();
  try{const j=await btApi('POST',cand?'dinas_candidate':'trn_dinas',body);if(W!==me)return;toast('<b>Success</b><br>'+esc(j.message||'Business trip created'));
   const id=(j.data||{}).id;W=null;S.modal=null;
   if(window.btReload)await window.btReload(BTREQ);if(id&&window.btSelect)window.btSelect(BTREQ,id);else render()}
  catch(e){if(W!==me)return;me.saving=0;oops(e);render()}};

 /* ======================= the panel ======================= */
 const head=()=>{if(W.choose)return ['plane','#2563EB','#EFF5FF','New business trip','Who is this trip for?'];const K=KIND[W.kind];
  if(W.kind==='cand')return [K[0],K[1],K[2],'New candidate trip',W.step===0||!W.cand?'Relocation · approved at once, Office Management books and confirms offers':W.cand.nama+' · '+(W.cfrom?W.cfrom.nama:'-')+' → '+(W.cto?W.cto.nama:'-')];
  const g=guestTrip();return [K[0],K[1],K[2],g?'New guest trip':'New employee trip',W.step===0||!W.emp?(g?"The requester's superior approves, then Office Management books":'Their superior approves, then Office Management books'):W.emp.nama+' · '+dMed(tripStart())+' – '+dMed(tripEnd())]};
 const chooser=()=>W.choose.map(k=>{const K=KIND[k],on=W.pick===k;return '<button type="button" class="bc-kind'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-act="bckind" data-id="'+k+'"><span class="r"></span>'+
  '<span class="bc-av" style="background:'+K[2]+';color:'+K[1]+';border-radius:12px">'+ic(K[0],20)+'</span><span style="flex:1;min-width:0"><b>'+esc(K[3])+'</b><small>'+esc(K[4])+'</small><span class="bc-flow"><span>'+esc(K[5][0])+'</span>'+ic('bcarr',12)+'<span>'+esc(K[5][1])+'</span></span></span></button>'}).join('');
 {const _m105=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='btcw'||!W)return _m105();const [hi,hc,hb,ht,hs]=head();
   let body,foot,wide=!W.choose;
   if(W.choose){body='<div role="radiogroup" aria-label="Who is this trip for?">'+chooser()+'</div>';foot='<span class="sp"></span>'+B('Cancel','bcclose')+B('Continue as '+KIND[W.pick][3],'bckgo',{p:1,i:'bcarr'})}
   else{const S_=steps(),st=stepName(),last=W.step===S_.length-1;
    body=W.tload?'<div class="card empty" role="status">Loading...</div>':W.terr?'<div style="text-align:center;padding:40px">'+B('Could not load the trip types. Retry','bcretry',{i:'refresh'})+'</div>':
     W.kind==='cand'?(st==='Candidate & family'?stepCand():st==='Travel'?stepTravel():stepCandReview()):(st==='Trip'?stepTrip():st==='Transport'?stepTransport():st==='Hotel'?stepHotel():stepReview());
    foot='<span class="sp">Step '+(W.step+1)+' of '+S_.length+'</span>'+B(W.step===0?'Cancel':'Back','bcback',{dis:W.saving})+
     (last?B(W.saving?'Submitting…':'Submit trip','bcnext',{ok:1,i:W.saving?'':'bcok',dis:W.saving||W.tload||W.terr}):B('Next: '+S_[W.step+1].toLowerCase(),'bcnext',{p:1,i:'bcarr',dis:W.tload||W.terr}))}
   const stepper=W.choose?'':'<div class="bc-st" aria-label="Steps">'+steps().map((s,i)=>(i?'<span class="ln'+(i<=W.step?' ok':'')+'"></span>':'')+'<span class="s'+(i===W.step?' on':i<W.step?' ok':'')+'"'+(i===W.step?' aria-current="step"':'')+'><b>'+(i<W.step?ic('bcok',12):i+1)+'</b>'+esc(s)+'</span>').join('')+'</div>';
   const an=W._an!==(wide?2:1)?' an':'';W._an=wide?2:1;
   return '<div class="bc-ov"><div class="bc-pn'+an+'" role="dialog" aria-modal="true" aria-labelledby="bcttl" style="--bcw:'+(wide?1080:560)+'px"><div class="bc-hd"><span class="ic" style="background:'+hb+';color:'+hc+'">'+ic(hi,20)+'</span><div style="flex:1;min-width:0"><h2 id="bcttl">'+esc(ht)+'</h2><p>'+esc(hs)+'</p></div>'+
    '<button type="button" class="bc-x" data-act="bcclose" title="Close" aria-label="Close"'+(W.saving?' disabled':'')+'>'+ic('bcx',18)+'</button></div>'+stepper+'<div class="bc-bd">'+body+'</div><div class="bc-ft">'+foot+'</div></div></div>'+
    (W.sub?(W.sub.k==='guest'?guestSub():rowSub()):'')}}
}

/* ---------- Business Trip: every dialog opens as a side panel, not a centre pop-up (the user, 12-12-2026) ----------
   While a Business Trip menu is open, any centred dialog (".ov.c > .md": book / issue / rooms / confirmations / masters /
   pickers) is laid out as a panel from the right, like the trip drawer (bt-sd): full height, body scrolls, actions stay at the bottom. */
{const BTSIDE=r=>/^\/(ess_dinas_(trip_type|route_type|request_type|media|metode_pembayaran|kelas_maskapai|room_type)|ess_expense|ess_hotel(_stars)?|ess_transport_(type|location_type|location|operator)|ess_dinas_dashboard|ess_dinas_purchase_report|ess_dinas_reservation|ess_transport_accommodation|ess_mobil_pool|ess_mobil_pool_request|dinas_target_access|dinas_golden_ticket)$/.test(r)||
  /* Medical (user 12-12-2026): no centre dialogs either */ /^\/(ess_medical_[a-z_]+|ess_kelas_kamar|generate_medical|log_generate_medical|medical_[a-z_]+|module\/med)$/.test(r);
 const st=document.createElement('style');st.textContent=
  '#ov.bt-side .ov.c{justify-content:flex-end;align-items:stretch;padding:0;background:rgba(15,23,42,.35)}'+
  '#ov.bt-side .ov.c>.md{margin:0;height:100%;max-height:none!important;max-width:100%;min-width:min(480px,100%);border-radius:20px 0 0 20px;display:flex!important;flex-direction:column;overflow:auto;animation:btSdIn .22s ease-out}'+
  '#ov.bt-side .ov.c>.md>.mh{overflow:visible!important;flex:none}'+
  '#ov.bt-side .ov.c>.md>.mf{position:sticky;bottom:0;margin-top:auto;z-index:1}'+
  /* pickers (recPick) keep a fixed 360px list: in a full-height panel the list fills it */
  '#ov.bt-side .ov.c>.md>.mh [style*="max-height:360px"]{max-height:calc(100vh - 170px)!important}'+
  '#ov.bt-still .ov.c,#ov.bt-still .ov.c>.md{animation:none!important}'+
  '@media (max-width:560px){#ov.bt-side .ov.c>.md{border-radius:0}}@media (prefers-reduced-motion:reduce){#ov.bt-side .ov.c>.md{animation:none}}';
 document.head.appendChild(st);
 /* Except approve / reject (the user, 12-12-2026): in Business Trip a decision dialog (approve, reject, accept, decline)
    stays a centre pop-up. Medical keeps every dialog as a side panel. */
 const BTMENU=r=>BTSIDE(r)&&!/^\/(ess_medical_[a-z_]+|ess_kelas_kamar|generate_medical|log_generate_medical|medical_[a-z_]+|module\/med)$/.test(r);
 const DECIDE=/\b(approve|approval|reject|accept|decline|setujui|tolak)\b/i;
 const decision=o=>{const md=o.querySelector('.ov.c>.md');if(!md||md.dataset.side)return false;const t=(md.querySelector('#mdt')||{}).textContent||'';
  return DECIDE.test(t)||[...md.querySelectorAll('.mf button')].some(b=>DECIDE.test(b.textContent||''))};
 /* data-side="1" on .md: a panel even with Approve / Reject buttons (Mobil Pool Process, the user 18-12-2026) */
 /* a panel that is already open is only drawn again: without this it slid in again at every choice in a form (16-12-2026) */
 const _rbt=render;render=function(){const o=document.getElementById('ov');if(o){o.classList.toggle('bt-side',!!(S&&BTSIDE(S.v)));o.classList.toggle('bt-still',!!(S&&S.modal&&o.querySelector('.ov.c>.md')))}const r=_rbt.apply(this,arguments);
  const o2=document.getElementById('ov');if(o2&&S&&BTMENU(S.v)&&decision(o2))o2.classList.remove('bt-side');return r};}
