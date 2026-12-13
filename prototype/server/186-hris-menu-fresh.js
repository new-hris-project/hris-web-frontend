/* the user, 13-12-2026: a click on a menu opens that screen from the start (filters, search, page, chosen file and results are
   cleared), e.g. Compare with Manual or Previous Payroll no longer comes back on the THR file of an earlier visit. Other links
   (Open, back buttons) keep the screen as it was. */
{const _nav186=ACT.nav;ACT.nav=function(id){if(id){if(S.P)delete S.P[id];if(typeof XP!=='undefined')delete XP[id]}return _nav186.apply(this,arguments)}}
