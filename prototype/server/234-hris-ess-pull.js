/* ===== Take from ESS (the user, 18-12-2026) =====
   The job hris:ess-pull takes, every 5 minutes, the leave, permits, attendance corrections and medical claims that are final in ESS
   into HRIS, and reverses those canceled in ESS. This button runs that same job now, so HR does not wait for it. Nothing else
   changes: the job keeps running, and both share one lock on the server, so a click while the job runs never takes anything twice.
   Shown on Schedule Leave & Absence (right Add) and ESS Medical Claims (right Post).
   API: POST ess-pull {menu} -> {leave|permits|attendance|medical: {taken, reversed, errors, failed?, message?}}. */
(function(){
 const LS='/leave_schedule',MED='/ess_medical_claims';
 const KIND=[['leave','Leave'],['permits','Permits'],['attendance','Attendance corrections'],['medical','Medical claims']];
 const btn=act=>B('Take from ESS',act,{sm:1,i:'refresh'});
 const say=d=>{const L=[],bad=[];
  KIND.forEach(([k,t])=>{const r=d[k]||{};if(r.failed){bad.push(t+': not read ('+(r.message||r.failed)+')');return}
   L.push(t+' '+(r.taken||0)+(r.reversed?' ('+r.reversed+' reversed)':''));if(r.errors)bad.push(t+': '+r.errors+' with a problem (see the record or ess_links)')});
  if(bad.length)srvInfo('Taken from ESS, with problems',['Taken: '+L.join(', ')+'.'].concat(bad));
  else toast('Taken from ESS: '+L.join(', ')+'.')};
 const run=(menu,after)=>srvWork('Taking from ESS…',async()=>{const d=await sapi('POST','ess-pull',{menu});return ()=>{say(d||{});after()}})
  .then(f=>f&&f()).catch(e=>srvInfo('Not taken from ESS',[e.message]));
 ACT.esspullls=()=>run(LS,()=>{const s=xp(LS);if(s.lr){s.lr.rows=null;ACT.lrtab(s.lr.tab)}
  if(typeof XP2!=='undefined')delete XP2[LS];if(SRV.loaded[LS])srvLoad(LS).then(()=>{if(S.v===LS)render()});render()});
 ACT.esspullmed=()=>run(MED,()=>xAgain(MED));
 /* the button in the title bar of Schedule Leave & Absence, both tabs */
 const inTitle=(h,b)=>{const i=h.indexOf('<div class="ph">');if(i<0)return h;
  const end=h.indexOf('<h1>',i)<0?-1:h.indexOf('</div>',h.indexOf('<h1>',i)),r=h.indexOf('<div class="row">',i),stop=h.indexOf('<div class="card',i);
  if(r>=0&&(stop<0||r<stop))return h.slice(0,r+17)+b+h.slice(r+17);
  if(end<0)return h;const close=h.indexOf('</div>',end+6);return close<0?h:h.slice(0,close)+'<div class="row">'+b+'</div>'+h.slice(close)};
 const _page234=page;page=function(){const h=_page234.apply(this,arguments);
  if(S.v!==LS||typeof h!=='string'||!SRV.ready||!S.auth||!xBtn(LS,'Add'))return h;
  const P=pst(LS);if(P&&(P.det!=null||P.mass||P.typ))return h;return inTitle(h,btn('esspullls'))};
 /* ESS Medical Claims: in the bar, before All months */
 const _med234=SRVX[MED];SRVX[MED]=function(r){const h=_med234.apply(this,arguments);
  if(typeof h!=='string'||!xBtn(MED,'Post'))return h;const at=h.indexOf('<span style="flex:1"></span>');
  return at<0?h:h.slice(0,at+28)+btn('esspullmed')+h.slice(at+28)};
})();
