// Builds the HRIS screens for the server (port 3200) into dist-server/. It only reads prototype/src, so the files of port
// 3100 (dist-review/) never change. The result has no UAT package, no update file, no login file and no names of people.
// Run by scripts/start-hris-server.ps1; or: node scripts/build-hris-server.mjs
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { order } from '../prototype/order.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (f) => readFileSync(path.join(root, 'prototype', f), 'utf8').replace(/\r\n/g, '\n');
const SKIP = ['38-api.js', '99-boot.js']; // another API, and the start with data of the browser
const screens = order(root, () => false).filter((f) => !SKIP.includes(f)).map((f) => read('src/' + f)).join('\n');
let js = screens;

// every change must match exactly once; otherwise nothing is written
function change(what, from, to) {
  const n = typeof from === 'string' ? js.split(from).length - 1 : (js.match(new RegExp(from.source, 'g')) || []).length;
  if (n !== 1) { console.error(`Not built: "${what}" was found ${n} times instead of once.`); process.exit(1); }
  js = js.replace(from, () => to);
}
change('date', /const TODAY='\d{4}-\d\d-\d\d';let PERIOD='\d{4}-\d\d';/, "const TODAY=(()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())})();let PERIOD=TODAY.slice(0,7);");
change('environment', "IS_UAT=typeof HRIS_ENV!=='undefined'&&HRIS_ENV==='UAT'", 'IS_UAT=true');
change('storage', "const STORE={idb:IS_UAT&&typeof indexedDB!=='undefined'", 'const STORE={idb:false');
change('button rights', 'const canBtn=(r,b,u)=>{', 'let canBtn=(r,b,u)=>{'); // the server decides
// 53-hris-orggroup.js points the Organization Group of Home at the organization type
change('organization group (1)', 'const orgHasGroup37=', 'let orgHasGroup37=');
change('organization group (2)', 'const orgGroupOf37=', 'let orgGroupOf37=');

// The screens keep drafts and other data in the browser storage. Here they only get a memory that is gone after the page closes.
const start = `'use strict-off';
const HRIS_ENV='Server';
const localStorage=(()=>{const m=new Map();return {getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>{m.set(String(k),String(v))},removeItem:k=>{m.delete(String(k))},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}})();
const sessionStorage=localStorage,indexedDB=undefined;
`.replace("'use strict-off';\n", '');
const pages = { hris: start + js + '\n' + ['39-hris-server.js', '41-hris-payroll.js', '42-hris-newemp.js', '43-hris-modules.js', '44-hris-more.js', '45-hris-settings.js', '46-hris-medical.js', '47-hris-pdc.js', '48-hris-paging.js', '49-hris-home.js', '50-hris-system.js', '51-hris-closing.js', '52-hris-sidebar.js', '53-hris-orggroup.js', '54-hris-payset.js', '55-hris-labor.js', '56-hris-new.js', '57-hris-guides-en.js', '58-hris-medical-claims.js', '59-hris-npp-members.js', '60-hris-letters.js', '61-hris-clearance.js', '62-hris-brand.js', '63-hris-useraccess.js', '64-hris-recruit.js', '65-hris-look.js', '66-hris-recruit-forms.js', '67-hris-recruit-ptk.js', '68-hris-user-blue.js', '69-hris-locations.js', '70-hris-sort.js', '71-hris-drafts.js', '72-hris-rptbuilder.js', '73-hris-thr.js', '74-hris-ptk.js', '75-hris-pagination.js', '76-hris-rec-menu.js', '77-hris-rec-master.js', '78-hris-rec-kit.js', '79-hris-rec-tpl.js', '80-hris-rec-rtpl.js', '81-hris-rec-form.js', '82-hris-rec-ptk.js', '83-hris-rec-cdb.js', '84-hris-rec-prof.js', '85-hris-rec-cpdc.js', '86-hris-rec-proc.js', '87-hris-rec-step.js', '88-hris-rec-docs.js', '89-hris-rec-intv.js', '90-hris-rec-short.js', '91-hris-rec-cnb.js', '92-hris-rec-offer.js', '93-hris-rec-cnbsheet.js', '94-hris-rec-onboard.js', '95-hris-rec-cnbapp.js', '96-hris-rec-letters.js', '97-hris-rec-dash.js', '98-hris-bt-master.js', '99-hris-bt-dash.js', '100-hris-bt-trip.js', '101-hris-sed-page.js', '102-hris-pay-editor.js', '103-hris-salan-load.js', '104-hris-reg-tabs.js', '105-hris-emp-info.js', '106-hris-pay-editor-menu.js', '103-hris-pcn.js', '101-hris-bt-detail.js', '102-hris-med-claim.js', '103-hris-med-dash.js', '104-hris-med-config.js', '105-hris-bt-create.js', '106-hris-org.js', '107-hris-loan-sparepart.js', '108-hris-slip-email.js', '109-hris-loan-by.js', '110-hris-idp.js', '110-hris-tka-nationality.js', '111-hris-schedule-end.js', '112-hris-bpjs-rates.js', '111-hris-leave-request.js', '112-hris-pdr.js', '113-hris-time-ess.js', '114-hris-home-queues.js', '120-hris-pcn-acting.js', '121-hris-pay-attr.js', '130-hris-vio-term.js', '140-hris-findings-1211.js', '141-hris-mass-salary.js', '150-hris-pph.js', '160-hris-time-mgmt.js', '170-hris-uat-notes-1112.js', '171-hris-uat-pcn.js', '172-hris-uat-mapping.js', '173-hris-master-choices.js', '175-hris-report-fixes.js', '176-hris-cnb-settings.js', '177-hris-rec-letterhead.js', '178-hris-upload-templates.js', '179-hris-uat-1212.js', '180-hris-after-resign.js', '181-hris-status-filter.js', '182-hris-choice-lists.js', '183-hris-thr-members.js', '184-hris-compare-thr.js', '185-hris-emp-split.js', '186-hris-menu-fresh.js', '187-hris-thr-editor.js', '188-hris-ptk-verification.js', '189-hris-salary-view.js', '190-hris-att-penalty.js', '191-hris-emp-search.js', '192-hris-pdc-search.js', '193-hris-nh-notes-1512.js', '194-hris-closing-steps.js', '195-hris-compare-last-month.js', '196-hris-job-profile.js', '197-hris-menu-titles.js', '198-hris-emp-standard.js', '199-hris-server-uploads.js', '200-hris-wage-paged.js', '201-hris-pay-reports.js', '202-hris-sbs-list.js', '203-hris-wage-type-reports.js', '210-hris-wage-type.js', '211-hris-back-pay.js', '220-hris-violation-items.js', '230-hris-cnb-diary.js', '231-hris-ptk-rule.js', '232-hris-ptk-add.js', '233-hris-mobil-pool.js', '234-hris-ess-pull.js', '240-hris-severance.js', '241-hris-pph-a5.js', '245-hris-mass-termination.js', '246-hris-a5-bpjs.js', '247-hris-a5-pdc.js', '241-hris-a5-jobtitle.js', '242-hris-a5-org.js', '248-hris-sidebar-resize.js'].map((f) => read('server/' + f)).join(String.fromCharCode(10)) };

// The temporary UAT mode: the same screens, date and formulas as port 3100; only the data are kept by the server.
js = screens;
change('storage (UAT)', "const STORE={idb:IS_UAT&&typeof indexedDB!=='undefined'", 'const STORE={idb:true');
change('save (UAT)', 'storeSet(JSON.stringify({v:VER,DB}))', "storeSet('')");
change('read (UAT)', 'const storeGet=', 'let storeGet=');
change('wait (UAT)', 'const storeIdle=', 'let storeIdle=');
pages.uat = start.replace("HRIS_ENV='Server'", "HRIS_ENV='UAT'") + js + '\n' + read('server/40-hris-uat.js');

const head = read('src/head.html');
const from = head.indexOf('<style>');
if (from < 0) { console.error('Not built: the styles were not found.'); process.exit(1); }
const css = head.slice(from + '<style>'.length).split('</style>')[0] + '\n' + read('src/extra.css')
  // the look of port 3200 only (white sidebar), after the shared styles
  + '\n' + read('server/hris-server.css');

const out = path.join(root, 'dist-server');
mkdirSync(out, { recursive: true });
for (const [name, text] of Object.entries(pages)) {
  writeFileSync(path.join(out, `new-${name}.js`), text);
  const check = spawnSync(process.execPath, ['--check', path.join(out, `new-${name}.js`)], { encoding: 'utf8' });
  if (check.status !== 0) { console.error(`Not built: the code of ${name} has an error.\n` + check.stderr.slice(0, 800)); process.exit(1); }
}
writeFileSync(path.join(out, 'new.css'), css);
for (const name of Object.keys(pages)) renameSync(path.join(out, `new-${name}.js`), path.join(out, name + '.js'));
renameSync(path.join(out, 'new.css'), path.join(out, 'hris.css'));
console.log('HRIS screens for the server: ' + Object.entries(pages).map(([n, t]) => `dist-server/${n}.js (${(t.length / 1024).toFixed(0)} KB)`).join(', '));
