/* ===== User Manager and Security Policy as in Blue (the user, 05-12-2026) =====
   Users: Unblock (a lock after wrong passwords ends, the password stays), the reason when a user is made inactive, and the user
   groups a user administers (Blue: Administrator View). Such a user sees User Manager with only the users of those groups.
   Sign-in rules: earlier passwords, the lock minutes, the warning days before a password expires and the weak passwords.
   The server checks all of it; this file is the screen. */
{
const UBA=()=>SRV.me&&SRV.me.user_admin,UBG=()=>UBA()==='groups'&&SRV.me.menus!==null;
const ubLocked=u=>u.locked_until&&new Date(String(u.locked_until).replace(' ','T')+'Z')>new Date();
/* User Manager in the menu for a user who administers some groups */
const _cm68=canMenu;canMenu=function(r){return r===XADM&&UBG()?true:_cm68.apply(this,arguments)};
/* a change of a user keeps the groups it administers (only the Administrator sets them, with the button Admin of) */
const _sapi68=sapi;sapi=function(method,path,body){if(method==='PUT'&&/^users\/\d+$/.test(path)&&body&&!('admin_groups' in body)){const u=(xp(XADM).users||[]).find(x=>'users/'+x.id===path);
  if(u&&u.admin_groups)body=Object.assign({},body,{admin_groups:u.admin_groups})}const p=_sapi68.apply(this,[method,path,body].concat([].slice.call(arguments,3)));
  /* the refusal of the Administrator and Company Administrator maximum shows under the field User Group (the user, 16-12-2026) */
  return /^users(\/\d+)?$/.test(path)&&p&&p.catch?p.catch(e=>{const E=e&&e.errors;if(E&&E.group_id&&!E.group){E.group=E.group_id;delete E.group_id}throw e}):p};
/* the places of all Administrator and Company Administrator groups together: [used, maximum] (the user, 16-12-2026) */
const ubAdm=()=>{const s=xp(XADM).sec||{},n=Object.values(s.admins_now||{}).reduce((a,b)=>a+b,0);return [n,(s.value||{}).admins||3]};
const gName=id=>{const g=(xp(XADM).groups||[]).find(x=>x.id===id);return g?g.code:'#'+id};
/* the extra buttons and facts of a user row */
function ubRows(h,P){(P.users||[]).forEach(u=>{const edit='data-act="xuadd" data-id="'+u.id+'" type="button">Edit</button>';
  const more=(ubLocked(u)?B('Unblock','xubl',{sm:1,id:u.id}):'')+(UBA()==='all'?B('Admin of','xuag',{sm:1,id:u.id}):'')+
   ((u.admin_groups||[]).length?'<span class="chip" title="Manages the users of these groups">Admin: '+esc(u.admin_groups.map(gName).join(', '))+'</span>':'')+
   (u.status==='Inactive'&&u.inactive_reason?'<span class="mut small" title="Why inactive">'+esc(u.inactive_reason)+'</span>':'');
  if(more)h=h.replace(edit,edit+more)});return h}
/* the page of a user who administers some groups: only its users, no groups and no sign-in rules */
function ubPage(r){const P=xp(r);P.tab='users';if(!xLoad(r,async p=>{[p.users,p.groups]=await Promise.all([sapi('GET','users'),sapi('GET','users/groups')]);p.sec={value:{}}}))return xWait(r,'User Manager');
 if(P.usf===undefined)P.usf='Active';const g=id=>(P.groups.find(x=>x.id===id)||{}).name||'';
 const h='<div class="tbar"><b>'+P.users.length+' user(s)</b><div class="row" style="gap:6px">'+xStSel('xusf',r,P.usf)+B('Add user','xuadd',{sm:1,p:1,i:'plus'})+'</div></div>'+
  xTable([['User ID'],['Name'],['NIK'],['Group'],['Last sign-in'],['Status'],['']],xStRows(P.users,P.usf).map(u=>{const a=u.status==='Open'?['Activate','Active']:u.status==='Active'?['Inactivate','Inactive']:['Reactivate','Active'];
   return '<tr><td><b>'+esc(u.user_id)+'</b></td><td>'+esc(u.name)+'</td><td>'+esc(u.employee_no||'')+'</td><td>'+esc(g(u.group_id))+'</td><td>'+esc(srvTime(u.last_login_at))+'</td><td>'+chipFor(u.status)+(ubLocked(u)?' <span class="small">Locked</span>':'')+'</td><td><div class="row" style="gap:4px">'+
    B('Edit','xuadd',{sm:1,id:u.id})+B(a[0],'xust',{sm:1,id:u.id+'|'+a[1]})+B('Reset password','xureset',{sm:1,id:u.id})+(ubLocked(u)?B('Unblock','xubl',{sm:1,id:u.id}):'')+(u.status==='Inactive'&&u.inactive_reason?'<span class="mut small">'+esc(u.inactive_reason)+'</span>':'')+'</div></td></tr>'}),'No user in your groups yet.');
 return ph('User Manager','The users of the user groups you administer ('+esc(P.groups.map(x=>x.code).join(', '))+'). New users and reset passwords get a one-time password.')+'<section class="card" style="overflow:hidden">'+h+'</section>'}
const _v68=SRVX[XADM];SRVX[XADM]=function(r){if(UBG())return ubPage(r);let h=_v68.apply(this,arguments);const P=xp(r);if(typeof h!=='string'||!P.users)return h;
 if(P.tab==='users')return ubRows(h,P);
 if(P.tab==='sec'){const s=P.sec.value||P.sec,row=(a,b)=>'<tr><td>'+a+'</td><td>'+esc(String(b))+'</td></tr>';
  h=h.replace(row('Minutes without activity before sign out',s.sess),row('Minutes without activity before sign out',s.sess)+row('Minutes an account stays locked after the wrong passwords',s.lockmin==null?15:s.lockmin)+
   row('A new password differs from the last … passwords (0 = no check)',s.hist==null?0:s.hist)+row('Days before the expiry a warning shows (0 = none)',s.warn==null?0:s.warn)+
   row('Weak passwords (refused besides the built-in list)',(s.weak||[]).length?(s.weak||[]).join(', '):'—')+row('Never in a password','The user ID, the first name and the NIK')+row('Most active users in all Administrator and Company Administrator groups together',ubAdm()[1]+' (now '+ubAdm()[0]+')'))}
 return h};
/* Unblock */
ACT.xubl=id=>{const u=xp(XADM).users.find(x=>String(x.id)===String(id));openModal({k:'confirm',t:'Unblock '+esc(u.user_id)+'?',b:'The lock after wrong passwords ends. The password stays the same.',ok:'Unblock',act:'xublok',id,i:'key'})};
ACT.xublok=id=>{const u=xp(XADM).users.find(x=>String(x.id)===String(id));xDo(XADM,'Saving…',()=>sapi('POST','users/'+u.id+'/unblock',{version:u.version}),()=>u.user_id+' can sign in again.')};
/* Inactivate asks the reason (Blue); Activate and Reactivate go on as before */
const _st68=ACT.xust;ACT.xust=v=>{const [id,st]=String(v).split('|'),P=xp(XADM),u=(P.users||[]).find(x=>String(x.id)===id);if(!u||st!=='Inactive')return _st68(v);
 xForm({t:'Inactivate '+u.user_id,route:'',r:XADM,fields:{reason:{type:'area',required:true,label:'Why is this user made inactive? (at least 5 characters)'}},vals:{},note:'The user is signed out and cannot sign in until Reactivate.',
  ok:async d=>{if(String(d.reason||'').trim().length<5)throw new Error('Write the reason (at least 5 characters).');
   const b={version:u.version,name:u.name,employee_no:u.employee_no||null,email:u.email||null,group_id:u.group_id,status:'Inactive',reason:d.reason.trim(),is_admin_view:!!u.is_admin_view,payroll:u.payroll!==false,expires_on:u.expires_on||null};
   ['initiator','extra_menus','extra_menu_release','extra_data_scope','admin_groups'].forEach(k=>{if(u[k]!=null)b[k]=u[k]});await sapi('PUT','users/'+u.id,b);return u.user_id+' is inactive.'}})};
/* Admin of: the ordinary user groups whose users this user manages (only the Administrator) */
ACT.xuag=id=>{const P=xp(XADM),u=P.users.find(x=>String(x.id)===String(id)),G=(P.groups||[]).filter(x=>x.type==='Ordinary'&&(x.member_rule||{}).member!=='Non User');
 xForm({t:'Admin of: '+u.user_id,route:'',r:XADM,fields:{codes:{type:'text',label:'User group codes, separated by commas (empty = none)'}},vals:{codes:(u.admin_groups||[]).map(gName).join(', ')},
  note:'This user may then add, edit, activate, inactivate, unblock and reset the password of the users of these groups. Only ordinary groups: '+G.map(x=>x.code).join(', ')+'. It cannot give more menus than the group has.',
  ok:async d=>{const ids=xCodes(d.codes).map(c=>{const g=G.find(x=>x.code.toLowerCase()===c.toLowerCase());if(!g)throw new Error('Not an ordinary user group: '+c);return g.id});
   const b={version:u.version,name:u.name,employee_no:u.employee_no||null,email:u.email||null,group_id:u.group_id,status:u.status,is_admin_view:!!u.is_admin_view,payroll:u.payroll!==false,expires_on:u.expires_on||null,admin_groups:ids};
   ['initiator','extra_menus','extra_menu_release','extra_data_scope'].forEach(k=>{if(u[k]!=null)b[k]=u[k]});await sapi('PUT','users/'+u.id,b);return 'Saved.'}})};
/* the sign-in rules with the settings of Blue */
ACT.xsec=()=>{const s=xp(XADM).sec,v=Object.assign({hist:5,warn:14,lockmin:15,weak:[]},s.value||s);
 xForm({t:'Sign-in rules',route:'',r:XADM,fields:{min:{type:'num',required:true,label:'Shortest password (8-64)'},complex:{type:'bool',required:true,label:'Letters, digits and symbols'},
  lock:{type:'num',required:true,label:'Wrong passwords before the lock (1-20)'},lockmin:{type:'num',required:true,label:'Minutes an account stays locked (1-1440)'},
  exp:{type:'num',required:true,label:'Days before a password must change (0 = never)'},warn:{type:'num',required:true,label:'Days before the expiry a warning shows (0-90, 0 = none)'},
  hist:{type:'num',required:true,label:'A new password differs from the last … passwords (0-12, 0 = no check)'},sess:{type:'num',required:true,label:'Minutes without activity before sign out (1-480)'},
  weak:{type:'area',label:'Weak passwords, one per line (refused besides the built-in list of common passwords)'},
  admins:{type:'num',required:true,label:'Most active users in all Administrator and Company Administrator groups together (1-20, not below the '+ubAdm()[0]+' now)'}},vals:Object.assign({admins:3},v,{weak:(v.weak||[]).join('\n')}),
  ok:async d=>{await sapi('PUT','settings/security',{version:s.version,min:+d.min,complex:d.complex,lock:+d.lock,lockmin:+d.lockmin,exp:+d.exp,warn:+d.warn,hist:+d.hist,sess:+d.sess,admins:+d.admins,
   weak:String(d.weak||'').split(/\r?\n|,/).map(x=>x.trim()).filter(Boolean)});return 'The rules are saved.'}})};
/* the user form says how many Administrator and Company Administrator places are left */
const _ua68=ACT.xuadd;ACT.xuadd=function(){const r=_ua68.apply(this,arguments),o=XFM.on;if(UBA()==='all'&&o&&o.fields&&o.fields.group){const [n,m]=ubAdm();
 o.fields.group.label='User Group (Administrator and Company Administrator groups together: '+n+' of '+m+' active users, '+Math.max(0,m-n)+' place(s) left)';render()}return r};
/* the warning before the password expires (once per sign-in) */
const _r68=render;render=function(){_r68.apply(this,arguments);const d=SRV.me&&SRV.me.password_days_left;if(d==null||!S.auth||sessionStorage.getItem('hris_pw_warn')===SRV.me.user_id)return;
 sessionStorage.setItem('hris_pw_warn',SRV.me.user_id);setTimeout(()=>srvInfo('Your password expires soon',[d<1?'Your password expires today.':'Your password expires in '+d+' day(s).','Change it now: profile menu › Change Password.']),300)};
}
/* Termination: no NEW flag any more, the user checked every screen (05-12-2026) */
['trm-a','trm-s'].forEach(g=>{const p=IDX['g:'+g];if(p)p[p.length-1].k.forEach(n=>{delete n.neu})});
