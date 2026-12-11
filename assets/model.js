/* Pure calculations shared by the history, credit summary and planner. */
(() => {
  'use strict';
  const CATS = ['gened', 'major', 'elec', 'free'];
  const earned = c => c.score === 'P' || (typeof c.score === 'number' && c.score >= 60) ? c.credits : 0;
  function completed(history) {
    const result = { total: 0, buckets: { gened: 0, major: 0, elec: 0, free: 0 }, withdrawn: 0, zeroCredit: 0 };
    for (const semester of history) for (const c of semester.courses) {
      const credits = earned(c);
      result.total += credits;
      result.buckets[c.bucket] += credits;
      if (c.score === 'W') result.withdrawn++;
      if (c.credits === 0 && (c.score === 'P' || typeof c.score === 'number' && c.score >= 60)) result.zeroCredit++;
    }
    return result;
  }
  // Effective per-category credits of a planned semester: user overrides win, otherwise plan defaults.
  function allocFor(semester, state) {
    const base = semester.alloc || {};
    const over = (state.alloc && state.alloc[semester.sem]) || {};
    const out = {};
    for (const cat of CATS) out[cat] = Number.isInteger(over[cat]) ? over[cat] : (Number.isInteger(base[cat]) ? base[cat] : 0);
    return out;
  }
  function project(history, semesters, state, targets) {
    const current = completed(history), buckets = { ...current.buckets };
    for (const semester of semesters) {
      const alloc = allocFor(semester, state);
      for (const cat of CATS) buckets[cat] += alloc[cat];
    }
    const overflow = Math.max(0, buckets.elec - targets.elec);
    buckets.elec -= overflow;
    buckets.free += overflow;
    const total = Object.values(buckets).reduce((a,b) => a+b, 0);
    return { buckets, total, planned: total - current.total, overflow, categoriesEnough: Object.keys(targets).every(id => buckets[id] >= targets[id]) };
  }
  Roadmap.model = { CATS, earned, completed, allocFor, project };
})();
