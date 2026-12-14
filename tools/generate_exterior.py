"""Exterior dressing for the room: metal pipes wrapped over the back wall's
rounded end, and ivy crawling up the outside of the walls, over the top and a
little way down the inside.

Run with Blender:
  /Applications/Blender.app/Contents/MacOS/Blender -b --python tools/generate_exterior.py -- out.glb
then Draco-compress: gltf-transform draco out.glb public/models/exterior.glb

Coordinates are written in the site's Y-up room space (meters), so the GLB
drops into the scene at the origin with no transform.

Room facts (measured from yulei_machine_shop_optimized.glb):
  wall height H = 2.286; floor slab y 0..0.152, x/z 0..2.921
  left wall:  x -0.152..0, z -0.152..2.921 (inner face x = 0)
  back wall:  z -0.152..0, x 0..2.921     (inner face z = 0)
  both walls' free ends round off on a 0.5 m radius, centered 0.5 m in from
  the end and 0.5 m below the top.
"""
import bpy, math, random, sys
from mathutils import Vector, noise

out = sys.argv[sys.argv.index('--') + 1]
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)

H = 2.286
T = 0.152
END = 2.921
ROUND_R = 0.5
ROUND_C = END - ROUND_R  # 2.421, along the wall
ROUND_CY = H - ROUND_R    # 1.786

# Wall-mounted things on the inner faces that ivy must not hang over:
# (min x, min y, min z, max x, max y, max z). Picture frames and the window.
INNER_OBSTACLES = [
    (0.825, 0.762, -0.102, 2.095, 2.032, 0.0),   # round window, back wall
    (2.28, 1.245, 0.0, 2.813, 1.93, 0.02),       # frame cluster, back wall
    (0.0, 1.245, 0.66, 0.02, 2.184, 2.184),      # frame cluster, left wall
]


def g(p):
    """Room (Y-up) -> Blender (Z-up)."""
    return (p[0], -p[2], p[1])


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def material(name, color=None, rough=0.5, metallic=0.0, vcol=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metallic
    if vcol:
        a = m.node_tree.nodes.new('ShaderNodeVertexColor')
        a.layer_name = 'Col'
        m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    else:
        b.inputs['Base Color'].default_value = (*srgb(color), 1)
    m.use_backface_culling = False
    return m


class MeshBuilder:
    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def obj(self, name, mat, smooth=True):
        me = bpy.data.meshes.new(name)
        me.from_pydata([g(p) for p in self.v], [], self.f)
        me.update()
        for p in me.polygons:
            p.use_smooth = smooth
        if self.c:
            attr = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
            for i, c in enumerate(self.c):
                attr.data[i].color = (*c, 1)
        me.materials.append(mat)
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob

    def tube(self, pts, radius, sides=12, taper=0.0, closed_ends=True):
        start = len(self.v)
        prev_u = None
        n = len(pts)
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
            # parallel-transport the ring frame so the tube doesn't twist
            if prev_u is None:
                u = d.orthogonal().normalized()
            else:
                u = (prev_u - d * prev_u.dot(d)).normalized()
            prev_u = u
            w = d.cross(u)
            r = radius * (1 - taper * i / max(1, n - 1))
            for k in range(sides):
                a = 2 * math.pi * k / sides
                self.v.append(tuple(p + (u * math.cos(a) + w * math.sin(a)) * r))
        for i in range(n - 1):
            for k in range(sides):
                a, b = start + i * sides + k, start + i * sides + (k + 1) % sides
                self.f.append((a, b, b + sides, a + sides))
        if closed_ends:
            self.f.append(tuple(start + k for k in reversed(range(sides))))
            last = start + (n - 1) * sides
            self.f.append(tuple(last + k for k in range(sides)))

    def ring(self, center, axis, r_in, r_out, width, sides=16):
        """A flange or collar: short fat tube around an axis."""
        axis = axis.normalized()
        self.tube([center - axis * width / 2, center + axis * width / 2], r_out, sides)

    def box(self, center, ax, ay, az):
        """Box from a center and three half-extent vectors."""
        s = len(self.v)
        for dx in (-1, 1):
            for dy in (-1, 1):
                for dz in (-1, 1):
                    self.v.append(tuple(center + ax * dx + ay * dy + az * dz))
        for f in [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]:
            self.f.append(tuple(s + i for i in f))


def fillet_path(corners, bend_r, step=0.01):
    """Polyline through corner points with rounded corners, sampled every `step`."""
    pts = [Vector(c) for c in corners]
    out_pts = [pts[0]]
    for i in range(1, len(pts) - 1):
        a, b, c = pts[i - 1], pts[i], pts[i + 1]
        d1, d2 = (b - a).normalized(), (c - b).normalized()
        r = min(bend_r, (b - a).length / 2, (c - b).length / 2)
        p1, p2 = b - d1 * r, b + d2 * r
        out_pts.append(p1)
        for k in range(1, 8):
            t = k / 8
            # quadratic Bezier through the corner approximates the bend
            q = p1 * (1 - t) ** 2 + b * 2 * t * (1 - t) + p2 * t * t
            out_pts.append(q)
        out_pts.append(p2)
    out_pts.append(pts[-1])
    # resample evenly
    res = [out_pts[0]]
    acc = 0.0
    for i in range(1, len(out_pts)):
        seg = out_pts[i] - out_pts[i - 1]
        L = seg.length
        while acc + L >= step:
            t = (step - acc) / L
            p = out_pts[i - 1] + seg * t
            res.append(p)
            seg = out_pts[i] - p
            out_pts[i - 1] = p
            L = seg.length
            acc = 0.0
        acc += L
    res.append(out_pts[-1])
    return res


def end_arc(offset, z, x_end_top, step_deg=4):
    """Points following the back wall's rounded end, `offset` out from the surface."""
    R = ROUND_R + offset
    pts = []
    for k in range(0, 91, step_deg):
        a = math.radians(k)
        pts.append(Vector((ROUND_C + R * math.cos(a), ROUND_CY + R * math.sin(a), z)))
    return pts


# ---------------- pipes ----------------
pipe = MeshBuilder()
copper = MeshBuilder()
fittings = MeshBuilder()
valve = MeshBuilder()

GAP = 0.012


def wall_pipe(builder, r, z, top_until_x, fittings_every):
    """Up the back wall's end face, over its rounded corner, along the top, then
    down the outside of the back wall to the ground."""
    off = GAP + r
    up = [Vector((END + off, 0.0, z)), Vector((END + off, ROUND_CY, z))]
    arc = end_arc(off, z, END)
    top_y = H + off
    along = [Vector((ROUND_C, top_y, z)), Vector((top_until_x, top_y, z))]
    back_z = -T - off
    down = fillet_path([(top_until_x, top_y, z), (top_until_x, top_y, back_z),
                        (top_until_x, 0.0, back_z)], r * 2.2)
    path = fillet_path([tuple(p) for p in up], 1)[:-1] + arc + fillet_path([tuple(p) for p in along], 1)[1:] + down[1:]
    builder.tube(path, r, sides=14)
    # collars/brackets along the run
    acc = 0.0
    for i in range(1, len(path)):
        acc += (path[i] - path[i - 1]).length
        if acc >= fittings_every:
            acc = 0.0
            d = (path[min(i + 1, len(path) - 1)] - path[i - 1]).normalized()
            fittings.ring(path[i], d, r, r * 1.35, 0.03)
    # base flanges where it meets the ground
    fittings.ring(path[0] + Vector((0, 0.008, 0)), Vector((0, 1, 0)), r, r * 1.8, 0.016)
    fittings.ring(path[-1] + Vector((0, 0.008, 0)), Vector((0, 1, 0)), r, r * 1.8, 0.016)
    return path


# both drop down the back just left of the window (which spans x 0.825..2.095)
big = wall_pipe(pipe, 0.032, -0.105, 0.74, 0.42)
small = wall_pipe(copper, 0.016, -0.03, 0.64, 0.38)

# wall straps: flat bands from each pipe into the end face
for y in (0.45, 1.05, 1.6):
    for r, z in ((0.032, -0.105), (0.016, -0.03)):
        x = END + GAP + r
        fittings.box(Vector((x - (GAP + r) / 2 - 0.002, y, z)), Vector(((GAP + r) / 2 + 0.002, 0, 0)),
                     Vector((0, 0.012, 0)), Vector((0, 0, r + 0.006)))

# a red handwheel valve on the big pipe, facing out of the end
vc = Vector((END + GAP + 0.032, 0.95, -0.105))
fittings.ring(vc, Vector((0, 1, 0)), 0.032, 0.05, 0.09)               # valve body
fittings.tube([vc, vc + Vector((0.09, 0, 0))], 0.009, 10)              # stem
hub = vc + Vector((0.09, 0, 0))
wheel_pts = [hub + Vector((0, math.cos(a) * 0.065, math.sin(a) * 0.065))
             for a in [2 * math.pi * k / 40 for k in range(41)]]
valve.tube(wheel_pts, 0.007, 8, closed_ends=False)
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2
    valve.tube([hub, hub + Vector((0, math.cos(a) * 0.065, math.sin(a) * 0.065))], 0.005, 6)

# a short gooseneck vent rising off the big pipe's top run, visible above the wall
vent_base = Vector((1.9, H + GAP + 0.032, -0.105))
vent = fillet_path([tuple(vent_base), (1.9, H + 0.32, -0.105), (1.9, H + 0.32, 0.03), (1.9, H + 0.2, 0.03)], 0.06)
pipe.tube(vent, 0.022, 12)
fittings.ring(vent_base + Vector((0, 0.03, 0)), Vector((0, 1, 0)), 0.022, 0.03, 0.025)
fittings.ring(vent[-1], Vector((0, 1, 0)), 0.022, 0.03, 0.02)

pipe.obj('pipes_steel', material('Galvanized steel', '#9AA3A8', 0.38, 0.85))
copper.obj('pipes_copper', material('Copper', '#B8734A', 0.32, 0.9))
fittings.obj('pipe_fittings', material('Dark steel', '#4B5257', 0.5, 0.8))
valve.obj('valve_wheel', material('Valve red', '#C0392B', 0.45, 0.1))

# ---------------- ivy ----------------
IVY_GREENS = ['#2C5A27', '#356B2D', '#3F7A33', '#2F6330', '#4A8536', '#5B9140']
leaves = MeshBuilder()
stems = MeshBuilder()


def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def ivy_leaf(p, normal, up, size, color):
    """Five-lobed ivy leaf lying nearly flat against the surface, as a fan."""
    n = normal.normalized()
    up = (up - n * up.dot(n)).normalized()
    side = up.cross(n)
    rot = random.uniform(-0.9, 0.9)
    up, side = up * math.cos(rot) + side * math.sin(rot), side * math.cos(rot) - up * math.sin(rot)
    tilt = n * random.uniform(0.004, 0.012)
    center = p + tilt + up * size * 0.25
    ci = len(leaves.v)
    leaves.v.append(tuple(center + n * 0.004))
    leaves.c.append(lerp(color, srgb('#9DBF6A'), 0.35))
    rim = []
    K = 15
    for k in range(K):
        a = 2 * math.pi * k / K
        # 5 lobes: radius bumps, longest lobe pointing "up" the leaf
        lobe = 0.62 + 0.38 * abs(math.cos(2.5 * a)) ** 1.5
        lobe *= 1.15 if math.cos(a) > 0.7 else 1.0
        rr = size * 0.5 * lobe
        q = center + (up * math.cos(a) + side * math.sin(a)) * rr
        # cup the leaf slightly
        q += n * (0.15 * rr * random.uniform(0.6, 1.2))
        rim.append(len(leaves.v))
        leaves.v.append(tuple(q))
        leaves.c.append(lerp(color, (0, 0, 0), 0.15))
    for k in range(K):
        leaves.f.append((ci, rim[k], rim[(k + 1) % K]))


def inner_limit(wall, u):
    """Lowest y the ivy may hang to on the inside face at position u along the wall."""
    lo = H - 0.55
    for (x0, y0, z0, x1, y1, z1) in INNER_OBSTACLES:
        if wall == 'left' and x1 <= 0.03 and z0 - 0.06 <= u <= z1 + 0.06:
            lo = max(lo, y1 + 0.04)
        if wall == 'back' and z1 <= 0.03 and x0 - 0.06 <= u <= x1 + 0.06:
            lo = max(lo, y1 + 0.04)
    return lo


def surface_point(wall, u, s, lift=0.006):
    """Unfold the wall cross-section: s runs up the outer face (0..H), across the
    top (H..H+T), then down the inner face. Returns (point, normal)."""
    if s <= H:
        y, depth, nrm = s, -T - lift, -1
    elif s <= H + T:
        y, depth, nrm = H + lift, -T + (s - H), 0
    else:
        y, depth, nrm = H - (s - H - T), lift, 1
    if wall == 'left':
        p = Vector((depth, y, u))
        n = Vector((nrm, 0, 0)) if nrm else Vector((0, 1, 0))
    else:
        p = Vector((u, y, depth))
        n = Vector((0, 0, nrm)) if nrm else Vector((0, 1, 0))
    return p, n


def grow_ivy(wall, u0, s0, length, u_range, wander=0.35, branch=True):
    u, s = u0, s0
    du = random.uniform(-0.3, 0.3)
    pts, frames = [], []
    step = 0.018
    s_max = H + T + (H - inner_limit(wall, u0))
    for i in range(int(length / step)):
        du = max(-0.8, min(0.8, du + random.uniform(-wander, wander) * 0.3))
        u = max(u_range[0], min(u_range[1], u + du * step))
        s = s + step * math.sqrt(max(0.05, 1 - du * du * 0.5))
        lim = H + T + (H - inner_limit(wall, u))
        if s > lim:
            break
        p, n = surface_point(wall, u, s)
        pts.append(p)
        frames.append((n, u, s))
    if len(pts) < 3:
        return
    stems.tube(pts, 0.0035, 5, taper=0.6)
    for i in range(1, len(pts) - 1, 2):
        n, uu, ss = frames[i]
        if random.random() < 0.85:
            grow_dir = pts[i + 1] - pts[i - 1]
            side = grow_dir.cross(n).normalized() * random.choice((-1, 1))
            size = random.uniform(0.045, 0.075) * (0.75 if ss > H else 1.0)
            color = srgb(random.choice(IVY_GREENS))
            color = lerp(color, (0, 0, 0), random.uniform(0, 0.15))
            up = grow_dir.normalized() if ss <= H else Vector((0, -1, 0))  # drapes point down inside
            ivy_leaf(pts[i] + side * 0.012, n, up * 0.6 + side * 0.4, size, color)
        if branch and random.random() < 0.05 and frames[i][2] < H - 0.2:
            grow_ivy(wall, uu, ss, random.uniform(0.3, 0.9), u_range, wander, branch=False)


# Left wall: dense ivy from the ground up and over (kept clear of the rounded end).
for k in range(18):
    u = random.uniform(0.0, 2.3)
    grow_ivy('left', u, random.uniform(0.0, 0.6), random.uniform(2.4, 3.1), (-0.1, 2.33))
# Back wall: a patch in the corner, clear of the pipes (x ~0.6..0.78) and the window.
for k in range(6):
    u = random.uniform(0.0, 0.48)
    grow_ivy('back', u, random.uniform(0.0, 0.6), random.uniform(2.3, 2.9), (-0.1, 0.52))
# a couple of runners that climb the outside but stop short of the top
for k in range(5):
    u = random.uniform(0.9, 2.3)
    grow_ivy('back', u, 0.0, random.uniform(0.6, 1.4), (0.85, 2.35), branch=False)

leaves.obj('ivy_leaves', material('Ivy leaf', rough=0.6, vcol=True))
stems.obj('ivy_stems', material('Ivy stem', '#4E5A2E', 0.8))

tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
print('RESULT faces', tris)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_vertex_color='MATERIAL')
