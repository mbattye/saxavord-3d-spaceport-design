import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/addons/OrbitControls.js';
import { mergeGeometries } from '../vendor/addons/BufferGeometryUtils.js';
import { Kit, MATS } from './kit.js';
import { BUILD } from './builders.js';
import { rocket, flameMat, DIM } from './rockets.js';
import { FACILITIES, AREAS, CATS, byId } from './facilities.js';

const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
export const LIGHT = {
  day: { n: 'Day', el: 34, az: 215, sun: 0xfff1da, si: 3.1, hemi: [0xbfd8ea, 0x6b6a55, 1.25], hor: 0xcfdfe8, zen: 0x4d86b8, deep: 0x15455e, sky: 0xa9c8d8, win: 0, au: 0, exp: .92 },
  dusk: { n: 'Simmer dim', el: 5, az: 338, sun: 0xffb27a, si: 2.5, hemi: [0xb4b6d2, 0x6e5f58, 1.9], hor: 0xf3b48c, zen: 0x4a5f92, deep: 0x1f3a55, sky: 0xc99a90, win: .9, au: 0, exp: .98 },
  night: { n: 'Winter night', el: 32, az: 150, sun: 0x9fb8e8, si: 1.0, hemi: [0x5a76ac, 0x1c2636, 1.7], hor: 0x182742, zen: 0x050a18, deep: 0x07121f, sky: 0x1c3450, win: 1.5, au: 1, exp: 1.1 },
};
export async function createScene(canvas, onProgress) {
  const touch = matchMedia('(pointer:coarse)').matches, lite = touch || new URLSearchParams(location.search).has('lite');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = !lite; R.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 4, 90000);
  scene.fog = new THREE.FogExp2(0xffffff, .000032);
  const ctl = new OrbitControls(cam, canvas); Object.assign(ctl, { enableDamping: true, dampingFactor: .07, maxPolarAngle: 1.53, minDistance: 40, maxDistance: 26000, zoomToCursor: true, screenSpacePanning: false });

  // ---- load ----
  let got = 0; const want = 1.75e6;
  const bin = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const rd = r.body.getReader(), ch = []; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); got += value.length; onProgress(Math.min(.97, got / want)); } return new Uint8Array(await new Blob(ch).arrayBuffer()); };
  const tex = async (u, srgb = true) => { const b = await bin(u), t = await new THREE.TextureLoader().loadAsync(URL.createObjectURL(new Blob([b]))); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const [meta, houses, hm, hp, tm, tp, shore] = await Promise.all([fetch('data/meta.json').then(r => r.json()), fetch('data/buildings.json').then(r => r.json()), bin('data/terrain_main.bin'), bin('data/terrain_patch.bin'), tex('assets/ground_main.jpg'), tex('assets/ground_patch.jpg'), tex('assets/shore.png', false)]);
  const grids = [{ ...meta.patch, h: new Int16Array(hp.buffer) }, { ...meta.main, h: new Int16Array(hm.buffer) }];
  function height(x, z) {
    for (const g of grids) { const i = (x - g.x0) / g.step, j = (z - g.z0) / g.step, a = Math.floor(i), b = Math.floor(j); if (a < 0 || b < 0 || a >= g.nx - 1 || b >= g.nz - 1) continue;
      const u = i - a, v = j - b, k = b * g.nx + a; return ((g.h[k] * (1 - u) + g.h[k + 1] * u) * (1 - v) + (g.h[k + g.nx] * (1 - u) + g.h[k + g.nx + 1] * u) * v) / 10; }
    return -45;
  }
  // ---- area colours, painted into one texture that both the ground and the sea read ----
  const ZB = [-11000, -7000, 16500, 16500], zc = document.createElement('canvas'), zs = (lite ? 1024 : 2048) / (ZB[2] - ZB[0]); zc.width = (ZB[2] - ZB[0]) * zs; zc.height = (ZB[3] - ZB[1]) * zs;
  const zt = new THREE.CanvasTexture(zc); zt.premultiplyAlpha = true; zt.colorSpace = THREE.SRGBColorSpace; zt.flipY = false;
  const ZU = { zt: { value: zt }, zb: { value: new THREE.Vector4(...ZB) }, zk: { value: 1 } };
  function paintZones(live, cat) {
    const c = zc.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, zc.width, zc.height); c.setTransform(zs, 0, 0, zs, -ZB[0] * zs, -ZB[1] * zs); c.lineJoin = c.lineCap = 'round';
    for (const a of AREAS) for (const h of a.shapes || []) { if (!h.ids.some(i => live.has(i)) || cat && !a.items.some(f => f.cat === cat)) continue;
      const p = new Path2D(); h.pts.forEach(([x, z], i) => i ? p.lineTo(x, z) : p.moveTo(x, z)); if (h.pts.length < 2) p.lineTo(h.pts[0][0] + 1, h.pts[0][1]); else p.closePath();
      c.globalCompositeOperation = 'source-over'; c.fillStyle = c.strokeStyle = CATS[a.cat].color; c.lineWidth = a.pad * 2; c.stroke(p); c.fill(p); }
    zt.needsUpdate = true;
  }
  const ZONE = 'uniform sampler2D zt;uniform vec4 zb;uniform float zk;vec4 zone(vec2 p){vec2 q=(p-zb.xy)/(zb.zw-zb.xy);if(zk<=0.||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);return texture2D(zt,q)*zk;}';
  // ---- terrain ----
  const groundMat = map => { const m = new THREE.MeshStandardMaterial({ map, roughness: 1 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, ZU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + NOISE + ZONE).replace('#include <map_fragment>', `#include <map_fragment>
      float dd=distance(cameraPosition,vW);float n1=fbm(vW.xz*.09),n2=fbm(vW.xz*.7);diffuseColor.rgb*=mix(1.,.72+.56*n1,.75);diffuseColor.rgb*=mix(1.,.62+.76*n2,smoothstep(1800.,120.,dd));
      float cl=smoothstep(.62,.35,normalize(cross(dFdx(vW),dFdy(vW))).y*sign(normalize(cross(dFdx(vW),dFdy(vW))).y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.205,.18)*(.6+.8*fbm(vec2(vW.x+vW.z,vW.y*3.)*.12)),cl*.85);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.15,.13),smoothstep(3.,0.,vW.y)*.6);
      vec4 zz=zone(vW.xz)*mix(.0,.58,smoothstep(500.,5000.,dd));diffuseColor.rgb=diffuseColor.rgb*(1.-zz.a)+zz.rgb*(.55+.45*n1);`); }; return m; };
  function terrain(g, map, hole) {
    const st = lite && !hole ? 1 : 1, nx = g.nx, nz = g.nz, pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), idx = [];
    for (let j = 0, p = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++) { pos[p++] = g.x0 + i * g.step; pos[p++] = g.h[j * nx + i] / 10; pos[p++] = g.z0 + j * g.step; uv[q++] = i / (nx - 1); uv[q++] = 1 - j / (nz - 1); }
    for (let j = 0; j < nz - 1; j += st) for (let i = 0; i < nx - 1; i += st) { const a = j * nx + i, x = g.x0 + i * g.step, z = g.z0 + j * g.step;
      if (hole && x >= hole.x0 && x + g.step <= hole.x0 + (hole.nx - 1) * hole.step && z >= hole.z0 && z + g.step <= hole.z0 + (hole.nz - 1) * hole.step) continue;
      if (Math.max(g.h[a], g.h[a + 1], g.h[a + nx], g.h[a + nx + 1]) < -150) continue; idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, groundMat(map)); m.receiveShadow = true; scene.add(m); return m;
  }
  const ground = [terrain(grids[0], tp), terrain(grids[1], tm, meta.patch)];
  // ---- houses already on the island ----
  { const mine = FACILITIES.filter(f => ['integ', 'track'].includes(f.id)), P = [], C = [], pal = [0xe9e6de, 0xe9e6de, 0xd9d4c8, 0xc9c6be, 0xb7b3a8, 0x9d8f7c, 0x8f3f33, 0x49637a].map(c => new THREE.Color(c)), roof = new THREE.Color(0x4a4c50), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    houses.forEach(([x, z, l, w, r], n) => { if (mine.some(f => Math.hypot(f.x - x, f.z - z) < 50)) return; if (w > l) { [l, w] = [w, l]; r += Math.PI / 2; }
      const y = height(x, z), H = Math.min(7, 2.6 + w * .28), top = H + w * .3, co = Math.cos(r), si = Math.sin(r), T = (u, h, v) => new THREE.Vector3(x + u * co - v * si, y + h, z + u * si + v * co), q = pal[n % pal.length], L = l / 2, W = w / 2;
      const tri = (p, s, t, col) => { P.push(p, s, t); C.push(col, col, col); }, quad = (p, s, t, u, col) => { tri(p, s, t, col); tri(p, t, u, col); };
      quad(T(-L, -3, W), T(L, -3, W), T(L, H, W), T(-L, H, W), q); quad(T(L, -3, -W), T(-L, -3, -W), T(-L, H, -W), T(L, H, -W), q); quad(T(L, -3, W), T(L, -3, -W), T(L, H, -W), T(L, H, W), q); quad(T(-L, -3, -W), T(-L, -3, W), T(-L, H, W), T(-L, H, -W), q);
      tri(T(L, H, W), T(L, H, -W), T(L, top, 0), q); tri(T(-L, H, -W), T(-L, H, W), T(-L, top, 0), q); quad(T(-L, H, W), T(L, H, W), T(L, top, 0), T(-L, top, 0), roof); quad(T(L, H, -W), T(-L, H, -W), T(-L, top, 0), T(L, top, 0), roof); });
    const g = new THREE.BufferGeometry().setFromPoints(P), col = new Float32Array(C.length * 3); C.forEach((k, i) => k.toArray(col, i * 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m); }
  // ---- sky and sea ----
  const U = { t: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, zen: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, skyc: { value: new THREE.Color() }, au: { value: 0 }, si: { value: 1 }, shore: { value: shore }, box: { value: new THREE.Vector4(meta.shore.x0, meta.shore.z0, meta.shore.x1, meta.shore.z1) }, fd: { value: scene.fog.density }, ...ZU };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80000, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 sunDir,sunCol,hor,zen;uniform float t,au,si;varying vec3 d;${NOISE}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(hor,zen,pow(smoothstep(0.,.75,h),.62));float s=max(dot(v,sunDir),0.);
    c+=sunCol*(pow(s,900.)*6.+pow(s,24.)*.22+pow(s,5.)*.08)*min(si,1.5);
    vec2 p=v.xz/(v.y+.12);float cl=smoothstep(.5,.86,fbm(p*1.3+t*.004)+.18*fbm(p*5.));c=mix(c,mix(hor,vec3(1.),.45)*(.72+.28*min(si,1.)),cl*.55*smoothstep(.02,.22,v.y)*(1.-au));
    if(au>0.){vec2 q=floor(v.xz/(v.y+.4)*420.);float st=step(.9975,hash(q));c+=st*hash(q+3.)*.9*smoothstep(.03,.3,h);
      float a=atan(v.x,-v.z);float w=fbm(vec2(a*2.2+t*.02,t*.03));float band=exp(-pow((h-.2-.16*w-.05*sin(a*3.+t*.05))*7.,2.));float ray=.45+.75*fbm(vec2(a*34.+t*.12,h*1.5));c+=au*band*ray*mix(vec3(.12,.95,.5),vec3(.5,.25,.85),smoothstep(.22,.5,h))*.75*smoothstep(-.4,.6,-v.z);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); sky.renderOrder = -2; scene.add(sky);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(70000, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform vec3 sunDir,sunCol,hor,deep,skyc;uniform float t,si,fd;uniform sampler2D shore;uniform vec4 box;varying vec3 w;${NOISE}${ZONE}
    float H(vec2 p){return fbm(p*.018+vec2(t*.05,t*.03))*2.4+fbm(p*.07-vec2(t*.12,t*.05))*.9+fbm(p*.31+vec2(-t*.25,t*.2))*.28;}
    void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;float e=.9+D*.0016;float k=1./(1.+D*.0009);vec2 p=w.xz;float h0=H(p);vec3 N=normalize(vec3((h0-H(p+vec2(e,0.)))*k*.9/e*1.5,1.,(h0-H(p+vec2(0.,e)))*k*.9/e*1.5));
    float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);F=min(F,.75);
    vec2 uv=(w.xz-box.xy)/(box.zw-box.xy);float s=1.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)s=texture2D(shore,vec2(uv.x,1.-uv.y)).r;
    float m=s*510.;vec3 base=mix(deep*1.0+vec3(.015,.13,.12)*min(si,1.6)*.75,deep,smoothstep(0.,260.,m));
    base*=.85+.3*fbm(p*.0011+3.);vec4 zz=zone(p)*mix(.0,.5,smoothstep(700.,6000.,D));base=base*(1.-zz.a)+zz.rgb*.75;vec3 c=mix(base,skyc,F);
    vec3 Hf=normalize(sunDir+V);c+=sunCol*pow(max(dot(N,Hf),0.),220.)*si*1.1;c+=sunCol*pow(max(dot(N,Hf),0.),24.)*si*.05;
    float fo=smoothstep(26.,0.,m+10.*sin(t*.5+fbm(p*.02)*9.)+14.*(fbm(p*.11+t*.04)-.5));c=mix(c,vec3(.93,.96,.97)*(.25+.75*min(si/2.2,1.)),fo*.7);
    float cap=smoothstep(.8,.92,fbm(p*vec2(.05,.11)+t*.06)+.2*fbm(p*.5))*k*.4;c=mix(c,vec3(.9)*(.2+.8*min(si/2.2,1.)),cap*.5);
    float f=1.-exp(-fd*fd*D*D);c=mix(c,hor,f);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); scene.add(sea);
  const sun = new THREE.DirectionalLight(0xffffff, 3), hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(sun, sun.target, hemi);
  if (!lite) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; }
  function setLight(k) { const L = LIGHT[k], e = L.el * Math.PI / 180, a = L.az * Math.PI / 180; U.sunDir.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); U.sunCol.value.set(L.sun); U.hor.value.set(L.hor); U.zen.value.set(L.zen); U.deep.value.set(L.deep); U.skyc.value.set(L.sky); U.au.value = L.au; U.si.value = L.si; sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; scene.fog.color.set(L.hor); R.toneMappingExposure = L.exp; MATS.glass.emissiveIntensity = L.win; MATS.glow.emissiveIntensity = .15 + L.win; MATS.dome.emissiveIntensity = L.win * .5; MATS.beacon.emissiveIntensity = .6 + L.win * 2; }
  setLight('day');
  // ---- facilities ----
  const objs = {}, rotors = [], pads = {};
  for (const f of FACILITIES) {
    const k = new Kit(height, f.x, f.z); BUILD[f.id](k, f);
    const g = k.turbines ? new THREE.Group() : k.build(); g.position.set(f.x, 0, f.z); g.userData.f = f;
    if (k.turbines) {
      const n = k.turbines.length, tw = new THREE.InstancedMesh(new THREE.CylinderGeometry(2.4, 4.4, 150, 14).translate(0, 75, 0), MATS.white, n), fl = new THREE.InstancedMesh(new THREE.CylinderGeometry(24, 24, 9, 3).translate(0, 1, 0), MATS.yellow, n);
      const blade = new THREE.BoxGeometry(3.2, 112, .9).translate(0, 57, 0), one = [0, 1, 2].map(i => blade.clone().rotateZ(i * Math.PI * 2 / 3)), ro = new THREE.InstancedMesh(mergeGeometries([...one, new THREE.SphereGeometry(4, 12, 8)]), MATS.white, n), na = new THREE.InstancedMesh(new THREE.BoxGeometry(7, 7, 18).translate(0, 152, 4), MATS.white, n), M = new THREE.Matrix4();
      k.turbines.forEach(([x, z], i) => { M.makeTranslation(x, 0, z); tw.setMatrixAt(i, M); fl.setMatrixAt(i, M); na.setMatrixAt(i, M); }); for (const m of [tw, fl, ro, na]) { m.frustumCulled = false; g.add(m); } rotors.push({ m: ro, p: k.turbines, g });
    }
    if (f.cap) { const r = rocket(f.size); r.position.y = k.padY; g.add(r); pads[f.id] = { r, y: k.padY, f }; }
    if (k.landY) objs.landY = k.landY;
    f.top = k.turbines ? 160 : new THREE.Box3().setFromObject(g).max.y; f.size3 = k.turbines ? 4000 : Math.min(1300, new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).setY(0).length());
    g.visible = false; g.scale.y = .001; scene.add(g); objs[f.id] = g;
  }
  const craneKit = (x, z, h) => { const k = new Kit(height, x, z), y = Math.max(height(x, z), 2); k.mast(h, 0, y, 0, 3, 'yellow'); k.box(h * 1.1, 2, 2, h * .3, y + h, 0, 'yellow'); k.box(5, 4, 4, -h * .22, y + h - 3, 0, 'concrete'); k.beam([h * .7, y + h, 0], [h * .7, y + h * .4, 0], .2, 'dark'); const g = k.build(); g.position.set(x, 0, z); g.visible = false; scene.add(g); return g; };
  const cranes = Object.fromEntries(FACILITIES.filter(f => f.phase && !f.id.startsWith('wind')).map(f => [f.id, craneKit(f.x + 14, f.z + 10, f.size === 'heavy' ? 150 : 48)]));
  const goal = {};
  let zl = new Set(), zcat = null;
  function setBuilt(live, soon) { const L = new Set(live.map(f => f.id)); if (L.size !== zl.size || [...L].some(i => !zl.has(i))) { zl = L; paintZones(L, zcat); } const S = new Set(soon.map(f => f.id)); for (const f of FACILITIES) goal[f.id] = L.has(f.id) ? 1 : 0; for (const id in cranes) cranes[id].visible = S.has(id); }
  // ---- launch ----
  const N = 420, sp = { i: 0, pos: new Float32Array(N * 3), life: new Float32Array(N).fill(9), size: new Float32Array(N), vel: new Float32Array(N * 3) };
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp.pos, 3)); sg.setAttribute('life', new THREE.BufferAttribute(sp.life, 1)); sg.setAttribute('sz', new THREE.BufferAttribute(sp.size, 1));
  const smoke = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 800 }, c: { value: new THREE.Color(1, 1, 1) } }, vertexShader: 'attribute float life,sz;uniform float px;varying float l;void main(){l=life;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(520.,sz*(1.+life*3.2)*px/-m.z);}', fragmentShader: 'uniform vec3 c;varying float l;void main(){if(l>1.)discard;float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*(1.-l)*.5;gl_FragColor=vec4(mix(vec3(1.,.8,.55),c,smoothstep(0.,.08,l)),a);}' })); smoke.frustumCulled = false; scene.add(smoke);
  const puff = (x, y, z, s, vx = 0, vy = 0, vz = 0) => { const i = sp.i++ % N; sp.pos.set([x, y, z], i * 3); sp.vel.set([vx, vy, vz], i * 3); sp.life[i] = 0; sp.size[i] = s; };
  const flash = new THREE.PointLight(0xffb060, 0, 4000, 1.4); scene.add(flash);
  let L = null; const HEAD = -15.5 * Math.PI / 180, dirX = Math.sin(HEAD), dirZ = -Math.cos(HEAD);
  function resetRocket(p) { const { booster: b, upper: u } = p.r.userData; for (const o of [b, u]) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.visible = true; o.userData.flame.visible = false; } }
  function endLaunch() { if (!L) return; resetRocket(L.p); L = null; flash.intensity = 0; api.onLaunch?.(null); }
  function launch(id) {
    endLaunch(); const p = pads[id]; if (!p || !goal[id]) return false; objs[id].visible = true; objs[id].scale.y = 1;
    const big = DIM[p.f.size].h, d = big * 7 + 260; flyTo({ x: p.f.x, y: p.y + big * .5, z: p.f.z, dist: d, az: p.f.size === 'small' ? 200 : 235, el: 7 }, 1.6);
    L = { p, t: -4, sep: false, big, done: false }; return true;
  }
  const path = (t, big) => { const s = Math.max(0, t), up = 3.2 * s * s + .16 * s ** 3, d = .02 * Math.max(0, s - 5) ** 3.4; return [d, up]; };
  function stepLaunch(dt) {
    if (!L) return; L.t += dt; const { p, big } = L, { booster: b, upper: u, size } = p.r.userData, t = L.t, bx = p.f.x, bz = p.f.z, S0 = big * .16;
    b.userData.flame.visible = t > -1.2 && t < 24; flash.intensity = t > -1.2 && t < 9 ? 9e5 * (big / 40) : 0;
    if (t > -1.2 && t < 7) for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, q = 14 + Math.random() * 30 * big / 45; puff(bx + Math.cos(a) * big * .1, p.y + Math.random() * 4, bz + Math.sin(a) * big * .1, S0 * 1.8, Math.cos(a) * q, 1 + Math.random() * 4, Math.sin(a) * q); }
    const [d, y] = path(t, big), [d2, y2] = path(t + .05, big), tilt = Math.atan2(d2 - d, Math.max(.001, y2 - y)), k = t > 0 ? 1 : 0, set = o => { o.position.set(dirX * d, y, dirZ * d); o.rotation.set(-Math.cos(HEAD) * tilt * k, 0, -Math.sin(HEAD) * tilt * k); };
    if (t < 24) { set(b); set(u); if (t > 0) puff(bx + dirX * d, p.y + y - big * .15, bz + dirZ * d, S0 * (1 + t * .13), 0, -3, 0); }
    else {
      if (!L.sep) { L.sep = true; b.userData.flame.visible = false; u.userData.flame.visible = true; L.from = b.position.clone(); L.fr = b.rotation.clone(); }
      set(u); if (t > 40) u.visible = false;
      const back = size !== 'small', land = objs.landing?.visible && size === 'medium' ? [byId.landing.x - bx, objs.landY - p.y, byId.landing.z - bz] : [0, 0, 0];
      const s = Math.min(1, (t - 24) / 24);
      if (back) { const e = s * s * (3 - 2 * s), h = L.from.y; b.position.set(L.from.x + (land[0] - L.from.x) * Math.min(1, e * 1.15), land[1] + (h - land[1]) * (1 - s) ** 2 * (1 + 1.6 * s), L.from.z + (land[2] - L.from.z) * Math.min(1, e * 1.15)); const q = Math.max(0, 1 - s * 1.7); b.rotation.set(L.fr.x * q, 0, L.fr.z * q); b.userData.flame.visible = (s > .08 && s < .22) || (s > .8 && s < .998); if (s > .8 && s < .99) puff(bx + b.position.x, p.y + b.position.y - 4, bz + b.position.z, S0, (Math.random() - .5) * 20, 0, (Math.random() - .5) * 20); }
      else { b.position.y -= dt * 260; b.rotation.x += dt * .5; if (b.position.y < -80) b.visible = false; }
      if (s >= 1 && t > 53) { resetRocket(p); L = null; api.onLaunch?.(null); return; }
    }
    const tr = t < 26 ? u : (size === 'small' ? u : b), aim = new THREE.Vector3(bx + tr.position.x, p.y + tr.position.y + big * .4, bz + tr.position.z); if (L.free) { /* the visitor has taken the camera */ } else if (!fly && t > 26 && size !== 'small') { ctl.target.lerp(aim, 1 - Math.exp(-dt * 4)); const o = place({ x: aim.x, y: Math.max(aim.y, 60), z: aim.z, dist: big * 9 + 160, az: 215, el: 14 }); cam.position.lerp(o, 1 - Math.exp(-dt * .55)); } else if (!fly && t > 0) { ctl.target.lerp(aim, 1 - Math.exp(-dt * 5)); const far = cam.position.distanceTo(aim), lim = big * 14 + 900; if (far > lim) cam.position.lerp(aim, 1 - Math.pow(lim / far, dt * 1.6)); }
    api.onLaunch?.({ t, free: !!L.free, id: p.f.id, phase: t < 0 ? 'Ignition' : t < 9 ? 'Climbing over the Norwegian Sea' : t < 24 ? 'Pitching north-north-west for Sun-synchronous orbit' : size === 'small' ? 'Second stage burning; first stage falls in the cleared sea area' : t < 43 ? 'Booster turning back; upper stage carries on to orbit' : 'Booster landing burn' });
  }
  // ---- camera ----
  let fly = null, walk = null;
  const place = o => { const a = o.az * Math.PI / 180, e = o.el * Math.PI / 180; return new THREE.Vector3(o.x + Math.sin(a) * Math.cos(e) * o.dist, o.y + Math.sin(e) * o.dist, o.z - Math.cos(a) * Math.cos(e) * o.dist); };
  function flyTo(o, dur = 2.4) { if (walk) stopWalk(); const p1 = place(o), t1 = new THREE.Vector3(o.x, o.y, o.z), gy = Math.max(0, height(p1.x, p1.z)) + 12; if (p1.y < gy) p1.y = gy; if (reduce || !dur) { cam.position.copy(p1); ctl.target.copy(t1); fly = null; return; } fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p1, t1, t: 0, dur, arc: o.flat ? 0 : Math.min(1400, cam.position.distanceTo(p1) * .16) }; }
  const take = () => { fly = null; if (L) L.free = true; }; canvas.addEventListener('pointerdown', take); canvas.addEventListener('wheel', take, { passive: true });
  const keys = {}; const kd = e => { if (walk && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { keys[e.code] = e.type === 'keydown'; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Escape') api.stopWalk(); } }; addEventListener('keydown', kd); addEventListener('keyup', kd);
  function startWalk(id) { endLaunch(); const f = byId[id || 'museum'], t = ctl.target; const x = id ? f.x + 60 : t.x, z = id ? f.z + 70 : t.z; const onLand = height(x, z) > 1; fly = null; ctl.enabled = false; walk = { x: onLand ? x : -2180, z: onLand ? z : 800, yaw: Math.atan2(f.x - x, -(f.z - z)), pitch: .05 }; return onLand; }
  function stopWalk() { if (!walk) return; walk = null; ctl.enabled = true; const d = new THREE.Vector3(); cam.getWorldDirection(d); ctl.target.copy(cam.position).addScaledVector(d, 200); ctl.target.y = Math.max(ctl.target.y, 5); cam.position.y += 60; api.onWalkEnd?.(); }
  let drag = null; canvas.addEventListener('pointerdown', e => { if (walk) { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); } }); canvas.addEventListener('pointermove', e => { if (walk && drag) { walk.yaw -= (e.clientX - drag[0]) * .0032; walk.pitch = Math.max(-1.2, Math.min(1.3, walk.pitch + (e.clientY - drag[1]) * .0032)); drag = [e.clientX, e.clientY]; } }); canvas.addEventListener('pointerup', () => drag = null);
  // picking
  const ray = new THREE.Raycaster(); let down = null; canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  canvas.addEventListener('click', e => { if (walk || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const hit = ray.intersectObjects(FACILITIES.map(f => objs[f.id]).filter(o => o.visible), true)[0]; if (!hit) return; let o = hit.object; while (o && !o.userData.f) o = o.parent; if (o) api.onPick?.(o.userData.f.id); });
  // ---- loop ----
  const V = new THREE.Vector3(), rm = new THREE.Matrix4(), rq = new THREE.Matrix4(); let last = performance.now(), run = true, W = 0, H = 0, lift = 0;
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W && h === H || !w || !h) return; W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 56 : 42; lift ? cam.setViewOffset(w, h, 0, h * lift, w, h) : cam.clearViewOffset(); cam.updateProjectionMatrix(); smoke.material.uniforms.px.value = h * R.getPixelRatio() * 1.1; }
  function frame(now) {
    requestAnimationFrame(frame); if (!run || document.hidden) { last = now; return; } size(); const raw = Math.min(.5, (now - last) / 1000), dt = Math.min(.1, raw); last = now; if (!reduce) U.t.value += dt; flameMat.uniforms.t.value = now / 1000;
    for (const id in goal) { const g = objs[id], a = goal[id]; if (g.scale.y !== a) { g.scale.y = reduce ? a : a ? Math.min(1, g.scale.y + dt * 1.6) : Math.max(0, g.scale.y - dt * 2.4); if (g.scale.y <= .001) { g.visible = false; } else g.visible = true; } }
    if (fly) { fly.t = Math.min(1, fly.t + raw / fly.dur); const e = fly.t < .5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2; cam.position.lerpVectors(fly.p0, fly.p1, e); cam.position.y += Math.sin(e * Math.PI) * fly.arc; ctl.target.lerpVectors(fly.t0, fly.t1, e); if (fly.t >= 1) fly = null; }
    if (walk) { const sp = (keys.ShiftLeft ? 34 : 9) * dt, f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); walk.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 1.4; const nx = walk.x + (Math.sin(walk.yaw) * f + Math.cos(walk.yaw) * s) * sp, nz = walk.z + (-Math.cos(walk.yaw) * f + Math.sin(walk.yaw) * s) * sp; if (height(nx, nz) > .3) { walk.x = nx; walk.z = nz; } cam.position.set(walk.x, height(walk.x, walk.z) + 2.4, walk.z); cam.lookAt(V.set(walk.x + Math.sin(walk.yaw) * Math.cos(walk.pitch), cam.position.y + Math.sin(walk.pitch), walk.z - Math.cos(walk.yaw) * Math.cos(walk.pitch))); }
    else { ctl.update(); const gy = Math.max(0, height(cam.position.x, cam.position.z)) + 6; if (cam.position.y < gy) cam.position.y = gy; }
    stepLaunch(dt * (reduce ? 1.6 : 1)); for (let i = 0; i < N; i++) if (sp.life[i] < 1) { sp.life[i] += dt * .16; const q = Math.exp(-dt * 1.1); for (let j = 0; j < 3; j++) { sp.pos[i * 3 + j] += sp.vel[i * 3 + j] * dt; sp.vel[i * 3 + j] *= q; } sp.pos[i * 3] += dt * 3; } for (const a of ['position', 'life', 'sz']) sg.attributes[a].needsUpdate = true;
    for (const { m, p, g } of rotors) if (g.visible) { p.forEach(([x, z], i) => { rm.makeTranslation(x, 152, z - 7); rm.multiply(rq.makeRotationZ(-U.t.value * .8 - i * .7)); m.setMatrixAt(i, rm); }); m.instanceMatrix.needsUpdate = true; }
    const focus = walk ? cam.position : ctl.target, D = walk ? 260 : cam.position.distanceTo(ctl.target); cam.near = Math.max(walk ? .5 : 2, Math.min(60, D * .02)); cam.updateProjectionMatrix();
    if (!lite) { const e = Math.max(220, Math.min(3200, D * .9)), c = sun.shadow.camera; if (Math.abs(c.right - e) > e * .15) { c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 10; c.far = e * 6; c.updateProjectionMatrix(); } const q = e / 512; sun.target.position.set(Math.round(focus.x / q) * q, 0, Math.round(focus.z / q) * q); sun.position.copy(sun.target.position).addScaledVector(U.sunDir.value, e * 3); }
    else { sun.target.position.set(0, 0, 0); sun.position.copy(U.sunDir.value).multiplyScalar(1000); }
    sea.position.set(cam.position.x, 0, cam.position.z); sky.position.copy(cam.position);
    R.render(scene, cam); api.onFrame?.();
  }
  const project = (x, y, z) => { V.set(x, y, z); const d = V.distanceTo(cam.position); V.project(cam); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, d, on: V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05 }; };
  const view = (id, o = {}) => { const f = byId[id], d = o.dist || Math.max(230, Math.min(9000, f.size3 * 2.1)); flyTo({ x: f.x, y: Math.max(8, Math.min(f.top, 140) * .45), z: f.z, dist: d, az: o.az ?? 215, el: o.el ?? 20, flat: o.flat }, o.dur ?? 2.6); };
  // start the 3D camera directly above what the 2D plan was showing, so the switch reads as one movement
  const above = e => { size(); const f = Math.tan(cam.fov / 2 * Math.PI / 180); flyTo({ x: e.x, y: 0, z: e.z, dist: Math.min(25500, e.h / 2 / f), az: 180, el: 88.5 }, 0); };
  const api = { lift: v => { lift = v; W = 0; }, flyTo: (...a) => { endLaunch(); flyTo(...a); }, view: (...a) => { endLaunch(); view(...a); }, above, endLaunch, follow: () => { if (L) L.free = false; }, dist: () => cam.position.distanceTo(ctl.target), zones: v => { ZU.zk.value = v ? 1 : 0; }, filter: c => { zcat = c; paintZones(zl, c); }, setBuilt, setLight, launch, launching: () => L && !L.free, startWalk, stopWalk, walking: () => !!walk, project, height, meta, canLaunch: id => !!pads[id], pause: v => { run = !v; last = performance.now(); }, heading: () => Math.atan2(ctl.target.x - cam.position.x, -(ctl.target.z - cam.position.z)), start: () => { size(); requestAnimationFrame(frame); }, dbg: { cam, ctl, R, scene } };
  onProgress(1); return api;
}
