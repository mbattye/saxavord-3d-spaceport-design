// A tiny modelling kit. Shapes are collected per material and merged, so each facility is a handful of draw calls.
import * as THREE from '../vendor/three.module.js';
import { mergeGeometries } from '../vendor/addons/BufferGeometryUtils.js';
const std = (color, roughness = .8, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const MATS = {
  white: std(0xf1f3f2, .55), concrete: std(0xb5b2aa, .95), dark: std(0x33383d, .7), steel: std(0x9aa5ad, .4, .6), tarmac: std(0x55575a, .95),
  gravel: std(0x9a9282, 1), red: std(0xb3261e, .6), yellow: std(0xe0a919, .6), blue: std(0x1f4e79, .6), ochre: std(0xc08a2e, .75), green: std(0x3f6b52, .75),
  timber: std(0x8a6a48, .85), turf: std(0x6f8a45, 1), rust: std(0x8c4a2f, .8), clad: std(0x6d7f8a, .5, .3), orange: std(0xd9622b, .7), cream: std(0xe6dfcf, .8),
  frost: std(0xdfe9ee, .35, .1), mars: std(0xa8744f, 1), black: std(0x1b1d20, .5),
  glass: std(0x3c5564, .12, .5, { emissive: 0xffc877, emissiveIntensity: 0 }),
  glow: std(0xfff3d6, .5, 0, { emissive: 0xffdf9e, emissiveIntensity: .15 }),
  beacon: std(0xff4030, .5, 0, { emissive: 0xff2010, emissiveIntensity: .6 }),
  dome: new THREE.MeshStandardMaterial({ color: 0xcfe6ea, roughness: .1, metalness: .1, transparent: true, opacity: .42, emissive: 0xffd89a, emissiveIntensity: 0, side: THREE.DoubleSide }),
};
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
const clean = g => { const n = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(n.attributes)) if (a !== 'position' && a !== 'normal') n.deleteAttribute(a); return n; };
function gable(w, h, d) { // ridge along w
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g;
}
function barrel(w, h, d) { // half-tube hangar roof, axis along w
  const s = new THREE.Shape(Array.from({ length: 21 }, (_, i) => new THREE.Vector2(-Math.cos(i / 20 * Math.PI) * d / 2, Math.sin(i / 20 * Math.PI) * h)));
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g;
}
export class Kit {
  constructor(height, x, z) { this.bins = {}; this.h = height; this.ox = x; this.oz = z; }
  y(x, z) { return this.h(this.ox + x, this.oz + z); }
  put(g, mat, x, y, z, ry = 0, rx = 0, rz = 0) {
    g = clean(g); Q.setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')); M.compose(V.set(x, y, z), Q, S); g.applyMatrix4(M);
    (this.bins[mat] ||= []).push(g); return this;
  }
  box(w, h, d, x, y, z, mat, ry = 0, rx = 0, rz = 0) { return this.put(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, ry, rx, rz); }
  cyl(rt, rb, h, x, y, z, mat, seg = 18) { return this.put(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y + h / 2, z); }
  ball(r, x, y, z, mat, sy = 1) { const g = new THREE.SphereGeometry(r, 20, 14); g.scale(1, sy, 1); return this.put(g, mat, x, y, z); }
  tank(r, len, x, y, z, mat, ry = 0) { const g = new THREE.CapsuleGeometry(r, len, 6, 16); g.rotateZ(Math.PI / 2); return this.put(g, mat, x, y + r, z, ry); }
  beam(a, b, r, mat, seg = 5) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = clean(new THREE.CylinderGeometry(r, r, d.length(), seg));
    Q.setFromUnitVectors(UP, d.normalize()); M.compose(A.add(B).multiplyScalar(.5), Q, S); g.applyMatrix4(M); (this.bins[mat] ||= []).push(g); return this;
  }
  span(w, d, x, z, ry = 0) { // ground range under a rotated footprint
    const c = Math.cos(ry), s = Math.sin(ry); let lo = 1e9, hi = -1e9;
    for (const i of [-.5, 0, .5]) for (const j of [-.5, 0, .5]) { const a = i * w, b = j * d, y = this.y(x + a * c + b * s, z - a * s + b * c); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    return [lo, hi];
  }
  apron(w, d, x, z, mat = 'concrete', ry = 0, up = .5) { const [lo, hi] = this.span(w, d, x, z, ry), t = hi + up; this.box(w, t - lo + 2, d, x, lo - 2, z, mat, ry); return t; }
  bld(w, h, d, x, z, mat = 'white', o = {}) {
    const ry = o.ry || 0, [lo, hi] = o.at != null ? [o.at, o.at] : this.span(w, d, x, z, ry), y = hi + .2, c = Math.cos(ry), s = Math.sin(ry);
    if (o.at == null) this.box(w + .6, y - lo + 1.5, d + .6, x, lo - 1.5, z, 'concrete', ry);
    this.box(w, h, d, x, y, z, mat, ry);
    const roof = o.roof || 'flat', rm = o.rm || 'dark';
    if (roof === 'gable') this.put(gable(w + .8, o.rh || d * .32, d + .8), rm, x, y + h, z, ry);
    else if (roof === 'barrel') this.put(barrel(w, o.rh || d * .28, d), rm, x, y + h, z, ry);
    else if (roof === 'turf') this.box(w + 2, .9, d + 2, x, y + h, z, 'turf', ry);
    else this.box(w + .5, .7, d + .5, x, y + h, z, rm, ry);
    const n = o.win ?? Math.max(1, Math.floor(h / 4));
    for (let i = 0; i < n; i++) { const yy = y + (i + .38) * h / n, hh = Math.min(1.7, h / n * .45);
      this.box(w * .9, hh, d + .3, x, yy, z, 'glass', ry); if (o.sideWin) this.box(w + .3, hh, d * .85, x, yy, z, 'glass', ry); }
    if (o.door) { const k = d / 2 + .25; this.box(o.door, h * .82, .4, x + k * s, y, z + k * c, 'clad', ry); }
    return y + h;
  }
  mast(H, x, y, z, w, mat = 'steel') {
    const e = w / 2, P = [[-e, -e], [e, -e], [e, e], [-e, e]], n = Math.min(14, Math.max(3, Math.round(H / w / 1.4))), r = Math.max(.12, w * .045);
    for (const [a, b] of P) this.beam([x + a, y, z + b], [x + a, y + H, z + b], r * 1.4, mat);
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const [a, b] = P[k], [c, d] = P[(k + 1) % 4], y0 = y + H * i / n, y1 = y + H * (i + 1) / n;
      this.beam([x + a, i % 2 ? y0 : y1, z + b], [x + c, i % 2 ? y1 : y0, z + d], r, mat, 4); this.beam([x + a, y1, z + b], [x + c, y1, z + d], r, mat, 4); }
    return this;
  }
  dish(r, x, z, az = 0, tilt = .7, y = this.y(x, z)) {
    this.cyl(r * .22, r * .3, r * 1.15, x, y - 1, z, 'white', 12);
    const g = new THREE.SphereGeometry(r * 1.25, 24, 10, 0, Math.PI * 2, 0, .93); g.rotateX(Math.PI); g.translate(0, r * 1.25, 0);
    const back = g.clone(); // double skin
    this.put(g, 'dishskin', x, y + r * 1.25, z, az, tilt); this.put(new THREE.CylinderGeometry(.06 * r, .06 * r, r * .95, 6), 'steel', x + Math.sin(az) * Math.sin(tilt) * r * .5, y + r * 1.25 + Math.cos(tilt) * r * .5, z + Math.cos(az) * Math.sin(tilt) * r * .5, az, tilt); back.dispose(); return this;
  }
  jacket(w, d, x, z, deck, floor = -46, mat = 'yellow') { // fixed offshore platform: deck on a braced steel jacket
    this.box(w, 5, d, x, deck - 5, z, 'concrete'); this.box(w + 2, 1.2, d + 2, x, deck - 5.6, z, 'dark');
    const nx = Math.max(2, Math.round(w / 45)), nz = Math.max(2, Math.round(d / 45)), L = (i, n, s) => (i / (n - 1) - .5) * s * .88;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x + L(i, nx, w), b = z + L(j, nz, d);
      this.beam([a, deck - 5, b], [a * 1 + (a - x) * .12, floor, b + (b - z) * .12], 1.7, mat, 8);
      const y0 = -3, y1 = deck - 7;
      if (i < nx - 1) { const c = x + L(i + 1, nx, w); if (j === 0 || j === nz - 1) { this.beam([a, y0, b], [c, y1, b], .7, mat); this.beam([a, y1, b], [c, y0, b], .7, mat); } }
      if (j < nz - 1) { const c = z + L(j + 1, nz, d); if (i === 0 || i === nx - 1) { this.beam([a, y0, b], [a, y1, c], .7, mat); this.beam([a, y1, b], [a, y0, c], .7, mat); } } }
    return deck;
  }
  ship(len, x, z, ry, hull = 'blue', o = {}) {
    const w = len * .19, h = len * .085, s = new THREE.Shape(); s.moveTo(-len / 2, -w / 2); s.lineTo(len * .28, -w / 2); s.quadraticCurveTo(len * .45, -w * .4, len / 2, 0); s.quadraticCurveTo(len * .45, w * .4, len * .28, w / 2); s.lineTo(-len / 2, w / 2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); this.put(g, hull, x, -1.2, z, ry);
    const c = Math.cos(ry), n = Math.sin(ry), P = (a, b = 0) => [x + a * c + b * n, z - a * n + b * c];
    let p = P(o.fwd ? len * .22 : -len * .36); this.box(len * .13, h * 1.7, w * .8, p[0], h - 1.2, p[1], 'white', ry); this.box(len * .1, h * .8, w * .9, p[0], h * 2.7 - 1.2, p[1], 'glass', ry);
    if (o.cargo) { p = P(-len * .06); const cg = new THREE.CylinderGeometry(w * .3, w * .3, len * .5, 20); cg.rotateZ(Math.PI / 2); this.put(cg, 'white', p[0], h - 1.2 + w * .32, p[1], ry); }
    if (o.tanks) for (const a of [-.16, .02, .2]) { p = P(len * a); this.ball(w * .36, p[0], h - .4, p[1], 'frost'); }
    return this;
  }
  build() {
    const g = new THREE.Group();
    for (const [m, list] of Object.entries(this.bins)) { const mesh = new THREE.Mesh(mergeGeometries(list), MATS[m]); mesh.castShadow = m !== 'dome'; mesh.receiveShadow = true; g.add(mesh); }
    return g;
  }
}
MATS.dishskin = std(0xf4f6f6, .5, 0, { side: THREE.DoubleSide });
MATS.turf.name = 'turf';
