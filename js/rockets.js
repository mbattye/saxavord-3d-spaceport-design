import * as THREE from '../vendor/three.module.js';
import { MATS } from './kit.js';
// Generic vehicles, sized like real classes but not copies of any company's design.
export const DIM = { small: { h: 30, r: 1.1 }, medium: { h: 46, r: 3.3 }, heavy: { h: 122, r: 4.5 } };
const mesh = (g, m) => { const o = new THREE.Mesh(g, MATS[m]); o.castShadow = true; return o; };
const prof = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
export function rocket(size) {
  const g = new THREE.Group(), b = new THREE.Group(), u = new THREE.Group(); g.add(b, u); g.userData = { booster: b, upper: u, size, ...DIM[size] };
  const { h, r } = DIM[size];
  if (size === 'small') {
    b.add(mesh(prof([[0, 0], [r, 0], [r, 18], [0, 18]]), 'white')); b.add(mesh(prof([[r + .02, 16], [r + .02, 17.6]]), 'blue'));
    u.add(mesh(prof([[r, 18], [r, 24], [r * 1.1, 24.6], [r * 1.1, 27], [r * .6, 29.2], [0, 30]]), 'white')); u.add(mesh(prof([[r + .03, 20], [r + .03, 21.4]]), 'red'));
  } else if (size === 'medium') {
    b.add(mesh(prof([[0, 0], [3.7, 0], [3.4, 4], [2.9, 26], [2.9, 31], [0, 31]]), 'black'));
    for (let i = 0; i < 4; i++) { const f = mesh(new THREE.BoxGeometry(.4, 9, 2.2), 'dark'), a = i * Math.PI / 2 + .78; f.position.set(Math.cos(a) * 4, 4.6, Math.sin(a) * 4); f.rotation.y = -a + Math.PI / 2; f.rotation.order = 'YXZ'; b.add(f); }
    u.add(mesh(prof([[2.9, 31], [2.9, 39], [2.2, 43], [1.1, 45.4], [0, 46]]), 'white')); u.add(mesh(prof([[2.93, 33], [2.93, 34]]), 'red'));
  } else {
    b.add(mesh(prof([[0, 0], [r, 0], [r, 71], [0, 71]]), 'steel')); b.add(mesh(prof([[r + .03, 66], [r + .03, 70]]), 'dark'));
    for (let i = 0; i < 4; i++) { const f = mesh(new THREE.BoxGeometry(4, 2.6, .5), 'dark'), a = i * Math.PI / 2 + .78; f.position.set(Math.cos(a) * 6, 68, Math.sin(a) * 6); f.rotation.y = -a; b.add(f); }
    u.add(mesh(prof([[r, 71.5], [r, 107], [4.1, 113], [2.8, 118.5], [1, 121.5], [0, 122]]), 'steel'));
    for (const s of [-1, 1]) { const a = mesh(new THREE.BoxGeometry(4.4, 12, .6), 'black'), c = mesh(new THREE.BoxGeometry(2.6, 7, .6), 'black'); a.position.set(s * 6.2, 79, 0); c.position.set(s * 5, 109, 0); u.add(a, c); }
  }
  const flame = (R, L) => { const f = new THREE.Mesh(new THREE.ConeGeometry(R, L, 18, 1, true), flameMat); f.rotation.x = Math.PI; f.position.y = -L / 2; const w = new THREE.Group(); w.add(f); w.visible = false; return w; };
  const bf = flame(r * .95, h * 1.1), uf = flame(r * .6, h * .5); b.add(bf); b.userData.flame = bf; uf.position.y = size === 'small' ? 18 : size === 'medium' ? 31 : 71.5; u.add(uf); u.userData.flame = uf;
  return g;
}
export const flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float t;varying vec2 v;void main(){float k=1.-v.y;float f=.8+.2*sin(t*60.+v.y*30.);vec3 c=mix(vec3(.45,.6,1.),vec3(1.,.72,.42),smoothstep(0.,.5,1.-k));c=mix(vec3(1.,.55,.25),c,k);gl_FragColor=vec4(c*2.2*f,pow(k,1.4));}' });
