/* ===== Port 3200 only: payroll settings named and set as the user asked (04-12-2026) ===== */
/* the payroll exceptions per employee are the "C&B Diary"; the list of postings from the audit trail is the "C&B Diary Log".
   Set again before every drawing, because the settings of the server are read after the start. */
const NAMES54={'/cnb_exception':'C&B Diary','/trn_cnb_diary':'Audit Trail › Payroll Log'};
const names54=()=>Object.entries(NAMES54).forEach(([r,l])=>{if(CFG[r])CFG[r].ti=l;if(IDX_R[r])IDX_R[r].l=l;if(typeof SRV!=='undefined'){const t=(SRV.types||{})[r],c=(SRV.cols||{})[r];if(t&&t.title)t.title=l;if(c&&c.title)c.title=l}if(typeof XMOD!=='undefined'&&XMOD[r]&&XMOD[r].title)XMOD[r].title=l});
names54();
const _render54=render;render=function(){names54();return _render54.apply(this,arguments)};
/* BPJS TK: JP for foreign workers (TKA) and other nationalities is a setting (Not paid unless the government asks for it) */
addF('/bpjs_tk','JP for Foreign Workers (TKA)#jp_tka:sel=Not paid,Paid','maks_umur_jp');
