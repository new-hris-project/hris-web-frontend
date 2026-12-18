/* ===== Business Trip · the detail of a trip and all its actions (DinasTripPreview of the old HRIS app; the user, 09-12-2026) =====
   Old app: lib/modules/ess/om_transaction/dinas_reservation/{widgets,dialog,controller} (spec: recruitment-parity/specs/spec-bt-B-detail-actions.md).
   One panel for two screens: Accommodation & Transport (/ess_transport_accommodation, OM: book, issue, rooms, supplier cancellation,
   reschedule, edit) and Business Trip Request (/ess_dinas_reservation, the requester: accept/reject an offer, refund, reschedule,
   edit, cancel and close the trip). API: the old routes through /hris-api/business-trip/ (BusinessTripController). Texts are those of
   the old app. A1 (spec): in the OM screen, Edit Trip and Add Route call the OM routes (PUT dinas_header, POST dinas_destination), not
   the requester routes the old app called by mistake. Rows of both screens use the card of the OM screen (A9: one design). */
{const enc=encodeURIComponent;
 const DT={};
 const me=()=>String((SRV.me||{}).employee_no||'');
 const LEGCITY=new WeakMap();
 const D=r=>DT[r]||(DT[r]={id:null,data:null,om:true,busy:0,err:'',rq:0,coll:{},open:{},tab:'trip',menu:null,raw:''});
 const load=(r,silent)=>{const s=D(r),id=s.id,q=s.rq=s.rq+1;if(!silent)s.busy=1;
  return btApi('GET','trn_dinas_detail?id='+enc(id)).then(j=>{if(q!==s.rq||s.id!==id)return;const raw=JSON.stringify(j);if(silent&&raw===s.raw)return 'same';
    s.raw=raw;s.data=j.data||null;/* Mobil Pool of the trip (233, 18-12-2026): OM only */if(s.data&&window.mpTripRows&&canMenu('/ess_mobil_pool_request'))mpTripRows(id).then(x=>{if(s.id===id){s.pool=x;if(S.v===r&&!S.modal)render()}});(s.data&&s.data.destinations||[]).forEach(l=>(l.transports||[]).forEach(x=>LEGCITY.set(x,{o:l.nama_origin_city,d:l.nama_destination_city})));s.om=!(j.is_office_management===false||j.is_office_management===0);s.err=s.data?'':'Business trip not found'},
   e=>{if(q!==s.rq)return;if(!silent||!s.data)s.err=e.message||'Business trip not found'}).then(x=>{if(q===s.rq){s.busy=0;if(x!=='same'&&S.v===r)render()}})};
 /* the other screen (or the other party) may have changed the trip meanwhile: a screen opened again reloads its trip quietly */
 onRoute(()=>Object.entries(DT).forEach(([r,s])=>{if(r!==S.v)s.stale=1}));
 window.btDetail=(r,id)=>{const s=D(r);if(String(s.id)!==String(id)){Object.assign(s,{id,data:null,err:'',coll:{},open:{},tab:'trip',menu:null,raw:'',stale:0,pool:null});load(r)}
  else if(s.stale&&s.data){s.stale=0;load(r,1)}return view(r)};
 window.btDetailReload=()=>{const r=S.v;if(DT[r]&&DT[r].id)load(r,1)};
 /* every action reloads the detail and, silently, the list (also when it fails: the trip may have changed) */
 const again=r=>{load(r,1);if(window.btReload)window.btReload(r,1)};
 /* every 30 seconds, while no dialog is open (as the old panel) */
 setInterval(()=>{const r=S.v;if((r===BTREQ||r===BTOM)&&DT[r]&&DT[r].id&&!S.modal&&!DT[r].busy&&!document.hidden&&String(xp(r).sel)===String(DT[r].id))load(r,1)},30000);
 const call=async(r,m,p,b)=>{try{return await btApi(m,p,b)}finally{again(r)}};
 const run=(r,m,p,b,okMsg)=>srvWork('Saving…',async()=>{try{const j=await call(r,m,p,b);toast(esc(j.message||okMsg||'Data saved successfully'))}catch(e){btOops(e)}});

 /* ---------- lookups (cached while the screen is open; dinas_types resets on another trip) ---------- */
 let TY=null;const OPS={},HOT={},LOC={};
 const types=()=>TY||(TY=btApi('GET','dinas_types').then(j=>j.data||j,e=>{TY=null;throw e}));
 const ops=t=>OPS[t||'']||(OPS[t||'']=btApi('GET','dinas_operators'+(t?'?kode_transport_type='+enc(t):'')).then(j=>j.data||[],e=>{delete OPS[t||''];throw e}));
 const agents=async()=>(await ops('')).filter(x=>btEmpty(x.kode_transport_type));
 /* the hotels of a city the traveller may book: an employee by nik, a candidate by kode_candidate (as the create wizard 105) */
 const hotels=(c,n,cand)=>{const k=c+'|'+(n||'')+'|'+(cand||'');return HOT[k]||(HOT[k]=btApi('GET','dinas_hotels?kode_kota='+enc(c||'')+(cand?'&kode_candidate='+enc(cand):n?'&nik='+enc(n):'')).then(j=>j.data||[],e=>{delete HOT[k];throw e}))};
 const locs=(c,lt)=>{const k=c+'|'+lt;return LOC[k]||(LOC[k]=btApi('GET','dinas_locations?kode_kota='+enc(c||'')+'&kode_location_type='+enc(lt||'')+'&limit=100').then(j=>j.data||[],e=>{delete LOC[k];throw e}))};
 const cities=async q=>((await btApi('GET','kota?limit=30&text='+enc(q||''))).data||[]).map(x=>[x.kode,x.nama+(x.nama_provinsi?' · '+x.nama_provinsi:'')]);

 /* ---------- the trip ---------- */
 const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
 const golden=t=>(t.approvals||[]).some(a=>+a.revision===+t.revision&&a.action==='approved'&&btYes(a.is_auto));
 const canBook=t=>!btClosed(t)&&!btEmpty(t.approved_final_at);
 const canFinish=t=>btYes(t.ever_approved_final)&&!btYes(t.is_finished)&&!btClosed(t);
 const started=t=>{const d=btDate(t.start_date);return !!d&&today()>=d};
 const canAddRows=t=>!btIsCand(t)||btYes(t.can_add);
 const legOff=l=>!btEmpty(l.canceled_at);
 const routeLabel=t=>{const L=(t.destinations||[]),a=L.filter(l=>!legOff(l)),use=a.length?a:L,c=[];
  use.forEach(l=>[l.nama_origin_city,l.nama_destination_city].forEach(n=>{if(n&&c[c.length-1]!==n)c.push(n)}));return c.length?c.join(' → '):(t.nama_origin_city||'-')};
 const paxCount=t=>(t.passengers||[]).filter(p=>btEmpty(p.canceled_at)).length;
 const initials=n=>{const w=String(n||'').trim().split(/\s+/).filter(Boolean);return w.length?(w[0][0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase():'?'};
 /* rights: OM keys in the OM screen (only with an active OM position), requester keys on the requester's own trip */
 const acc=(r,t)=>{const s=D(r),vf=btCan('ess.view')||btCan('om.view');
  if(r===BTOM){const k=a=>s.om&&btCan('om.'+a);
   return {om:1,work:s.om,book:k('book'),issue:k('issue'),cancel:k('cancel'),cancelRow:k('cancel'),declineChange:k('book'),createRoom:k('create_room'),assignRoom:k('create_room'),
    edit:k('edit')&&!btClosed(t),viewFile:vf,cancelTrip:k('cancel_trip'),closeTrip:k('close_trip')}}
  /* a candidate trip (made in HRIS): its maker answers OM's offers and asks reschedules as on an employee trip (user, 09-12-2026);
     editing, cancelling, refund and finishing it stay with OM, the server refuses them to the requester */
  const own=String(t.created_by)===me(),rq=a=>!btIsCand(t)&&own&&btCan('ess.'+a),rc=a=>own&&btCan('ess.'+a),ed=rq('edit')&&!btClosed(t);
  return {om:0,edit:ed,editRoute:ed,cancelRow:ed||rq('cancel'),confirmOffer:rc('confirm'),requestReschedule:rc('reschedule'),refund:rq('refund'),viewFile:vf,cancelReq:rq('cancel'),finish:rq('finish')}};

 /* ---------- a row (transport / hotel) ---------- */
 const isAir=x=>x.kode_transport_type==='AIRPLANE';
 const whatOf=(x,h)=>h?'hotel':isAir(x)?'flight':'transport';
 const WHAT=h=>h?'Hotel':'Transport';
 const loc=(n,sc,txt)=>!btEmpty(n)?n+(btEmpty(sc)?'':' ('+sc+')'):(btEmpty(txt)?'-':txt);
 /* "Any" airport / station leaves the place empty: show the leg's city instead of "-" (QA 11-12-2026) */
 const anyCity=(x,k)=>{const c=(LEGCITY.get(x)||{})[k];return btEmpty(c)?'':c+' (any)'};
 const org=x=>loc(x.nama_origin_location,x.short_code_origin_location,btEmpty(x.origin_text)?anyCity(x,'o'):x.origin_text),dst=x=>loc(x.nama_destination_location,x.short_code_destination_location,btEmpty(x.destination_text)?anyCity(x,'d'):x.destination_text);
 /* UAT OM 15-12-2026: airports as codes only (CGK → KNO); a rental car has Pick up / Drop off and no Book step: OM issues it at once */
 const apt=(sc,full)=>btEmpty(sc)?full:String(sc);
 const route=x=>isAir(x)?apt(x.short_code_origin_location,org(x))+' → '+apt(x.short_code_destination_location,dst(x)):org(x)+' → '+dst(x);
 const isRent=x=>!!x&&x.kode_transport_type==='RENTAL';
 const DEP=x=>isRent(x)?'Pick up':'Departure',RET=x=>isRent(x)?'Drop off':'Return';
 const direct=x=>isRent(x)&&!booked(x);
 /* a partner hotel (picked from the Hotel master, 15-12-2026): booked by its Guarantee Letter, no answer of the requester, the price follows from the invoice.
    Another hotel is booked with the voucher OM uploads. */
 const partner=x=>btYes(x.hotel_kerja_sama),noPrice=x=>partner(x)&&actPax(x).some(p=>issued(p)&&btEmpty(p.harga));
 const rowTitle=(x,h)=>h?'Hotel · '+(x.nama_hotel||x.hotel_lainnya||'-'):(x.nama_transport_type||'Transport')+' · '+route(x);
 /* the card and the Book form show the route in their own row, so the title of an airplane is only its type */
 const cardTitle=(x,h)=>h?rowTitle(x,h):x.nama_transport_type||(isAir(x)?'Airplane':'Transport');/* the route of a transport is in the From - To line (the user, 16-12-2026) */
 const rowWhen=(x,h)=>h?btD(x.check_in)+' - '+btD(x.check_out):btDTm(x.departure_at)+(btEmpty(x.return_at)?'':' · '+RET(x).toLowerCase()+' '+btDTm(x.return_at));
 /* the schedule the traveller asked for in an open reschedule (falls back to the current one) */
 const newWhen=(x,h)=>{const rs=x.after_issue_request,nv=(rs&&(rs.new_dates||rs.requested_values))||{},v=k=>btEmpty(nv[k])?x[k]:nv[k];
  return h?btD(v('check_in'))+' - '+btD(v('check_out')):btDTm(v('departure_at'))+(btEmpty(v('return_at'))?'':' · '+RET(x).toLowerCase()+' '+btDTm(v('return_at')))};
 const booked=x=>!btEmpty(x.booking_at);
 const needsOffer=x=>['rejected','needs_offer'].includes(x.confirmation_status);
 const note=x=>(x.current_round||{}).confirmation_note||'';
 const actPax=x=>(x.passengers||[]).filter(p=>!p.passenger_removed);
 const issued=p=>!btEmpty(p.issued_at);
 const rowOff=x=>!btEmpty(x.canceled_at)||['canceled','refund'].includes(String(x.status||'').toLowerCase());
 const accepted=x=>['confirmed','legacy_exempt'].includes(x.confirmation_status)||x.confirmation_status==null&&booked(x);
 const bookDenied=x=>{const C=x.capabilities||{};if(booked(x)&&!x.after_issue_request)return C.denial_reason||null;if(C.can_book===false)return C.denial_reason||'This row cannot be booked right now';return null};
 const issueDenied=x=>{const C=x.capabilities||{};if(C.can_issue!==false)return null;if(C.denial_reason)return C.denial_reason;if(x.pending_change)return 'Answer the requested change before issuing';
  if(x.after_issue_request)return 'Finish the reschedule steps first';return ({pending:'Waiting for the requester to accept this booking',rejected:'The requester rejected this booking, re-book it first',needs_offer:'A city changed, re-book this booking first'})[x.confirmation_status]||'This booking cannot be issued yet'};
 /* DinasRowRules.step: what happens next on a row (wait: someone else) */
 const step=(t,l,x,h,A)=>{const w=h?'hotel':'transport',C=x.capabilities||{},cand=btIsCand(t),cl=btClosed(t),W=m=>({wait:1,msg:m}),rs=x.after_issue_request;
  if(btYes(C.can_rebook)&&!cl)return Object.assign({opt:1},W(cand?'Refund completed. Add a new '+w+' to replace it':'Refund completed. The requester adds a new '+w+' in ESS, or add one here'));
  if(rowOff(x)||legOff(l)||cl)return null;
  if(!canBook(t))return W(btReapproval(t)?'Waiting for re-approval, booking is paused':'Waiting for trip approval before booking');
  if(x.booking_cancellation||x.pending_change)return null;
  if(h&&partner(x)){
   if(rs&&rs.status!=='booking')return null;
   if(!rs&&actPax(x).length&&actPax(x).every(issued))return noPrice(x)&&btYes(C.can_set_price)&&A.issue?{k:'price',msg:'Enter the price from the hotel invoice'}:null;
   if(!A.book)return W(C.denial_reason||'Waiting for Office Management to book this hotel');
   const rm=x.rooms||[];if(!rm.length)return {k:'rooms',msg:'Create the rooms before sending the Guarantee Letter'};if(rm.some(z=>btEmpty(z.kode_room_type)))return {k:'rooms',msg:'Set a room type on every room before sending the Guarantee Letter'};
   if(!btYes(C.can_send_gl)&&!btYes(C.can_resend_gl))return W(C.denial_reason||'This hotel cannot be booked right now');
   return {k:'gl',resch:rs?1:0,msg:rs?'Send the Guarantee Letter with the new dates':'Send the Guarantee Letter to the hotel'}}
  if(btYes(C.can_confirm)&&(x.confirmation_status==='pending'||rs&&rs.status==='waiting_confirmation'))
   return A.confirmOffer?{k:'confirm',msg:'Accept or reject the offer from Office Management'}:W('Waiting for the requester to accept this booking');
  if(rs){const bd=bookDenied(x);
   if(rs.status==='booking'){if(!A.book)return W(C.denial_reason||'Waiting for Office Management to book the new schedule');if(bd)return W(bd);return {k:'book',resch:1,msg:'Book the new schedule'}}
   if(rs.status==='waiting_confirmation')return W('Waiting for the requester to accept the new schedule');
   if(rs.status==='issuing'){const done=(rs.replaced_passengers||[]).map(String),pend=actPax(x).filter(p=>!done.includes(String(p.id)));if(!pend.length)return null;
    if(!A.issue)return W(C.denial_reason||'Waiting for Office Management to issue the replacement');
    return {k:'issue',p:pend[0],repl:1,msg:'Issue the replacement for '+pend[0].nama+(pend.length>1?' (then '+(pend.length-1)+' more passenger'+(pend.length>2?'s':'')+')':'')}}
   return null}
  if(direct(x)&&!A.issue)return W(C.denial_reason||'Waiting for Office Management to issue this rental car');
  if(!direct(x)&&(!booked(x)||needsOffer(x))){const bd=bookDenied(x);
   if(!A.book)return W(C.denial_reason||'Waiting for Office Management to book this '+w);if(bd)return W(bd);
   if(h){const rm=x.rooms||[];if(!rm.length)return {k:'rooms',msg:'Create the rooms before booking'};if(rm.some(z=>btEmpty(z.kode_room_type)))return {k:'rooms',msg:'Set a room type on every room before booking'};
    if(partner(x)&&btEmpty(x.no_gl))return {k:'rooms',msg:'GL number not created yet, edit a room and save again'}}
   return {k:'book',msg:x.confirmation_status==='rejected'?'The requester rejected this offer'+(note(x)?' ('+note(x)+')':'')+', book a new one':'Book this '+w}}
  const pend=actPax(x).filter(p=>!issued(p));if(!pend.length)return null;
  const den=issueDenied(x);if(den)return W(den);
  if(!A.issue)return W('Waiting for Office Management to issue this '+w);
  return {k:'issue',p:pend[0],msg:'Issue the '+(h?'booking':isRent(x)?'rental car':'ticket')+' for '+pend[0].nama+(pend.length>1?' (then '+(pend.length-1)+' more passenger'+(pend.length>2?'s':'')+')':'')}};
 const rowState=(t,x)=>{const who='requester';
  if(!btEmpty(x.canceled_at)||String(x.status).toLowerCase()==='canceled')return ['Canceled','grey'];if(String(x.status).toLowerCase()==='refund')return ['Refunded','grey'];
  if(x.booking_cancellation)return ['Cancellation pending','red'];if(x.pending_change)return ['Change requested','amber'];if(x.after_issue_request)return ['Reschedule','amber'];
  if(!partner(x)&&x.confirmation_status==='needs_offer')return ['City changed · book again','red'];if(!partner(x)&&x.confirmation_status==='rejected')return ['Rejected · book again','red'];
  if(direct(x))return canBook(t)?['Ready to issue','blue']:['Not issued','grey'];
  if(partner(x)&&booked(x))return actPax(x).some(p=>!issued(p))?['Guarantee Letter to send','blue']:noPrice(x)?['GL sent · price pending','amber']:['Issued','green'];
  if(!booked(x))return ['Needs booking','blue'];if(x.confirmation_status==='pending')return ['Waiting for '+who,'amber'];
  if(actPax(x).some(p=>!issued(p)))return ['Ready to issue','blue'];return ['Issued','green']};
 const CONF={pending:'Waiting acceptance',confirmed:'Accepted',rejected:'Rejected, needs new offer',needs_offer:'City changed, needs new offer'};
 /* the label of a row in the booking progress (DinasBookingSummary) */
 const sumLabel=x=>{const st=String(x.status||'').toLowerCase();
  if(!btEmpty(x.canceled_at)||st==='canceled'||st==='refund')return booked(x)?'Canceled / refund: review booking':'Canceled';
  if(x.booking_cancellation)return 'Supplier cancellation pending';if(x.pending_change)return 'Change requested';if(st==='reschedule')return 'Reschedule';
  if(st==='issued'||actPax(x).length&&actPax(x).every(issued))return 'Issued';if(needsOffer(x))return 'Needs new offer';
  if(booked(x))return x.confirmation_status==='pending'?'Booked, waiting acceptance':x.confirmation_status==='confirmed'?'Accepted, awaiting issue':'Booked';return isRent(x)?'Not issued':'Not booked'};
 const summary=rows=>{if(!rows.length)return 'None requested';const c={};rows.forEach(x=>{const k=sumLabel(x);c[k]=(c[k]||0)+1});return Object.keys(c).map(k=>c[k]+' '+k).join(' · ')};
 const allRows=(t,h)=>(t.destinations||[]).flatMap(l=>(h?l.hotels:l.transports)||[]);
 /* find a row of the open trip: key "h|rowId" */
 const find=(r,key)=>{const t=D(r).data;if(!t)return null;const [h,id]=String(key).split('|');
  for(const l of t.destinations||[])for(const x of ((+h?l.hotels:l.transports)||[]))if(String(x.id)===String(id))return {t,l,x,h:+h===1};return null};

 /* ---------- look ---------- */
 {const s=document.createElement('style');s.textContent=
  '.btd{display:flex;flex-direction:column;gap:12px}.btd-c{background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:16px}'+
  '.btd-h{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.btd-av{width:44px;height:44px;border-radius:50%;background:#EFF5FF;color:#1D4ED8;display:grid;place-items:center;font-weight:700;flex:none}'+
  '.btd-h .tt{font-size:16px;font-weight:700;color:#0F172A}.btd-h .sb{font-size:12.5px;color:#64748B;margin-top:4px;line-height:1.5}.btd-acts{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}'+
  '.btd-ban{background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.6}'+
  '.btd-note{display:flex;gap:8px;align-items:flex-start;border:1px solid;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.5}'+
  '.btd-todo .it{display:flex;gap:10px;align-items:center;border:1px solid;border-radius:12px;padding:10px 12px;margin-top:8px}.btd-todo .it .tx{flex:1;min-width:0}.btd-todo .it b{display:block;font-size:13px}.btd-todo .it span{font-size:12px;color:#475569}'+
  '.btd-tl{position:relative;padding-left:40px}.btd-tl:before{content:"";position:absolute;left:15px;top:8px;bottom:8px;width:2px;background:#E2E8F0}.btd-leg{position:relative;margin-bottom:12px}'+
  '.btd-leg .btx-n{position:absolute;left:-40px;top:12px;width:30px;height:30px;border-radius:50%;background:#2563EB;color:#fff;display:grid;place-items:center;font-size:12.5px;font-weight:700}.btd-leg.off .btx-n{background:#94A3B8}'+
  '.btd-lh{all:unset;box-sizing:border-box;display:flex;width:100%;gap:8px;align-items:center;cursor:pointer}.btd-lh[aria-disabled=true]{cursor:default}.btd-lh .rt{font-size:14.5px;font-weight:700;color:#0F172A}.btd-lh:focus-visible{outline:2px solid #2563EB;border-radius:6px}'+
  '.btx-rq{padding-left:50px}.btx-rq .btd-req{max-width:none}@media(max-width:1100px){.btx-rq{padding-left:0}}'+
  '.btx-row{border:1px solid #DCE1EA;border-radius:14px;padding:12px;margin-top:10px;background:#fff}.btx-row .btx-top{display:flex;gap:10px;align-items:flex-start}.btx-row .ico{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;flex:none}'+
  '.btx-row .rt{font-size:13.5px;font-weight:700;color:#0F172A;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.btd-kv{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12px;color:#475569;margin-top:6px}.btd-kv b{color:#0F172A;font-weight:600}'+
  '.btd-sec{border-top:1px solid #EEF2F7;margin-top:10px;padding-top:8px}.btd-sec h5{font-size:11.5px;font-weight:700;color:#64748B;margin:0 0 6px;text-transform:uppercase;letter-spacing:.03em}'+
  '.btd-sec table{width:100%;border-collapse:collapse;font-size:12px}.btd-sec th{text-align:left;color:#64748B;font-weight:600;padding:4px 6px;border-bottom:1px solid #EEF2F7;white-space:nowrap}.btd-sec td{padding:6px;border-bottom:1px solid #F5F7FA;vertical-align:top}'+
  '.btd-trk{display:flex;gap:14px;flex-wrap:wrap;background:#F8FAFC;border-radius:10px;padding:8px 10px;margin-top:10px;font-size:11.5px}.btd-trk span{display:inline-flex;gap:5px;align-items:center}'+
  '.btd-trk i{width:12px;height:12px;border-radius:50%;display:inline-block;border:2px solid #CBD5E1}.btd-trk .k-ok{color:#166534}.btd-trk .k-ok i{background:#16A34A;border-color:#16A34A}.btd-trk .k-cur{color:#1D4ED8;font-weight:600}.btd-trk .k-cur i{border-color:#2563EB;background:radial-gradient(#2563EB 35%,#fff 40%)}.btd-trk .k-no{color:#94A3B8}'+
  '.btd-add{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:8px;font-size:12px;color:#64748B}.btd-file{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;gap:6px;align-items:center;font-size:12px;color:#1E293B;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:5px 10px;max-width:100%}'+
  '.btd-file:hover{border-color:#93C5FD;background:#EFF6FF;color:#1D4ED8}.btd-file:focus-visible{outline:2px solid #2563EB;outline-offset:1px}.btd-file svg{color:#64748B;flex:none}.btd-file span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '.btd-fg{margin-top:10px}.btd-fg .fh{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px}.btd-fg .fh i{width:6px;height:6px;border-radius:50%;background:var(--d,#2563EB)}'+
  '.btd-fg .fh em{font-style:normal;font-weight:500;text-transform:none;letter-spacing:0;color:#94A3B8}.btd-fg .fl{display:flex;flex-wrap:wrap;gap:6px}.btd-fg.old .btd-file{opacity:.75}'+
  '.btd-req{--t:#B45309;--b:#FEF3C7;display:block;width:100%;box-sizing:border-box;border:1px solid #E2E8F0;border-left:3px solid var(--t);background:#fff;border-radius:10px;margin-top:10px;font-size:12.5px;color:#334155;line-height:1.5}'+
  '.btd-req.k-blue{--t:#2563EB;--b:#EFF6FF}.btd-req.k-red{--t:#DC2626;--b:#FEF2F2}'+
  '.btd-req .h{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid #F1F5F9}.btd-req .h .i{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;background:var(--b);color:var(--t);flex:none}'+
  '.btd-req .h b{font-weight:650;color:#0F172A;font-size:13px}.btd-req .h .c{margin-left:auto;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--b);color:var(--t);white-space:nowrap}'+
  '.btd-req .rb{display:block;padding:8px 12px 10px}.btd-req .cg{display:grid;grid-template-columns:auto auto auto;justify-content:start;gap:3px 18px;font-size:12px;white-space:nowrap}.btd-req .cg .th{color:#64748B;font-weight:600;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;padding-bottom:2px}'+
  '.btd-req .cg .l{color:#64748B}.btd-req .cg .o{color:#475569}.btd-req .cg .o.x{color:#94A3B8;text-decoration:line-through}.btd-req .cg .n{color:#0F172A;font-weight:600}.btd-req .cg .s{color:#94A3B8;font-style:italic}'+
  '.btd-req ul{margin:0;padding-left:18px}.btd-req .why{margin-top:8px;background:#F8FAFC;border-radius:8px;padding:6px 10px}.btd-req .why span{display:block;font-size:10.5px;color:#64748B;font-weight:600;text-transform:uppercase;letter-spacing:.04em}'+
  '.btd-req .kv{margin-top:8px;display:flex;gap:6px;font-size:12px}.btd-req .kv span{color:#64748B}.btd-req .kv b{color:#0F172A}'+
  '.btd-req .nt{margin-top:8px;font-size:11.5px;color:#64748B;display:flex;gap:6px;align-items:flex-start}.btd-req .nt svg{flex:none;margin-top:1px}'+
  '.btd-req .ac{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}'+
  '.btd-kvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 16px}.btd-kvg span{display:block;font-size:11.5px;color:#64748B}.btd-kvg b{font-size:13px;color:#0F172A;font-weight:600;word-break:break-word}'+
  '.btx-act{display:flex;gap:6px;align-items:center;flex:none}'+
  /* narrow screens: the buttons of a row go under its text, smaller queue cards, a slimmer timeline */
  '@media(max-width:1100px){.btx-row .btx-top{flex-wrap:wrap}.btx-row .btx-top>div:nth-child(2){flex:1 1 calc(100% - 60px)!important}.btx-act{width:100%;justify-content:flex-end}'+
  '.btd-tl{padding-left:30px}.btd-tl:before{left:11px}.btd-leg .btx-n{left:-30px;width:24px;height:24px;font-size:11.5px}.btd-c{padding:12px}.btx-row{padding:10px}'+
  '.bt-q{flex:1 0 140px;padding:8px 10px;gap:8px}.bt-q .i{width:32px;height:32px;border-radius:9px}.bt-q .i svg{width:16px;height:16px}.bt-q .n{font-size:18px}.bt-q .l{font-size:12px;margin-top:2px}.bt-q .h{display:none!important}'+
  '.btd-acts{margin-left:0;width:100%}.btd-h .tt{font-size:15px}.btd-todo .it{flex-wrap:wrap}}'+
  '.btd-ct{font-size:13px;font-weight:700;color:#0F172A;margin:0 0 10px;display:flex;gap:8px;align-items:center}.btd-ap{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;padding:6px 0;border-top:1px solid #F1F5F9}';
  s.textContent+=
  /* redesign (the user, 16-12-2026): a booking is a card that opens and closes; open it shows its steps, what to do now, then its data */
  '.btv-hd{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}.btv-hd .x{flex:1 1 min(340px,calc(100% - 60px));min-width:0}.btv-hd .tt{font-size:17px;font-weight:700;color:#0F172A;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.btv-hd .ac{display:flex;gap:6px;flex-wrap:wrap;min-width:0}'+
  '.btv-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px 18px}.btv-g span{display:block;font-size:11.5px;color:#64748B;margin-bottom:1px}.btv-g b{display:block;font-size:12.5px;font-weight:600;color:#0F172A;line-height:1.45;overflow-wrap:anywhere}.btv-hd+.btv-g{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:14px;padding-top:12px;border-top:1px solid #EEF2F7}'+
  '.btv-nx{border:1px solid #BFD3FE;background:#EFF5FF;border-radius:14px;padding:12px 14px}.btv-nx.q{border-color:#E2E8F0;background:#fff;color:#475569;font-size:12.5px;display:flex;gap:8px;align-items:center}.btv-nx>b{font-size:13px;color:#0F172A}.btv-nx .mut{display:block;font-size:12px;margin-top:6px}'+
  '.btv-nx button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%;margin-top:8px;background:#fff;border:1px solid #DCE1EA;border-radius:10px;padding:9px 12px}.btv-nx button:hover{border-color:#2563EB}.btv-nx button:focus-visible{outline:2px solid #2563EB}.btv-nx button>span{flex:1;min-width:0;font-size:13px;font-weight:600;color:#0F172A}.btv-nx button small{display:block;font-size:12px;font-weight:400;color:#64748B}.btv-nx button em{font-style:normal;font-size:12px;font-weight:700;color:#1D4ED8;white-space:nowrap}'+
  '.btv-lh{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.btv-lh .btd-lh{flex:1;width:auto;min-width:200px}.btv-lh .ad{display:flex;gap:6px;flex:none}.btv-no{font-size:12.5px;color:#64748B;margin:10px 0 0}'+
  '.btv-row{scroll-margin-top:72px;border:1px solid #DCE1EA;border-radius:14px;margin-top:10px;background:#fff}.btv-row.me{border-color:#93B4FB;box-shadow:0 0 0 1px #93B4FB}.btv-row.bad{border-color:#FECACA}.btv-row.off{opacity:.7}.btv-row.hit{animation:btvhit 1.6s ease-out}@keyframes btvhit{0%,40%{box-shadow:0 0 0 4px rgba(37,99,235,.35)}100%{box-shadow:0 0 0 0 rgba(37,99,235,0)}}@media(prefers-reduced-motion:reduce){.btv-row.hit{animation:none}}'+
  '.btv-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 14px}.btv-top .btx-act{width:auto;margin-left:auto}.btd-file{max-width:100%;min-width:0}.btd-file svg{flex:none}.btd-file span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.btd-fg,.btd-fg .fl{min-width:0;max-width:100%}.btv-h{all:unset;box-sizing:border-box;cursor:pointer;flex:1 1 min(290px,100%);min-width:0;display:flex;gap:12px;align-items:center}.btv-h:focus-visible{outline:2px solid #2563EB;outline-offset:4px;border-radius:8px}.btv-h .ico{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;flex:none}.btv-h .tx{flex:1;min-width:0}'+
  '.btv-h .t{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px;font-weight:700;color:#0F172A}.btv-h .l{display:block;font-size:12.5px;color:#334155;margin-top:3px;line-height:1.45}.btv-h .l em{font-style:normal;color:#64748B}.btv-ch{color:#64748B;display:inline-flex;transition:transform .15s}.btv-ch.o{transform:rotate(180deg)}'+
  '.btv-bd{border-top:1px solid #EEF2F7;padding:14px}.btv-bd>*+*{margin-top:14px}'+
  '.btv-st{list-style:none;margin:0;padding:0;display:flex}.btv-st li{flex:1;min-width:0;position:relative;text-align:center;font-size:12px;color:#64748B;padding-top:30px;line-height:1.35}.btv-st li i{position:absolute;left:50%;top:0;margin-left:-12px;width:24px;height:24px;box-sizing:border-box;border-radius:50%;border:2px solid #CBD5E1;background:#fff;display:grid;place-items:center;font-style:normal;font-size:11.5px;font-weight:700;color:#64748B;z-index:1}'+
  '.btv-st li:before{content:"";position:absolute;top:11px;left:-50%;width:100%;height:2px;background:#E2E8F0}.btv-st li:first-child:before{display:none}.btv-st li.ok{color:#166534}.btv-st li.ok i{background:#16A34A;border-color:#16A34A;color:#fff}.btv-st li.ok:before,.btv-st li.cur:before{background:#16A34A}.btv-st li.cur{color:#1D4ED8;font-weight:700}.btv-st li.cur i{border-color:#2563EB;background:#2563EB;color:#fff}.btv-st li.cur.w{color:#92400E}.btv-st li.cur.w i{border-color:#D97706;background:#D97706}'+
  '.btv-now{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-radius:12px;padding:12px 14px;background:var(--nb);color:#0F172A}.btv-now .m{flex:1;min-width:180px;font-size:13px;font-weight:600;line-height:1.45}.btv-now .m small{display:block;font-size:11.5px;font-weight:700;color:var(--nc);margin-bottom:1px}.btv-now .b{display:flex;gap:6px}'+
  '.btv-s h5{font-size:12.5px;font-weight:700;color:#0F172A;margin:0 0 8px}.btv-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}@media(max-width:1180px){.btv-two{grid-template-columns:1fr}}.btv-two .btv-g{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}'+
  '.btv-s table{width:100%;border-collapse:collapse;font-size:12.5px}.btv-s th{text-align:left;color:#64748B;font-weight:600;padding:6px 8px;white-space:nowrap}.btv-s td{padding:8px;border-top:1px solid #F1F5F9;vertical-align:middle}'+
  '.btv-p{border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px}.btv-p+.btv-p{margin-top:8px}.btv-p .n{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;font-weight:700;color:#0F172A}.btv-p .n .sp{flex:1}.btv-p .btv-g{margin-top:8px}.btv-p .btd-file{font-weight:500}.btv-car{background:#F8FAFC;border-radius:10px;padding:10px 12px;margin:0 0 8px}.btv-p .btv-car{margin:10px 0 0}'+
  '.btv-mb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;gap:4px;align-items:center;height:32px;padding:0 8px 0 11px;border:1px solid #DCE1EA;border-radius:9px;font-size:12.5px;font-weight:600;color:#334155;background:#fff}.btv-mb:hover{background:#F8FAFC}.btv-mb:focus-visible{outline:2px solid #2563EB}'+
  '@media(max-width:640px){.btv-st{display:block}.btv-st li{display:flex;gap:8px;align-items:center;text-align:left;padding:0 0 8px}.btv-st li i{position:static;margin:0;flex:none}.btv-st li:before{display:none}}';
  document.head.appendChild(s)}
 const nt=(tone,icon,txt)=>{const c=BTTONE[tone];return '<div class="btd-note" style="color:'+c[0]+';background:'+c[1]+';border-color:'+c[2]+'">'+ic(icon,16)+'<span>'+txt+'</span></div>'};
 const kv=a=>'<div class="btd-kv">'+a.filter(z=>z&&!btEmpty(z[1])).map(([k,v])=>'<span>'+esc(k)+': <b>'+esc(v)+'</b></span>').join('')+'</div>';
 /* label above value; empty values are left out */
 const gv=a=>'<div class="btv-g">'+a.filter(z=>z&&!btEmpty(z[1])).map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>';
 const menu=(r,key,items)=>{items=items.filter(Boolean);if(!items.length)return '';const s=D(r),open=s.menu===key;
  return '<span class="bt-menu"><button type="button" class="btv-mb" data-act="btdm" data-id="'+esc(key)+'" aria-haspopup="menu" aria-expanded="'+open+'" aria-label="More actions">More'+ic('chevD',14)+'</button>'+
   (open?'<div role="menu">'+items.map(([l,act,id,d,dis,tip])=>'<button type="button" role="menuitem" data-act="'+act+'" data-id="'+esc(id)+'"'+(d?' class="d"':'')+(dis?' disabled':'')+(tip?' title="'+esc(tip)+'"':'')+'>'+esc(l)+'</button>').join('')+'</div>':'')+'</span>'};
 ACT.btdm=k=>{const s=D(S.v);s.menu=s.menu===k?null:k;render()};
 /* a click anywhere else closes the menu of a row */
 document.addEventListener('click',e=>{const s=DT[S.v];if(s&&s.menu&&!e.target.closest('.bt-menu')){s.menu=null;setTimeout(render,0)}},true);
 /* the menu of a passenger sits in a table that scrolls sideways, which cut it off (it looked as if the button did nothing, UAT 16-12-2026):
    place the open menu over the page, under its button (above it when there is no room), and keep it there while something scrolls */
 const placeMenu=()=>{const m=document.querySelector('.bt-menu>div');if(!m)return;const b=m.previousElementSibling.getBoundingClientRect();
  m.style.cssText='position:fixed;left:0;top:0;right:auto;width:max-content;max-width:320px;z-index:60;text-align:left';
  const q=m.getBoundingClientRect(),k=q.width/m.offsetWidth||1,y=b.bottom+4+q.height>window.innerHeight?Math.max(4,b.top-4-q.height):b.bottom+4;
  m.style.left=(Math.max(4,b.right-q.width)-q.left)/k+'px';m.style.top=(y-q.top)/k+'px'};
 {const _r=render;render=function(){const o=_r.apply(this,arguments);placeMenu();return o}}
 document.addEventListener('scroll',()=>{const s=DT[S.v];if(s&&s.menu)placeMenu()},true);

 /* ---------- the panel ---------- */
 const view=r=>{const s=D(r),t=s.data;
  if(!t)return '<div class="bt-none">'+(s.err?'<div>'+esc(s.err)+'</div>':'<div role="status">Loading…</div>')+'</div>';
  t._golden=golden(t);const A=acc(r,t),om=r===BTOM;
  let h='<div class="btd" aria-busy="'+(s.busy?'true':'false')+'">'+header(r,t,A)+banner(t);
  if(om){h+=pause(t,A,s)+todo(r,t,A)+allBar(t,s)+((t.destinations||[]).map(l=>leg(r,t,l,A)).join('')||'<div class="btd-c mut">No routes</div>')}
  else{h+=progress(t)+recTabs(s.tab,[['trip','Trip'],['pax','Passengers'],['rows','Transport & Hotel'+(()=>{const n=allRows(t,0).concat(allRows(t,1)).filter(x=>!rowOff(x)&&sumLabel(x)!=='Issued').length;return n?' ('+n+')':''})()]],'btdtab');
   h+=s.tab==='pax'?paxCard(r,t,A):s.tab==='rows'?allBar(t,s)+'<div class="btd-c">'+((t.destinations||[]).map(l=>leg(r,t,l,A)).join('<hr style="border:0;border-top:1px solid #EEF2F7;margin:14px 0">')||'<div class="mut">No routes</div>')+'</div>':tripCards(r,t,A)}
  if(om||s.tab==='trip')h+=window.mpTripCard?mpTripCard(s.pool):'';
  return h+'</div>'};
 /* above the bookings: their number, and all open / all closed */
 const allBar=(t,s)=>{const n=allRows(t,0).length+allRows(t,1).length;if(n<2)return '';return '<div style="display:flex;gap:6px;align-items:center;margin:2px 2px -4px"><b style="flex:1;font-size:13px;color:#0F172A">Bookings · '+n+'</b>'+B('Open all','btdall',{sm:1,id:1})+B('Close all','btdall',{sm:1,id:0})+'</div>'};
 ACT.btdtab=k=>{D(S.v).tab=k;render()};
 const header=(r,t,A)=>{const om=r===BTOM,stx=btStatusText(t),re=btReapproval(t),n=paxCount(t);
  const dates=btD(t.start_date)+' – '+btD(t.end_date)+(btYes(t.end_date_estimated)?' (estimated)':'');
  const acts=[];
  if(A.edit)acts.push(B('Edit Trip','btdhed',{sm:1,i:'edit'}));
  if(!om&&A.cancelReq&&!btClosed(t))acts.push(B('Cancel Trip','btdrcx',{sm:1,d:1}));
  if(!om&&A.finish&&canFinish(t))acts.push(started(t)?B('Close Trip','btdfin',{sm:1,i:'flag'}):'<span title="'+esc('Can be closed from '+btD(t.start_date))+'">'+B('Close Trip','btdfin',{sm:1,i:'flag',dis:1})+'</span>');
  if(om&&A.cancelTrip&&!btClosed(t)&&btIsCand(t)&&!btYes(t.is_finished))acts.push(B('Cancel Trip','btdccx',{sm:1,d:1}));
  /* Close Trip: Office Management closes every trip in HRIS (employee, guest, candidate); the mobile app has no Finish trip (user, 12-12-2026) */
  if(om&&A.closeTrip&&canFinish(t))acts.push(started(t)?B('Close Trip','btdfin',{sm:1,i:'flag'}):'<span title="'+esc('Can be closed from '+btD(t.start_date))+'">'+B('Close Trip','btdfin',{sm:1,i:'flag',dis:1})+'</span>');
  if(om)acts.push(B('Trip details','btddet',{sm:1,i:'info'}));
  const name=btIsCand(t)?(t.candidate||{}).nama:t.nama_employee;
  return '<div class="btd-c"><div class="btv-hd"><div class="btd-av" aria-hidden="true">'+esc(initials(name))+'</div><div class="x"><div class="tt">'+esc(btTraveller(t))+btStatusChip(stx)+
   (re?(om?btPill('Waiting re-approval','amber'):'<span title="Waiting for re-approval after the requester changed it" style="color:#D97706;display:inline-flex">'+ic('replay',16)+'</span>'):'')+'</div>'+
   (btEmpty(t.purpose)?'':'<div class="mut small" style="margin-top:3px">'+esc(t.purpose)+'</div>')+'</div><div class="ac">'+acts.join('')+'</div></div>'+
   gv([['Trip no.',t.id],['Route',routeLabel(t)],['Travel dates',dates],['Passengers',String(n)],['Requested by',t.nama_requester]])+'</div>'};
 const banner=t=>{const a=[];if(t.status==='Rejected')a.push('Rejected '+btDTm(t.rejected_at)+' by '+(t.nama_rejected_by||'-')+': '+(t.rejected_reason||'-'));
  if(t.status==='Canceled')a.push('Canceled '+btDTm(t.canceled_at)+' by '+(t.nama_canceled_by||'-')+': '+(t.canceled_reason||'-'));
  const dr=(t.cancellation||{}).om_denied_reason;if(dr)a.push('Trip cancellation not possible: '+dr);
  return a.length?'<div class="btd-ban" role="note">'+a.map(esc).join('<br>')+'</div>':''};
 const pause=(t,A,s)=>{if(btClosed(t))return '';const a=[];
  if(!canBook(t))a.push(nt('amber','hour',esc(btReapproval(t)?'Waiting for re-approval after the requester changed the trip: booking is paused.':'Waiting for trip approval: booking is paused.')));
  if(!s.om)a.push(nt('amber','lock','View only. Booking and issuing need an active Office Management position (OM Officer / OM Clerk) in the organization structure.'));
  else if(!A.book&&!A.issue)a.push(nt('amber','lock','View only. Ask an admin for the Book / Issue access of Accommodation &amp; Transport.'));return a.join('')};
 const progress=t=>{const tr=allRows(t,0),ho=allRows(t,1);if(!canBook(t)&&!tr.concat(ho).some(booked))return '';
  const n=t.status==='Finished'?'':btClosed(t)?'Trip closed. OM must check any remaining supplier bookings.':!canBook(t)?'Waiting for trip approval, booking is paused.':'';
  return '<div class="btd-c" style="padding:12px 16px"><div class="btd-ct" style="margin:0">'+ic('ticket',16)+'Booking progress</div>'+kv([['Transport',summary(tr)],['Hotel',summary(ho)]])+(n?'<div class="mut small" style="margin-top:4px">'+esc(n)+'</div>':'')+'</div>'};
 /* the price of a partner hotel comes with its invoice: before the check-out day it is not work for today */
 const early=(x,st)=>!!st&&st.k==='price'&&btYmd(new Date())<ymdOf(x.check_out);
 /* what OM has to do on this trip: one line for each booking; a click opens its card, where the button is (one button for one action) */
 const todo=(r,t,A)=>{const items=[];let waiting=0,all=0;
  (t.destinations||[]).forEach(l=>[[0,l.transports],[1,l.hotels]].forEach(([h,rows])=>(rows||[]).forEach(x=>{if(!rowOff(x))all++;const open=!btClosed(t)&&!rowOff(x),rs=x.after_issue_request,C=x.capabilities||{};
   let m='';if(open&&x.pending_change&&A.declineChange)m='Answer the change the requester asked for';else if(x.booking_cancellation&&A.cancel&&btYes(C.can_complete_booking_cancellation))m='Complete the cancellation with the supplier';else if(open&&rs&&rs.status==='waiting_om'&&A.book)m='Process the reschedule: check the new schedule with the supplier';
   const st=m?{msg:m}:step(t,l,x,!!h,A);if(!st){if(open&&(x.booking_cancellation||x.pending_change||rs))waiting++;return}if(st.wait){if(!st.opt)waiting++;return}/* opt: a refunded booking may be replaced, nobody has to */if(early(x,st))return;items.push({x,h:!!h,st})})));
  const w=waiting?waiting+(waiting===1?' booking is':' bookings are')+' waiting for someone else. Each flight and hotel is answered on its own: a rejected one does not reopen the accepted ones.':'';
  if(!items.length)return !all||btClosed(t)?'':'<div class="btv-nx q">'+ic(waiting?'hour':'taskok',16)+'<span>'+esc('Nothing for you to do on this trip right now. '+(w||(canFinish(t)?started(t)?'Close the trip when the traveller is back.':'The trip can be closed from '+btD(t.start_date)+'.':'')))+'</span></div>';
  return '<div class="btv-nx"><b>'+esc(items.length===1?'Your next step':'Your next steps · '+items.length)+'</b>'+items.map(({x,h,st})=>'<button type="button" data-act="btdgo" data-id="'+esc((h?1:0)+'|'+x.id)+'">'+ic(h?'bed':isAir(x)?'plane':'car',18)+'<span>'+esc(st.msg)+'<small>'+esc(rowTitle(x,h)+' · '+(st.resch?'new schedule '+newWhen(x,h):rowWhen(x,h)))+'</small></span><em>Show ›</em></button>').join('')+
   (w?'<span class="mut">'+esc(w)+'</span>':'')+'</div>'};
 ACT.btdgo=key=>{const s=D(S.v),f=find(S.v,key);if(!f)return;s.open[key]=1;s.coll[f.l.id]=false;render();const e=document.querySelector('.btv-row[data-row="'+key+'"]');if(e){e.scrollIntoView({block:e.offsetHeight>innerHeight-180?'start':'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});e.classList.add('hit')}};
 /* open or close one booking (id "key|1" / "key|0"), or every booking of the trip */
 ACT.btdopen=id=>{const i=String(id).lastIndexOf('|');D(S.v).open[id.slice(0,i)]=+id.slice(i+1);render()};
 ACT.btdall=v=>{const s=D(S.v);(s.data&&s.data.destinations||[]).forEach(l=>{if(+v)s.coll[l.id]=false;(l.transports||[]).forEach(x=>{s.open['0|'+x.id]=+v});(l.hotels||[]).forEach(x=>{s.open['1|'+x.id]=+v})});render()};
 ACT.btdreal=key=>{const f=find(S.v,key);if(f&&window.btRealFor)window.btRealFor(f.h?'hotel':'transport',f.t.id)};

 /* ---------- a route with its rows ---------- */
 const leg=(r,t,l,A)=>{const s=D(r),om=r===BTOM,off=legOff(l),many=(t.destinations||[]).length>1,shut=many&&s.coll[l.id],key=String(l.id);
  const canAdd=A.edit&&!btClosed(t)&&!off&&canAddRows(t);
  const dates=btD(l.departure_date)+(btEmpty(l.return_date)?'':' - '+btD(l.return_date));
  const lmenu=!om&&A.editRoute&&!btClosed(t)&&!off?menu(r,'L'+l.id,[['Edit Route','btdled',key],['Cancel Route','btdlcx',key,1]]):'';
  const tr_=l.transports||[],ho_=l.hotels||[],noT=t.allow_ticket===0&&!tr_.length,noH=t.allow_hotel===0&&!ho_.length;
  const add=canAdd&&!shut?'<span class="ad">'+(noT?'':B('+ Add Transport','btdaddt',{sm:1,id:key}))+(noH?'':B('+ Add Hotel','btdaddh',{sm:1,id:key}))+'</span>':'';
  const head='<div class="btv-lh"><button type="button" class="btd-lh" '+(many?'data-act="btdcol" data-id="'+key+'" aria-expanded="'+!shut+'" title="'+(shut?'Expand route':'Collapse route')+'"':'aria-disabled="true" tabindex="-1"')+'>'+
   '<span style="flex:1;min-width:0"><span class="rt">'+esc((om&&!many?'':'Route '+l.seq+': ')+(l.nama_origin_city||l.origin_city||'-')+' → '+(l.nama_destination_city||l.destination_city||'-'))+'</span>'+
   '<span class="mut small" style="display:block;margin-top:2px">'+esc(dates)+(off?' '+btStatusChip('Canceled')+(l.canceled_reason?' '+esc(l.canceled_reason):''):'')+'</span></span>'+(many?'<span class="mut">'+ic(shut?'chevD':'chevU',16)+'</span>':'')+'</button>'+add+lmenu+'</div>';
  let body='';
  if(shut){const tr=l.transports||[],ho=l.hotels||[];body='<p class="mut small" style="margin:8px 0 0">'+esc(tr.length||ho.length?'Transport: '+summary(tr)+'  |  Hotel: '+summary(ho):'No transport or hotel on this route')+'</p>'}
  else{const none=[!tr_.length&&!noT?'transport':'',!ho_.length&&!noH?'hotel':''].filter(Boolean);
   body=tr_.map(x=>rowCard(r,t,l,x,false,A)).join('')+ho_.map(x=>rowCard(r,t,l,x,true,A)).join('')+(none.length?'<p class="btv-no">'+esc('No '+none.join(' or ')+' requested for this route')+'</p>':'')}
  return om?'<div class="btd-c"'+(off?' style="opacity:.7"':'')+'>'+head+body+'</div>':
   '<div'+(off?' style="opacity:.7"':'')+'>'+head+body+'</div>'};
 if(!IC.chevD)IC.chevD='<path d="m6 9 6 6 6-6"/>';if(!IC.chevU)IC.chevU='<path d="m18 15-6-6-6 6"/>';if(!IC.edit)IC.edit='<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';if(!IC.plane)IC.plane='<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2 3 8l6.5 4-3 3-2.5-.5L2.5 16l3.5 1.5L7.5 21l1.5-1.5-.5-2.5 3-3 4 6.5z"/>';if(!IC.car)IC.car='<path d="M5 17h14v-5l-2-5H7l-2 5zM5 17v2M19 17v2M7 13h.01M17 13h.01"/>';
 ACT.btdcol=k=>{const s=D(S.v);s.coll[k]=!s.coll[k];render()};

 /* ---------- a row card (DinasLegCard._manageCard) ---------- */
const rowCard=(r,t,l,x,h,A)=>{const key=(h?1:0)+'|'+x.id,s=D(r),off=rowOff(x)||legOff(l),cl=btClosed(t),bk=booked(x),[stl,stt]=rowState(t,x),st=step(t,l,x,h,A);
  const icon=h?'bed':isAir(x)?'plane':'car',who='requester',rq=requests(r,t,x,h,A),late=early(x,st),mine=!!st&&!st.wait&&!late,ap=actPax(x),iss=ap.length>0&&ap.every(issued),real=iss&&ap.every(p=>!btEmpty(p.tanggal_realisasi));
  /* closed cards are the ones with nothing to do; a choice of the user wins */
  const open=s.open[key]==null?mine||!!rq||!off&&!cl&&needsOffer(x)&&!partner(x):!!s.open[key];
  const tone=real&&!off&&stt==='green'?'green':stt,c=BTTONE[tone]||BTTONE.grey,btn=mainBtn(t,x,h,st,key);
  /* the two lines that tell the booking without opening it */
  const num=[...new Set(ap.filter(issued).map(p=>h?p.nomor_booking:p.nomor_tiket).filter(v=>!btEmpty(v)))],sum=ap.filter(p=>!btEmpty(p.harga)).reduce((a,p)=>a+(+p.harga||0)+(+p.harga_tambahan||0),0);
  const l1=h?btD(x.check_in)+' – '+btD(x.check_out)+(btEmpty(x.jumlah_kamar)?'':' · '+x.jumlah_kamar+' room'+(+x.jumlah_kamar===1?'':'s')):[isRent(x)?'':route(x),x.nama_operator||x.operator_text||x.nama_operator_requested||x.operator_requested_text].filter(v=>!btEmpty(v)).join(' · '); /* rental: no route here (the user, 17-12-2026), From - To is in Request */
  const l2=[h?'':DEP(x)+' '+btDTm(x.departure_at)+(btEmpty(x.return_at)?'':' · '+RET(x)+' '+btDTm(x.return_at)),!open&&num.length?(h?'Booking no. ':isRent(x)?'Rental no. ':'Ticket no. ')+num.join(', '):'',!open&&sum?btRp(sum).replace(/ /g,'\u00a0'):''].filter(Boolean).join(' · ');
  let o='<div class="btv-row'+(off&&!bk||cl&&!bk?' off':'')+(mine&&!off?' me':stt==='red'?' bad':'')+'" data-row="'+esc(key)+'"><div class="btv-top"><button type="button" class="btv-h" data-act="btdopen" data-id="'+esc(key+'|'+(open?0:1))+'" aria-expanded="'+open+'" title="'+(open?'Hide the details':'Show the details')+'"><span class="ico" style="background:'+c[1]+';color:'+c[3]+'">'+ic(icon,20)+'</span><span class="tx">'+
   '<span class="t">'+esc(cardTitle(x,h))+btPill(real&&stl==='Issued'?'Issued and realised':stl,stt)+(btYes(x.out_of_range)?'<span title="Dates are outside the trip dates, please adjust this row" style="color:#D97706;display:inline-flex">'+ic('warn',16)+'</span>':'')+'</span><span class="l">'+esc(l1)+(l2?(l1?'<br>':'')+'<em>'+esc(l2)+'</em>':'')+'</span></span><span class="btv-ch'+(open?' o':'')+'" aria-hidden="true">'+ic('chevD',18)+'</span></button>'+
   '<div class="btx-act">'+(open?'':btn)+rowMenu(r,t,l,x,h,A,key)+'</div></div>';
  if(!open)return o+(btEmpty(x.canceled_reason)?'':'<p class="small" style="color:#B91C1C;margin:0;padding:0 14px 12px 66px">Canceled: '+esc(x.canceled_reason)+'</p>')+'</div>';
  o+='<div class="btv-bd">';
  if(!off)o+=tracker(t,x,h,st);
  /* what to do now: the only place of the main button while the card is open */
  const now=(tone,small,msg,b)=>'<div class="btv-now" style="--nb:'+BTTONE[tone][1]+';--nc:'+BTTONE[tone][0]+'"><div class="m"><small>'+esc(small)+'</small>'+esc(msg)+'</div>'+(b?'<div class="b">'+b+'</div>':'')+'</div>';
  if(st)o+=st.wait?now('amber','Waiting',st.msg):late?now('grey','Later','Enter the price when the hotel invoice arrives',btn):now('blue','Your next step',st.msg,btn||(st.k==='rooms'&&A.assignRoom&&(x.rooms||[]).length?B('Set room type','btdrme',{sm:1,p:1,id:key+'|'+x.rooms.findIndex(z=>btEmpty(z.kode_room_type))}):''));
  else if(iss&&!off&&!rq&&A.om)o+=real?now('green','Done','Issued and realised. The cost is in the Purchase Report.'):cl?'':now('grey','Last step','Confirm the final cost of this '+(h?'hotel':isRent(x)?'rental':'ticket')+' in the Realization tab',B('Open Realization','btdreal',{sm:1,id:key}));
  if(needsOffer(x)&&!partner(x)){const lo=h?[x.nama_room_type,x.nama_travel_agent||x.travel_agent_text].filter(v=>!btEmpty(v)).join(' · '):[x.nama_operator,x.flight_number].filter(v=>!btEmpty(v)).join(' ');
   o+='<div>'+nt('red','undo',esc(x.confirmation_status==='needs_offer'?'A city changed: send a new offer.':'Rejected by the '+who+(note(x)?': "'+note(x)+'"':'.'))+(lo?'<br>Last offer: '+esc(lo):''))+'</div>'}
  if(!btEmpty(x.canceled_reason))o+='<p class="small" style="color:#B91C1C;margin:6px 0 0">Canceled: '+esc(x.canceled_reason)+'</p>';
  const rn=doneCancel(x,A)+rsNote(x);if(rn)o+='<div>'+rn+'</div>';
  if(rq)o+='<div>'+rq+'</div>';
  /* what the traveller asked for */
  let req;
  if(h){const rm=x.rooms||[];req=[['Stay',btD(x.check_in)+' - '+btD(x.check_out)],['Rooms',x.jumlah_kamar]];
   if(!rm.length&&!btEmpty(x.kode_room_type))req.push(['Room type',(x.nama_room_type||'not confirmed')+' (requested: '+(x.nama_room_type_requested||'-')+')']);
   if(!rm.length&&x.breakfast_included!=null)req.push(['Breakfast',(btYes(x.breakfast_included)?'Yes':'No')+' (requested: '+(x.breakfast_requested==null?'-':btYes(x.breakfast_requested)?'Yes':'No')+')']);
   else if(x.breakfast_requested!=null)req.push(['Breakfast',btYes(x.breakfast_requested)?'Yes':'No']);
   if(x.smoking_requested!=null)req.push(['Smoking',btYes(x.smoking_requested)?'Smoking':'Non-smoking']);req.push(['Note',x.deskripsi])}
  else req=[[isAir(x)?'Airport':'From - To',route(x)],[isAir(x)?'Airline':'Provider',x.nama_operator||x.operator_text||x.nama_operator_requested||x.operator_requested_text],[DEP(x),btDTm(x.departure_at)],[RET(x),btEmpty(x.return_at)?'':btDTm(x.return_at)],['Note',x.deskripsi]];
  const sec=(ttl,body)=>'<div class="btv-s"><h5>'+ttl+'</h5>'+body+'</div>';
  /* a rental car issued without a booking has only its provider here, which the row header already shows */
  const rentOnly=isRent(x)&&btEmpty(x.tanggal_pesan)&&!(x.booking_files||[]).length&&btEmpty(x.booking_file_path)&&!CONF[x.confirmation_status];
  const bks=!rentOnly&&(bk||!btEmpty(x.tanggal_pesan))?sec(isRent(x)?'Rental':'Booking',bookingSec(r,t,x,h,A,key)):'';
  o+=bks?'<div class="btv-two">'+sec('Request',gv(req))+bks+'</div>':sec('Request',gv(req));
  if(h)o+=sec('Rooms',roomsSec(r,t,l,x,A,key));
  if(bk||ap.some(issued))o+=sec(h?'Guests':isRent(x)?'Passengers':'Passengers &amp; tickets',paxTable(r,t,l,x,h,A,key));
  return o+'</div></div>'};
  const mainBtn=(t,x,h,st,key)=>{if(!st||st.wait||st.k==='rooms')return '';
  if(st.k==='confirm')return B('Reject','btdrej',{sm:1,id:key})+B('Accept','btdacc',{sm:1,ok:1,id:key});
  if(st.k==='issue')return B(st.repl?'Issue replacement':h?'Issue booking':isRent(x)?'Issue rental':'Issue ticket','btdiss',{sm:1,p:1,id:key+'|'+st.p.id});
  if(st.k==='gl')return B('Preview / Send GL','btdgl',{sm:1,p:1,id:key});
  if(st.k==='price')return B('Enter price','btdprc',{sm:1,p:!early(x,st),id:key});
  return B(needsOffer(x)?'Book again':booked(x)&&!x.after_issue_request?'Re-Book':x.after_issue_request?'Book new schedule':'Book '+whatOf(x,h),'btdbook',{sm:1,p:1,id:key})};
 const rowMenu=(r,t,l,x,h,A,key)=>{if(btClosed(t)||rowOff(x)||legOff(l))return '';const C=x.capabilities||{},W=WHAT(h),bk=booked(x);
  return menu(r,'R'+key,[
   btYes(C.can_request_reschedule)&&A.requestReschedule?['Reschedule '+W,'btdrsq',key]:null,
   A.edit?['Edit '+W,'btdedr',key]:null,
   A.om&&A.book&&btYes(C.can_resend_gl)?['Send Guarantee Letter again','btdgl',key]:null,
   A.om&&A.issue&&btYes(C.can_set_price)&&!noPrice(x)?['Edit price','btdprc',key]:null,
   !A.om&&A.refund&&bk&&!x.booking_cancellation?['Request Refund','btdrfd',key]:null,
   A.om&&A.cancel&&btYes(C.can_request_booking_cancellation)?['Request Supplier Cancellation','btdscq',key]:null,
   A.cancelRow&&!bk&&!actPax(x).some(issued)?['Cancel '+W,'btdcxr',key,1]:null])};
 const tracker=(t,x,h,st)=>{const bk=booked(x)&&!needsOffer(x),acc_=bk&&['confirmed','legacy_exempt'].includes(x.confirmation_status),ap=actPax(x),n=ap.filter(issued).length,
   iss=acc_&&ap.length>0&&n===ap.length,real=iss&&ap.every(p=>!btEmpty(p.tanggal_realisasi));
  const lab=h?'Issue booking':isRent(x)?'Issue rental':'Issue ticket',steps=(isRent(x)?[]:[[needsOffer(x)?'Book again':'Book',bk],['Requester accepts',acc_]]).concat([[n>0&&n<ap.length?lab+' '+n+' of '+ap.length:lab,iss],['Realised',real]]);
  if(h&&partner(x))steps.splice(0,steps.length,['Guarantee Letter sent',bk&&ap.length>0&&n===ap.length],['Price from invoice',n===ap.length&&n>0&&!noPrice(x)],['Realised',real]);
  let cur=steps.findIndex(z=>!z[1]);
  return '<ol class="btv-st" aria-label="Steps">'+steps.map(([l_,ok],i)=>'<li class="'+(ok?'ok':i===cur?'cur'+(st&&st.wait?' w':''):'')+'"'+(i===cur?' aria-current="step"':'')+'><i aria-hidden="true">'+(ok?ic('check',13):i+1)+'</i>'+esc(l_)+'</li>').join('')+'</ol>'};

 /* the requests on a row: requested change, supplier cancellation, reschedule */
 const CHL={kode_transport_type:'Transport type',kode_operator_requested:'Provider',operator_requested_text:'Provider',origin_location:'From',origin_text:'From',destination_location:'To',destination_text:'To',
  departure_at:'Departure',return_at:'Return',kode_hotel:'Hotel',hotel_lainnya:'Hotel',breakfast_requested:'Breakfast',smoking_requested:'Smoking',check_in:'Check-in',check_out:'Check-out',deskripsi:'Note',passengers:'Passengers'};
 const TXT=['operator_requested_text','origin_text','destination_text','departure_at','return_at','hotel_lainnya','check_in','check_out','deskripsi'];
 const fv=(k,v)=>btEmpty(v)?'-':/_at$/.test(k)?btDTm(v):/^check_/.test(k)?btD(v):String(v);
 const requests=(r,t,x,h,A)=>{let o='';const key=(h?1:0)+'|'+x.id,open=!btClosed(t)&&!rowOff(x);
  const pc=x.pending_change;
  if(pc&&open){const rq=pc.requested_values||{},og=pc.original_values||{},seen={},lines=[];
   /* as the old app: original_values has no passenger list, so the requested one is compared with the row's passengers now;
      the other values as text without the ':00' seconds */
   const cmp=v=>btEmpty(v)?'':String(v).replace(/( \d\d:\d\d):00$/,'$1'),ids=v=>(Array.isArray(v)?v:[]).map(String).sort().join(',');
   const live=ids((x.passengers||[]).filter(p=>!p.passenger_removed).map(p=>p.id_passenger));
   Object.keys(rq).forEach(k=>{const L=k==='departure_at'?DEP(x):k==='return_at'?RET(x):CHL[k]||k;if(seen[L])return;
    if(k==='passengers'){if(ids(rq[k])===live)return}else if(cmp(rq[k])===cmp(og[k]))return;
    seen[L]=1;lines.push(TXT.includes(k)?L+': '+fv(k,og[k])+' → '+fv(k,rq[k]):L+' changed')});
   const ac=(!A.om&&A.editRoute?B('Withdraw','btdcwd',{sm:1,id:key}):'')+(A.om&&A.declineChange?B('Decline','btdcdc',{sm:1,id:key})+B('Publish new offer','btdbook',{sm:1,p:1,id:key}):'');
   o+=reqBox({ic:'edit',t:A.om?'The requester asked to change this booking':'You asked to change this booking',chip:'Change requested',
    body:lines.length?'<ul>'+lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'',notes:['Acceptance and Issue stay blocked until this is answered'],ac})}
  const bc=x.booking_cancellation;
  if(bc){const can=A.om&&A.cancel&&btYes((x.capabilities||{}).can_complete_booking_cancellation);
   o+=reqBox({k:'red',ic:'alert',t:'Supplier cancellation requested',chip:can?'To complete':'Waiting for Office Management',why:bc.requested_reason||'-',
    notes:can?[]:['Waiting for Office Management to finish this'],ac:can?B('Reject','btdscr',{sm:1,id:key})+B('Complete','btdscc',{sm:1,p:1,id:key}):''})}
  const rs=x.after_issue_request;
  if(rs&&open){const nd=rs.new_dates||{},od=rs.old_dates||{},RL={departure_at:DEP(x),return_at:RET(x),check_in:'Check-in',check_out:'Check-out'};
   const RS={waiting_superior:'Waiting for superior',waiting_om:'To process',booking:'Booking new schedule',waiting_confirmation:'Waiting for requester',issuing:'To issue'};
   const rows=Object.keys(nd).map(k=>{const a=fv(k,od[k]),b=fv(k,nd[k]),same=String(a)===String(b);
    return '<span class="l">'+esc(RL[k]||k)+'</span><span class="o'+(same?'':' x')+'">'+esc(a)+'</span>'+(same?'<span class="s">no change</span>':'<span class="n">'+esc(b)+'</span>')}).join('');
   o+=reqBox({k:'blue',ic:'cal',t:'Reschedule requested',chip:RS[rs.status]||rs.status,
    body:rows?'<div class="cg"><span class="th"></span><span class="th">Current</span><span class="th">Requested</span>'+rows+'</div>':'',why:rs.reason,
    kv:(+rs.biaya_reschedule||0)>0?[['Reschedule fee',btRp(rs.biaya_reschedule)]]:[],notes:['The current '+(h?'booking':isRent(x)?'rental':'ticket')+' stays valid until every replacement is issued'],
    ac:rs.status==='waiting_om'&&A.om&&A.book?B('Process','btdrsp',{sm:1,p:1,id:key}):''})}
  return o};

 /* a request box under a row (change request, supplier cancellation, reschedule): header with icon + status, then the body */
 const reqBox=(o)=>'<div class="btd-req'+(o.k?' k-'+o.k:'')+'"><div class="h"><span class="i">'+ic(o.ic,14)+'</span><b>'+esc(o.t)+'</b>'+(o.chip?'<span class="c">'+esc(o.chip)+'</span>':'')+'</div><div class="rb">'+
  (o.body||'')+(btEmpty(o.why)?'':'<div class="why"><span>Reason</span>'+esc(o.why)+'</div>')+(o.kv||[]).map(([a,b])=>'<div class="kv"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>').join('')+
  (o.notes||[]).map(n=>'<div class="nt">'+ic('clock',13)+'<span>'+esc(n)+'</span></div>').join('')+(o.ac?'<div class="ac">'+o.ac+'</div>':'')+'</div></div>';
 /* the booking section */
 const fileT=(x,h)=>!h?'Booking files':partner(x)?'Guarantee Letter':'Voucher';
 const bookingSec=(r,t,x,h,A,key)=>{const a=[];
  if(!h){a.push([isAir(x)?'Airline':'Provider',x.nama_operator||x.operator_text]);if(!isRent(x))a.push(['Travel agent',x.nama_travel_agent||x.travel_agent_text]);a.push(['Flight no.',x.flight_number])}
  else{if(partner(x))a.push(['GL No.',x.no_gl]);else a.push(['Travel agent',x.nama_travel_agent||x.travel_agent_text])}
  a.push(['Order date',btEmpty(x.tanggal_pesan)?'':btD(x.tanggal_pesan)]);if(booked(x)&&!isRent(x))a.push([partner(x)?'GL sent':'Booked',btDTm(x.booking_at)+(x.nama_booking_by?' by '+x.nama_booking_by:'')]);
  if(booked(x)&&CONF[x.confirmation_status])a.push(['Requester',CONF[x.confirmation_status]]);
  if(!A.om&&x.confirmation_status==='rejected'&&note(x))a.push(['Rejection reason',note(x)]);
  let o=gv(a);
  const F=x.booking_files||[];
  if(A.viewFile&&F.length){const G=[];F.forEach(f=>{const g=G.find(z=>z.u===(f.upload||f.group+'|'+f.uploaded_at));if(g)g.f.push(f);else G.push({u:f.upload||f.group+'|'+f.uploaded_at,g:f.group,at:f.uploaded_at,f:[f]})});
   o+=G.map((g,i)=>{const last=i===G.length-1,dd=btDate(g.at),when=dd?' · '+btD(g.at,0)+' '+String(dd.getHours()).padStart(2,'0')+':'+String(dd.getMinutes()).padStart(2,'0'):'';
    /* one block per upload: a small title (kind + time), then the files as bordered chips */
    const [lab,dot]=!last?[partner(x)?'Earlier Guarantee Letter':'Earlier offer','#94A3B8']:g.g==='reschedule'?['New schedule offer','#D97706']:g.g==='updated_offer'?['New offer','#2563EB']:[fileT(x,h),'#2563EB'];
    return '<div class="btd-fg'+(last?'':' old')+'" style="--d:'+dot+'"><div class="fh"><i aria-hidden="true"></i>'+esc(lab)+(when?'<em>'+esc(when)+'</em>':'')+'</div><div class="fl">'+
     g.f.map(f=>'<button type="button" class="btd-file" title="'+esc(f.file_name||'file')+'" data-act="btdfile" data-id="'+esc((h?'booked_hotel':'booked_transport')+'|'+x.id+'|'+f.file_path)+'">'+ic('clip',13)+'<span>'+esc(f.file_name||'file')+'</span></button>').join('')+'</div></div>'}).join('')}
  else if(A.viewFile&&!btEmpty(x.booking_file_path))o+='<div class="btd-fg"><div class="fh"><i aria-hidden="true"></i>'+fileT(x,h)+'</div><div class="fl"><button type="button" class="btd-file" data-act="btdfile" data-id="'+esc((h?'booked_hotel':'booked_transport')+'|'+x.id+'|')+'">'+ic('clip',13)+'<span>Booking file</span></button></div></div>';
  return a.some(z=>!btEmpty(z[1]))||F.length?o:'<p class="mut small" style="margin:0">Not booked yet</p>'};
 /* the rooms of a hotel */
 const roomsSec=(r,t,l,x,A,key)=>{const rm=x.rooms||[],open=!rowOff(x)&&!legOff(l)&&canBook(t);
  if(!rm.length)return !open||!A.assignRoom?'<p class="mut small" style="margin:0">Rooms are created after the trip is approved</p>':B('Create rooms','btdrmc',{sm:1,p:1,id:key});
  const rows=rm.map((z,i)=>{const bf=z.breakfast_included!=null?z.breakfast_included:x.breakfast_requested,del=A.createRoom&&open,dis=booked(x)?'This hotel has already been booked, its rooms can no longer be deleted':rm.length<=1?'A hotel needs at least one room':'';
   return '<tr><td>'+(i+1)+'</td><td>'+esc(z.nama_room_type||z.kode_room_type||'Not set')+'</td><td>'+(btYes(z.smoking_room)?'Smoking':'Non-smoking')+'</td><td>'+(bf==null?'Not confirmed':btYes(bf)?'Yes':'No')+'</td><td><div style="display:flex;gap:6px">'+
    (A.assignRoom&&open?'<button type="button" class="bt-ib" data-act="btdrme" data-id="'+esc(key+'|'+i)+'" title="Edit room '+(i+1)+'" aria-label="Edit room '+(i+1)+'" style="color:#2563EB;width:28px;height:28px">'+ic('edit',14)+'</button>':'')+
    (del?'<button type="button" class="bt-ib" data-act="btdrmd" data-id="'+esc(key+'|'+i)+'" title="'+esc(dis||'Delete room')+'" aria-label="Delete room '+(i+1)+'" style="color:#DC2626;width:28px;height:28px"'+(dis?' disabled':'')+'>'+ic('trash',14)+'</button>':'')+'</div></td></tr>'}).join('');
  return '<table><thead><tr><th>Room</th><th>Type</th><th>Smoking</th><th>Breakfast</th><th><span class="sr">Actions</span></th></tr></thead><tbody>'+rows+'</tbody></table>'+
   (open&&A.createRoom?'<div style="margin-top:6px">'+(rm.length>=50?'<span title="A hotel can have at most 50 rooms">'+B('+ Add room','btdrma',{sm:1,dis:1})+'</span>':B('+ Add room','btdrma',{sm:1,id:key}))+'</div>':'')};
 /* a row passenger has only passenger_type: a candidate and their family are 'guest' there, the trip passenger tells which */
 const tag=(t,p)=>{const q=(t.passengers||[]).find(z=>String(z.id)===String(p.id_passenger))||{};
  return btYes(q.is_candidate)?' (candidate)':!btEmpty(q.id_candidate_family)?' (family)':p.passenger_type==='guest'?' (guest)':''};
 /* the ticket files of a passenger. A replacement issued in a reschedule is only in file_path (the server records no file row for it),
    so when file_path is not among the recorded files it is the current ticket: it comes first and is served without file_path */
 const tfiles=p=>{const L=p.ticket_files||[];if(btEmpty(p.file_path))return L;if(!L.length)return [{file_path:'',file_name:'file'}];
  return L.some(f=>f.file_path===p.file_path)?L:[{file_path:'',file_name:'Current ticket'}].concat(L.map(f=>Object.assign({},f,{file_name:f.file_name+' (earlier)'})))};
 /* the passengers of a row with their tickets */
 const paxTable=(r,t,l,x,h,A,key)=>{const P=x.passengers||[];if(!P.length)return '<p class="mut small" style="margin:0">No passengers</p>';
  const car=p=>RENTF.map(([k,l_])=>[l_,p[k]]).concat([['Notes',p.rental_catatan]]),sig=p=>JSON.stringify(car(p).map(z=>z[1]||'')),drv=p=>isRent(x)&&issued(p)&&!btEmpty(p.rental_nama_driver),C_=P.filter(drv);
  /* one car for everyone: its data is shown once */
  const one=C_.length>1&&C_.every(p=>sig(p)===sig(C_[0]));
  return (one?'<div class="btv-car">'+gv(car(C_[0]))+'</div>':'')+P.map(p=>{const pk=key+'|'+p.id,iss=issued(p),files=tfiles(p);
   const hint=rowOff(x)||legOff(l)?'This row has been canceled':!canBook(t)?'Trip is not approved yet':!booked(x)&&!direct(x)?'Book this row first':issueDenied(x);
   const rs=x.after_issue_request,repl=rs&&rs.status==='issuing';
   const items=[];
   /* a passenger not issued yet has no menu: the Issue button of the card does it (the user, 16-12-2026) */
   if(A.issue&&iss&&!partner(x))items.push([repl?'Issue replacement':'Re-Issue','btdiss',pk,0,!!hint||p.passenger_removed,hint||'']);
   if(A.issue&&iss&&isRent(x))items.push(['Additional price','btdxpr',pk]);
   if(A.issue&&iss)items.push(['Reschedule / refund fees','btdfee',pk]);
   const fl=A.viewFile?files.map(f=>'<button type="button" class="btd-file" title="'+esc(f.file_name||'file')+'" data-act="btdfile" data-id="'+esc((h?'issued_hotel':'issued_transport')+'|'+p.id+'|'+(f.file_path||''))+'">'+ic('clip',13)+'<span>'+esc(files.length===1?'View file':f.file_name||'file')+'</span></button>').join(' '):'';
   return '<div class="btv-p"><div class="n"><span'+(p.passenger_removed?' style="text-decoration:line-through"':'')+'>'+esc((p.nama||'-')+tag(t,p))+'</span>'+(p.passenger_removed?btPill('Canceled','red'):iss?btPill('Issued','green'):btPill('Not issued yet','grey'))+'<span class="sp"></span>'+fl+menu(r,'P'+pk,items)+'</div>'+
    (iss||!btEmpty(p.harga)||!btEmpty(h?p.nomor_booking:p.nomor_tiket)?gv([[h?'Booking No.':isRent(x)?'Rental No.':'Ticket No.',h?p.nomor_booking:p.nomor_tiket],['Price',btEmpty(p.harga)?partner(x)&&iss?'After invoice':'Not entered yet':btRp(p.harga)],isRent(x)?['Additional Price',btEmpty(p.harga_tambahan)?'':btRp(p.harga_tambahan)]:null,
     ['Reschedule fee',btEmpty(p.biaya_reschedule)?'':btRp(p.biaya_reschedule)],['Refund',btEmpty(p.biaya_refund)?'':btRp(p.biaya_refund)],['Fee note',p.catatan_biaya],
     ['Media / Payment',[p.nama_dinas_media,p.nama_dinas_metode_pembayaran,p.nama_dinas_kelas_maskapai].filter(v=>!btEmpty(v)).join(' · ')],['Issued',iss?btDTm(p.issued_at)+(p.nama_issued_by?' by '+p.nama_issued_by:''):'']]):'')+
    (drv(p)&&!one?'<div class="btv-car">'+gv(car(p))+'</div>':'')+'</div>'}).join('')};

 /* ---------- Trip details (dialog in the OM screen, tabs in the requester screen) ---------- */
 const kvg=a=>'<div class="btd-kvg">'+a.filter(z=>z&&!btEmpty(z[1])).map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')+'</div>';
 const card=(icon,ttl,body,right)=>'<div class="btd-c"><div class="btd-ct">'+ic(icon,16)+'<span style="flex:1">'+esc(ttl)+'</span>'+(right||'')+'</div>'+body+'</div>';
 const tripCards=(r,t,A)=>{const cand=btIsCand(t),c=t.candidate||{},who=n=>(n[0]||'')+(n[1]?'  <'+n[1]+'>':'')+(n[2]?' ('+n[2]+')':'');
  const tr=cand?[['Candidate',who([c.nama,c.email,t.kode_candidate])],['Candidate Phone',c.no_hp]]:[[btYes(t.employee_travels)?'Employee':'Sponsor (guest trip)',who([t.nama_employee,t.email_employee,t.nik])]];
  tr.push(['Requester',who([t.nama_requester,t.email_requester])],['Company',t.nama_perusahaan]);
  const tp=[['Purpose',t.purpose],['Activity',t.nama_activity],['Trip Type',t.nama_trip_type],['Request Type',t.nama_request_type],['Description',t.deskripsi],['Revision',+t.revision>0?String(t.revision):''],['Actual Return',btYes(t.is_finished)?btD(t.actual_return_date):'']];
  const routes=(t.destinations||[]).length?(t.destinations||[]).map(l=>'<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #F1F5F9;'+(legOff(l)?'opacity:.6':'')+'"><span style="flex:1"><b>'+esc(((t.destinations.length>1?l.seq+'. ':'')+(l.nama_origin_city||'-')+' → '+(l.nama_destination_city||'-')))+'</b></span><span class="mut small">'+esc(btD(l.departure_date)+(btEmpty(l.return_date)?'':' - '+btD(l.return_date)))+'</span>'+(legOff(l)?btStatusChip('Canceled'):'')+'</div>').join(''):'<p class="mut small">No routes</p>';
  const apv=t.approvals||[];let ah=cand?'':kvg([['Approver',who([t.nama_approver,t.email_approver])]]);
  if(apv.length)ah+=apv.map(a=>{const no=a.action==='rejected';return '<div class="btd-ap"><span style="color:'+(no?'#DC2626':'#16A34A')+'">'+ic(no?'xx':'check',16)+'</span><span style="flex:1">'+
   esc('Rev '+a.revision+' · '+(a.step==='om'||a.step==='office_management'?'Office Management':'Superior')+' '+a.action+(btYes(a.is_auto)?' (auto)':'')+' by '+(a.nama_created_by||a.created_by||'-')+(a.reason?': '+a.reason:''))+'</span><span class="mut small">'+esc(btDTm(a.created_at))+'</span></div>'}).join('');
  else if(t.approved_at||t.approved_final_at)ah+=kvg([['Superior Approved',t.approved_at?btDTm(t.approved_at):''],['Final Approval',t.approved_final_at?btDTm(t.approved_final_at)+' by '+(t.nama_approved_final_by||'-'):'']]);
  else ah+='<p class="mut small">No approval yet</p>';
  return card('user','Traveller',kvg(tr))+card('luggage','Trip',kvg(tp))+card('map','Route',routes,A.edit?B('Add Route','btdlad',{sm:1,i:'plus'}):'<b style="color:#2563EB;font-size:12.5px">'+esc(t.nama_route_type||'')+'</b>')+card('taskok','Approval History',ah)};
 if(!IC.map)IC.map='<path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3z"/><path d="M9 3v15M15 6v15"/>';if(!IC.user)IC.user='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>';
 const paxType=p=>btYes(p.is_candidate)?'Candidate':!btEmpty(p.id_candidate_family)?'Family':p.passenger_type==='guest'?'Guest':'Employee';
 const paxCard=(r,t,A)=>{const P=t.passengers||[];
  const rows=P.map(p=>{const rm=!btEmpty(p.canceled_at),ty=paxType(p),guest=ty==='Guest';
   const acts=A.edit&&!rm?'<button type="button" class="bt-ib" data-act="btdpxe" data-id="'+esc(p.id)+'" title="'+esc(ty==='Employee'?'Edit passport':guest?'Edit guest':'Edit passenger')+'" aria-label="Edit '+esc(p.nama||'')+'" style="width:28px;height:28px">'+ic('edit',14)+'</button>'+
    (guest&&!btIsCand(t)?' <button type="button" class="bt-ib" data-act="btdpxd" data-id="'+esc(p.id)+'" title="Remove guest" aria-label="Remove '+esc(p.nama||'')+'" style="width:28px;height:28px;color:#DC2626">'+ic('trash',14)+'</button>':''):'';
   return '<tr><td>'+(rm?'<s>'+esc(p.nama||p.guest_name||'-')+'</s>  (removed)':esc(p.nama||p.guest_name||'-'))+'</td><td>'+ty+'</td><td>'+esc((guest?p.guest_ktp:p.nik)||'-')+'</td><td>'+esc(p.guest_phone||'-')+'</td><td>'+
    esc(btEmpty(p.passport_number)?'-':p.passport_number+(btEmpty(p.passport_expiry)?'':' (exp. '+btD(p.passport_expiry)+')'))+'</td>'+(A.edit?'<td><div style="display:flex;gap:6px;justify-content:flex-end">'+acts+'</div></td>':'')+'</tr>'}).join('');
  const right=!A.edit?'':btIsCand(t)?(btYes(t.can_add)?B('Add Family','btdfam',{sm:1,i:'plus'}):'<span class="mut small">Candidate has not passed MCU</span>'):!btYes(t.employee_travels)?B('Add Guest','btdgst',{sm:1,i:'plus'}):'';
  return '<div class="btd-c"><div class="btd-ct">'+ic('user',16)+'<span style="flex:1">Passengers</span>'+right+'</div>'+(P.length?'<div class="btd-sec" style="border:0;margin:0;padding:0;overflow-x:auto"><table style="min-width:640px"><thead><tr><th>Name</th><th>Type</th><th>KTP / NIK</th><th>Phone</th><th>Passport</th>'+(A.edit?'<th></th>':'')+'</tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="mut small">No passengers</p>')+'</div>'};
 ACT.btddet=()=>{D(S.v).dtab='trip';openModal({k:'btdet'})};
 ACT.btddt=k=>{D(S.v).dtab=k;render()};
 /* Refresh of a trip detail only; on the Business Trip Dashboard and Purchase Report (99-hris-bt-dash.js) Refresh keeps its own action */
 {const _m101=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='btdet')return _m101();const r=S.v,s=D(r),t=s.data;if(!t)return _m101();const A=acc(r,t);
   return '<div class="ov c"><div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt" style="width:min(920px,100%);max-height:88vh;display:flex;flex-direction:column"><div class="mh" style="overflow:auto;background:#F8FAFC">'+
    '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><h2 id="mdt" style="font-size:18px;font-weight:700;margin:0;flex:1">'+esc('Trip details · '+btTraveller(t))+'</h2><button type="button" class="bt-ib" data-act="btdetx" title="Close" aria-label="Close">'+ic('xx',16)+'</button></div>'+
    recTabs(s.dtab||'trip',[['trip','Trip'],['pax','Passengers']],'btddt')+'<div class="btd">'+((s.dtab||'trip')==='pax'?paxCard(r,t,A):tripCards(r,t,A))+'</div></div></div></div>'}}
 ACT.btdetx=()=>{S.modal=null;render()};
 /* the dialogs opened from Trip details come back to it */
 const back=()=>S.modal&&S.modal.k==='btdet'?{k:'btdet'}:null;
 /* the form gives go() the typed values (strings, toggles as true/false) plus the chosen files */
 const form=o=>{const b=back();window.recForm(Object.assign({},o,{body:(v,x)=>{const out=Object.assign({},v);Object.keys(x).forEach(k=>{if(Array.isArray(x[k])||x[k] instanceof File)out[k]=x[k]});return out},
  after:j=>{if(o.after)o.after(j);if(b)S.modal=b;render()}}))};

 /* ---------- the finished supplier cancellation: refund, payment and the proof files Office Management attached (12-12-2026) ---------- */
 const doneCancel=(x,A)=>{const c=x.completed_booking_cancellation;if(!c)return '';
  const fl=(c.files||[]).length?c.files:(btEmpty(c.cancellation_file_path)?[]:[{id:null,file_path:c.cancellation_file_path,file_name:'Cancellation file'}]);
  const kv2=[['Refund as',c.refund_option==='money'?'Money':c.refund_option==='voucher'?'Voucher':'-'],['Payment method',c.nama_dinas_metode_pembayaran||c.kode_dinas_metode_pembayaran],
   ['Completed',btDTm(c.decided_at)],['Note',c.decided_reason]].filter(z=>!btEmpty(z[1]));
  return '<div class="btd-fg" style="margin-top:8px"><div class="fh"><i aria-hidden="true"></i>Supplier cancellation</div>'+kv(kv2)+
   (A.viewFile&&fl.length?'<div class="fl">'+fl.map(f=>'<button type="button" class="btd-file" title="'+esc(f.file_name||'file')+'" data-act="btdfile" data-id="'+esc('booking_cancellation|'+c.id+'|'+(f.id!=null?f.file_path:''))+'">'+ic('clip',13)+'<span>'+esc(f.file_name||'file')+'</span></button>').join('')+'</div>':'')+'</div>'};

 /* ---------- view a file (GET dinas_file gives the bytes) ---------- */
 /* Reschedule turned down (F-E / F-F, 12-12-2026): the superior's or OM's note next to the requester's own reason */
 function rsNote(x){const r=x.reschedule_rejected,u=x.reschedule_unavailable,f=x.refund_rejected,one=(t,c,n)=>'<div class="note" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--'+c+'-soft,#fef3c7)"><b>'+esc(t)+'</b>'+
  (n.reason?'<div class="small">Note: '+esc(n.reason)+'</div>':'')+(n.request_reason&&n.request_reason!==n.reason?'<div class="small mut">Requester\'s reason: '+esc(n.request_reason)+'</div>':'')+'</div>';
  return (r?one('Reschedule rejected by the superior · this booking stays valid','red',r):'')+(u&&!x.after_issue_request?one('Reschedule not available (Office Management) · this booking stays valid','amber',u):'')+(f&&!x.booking_cancellation?one('Refund rejected by Office Management · this booking stays valid','red',f):'')}
 ACT.btdfile=async id=>{const [type,fid,...rest]=String(id).split('|'),fp=rest.join('|');D(S.v).menu=null;
  const w=window.open('','_blank');
  try{const r=await fetch('/hris-api/business-trip/dinas_file?type='+enc(type)+'&id='+enc(fid)+(fp?'&file_path='+enc(fp):''),{credentials:'same-origin',cache:'no-store'});
   const ct=r.headers.get('Content-Type')||'';
   if(!r.ok||/json/.test(ct)){let m='File not found';try{const j=await r.json();m=j.message||m}catch(e){}throw new Error(m)}
   const bl=await r.blob(),u=URL.createObjectURL(safeBlob([bl],bl.type));if(w)w.location=u;else window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)}
  catch(e){if(w)w.close();btOops(e)}};

 /* ---------- form helpers ---------- */
 const digits=v=>String(v==null?'':v).replace(/[^\d]/g,'');
 const rp=(k,l,req,msg)=>({k,l,t:'text',rp:1,max:20,req,ph:'Rp',msg:msg||(req?'Invalid price':undefined),chk:v=>btEmpty(String(v[k]||'').trim())||/^[\d.,\s]*\d[\d.,\s]*$/.test(String(v[k]))?'':'Invalid price'});
 const files64=async a=>Promise.all((a||[]).map(async f=>{const x=await recFile64(f);return {file:x.content,file_name:x.name}}));
 const agentF=list=>[{k:'agent',l:'Travel Agent',t:'sel',opts:()=>[['__other','Other (type it yourself)']].concat(list.map(z=>[z.kode,z.nama+'  ('+z.kode+')']))},
  {k:'travel_agent_text',l:'Travel Agent name',t:'text',max:150,req:1,msg:'Travel Agent name is required',show:v=>v.agent==='__other'}];
 const agentInit=x=>!btEmpty(x.kode_travel_agent)?{agent:x.kode_travel_agent}:!btEmpty(x.travel_agent_text)?{agent:'__other',travel_agent_text:x.travel_agent_text}:{agent:''};
 const agentBody=v=>v.agent==='__other'?{travel_agent_text:String(v.travel_agent_text||'').trim(),kode_travel_agent:''}:v.agent?{kode_travel_agent:v.agent,travel_agent_text:''}:{};
 /* Provider of a non-air transport when booking: a provider of the master is sent as its code, only a name that is not in the master as
    text (the server refuses a typed name that is already a registered provider: "… is already registered as a provider"). */
 const provF=list=>[{k:'prov',l:'Provider',t:'sel',opts:()=>[['__other','Other (type it yourself)']].concat(list.map(z=>[z.kode,z.nama]))},
  {k:'operator_text',l:'Provider name',t:'text',max:150,req:1,msg:'Provider name is required',show:v=>v.prov==='__other'}];
 const provInit=x=>{const k=!btEmpty(x.kode_operator)?x.kode_operator:btEmpty(x.operator_text)?x.kode_operator_requested:'',n=!btEmpty(x.operator_text)?x.operator_text:btEmpty(x.kode_operator)?x.operator_requested_text:'';
  return !btEmpty(k)?{prov:k,operator_text:''}:!btEmpty(n)?{prov:'__other',operator_text:n}:{prov:'',operator_text:''}};
 const provBody=v=>v.prov==='__other'?{operator_text:String(v.operator_text||'').trim()}:v.prov?{kode_operator:v.prov}:{};
 const sendR=(r,m,p)=>async b=>{try{return await btApi(m,p,b)}finally{again(r)}};
 const ymdOf=v=>btEmpty(v)?'':String(v).slice(0,10);

 /* ---------- 3.1 Book / Re-Book / Book again / Book new schedule ---------- */
 ACT.btdbook=key=>srvWork('Loading…',async()=>{const r=S.v,f=find(r,key);if(!f)return;const {t,l,x,h}=f,rs=x.after_issue_request,rebook=booked(x)&&!rs,no=needsOffer(x),who='requester',w=whatOf(x,h);
  let al=[],op=[],lt='',LO={};try{al=await agents();if(!h)op=(await ops(x.kode_transport_type)).filter(z=>z.kode_transport_type===x.kode_transport_type);
   /* "Any" airport / station / port: OM picks it when booking, the server needs both for every later OM edit (QA 11-12-2026) */
   if(!h&&!rs){lt=((await types()).transport_types||[]).find(z=>z.kode===x.kode_transport_type)?.kode_location_type||'';
    if(lt&&btEmpty(x.origin_location))LO.o=await locs(l.origin_city,lt);if(lt&&btEmpty(x.destination_location))LO.d=await locs(l.destination_city,lt)}}catch(e){btOops(e);return}
  const LN=isAir(x)?'airport':'station / port';
  const eyebrow=no?'Book again · new offer':rs?'Book the new schedule':rebook?'Re-Book':'Step 1 of 3 · Book';
  const others=[].concat(l.transports||[],l.hotels||[]).filter(z=>z!==x&&booked(z)&&['confirmed','legacy_exempt'].includes(z.confirmation_status)&&!rowOff(z));
  const top=()=>{let o='<p class="small" style="margin:0 0 8px;font-weight:700;color:'+(no?'#B91C1C':'#1D4ED8')+'">'+esc(eyebrow)+'</p>';
   if(no)o+=nt('red','undo',x.confirmation_status==='needs_offer'?'A city of this route changed, so the last offer no longer fits.':'Why the '+who+' rejected the last offer'+(note(x)?'<br>"'+esc(note(x))+'"':''));
   others.forEach(z=>{const zh=(l.hotels||[]).includes(z);o+='<div style="margin-top:6px">'+nt('green','taskok',esc(rowTitle(z,zh)+(!zh&&isRent(z)?' stays as issued.':' stays accepted.')+(!h&&zh?' Check-in is '+btD(z.check_in)+': keep the new schedule in line with it.':h&&!zh?' The flight / transport is on '+btDTm(z.departure_at)+'.':'')))+'</div>'});
   const rq=h?[['Stay',btD(x.check_in)+' - '+btD(x.check_out)],['Rooms',x.jumlah_kamar],['Room type',x.nama_room_type_requested]]:[[isAir(x)?'Airport':'Route',route(x)],['Departure',btDTm(x.departure_at)]].concat(rs||btEmpty(x.return_at)?[]:[['Return',btDTm(x.return_at)]],[[isAir(x)?'Airline':'Provider',x.nama_operator_requested||x.operator_requested_text]]);
   /* booking a reschedule: the traveller asked for a new schedule, show it next to the current one */
   const nv=(rs&&(rs.new_dates||rs.requested_values))||{},to=(a,b,f)=>btEmpty(b)||String(a)===String(b)?f(a):f(a)+' → '+f(b);
   if(rs&&h)rq[0]=['Stay',to(ymdOf(x.check_in),nv.check_in,btD)+' - '+to(ymdOf(x.check_out),nv.check_out,btD)];
   if(rs&&!h){rq[1]=['Departure',to(x.departure_at,nv.departure_at,btDTm)];if(!btEmpty(x.return_at)||!btEmpty(nv.return_at))rq.splice(2,0,['Return',to(x.return_at,nv.return_at,btDTm)])}
   if(rs&&!btEmpty(rs.reason))rq.push(['Reason',rs.reason]);
   rq.push(['Passengers',String(actPax(x).length)]);if(!btEmpty(x.deskripsi))rq.push(['Note',x.deskripsi]);
   return o+'<div class="bt-sum" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:10px"><div style="grid-column:1/-1;font-size:11px;font-weight:700;color:#64748B">REQUESTED BY THE TRAVELLER</div>'+rq.filter(z=>!btEmpty(z[1])).map(([a,b])=>'<div><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>').join('')+'</div>'+
    '<div class="pf-gt">'+(no?'New offer':'Booking')+'</div>'};
  const F=[];
  if(!h){if(isAir(x))F.push({k:'kode_operator',l:'Airline',t:'sel',opts:()=>op.map(z=>[z.kode,z.nama+'  ('+z.kode+')'])});else F.push(...provF(op))}
  F.push(...agentF(al));
  if(LO.o)F.push({k:'origin_location',l:'Origin '+LN+' ('+(l.nama_origin_city||'-')+')',t:'sel',req:1,msg:'Pick the origin '+LN,opts:()=>LO.o.map(z=>[z.kode,'('+(z.short_code||'')+') '+z.nama])});
  if(LO.d)F.push({k:'destination_location',l:'Destination '+LN+' ('+(l.nama_destination_city||'-')+')',t:'sel',req:1,msg:'Pick the destination '+LN,opts:()=>LO.d.map(z=>[z.kode,'('+(z.short_code||'')+') '+z.nama])});
  /* the order date of a hotel is the day of this click (15-12-2026); of a flight it starts as today and OM may change it (16-12-2026) */
  if(!h)F.push({k:'tanggal_pesan',l:rebook?'Rebook date':'Order date',t:'date',req:h||rebook,msg:rebook?'Rebook date is required':'Order date is required'});
  F.push({k:'files',l:h?'Voucher':'Booking file',t:'file',multi:10,maxMb:5,ext:['pdf','jpg','jpeg','png','webp'],accept:'.pdf,.jpg,.jpeg,.png,.webp',req:!rebook,msg:h?'Upload the voucher first':'Select the booking file first',w:1,
   hint:rebook?'PDF / JPG / PNG / WEBP (optional, keeps the current file)':'PDF / JPG / PNG / WEBP'});
  const d=Object.assign({kode_operator:x.kode_operator||x.kode_operator_requested||'',
   tanggal_pesan:btYmd(new Date())},agentInit(x),!h&&!isAir(x)?provInit(x):{});
  form({t:!h&&isAir(x)?(no?'Book flight again':rs?'Book new flight schedule':rebook?'Re-Book flight':'Book flight'):rowTitle(x,h),sub:rowWhen(x,h)+' · '+btTraveller(t),w:600,F,d,top,ok:no?'Send new offer':rebook?'Re-Book':'Book '+w,
   extra:()=>'<div class="bt-sum" style="grid-template-columns:1fr;margin:12px 0 0"><div style="font-size:11px;font-weight:700;color:#64748B">WHAT HAPPENS NEXT</div><div style="font-size:12.5px">1. The '+who+' gets this offer and accepts or rejects it.<br>2. Once accepted, you issue the '+(h?'booking':'ticket')+' and enter the price.</div></div>'+
    '<p class="mut small" style="margin:8px 0 0">The '+who+' answers this '+w+' only.</p>',
   go:async v=>{const fl=await files64(v.files),b=Object.assign({id:x.id},agentBody(v));
    if(!h&&isAir(x)&&v.kode_operator)b.kode_operator=v.kode_operator;if(!h&&!isAir(x))Object.assign(b,provBody(v));if(LO.o)b.origin_location=v.origin_location;if(LO.d)b.destination_location=v.destination_location;if(h)b.tanggal_pesan=btYmd(new Date());else if(v.tanggal_pesan)b.tanggal_pesan=v.tanggal_pesan;
    if(rebook){Object.assign(b,{id_round:x.id_current_booking_round,offer_version:x.offer_version});if(fl.length){b.file=fl[0].file;b.files=fl}return sendR(r,'PATCH',h?'replace_dinas_hotel_offer':'replace_dinas_transport_offer')(b)}
    b.files=fl;return sendR(r,'PATCH',h?'book_dinas_hotel':'book_dinas_transport')(b)}})});

 /* ---------- 3.1b Guarantee Letter of a partner hotel: preview, then send it to the hotel (15-12-2026) ---------- */
 const glDoc=(v,x,g)=>{const b={id:x.id,sent_count:g.sent_count};['email','no_telp','no_hp','laundry','catatan'].forEach(k=>b[k]=String(v[k]||'').trim());return b};
 let GLF=null;
 ACT.btdgl=key=>srvWork('Loading…',async()=>{const r=S.v,f=find(r,key);D(r).menu=null;if(!f)return;const {t,x}=f;let g;try{g=(await btApi('GET','dinas_hotel_gl?id='+enc(x.id))).data}catch(e){btOops(e);return}
  const me=GLF={x,g,v:null},rs=g.mode==='reschedule',again_=g.mode==='resend';
  const rooms=Object.entries((x.rooms||[]).reduce((a,z)=>{const k=(z.nama_room_type||z.kode_room_type||'-')+', '+(btYes(z.smoking_room)?'smoking':'non-smoking')+(btYes(z.breakfast_included!=null?z.breakfast_included:x.breakfast_requested)?', breakfast':'');a[k]=(a[k]||0)+1;return a},{})).map(([k,n])=>n+' × '+k).join('; ');
  const top=()=>'<div class="bt-sum" style="grid-template-columns:repeat(2,minmax(0,1fr))">'+[['GL No.',g.no_gl||'Made when sent'],['Stay',btD(g.check_in)+' - '+btD(g.check_out)+(rs?' (new dates)':'')],['Rooms',rooms],['Guests',(g.tamu||[]).join(', ')],['Company',g.nama_perusahaan],['Contact person',[g.nama,g.jabatan].filter(Boolean).join(' · ')]]
    .map(([a,b])=>'<div><span>'+esc(a)+'</span><b>'+esc(btEmpty(b)?'-':b)+'</b></div>').join('')+'</div>'+
   (g.kop_surat?'':'<div style="margin-top:8px">'+nt('red','warn',esc('The letterhead of '+(g.nama_perusahaan||g.kode_perusahaan||'this company')+' is not set. Fill it in at Recruitment › Configuration › Letterhead, then open this form again.'))+'</div>')+
   (again_?'<div style="margin-top:8px">'+nt('amber','info','The hotel already received this letter. It is sent again as revision '+g.sent_count+'.')+'</div>':'');
  const addr=s=>String(s||'').split(/[\s,;]+/).filter(Boolean),okMail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const F=[{k:'email',l:'Hotel email',t:'text',max:500,req:1,w:1,msg:'Hotel email is required',ph:'reservation@hotel.com',chk:v=>addr(v.email).every(okMail)?'':'Invalid email address'},
   {k:'no_hp',l:'Your mobile number',t:'text',max:50,req:1,msg:'Mobile number is required'},{k:'no_telp',l:'Office phone',t:'text',max:50},
   {k:'laundry',l:'Laundry',t:'sel',req:1,opts:()=>[['company','Company Charge'],['personal','Personal Charge']]},
   {k:'catatan',l:'Notes to the hotel',t:'area',rows:2,max:500,w:1}];
  form({t:(rs?'Guarantee Letter · new dates: ':'Guarantee Letter: ')+(g.nama_hotel||'-'),sub:'Check it with Preview, then send it to the hotel by email',w:600,F,d:g,top,ok:again_?'Send again':'Send to hotel',prep:v=>{me.v=v},
   extra:()=>'<div style="margin:12px 0 0">'+B('Preview GL','btdglp',{sm:1,i:'eye',dis:!g.kop_surat})+'</div>'+
     (again_?'':'<p class="mut small" style="margin:10px 0 0">Sending books the hotel: the requester does not need to confirm it, and the price can be entered after the invoice arrives.</p>'),
   go:()=>sendR(r,'POST','dinas_hotel_gl_send')(glDoc(me.v,x,g))})});
 ACT.btdglp=async()=>{const m=GLF;if(!m||!m.v)return;const w=window.open('','_blank');
  try{const j=await btApi('POST','dinas_hotel_gl_preview',glDoc(m.v,m.x,m.g)),bin=atob(j.data.pdf),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
   const u=URL.createObjectURL(safeBlob([a],'application/pdf'));if(w)w.location=u;else window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),60000)}
  catch(e){if(w)w.close();btOops(e)}};
 /* the price of a partner hotel, from its invoice; editable until it is realised */
 ACT.btdprc=key=>srvWork('Loading…',async()=>{const r=S.v,f=find(r,key);D(r).menu=null;if(!f)return;const {x}=f;let ty;try{ty=await types()}catch(e){btOops(e);return}
  const P=(x.passengers||[]).filter(p=>issued(p)&&btEmpty(p.tanggal_realisasi)),F=[],d={kode_dinas_metode_pembayaran:(P[0]||{}).kode_dinas_metode_pembayaran||'',nomor_booking:(P.find(p=>!btEmpty(p.nomor_booking))||{}).nomor_booking||''};if(!P.length)return;
  P.forEach(p=>{F.push(Object.assign(rp('harga_'+p.id,P.length>1?'Price: '+p.nama:'Hotel price',1,'Price is required'),{w:1}));d['harga_'+p.id]=btEmpty(p.harga)?'':String(Math.round(+p.harga))});
  F.push({k:'kode_dinas_metode_pembayaran',l:'Payment Method',t:'sel',req:1,msg:'Please select Payment Method',opts:()=>(ty.payment_methods||[]).map(z=>[z.kode,z.nama])},{k:'nomor_booking',l:'Invoice / booking no. (optional)',t:'text',max:50});
  form({t:'Hotel price: '+(x.nama_hotel||'-'),sub:'From the hotel invoice. You can change it until it is realised.',w:460,F,d,ok:'Save price',
   go:v=>sendR(r,'PATCH','dinas_hotel_price')({id:x.id,id_round:x.id_current_booking_round,kode_dinas_metode_pembayaran:v.kode_dinas_metode_pembayaran,nomor_booking:String(v.nomor_booking||'').trim(),prices:P.map(p=>({id:p.id,harga:digits(v['harga_'+p.id])}))})})});

 /* ---------- 3.2 Issue / Re-Issue / Issue replacement ---------- */
 /* the voucher of a hotel, to look at (it is uploaded at Book only): the files of the newest upload */
 const vouchers=x=>{const L=x.booking_files||[],z=L[L.length-1];if(!z)return btEmpty(x.booking_file_path)?[]:[{file_path:'',file_name:'Voucher'}];return L.filter(f=>f.upload===z.upload&&f.group===z.group&&f.uploaded_at===z.uploaded_at)};
 const voucherView=x=>{const L=vouchers(x);return L.length?'<div class="btd-fg" style="--d:#2563EB;margin:0 0 12px"><div class="fh"><i aria-hidden="true"></i>Voucher</div><div class="fl">'+L.map(f=>'<button type="button" class="btd-file" data-act="btdfile" data-id="'+esc('booked_hotel|'+x.id+'|'+f.file_path)+'">'+ic('eye',13)+'<span>'+esc(f.file_name||'file')+'</span></button>').join('')+'</div></div>':''};
 /* what OM types for a rental car at Issue: [field, label, max]. The passengers of one car share it, so the next one starts with the first one's */
 const RENTF=[['rental_tipe_mobil','Car type',100],['rental_plat_nomor','Car plate no.',30],['rental_nama_driver','Driver name',100],['rental_hp_driver','Driver phone no.',50],['rental_email','Rental email',100]];
 const rentInit=(x,p)=>{const has=z=>!btEmpty(z.rental_nama_driver),q=has(p)?p:actPax(x).find(has)||{},o={};RENTF.map(z=>z[0]).concat('rental_catatan').forEach(k=>{o[k]=q[k]||''});return o};
 ACT.btdiss=id=>srvWork('Loading…',async()=>{const r=S.v,[h_,rid,pid]=String(id).split('|'),f=find(r,h_+'|'+rid);D(r).menu=null;if(!f)return;const {t,x,h}=f,p=(x.passengers||[]).find(z=>String(z.id)===String(pid));if(!p)return;
  const rent=!h&&isRent(x);
  let ty,al,op=[];try{ty=await types();al=rent?[]:await agents();if(rent)op=(await ops(x.kode_transport_type)).filter(z=>z.kode_transport_type===x.kode_transport_type)}catch(e){btOops(e);return}
  const rs=x.after_issue_request,repl=!!(rs&&rs.status==='issuing'),iss=issued(p),L=h?'Booking No.':rent?'Rental No. (optional)':'Ticket No.',nk=h?'nomor_booking':'nomor_tiket',fneed=!rent&&(repl||btEmpty(p.file_path)&&!(p.ticket_files||[]).length);
  const doc=h?'Booking':rent?'Rental':'Ticket';
  /* a rental car: provider and price first, the number and the file are optional, no travel agent (UAT OM 15-12-2026) */
  const F=[{k:'files',l:doc+' file'+(rent?' (optional)':''),t:'file',multi:repl?1:10,maxMb:5,ext:['pdf'],accept:'.pdf',req:fneed,msg:'Upload the '+doc.toLowerCase()+' file first',w:1,hint:fneed||rent?'PDF only':'PDF only (optional, adds to the current files)'},
   {k:nk,l:L,t:'text',max:50,req:!rent},rp('harga',doc+' price'+(rent?' (optional)':''),!rent)];
  /* a rental car: no file, the car and driver instead (the user, 16-12-2026) */
  if(rent){F.shift();F.push(...RENTF.map(([k,l,max])=>({k,l,t:'text',max,req:1,msg:l+' is required',chk:v=>{const z=String(v[k]||'').trim();
    return k==='rental_email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(z)?'Invalid email address':k==='rental_hp_driver'&&(z.replace(/\D/g,'').length<8||/[^\d\s+()\/,.-]/.test(z))?'Invalid phone number':''}})),{k:'rental_catatan',l:'Notes (optional)',t:'area',max:500,w:1})}
  /* a hotel has no file here: the voucher was uploaded at Book (the user, 15-12-2026) */
  if(h)F.shift();
  if(rent){F.unshift(...provF(op).map((z,i)=>i?z:Object.assign(z,{req:1,msg:'Provider is required'})))}
  else{if(!h&&!isAir(x))F.push({k:'operator_text',l:'Provider',t:'text',max:150});F.push(...agentF(al))}
  F.push({k:'kode_dinas_metode_pembayaran',l:'Payment Method',t:'sel',req:1,msg:'Please select Payment Method',opts:()=>(ty.payment_methods||[]).map(z=>[z.kode,z.nama])});
  if(!h&&isAir(x))F.push({k:'kode_dinas_kelas_maskapai',l:'Airline Class',t:'sel',opts:()=>(ty.airline_classes||[]).map(z=>[z.kode,z.nama])});
  if(rent){const O=['prov','operator_text'].concat(RENTF.map(z=>z[0]),['kode_dinas_metode_pembayaran','harga',nk,'rental_catatan']);F.sort((a,b)=>O.indexOf(a.k)-O.indexOf(b.k))}
  const ai=agentInit(x),d=Object.assign({[nk]:repl&&!rent?'':p[nk]||'',harga:repl||btEmpty(p.harga)?'':String(Math.round(+p.harga)),operator_text:x.nama_operator||x.operator_text||x.nama_operator_requested||x.operator_requested_text||'',
   kode_dinas_metode_pembayaran:p.kode_dinas_metode_pembayaran||'',kode_dinas_kelas_maskapai:p.kode_dinas_kelas_maskapai||''},ai,rent?Object.assign(provInit(x),rentInit(x,p)):{});
  const ttl=repl?'Issue Replacement: ':iss?'Re-Issue '+(h?'Booking':rent?'Rental Car':'Ticket')+': ':'Issue '+(h?'Booking':rent?'Rental Car':'Ticket')+': ';
  form({t:ttl+(p.nama||'-'),sub:rent?route(x)+' · '+(repl?newWhen:rowWhen)(x,h):h?'Check the voucher, then enter the booking number and price':'Upload the ticket file (PDF), number and price',w:460,F,d,top:h?()=>voucherView(x):null,ok:'Submit Issue',
   go:async v=>{const b={id:p.id,id_round:x.id_current_booking_round,offer_version:x.offer_version,[nk]:String(v[nk]).trim(),harga:digits(v.harga)};
    const fl=h||rent?[]:await files64(v.files);if(fl.length)b.files=fl;
    if(rent){Object.assign(b,provBody(v));RENTF.map(z=>z[0]).concat('rental_catatan').forEach(k=>{b[k]=String(v[k]||'').trim()})}else if(!h&&!isAir(x)&&String(v.operator_text||'').trim())b.operator_text=String(v.operator_text).trim();
    if(!rent)if(v.agent!==ai.agent||v.agent==='__other'&&v.travel_agent_text!==ai.travel_agent_text)Object.assign(b,v.agent?agentBody(v):{kode_travel_agent:'',travel_agent_text:''});
    b.kode_dinas_metode_pembayaran=v.kode_dinas_metode_pembayaran;if(!h&&isAir(x)&&v.kode_dinas_kelas_maskapai!==d.kode_dinas_kelas_maskapai)b.kode_dinas_kelas_maskapai=v.kode_dinas_kelas_maskapai||'';
    return sendR(r,'PATCH',h?'issued_dinas_hotel_passenger':'issued_dinas_transport_passenger')(b)}})});
 /* 3.3 fees */
 /* additional price of an issued rental car, only an amount; empty clears it (the user, 16-12-2026) */
 ACT.btdxpr=id=>{const r=S.v,[h_,rid,pid]=String(id).split('|'),f=find(r,h_+'|'+rid);D(r).menu=null;if(!f)return;const p=(f.x.passengers||[]).find(z=>String(z.id)===String(pid));if(!p)return;
  form({t:'Additional Price',sub:p.nama,w:420,F:[rp('harga_tambahan','Additional price')],d:{harga_tambahan:btEmpty(p.harga_tambahan)?'':String(p.harga_tambahan)},ok:'Save',
   go:v=>sendR(r,'PATCH','dinas_transport_passenger_fee')({id:p.id,harga_tambahan:digits(v.harga_tambahan)})})};
 ACT.btdfee=id=>{const r=S.v,[h_,rid,pid]=String(id).split('|'),f=find(r,h_+'|'+rid);D(r).menu=null;if(!f)return;const {x,h}=f,p=(x.passengers||[]).find(z=>String(z.id)===String(pid));if(!p)return;
  const n=v=>btEmpty(v)?'':String(Math.round(+v));
  form({t:'Reschedule / Refund Fees',sub:p.nama,w:460,F:[rp('biaya_reschedule','Reschedule fee'),rp('biaya_refund','Refund fee'),{k:'catatan_biaya',l:'Fee note',t:'area',rows:3,max:255,w:1}],
   d:{biaya_reschedule:n(p.biaya_reschedule),biaya_refund:n(p.biaya_refund),catatan_biaya:p.catatan_biaya||''},ok:'Save',
   go:v=>sendR(r,'PATCH',h?'dinas_hotel_passenger_fee':'dinas_transport_passenger_fee')({id:p.id,biaya_reschedule:digits(v.biaya_reschedule),biaya_refund:digits(v.biaya_refund),catatan_biaya:String(v.catatan_biaya||'').trim()})})};

 /* ---------- offers: accept / reject (requester), change: withdraw / decline ---------- */
 const tp=h=>h?'hotel':'transport';
 ACT.btdacc=key=>{const r=S.v,f=find(r,key);if(!f)return;const {x,h}=f;run(r,'PATCH','dinas_request/'+tp(h)+'/confirm',{id:x.id,id_round:x.id_current_booking_round,offer_version:x.offer_version,decision:'accept'})};
 ACT.btdrej=key=>{const r=S.v,f=find(r,key);if(!f)return;const {x,h}=f;
  btReason({t:'Reject Offer',sub:'Office Management sees this reason and books again',ok:'Reject',go:reason=>sendR(r,'PATCH','dinas_request/'+tp(h)+'/confirm')({id:x.id,id_round:x.id_current_booking_round,offer_version:x.offer_version,decision:'reject',reason}).then(j=>{toast(esc(j.message||'Data saved successfully'));return j})})};
 ACT.btdcwd=key=>{const r=S.v,f=find(r,key);if(!f)return;const {x,h}=f;
  btReason({t:'Withdraw Change',sub:'The current booking stays as it is',ok:'Withdraw',go:reason=>sendR(r,'PATCH','dinas_request/'+tp(h)+'/change/withdraw')({id:x.id,id_round:x.id_current_booking_round,offer_version:x.offer_version,reason}).then(j=>{toast(esc(j.message||'Data saved successfully'));return j})})};
 ACT.btdcdc=key=>{const r=S.v,f=find(r,key);if(!f)return;const {x,h}=f;
  btReason({t:'Decline Change',sub:'The requester sees this reason and accepts the current booking again',ok:'Decline',go:reason=>sendR(r,'PATCH',h?'decline_dinas_hotel_change':'decline_dinas_transport_change')({id:x.id,id_round:x.id_current_booking_round,offer_version:x.offer_version,reason}).then(j=>{toast(esc(j.message||'Booking change closed; confirm the original offer again'));return j})})};
 /* ---------- supplier cancellation ---------- */
 const said=j=>{toast(esc(j.message||'Data saved successfully'));return j};
 ACT.btdscq=key=>{const r=S.v,f=find(r,key);D(r).menu=null;if(!f)return;const {x,h}=f;
  btReason({t:'Request Supplier Cancellation',sub:'Ask the supplier to cancel this '+tp(h)+', then complete it here when they answer',ok:'Request',go:reason=>sendR(r,'POST',h?'dinas_hotel_cancellation':'dinas_transport_cancellation')({id:x.id,id_round:x.id_current_booking_round,reason}).then(said)})};
 ACT.btdrfd=key=>{const r=S.v,f=find(r,key);D(r).menu=null;if(!f)return;const {x,h}=f;
  btReason({t:'Request Refund',sub:'Office Management asks the supplier to cancel this '+tp(h),ok:'Request',go:reason=>sendR(r,'POST','dinas_request/'+tp(h)+'/cancellation')({id:x.id,id_round:x.id_current_booking_round,reason}).then(said)})};
 const stale=r=>e=>{if(e&&e.data&&e.data.code==='cancellation_round_stale'){S.modal=null;again(r);render();btOops(e);return {silent:1}}throw e};
 ACT.btdscr=key=>{const r=S.v,f=find(r,key);if(!f)return;const bc=f.x.booking_cancellation;
  btReason({t:'Reject Supplier Cancellation',sub:bc.id_cancellation?'This ends the whole trip cancellation. The trip and its other bookings stay active':'The booking stays active',ok:'Reject',
   go:reason=>sendR(r,'PATCH','reject_dinas_booking_cancellation')({id:bc.id,id_round:bc.id_round,reason}).then(said,stale(r))})};
 ACT.btdscc=key=>srvWork('Loading…',async()=>{const r=S.v,f=find(r,key);if(!f)return;const {x,h}=f,bc=x.booking_cancellation;let ty;try{ty=await types()}catch(e){btOops(e);return}
  const iss=(x.passengers||[]).filter(issued),need=!!bc.id_cancellation&&iss.length>0;
  const F=[{k:'files',l:'Cancellation file',t:'file',multi:10,maxMb:5,ext:['pdf','jpg','jpeg','png','webp'],accept:'.pdf,.jpg,.jpeg,.png,.webp',w:1,hint:need?'PDF / JPG / PNG':'PDF / JPG / PNG (optional)'},
   {k:'reason',l:'Cancellation Reason',t:'area',rows:3,req:1,msg:'Cancellation reason is required',w:1},
   {k:'refund_option',l:need?'Refund as':'Refund as (optional)',t:'sel',opts:()=>[['money','Money'],['voucher','Voucher']]},
   {k:'kode_dinas_metode_pembayaran',l:'Payment Method',t:'sel',opts:()=>(ty.payment_methods||[]).map(z=>[z.kode,z.nama])}];
  iss.forEach(p=>F.push(rp('fee_'+p.id,iss.length===1?'Refund Fee':'Refund Fee: '+p.nama+(p.passenger_removed?' (removed)':''),false)));
  const d={reason:bc.requested_reason||''};iss.forEach(p=>d['fee_'+p.id]=btEmpty(p.biaya_refund)?'':String(Math.round(+p.biaya_refund)));
  form({t:'Complete Supplier Cancellation',sub:'Record what the supplier confirmed',w:560,F,d,ok:'Complete',
   go:async v=>{const fl=await files64(v.files);
    if(need&&(!v.refund_option||!fl.length))throw new Error('Refund option and cancellation file are required');
    if(need&&iss.some(p=>!digits(v['fee_'+p.id])))throw new Error('Refund fee is required for every issued passenger');
    const b={id:bc.id,id_round:bc.id_round,reason:String(v.reason).trim()};if(v.refund_option)b.refund_option=v.refund_option;if(fl.length){b.file=fl[0].file;b.files=fl}
    if(v.kode_dinas_metode_pembayaran)b.kode_dinas_metode_pembayaran=v.kode_dinas_metode_pembayaran;
    const ra=iss.filter(p=>digits(v['fee_'+p.id])).map(p=>({id:p.id,biaya_refund:+digits(v['fee_'+p.id])}));if(ra.length)b.refund_amounts=ra;
    return sendR(r,'PATCH','complete_dinas_booking_cancellation')(b).catch(stale(r))}})});

 /* ---------- reschedule: request (3.8) and process (3.9) ---------- */
 ACT.btdrsq=key=>{const r=S.v,f=find(r,key);D(r).menu=null;if(!f)return;const {t,x,h}=f,W=WHAT(h),dtl=v=>btEmpty(v)?'':String(v).slice(0,16).replace(' ','T');
  const F=h?[{k:'check_in',l:'Check In',t:'date',req:1},{k:'check_out',l:'Check Out',t:'date',req:1}]:[{k:'departure_at',l:DEP(x),t:'dtl',req:1}].concat(btEmpty(x.return_at)?[]:[{k:'return_at',l:RET(x),t:'dtl',req:1}]);
  F.forEach(z=>z.msg='Please fill in the new dates');
  F.push({k:'reason',l:'Reason',t:'area',rows:3,req:1,msg:'Reason is required',w:1});
  F[F.length-2].chk=v=>{const a=h?v.check_in:v.departure_at,b=h?v.check_out:v.return_at;if(h&&(a<t.start_date||b>t.end_date))return 'Dates must be within the trip dates';return a&&b&&b<=a?'The end must be after the start':''};
  form({t:'Reschedule '+W,sub:h?'The current booking stays valid until it is replaced':'The old '+(isRent(x)?'rental':'ticket')+' stays valid until it is replaced',w:520,F,d:h?{check_in:ymdOf(x.check_in),check_out:ymdOf(x.check_out)}:{departure_at:dtl(x.departure_at),return_at:dtl(x.return_at)},ok:'Request',
   go:v=>{const b={id:x.id,id_round:x.id_current_booking_round,reason:String(v.reason).trim()},dt=s=>String(s).replace('T',' ').slice(0,16)+':00';
    if(h)Object.assign(b,{check_in:v.check_in,check_out:v.check_out});else{b.departure_at=dt(v.departure_at);if(v.return_at)b.return_at=dt(v.return_at)}
    return sendR(r,'POST','dinas_request/'+tp(h)+'/reschedule')(b)}})};
 ACT.btdrsp=key=>{const r=S.v,f=find(r,key);if(!f)return;const rs=f.x.after_issue_request,h=String(key).startsWith('1|');
  form({t:'Process Reschedule',sub:'Check with the supplier, then answer the requester',w:480,ok:'Save',
   F:[{k:'available',l:'New schedule',t:'sel',req:1,opts:()=>[['1','Available'],['0','Not available']]},
    Object.assign(rp('biaya_reschedule','Reschedule fee'),{show:v=>v.available==='1'}),
    {k:'reason',l:'Reason',t:'area',rows:3,req:1,msg:'Reason is required',show:v=>v.available==='0',w:1}],
   d:{available:'1',biaya_reschedule:btEmpty(rs.biaya_reschedule)?'':String(Math.round(+rs.biaya_reschedule))},
   extra:v=>v.available==='1'?'<p class="mut small" style="margin:8px 0 0">One fee for the '+(h?'booking':isRent(f.x)?'rental':'ticket')+'. It is added to the reschedule fee of every passenger once all replacements are issued.</p>':'',
   go:v=>sendR(r,'PATCH','process_dinas_reschedule')({id:rs.id,id_round:f.x.id_current_booking_round,available:+v.available,biaya_reschedule:v.available==='1'?+digits(v.biaya_reschedule)||0:0,reason:v.available==='1'?'':String(v.reason).trim()})})};

 /* ---------- rooms (3.10) ---------- */
 const ensureGl=async(r,rid)=>{await load(r,1);const f=find(r,'1|'+rid);if(!f)return;const x=f.x,rm=x.rooms||[];
  if(partner(x)&&rm.length&&rm.every(z=>!btEmpty(z.kode_room_type))&&btEmpty(x.no_gl)&&acc(r,f.t).book){try{const j=await btApi('PATCH','generate_gl_dinas_hotel',{id:x.id});toast(esc(j.message||'GL number generated successfully'))}catch(e){btOops(e)}again(r)}};
 ACT.btdrmc=key=>{const r=S.v,f=find(r,key);if(!f)return;srvWork('Saving…',async()=>{try{const j=await btApi('PATCH','assign_dinas_hotel_rooms',{id:f.x.id,rooms:[]});toast(esc(j.message||'Hotel rooms assigned successfully'))}catch(e){btOops(e)}await ensureGl(r,f.x.id);again(r)})};
 ACT.btdrma=key=>{const r=S.v,f=find(r,key);if(!f)return;run(r,'POST','dinas_hotel_room',{id_hotel:f.x.id},'Hotel room added successfully')};
 ACT.btdrmd=id=>{const r=S.v,[a,b,i]=String(id).split('|'),f=find(r,a+'|'+b);if(!f)return;const z=(f.x.rooms||[])[+i];if(!z)return;
  recAsk({t:'Delete Room',msg:esc('Are you sure you want to delete room '+(+i+1)+'?'),ok:'Delete',d:1,go:()=>srvWork('Saving…',async()=>{try{const j=await btApi('DELETE','dinas_hotel_room',{id:z.id});toast(esc(j.message||'Hotel room deleted successfully'))}catch(e){btOops(e)}await ensureGl(r,f.x.id);again(r)})})};
 ACT.btdrme=id=>srvWork('Loading…',async()=>{const r=S.v,[a,b,i]=String(id).split('|'),f=find(r,a+'|'+b);if(!f)return;const {t,l,x}=f,z=(x.rooms||[])[+i];if(!z)return;
  let rt=[];try{const hs=btIsCand(t)||t.nik?await hotels(l.destination_city,t.nik,btIsCand(t)?t.kode_candidate:''):[],ho=hs.find(q=>q.kode===x.kode_hotel);rt=ho&&(ho.room_types||[]).length?ho.room_types:(await types()).room_types||[]}catch(e){btOops(e);return}
  const bf=z.breakfast_included!=null?z.breakfast_included:x.breakfast_requested,d={kode_room_type:z.kode_room_type||'',smoking_room:String(+btYes(z.smoking_room)),breakfast_included:bf==null?'':String(+btYes(bf))};
  form({t:'Edit Room '+(+i+1),sub:'Hotel: '+(x.nama_hotel||x.hotel_lainnya||'-'),w:560,ok:'Save Changes',d,
   F:[{k:'kode_room_type',l:'Room Type',t:'sel',opts:()=>rt.map(q=>[q.kode,q.nama])},{k:'smoking_room',l:'Smoking',t:'sel',opts:()=>[['0','Non-smoking'],['1','Smoking']]},{k:'breakfast_included',l:'Breakfast',t:'sel',opts:()=>[['1','Yes'],['0','No']]}],
   go:async v=>{const ch={id:z.id};['kode_room_type','smoking_room','breakfast_included'].forEach(k=>{if(String(v[k]||'')!==String(d[k]))ch[k]=k==='kode_room_type'?v[k]||'':v[k]===''?null:+v[k]});
    if(Object.keys(ch).length===1){ensureGl(r,x.id);return {silent:1}}
    try{return await btApi('PATCH','assign_dinas_hotel_rooms',{id:x.id,rooms:[ch]})}finally{ensureGl(r,x.id)}}})});

 /* ---------- cancel a row, a route, the trip; close the trip ---------- */
 ACT.btdcxr=key=>{const r=S.v,f=find(r,key);D(r).menu=null;if(!f)return;const {x,h}=f,W=WHAT(h),om=r===BTOM;
  btReason({t:'Cancel '+W,sub:'Not deleted: the '+W+' stays as canceled history',ok:'Cancel '+W,go:reason=>sendR(r,'DELETE',om?(h?'dinas_hotel':'dinas_transport'):'dinas_request/'+tp(h))({id:x.id,reason}).then(j=>{toast(esc(j.message||W+' canceled successfully'));return j})})};
 ACT.btdlcx=id=>{const r=S.v;D(r).menu=null;btReason({t:'Cancel Route',sub:'Not deleted: the Route stays as canceled history',ok:'Cancel Route',go:reason=>sendR(r,'DELETE','dinas_request/destination')({id:+id,reason}).then(said)})};
 ACT.btdrcx=()=>{const r=S.v,t=D(r).data;btReason({t:'Cancel Trip',sub:'Your superior decides. The trip stays active until then',ok:'Request Cancellation',go:reason=>sendR(r,'PATCH','dinas_request/cancel')({id:t.id,revision:t.revision,reason}).then(said)})};
 ACT.btdccx=()=>{const r=S.v,t=D(r).data;btReason({t:'Cancel Trip',sub:'Not deleted: the Trip stays as canceled history',ok:'Cancel Trip',go:reason=>sendR(r,'PATCH','cancel_dinas_candidate')({id:t.id,reason}).then(j=>{toast(esc(j.message||'Dinas canceled successfully'));return j})})};
 ACT.btdfin=()=>{const r=S.v,t=D(r).data,om=r===BTOM,st=btYmd(btDate(t.start_date)>today()?today():btDate(t.start_date)),td=btYmd(today());
  form({t:'Close Trip',sub:'Enter the actual return date',w:420,ok:'Close Trip',d:{actual_return_date:td},
   F:[{k:'actual_return_date',l:'Actual Return Date',t:'date',req:1,msg:'Please select a date',chk:v=>v.actual_return_date<st||v.actual_return_date>td?'Pick a date from '+btD(st)+' to today':''}],
   go:v=>sendR(r,om?'POST':'PATCH',om?'finish_dinas':'dinas_request/finish')({id:t.id,actual_return_date:v.actual_return_date})})};

 /* ---------- 4.1 Edit Trip (OM: PUT dinas_header, A1) ---------- */
 ACT.btdhed=()=>{const r=S.v,t=D(r).data,om=r===BTOM,d={purpose:t.purpose||'',deskripsi:t.deskripsi||'',start_date:ymdOf(t.start_date),end_date:ymdOf(t.end_date)};
  form({t:'Edit Trip',sub:'Purpose, description and dates',w:520,ok:'Save Changes',d,
   F:[{k:'purpose',l:'Purpose',t:'text',req:1,w:1},{k:'deskripsi',l:'Description',t:'area',rows:3,w:1},{k:'start_date',l:'Start Date',t:'date',req:1},
    {k:'end_date',l:'End Date',t:'date',req:1,chk:v=>v.end_date&&v.start_date&&v.end_date<v.start_date?'The end date cannot be before the start date':''}],
   go:v=>{const b={id:t.id};Object.keys(d).forEach(k=>{const n=String(v[k]||'').trim();if(n!==d[k])b[k]=n});if(Object.keys(b).length===1)return Promise.resolve({silent:1});
    return sendR(r,'PUT',om?'dinas_header':'dinas_request/header')(b)}})};
 /* ---------- 4.3 routes ---------- */
 const routeForm=(r,t,l)=>{const om=r===BTOM,act=(t.destinations||[]).filter(z=>!legOff(z)),last=act[act.length-1],lab={};
  const d=l?{origin_city:l.origin_city,destination_city:l.destination_city,departure_date:ymdOf(l.departure_date),return_date:ymdOf(l.return_date)}:{origin_city:last?last.destination_city:'',destination_city:'',departure_date:'',return_date:''};
  if(l){lab.origin_city=l.nama_origin_city;lab.destination_city=l.nama_destination_city}else if(last)lab.origin_city=last.nama_destination_city;
  form({t:l?'Edit Route '+l.seq:'Add Route',sub:l?'Origin, destination and dates':'Added after the last route',w:640,ok:l?'Save Changes':'Add',d,lab,
   F:[{k:'origin_city',l:'Origin City',t:'pick',req:1,pick:{search:cities}},{k:'destination_city',l:'Destination City',t:'pick',req:1,pick:{search:cities}},
    {k:'departure_date',l:'Departure Date',t:'date',req:1},{k:'return_date',l:'Return Date (round trip)',t:'date',chk:v=>v.return_date&&v.return_date<v.departure_date?'The return date must not be before the departure':''}],
   go:v=>{const b={origin_city:v.origin_city,destination_city:v.destination_city,departure_date:v.departure_date,return_date:v.return_date||''};if(l)b.id=l.id;else b.id_dinas=t.id;
    return sendR(r,l?'PUT':'POST',om?'dinas_destination':'dinas_request/destination')(b)}})};
 ACT.btdlad=()=>{const r=S.v;routeForm(r,D(r).data,null)};
 ACT.btdled=id=>{const r=S.v,t=D(r).data;D(r).menu=null;routeForm(r,t,(t.destinations||[]).find(l=>String(l.id)===String(id)))};

 /* ---------- 4.2 passengers ---------- */
 ACT.btdpxe=id=>{const r=S.v,t=D(r).data,p=(t.passengers||[]).find(z=>String(z.id)===String(id));if(p)paxForm(r,t,p)};
 ACT.btdgst=()=>{const r=S.v;paxForm(r,D(r).data,null)};
 const paxForm=(r,t,p)=>{const om=r===BTOM,ty=p?paxType(p):'Guest',emp=ty==='Employee',cf=ty==='Candidate'||ty==='Family';
  const F=emp?[]:[{k:'guest_name',l:'Name',t:'text',max:100,req:1},{k:'guest_ktp',l:'KTP',t:'text',max:20,req:!cf,chk:v=>!v.guest_ktp||/^\d{16}$/.test(v.guest_ktp)?'':'The KTP number has 16 digits'},{k:'guest_phone',l:'Phone',t:'text',max:20,req:!cf},
   {k:'guest_gender',l:'Gender',t:'sel',opts:()=>[['L','Male'],['P','Female']]},{k:'guest_birth_date',l:'Birth Date',t:'date'}];
  F.push({k:'passport_number',l:'Passport Number',t:'text',max:30},{k:'passport_expiry',l:'Passport Expiry',t:'date'});
  const d=p?{guest_name:p.guest_name||p.nama||'',guest_ktp:p.guest_ktp||'',guest_phone:p.guest_phone||'',guest_gender:p.guest_gender||'',guest_birth_date:ymdOf(p.guest_birth_date),passport_number:p.passport_number||'',passport_expiry:ymdOf(p.passport_expiry)}:null;
  form({t:!p?'Add Guest':emp?'Edit Employee Passport':cf?'Edit Passenger':'Edit Guest',sub:emp?(p.nama||'')+': identity comes from biodata':'Guest data for tickets and hotel',w:640,ok:p?'Save Changes':'Add',F,d,
   go:v=>{const b={passport_number:v.passport_number||'',passport_expiry:v.passport_expiry||''};if(!emp)['guest_name','guest_ktp','guest_phone','guest_gender','guest_birth_date'].forEach(k=>b[k]=v[k]||'');
    if(p)b.id=p.id;else b.id_dinas=t.id;return sendR(r,p?'PUT':'POST',om?'dinas_passenger':p?'dinas_request/passenger':'dinas_request/guest')(b)}})};
 ACT.btdpxd=id=>{const r=S.v,t=D(r).data,p=(t.passengers||[]).find(z=>String(z.id)===String(id));if(!p)return;const om=r===BTOM,b=back();
  recAsk({t:'Remove Guest',msg:esc('Remove '+(p.nama||'this guest')+' from the trip?')+'<br>Issued tickets and bookings stay as history.',ok:'Remove',d:1,
   go:()=>srvWork('Saving…',async()=>{try{const j=await call(r,'DELETE',om?'dinas_passenger':'dinas_request/guest',{id:p.id});toast(esc(j.message||'Guest removed successfully'))}catch(e){btOops(e)}if(b){S.modal=b;render()}})})};
 ACT.btdfam=()=>srvWork('Loading…',async()=>{const r=S.v,t=D(r).data;let fam=[];
  try{fam=((await btApi('GET','dinas_candidate_family?kode='+enc(t.kode_candidate))).data||{}).family||[]}catch(e){btOops(e);return}
  const used=(t.passengers||[]).filter(p=>btEmpty(p.canceled_at)).map(p=>String(p.id_candidate_family));
  form({t:'Add Family',sub:"From the candidate's family data",w:520,ok:'Add',
   F:[{k:'id_candidate_family',l:'Family Member',t:'sel',req:1,opts:()=>fam.filter(z=>!used.includes(String(z.id))).map(z=>[String(z.id),(z.nama||'-')+(z.hubungan||z.nama_hubungan?' ('+(z.hubungan||z.nama_hubungan)+')':'')])},
    {k:'passport_number',l:'Passport Number',t:'text',max:30},{k:'passport_expiry',l:'Passport Expiry',t:'date'}],
   go:v=>sendR(r,'POST','dinas_passenger')({id_dinas:t.id,id_candidate_family:+v.id_candidate_family,passport_number:v.passport_number||'',passport_expiry:v.passport_expiry||''})})});

 /* ---------- 4.4 / 4.5 transport and hotel rows ---------- */
 const rowForm=(r,t,l,x,h)=>srvWork('Loading…',async()=>{const om=r===BTOM,ret=om?'':'dinas_request/';let ty,hs=[],al=[];
  try{ty=await types();al=await agents();if(h)hs=btIsCand(t)?await hotels(l.destination_city,'',t.kode_candidate):t.nik?await hotels(l.destination_city,t.nik):[]}catch(e){btOops(e);return}
  const TT=ty.transport_types||[],pax=(t.passengers||[]).filter(p=>btEmpty(p.canceled_at)),cur=x?(x.passengers||[]).filter(p=>!p.passenger_removed).map(p=>String(p.id_passenger)):pax.map(p=>String(p.id));
  const locked=x?(x.passengers||[]).filter(issued).map(p=>String(p.id_passenger)):[];
  /* the locations of the two cities, for every location type (the form is synchronous) */
  const LT=[...new Set(TT.map(z=>z.kode_location_type).filter(Boolean))],LO={};
  if(!h)try{for(const lt of LT){LO['o'+lt]=await locs(l.origin_city,lt);LO['d'+lt]=await locs(l.destination_city,lt)}}catch(e){btOops(e);return}
  const ltOf=v=>(TT.find(z=>z.kode===v.kode_transport_type)||{}).kode_location_type||'';
  const opsAll=await ops('').catch(()=>[]);
  const pxF=pax.map(p=>({k:'px_'+p.id,l:(p.nama||p.guest_name||'-')+(btYes(p.is_candidate)?' (candidate)':!btEmpty(p.id_candidate_family)?' (family)':p.passenger_type==='guest'?' (guest)':''),t:'tog'}));
  const inTrip=s=>!s||String(s).slice(0,10)>=ymdOf(t.start_date)&&String(s).slice(0,10)<=ymdOf(t.end_date);
  let F,d;
  if(!h){F=[{k:'kode_transport_type',l:'Transport Type',t:'sel',req:1,opts:()=>TT.map(z=>[z.kode,z.nama+(btYes(z.is_intercity)?'':' (local)')]),clr:['origin_location','destination_location','kode_operator_requested','kode_operator']},
    {k:'departure_at',l:'Departure',lf:v=>isRent(v)?'Pick up':'Departure',t:'dtl',req:1,chk:v=>inTrip(v.departure_at)?'':'Dates must be within the trip dates'},
    {k:'origin_location',l:'Origin ('+(l.nama_origin_city||'-')+')',t:'sel',req:1,show:v=>!!ltOf(v),opts:v=>(LO['o'+ltOf(v)]||[]).map(z=>[z.kode,'('+(z.short_code||'')+') '+z.nama])},
    {k:'destination_location',l:'Destination ('+(l.nama_destination_city||'-')+')',t:'sel',req:1,show:v=>!!ltOf(v),opts:v=>(LO['d'+ltOf(v)]||[]).map(z=>[z.kode,'('+(z.short_code||'')+') '+z.nama])},
    {k:'origin_text',l:'Origin',t:'text',max:255,req:1,show:v=>!ltOf(v)},{k:'destination_text',l:'Destination',t:'text',max:255,req:1,show:v=>!ltOf(v)}];
   if(!btIsCand(t))F.push({k:'return_at',l:'Return (round trip)',lf:v=>isRent(v)?'Drop off':'Return (round trip)',t:'dtl',chk:v=>!v.return_at?'':!inTrip(v.return_at)?'Dates must be within the trip dates':v.return_at<=v.departure_at?(isRent(v)?'The drop off must be after the pick up':'The return must be after the departure'):''});
   F.push({k:'kode_operator_requested',l:'Operator Requested',t:'sel',opts:v=>opsAll.filter(z=>z.kode_transport_type===v.kode_transport_type||btEmpty(z.kode_transport_type)).map(z=>[z.kode,z.nama])});
   if(om)F.push({k:'kode_operator',l:'Operator (final)',t:'sel',opts:v=>opsAll.filter(z=>z.kode_transport_type===v.kode_transport_type).map(z=>[z.kode,z.nama])},...agentF(al).map(z=>Object.assign({},z,{show:v=>v.kode_transport_type!=='RENTAL'&&(!z.show||z.show(v))})));
   const dt=v=>btEmpty(v)?'':String(v).slice(0,16).replace(' ','T');
   d=x?Object.assign({kode_transport_type:x.kode_transport_type||'',departure_at:dt(x.departure_at),return_at:dt(x.return_at),origin_location:x.origin_location||'',destination_location:x.destination_location||'',
    origin_text:x.origin_text||'',destination_text:x.destination_text||'',kode_operator_requested:x.kode_operator_requested||'',kode_operator:x.kode_operator||'',deskripsi:x.deskripsi||''},agentInit(x)):
    {kode_transport_type:'',departure_at:l.departure_date?ymdOf(l.departure_date)+'T08:00':'',deskripsi:''}}
  else{F=[{k:'kode_hotel',l:'Hotel ('+(l.nama_destination_city||'-')+')',t:'sel',opts:()=>hs.map(z=>[z.kode,z.nama+(z.nama_hotel_stars?' · '+z.nama_hotel_stars:'')])},
    {k:'hotel_lainnya',l:'Other Hotel (if not in the list)',t:'text',max:255,show:v=>!v.kode_hotel,chk:v=>v.kode_hotel||String(v.hotel_lainnya||'').trim()?'':'Pick a hotel or fill in another hotel'},
    {k:'check_in',l:'Check-in',t:'date',req:1,chk:v=>inTrip(v.check_in)?'':'Dates must be within the trip dates'},
    {k:'check_out',l:'Check-out',t:'date',req:1,chk:v=>!inTrip(v.check_out)?'Dates must be within the trip dates':v.check_out<=v.check_in?'The check-out must be after the check-in':''},
    (x&&(x.rooms||[]).length)?null:{k:'jumlah_kamar',l:'Rooms',t:'text',max:2,req:1,chk:v=>/^\d+$/.test(v.jumlah_kamar)&&+v.jumlah_kamar>=1&&+v.jumlah_kamar<=50?'':'Jumlah Kamar must be 1 to 50'},
    {k:'breakfast_requested',l:'Breakfast Requested',t:'yn'}].filter(Boolean);
   d=x?{kode_hotel:x.kode_hotel||'',hotel_lainnya:x.hotel_lainnya||'',check_in:ymdOf(x.check_in),check_out:ymdOf(x.check_out),jumlah_kamar:String(x.jumlah_kamar||1),breakfast_requested:x.breakfast_requested==null?'':String(+btYes(x.breakfast_requested)),deskripsi:x.deskripsi||''}:
    {check_in:ymdOf(l.departure_date),check_out:ymdOf(l.return_date)||'',jumlah_kamar:'1',breakfast_requested:'',deskripsi:''}}
  F.push({g:'Passengers *'},...pxF,{k:'deskripsi',l:'Note',t:'area',rows:2,w:1});
  pax.forEach(p=>d['px_'+p.id]=cur.includes(String(p.id)));
  const W=WHAT(h);
  form({t:(x?'Edit ':'Add ')+W,sub:'Route '+l.seq+': '+(l.nama_origin_city||'-')+' → '+(l.nama_destination_city||'-'),w:760,ok:x?'Save Changes':'Add',F,d,
   extra:()=>(h&&x&&(x.rooms||[]).length?'<p class="mut small" style="margin:8px 0 0">'+esc('Rooms: '+x.jumlah_kamar+' (add or delete rooms in the trip detail)')+'</p>':'')+(locked.length?'<p class="mut small" style="margin:8px 0 0">Already issued passengers stay on this row: cancel the row to remove them.</p>':''),
   go:v=>{const ps=pax.filter(p=>v['px_'+p.id]||locked.includes(String(p.id))).map(p=>p.id);if(!ps.length)throw new Error('Select at least one passenger');
    let b;
    if(!h){const lt=ltOf(v);b={deskripsi:String(v.deskripsi||'').trim(),passengers:ps,kode_transport_type:v.kode_transport_type,origin_location:lt?v.origin_location:'',destination_location:lt?v.destination_location:'',
      origin_text:lt?'':String(v.origin_text||'').trim(),destination_text:lt?'':String(v.destination_text||'').trim(),departure_at:String(v.departure_at).replace('T',' ').slice(0,16),
      return_at:btIsCand(t)||!v.return_at?'':String(v.return_at).replace('T',' ').slice(0,16),kode_operator_requested:v.kode_operator_requested||''};
     if(om)Object.assign(b,{kode_operator:v.kode_operator||''},v.agent?agentBody(v):{kode_travel_agent:'',travel_agent_text:''})}
    else{b={deskripsi:String(v.deskripsi||'').trim(),passengers:ps,kode_hotel:v.kode_hotel||'',hotel_lainnya:v.kode_hotel?'':String(v.hotel_lainnya||'').trim(),jumlah_kamar:parseInt(v.jumlah_kamar,10)||+(x&&x.jumlah_kamar)||1,
     breakfast_requested:v.breakfast_requested===''?'':v.breakfast_requested,check_in:v.check_in,check_out:v.check_out}}
    if(x)b.id=x.id;else b.id_destination=l.id;
    return sendR(r,x?'PUT':'POST',om?(h?'dinas_hotel':'dinas_transport'):ret+tp(h))(b)}})});
 ACT.btdaddt=id=>{const r=S.v,t=D(r).data,l=(t.destinations||[]).find(z=>String(z.id)===String(id));if(l)rowForm(r,t,l,null,false)};
 ACT.btdaddh=id=>{const r=S.v,t=D(r).data,l=(t.destinations||[]).find(z=>String(z.id)===String(id));if(l)rowForm(r,t,l,null,true)};
 ACT.btdedr=key=>{const r=S.v,f=find(r,key);D(r).menu=null;if(f)rowForm(r,f.t,f.l,f.x,f.h)};
}
