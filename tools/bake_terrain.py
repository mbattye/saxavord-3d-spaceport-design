"""Bakes terrain, ground texture and plan vectors for the Unst model.

Inputs (not committed):
  H.npy            Terrarium DEM mosaic, z13, tiles x 4072-4080 / y 2338-2348 (AWS Terrain Tiles)
  *.geojson        Overture Maps extracts for the same area
Usage: python3 tools/bake_terrain.py <input dir> <repo dir>
"""
import sys, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from shapely.geometry import shape, box
from shapely.ops import unary_union
IN, OUT = sys.argv[1], sys.argv[2]
LAT0, LON0 = 60.80, -0.80
KX, KZ = 111320*math.cos(math.radians(60.80)), 111420.0
def xy(lon, lat): return (lon-LON0)*KX, -(lat-LAT0)*KZ
def ll(x, z): return LON0+x/KX, LAT0-z/KZ
H = np.load(f'{IN}/H.npy'); n = 2**13
# The DEM's own sea mask is coarser than the real coastline: extend cliff-top heights out to it.
ok = nd.binary_erosion(H > 2, iterations=2)
idx = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True)
F = H[tuple(idx)]; H = np.where(ok, H, nd.gaussian_filter(F, 3))
def dem(x, z):
    lon, lat = ll(x, z)
    px = ((lon+180)/360*n-4072)*256-.5
    py = ((1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-2338)*256-.5
    return nd.map_coordinates(H, [py, px], order=1, mode='nearest')
load = lambda f: json.load(open(f'{IN}/{f}.geojson'))['features']
# region in metres: whole of Unst
X0, X1 = xy(-0.985, 0)[0], xy(-0.735, 0)[0]
Z0, Z1 = xy(0, 60.868)[1], xy(0, 60.668)[1]
X0, X1, Z0, Z1 = [round(v/30)*30 for v in (X0, X1, Z0, Z1)]
parts = []
for q in load('land2'):
    p = q['properties']; g = shape(q['geometry'])
    if g.is_empty or g.geom_type == 'Point' or p['name'] in ('Shetland Islands', 'Yell', 'Fetlar', 'Hascosay'): continue
    if p['class'] in ('island', 'islet'): parts.append(g.buffer(0))
LAND = unary_union(parts)
# signed distance to coast on a 5 m raster
R = 5; W, Ht = int((X1-X0)/R), int((Z1-Z0)/R)
def polys(g):
    if g.geom_type == 'Polygon': return [g]
    return [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']
def ring(r, ox, oz, s): return [((xy(a, b)[0]-ox)/s, (xy(a, b)[1]-oz)/s) for a, b, *_ in r.coords]
def fill(d, g, ox, oz, s, v, hole=None):
    for p in polys(g):
        d.polygon(ring(p.exterior, ox, oz, s), fill=v)
        if hole is not None:
            for h in p.interiors: d.polygon(ring(h, ox, oz, s), fill=hole)
m = Image.new('L', (W, Ht), 0); fill(ImageDraw.Draw(m), LAND, X0, Z0, R, 1, 0)
m = np.asarray(m) > 0
sd = (nd.distance_transform_edt(m)-nd.distance_transform_edt(~m)).astype(np.float32)*R
sd = nd.gaussian_filter(sd, 1.0)
def height(x, z):
    s = nd.map_coordinates(sd, [(z-Z0)/R-.5, (x-X0)/R-.5], order=1, mode='nearest')
    h = np.maximum(dem(x, z), 1.5)
    return np.where(s > 0, np.minimum(h, .3+s*1.3), np.maximum(s*.35, -45))
def grid(x0, x1, z0, z1, step, name):
    xs, zs = np.arange(x0, x1+1, step), np.arange(z0, z1+1, step)
    X, Z = np.meshgrid(xs, zs); h = height(X, Z)
    (np.round(h*10)).astype('<i2').tofile(f'{OUT}/data/{name}.bin')
    print(name, len(xs), len(zs), h.min(), h.max()); return dict(x0=x0, z0=z0, step=step, nx=len(xs), nz=len(zs))
meta = dict(lat0=LAT0, lon0=LON0, kx=KX, kz=KZ)
meta['main'] = grid(X0, X1, Z0, Z1, 30, 'terrain_main')
px0, px1 = [round(xy(v, 0)[0]/30)*30 for v in (-0.815, -0.753)]
pz0, pz1 = [round(xy(0, v)[1]/30)*30 for v in (60.836, 60.804)]
meta['patch'] = grid(px0, px1, pz0, pz1, 10, 'terrain_patch')
# distance to shore, 2 m per grey level, for shallow-water tint and foam
sh = np.clip(-sd[::4, ::4]/2, 0, 255).astype('uint8'); Image.fromarray(sh).save(f'{OUT}/assets/shore.png', optimize=True)
meta['shore'] = dict(x0=X0, z0=Z0, x1=X0+sh.shape[1]*20, z1=Z0+sh.shape[0]*20)
# ---- ground texture ----
def tex(x0, x1, z0, z1, s, name, q):
    w, h = int((x1-x0)/s), int((z1-z0)/s)
    X, Z = np.meshgrid(x0+(np.arange(w)+.5)*s, z0+(np.arange(h)+.5)*s)
    e = height(X, Z); gy, gx = np.gradient(e, s); slope = np.hypot(gx, gy)
    rng = np.random.default_rng(7)
    def noise(m):
        a = rng.standard_normal((int((z1-z0)/m)+3, int((x1-x0)/m)+3))
        return nd.map_coordinates(a, [(Z-z0)/m, (X-x0)/m], order=1)
    N = .5*noise(400)+.35*noise(120)+.25*noise(40)+.2*rng.standard_normal(e.shape)
    C = lambda *c: np.array(c, float)
    moor, grass, peat, rock = C(112, 112, 66), C(116, 138, 70), C(92, 78, 52), C(120, 112, 100)
    t = np.clip((e-25)/70+N*.35, 0, 1)[..., None]
    c = grass*(1-t)+moor*t
    t = np.clip((e-120)/90+N*.4, 0, 1)[..., None]; c = c*(1-t)+peat*t
    lay = Image.new('L', (w, h), 0); d = ImageDraw.Draw(lay)
    for q_ in load('lu2'):
        if q_['properties']['class'] in ('meadow', 'farmland', 'grass', 'farmyard'): fill(d, shape(q_['geometry']), x0, z0, s, 200)
    a = (np.asarray(lay.filter(ImageFilter.GaussianBlur(max(1, 8/s))))/255)[..., None]
    c = c*(1-a)+C(128, 156, 74)*a
    # serpentine debris: Keen of Hamar, Hagdale, Nikka Vord, Heogs
    a = np.zeros_like(e)
    for la, lo, r in [(60.766, -.822, 520), (60.772, -.832, 520), (60.777, -.843, 650), (60.783, -.835, 420)]:
        x, z = xy(lo, la); a = np.maximum(a, np.clip(1.15-np.hypot(X-x, Z-z)/r+N*.3, 0, 1))
    c = c*(1-.65*a[..., None])+C(164, 142, 104)*.65*a[..., None]
    t = np.clip((slope-.55)*2.2, 0, 1)[..., None]; c = c*(1-t)+rock*t
    # beaches at Skaw, Norwick, Haroldswick, Burrafirth
    for la, lo, r in [(60.8255, -.7855, 170), (60.8085, -.8045, 200), (60.7885, -.826, 180), (60.807, -.872, 190)]:
        x, z = xy(lo, la); k = (np.clip(1.3-np.hypot(X-x, Z-z)/r, 0, 1)*np.clip((9-e)/5, 0, 1))[..., None]; c = c*(1-k)+C(222, 206, 166)*k
    c *= (1+N*.075)[..., None]
    im = Image.fromarray(np.clip(c, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    for q_ in load('water'):
        if q_['properties']['subtype'] in ('lake', 'pond', 'reservoir', 'water'): fill(d, shape(q_['geometry']), x0, z0, s, (52, 82, 98))
    for q_ in load('lu2'):
        if q_['properties']['class'] == 'quarry': fill(d, shape(q_['geometry']), x0, z0, s, (150, 136, 112))
    for q_ in load('seg'):
        g = q_['geometry']; k = q_['properties']['class']
        if q_['properties']['subtype'] != 'road' or g['type'] != 'LineString': continue
        wd, col = {'secondary': (7, (96, 96, 96)), 'primary': (7, (96, 96, 96)), 'tertiary': (6, (104, 104, 102)), 'unclassified': (5, (110, 110, 106)), 'residential': (5, (110, 110, 106))}.get(k, (3.2, (146, 134, 108)))
        d.line([((xy(a_, b_)[0]-x0)/s, (xy(a_, b_)[1]-z0)/s) for a_, b_, *_ in g['coordinates']], fill=col, width=max(1, round(wd/s)), joint='curve')
    im.save(f'{OUT}/assets/{name}.jpg', quality=q); print(name, im.size)
M = meta
def ext(g): return g['x0'], g['x0']+(g['nx']-1)*g['step'], g['z0'], g['z0']+(g['nz']-1)*g['step']
tex(*ext(meta['main']), 5.5, 'ground_main', 80); tex(*ext(meta['patch']), 1.7, 'ground_patch', 82)
# ---- buildings ----
B = []
for q_ in load('bld'):
    g = shape(q_['geometry'])
    if not LAND.contains(g.centroid): continue
    for p in polys(g):
        r = p.minimum_rotated_rectangle
        if r.geom_type != 'Polygon': continue
        pts = [xy(a_, b_) for a_, b_ in list(r.exterior.coords)[:4]]
        l1, l2 = math.dist(pts[0], pts[1]), math.dist(pts[1], pts[2])
        if l1*l2 < 14: continue
        cx, cz = sum(p[0] for p in pts)/4, sum(p[1] for p in pts)/4
        B.append([round(cx, 1), round(cz, 1), round(l1, 1), round(l2, 1), round(math.atan2(pts[1][1]-pts[0][1], pts[1][0]-pts[0][0]), 2)])
print('buildings', len(B))
# ---- plan vectors ----
def ringpath(r, tol):
    c = r.simplify(tol/KZ).coords if tol else r.coords
    return [[round(v) for v in xy(a_, b_)] for a_, b_, *_ in c]
plan = dict(coast=[], roads=[], lochs=[], protect=[], contours=[], hist=[])
for p in polys(LAND): 
    if p.area*KX*KZ > 1500: plan['coast'].append(ringpath(p.exterior, 6))
for q_ in load('seg'):
    p = q_['properties']; g = shape(q_['geometry'])
    if p['subtype'] == 'road' and g.geom_type == 'LineString' and LAND.intersects(g):
        plan['roads'].append([1 if p['class'] in ('primary', 'secondary', 'tertiary') else 0, ringpath(g, 5)])
for q_ in load('water'):
    if q_['properties']['subtype'] in ('lake', 'pond', 'reservoir', 'water'):
        for p in polys(shape(q_['geometry'])):
            if p.area*KX*KZ > 4000: plan['lochs'].append(ringpath(p.exterior, 6))
for q_ in load('lu2'):
    p = q_['properties']
    if p['class'] == 'nature_reserve' and p['name'] or p['class'] == 'base':
        g = shape(q_['geometry'])
        for s_ in polys(g): plan['protect'].append(dict(name=p['name'], ring=ringpath(s_.exterior, 10)))
        print(p['name'], [round(v) for v in (*xy(g.bounds[0], g.bounds[3]), *xy(g.bounds[2], g.bounds[1]))])
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
xs, zs = np.arange(X0, X1, 30), np.arange(Z0, Z1, 30); X, Z = np.meshgrid(xs, zs)
cs = plt.contour(xs, zs, nd.gaussian_filter(height(X, Z), 1.2), levels=[25, 50, 75, 100, 150, 200, 250])
from shapely.geometry import LineString
for lv, segs in zip(cs.levels, cs.allsegs):
    for s_ in segs:
        if len(s_) > 12: plan['contours'].append([int(lv), [[round(a_), round(b_)] for a_, b_ in LineString(s_).simplify(8).coords]])
json.dump(meta, open(f'{OUT}/data/meta.json', 'w')); json.dump(B, open(f'{OUT}/data/buildings.json', 'w'), separators=(',', ':'))
json.dump(plan, open(f'{OUT}/data/plan.json', 'w'), separators=(',', ':'))
