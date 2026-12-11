/* Per-semester category credit allocations, kept in localStorage. Version-1 exports (named-course
   checkboxes + cross credits) remain importable: cross maps to `free`, the rest falls back to plan defaults. */
(() => {
  'use strict';
  const CATS = ['gened', 'major', 'elec', 'free'];
  const MAX = 30;
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function validate(data, semesters) {
    if (!record(data) || (data.version !== undefined && data.version !== 1 && data.version !== 2)) throw new Error('Invalid plan');
    if (data.alloc !== undefined && !record(data.alloc)) throw new Error('Invalid allocation');
    if (data.cross !== undefined && !record(data.cross)) throw new Error('Invalid credits');
    const legacy = data.version === 1 || (data.version === undefined && !record(data.alloc) && record(data.cross));
    const rawAlloc = record(data.alloc) ? data.alloc : {};
    const rawCross = record(data.cross) ? data.cross : {};
    const alloc = {};
    for (const s of semesters) {
      const over = rawAlloc[s.sem];
      if (over !== undefined && !record(over)) throw new Error('Invalid allocation');
      const entry = {};
      for (const cat of CATS) {
        let value = over === undefined ? undefined : over[cat];
        if (value === undefined && legacy && cat === 'free') value = rawCross[s.sem];
        if (value === undefined) continue;
        if (!Number.isInteger(value) || value < 0 || value > MAX) throw new Error('Invalid credits');
        entry[cat] = value;
      }
      alloc[s.sem] = entry;
    }
    return { alloc };
  }
  function load(semesters) {
    const empty = () => validate({ version: 2, alloc: {} }, semesters);
    try {
      const saved = localStorage.getItem('ntut-roadmap-alloc');
      if (saved !== null) return validate({ version: 2, alloc: JSON.parse(saved) }, semesters);
      return validate({ version: 1, checked: {}, cross: JSON.parse(localStorage.getItem('ntut-roadmap-cross') || '{}'), placements: {} }, semesters);
    } catch { return empty(); }
  }
  function save(state) {
    try {
      localStorage.setItem('ntut-roadmap-alloc', JSON.stringify(state.alloc));
      return true;
    } catch { return false; }
  }
  Roadmap.storage = { validate, load, save };
})();
