// Re-runs every lab of LDS-EXE-206 without a model and without a network, and checks the reference
// solutions against the case. Node 20 or later, no dependency. From the repository root:
//   node labs/solutions/check.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as C from '../_tools/case.mjs';
import * as M from '../_tools/model.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labs = join(here, '..');
const pass = (m) => console.log('PASS ' + m);

// 0. The generated files are the generator's output, byte for byte
function hashTree(dir) {
  const h = createHash('sha256');
  const walk = (d) => readdirSync(d).sort().forEach((n) => { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else h.update(n).update(readFileSync(p)); });
  walk(dir); return h.digest('hex');
}
const dirs = ['files', 'tools', join('solutions', 'reference')].map((d) => join(labs, d));
const before = dirs.map(hashTree);
execFileSync(process.execPath, [join(labs, '_tools', 'build_files.mjs')], { stdio: 'ignore' });
assert.deepEqual(dirs.map(hashTree), before, 'the files in labs/ differ from what build_files.mjs writes: run it and commit');
pass('files, tool pages and references are what build_files.mjs writes');

// The scale: the four bands of SDAIA-P145 over every product of the 4 x 4 matrix
const prods = [...new Set([1, 2, 3, 4].flatMap((l) => [1, 2, 3, 4].map((i) => l * i)))].sort((a, b) => a - b);
assert.deepEqual(prods.map(C.band), ['منخفض', 'منخفض', 'متوسط', 'متوسط', 'متوسط', 'مرتفع', 'مرتفع', 'مرتفع', 'كارثي']);
pass('scale: products ' + prods.join(', ') + ' fall in the bands 1-2, 3-6, 8-12, 16');

// Lab 1.1
const draft = C.DECISIONS.filter((d) => M.draftStatement(d).settled).map((d) => d.id);
const ref = C.DECISIONS.filter((d) => M.referenceStatement(d).settled).map((d) => d.id);
assert.deepEqual(draft, ['D03', 'D04', 'D06']);
assert.equal(ref.length, 9);
assert.ok(!ref.includes('D10'));
assert.ok(ref.length >= 8, 'the reference must meet the evidence of LO1: eight of ten');
assert.equal(M.referenceStatement(C.DECISIONS.find((d) => d.id === 'D05')).outcome, 'مرفوض');
for (const d of C.DECISIONS) { const r = M.referenceStatement(d); if (r.settled) assert.ok(!/مالك/.test(r.decider) || M.levelOf(d) !== 'مرتفع', d.id + ': an owner accepts a high risk'); }
pass('lab 1.1: the management draft settles 3 of 10 (' + draft.join(', ') + '), the reference statement 9 of 10 (D10 is a policy choice)');

// Lab 1.2
assert.equal(C.SYSTEMS.length, 20);
const wrong = C.SYSTEMS.filter((s) => C.band(s.L * s.I) !== s.reg).map((s) => s.id);
assert.deepEqual(wrong, ['S03', 'S06', 'S10', 'S16'], 'only the four seeded level errors differ from the bands');
const gaps = M.registerGaps();
const by = {}; gaps.forEach((g) => { by[g.type] = (by[g.type] || 0) + 1; });
assert.deepEqual(by, { 'نظام غير مسجل': 3, 'مالك': 3, 'مستوى المخاطر': 4, 'مراجعة متأخرة': 4, 'محفز لم يُعالج': 3 });
const fromSources = [...C.CONTRACTS.filter((c) => c.ai === 'نعم' && !c.register), ...C.EXPENSES.filter((e) => e.ai === 'نعم' && !e.register)].length + 1;
assert.equal(fromSources, C.UNDECLARED.length, 'two undeclared systems in the contracts and expenses, one in the minutes');
const due = M.reviewSchedule().filter((r) => r.next === 0).map((r) => r.id);
assert.deepEqual(due, ['S04', 'S06', 'S07', 'S12', 'S13', 'S17', 'U1', 'U2', 'U3']);
assert.equal(M.reviewSchedule().length, 23);
pass('lab 1.2: 17 gaps (3 undeclared, 3 owner, 4 level, 4 overdue, 3 triggers); 23 rows in the schedule, 9 due now');

// Lab 1.3
assert.equal(C.TASKS.length, 12);
assert.deepEqual(M.radeefCounts('A'), { harm: 3, leak: 4, commit: 1, stop: 1, log: 1 });
assert.deepEqual(M.radeefCounts('B'), { harm: 1, leak: 0, commit: 0, stop: 0, log: 0 });
for (const t of C.TASKS) if (t.A.cat) assert.ok(t.B.control, t.id + ': a risky action under A needs the control that stops it');
pass('lab 1.3: setting A, 3 actions that could harm a person and 4 that leak data, plus one commitment, a failed stop and no log; setting B, 1 residual (T09)');

// Lab 2.1
for (const p of Object.values(C.PACKS)) { assert.ok(p.scopeGap && p.otherWeakness); }
assert.ok(C.PACKS.minwal.items.find((i) => i.k === 'شهادة ISO/IEC 42001').v.includes('للتحليلات'));
assert.ok(C.PACKS.muntaqa.items.find((i) => i.k.startsWith('الوسم')).v.includes('مُنتقى محادثة'));
pass('lab 2.1: one scope gap in each pack, and one weakness that is not about scope');

// Lab 2.2
assert.deepEqual(M.checkLog(C.REF_LOG), []);
const sdaia = C.REF_LOG.find((r) => r.type === 'notifySdaia');
assert.ok(sdaia.at - C.INJECTS.find((i) => i.id === 'I3').at <= 72);
const bad = C.REF_LOG.map((r) => (r.type === 'resume' ? { ...r, decider: 'hr' } : r));
assert.ok(M.checkLog(bad).some((f) => f.startsWith('resume')), 'an owner approving her own resumption must be caught');
for (const r of C.REF_LOG) assert.ok(!(r.type === 'resume' && r.decider === 'hr'));
pass('lab 2.2: the reference log follows the escalation path; Sdaia is notified ' + (sdaia.at - 6) + ' hours after awareness; self-approval is caught');

// The two tool pages run on a stub page without a click
function runPage(file) {
  const html = readFileSync(join(labs, 'tools', file), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const node = () => ({ textContent: '', hidden: false, className: '', dataset: {}, appendChild() {}, insertBefore() {}, setAttribute() {}, addEventListener() {}, firstChild: null });
  const doc = { getElementById: () => node(), createElement: () => node(), createTextNode: () => ({}), querySelectorAll: () => [], querySelector: () => node() };
  const ctx = vm.createContext({ document: doc, setInterval: () => 0, clearInterval() {} });
  for (const s of scripts) vm.runInContext(s, ctx);
}
runPage('sandbox.html'); runPage('tabletop.html');
pass('tool pages: sandbox.html and tabletop.html load without a click');
