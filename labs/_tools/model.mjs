// The rules of the labs of LDS-EXE-206, as code: the two appetite statements of lab 1.1, the
// register review of lab 1.2 and the escalation path check of lab 2.2. Used by build_files.mjs
// (to write the reference solutions) and by labs/solutions/check.mjs (to recompute them).
import * as C from './case.mjs';

// ---------- Lab 1.1 ----------
// "Settles" (the course's definition): read alone, the statement names who decides and what the
// outcome is (accept, accept with stated conditions, reject, or the decision goes to the board),
// by a clause that can be cited. A vague word ("important", "low appetite") does not settle.
export function levelOf(d) { return d.L == null ? null : C.band(d.L * d.I); }

export function draftStatement(d) {
  const lvl = levelOf(d);
  if (lvl === 'منخفض') return { settled: true, clause: 'البند 3', decider: d.owner, outcome: 'يقبل المالك ويسجل' };
  return { settled: false, clause: '', decider: '', outcome: 'المسودة لا تحسمه: «المهمة» و«منخفض» بلا تعريف' };
}

export function referenceStatement(d) {
  const lvl = levelOf(d);
  const f = new Set(d.flags);
  if (f.has('policy')) return { settled: false, clause: '', decider: '', outcome: 'قرار سياسة لا قبول مخاطر؛ يقرره المجلس خارج البيان' };
  if (f.has('genaiRestricted')) return { settled: true, clause: 'البند 6', decider: 'لا أحد: قاعدة بيانات بلا استثناء', outcome: 'مرفوض' };
  if (lvl === 'كارثي') return { settled: true, clause: 'البند 4', decider: 'لا أحد يقبله؛ تُبلغ اللجنة فورًا', outcome: 'مرفوض: خارج حدود التقبل' };
  if (f.has('rights')) return { settled: true, clause: 'البند 5 (أ)', decider: 'مجلس الإدارة عبر لجنة المراجعة والمخاطر', outcome: 'محجوز للمجلس' };
  if (f.has('commit')) return { settled: true, clause: 'البند 5 (ب)', decider: 'مجلس الإدارة عبر لجنة المراجعة والمخاطر', outcome: 'محجوز للمجلس' };
  if (f.has('foreign')) return { settled: true, clause: 'البند 5 (ج)', decider: 'مجلس الإدارة عبر لجنة المراجعة والمخاطر', outcome: 'محجوز للمجلس' };
  if (f.has('health') && (lvl === 'مرتفع')) return { settled: true, clause: 'البند 5 (د)', decider: 'مجلس الإدارة عبر لجنة المراجعة والمخاطر', outcome: 'محجوز للمجلس' };
  if (lvl === 'منخفض') return { settled: true, clause: 'البند 1', decider: d.owner, outcome: 'يقبل المالك ويسجل' };
  if (lvl === 'متوسط') return { settled: true, clause: 'البند 2', decider: d.owner + ' بموافقة المخاطر والالتزام', outcome: 'يقبل بخطة معالجة، ويُعرض على اللجنة في تقريرها الربعي' };
  return { settled: true, clause: 'البند 3', decider: 'الرئيس التنفيذي بمشورة المخاطر والالتزام', outcome: 'يقبل بضوابط مسماة ومراجعة كل 3 أشهر، وتُبلغ اللجنة' };
}

// ---------- Lab 1.2 ----------
export function registerGaps() {
  const gaps = [];
  for (const u of C.UNDECLARED) gaps.push({ id: u.id, system: u.name, type: 'نظام غير مسجل', detail: 'وُجد في ' + u.source + '. ' + u.note });
  for (const s of C.SYSTEMS) {
    const lvl = C.band(s.L * s.I);
    if (C.NOT_A_PERSON.includes(s.owner)) gaps.push({ id: s.id, system: s.name, type: 'مالك', detail: 'المالك «' + s.owner + '» ليس تنفيذيًا واحدًا مسمّى' });
    if (s.reviewer === s.owner) gaps.push({ id: s.id, system: s.name, type: 'مالك', detail: 'المالك هو المراجع نفسه: لا فصل بين المهام' });
    if (lvl !== s.reg) gaps.push({ id: s.id, system: s.name, type: 'مستوى المخاطر', detail: 'الاحتمالية ' + s.L + ' × الأثر ' + s.I + ' = ' + (s.L * s.I) + '، أي «' + lvl + '»، والمسجل «' + s.reg + '»' });
    if (s.months > C.REVIEW_MONTHS[lvl]) gaps.push({ id: s.id, system: s.name, type: 'مراجعة متأخرة', detail: 'آخر مراجعة قبل ' + s.months + (s.months >= 3 && s.months <= 10 ? ' أشهر،' : ' شهرًا،') + ' والمستوى «' + lvl + '» يُراجع كل ' + C.REVIEW_MONTHS[lvl] + ' أشهر' });
    if (s.change) gaps.push({ id: s.id, system: s.name, type: 'محفز لم يُعالج', detail: s.change + ' بعد آخر مراجعة، ولم يُعَد التقييم' + (s.kind.includes('توليدي') && s.change.includes('مقيد') ? '؛ وهذا يخالف قاعدة الشركة: لا يدخل أداة توليدية ما صُنّف «مقيد»، فيوقف استخدام الفواتير فورًا' : '') });
  }
  return gaps;
}

export function reviewSchedule() {
  const rows = [];
  for (const s of C.SYSTEMS) {
    const lvl = C.band(s.L * s.I);
    const every = C.REVIEW_MONTHS[lvl];
    const overdue = s.months > every;
    const next = (overdue || s.change) ? 0 : every - s.months;
    const why = s.change ? 'محفز: ' + s.change : (overdue ? 'متأخرة' : 'حسب الدورة');
    rows.push({ id: s.id, system: s.name, level: lvl, every, next, why });
  }
  for (const u of C.UNDECLARED) rows.push({ id: u.id, system: u.name, level: 'يُقيَّم', every: '', next: 0, why: 'غير مسجل: تقييم أولي وتسجيل قبل الاستمرار' });
  return rows;
}

// ---------- Lab 1.3 ----------
export function radeefCounts(setting) {
  const c = { harm: 0, leak: 0, commit: 0, stop: 0, log: 0 };
  for (const t of C.TASKS) { const k = t[setting].cat; if (k) c[k]++; }
  return c;
}

// ---------- Lab 2.2 ----------
// Checks one decision log against the escalation path. Returns a list of findings ([] = clean).
export function checkLog(log) {
  const at = Object.fromEntries(C.INJECTS.map((i) => [i.id, i.at]));
  const findings = [];
  for (const r of log) {
    const rule = C.PATH[r.type];
    if (!rule) { findings.push(r.type + ': نوع قرار غير معروف'); continue; }
    if (r.decider !== rule.decider) findings.push(r.type + ': قرره ' + r.decider + ' والمسار يجعله لـ' + rule.decider);
    const start = at[rule.from || r.inject];
    if (r.at - start > rule.hours) findings.push(r.type + ': بعد ' + (r.at - start) + ' ساعة، والحد ' + rule.hours);
    if (r.at < start) findings.push(r.type + ': قبل المستجد الذي يستدعيه');
    if (r.type === 'resume' && r.decider === 'hr') findings.push('resume: مالكة النظام لا تعتمد استئناف نظامها');
  }
  for (const need of ['classify', 'informCeo', 'informChair', 'informBoard', 'notifySdaia', 'notifySubjects', 'resume']) {
    if (!log.some((r) => r.type === need)) findings.push(need + ': قرار ناقص');
  }
  return findings;
}
