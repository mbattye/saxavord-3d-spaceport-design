// One function per facility. k = Kit centred on the facility; distances in metres, north is -z.
const TAU = Math.PI * 2;
const NORDIC = ['ochre', 'red', 'blue', 'green', 'white', 'cream', 'orange'];
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function pad(k, H, o = {}) { // land pad: apron, launch table, strongback, tanks, water tower, lightning masts
  const y = k.apron(62, 46, 0, 0, 'concrete');
  k.box(12, 3, 12, 0, y, 0, 'dark'); k.box(7, 1.2, 22, 0, y, 15, 'black'); // table + flame trench outlet
  k.mast(H * 1.05, -6.5, y, 0, 3.4, o.mast || 'red'); for (const f of [.35, .6, .85]) k.beam([-5, y + H * f, 0], [-1, y + H * f + .6, 0], .28, 'steel');
  for (const [a, b] of [[-28, -20], [28, -20], [28, 20]]) { k.mast(H * 1.45, a, y, b, 1.8, 'steel'); k.ball(.6, a, y + H * 1.45 + .5, b, 'beacon'); }
  const t = k.apron(34, 20, -56, 6); for (let i = 0; i < 3; i++) k.tank(1.9, 11, -56, t + .8, i * 6, 'frost');
  k.tank(1.7, 9, -56, t + .8, 12, o.fuel || 'orange'); k.beam([-40, t + .8, 4], [-8, y + .6, 0], .35, 'steel');
  k.cyl(3.4, 3.4, 11, 40, k.y(40, -6), -6, 'white'); k.bld(16, 4.5, 9, 44, 22, 'cream', { roof: 'turf' });
  k.padY = y + 3; return y;
}
function deckPad(k, H, o) { // offshore pad
  const y = k.jacket(o.w, o.d, 0, 0, o.deck), r = o.r;
  k.box(r * 6, 6, r * 6, 0, y, 0, 'dark'); k.cyl(r * 2.2, r * 2.6, 1, 0, y + 6, 0, 'steel');
  k.mast(H * 1.14, -r * 5, y, 0, r * 2.3, o.mast); // tower with arms
  for (const s of [-1, 1]) k.beam([-r * 4, y + H * .55, s * r * 1.5], [r * 1.2, y + H * .55, s * r * 1.5], r * .28, 'dark', 8);
  k.beam([-r * 4, y + H * .82, 0], [-r, y + H * .82, 0], r * .2, 'steel');
  const n = o.tanks; for (let i = 0; i < n; i++) k.cyl(r * 1.35, r * 1.35, r * 6.4, o.w * .5 - r * 2, y, -o.d * .5 + r * 3 + i * (o.d - r * 6) / (n - 1), i % 3 === 2 ? 'orange' : 'frost', 22);
  for (const [a, b] of [[-1, -1], [1, 1], [-1, 1]]) { k.mast(H * 1.35, a * o.w * .46, y, b * o.d * .46, r * .8, 'steel'); k.ball(r * .22, a * o.w * .46, y + H * 1.36, b * o.d * .46, 'beacon'); }
  k.bld(o.w * .22, 9, o.d * .16, -o.w * .34, o.d * .36, 'white', { at: y, roof: 'flat', win: 2 }); k.cyl(o.w * .06, o.w * .06, .8, -o.w * .34, y + 10, o.d * .36, 'green', 28);
  k.padY = y + 7; return y;
}
function homes(k, n, cols, dx, dz, ry = 0) {
  const rows = Math.ceil(n / cols), c = Math.cos(ry), s = Math.sin(ry);
  for (let i = 0; i < n; i++) { const a = (i % cols - (cols - 1) / 2) * dx, r = Math.floor(i / cols), b = (r - (rows - 1) / 2) * dz + (i % cols % 2) * 5; const x = a * c + b * s, z = -a * s + b * c;
    if (k.y(x, z) < 3) continue; k.bld(15 + (i % 3) * 4, 5.2, 7.2, x, z, NORDIC[Math.floor(rnd() * NORDIC.length)], { roof: 'gable', ry: ry + (rnd() - .5) * .16, rm: i % 4 ? 'dark' : 'turf', win: 2 }); }
}
function turbines(k, n, cols, sp) { k.turbines = []; for (let i = 0; i < n; i++) k.turbines.push([(i % cols - cols / 2) * sp + (Math.floor(i / cols) % 2) * sp / 2, (Math.floor(i / cols) - n / cols / 2) * sp]); }
export const BUILD = {
  fredo: k => pad(k, 30, { mast: 'red' }), eliz: k => pad(k, 30, { mast: 'blue' }), calum: k => pad(k, 30, { mast: 'yellow' }),
  integ(k) { const t = k.bld(66, 13, 30, 0, 0, 'white', { roof: 'barrel', rm: 'clad', door: 16, win: 1 }); k.apron(90, 30, 0, 34, 'tarmac'); k.bld(26, 6, 14, 60, -4, 'cream', { roof: 'gable' }); },
  hangar2(k) { k.bld(84, 16, 34, 0, 0, 'white', { roof: 'barrel', rm: 'blue', door: 20, win: 1 }); k.apron(96, 30, 0, 36, 'tarmac'); k.bld(30, 7, 14, -64, 2, 'timber', { roof: 'turf' }); },
  track(k) { const y = k.bld(18, 6, 16, 0, 0, 'white', { win: 1 }); k.ball(4.2, 0, y + 3.4, 0, 'white'); k.dish(5, 26, 6, .6); k.dish(4, -24, 8, -.7); k.mast(26, 14, k.y(14, 22), 22, 2, 'red'); },
  rrh(k) { const y = k.bld(24, 6, 18, 0, 0, 'cream', { win: 1 }); k.ball(11, 0, y + 8, 0, 'white'); },
  resort(k) { k.bld(52, 8, 13, -10, -60, 'cream', { roof: 'gable' }); k.bld(30, 6, 12, 50, -62, 'red', { roof: 'gable' }); },
  mission(k) {
    k.bld(70, 10, 34, 0, 0, 'white', { roof: 'turf', sideWin: true, win: 2 }); const y = k.bld(34, 17, 22, 8, -2, 'clad', { win: 4 });
    k.mast(22, 8, y, -2, 3, 'white'); k.dish(4, -46, 16, .4); k.dish(4, -58, 6, .4); k.apron(80, 34, 10, 42, 'tarmac');
  },
  ground(k) { for (let i = 0; i < 12; i++) k.dish(i % 4 === 0 ? 11 : 7, (i % 4 - 1.5) * 62, (Math.floor(i / 4) - 1) * 62, .35 + i * .5, .5 + (i % 3) * .18); k.bld(34, 6, 16, 0, 118, 'timber', { roof: 'turf' }); },
  skaw(k) {
    for (const [a, b] of [[-46, -26], [6, -40]]) { k.box(14, 4.4, 10, a, k.y(a, b) - .6, b, 'concrete'); k.box(18, 3, 14, a, k.y(a, b) - 1.4, b, 'turf'); }
    k.mast(73, 62, k.y(62, -20), -20, 7, 'steel'); // one Chain Home transmitter mast, rebuilt
    k.bld(40, 6, 14, -10, 22, 'timber', { roof: 'turf', ry: .15 });
  },
  campus(k) {
    k.bld(76, 11, 20, 0, -34, 'timber', { roof: 'gable', win: 3 }); k.bld(20, 9, 60, -40, 16, 'cream', { roof: 'gable', win: 2, sideWin: true }); k.bld(20, 9, 60, 40, 16, 'ochre', { roof: 'gable', win: 2, sideWin: true });
    const y = k.apron(52, 44, 0, 12, 'gravel'); k.cyl(1.1, 1.1, 18, 0, y, 12, 'white'); k.cyl(0, 1.1, 4, 0, y + 18, 12, 'red'); k.bld(60, 14, 26, 4, 78, 'clad', { roof: 'barrel', rm: 'white', door: 14, win: 1 }); homes(k, 8, 4, 30, 24);
  },
  museum(k) {
    const y0 = k.y(0, 0); for (let i = 0; i < 9; i++) { const a = -1.15 + i * .29, x = Math.sin(a) * 56, z = 46 - Math.cos(a) * 56; k.bld(17.5, 8, 18, x, z, 'timber', { ry: -a, roof: 'turf', win: 1 }); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const a = -1.15 + i * .29, R = 84 + r * 7; k.box(17 + r * 2.4, 1.2, 6, Math.sin(a) * R, Math.max(y0, k.y(Math.sin(a) * R, 46 - Math.cos(a) * R)) + 2 - r * .5, 46 - Math.cos(a) * R, 'concrete', -a); }
    const y = k.apron(40, 30, 0, 44, 'gravel'); k.cyl(1.05, 1.05, 24, 0, y, 44, 'white'); k.cyl(0, 1.05, 5, 0, y + 24, 44, 'blue');
  },
  homes1: k => homes(k, 60, 10, 34, 38, .25),
  homes2(k) { homes(k, 130, 13, 34, 38, -.12); k.bld(80, 10, 24, 40, -270, 'red', { roof: 'gable', win: 2 }); k.bld(46, 8, 24, -80, -270, 'timber', { roof: 'turf', win: 1 }); },
  airport(k) {
    const ry = .52; k.box(1300, .5, 30, 0, k.span(1300, 30, 0, 0, ry)[1] + .1, 0, 'tarmac', ry); const [lo, hi] = k.span(1300, 30, 0, 0, ry); k.box(1304, hi - lo + 1, 40, 0, lo - .9, 0, 'gravel', ry);
    const c = Math.cos(ry), s = Math.sin(ry); for (let i = -10; i <= 10; i++) k.box(26, .3, 1, i * 60 * c, hi + .55, -i * 60 * s, 'white', ry);
    const X = -120, Z = -130; k.apron(170, 80, X, Z + 20, 'tarmac', ry); k.bld(60, 9, 20, X, Z - 24, 'white', { ry, roof: 'turf', win: 1 }); k.bld(46, 12, 34, X - 86, Z + 34, 'clad', { ry, roof: 'barrel', door: 30, win: 0 });
    const t = k.y(X + 48, Z - 40); k.cyl(3, 3.6, 17, X + 48, t, Z - 40, 'white'); k.cyl(5, 4.2, 4, X + 48, t + 17, Z - 40, 'glass', 8); k.cyl(5.4, 5.4, .8, X + 48, t + 21, Z - 40, 'dark', 8);
    for (const [a, b] of [[-30, 26], [16, 6]]) { const y = Math.max(k.y(X + a, Z + b), hi - 6) + 3; k.tank(1.5, 24, X + a, y, Z + b, 'white', ry + 1.2); k.box(3.4, .4, 30, X + a, y + 3, Z + b, 'white', ry + 1.2); k.box(1, 5, .5, X + a + 12 * Math.cos(ry + 1.2) * -1, y + 2, Z + b + 12 * Math.sin(ry + 1.2), 'red', ry + 1.2); }
  },
  harbour(k) {
    const D = 5; k.box(330, 16, 34, 10, D - 16, 10, 'concrete'); k.box(26, 16, 230, -140, D - 16, -100, 'concrete'); k.box(26, 16, 230, 150, D - 16, -100, 'concrete'); k.box(320, 1, 1.4, 10, D, 26, 'yellow');
    for (const x of [-70, 60]) { for (const s of [-9, 9]) for (const z of [-2, 18]) k.beam([x + s, D, z], [x + s, D + 38, z], .8, 'orange'); k.box(20, 3, 3, x, D + 38, -2, 'orange'); k.box(20, 3, 3, x, D + 38, 18, 'orange'); k.box(4, 3, 82, x, D + 41, 28, 'orange'); k.box(7, 4, 6, x, D + 37, 40, 'white'); }
    k.ship(140, 10, 56, 0, 'blue', { cargo: true }); k.ship(78, -250, 60, .5, 'red', { fwd: true }); k.ship(96, 260, 30, -.35, 'green', { fwd: true, tanks: true });
    k.bld(90, 13, 26, -20, -120, 'clad', { roof: 'barrel', rm: 'white', win: 0, at: D, door: 18 }); k.box(300, 1, 210, 5, D - 1.2, -100, 'gravel'); for (let i = 0; i < 14; i++) k.box(12, 2.6 * (1 + i % 3), 2.6, 40 + (i % 5) * 16, D, -70 - Math.floor(i / 5) * 8, ['red', 'blue', 'ochre', 'green'][i % 4]);
  },
  methalox(k) {
    k.bld(60, 11, 26, -50, 0, 'white', { roof: 'gable', rm: 'green', win: 1 }); k.bld(30, 8, 20, -50, 42, 'clad', {}); const y = k.apron(80, 60, 44, 8);
    for (let i = 0; i < 4; i++) { k.cyl(1.8, 1.8, 22 + i * 3, 16 + i * 9, y, -8, 'steel'); k.beam([16 + i * 9, y + 14, -8], [24 + i * 9, y + 10, -8], .4, 'frost'); }
    k.ball(8, 66, y + 9, -6, 'frost'); k.ball(8, 66, y + 9, 20, 'frost'); k.ball(6, 44, y + 7, 24, 'orange'); for (const [a, b] of [[66, -6], [66, 20], [44, 24]]) for (let i = 0; i < 6; i++) k.beam([a + 6 * Math.cos(i * TAU / 6), y, b + 6 * Math.sin(i * TAU / 6)], [a + 5 * Math.cos(i * TAU / 6), y + 7, b + 5 * Math.sin(i * TAU / 6)], .35, 'steel');
    k.box(60, 3, 3, 0, k.y(0, -30) + 3, -30, 'steel');
  },
  works(k) {
    k.bld(170, 24, 60, 0, 0, 'white', { roof: 'barrel', rh: 9, rm: 'clad', door: 40, win: 1 }); k.bld(120, 18, 46, -20, -76, 'blue', { roof: 'barrel', rh: 7, rm: 'white', win: 1 }); k.bld(46, 11, 22, 112, 10, 'timber', { roof: 'turf', win: 3 }); k.apron(190, 46, 0, 58, 'tarmac');
    const y = k.y(20, 58) + 5; k.tank(3.2, 28, -10, y - 2, 58, 'black'); k.tank(3.2, 28, 40, y - 2, 60, 'white');
  },
  pad4(k) { deckPad(k, 46, { w: 130, d: 110, deck: 24, r: 3.4, tanks: 5, mast: 'red' }); k.ship(80, 10, 96, .1, 'red', { fwd: true }); },
  landing(k) { const y = k.jacket(110, 110, 0, 0, 20); k.cyl(36, 36, .5, 0, y, 0, 'dark', 48); k.cyl(24, 24, .6, 0, y, 0, 'white', 48); k.cyl(21, 21, .7, 0, y, 0, 'dark', 48); k.box(26, .8, 3, 0, y, 0, 'white', .78); k.box(26, .8, 3, 0, y, 0, 'white', -.78); k.bld(18, 6, 12, -42, 42, 'white', { at: y }); k.landY = y + .8; },
  isru(k) {
    for (let r = 0; r < 4; r++) k.cyl(74 - r * 15, 78 - r * 15, 2.2, -20, k.y(-20, 0) - 1.4 + r * .5, 0, r % 2 ? 'rust' : 'gravel', 36);
    k.bld(44, 13, 26, 82, -30, 'orange', { roof: 'gable', win: 1 }); const y = k.y(74, 26); k.cyl(7, 7, 14, 74, y - 1, 26, 'steel', 24); k.ball(7, 74, y + 13, 26, 'steel', .5); // vacuum furnace
    for (const [a, b, q] of [[-34, 14, .4], [0, -26, 2], [-52, -20, 1.2]]) { const g = k.y(a, b) + 1.6; k.box(5, 1.8, 3, a, g, b, 'yellow', q); k.box(5.4, 1.1, .8, a, g - .4, b + 1.8, 'black', q); k.beam([a, g + 1.6, b], [a + 5, g + 4, b], .3, 'yellow'); k.beam([a + 5, g + 4, b], [a + 8, g, b], .25, 'yellow'); }
    k.beam([-10, k.y(-10, 0) + 2, 0], [66, y + 14, 20], .9, 'dark');
  },
  habitat(k) {
    const P = [[0, 0, 13], [34, 6, 9], [-32, 10, 9], [6, 36, 8], [-6, -34, 10]]; const Y = P.map(p => k.y(p[0], p[1]));
    k.cyl(62, 66, 1.6, 0, Math.min(...Y) - .2, 0, 'mars', 48);
    P.forEach(([x, z, r], i) => { const y = Math.max(Y[i], Math.min(...Y) + 1.2); k.cyl(r * 1.04, r * 1.1, 1.6, x, y, z, 'clad', 26); if (i === 4) k.ball(r * 1.25, x, y, z, 'mars', .72); else k.ball(r, x, y + 1.2, z, i === 1 || i === 3 ? 'dome' : 'white', .82); if (i) k.beam([x, y + 2.6, z], [0, Y[0] + 2.8, 0], 1.5, 'white', 12); if (i === 1 || i === 3) for (let j = 0; j < 5; j++) k.box(r * 1.2, 1, .9, x, y + 1.6, z - r * .5 + j * r * .25, 'green'); });
    k.bld(24, 5, 10, 70, -30, 'timber', { roof: 'turf' }); const g = k.y(44, 42); k.box(4.4, 1.6, 2.6, 44, g + 1.2, 42, 'white', .5); for (const a of [-1.5, 0, 1.5]) k.cyl(.7, .7, 3.4, 44 + a, g, 42, 'black', 10);
    for (let i = 0; i < 6; i++) k.box(8, .2, 3.4, -66 + (i % 3) * 10, k.y(-60, -34) + 2, -40 + Math.floor(i / 3) * 6, 'blue', 0, .6);
  },
  sat(k) { k.bld(120, 16, 56, 0, 0, 'white', { roof: 'flat', rm: 'clad', win: 1, door: 18 }); k.bld(60, 11, 30, 92, -8, 'glass', { roof: 'turf', win: 0 }); k.bld(38, 24, 34, -84, 4, 'clad', { win: 0, door: 14 }); k.apron(150, 34, 0, 50, 'tarmac'); },
  returns(k) { k.bld(64, 12, 34, 0, 0, 'white', { roof: 'barrel', rm: 'white', win: 1 }); k.bld(30, 9, 24, 52, 4, 'glass', { roof: 'turf', win: 0 }); const y = k.apron(36, 36, -60, 6, 'dark'); k.cyl(13, 13, .3, -60, y, 6, 'yellow', 32); k.cyl(11.6, 11.6, .4, -60, y, 6, 'dark', 32); k.cyl(1.2, 3.4, 3.2, -16, k.y(-16, 32) + .4, 32, 'rust', 20); k.cyl(1.2, 3.4, 3.2, -4, k.y(-4, 32) + .4, 32, 'black', 20); },
  entry(k) {
    k.bld(90, 17, 40, 0, 0, 'clad', { roof: 'flat', win: 0, door: 16 }); const y = k.y(0, 44); k.tank(4.2, 46, 6, y + 2, 40, 'steel'); k.ball(9, -34, y + 9, 40, 'orange'); k.beam([-34, y + 7, 40], [-14, y + 6.4, 40], 1.6, 'steel', 12);
    for (let i = 0; i < 5; i++) k.cyl(2.2, 2.2, 15, 34 + i * 6, k.y(34 + i * 6, -30), -30, 'white'); k.bld(34, 8, 16, 66, 14, 'timber', { roof: 'turf', win: 2 }); k.cyl(3, 4.6, 26, -58, k.y(-58, -8), -8, 'concrete');
  },
  defence(k) { k.bld(50, 6, 24, 0, 0, 'green', { roof: 'turf', win: 0 }); const y = k.bld(22, 9, 20, 44, -10, 'clad', { win: 0 }); k.ball(8, 44, y + 6, -10, 'white'); for (const x of [-40, -56]) { const g = k.y(x, 16); k.cyl(4.5, 4.5, 5, x, g, 16, 'white'); k.ball(4.6, x, g + 5, 16, 'white'); } },
  hotel(k) { for (let i = 0; i < 7; i++) { const a = -.75 + i * .25; k.bld(19, 12 + (i % 2) * 3, 15, Math.sin(a) * 74, 60 - Math.cos(a) * 74, i % 3 ? 'timber' : 'ochre', { ry: -a, roof: 'gable', win: 3 }); } k.bld(36, 7, 24, 0, 34, 'glass', { roof: 'turf', win: 0 }); },
  health(k) { k.bld(60, 9, 20, 0, 0, 'white', { roof: 'gable', rm: 'red', win: 2 }); k.bld(24, 7, 30, 32, 22, 'cream', { roof: 'turf', win: 1, sideWin: true }); const y = k.apron(24, 24, -44, 24, 'dark'); k.cyl(9, 9, .3, -44, y, 24, 'white', 32); k.cyl(8.2, 8.2, .4, -44, y, 24, 'dark', 32); },
  crew(k) { k.bld(56, 15, 44, 0, 0, 'white', { roof: 'barrel', rm: 'clad', win: 1 }); const y = k.y(56, 0); k.cyl(18, 18, 10, 56, y - 1, 0, 'cream', 36); k.cyl(18.6, 18.6, 1, 56, y + 9, 0, 'dark', 36); k.bld(50, 9, 16, -14, 44, 'timber', { roof: 'turf', win: 2 }); k.cyl(11, 11, 7, -48, k.y(-48, -4) - 1, -4, 'clad', 30); },
  tunnel(k) { const y = k.y(0, 0); k.box(26, 9, 60, 0, y - 1, 0, 'concrete', .7); k.box(30, 3, 62, 0, y + 8, 0, 'turf', .7); for (const s of [-6, 6]) k.box(9, 6, .6, s * Math.cos(.7) + 30.2 * Math.sin(.7), y, -s * Math.sin(.7) + 30.2 * Math.cos(.7), 'black', .7); },
  wind1: k => turbines(k, 33, 8, 1050), wind2: k => turbines(k, 67, 10, 1150),
  prop(k) {
    const y = k.jacket(300, 180, 0, 0, 26); for (let i = 0; i < 8; i++) k.cyl(15, 15, 24, -120 + (i % 4) * 36, y, i < 4 ? -56 : 56, i % 4 === 3 ? 'orange' : 'frost', 30); for (let i = 0; i < 8; i++) k.ball(15, -120 + (i % 4) * 36, y + 24, i < 4 ? -56 : 56, i % 4 === 3 ? 'orange' : 'frost', .35);
    for (let i = 0; i < 5; i++) k.bld(20, 13, 60, 40 + i * 24, -44, i % 2 ? 'white' : 'clad', { at: y, roof: 'flat', win: 0 }); for (let i = 0; i < 6; i++) k.cyl(2.4, 2.4, 34 + (i % 3) * 8, 40 + i * 12, y, 20, 'steel'); k.bld(40, 22, 22, 122, 60, 'white', { at: y, win: 5 }); k.cyl(13, 13, 1, 122, y + 23, 60, 'green', 28); k.mast(60, 60, y, 66, 5, 'yellow');
    k.box(280, 2.5, 5, 0, y + 6, 0, 'steel'); k.ship(150, 0, 122, 0, 'blue', { fwd: true, tanks: true });
  },
  farA(k) { deckPad(k, 122, { w: 260, d: 220, deck: 32, r: 5, tanks: 8, mast: 'dark' }); k.ship(130, 20, 170, .06, 'red', { fwd: true }); },
  farB(k) { deckPad(k, 122, { w: 260, d: 220, deck: 32, r: 5, tanks: 8, mast: 'yellow' }); k.ship(150, -20, -170, 3.0, 'green', { tanks: true }); },
};
