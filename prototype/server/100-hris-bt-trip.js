/* ===== Business Trip · Business Trip Request, Accommodation & Transport and Realisation, as in the old HRIS app (the user, 09-12-2026) =====
   Old app: lib/modules/ess/om_transaction/{dinas_reservation, transport_accommodation} (spec: recruitment-parity/specs/spec-bt-A-list-at-realisation.md).
   API: the old routes of hris-backend through /hris-api/business-trip/ (BusinessTripController): GET trn_dinas, dinas_request/reschedule/approvals,
   PATCH dinas_request/reschedule/decision, GET|PATCH dinas_realization, PATCH dinas_realization_cancel, GET dinas_types.
   Rights (User Group): menu /ess_dinas_reservation (view) + Add (create) / Edit (edit, reschedule) / Approve (confirm) / Delete (cancel) /
   Unpost (refund) / Post (finish); menu /ess_transport_accommodation (view) + Edit (book, edit) / Add (create_room) / Post (issue, close) /
   Delete (cancel). The detail of a trip is in 101, the create wizard in 105. Texts are those of the old screens. */
const BTREQ='/ess_dinas_reservation',BTOM='/ess_transport_accommodation';
/* the old access keys → the HRIS menu buttons (BusinessTripAccess::ACTIONS) */
const BTKEY={
 'ess.view':[BTREQ,null],'ess.create':[BTREQ,'Add'],'ess.create_for_all':[BTREQ,'Add'],'ess.create_guest':[BTREQ,'Add'],'ess.edit':[BTREQ,'Edit'],
 'ess.reschedule':[BTREQ,'Edit'],'ess.confirm':[BTREQ,'Approve'],'ess.cancel':[BTREQ,'Delete'],'ess.refund':[BTREQ,'Unpost'],'ess.finish':[BTREQ,'Post'],
 'om.view':[BTOM,null],'om.book':[BTOM,'Edit'],'om.edit':[BTOM,'Edit'],'om.create_room':[BTOM,'Add'],'om.issue':[BTOM,'Post'],'om.close_trip':[BTOM,'Post'],
 'om.cancel':[BTOM,'Delete'],'om.cancel_trip':[BTOM,'Delete'],'om.create':[BTOM,'Add']};
const btCan=k=>{const m=BTKEY[k];if(!m)return false;return canMenu(m[0])&&(!m[1]||xBtn(m[0],m[1]))};
/* ---------- labels, tones and formats of the old app (DinasTone, omStatusChip, dinasStatusText) ---------- */
const BTTONE={blue:['#1D4ED8','#EFF5FF','#BFD3FE','#2563EB'],amber:['#92400E','#FFFBEB','#FDE68A','#D97706'],green:['#166534','#F0FDF4','#BBF7D0','#16A34A'],
 red:['#B91C1C','#FEF2F2','#FECACA','#DC2626'],grey:['#334155','#F1F4F8','#DCE1EA','#64748B']};
const btPill=(t,k,tip)=>{const c=BTTONE[k]||BTTONE.grey;return '<span class="bt-pill" style="color:'+c[0]+';background:'+c[1]+';border-color:'+c[2]+'"'+(tip?' title="'+esc(tip)+'"':'')+'>'+esc(t)+'</span>'};
const btChipTone=t=>{const s=String(t||'').toLowerCase();return /reject|cancel/.test(s)?'red':(s.includes('issued')||s.startsWith('approved')||s==='finished')?'green':s.includes('booked')?'blue':'amber'};
const btStatusChip=(t,tip)=>btPill(t||'-',btChipTone(t),tip);
const BTSTATUS=[['Pending Superior','Waiting Leader'],['Pending OM','Waiting Office Management'],['Approved','Approved'],['Finished','Finished'],['Rejected','Rejected'],['Canceled','Canceled']];
const btIsCand=t=>!!(t&&t.kode_candidate);
const btStatusText=t=>{const s=t&&t.status;if(!s)return '-';if(s==='Pending Superior')return 'Waiting Leader';if(s==='Pending OM')return 'Waiting Office Management';
 if(s==='Approved')return btIsCand(t)?'Approved by OM':btYes(t.is_golden_ticket)||t._golden?'Approved (Golden ticket)':'Approved by Manager';
 if(s==='Canceled')return btIsCand(t)?'Canceled by OM':'Canceled by Employee';return s};
const btNext=s=>({'Pending Superior':'The leader needs to approve this trip','Pending OM':'Office Management needs to approve this trip','Approved':'Booking handled by Office Management',
 'Rejected':'Open the trip to see the reason','Canceled':'Open the trip to see the reason'})[s]||'';
const btEmpty=v=>v==null||v===''||v==='null'||v==='-';
const BTMON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],BTMONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const btDate=v=>{if(btEmpty(v))return null;const s=String(v),d=new Date(/T/.test(s)?s:s.length>10?s.replace(' ','T'):s+'T00:00:00');return isNaN(d)?null:d};
const btD=(v,yy)=>{const d=btDate(v);if(!d)return btEmpty(v)?'-':String(v);return String(d.getDate()).padStart(2,'0')+' '+BTMON[d.getMonth()]+(yy===0?'':' '+(yy?String(d.getFullYear()).slice(2):d.getFullYear()))};
const btDTm=v=>{const d=btDate(v);if(!d)return btEmpty(v)?'-':String(v);return btD(v)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const btRp=v=>v==null||v===''?'-':'Rp '+Math.round(+v||0).toLocaleString('id-ID');
const btYmd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const btTraveller=t=>btIsCand(t)?'Candidate '+((t.candidate||{}).nama||t.nama_candidate||'-'):btYes(t.employee_travels)?(t.nama_employee||'-'):'Guest trip, sponsor '+(t.nama_employee||'-');
const btTravellerLabel=t=>btIsCand(t)?'Candidate '+((t.candidate||{}).nama||t.nama_candidate||'-')+' ('+t.kode_candidate+')':btYes(t.employee_travels)?(t.nama_employee||'-')+' ('+t.nik+')':'Guest trip, sponsor '+(t.nama_employee||'-')+' ('+t.nik+')';
const btReapproval=t=>btYes(t.ever_approved_final)&&/^Pending/.test(t.status||'');
const btClosed=t=>['Rejected','Canceled','Finished'].includes(t&&t.status);
/* a message of the server in the toast of the old app */
/* a list that could not be read says so on the screen, with Try again: it must never look like "no data" (16-12-2026) */
const btErr=(t,m,act)=>'<div class="banner" role="alert">'+ic('alert',18)+'<span><b>'+esc(t)+'</b> '+esc(m||'')+'</span></div><p style="margin:10px 0">'+B('Try again',act,{sm:1,i:'refresh'})+'</p>';
const btOops=e=>toast('Oops! Something went wrong. '+esc(e&&e.message||e),'err');
{[['bed','<path d="M2 20V8M2 16h20M22 20v-8a2 2 0 0 0-2-2H10v6"/><circle cx="6" cy="12" r="2"/>'],['ticket','<path d="M3 9a3 3 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v2M13 11v2M13 17v2"/>'],
  ['replay','<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'],['undo','<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'],['hist','<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>'],
  ['eventr','<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16h6M13 14l2 2-2 2"/>'],['clip','<path d="m21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>'],
  ['flag','<path d="M4 22V4a1 1 0 0 1 1-1h12l-2 5 2 5H5"/>'],['luggage','<rect x="6" y="6" width="12" height="15" rx="2"/><path d="M9 6V3h6v3M10 10v7M14 10v7"/>'],['mon','<path d="M2 12h20M12 2v20"/>'],
  ['receipt','<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 2 2V2l-2 2-3-2-3 2-3-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/>'],['dots','<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'],
  ['hour','<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2"/>'],
  ['refresh','<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'],['xx','<path d="M18 6 6 18M6 6l12 12"/>'],['tune','<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'],
  ['taskok','<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'],['info','<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'],['lock','<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'],
  ['warn','<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>'],['money','<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/>'],
  ['trash','<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>']].forEach(([k,v])=>{if(!IC[k])IC[k]=v});
 const s=document.createElement('style');s.textContent=
 '.bt-pill{display:inline-flex;align-items:center;gap:4px;border:1px solid;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:600;white-space:nowrap;line-height:1.45}'+
 '.bt-split{display:flex;gap:12px;align-items:flex-start}.bt-left{width:340px;flex:none}.bt-right{flex:1;min-width:0}@media(max-width:1199px){.bt-left{width:320px}}'+
 /* the list stays in view while the detail scrolls: it sticks under the top bar and scrolls on its own */
 '@media(min-width:1000px){.bt-left{position:sticky;top:calc(62px / var(--mz,1))}.bt-left .bt-lp{max-height:calc((100vh - 74px) / var(--mz,1));overflow-y:auto;overscroll-behavior:contain;padding-top:0}'+
 '.bt-left .bt-tb{position:sticky;top:0;z-index:2;background:#fff;padding-top:12px;padding-bottom:8px;margin-bottom:2px}}'+
 '@media(max-width:999px){.bt-split{display:block}.bt-left{width:auto}.bt-split.sel .bt-left{display:none}.bt-split:not(.sel) .bt-right{display:none}}'+
 '.bt-lp{background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:12px}.bt-tb{display:flex;gap:6px;align-items:center;margin-bottom:10px}.bt-tb input{flex:1;min-width:0}'+
 '.bt-ib{all:unset;cursor:pointer;position:relative;display:grid;place-items:center;width:34px;height:34px;border:1px solid #E2E8F0;border-radius:10px;color:#475569;background:#fff}.bt-ib:hover{background:#F8FAFC}.bt-ib:disabled{opacity:.35;cursor:not-allowed;background:#fff}.bt-ib.on{border-color:#2563EB;color:#2563EB}.bt-ib:focus-visible{outline:2px solid #2563EB}'+
 '.bt-ib b{position:absolute;top:-6px;right:-6px;background:#2563EB;color:#fff;border-radius:999px;font-size:10px;min-width:16px;height:16px;display:grid;place-items:center;padding:0 3px}'+
 '.bt-mg{font-size:11px;font-weight:700;color:#64748B;margin:12px 2px 6px;text-transform:none}.bt-mg:first-child{margin-top:0}'+
 '.bt-tile{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;border:1px solid #E2E8F0;border-radius:10px;padding:10px;margin-bottom:8px;background:#fff}.bt-tile:hover{border-color:#BFDBFE}.bt-tile.on{background:#EFF6FF;border-color:#BFDBFE}.bt-tile:focus-visible{outline:2px solid #2563EB}'+
 '.bt-tile .t1{display:flex;gap:6px;align-items:center}.bt-tile .tt{flex:1;min-width:0;font-size:12.5px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-tile .l2{font-size:12px;color:#334155;margin-top:3px}.bt-tile .mt{display:flex;gap:8px;font-size:11.5px;color:#64748B;margin-top:4px}.bt-tile .mt span:first-child{flex:1}'+
 '.bt-tile.om{border-radius:14px;padding:12px 14px}.bt-tile.om.on{background:#EFF5FF;border:2px solid #2563EB;padding:11px 13px}.bt-tile .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}'+
 '.bt-af{display:flex;gap:6px;align-items:center;font-size:11.5px;color:#475569;margin-bottom:8px}.bt-af span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-af button{all:unset;cursor:pointer;color:#2563EB;font-weight:600}'+
 '.bt-emp{text-align:center;color:#64748B;font-size:12.5px;padding:28px 8px;white-space:pre-line}.bt-pg{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-top:8px;font-size:12px;color:#64748B}'+
 '.bt-none{background:#fff;border:1px solid #E2E8F0;border-radius:16px;min-height:360px;display:grid;place-items:center;color:#64748B;text-align:center;font-size:13px}.bt-none svg{display:block;margin:0 auto 8px;color:#94A3B8}'+
 '.bt-dock{position:fixed;inset:0;z-index:60}.bt-dock .bg{position:absolute;inset:0;background:rgba(0,0,0,.04)}.bt-dock .pn{position:absolute;left:0;top:0;bottom:0;width:300px;background:#fff;border-right:1px solid #E2E8F0;box-shadow:8px 0 24px rgba(15,23,42,.08);display:flex;flex-direction:column;animation:btdk .18s ease-out}'+
 '@keyframes btdk{from{transform:translateX(-100%)}to{transform:none}}.bt-dock .dh{display:flex;align-items:center;padding:16px;border-bottom:1px solid #E2E8F0;font-weight:700}.bt-dock .db{flex:1;overflow:auto;padding:8px 16px}.bt-dock .df{border-top:1px solid #E2E8F0;padding:10px 16px;text-align:right}'+
 '.bt-dock h4{font-size:12px;font-weight:600;color:#475569;margin:14px 0 6px}.bt-dock label{display:flex;gap:8px;align-items:center;font-size:12.5px;padding:5px 0;cursor:pointer}.bt-dock label.on{font-weight:600;color:#2563EB}'+
 '.bt-seg{display:inline-flex;gap:4px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:4px}.bt-seg button{all:unset;cursor:pointer;padding:8px 16px;border-radius:12px;font-size:12.5px;font-weight:600;color:#475569;display:inline-flex;gap:6px;align-items:center}'+
 '.bt-seg button.on{background:#0F172A;color:#fff}.bt-seg.lt button.on{background:#EFF5FF;color:#1D4ED8}.bt-seg button:focus-visible{outline:2px solid #2563EB}.bt-seg .bd{background:#D97706;color:#fff;border-radius:999px;font-size:10.5px;padding:0 6px;min-width:10px;text-align:center}'+
 '.bt-qc{display:flex;gap:12px;overflow-x:auto;padding-bottom:4px;margin-bottom:12px}.bt-q{all:unset;box-sizing:border-box;cursor:pointer;flex:1 0 190px;display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:12px;position:relative}'+
 '.bt-q .i{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;flex:none}.bt-q .n{font-size:24px;font-weight:700;line-height:1}.bt-q .l{font-size:12.5px;font-weight:600;margin-top:4px}.bt-q .h{font-size:11px;color:#64748B}.bt-q:focus-visible{outline:2px solid #2563EB}.bt-q .ck{position:absolute;top:8px;right:8px}'+
 '.ov.bt-sd{justify-content:flex-end;align-items:stretch;padding:0;background:rgba(15,23,42,.35)}.ov.bt-sd .drw{width:min(540px,100%);border-radius:20px 0 0 20px;animation:btSdIn .22s ease-out}'+
 '.ov.bt-sd .drw .dh{padding:18px 22px}.ov.bt-sd .drw .db{padding:16px 22px;background:#F8FAFC}.ov.bt-sd .drw .db>*{max-width:none}.ov.bt-sd .drw .df{padding:12px 22px}'+
 '@keyframes btSdIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){.ov.bt-sd .drw{animation:none}}'+
 '.bt-rq{background:#fff;border:1px solid #E2E8F0;border-radius:14px;margin-bottom:14px;overflow:hidden;box-shadow:0 1px 2px rgba(15,23,42,.04)}.bt-rq .hd{display:flex;gap:12px;align-items:center;padding:14px 16px}'+
 '.bt-rq .av{width:40px;height:40px;border-radius:999px;background:#EEF2FF;color:#4338CA;display:grid;place-items:center;font-weight:700;font-size:13px;flex:none}.bt-rq .nm{flex:1;min-width:0}.bt-rq .nm b{display:block;font-size:14px;color:#0F172A}.bt-rq .nm span{font-size:12px;color:#64748B}'+
 '.bt-rq .ch{display:inline-flex;gap:5px;align-items:center;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:600;flex:none}.bt-rq .ch.h{background:#FFFBEB;color:#B45309}.bt-rq .ch.t{background:#EFF5FF;color:#1D4ED8}'+
 '.bt-rq .inf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px;padding:0 16px 12px}.bt-rq .inf span{display:block;font-size:10.5px;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin-bottom:1px}.bt-rq .inf b{display:block;font-size:12.5px;color:#0F172A;font-weight:600}.bt-rq .inf i{display:block;font-style:normal;font-size:12px;color:#475569}'+
 '.bt-rq .cg{margin:0 16px 12px;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden}.bt-rq .cg table{width:100%;border-collapse:collapse;font-size:12.5px}.bt-rq .cg th{background:#F8FAFC;text-align:left;font-size:11px;font-weight:600;color:#64748B;padding:7px 10px}.bt-rq .cg td{padding:8px 10px;border-top:1px solid #F1F5F9;color:#0F172A}'+
 '.bt-rq .cg td.o{color:#64748B}.bt-rq .cg tr.x td.n{color:#B45309;font-weight:700}.bt-rq .cg tr.x td.o{text-decoration:line-through}.bt-rq .cg .s{color:#94A3B8;font-size:11px;font-weight:400}'+
 '.bt-rq .why{display:block;margin:0 16px 12px;background:#F8FAFC;border-left:3px solid #CBD5E1;border-radius:0 8px 8px 0;padding:8px 12px;font-size:12.5px;font-weight:400;color:#334155;text-transform:none;letter-spacing:normal}.bt-rq .why span{font-weight:400;display:block;font-size:10.5px;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px}'+
 '.bt-rq .ft{display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;background:#FBFBFD;border-top:1px solid #F1F5F9}.bt-rq .sk{padding:0 16px 12px;font-size:12px;color:#94A3B8}'+
 '@media (max-width:560px){.bt-rq .inf{grid-template-columns:1fr}.ov.bt-sd .drw{border-radius:0}}'+
 '.bt-real .tw td,.bt-real .tw th{white-space:nowrap}.bt-bulk{display:flex;gap:10px;align-items:center;background:#EFF5FF;border:1px solid #BFD3FE;border-radius:12px;padding:8px 12px;margin-bottom:10px;font-size:13px;font-weight:600;color:#1D4ED8}'+
 '.bt-sum{background:#F1F4F8;border-radius:12px;padding:12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}.bt-sum span{display:block;font-size:11.5px;color:#64748B}.bt-sum b{font-size:13px;color:#0F172A}'+
 '.bt-menu{position:relative;display:inline-block}.bt-menu>div{position:absolute;right:0;top:100%;z-index:20;background:#fff;border:1px solid #E2E8F0;border-radius:10px;box-shadow:0 10px 24px rgba(15,23,42,.12);min-width:190px;padding:4px}'+
 '.bt-menu>div button{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;padding:8px 12px;border-radius:8px;font-size:12.5px;color:#0F172A}.bt-menu>div button:hover,.bt-menu>div button:focus-visible{background:#F1F5F9}.bt-menu>div button.d{color:#B91C1C}.bt-menu>div button[disabled]{color:#94A3B8;cursor:not-allowed}';
 s.textContent+=
 /* redesign of Accommodation & Transport (the user, 16-12-2026). One meaning per colour: blue = your turn, amber = waiting for someone else, green = done, red = problem, grey = nothing to do */
 '.bt-wq{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.bt-wq button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;gap:8px;align-items:center;background:#fff;border:1px solid #DCE1EA;border-radius:999px;padding:7px 8px 7px 14px;font-size:12.5px;font-weight:600;color:#334155}'+
 '.bt-wq button:hover{border-color:#94A3B8}.bt-wq button:focus-visible{outline:2px solid #2563EB;outline-offset:1px}.bt-wq .n{min-width:22px;height:22px;box-sizing:border-box;padding:0 6px;border-radius:999px;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--qb);color:var(--qc)}'+
 '.bt-wq .z{color:#94A3B8;font-weight:500}.bt-wq .z .n{background:#F1F5F9;color:#94A3B8}.bt-wq button.on{background:#0F172A;border-color:#0F172A;color:#fff}.bt-wq button.on .n{background:#fff;color:#0F172A}'+
 '.bt-fb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;gap:6px;align-items:center;height:34px;padding:0 10px;border:1px solid #E2E8F0;border-radius:10px;font-size:12.5px;font-weight:600;color:#334155;background:#fff;flex:none}.bt-fb:hover{background:#F8FAFC}.bt-fb.on{border-color:#2563EB;color:#1D4ED8;background:#EFF5FF}.bt-fb:focus-visible{outline:2px solid #2563EB}'+
 '.bt-grp{display:flex;gap:8px;align-items:center;margin:16px 2px 8px;font-size:12px;font-weight:700;color:#0F172A}.bt-grp:first-of-type{margin-top:4px}.bt-grp i{width:8px;height:8px;border-radius:50%;background:var(--g);flex:none}.bt-grp em{font-style:normal;font-weight:600;color:#64748B}'+
 '.bt-t2{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;border:1px solid #E2E8F0;border-left:4px solid var(--g);border-radius:12px;padding:10px 12px;margin-bottom:8px;background:#fff}.bt-t2:hover{border-color:#BFDBFE;border-left-color:var(--g)}.bt-t2.on{background:#EFF5FF;border-color:#93B4FB;border-left-color:var(--g);box-shadow:0 0 0 1px #93B4FB}.bt-t2:focus-visible{outline:2px solid #2563EB}'+
 '.bt-t2 .a{display:flex;gap:8px;align-items:baseline}.bt-t2 .a b{flex:1;min-width:0;font-size:13px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-t2 .r{font-size:12.5px;color:#334155;margin-top:2px}.bt-t2 .d{font-size:11.5px;color:#64748B;margin-top:2px}'+
 '.bt-t2 .w{margin-top:7px;display:flex;flex-wrap:wrap;gap:4px 14px}.bt-t2 .w span{display:flex;gap:7px;align-items:center;font-size:12px;font-weight:600}.bt-t2 .w svg{flex:none}'+
 '.bt-gd{background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:28px;max-width:100%}.bt-gd h2{font-size:17px;font-weight:700;margin:0 0 4px;color:#0F172A}.bt-gd .s{font-size:13px;color:#64748B;margin:0 0 18px}.bt-gd ol{list-style:none;margin:22px 0 0;padding:18px 0 0;border-top:1px solid #EEF2F7;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}'+
 '.bt-gd li b{display:block;font-size:13px;color:#0F172A;margin:8px 0 2px}.bt-gd li span{font-size:12px;color:#64748B;line-height:1.5}.bt-gd li i{font-style:normal;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#EEF2FF;color:#4338CA;font-weight:700;font-size:12.5px}@media(max-width:1250px){.bt-gd ol{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
 '.bt-nx{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:center;width:100%;border:1px solid #BFD3FE;background:#EFF5FF;border-radius:12px;padding:12px 14px}.bt-nx:hover{border-color:#2563EB}.bt-nx:focus-visible{outline:2px solid #2563EB}.bt-nx>span{flex:1;min-width:0}.bt-nx b{display:block;font-size:13.5px;color:#0F172A}.bt-nx small{font-size:12px;color:#475569}.bt-nx em{font-style:normal;font-weight:700;font-size:12.5px;color:#1D4ED8}'+
 '.bt-hint{font-size:12.5px;color:#475569;margin:0 0 12px}.bt-real .c2{white-space:normal!important;line-height:1.45}.bt-real .c2 b{font-weight:600;color:#0F172A}.bt-real td.r .c2 b,.bt-real td.r .c2 small{white-space:nowrap}.bt-real .c2 small{display:block;font-size:11.5px;color:#64748B}';
 document.head.appendChild(s)}

{const enc=encodeURIComponent;
 LIVE.add(BTREQ);LIVE.add(BTOM);
 L(BTREQ,{ti:'Business Trip Request',c:'',f:''});L(BTOM,{ti:'Accommodation & Transport',c:'',f:''});
 const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
 /* ---------- the list (DinasTripListPanel) ---------- */
 const st=r=>{const P=xp(r);if(P.page==null)Object.assign(P,{page:1,limit:r===BTOM?50:10,text:'',status:r===BTOM?'Approved':null,queue:null,from:null,to:null,rng:null,tab:'todo',sel:null,dock:0});return P};
 const params=(r,P)=>{const a=['page='+P.page,'limit='+P.limit];if(P.text)a.push('text='+enc(P.text));
  if(!P.queue&&P.status)a.push('status='+enc(P.status));if(P.queue)a.push('queue='+enc(P.queue));if(P.from)a.push('from='+P.from+'&to='+P.to);return a.join('&')};
 /* the trips waiting in the subtitle: two calls of one row, as the old app (Pending Superior + Pending OM) */
 const waiting=r=>Promise.all(['Pending Superior','Pending OM'].map(s=>btApi('GET','trn_dinas?page=1&limit=1&status='+enc(s)).then(j=>(j.data||[]).length?+j.total_page||0:0,()=>0)))
  .then(a=>{xp(r).waiting=a[0]+a[1];if(S.v===r)render()});
 const load=(r,silent)=>{const P=st(r),me=P.rq=(P.rq||0)+1;if(!silent)P.busy=1;
  if(r===BTREQ)waiting(r);
  return btApi('GET','trn_dinas?'+params(r,P)).then(j=>{if(me!==P.rq)return;P.res=j;P.err='';
    if(P.sel&&P.chk&&!(j.data||[]).some(x=>String(x.id)===String(P.sel)))P.sel=null;P.chk=0},
   e=>{if(me!==P.rq)return;P.err=e.message||'Something went wrong. Try again.';if(!silent)P.res=null}).finally(()=>{if(me===P.rq){P.busy=0;if(S.v===r)render()}})};
 window.btReload=(r,silent)=>load(r||S.v,silent);
 /* a screen opened again (another menu, or the requester/manager acted meanwhile) reloads its list and queue counts quietly */
 const BTSTALE={};onRoute(()=>[BTREQ,BTOM].forEach(r=>{if(r!==S.v)BTSTALE[r]=1}));
 const fresh=r=>{const P=st(r);if(BTSTALE[r]&&P.res&&!P.busy&&P.tab!=='real'){BTSTALE[r]=0;load(r,1)}else{if(BTSTALE[r]&&!P.res&&!P.busy)P.err='';BTSTALE[r]=0}};
 const refetch=(r,chk)=>{const P=st(r);P.page=1;P.chk=chk?1:0;load(r)};
 const dateLabel=P=>{if(!P.from)return '';if(P.rng==='week')return 'Next 7 days';if(P.rng==='month')return 'This month';const y=new Date().getFullYear();
  const same=String(P.from).slice(0,4)==y&&String(P.to).slice(0,4)==y;return btD(P.from,same?0:1)+' - '+btD(P.to,same?0:1)};
 const QUEUES=[['needs_booking','Needs booking'],['needs_new_offer','Needs new offer'],['ready_to_issue','Ready to issue'],['waiting_acceptance','Waiting acceptance'],['supplier_follow_up','Supplier follow-up'],['reschedule_to_process','Reschedule to process']];
 const hist=r=>r===BTOM&&st(r).tab==='hist';
 const statusOpts=r=>r===BTREQ?[[null,'All trip statuses']].concat(BTSTATUS):hist(r)?[['Finished','Finished'],['Canceled','Canceled'],['Rejected','Rejected']]:[];
 const active=r=>{const P=st(r),o=statusOpts(r),a=[];if(P.queue)a.push((QUEUES.find(q=>q[0]===P.queue)||[,P.queue])[1]);
  if(o.length&&P.status!==o[0][0]){const x=o.find(z=>z[0]===P.status);if(x)a.push(x[1])}if(P.from)a.push(dateLabel(P));return a};
 const resetF=r=>{const P=st(r),o=statusOpts(r);P.queue=null;P.from=P.to=P.rng=null;P.status=o.length?o[0][0]:(r===BTOM?'Approved':null)};
 const tile=(r,t,sel)=>{const om=r===BTOM,stx=btStatusText(t),re=btReapproval(t),dates=btD(t.start_date)+(om?' – ':' - ')+btD(t.end_date)+(btYes(t.end_date_estimated)?' (est.)':''),
   g=+t.guest_count||0,gs=g?' · '+g+(t.kode_candidate?' traveller':' guest')+(g>1?'s':''):''; // a candidate trip counts the candidate and family, not guests
  if(om){const g=grp(t),done=btClosed(t),right=t.status!=='Approved'?btStatusChip(stx):depart(t.start_date,g);
   const W=[btYes(t.cancellation_pending)?work('alert','red','Trip cancellation pending'):'',re?work('hour','amber','Waiting for re-approval'):'',sideWork('transport',t.transport_summary,done),sideWork('hotel',t.hotel_summary,done)].join('');
   return '<button type="button" class="bt-t2'+(sel?' on':'')+'" style="--g:'+(done?'#CBD5E1':GRP[g][1])+'" data-act="btsel" data-id="'+esc(t.id)+'" aria-pressed="'+(sel?'true':'false')+'"><span class="a"><b>'+esc(btTraveller(t))+'</b>'+right+'</span>'+
    '<div class="r">'+esc(t.route||'-')+'</div><div class="d">'+esc(dates)+'</div><div class="d">'+esc(t.id+gs)+'</div>'+(W?'<div class="w">'+W+'</div>':'')+'</button>'}
  const title=!btEmpty(t.purpose)?t.purpose:btTraveller(t);
  return '<button type="button" class="bt-tile'+(sel?' on':'')+'" data-act="btsel" data-id="'+esc(t.id)+'" aria-pressed="'+(sel?'true':'false')+'"><div class="t1"><span class="tt">'+esc(title)+'</span>'+btStatusChip(stx,btNext(t.status))+
   (re?'<span title="Waiting for re-approval after the requester changed it" style="color:#D97706;display:inline-flex">'+ic('replay',16)+'</span>':'')+'</div>'+
   (!btEmpty(t.purpose)?'<div class="l2">'+esc(btTravellerLabel(t))+'</div>':'')+'<div class="l2">'+esc(t.route||'-')+'</div>'+
   '<div class="mt"><span>'+esc(dates+gs)+'</span><span>'+esc(t.id)+'</span></div>'+(btYes(t.cancellation_pending)?'<div style="font-size:11.5px;font-weight:600;color:#DC2626;margin-top:4px">Trip cancellation pending</div>':'')+'</button>'};
 /* the days until departure; red and amber only while there is still something to arrange */
 const depart=(v,g)=>{const d=btDate(v);if(!d)return '';const n=Math.round((d-today())/864e5);
  const [t,k]=n<0?['Departed '+(-n)+' day'+(n===-1?'':'s')+' ago','red']:n===0?['Departs today','red']:n===1?['Departs tomorrow','red']:n<=3?['in '+n+' days','amber']:['in '+n+' days','grey'],u=g==='done'?'grey':k;
  return '<span style="font-size:11.5px;white-space:nowrap;font-weight:'+(u==='grey'?500:700)+';color:'+(u==='grey'?'#64748B':BTTONE[u][0])+'">'+esc(t)+'</span>'};
 /* the group of a trip in the To Process list: something for OM to do, waiting for someone else, or everything arranged */
 const GRP={todo:['Needs your action','#2563EB'],wait:['Waiting for others','#D97706'],done:['All arranged','#16A34A']};
 const grp=t=>{const S_=[t.transport_summary,t.hotel_summary].filter(Boolean),c=(s,k)=>+((s.counts||{})[k])||0,o=(s,k)=>+((s.reschedule_open||{})[k])||0;
  if(S_.some(s=>c(s,'not_booked')||c(s,'needs_new_offer')||c(s,'accepted_awaiting_issue')||btYes(s.supplier_follow_up)||o(s,'waiting_om')))return btReapproval(t)?'wait':'todo';
  return btReapproval(t)||btYes(t.cancellation_pending)||S_.some(s=>c(s,'waiting_acceptance')||o(s,'waiting_superior')||o(s,'waiting_acceptance'))?'wait':'done'};
 const work=(icon,tone,txt)=>'<span style="color:'+(tone==='grey'?'#64748B':BTTONE[tone][0])+'">'+ic(icon,14)+esc(txt)+'</span>';
 /* what is left on the transport / hotel side of a trip, one line for each kind of work */
 const sideWork=(side,s,closed)=>{if(!s||!s.state||s.state==='not_requested')return '';const hot=side==='hotel',S_=hot?'Hotel':'Transport',icon=hot?'bed':'plane',c=k=>+((s.counts||{})[k])||0,o=k=>+((s.reschedule_open||{})[k])||0,x=k=>c(k)>1?' ('+c(k)+')':'',a=[];
  if(closed)return work(icon,'grey',S_+': '+({not_booked:'not booked',needs_new_offer:'not booked again',waiting_acceptance:'offer not answered',accepted_awaiting_issue:'not issued',issued:'issued'}[s.state]||s.state));
  if(btYes(s.supplier_follow_up))a.push(work(icon,'red','Cancel '+side+' with supplier'));
  if(c('needs_new_offer'))a.push(work(icon,'red','Book '+side+' again'+x('needs_new_offer')));
  if(c('not_booked'))a.push(work(icon,'blue','Book '+side+x('not_booked')));
  if(c('accepted_awaiting_issue'))a.push(work(icon,'blue','Issue '+side+x('accepted_awaiting_issue')));
  if(o('waiting_om'))a.push(work(icon,'blue','Process '+side+' reschedule'));
  if(c('waiting_acceptance')||o('waiting_acceptance'))a.push(work(icon,'amber',S_+': waiting for requester'+x('waiting_acceptance')));
  if(o('waiting_superior'))a.push(work(icon,'amber',S_+' reschedule: waiting for superior'));
  if(!a.length)a.push(work(icon,s.state==='issued'?'green':'grey',S_+' '+(s.state==='issued'?'issued':': '+s.state)));return a.join('')};
 const listPanel=r=>{const P=st(r),j=P.res,rows=(j&&j.data)||[],af=active(r),om=r===BTOM;
  let body;
  if(!j&&P.busy)body='<div class="bt-emp" role="status">Loading…</div>';
  else if(P.err&&!j)body=btErr('The trips could not be loaded.',P.err,'btref');
  else if(!rows.length)body='<div class="bt-emp">'+esc(om&&!hist(r)?'No trips to process.\nTry another travel date or search.':'No trips match these filters.\nTry another status or travel date.')+'</div>';
  else if(om&&hist(r))body=rows.map(t=>tile(r,t,String(t.id)===String(P.sel))).join('');
  else if(om)body=Object.keys(GRP).map(k=>{const L=rows.filter(t=>grp(t)===k).sort((a,b)=>String(a.start_date).localeCompare(String(b.start_date)));
    return L.length?'<div class="bt-grp" style="--g:'+GRP[k][1]+'"><i aria-hidden="true"></i>'+esc(GRP[k][0])+'<em>'+L.length+'</em></div>'+L.map(t=>tile(r,t,String(t.id)===String(P.sel))).join(''):''}).join('');
  else{let cur=null;body='';rows.forEach(t=>{const d=btDate(t.start_date),g=d?BTMONL[d.getMonth()]+' '+d.getFullYear():'Other';if(g!==cur){cur=g;body+='<div class="bt-mg">'+esc(g)+'</div>'}body+=tile(r,t,String(t.id)===String(P.sel))})}
  if(P.err&&j)body=btErr('This list may be out of date.',P.err,'btref')+body;
  const pages=Math.max(1,+(j&&j.total_page)||1),pg=+(j&&j.current_page)||P.page;
  const pager=pages<=1&&(P.limit<=10||om&&P.limit===50&&rows.length<=10)?'':'<div class="bt-pg"><label>Rows <select data-chg="btlim" aria-label="Rows per page">'+[5,10,20,50].map(n=>'<option'+(n===P.limit?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
   '<span>'+(pg>1?B('‹','btpg',{sm:1,id:pg-1}):'')+' '+pg+' / '+pages+' '+(pg<pages?B('›','btpg',{sm:1,id:pg+1}):'')+'</span></div>';
  return '<div class="bt-lp"'+(P.busy&&j?' style="opacity:.6"':'')+' aria-busy="'+(P.busy?'true':'false')+'"><div class="bt-tb"><input type="search" placeholder="'+(om?'Name, NIK or trip no.':'Search id, NIK or name...')+'" value="'+esc(P.text)+'" data-recinp="btq" aria-label="Search trips">'+
   (om?'<button type="button" class="bt-fb'+(af.length?' on':'')+'" data-act="btdock" title="Filter by work or travel date">'+ic('tune',15)+'Filter'+(af.length?' ('+af.length+')':'')+'</button>':
   '<button type="button" class="bt-ib'+(af.length?' on':'')+'" data-act="btdock" title="Filters" aria-label="Filters">'+ic('tune',16)+(af.length?'<b>'+af.length+'</b>':'')+'</button>')+
   '<button type="button" class="bt-ib" data-act="btref" title="Refresh" aria-label="Refresh">'+ic('refresh',16)+'</button></div>'+
   (af.length?'<div class="bt-af"><span>'+esc(af.join(', '))+'</span><button type="button" data-act="btclr">Clear</button></div>':'')+body+pager+'</div>'};
 /* ---------- the filter dock (DinasTripFilterDock): a choice applies at once ---------- */
 const dock=r=>{const P=st(r);if(!P.dock)return '';const o=statusOpts(r),Q=((P.res||{}).summary||{}).queues||{};
  const rad=(name,on,act,id,l)=>'<label class="'+(on?'on':'')+'"><input type="radio" name="'+name+'"'+(on?' checked':'')+' data-act="'+act+'" data-id="'+esc(id)+'"> '+esc(l)+'</label>';
  let b='';
  if(!o.length)b+='<h4>Work queue</h4>'+rad('btq',!P.queue,'btfq','','All trips')+QUEUES.filter(q=>q[0]!=='reschedule_to_process'||q[0] in Q).map(q=>rad('btq',P.queue===q[0],'btfq',q[0],q[1]+' ('+(+Q[q[0]]||0)+')')).join('');
  else b+='<h4>Status</h4>'+o.map(x=>rad('bts',P.status===x[0],'btfs',x[0]==null?'':x[0],x[1])).join('');
  const custom=P.from&&!['week','month'].includes(P.rng);
  b+='<h4>Travel dates</h4>'+rad('btd',!P.from,'btfd','','All travel dates')+rad('btd',P.rng==='week','btfd','week','Next 7 days')+rad('btd',P.rng==='month','btfd','month','This month')+
   rad('btd',custom,'btfd','pick',custom?dateLabel(P):'Choose date range...')+
   (P.pick?'<div style="display:flex;gap:6px;align-items:center;margin:6px 0 0 24px;flex-wrap:wrap"><input type="date" aria-label="Travel date from" value="'+esc(P.pf||'')+'" data-chg="btpf" data-k="pf"><span class="mut">–</span><input type="date" aria-label="Travel date to" value="'+esc(P.pt||'')+'" data-chg="btpf" data-k="pt">'+B('Apply','btfdok',{sm:1,p:1})+'</div>':'');
  return '<div class="bt-dock"><div class="bg" data-act="btdock" aria-hidden="true"></div><div class="pn" role="dialog" aria-label="Filters"><div class="dh"><span style="flex:1">Filters</span><button type="button" class="bt-ib" data-act="btdock" title="Close" aria-label="Close">'+ic('xx',16)+'</button></div>'+
   '<div class="db">'+b+'</div><div class="df">'+B('Reset filters','btclr',{sm:1})+'</div></div></div>'};
 /* ---------- Accommodation & Transport: the queue cards (DinasQueueCards) ---------- */
 const QC=[['needs_booking','To book','Not booked yet','blue'],['needs_new_offer','Book again','Rejected by the requester, or the city changed','red'],['ready_to_issue','To issue','Accepted by the requester, or a rental car: enter the number and price','blue'],
  ['reschedule_to_process','Reschedule','Approved, book the new schedule','blue'],['supplier_follow_up','Cancellation','Cancel with the supplier','red'],['waiting_acceptance','Waiting for requester','Offer sent, not answered yet','amber']];
 /* the work of OM in one row: all trips, then each kind of work with its number of trips; a click shows only those trips */
 const queueCards=r=>{const P=st(r),Q=((P.res||{}).summary||{}).queues;if(!Q)return '';const cs=QC.filter(q=>q[0] in Q);if(!cs.length)return '';
  const sel=cs.find(q=>q[0]===P.queue);
  return '<div class="bt-wq" role="group" aria-label="Show trips by work"><button type="button" class="'+(P.queue?'':'on')+'" style="padding-right:14px" data-act="btqall" aria-pressed="'+!P.queue+'">All trips</button>'+cs.map(q=>{const n=+Q[q[0]]||0,on=P.queue===q[0],c=BTTONE[q[3]];
   return '<button type="button" class="'+(on?'on':n?'':'z')+'" data-act="btqc" data-id="'+q[0]+'" aria-pressed="'+on+'" title="'+esc(on?'Show all trips':q[2])+'" style="--qb:'+c[1]+';--qc:'+c[0]+'">'+esc(q[1])+'<span class="n">'+n+'</span></button>'}).join('')+'</div>'+
   (sel?'<p class="bt-hint">'+esc(sel[2])+'</p>':'')};
 /* ---------- the pages ---------- */
 /* nothing chosen yet: the next trip to handle and how a booking goes */
 const guide=r=>{const P=st(r),rows=((P.res||{}).data||[]).filter(t=>grp(t)==='todo').sort((a,b)=>String(a.start_date).localeCompare(String(b.start_date))),t=rows[0];
  return '<div class="bt-gd"><h2>'+esc(t?rows.length+' trip'+(rows.length===1?' needs':'s need')+' your action':!P.res?'Loading…':P.text||P.queue||active(r).length?'Choose a trip':'No trip needs your action right now')+'</h2><p class="s">'+esc(t?'Start with the trip that departs first, or choose one from the list.':'Choose a trip from the list to see its bookings.')+'</p>'+
   (t?'<button type="button" class="bt-nx" data-act="btsel" data-id="'+esc(t.id)+'"><span><b>'+esc(btTraveller(t))+'</b><small>'+esc((t.route||'-')+' · '+btD(t.start_date)+' – '+btD(t.end_date)+' · '+t.id)+'</small></span><em>Open trip ›</em></button>':'')+
   '<ol>'+[['Book','Book the flight, transport or hotel and upload the booking file. For a partner hotel, send the Guarantee Letter.'],['Requester accepts','The requester accepts or rejects the offer in the mobile app. Partner hotels and rental cars skip this step.'],
    ['Issue','Upload the ticket and enter the number and price.'],['Realise','In the Realization tab, confirm the final cost. It then goes into the Purchase Report.']].map((z,i)=>'<li><i>'+(i+1)+'</i><b>'+esc(z[0])+'</b><span>'+esc(z[1])+'</span></li>').join('')+'</ol></div>'};
 const right=r=>{const P=st(r);if(!P.sel&&r===BTOM&&P.tab==='todo'&&!(P.err&&!P.res))return guide(r);if(!P.sel)return '<div class="bt-none"><div>'+ic(r===BTOM?'plane':'luggage',32)+(r===BTOM?'Choose a trip from the list to see its bookings':'Select a business trip to see its details')+'</div></div>';
  return window.btDetail?window.btDetail(r,P.sel):'<div class="bt-none">Trip '+esc(P.sel)+'</div>'};
 const reqView=()=>{const r=BTREQ,P=st(r);fresh(r);if(!P.res&&!P.busy&&!P.err)load(r);const w=+P.waiting||0;
  const create=(btCan('ess.create')||btCan('ess.create_for_all')||btCan('ess.create_guest')||btCan('om.create'));
  const acts=(btCan('ess.reschedule')?B('Reschedule Approvals','btrsa',{i:'eventr'}):'')+(create&&window.btCreate?B('Create','btnew',{p:1,i:'plus'}):'');
  return ph('Business Trip Request',w?w+' trip'+(w===1?'':'s')+' waiting':'Trips for work, with transport and hotel',acts)+
   '<div class="bt-split'+(P.sel?' sel':'')+'"><div class="bt-left">'+listPanel(r)+'</div><div class="bt-right">'+right(r)+'</div></div>'+dock(r)};
 const omView=()=>{const r=BTOM,P=st(r);fresh(r);if(P.tab!=='real'&&!P.res&&!P.busy&&!P.err)load(r);
  const R=window.btRealCount?window.btRealCount():0;
  const tabs='<div class="bt-seg" role="tablist">'+[['todo','To Process','hour'],['real','Realization','receipt'],['hist','History','hist']].map(t=>'<button type="button" role="tab" aria-selected="'+(P.tab===t[0])+'" class="'+(P.tab===t[0]?'on':'')+'" data-act="bttab" data-id="'+t[0]+'">'+ic(t[2],15)+esc(t[1])+
   (t[0]==='real'&&R>0?'<span class="bd">'+R+'</span>':'')+'</button>').join('')+'</div>';
  const head=ph('Accommodation & Transport','Book and issue flights, transport and hotels of approved trips',tabs);
  if(P.tab==='real')return head+realView();
  return head+(P.tab==='todo'?queueCards(r):'')+'<div class="bt-split'+(P.sel?' sel':'')+'"><div class="bt-left">'+listPanel(r)+'</div><div class="bt-right">'+right(r)+'</div></div>'+dock(r)};
 /* ---------- events ---------- */
 ACT.btsel=id=>{const P=st(S.v);P.sel=String(P.sel)===String(id)?P.sel:id;render()};
 window.btSelect=(r,id)=>{st(r).sel=id;render()};
 ACT.btref=()=>{load(S.v);render();if(window.btDetailReload)window.btDetailReload()};
 ACT.btpg=p=>{st(S.v).page=+p;load(S.v)};
 CHG.btlim=el=>{const P=st(S.v);P.limit=+el.value;P.page=1;load(S.v)};
 RECINP.btq=el=>{const r=S.v,P=st(r);clearTimeout(P.tq);P.tq=setTimeout(()=>{const v=el.value.trim();if(v===P.text)return;P.text=v;refetch(r,!!v)},400)};
 ACT.btdock=()=>{const P=st(S.v);P.dock=!P.dock;P.pick=0;render()};
 ACT.btclr=()=>{resetF(S.v);st(S.v).pick=0;refetch(S.v,1)};
 ACT.btfq=id=>{st(S.v).queue=id||null;refetch(S.v,1)};
 ACT.btfs=id=>{st(S.v).status=id||null;refetch(S.v,1)};
 ACT.btfd=id=>{const P=st(S.v),t=today();
  if(id==='pick'){P.pick=1;P.pf=P.from||'';P.pt=P.to||'';render();return}P.pick=0;
  if(!id){P.from=P.to=P.rng=null}else if(id==='week'){const e=new Date(t);e.setDate(e.getDate()+6);P.from=btYmd(t);P.to=btYmd(e);P.rng='week'}
  else{P.from=btYmd(new Date(t.getFullYear(),t.getMonth(),1));P.to=btYmd(new Date(t.getFullYear(),t.getMonth()+1,0));P.rng='month'}refetch(S.v,1)};
 CHG.btpf=el=>{st(S.v)[el.dataset.k]=el.value};
 ACT.btfdok=()=>{const P=st(S.v);if(!P.pf||!P.pt){toast('Choose both dates of the range.','warn');return}if(P.pt<P.pf){toast('The end date cannot be before the start date.','warn');return}
  P.from=P.pf;P.to=P.pt;P.rng='custom';P.pick=0;refetch(S.v,1)};
 ACT.btqall=()=>{st(S.v).queue=null;refetch(S.v,1)};
 ACT.btqc=k=>{const P=st(S.v);P.queue=P.queue===k?null:k;refetch(S.v,1)};
 ACT.bttab=t=>{const P=st(BTOM);if(P.tab===t)return;const was=P.tab;P.tab=t;
  if(t==='real'){P.from_tab=was;if(window.btRealOpen)window.btRealOpen();render();return}
  if(was==='real'&&P.from_tab===t){render();return}
  P.queue=null;P.sel=null;P.status=t==='hist'?'Finished':'Approved';P.from=P.to=P.rng=null;P.res=null;refetch(BTOM)};
 ACT.btnew=()=>{if(window.btCreate)window.btCreate()};

 /* ---------- Reschedule Approvals (dialog_dinas_reschedule_approvals) ---------- */
 let RSA=null;
 const RSL={departure_at:'Departure',return_at:'Return',check_in:'Check-in',check_out:'Check-out'};
 /* the approvals list only carries ids and NIKs: the trip detail adds names, the trip and the item (UAT 12-12-2026) */
 const rsaTrips=me=>{[...new Set(me.rows.map(x=>x.id_dinas).filter(id=>id&&!(id in me.trip)))].forEach(id=>{me.trip[id]=null;
   btApi('GET','trn_dinas_detail?id='+enc(id)).then(j=>{if(RSA!==me)return;me.trip[id]=j.data||j;render()},()=>{})})};
 const rsaLoad=()=>{const me=RSA;me.busy=1;btApi('GET','dinas_request/reschedule/approvals').then(j=>{if(RSA!==me)return;me.rows=j.data||[];me.err='';rsaTrips(me)},e=>{if(RSA===me){me.rows=[];me.err=e.message||'Something went wrong. Try again.'}}).finally(()=>{if(RSA===me){me.busy=0;render()}})};
 ACT.btrsr=()=>{if(RSA&&!RSA.busy){rsaLoad();render()}};
 ACT.btrsa=()=>{RSA={rows:[],busy:1,doing:null,trip:{}};openModal({k:'btrsa'});rsaLoad()};
 const rsaItem=(t,x)=>{for(const d of (t&&t.destinations)||[])for(const i of (x.item_type==='hotel'?d.hotels:d.transports)||[])if(String(i.id)===String(x.item_id))return {d,i};return null};
 const rsaIni=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
 const rsaJoin=a=>a.filter(v=>!btEmpty(v)&&String(v).trim()).join(' · ');
 const rsaVal=(k,v)=>btEmpty(v)?'-':/_at$/.test(k)?btDTm(v):btD(v);
 const rsaCard=x=>{const t=RSA.trip[x.id_dinas],f=rsaItem(t,x),hot=x.item_type==='hotel',rq=x.requested_values||{},og=x.original_values||{},dis=RSA.doing===x.id;
   const who=t?t.nama_requester:'',nik=(t&&t.created_by)||x.created_by||'-';
   const trav=t?(t.nama_employee||(t.candidate&&(t.candidate.nama||t.candidate.nama_lengkap))||''):'',travK=t?(t.nik||t.kode_candidate||''):'';
   const other=t&&trav&&(String(travK)!==String(t.created_by)||trav!==t.nama_requester);
   let item='<b>-</b>';if(f){const i=f.i;item=hot?'<b>'+esc(i.nama_hotel||i.hotel_lainnya||'-')+'</b><i>'+esc(rsaJoin([f.d.nama_destination_city,i.jumlah_kamar?i.jumlah_kamar+' room'+(+i.jumlah_kamar===1?'':'s'):'']))+'</i>':
    '<b>'+esc(rsaJoin([i.nama_transport_type,[i.nama_operator,i.flight_number].filter(v=>!btEmpty(v)).join(' ')])||'-')+'</b><i>'+esc(i.kode_transport_type==='AIRPLANE'&&i.short_code_origin_location&&i.short_code_destination_location?i.short_code_origin_location+' → '+i.short_code_destination_location:i.nama_origin_location&&i.nama_destination_location?i.nama_origin_location+' → '+i.nama_destination_location:(f.d.nama_origin_city||'')+' → '+(f.d.nama_destination_city||''))+'</i>'}
   const rows=Object.keys(rq).map(k=>{const same=String(og[k]??'')===String(rq[k]??'');
    return '<tr class="'+(same?'':'x')+'"><td>'+esc(f&&f.i.kode_transport_type==='RENTAL'&&{departure_at:'Pick up',return_at:'Drop off'}[k]||RSL[k]||k)+'</td><td class="o">'+esc(rsaVal(k,og[k]))+'</td><td class="n">'+esc(rsaVal(k,rq[k]))+(same?' <span class="s">no change</span>':'')+'</td></tr>'}).join('');
   return '<article class="bt-rq" aria-label="'+esc((hot?'Hotel':'Transport')+' reschedule '+(x.id_dinas||''))+'">'+
    '<div class="hd"><div class="av" aria-hidden="true">'+esc(rsaIni(who||nik))+'</div><div class="nm"><b>'+esc(who||nik)+'</b><span>'+esc(rsaJoin(['NIK '+nik,x.id_dinas]))+'</span></div>'+
     '<span class="ch '+(hot?'h':'t')+'">'+ic(hot?'bed':'plane',13)+(hot?'Hotel':'Transport')+'</span></div>'+
    (t?'<div class="inf"><div><span>Trip</span><b>'+esc(t.purpose||'-')+'</b><i>'+esc(rsaJoin([t.nama_trip_type,t.nama_route_type,btD(t.start_date)+' – '+btD(t.end_date)]))+'</i></div>'+
      '<div><span>'+(hot?'Hotel':'Transport')+'</span>'+item+'</div>'+
      (other?'<div><span>Traveller</span><b>'+esc(trav)+'</b><i>'+esc(travK)+'</i></div>':'')+'</div>'
     :'<div class="sk" role="status">Loading trip details…</div>')+
    '<div class="cg"><table><thead><tr><th scope="col">Schedule</th><th scope="col">Current</th><th scope="col">Requested</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    (btEmpty(x.reason)?'':'<div class="why"><span>Reason</span>'+esc(x.reason)+'</div>')+
    '<div class="ft">'+B('Reject','btrsno',{sm:1,i:'xx',id:x.id,dis})+B('Approve','btrsok',{sm:1,ok:1,i:'check',id:x.id,dis})+'</div></article>'};
 {const _m100=modalHtml;modalHtml=function(){const M=S.modal;if(!M||M.k!=='btrsa'||!RSA)return _m100();
   const body=RSA.busy&&!RSA.rows.length?'<div class="card empty" role="status">Loading…</div>':RSA.err?btErr('The reschedules could not be loaded.',RSA.err,'btrsr'):!RSA.rows.length?'<div class="bt-emp">No reschedule is waiting for you</div>':
    RSA.rows.map(rsaCard).join('');
   const n=RSA.rows.length;
   return '<div class="ov bt-sd" data-close="1"><aside class="drw" role="dialog" aria-modal="true" aria-labelledby="mdt">'+
    '<div class="dh"><div><div class="mut small">Business Trip</div><h2 id="mdt" style="font-size:19px;font-weight:700;margin-top:2px">Reschedule Approvals</h2>'+
     '<div class="mut small" style="margin-top:2px">'+(n?n+' waiting for your decision':'Reschedules from your team waiting for your decision')+'</div></div>'+
     '<button class="icb" data-act="btrsx" aria-label="Close">'+ic('x',18)+'</button></div>'+
    '<div class="db">'+body+'</div><div class="df">'+B('Close','btrsx')+'</div></aside></div>'}}
 const rsaDecide=(id,approve,reason)=>{const me=RSA,x=me&&me.rows.find(z=>String(z.id)===String(id));if(!x)return;me.doing=x.id;render();
  btApi('PATCH','dinas_request/reschedule/decision',{id:x.id,id_round:x.id_round,approve:approve?1:0,reason:reason||''}).then(j=>toast(esc(j.message||'Reschedule decided')),btOops)
   .finally(()=>{if(RSA===me){me.doing=null;rsaLoad()}})};
 ACT.btrsok=id=>rsaDecide(id,1,'');
 ACT.btrsno=id=>btReason({t:'Reject Reschedule',sub:'The requester sees this reason',ok:'Reject',back:{k:'btrsa'},go:async reason=>{rsaDecide(id,0,reason)}});
 ACT.btrsx=()=>{RSA=null;S.modal=null;render()};

 /* ---------- Realisation (tab Realization; ControllerDinasRealization) ---------- */
 const RS=()=>{const P=xp('/bt-real');if(!P.type)Object.assign(P,{type:'transport',st:'pending',page:1,limit:10,text:'',from:'',to:'',chk:new Set(),cnt:{transport:0,hotel:0}});return P};
 const counts=()=>{const P=RS();Promise.all(['transport','hotel'].map(t=>btApi('GET','dinas_realization?type='+t+'&status=pending&page=1&limit=1').then(j=>+j.total||0,()=>0)))
  .then(([a,b])=>{P.cnt={transport:a,hotel:b};if(S.v===BTOM)render()})};
 const rload=()=>{const P=RS(),me=P.rq=(P.rq||0)+1;P.busy=1;P.chk=new Set();
  const q='type='+P.type+'&status='+P.st+'&page='+P.page+'&limit='+P.limit+(P.text?'&text='+enc(P.text):'')+(P.from&&P.to?'&from='+P.from+'&to='+P.to:'');
  btApi('GET','dinas_realization?'+q).then(j=>{if(me===P.rq){P.res=j;P.err=''}},e=>{if(me===P.rq){P.err=e.message||'Something went wrong. Try again.';P.res=null}}).finally(()=>{if(me===P.rq){P.busy=0;if(S.v===BTOM)render()}})};
 /* a failed load is tried again when the menu is opened again */
 onRoute(()=>{const P=RS();if(!P.res&&!P.busy)P.err=''});
 window.btRealOpen=()=>{rload();counts()};
 /* from a finished booking: the Realization tab with only the lines of that trip */
 window.btRealFor=(type,id)=>{const P=RS();Object.assign(P,{type,st:'pending',text:id,from:'',to:'',page:1,res:null});ACT.bttab('real')};
 window.btRealCount=()=>{const c=RS().cnt;return (+c.transport||0)+(+c.hotel||0)};
 /* the badge of the tab is filled when the screen opens (the old controller is made with the screen) */
 const _sx100=SRVX[BTOM];
 const pax=x=>(x.nama_passenger||'-')+(x.nik_passenger?' ('+x.nik_passenger+')':' (guest)');
 const nights=x=>{const n=+x.nights||0;return n+' night'+(n===1?'':'s')};
 const realPill=x=>btEmpty(x.tanggal_realisasi)?btPill('Not yet','amber'):btPill(btD(x.tanggal_realisasi),'green');
 const TC=[['Trip',x=>esc(x.id_dinas||'-')+(x.item_canceled?'<br>'+btPill('Canceled','red','This booking was canceled: realise the refund line'):''),0,1],['Passenger',pax],['Company',x=>x.nama_perusahaan],['Route',x=>(x.origin||'-')+' → '+(x.destination||'-')],['Departure',x=>btDTm(x.departure_at)],
  ['Airline / Flight',x=>[x.nama_operator,x.flight_number].filter(v=>!btEmpty(v)).join(' ')||'-'],['Class',x=>x.nama_dinas_kelas_maskapai],['Ticket No.',x=>x.nomor_tiket],['Price',x=>btEmpty(x.harga)?btPill('Price pending','amber','Enter the price before the realisation'):esc(btRp(x.harga)),1,1],['Additional',x=>btEmpty(x.harga_tambahan)?'-':btRp(x.harga_tambahan),1],
  ['Refund',x=>btEmpty(x.biaya_refund)?'-':btRp(x.biaya_refund),1],['COA',x=>x.coa],['Payment',x=>x.nama_dinas_metode_pembayaran],['Media',x=>x.nama_dinas_media],['Issued',x=>btD(x.issued_at)]];
 const HC=[['Trip',x=>esc(x.id_dinas||'-')+(x.item_canceled?'<br>'+btPill('Canceled','red','This booking was canceled: realise the refund line'):''),0,1],['Guest',pax],['Company',x=>x.nama_perusahaan],['Hotel',x=>x.nama_hotel],['Stay',x=>btD(x.check_in)+' – '+btD(x.check_out)+' · '+nights(x)],['Booking No.',x=>x.nomor_booking],
  ['Room Price',x=>btEmpty(x.harga)?btPill('Price pending','amber','Enter the price from the hotel invoice'):esc(btRp(x.harga)),1,1],['Laundry',x=>btEmpty(x.biaya_laundry)?'-':btRp(x.biaya_laundry),1],['Total',x=>btRp((+x.harga||0)+(+x.biaya_laundry||0)),1],
  ['Laundry Charge',x=>/^Company/.test(x.cover_laundry)?btPill('Company Charge','blue'):btPill('Personal Charge','grey'),0,1],['Payment',x=>x.nama_dinas_metode_pembayaran],['Media',x=>x.nama_dinas_media],['Issued',x=>btD(x.issued_at)]];
 /* the short table: related values share a column so the price and the button are seen without scrolling sideways; "All columns" shows every column on its own as before */
 const two=(a,...b)=>'<div class="c2"><b>'+esc(btEmpty(a)?'-':a)+'</b>'+b.filter(v=>!btEmpty(v)).map(v=>'<small>'+esc(v)+'</small>').join('')+'</div>';
 const cancelTag=x=>x.item_canceled?btPill('Canceled','red','This booking was canceled: realise the refund line'):'';
 const extra=(l,v)=>btEmpty(v)?'':l+' '+btRp(v);
 const SC=h=>[['Trip',x=>two(x.id_dinas,x.nama_perusahaan)+cancelTag(x),0,1],[h?'Guest':'Passenger',x=>two(x.nama_passenger,x.nik_passenger||'Guest'),0,1],
  h?['Hotel',x=>two(x.nama_hotel,btD(x.check_in)+' – '+btD(x.check_out)+' · '+nights(x)),0,1]:['Ticket',x=>two((x.origin||'-')+' → '+(x.destination||'-'),btDTm(x.departure_at),[x.nama_operator,x.flight_number,x.nama_dinas_kelas_maskapai].filter(v=>!btEmpty(v)).join(' · ')),0,1],
  [h?'Booking No.':'Ticket No.',x=>two(h?x.nomor_booking:x.nomor_tiket,'Issued '+btD(x.issued_at)),0,1],
  ['Cost',x=>btEmpty(x.harga)?btPill('Price pending','amber',h?'Enter the price from the hotel invoice':'Enter the price before the realisation'):h?two(btRp((+x.harga||0)+(+x.biaya_laundry||0)),btEmpty(x.biaya_laundry)?'':'Room '+btRp(x.harga),extra('Laundry',x.biaya_laundry)):two(btRp(x.harga),extra('Additional',x.harga_tambahan),extra('Refund',x.biaya_refund)),1,1],
  ['Payment',x=>two(x.nama_dinas_metode_pembayaran,x.nama_dinas_media,h?'Laundry: '+(/^Company/.test(x.cover_laundry)?'Company Charge':'Personal Charge'):btEmpty(x.coa)?'':'COA '+x.coa),0,1]];
 ACT.btrcol=()=>{const P=RS();P.all=!P.all;render()};
 const realView=()=>{const P=RS();if(!P.res&&!P.busy&&!P.err)rload();const iss=btCan('om.issue'),rows=(P.res&&P.res.data)||[],C=P.all?(P.type==='hotel'?HC:TC):SC(P.type==='hotel');
  const seg=(k,a,lab,i,badge)=>'<button type="button" class="'+(P[k]===a?'on':'')+'" aria-pressed="'+(P[k]===a)+'" data-act="btrseg" data-id="'+k+'|'+a+'">'+ic(i,15)+esc(lab)+(badge>0?'<span class="bd">'+badge+'</span>':'')+'</button>';
  const top='<div class="row" style="gap:12px;flex-wrap:wrap;margin-bottom:12px"><div class="bt-seg lt" role="group" aria-label="Type">'+seg('type','transport','Ticket','plane',P.cnt.transport)+seg('type','hotel','Hotel','bed',P.cnt.hotel)+'</div>'+
   '<div class="bt-seg lt" role="group" aria-label="Status">'+seg('st','pending','To realise','hour')+seg('st','realized','Realised','taskok')+'</div></div>';
  const hint='<p class="bt-hint">'+esc(P.st==='pending'?'Issued '+(P.type==='hotel'?'hotel bookings':'tickets')+' that still need their final cost. Realise a line to send it to the Purchase Report.':'These lines are already in the Purchase Report. Edit a line to correct it, or cancel it to send it back to "To realise".')+'</p>';
  const dl=P.st==='pending'?'Issue date':'Realisation date';
  const bar='<div class="rd-c rd-fb" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:10px 12px;margin-bottom:12px">'+
   '<input type="search" placeholder="Search trip, NIK, name or ticket / booking no..." value="'+esc(P.text)+'" data-recinp="btrq" aria-label="Search" style="min-width:240px;flex:1">'+
   '<label class="small mut">'+esc(dl)+' <input type="date" value="'+esc(P.from)+'" data-chg="btrdt" data-k="from" aria-label="'+esc(dl)+' from"></label><label class="small mut">to <input type="date" value="'+esc(P.to)+'" data-chg="btrdt" data-k="to" aria-label="'+esc(dl)+' to"></label>'+
   (P.from||P.to?'<button type="button" class="bt-ib" data-act="btrdx" title="Clear dates" aria-label="Clear dates">'+ic('xx',14)+'</button>':'')+
   '<button type="button" class="bt-fb'+(P.all?' on':'')+'" data-act="btrcol" aria-pressed="'+!!P.all+'" title="'+(P.all?'Back to the short table':'Show every detail in its own column')+'">All columns</button>'+
   '<button type="button" class="bt-ib" data-act="btrref" title="Refresh" aria-label="Refresh">'+ic('refresh',16)+'</button></div>';
  const n=P.chk.size,bulk=iss&&n?'<div class="bt-bulk"><span style="flex:1">'+n+' selected</span>'+(P.st==='pending'?B('Realise selected','btrgo',{sm:1,ok:1,i:'taskok'}):B('Cancel realisation','btrcx',{sm:1,i:'undo'}))+'</div>':'';
  const all=rows.length&&rows.every(x=>P.chk.has(String(x.id)));
  const noR=!P.all&&P.st==='pending';/* nothing here is realised yet: the column says nothing */
  const H=(iss?[['<input type="checkbox" aria-label="Select all" data-act="btrall"'+(all?' checked':'')+'>']]:[]).concat(C.map(c=>[esc(c[0]),c[2]])).concat(noR?[]:[['Realised']]).concat(iss?[['<span class="sr">Actions</span>']]:[]);
  const R_=rows.map(x=>{const id=String(x.id);return '<tr>'+(iss?'<td><input type="checkbox" aria-label="Select '+esc(pax(x))+'" data-act="btrck" data-id="'+esc(id)+'"'+(P.chk.has(id)?' checked':'')+'></td>':'')+
   C.map(c=>'<td'+(c[2]?' class="r"':'')+'>'+(c[3]?c[1](x):esc(btEmpty(c[1](x))?'-':c[1](x)))+'</td>').join('')+(noR?'':'<td>'+realPill(x)+'</td>')+
   (iss?'<td>'+(P.st==='pending'?B('Realise','btrone',{sm:1,p:1,id}):'<span class="row" style="gap:4px;flex-wrap:nowrap">'+B('Edit realisation','btrone',{sm:1,id})+B('Cancel realisation','btrcx1',{sm:1,d:1,id})+'</span>')+'</td>':'')+'</tr>'});
  const emp=P.st==='realized'?'Nothing realised in this period yet':P.type==='hotel'?'Every issued hotel booking is realised':'Every issued ticket is realised';
  const pages=Math.max(1,+(P.res&&P.res.total_page)||1),pg=+(P.res&&P.res.current_page)||P.page;
  const pager=P.err&&!P.res?'':'<div class="bt-pg"><label>Rows per page <select data-chg="btrlim">'+[5,10,20,50].map(k=>'<option'+(k===P.limit?' selected':'')+'>'+k+'</option>').join('')+'</select></label><span>'+
   (pg>1?B('Previous','btrpg',{sm:1,id:pg-1}):'')+' Page '+pg+' of '+pages+' '+(pg<pages?B('Next','btrpg',{sm:1,id:pg+1}):'')+'</span></div>';
  return '<div class="bt-real">'+top+hint+bar+bulk+'<section class="card" style="overflow:auto'+(P.busy?';opacity:.55':'')+'" aria-busy="'+(P.busy?'true':'false')+'">'+
   (P.busy&&!P.res?'<div class="card empty" role="status">Loading…</div>':P.err&&!P.res?'<div style="padding:14px">'+btErr('The realisations could not be loaded.',P.err,'btrref')+'</div>':xTable(H,R_,emp))+'</section>'+pager+'</div>'};
 ACT.btrseg=id=>{const [k,v]=id.split('|'),P=RS();if(P[k]===v)return;P[k]=v;P.page=1;P.res=null;rload()};
 RECINP.btrq=el=>{const P=RS();clearTimeout(P.tq);P.tq=setTimeout(()=>{const v=el.value.trim();if(v===P.text)return;P.text=v;P.page=1;rload()},400)};
 CHG.btrdt=el=>{const P=RS();P[el.dataset.k]=el.value;if(P.from&&P.to){if(P.to<P.from){toast('The end date cannot be before the start date.','warn');return}P.page=1;rload()}};
 ACT.btrdx=()=>{const P=RS();P.from=P.to='';P.page=1;rload()};
 ACT.btrref=()=>{rload();counts();render()};
 ACT.btrpg=p=>{RS().page=+p;rload()};
 CHG.btrlim=el=>{const P=RS();P.limit=+el.value;P.page=1;rload()};
 ACT.btrck=id=>{const P=RS();P.chk.has(id)?P.chk.delete(id):P.chk.add(id);render()};
 ACT.btrall=()=>{const P=RS(),rows=(P.res&&P.res.data)||[],all=rows.every(x=>P.chk.has(String(x.id)));rows.forEach(x=>all?P.chk.delete(String(x.id)):P.chk.add(String(x.id)));render()};
 const picked=ids=>{const rows=(RS().res||{}).data||[];return ids.map(i=>rows.find(x=>String(x.id)===String(i))).filter(Boolean)};
 /* the payment methods of dinas_types (cached for the screen) */
 let PM=null;const payMethods=()=>PM?Promise.resolve(PM):btApi('GET','dinas_types').then(j=>(PM=((j.data||j).payment_methods||[]).map(x=>[String(x.kode),x.nama])),()=>[]);
 window.btPayMethods=payMethods;
 const realise=async rows=>{const P=RS(),hotel=P.type==='hotel',one=rows.length===1,x=rows[0],editing=one&&!btEmpty(x.tanggal_realisasi);
  if(!one&&rows.some(z=>btEmpty(z.harga))){toast('Enter the price first: '+esc(rows.filter(z=>btEmpty(z.harga)).map(z=>(z.nama_hotel||(z.origin||'-')+' → '+(z.destination||'-'))+' ('+pax(z)+')').join(', ')),'warn');return}
  const pm=one?await payMethods():[];
  const total=rows.reduce((a,z)=>a+(+z.harga||0)+(hotel?+z.biaya_laundry||0:+z.harga_tambahan||0),0);
  const sum=one?'<div class="bt-sum">'+(hotel?[['Stay',btD(x.check_in)+' – '+btD(x.check_out)+' · '+nights(x)],['Booking no.',x.nomor_booking],['GL',x.no_gl]]:[['Ticket no.',x.nomor_tiket],['Class',x.nama_dinas_kelas_maskapai],['Media',x.nama_dinas_media]])
    .concat([[btEmpty(x.harga)?'Price':'Price at issue',btEmpty(x.harga)?'Not entered yet':btRp(x.harga)]]).concat(btEmpty(x.harga_tambahan)?[]:[['Additional price',btRp(x.harga_tambahan)]]).concat(btEmpty(x.biaya_refund)?[]:[['Refund',btRp(x.biaya_refund)]]).concat(btEmpty(x.biaya_reschedule)?[]:[['Reschedule',btRp(x.biaya_reschedule)]])
    .map(([l,v])=>'<div><span>'+esc(l)+'</span><b>'+esc(btEmpty(v)?'-':v)+'</b></div>').join('')+'</div>':
   '<div style="border:1px solid #E2E8F0;border-radius:12px;margin-bottom:14px">'+rows.map(z=>'<div style="display:flex;gap:10px;padding:8px 12px;border-bottom:1px solid #F1F5F9;font-size:12.5px"><div style="flex:1;min-width:0"><b>'+esc(pax(z))+'</b><div class="mut small">'+
    esc(hotel?(z.nama_hotel||'-')+' · '+btD(z.check_in)+' – '+btD(z.check_out)+' · '+nights(z):(z.origin||'-')+' → '+(z.destination||'-')+' · '+(z.nomor_tiket||'-'))+'</div></div><b>'+esc(btRp((+z.harga||0)+(hotel?+z.biaya_laundry||0:+z.harga_tambahan||0)))+'</b></div>').join('')+'</div>';
  const F=[{k:'tanggal_realisasi',l:'Realisation date',t:'date',req:1,msg:'Realisation date is required'}];
  if(!hotel)F.push({k:'coa',l:one?'COA':'COA (all selected tickets)',t:'text',max:30});
  if(one){F.push({rp:1,k:'harga',l:hotel?'Room price (final)':'Ticket price (final)',t:'text',req:1,msg:'Price is required',chk:v=>/^[\d.,\s]*\d[\d.,\s]*$/.test(String(v.harga).trim())?'':'Invalid price'});
   if(hotel)F.push({rp:1,k:'biaya_laundry',l:'Laundry',t:'text',chk:v=>!String(v.biaya_laundry||'').trim()||/^[\d.,\s]*\d[\d.,\s]*$/.test(String(v.biaya_laundry).trim())?'':'Invalid price'});
   F.push({k:'kode_dinas_metode_pembayaran',l:'Payment method',t:'sel',opts:()=>pm},{k:'catatan_biaya',l:'Note',t:'area',max:500,w:1})}
  const d={tanggal_realisasi:editing?String(x.tanggal_realisasi).slice(0,10):btYmd(new Date()),coa:one&&!btEmpty(x.coa)?x.coa:'750.10.10001'};
  if(one)Object.assign(d,{harga:x.harga==null?'':String(Math.round(+x.harga)),biaya_laundry:x.biaya_laundry==null?'':String(Math.round(+x.biaya_laundry)),
   kode_dinas_metode_pembayaran:x.kode_dinas_metode_pembayaran||'',catatan_biaya:x.catatan_biaya||''});
  window.recForm({t:(editing?'Edit realisation':'Step 4 · Realise')+' — '+(one?(hotel?x.nama_hotel||'Hotel':(x.nama_operator||'Ticket')+' · '+(x.origin||'-')+' → '+(x.destination||'-')):'Realise '+rows.length+(hotel?' hotel bookings':' tickets')),
   sub:one?pax(x)+' · '+(x.id_dinas||'-'):'Total '+btRp(total),w:600,F,d,ok:editing?'Save':one?'Realise':'Realise '+rows.length,top:()=>sum,
   extra:v=>(one&&hotel?'<p class="mut small" style="margin:6px 0 0">'+esc((+x.nights||0)+' nights: laundry is '+(x.cover_laundry||'Personal Charge')+'.')+'</p>':'')+
    '<p class="mut small" style="margin:10px 0 0">Realised lines go into the purchase report.</p>',
   body:v=>({type:P.type,items:rows.map(z=>{const it={id:String(z.id),tanggal_realisasi:v.tanggal_realisasi};if(!hotel)it.coa=String(v.coa||'').trim();
    if(one){it.harga=String(v.harga).replace(/[^\d]/g,'');it.catatan_biaya=String(v.catatan_biaya||'').trim();if(v.kode_dinas_metode_pembayaran)it.kode_dinas_metode_pembayaran=v.kode_dinas_metode_pembayaran;if(hotel)it.biaya_laundry=String(v.biaya_laundry||'').replace(/[^\d]/g,'')}
    return it})}),
   go:b=>btApi('PATCH','dinas_realization',b),after:()=>{rload();counts()}})};
 ACT.btrone=id=>realise(picked([id]));
 ACT.btrgo=()=>realise(picked([...RS().chk]));
 const uncancel=ids=>{const P=RS(),n=ids.length;recAsk({t:'Cancel Realisation',msg:esc(n===1?'Send this line back to "To realise"? It leaves the purchase report.':'Send '+n+' lines back to "To realise"? They leave the purchase report.'),ok:'Yes',
  go:()=>srvWork('Saving…',async()=>{try{const j=await btApi('PATCH','dinas_realization_cancel',{type:P.type,ids:ids.map(String)});toast(esc(j.message||'Realisation canceled'))}catch(e){btOops(e)}rload();counts()})})};
 ACT.btrcx=()=>uncancel([...RS().chk]);
 ACT.btrcx1=id=>uncancel([id]);

 const _page100=page;page=function(){const r=S.v;if(SRV.ready&&S.auth&&canMenu(r)){
   if(r===BTREQ)return reqView();if(r===BTOM){if(!xp(BTOM)._c){xp(BTOM)._c=1;counts()}return omView()}}return _page100.apply(this,arguments)}}

/* a reason dialog (showOmRejectReasonDialog): o={t,sub,ok,go(reason) → promise} */
function btReason(o){window.recForm({t:o.t,sub:o.sub,w:460,ok:o.ok,back:o.back,F:[{k:'reason',l:o.label||'Reason',t:'area',rows:4,req:1,msg:(o.label||'Reason')+' is required',ph:'Contoh: Dokumen tidak lengkap',w:1}],
 go:async b=>{const r=await o.go(String(b.reason||'').trim());if(o.back){setTimeout(()=>{S.modal=o.back;render()},0)}return Object.assign({silent:1},r||{})},after:o.after})}
/* (1) the content zoom (Zoom out / in) scales #main with CSS zoom, so 100vh inside it shrinks with it: --mz lets the A&T list keep the full screen height (the user, 18-12-2026) */
{const _r100z=render;render=function(){const lp0=document.querySelector('#main .bt-lp'),top0=lp0?lp0.scrollTop:0,v0=S.v;const out=_r100z.apply(this,arguments);
 /* the list keeps its scroll position when the page is drawn again (a click on a trip lower in the list jumped back to the top, the user 18-12-2026) */
 const lp1=document.querySelector('#main .bt-lp');if(lp1&&top0&&S.v===v0)lp1.scrollTop=top0;const m=document.getElementById('main');if(m&&m.style&&m.style.setProperty)m.style.setProperty('--mz',String(typeof ZOOM==='number'&&ZOOM>0?ZOOM:1));return out}}
