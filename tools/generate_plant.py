"""Procedural pothos in a ceramic pot. Blender Z-up, meters, origin = pot base center.
Usage: blender -b --python plant.py -- out.glb"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, noise

out = sys.argv[sys.argv.index('--') + 1]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)

STAND_R = 0.185      # stand top radius; trailing vines must clear it
POT_H, POT_RB, POT_RT = 0.125, 0.072, 0.100
SOIL_Z = POT_H - 0.018


def material(name, color, rough, vcol=False, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metallic
    if vcol:
        a = m.node_tree.nodes.new('ShaderNodeVertexColor')
        a.layer_name = 'Col'
        m.node_tree.links.new(a.outputs['Color'], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = (*color, 1)
    return m


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def make_obj(name, verts, faces, mat, colors=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if colors is not None:
        attr = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(colors):
            attr.data[i].color = (*c, 1)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


# ---------- pot: lathe with a rolled rim, plus soil ----------
pot_mat = material('Pot ceramic', srgb('#EAE3D6'), 0.35)
band_mat = material('Pot band', srgb('#B8836A'), 0.5)
soil_mat = material('Soil', srgb('#3B2A1E'), 0.95)
SEG = 48
# profile (r, z) outside going up, over the rim, then inside going down
prof = [(0.0, 0.0), (POT_RB - 0.006, 0.0), (POT_RB, 0.006)]
for i in range(1, 9):
    t = i / 8
    prof.append((POT_RB + (POT_RT - POT_RB) * t ** 1.15, 0.006 + (POT_H - 0.012) * t))
prof += [(POT_RT + 0.006, POT_H - 0.004), (POT_RT + 0.006, POT_H + 0.004), (POT_RT - 0.002, POT_H + 0.006),
         (POT_RT - 0.008, POT_H), (POT_RT - 0.012, SOIL_Z)]
verts, faces = [], []
for (r, z) in prof:
    for k in range(SEG):
        a = 2 * math.pi * k / SEG
        verts.append((r * math.cos(a), r * math.sin(a), z))
for i in range(len(prof) - 1):
    for k in range(SEG):
        a, b = i * SEG + k, i * SEG + (k + 1) % SEG
        faces.append((a, b, b + SEG, a + SEG))
make_obj('pot', verts, faces, pot_mat)
# terracotta-ish band around the rim
bv, bf = [], []
for j, (r, z) in enumerate([(POT_RT + 0.0063, POT_H - 0.0035), (POT_RT + 0.0063, POT_H + 0.0035)]):
    for k in range(SEG):
        a = 2 * math.pi * k / SEG
        bv.append((r * math.cos(a), r * math.sin(a), z))
for k in range(SEG):
    bf.append((k, (k + 1) % SEG, (k + 1) % SEG + SEG, k + SEG))
make_obj('pot_band', bv, bf, band_mat)
# soil disc, slightly lumpy
sv, sf = [(0, 0, SOIL_Z + 0.004)], []
for ring in range(1, 5):
    r = (POT_RT - 0.012) * ring / 4
    for k in range(SEG):
        a = 2 * math.pi * k / SEG
        x, y = r * math.cos(a), r * math.sin(a)
        sv.append((x, y, SOIL_Z + 0.004 * (1 - ring / 4) + 0.003 * noise.noise(Vector((x * 60, y * 60, 0)))))
for k in range(SEG):
    sf.append((0, 1 + k, 1 + (k + 1) % SEG))
for ring in range(1, 4):
    o = 1 + (ring - 1) * SEG
    for k in range(SEG):
        sf.append((o + k, o + (k + 1) % SEG, o + SEG + (k + 1) % SEG, o + SEG + k))
make_obj('soil', sv, sf, soil_mat)

# ---------- vines ----------
leaf_mat = material('Pothos leaf', None, 0.55, vcol=True)
stem_mat = material('Pothos stem', srgb('#6E8F3A'), 0.6)

LEAF_GREENS = ['#2E6B2F', '#3A7D34', '#4A8F3C', '#3F7A3A', '#56A048']
NEW_GROWTH = '#8DBF4E'
GOLD = srgb('#E2D27A')


def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


leaf_v, leaf_f, leaf_c = [], [], []


def add_leaf(base, axis, normal, L, color, variegated, seed):
    """Heart-shaped leaf. axis = base->tip direction, normal = face direction."""
    axis = axis.normalized()
    side = normal.cross(axis).normalized()
    normal = axis.cross(side).normalized()
    R, C = 9, 4
    W = L * 0.72
    fold = 0.22 * W
    curl = 0.10 * L
    start = len(leaf_v)
    for i in range(R + 1):
        t = i / R
        h = 0.5 * W * math.sin(math.pi * (0.12 + 0.88 * t) ** 0.8)
        for j in range(-C, C + 1):
            s = j / C
            x = s * h
            y = t * L + 0.12 * L * (1 - abs(s)) * (1 - t) ** 3   # cordate notch at the base
            z = fold * abs(s) * (1 - t) * 0.6 + fold * abs(s) * 0.4 - curl * t * t
            p = base + side * x + axis * y + normal * z
            leaf_v.append(tuple(p))
            # color: per-leaf base, lighter midrib, darker margin, optional golden streaks
            c = color
            if abs(s) < 0.13 and t < 0.92:
                c = lerp(c, srgb('#A9C97A'), 0.55)
            elif abs(s) > 0.85:
                c = lerp(c, (0.0, 0.0, 0.0), 0.18)
            if variegated:
                n = noise.noise(Vector((s * 2.2 + seed, t * 6.5, seed * 0.3)))
                if n > 0.18:
                    c = lerp(c, GOLD, min(1.0, (n - 0.18) * 3.0))
            c = lerp(c, (0, 0, 0), 0.12 * (1 - t))  # a touch darker toward the stem
            leaf_c.append(c)
    W1 = 2 * C + 1
    for i in range(R):
        for j in range(2 * C):
            a = start + i * W1 + j
            leaf_f.append((a, a + 1, a + W1 + 1, a + W1))


stem_v, stem_f = [], []


def add_tube(points, radius):
    ring = 5
    start = len(stem_v)
    for i, p in enumerate(points):
        d = (points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]).normalized()
        u = d.orthogonal().normalized()
        v = d.cross(u)
        r = radius * (1 - 0.4 * i / len(points))
        for k in range(ring):
            a = 2 * math.pi * k / ring
            stem_v.append(tuple(p + (u * math.cos(a) + v * math.sin(a)) * r))
    for i in range(len(points) - 1):
        for k in range(ring):
            a, b = start + i * ring + k, start + i * ring + (k + 1) % ring
            stem_f.append((a, b, b + ring, a + ring))


def grow_vine(angle, length, lift, droop, trailing, crown=False):
    out = Vector((math.cos(angle), math.sin(angle), 0))
    r0 = random.uniform(0.05, 0.45 if crown else 0.75) * (POT_RT - 0.015)
    p = Vector((r0 * math.cos(angle), r0 * math.sin(angle), SOIL_Z + 0.004))
    d = (out * (1 - lift) + Vector((0, 0, lift))).normalized()
    pts = [p.copy()]
    step = 0.012
    n = int(length / step)
    for i in range(n):
        # gravity pulls the direction down; trailing vines only once they clear the stand edge
        horiz = math.hypot(p.x, p.y)
        g = droop if (not trailing or horiz > STAND_R + 0.03 or p.z > 0.12) else droop * 0.15
        if crown:
            g = droop * max(0.0, (i / n - 0.25) / 0.75)  # stand up first, arch over near the tip
        d = (d + Vector((0, 0, -g)) + out * (0.0 if crown else 0.02) + Vector((random.uniform(-1, 1), random.uniform(-1, 1), 0)) * 0.05).normalized()
        if trailing and horiz < STAND_R + 0.03 and p.z < 0.03:
            d = (d + out * 0.6).normalized()  # skim over the stand top instead of sinking into it
        if not crown and math.hypot(p.x, p.y) < POT_RT + 0.012 and p.z < POT_H + 0.01:
            d = (d + out * 0.8 + Vector((0, 0, 0.5))).normalized()  # climb out over the rim
        p = p + d * step
        pts.append(p.copy())
    add_tube(pts, 0.0028)
    # leaves alternate along the vine, getting smaller toward the tip
    spacing = random.uniform(3, 4)
    k = 1 if crown else 2
    flip = 1
    while k < len(pts) - 1:
        t = k / len(pts)
        sp = pts[k]
        sd = (pts[k + 1] - pts[k - 1]).normalized()
        side = sd.cross(Vector((0, 0, 1)))
        if side.length < 1e-3:
            side = out.cross(Vector((0, 0, 1)))
        side.normalize()
        side *= flip
        flip = -flip
        up = Vector((0, 0, 1))
        # leaves angle out sideways and a little down the vine; on hanging vines they face outward
        hanging = sd.z < -0.5
        axis = (side * 0.9 + sd * (0.45 if not hanging else 0.7) + Vector((0, 0, -0.25 if hanging else 0.15))).normalized()
        normal = (up * (0.35 if hanging else 0.9) + out * (0.9 if hanging else 0.35)).normalized()
        normal = (normal + Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * 0.25).normalized()
        L = ((0.1 if crown else 0.085) - 0.04 * t) * random.uniform(0.85, 1.15)
        tip = t > 0.85
        color = srgb(NEW_GROWTH) if tip and random.random() < 0.7 else srgb(random.choice(LEAF_GREENS))
        color = lerp(color, (0, 0, 0), random.uniform(0, 0.12))
        petiole = sp + side * 0.012 + Vector((0, 0, 0.004))
        add_tube([sp, (sp + petiole) / 2 + Vector((0, 0, 0.003)), petiole], 0.0012)
        add_leaf(petiole, axis, normal, L, color, random.random() < 0.55 and not tip, random.random() * 50)
        k += int(spacing * random.uniform(0.8, 1.25))


# upright/arching vines from the center, and trailing vines that spill over the stand
for i in range(14):
    a = 2 * math.pi * i / 14 + random.uniform(-0.25, 0.25)
    grow_vine(a, random.uniform(0.12, 0.3), random.uniform(0.6, 0.85), random.uniform(0.025, 0.045), False, crown=True)
# The plant stands in the room's corner (walls on its -X and -Z sides in the
# site's Y-up coords), so trailing vines only spill toward the open room.
# theta is the direction in the site's XZ plane; Blender's angle is -theta.
for theta, L in [(-8, 0.5), (12, 0.75), (32, 0.4), (47, 0.62), (63, 0.35), (80, 0.7), (98, 0.45)]:
    grow_vine(math.radians(-theta) + random.uniform(-0.1, 0.1), L, random.uniform(0.3, 0.45), random.uniform(0.05, 0.08), True)

make_obj('stems', stem_v, stem_f, stem_mat)
make_obj('leaves', leaf_v, leaf_f, leaf_mat, colors=leaf_c)
leaves = bpy.data.objects['leaves']
leaves.data.materials[0].use_backface_culling = False

tris = sum(len(o.data.polygons) * 2 for o in bpy.context.scene.objects if o.type == 'MESH')
print('RESULT approx tris', tris, 'leaves verts', len(leaf_v))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=True, export_vertex_color='MATERIAL')
