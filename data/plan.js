// 未來學期的預設規劃與畢業目標；非成績單核認事實。
// 各學期以「類別學分」配分（gened 共通必修 / major 專業必修 / elec 專業選修 / free 跨域+自由），
// 不綁課名，因為每學期實際開出的課程不同；使用者可在選課計劃頁直接調整數字。
window.Roadmap = window.Roadmap || {};
Roadmap.categories = ['gened', 'major', 'elec', 'free'];
Roadmap.semesters = [
  { sem: '115-1', yr: 'Y3S1', note: 'Capstone 開始 · 東京實習後銜接', alloc: { gened: 4, major: 5, elec: 12, free: 0 } },
  { sem: '115-2', yr: 'Y3S2', note: '▲ 全部結束 · 補修在此學期（電子學(二) + 機率 同學期重修）', retakeWarning: true, alloc: { gened: 1, major: 10, elec: 12, free: 0 } },
  { sem: '116-1', yr: 'Y4S1', note: '選修為主 · 求職季', alloc: { gened: 0, major: 0, elec: 18, free: 0 } },
  { sem: '116-2', yr: 'Y4S2', note: '畢業年 · 作品集衝刺', grad: true, alloc: { gened: 0, major: 0, elec: 12, free: 0 } }
];
Roadmap.targets = { gened: 28, major: 63, elec: 21, free: 20 };
