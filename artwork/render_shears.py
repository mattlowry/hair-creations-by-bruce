"""Build the salon hero in Blender. Run with blender -b -P render_shears.py -- OUTPUT_DIR.
The output contains the editable scene. Render frames 1–152 with Blender's -a option.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

out = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
out.mkdir(parents=True, exist_ok=True)
(out / "frames").mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
prefs = bpy.context.preferences.addons["cycles"].preferences
if sys.platform == "darwin":
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    if any(d.use for d in prefs.devices):
        scene.cycles.device = "GPU"

def material(name, rgb, metal=0, rough=.4):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    shader = m.node_tree.nodes.get("Principled BSDF")
    for key, value in [("Base Color", (*rgb, 1)), ("Metallic", metal), ("Roughness", rough)]:
        shader.inputs[key].default_value = value
    return m

steel = material("Satin Japanese steel", (.58, .62, .64), .94, .22)
bevel = material("Honed edges", (.85, .88, .9), .98, .12)
gold = material("Champagne brass", (.64, .34, .105), .92, .21)
dark = material("Gunmetal", (.055, .049, .045), .88, .23)
engraving = material("Etched lettering", (.048, .043, .039), .6, .38)
ground = material("Charcoal velvet", (.0055, .0038, .004), .05, .86)

def empty(name, parent=None):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.parent = parent
    return obj

def mesh(name, vertices, faces, mat, parent=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj

def tube(name, points, depth, mat, parent=None, closed=False):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 12
    data.bevel_depth = depth
    data.bevel_resolution = 4
    data.use_fill_caps = True
    sp = data.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for point, (x, y, z, r) in zip(sp.bezier_points, points):
        point.co = (x, y, z)
        point.handle_left_type = point.handle_right_type = "AUTO"
        point.radius = r
    sp.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent
    return obj

rig = empty("Bruce • cutting shears")
handles = []
for sign in (1, -1):
    upper = sign == 1
    arm = empty("Finger blade" if upper else "Thumb blade", rig)
    handles.append(arm)
    arm.location.z = .10 if upper else -.04
    # Three top rails describe the long convex grind and the polished cutting face.
    verts, faces = [], []
    for x, back, edge, height in [(-.42,.105,.085,.068), (-.2,.18,.16,.075),
            (.14,.20,.175,.085), (.5,.202,.164,.09), (1.38,.167,.12,.081),
            (2.4,.106,.069,.064), (3.18,.043,.022,.033), (3.37,.005,.003,.014)]:
        verts.extend([(x,sign*back,.04), (x,sign*(back*.53-edge*.47),height+.025),
                      (x,-sign*edge,.016), (x,-sign*edge,-.012), (x,sign*back,-.016)])
    for i in range(len(verts)//5-1):
        for j in range(5):
            a, b = i*5+j, i*5+(j+1)%5
            faces.append((a,b,b+5,a+5))
    faces.extend([(4,3,2,1,0),tuple(range(len(verts)-5,len(verts)))])
    if sign == -1:
        faces = [tuple(reversed(face)) for face in faces]
    blade = mesh("Convex ground blade", verts, faces, steel, arm)
    blade.data.materials.append(bevel)
    for poly in blade.data.polygons:
        if poly.index % 5 in (1,2):
            poly.material_index = 1
    mod = blade.modifiers.new("Polished arris", "BEVEL")
    mod.width, mod.segments = .016, 3
    blade.modifiers.new("Weighted face normals", "WEIGHTED_NORMAL")
    hx, hy = (-2.57, -.52) if upper else (-2.18, .59)
    tube("Forged shank", [(-.23,0,0,1.45), (-.62,-sign*.09,0,1.16),
          (-1.15,-sign*.19,.015,.82), (hx+.58,hy+sign*.14,.025,.91),
          (hx+.57,hy,.03,.82)], .115, steel, arm)
    ring = []
    for i in range(12):
        a = math.tau*i/12
        x, y = .61*math.cos(a), .415*math.sin(a)
        tilt = -.16 if upper else .45
        ring.append((hx+x*math.cos(tilt)-y*math.sin(tilt), hy+x*math.sin(tilt)+y*math.cos(tilt),
                     .045+.045*math.cos(a), 1+.19*math.cos(a)))
    tube("Sculpted finger rest", ring, .114, steel, arm, True)
    if upper:
        tube("Removable tang", [(hx-.505,hy-.17,.045,.76),(hx-.68,hy-.26,.075,.73),
             (hx-.88,hy-.45,.12,.54),(hx-1.02,hy-.47,.145,.73)], .095, steel, arm)

def disc(name, radius, depth, z, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=80, radius=radius, depth=depth)
    ob = bpy.context.object
    ob.name, ob.parent, ob.location = name, rig, (0,0,z)
    ob.data.materials.append(mat)
    mod = ob.modifiers.new("Rounded lip", "BEVEL")
    mod.width, mod.segments = .016, 3
    ob.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return ob

disc("Pivot barrel",.212,.22,.078,dark)
disc("Knurled brass tension dial",.178,.102,.205,gold)
disc("Dark inlaid boss",.115,.018,.258,dark)
def label(name, value, size, pos, mat, parent):
    data = bpy.data.curves.new(name, "FONT")
    data.body, data.size = value, size
    data.align_x, data.align_y = "CENTER", "CENTER"
    ob = bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    ob.parent, ob.location = parent,pos
    data.materials.append(mat)
label("Pivot monogram","B",.176,(0,0,.271),gold,rig)
label("Maker's signature","B R U C E",.112,(.91,.063,.107),engraving,handles[0])
for i in range(32):
    a = math.tau*i/32
    tube("Dial milling",[(r*math.cos(a),r*math.sin(a),.256,1) for r in (.144,.161)],.0035,dark,rig)

# The hair passes through the plane where the two honed edges meet. The
# stationary blade is the guide. Its edge sets both the hem and the cut time.
rng = random.Random(574)
section = empty("Elevated section • roots below the guide")
section.rotation_euler.z = math.radians(6)
rig.rotation_euler.z = section.rotation_euler.z
handles[0].location.z, handles[1].location.z = .036, 0

def ease(t):
    t = max(0.0, min(1.0, t))
    return t*t*(3-2*t)

def between(frame, first, last):
    return ease((frame-first)/(last-first))

def blade_angle(frame):
    # Slow through the last few degrees, when the contact travels to the tip.
    return 20 - 11.4*between(frame,64,85) - 9.8*between(frame,81,113)

def edge_y(x):
    guide = [(.5,.164),(1.38,.12),(2.4,.069),(3.18,.022)]
    for (x0,y0),(x1,y1) in zip(guide,guide[1:]):
        if x <= x1:
            return y0+(y1-y0)*(x-x0)/(x1-x0)
    return guide[-1][1]

def meeting_frame(x):
    angle = math.degrees(2*math.atan2(edge_y(x),x))
    lo,hi = 64,113
    for _ in range(18):
        mid = (lo+hi)/2
        if blade_angle(mid)>angle:
            lo = mid
        else:
            hi = mid
    return hi

hair_palette = []
for i in range(24):
    t = (i/23)**1.65
    m = material("Tonal chestnut %02d" % i,
                 (.021+.38*t,.007+.156*t,.003+.069*t),.09,.31+.04*rng.random())
    m.node_tree.nodes.get("Principled BSDF").inputs["Coat Weight"].default_value = .24
    hair_palette.append(m)

for i in range(610):
    # Neighbouring hairs share a wave; flyaways and small variations break up the lock.
    u = (i+rng.random())/610
    x = 1.16+1.69*u+.010*math.sin(u*math.tau*16)
    y = edge_y(x)
    z = .018+rng.uniform(-.003,.003)
    gauge = rng.uniform(.0027,.0053)
    hue = round(max(0,min(23,9+4.5*math.sin(u*23)+3.8*math.sin(u*41)+rng.gauss(0,4))))
    mat = hair_palette[hue]
    wave = .07*math.sin(12*u)+.055*math.cos(29*u)+rng.uniform(-.019,.019)
    tilt = -.10+.125*math.sin(16*u)+rng.uniform(-.045,.045)
    def fiber_point(h):
        sx = tilt*h + wave*math.sin(1.7*h) + .036*h*h
        sz = .30*h + (.09*math.sin(23*u)+.06*math.sin(51*u))*math.tanh(2*h) + .06*(math.sin(2*h+u*5)-math.sin(u*5))
        return (x+sx,y+h,z+sz,1)
    tube("Retained strand", [fiber_point(h) for h in (-5,-3.8,-2.5,-1.5,-.8,-.35,0)],
         gauge,mat,section)
    length = .42+.26*(1+math.sin(u*20))*.5 + rng.uniform(-.13,.22)
    if i%19 == 0:
        length += .19
    coords = []
    for frac,radius in [(0,1),(.23,.95),(.55,.82),(.82,.51),(1,.11)]:
        px,py,pz,_ = fiber_point(length*frac)
        coords.append((px-x,py-y,pz-z,radius))
    clipping = tube("Severed tip",coords,gauge,mat,section)
    # Center the rotation of every clipping at its point of contact.
    release = meeting_frame(x)
    # Neighbouring tips keep moving together briefly after the snip.
    lock = math.sin(16*u)+.38*math.sin(42*u)
    vx = .93+.35*lock+rng.uniform(-.10,.10)
    vy = .72+.15*lock+rng.uniform(-.055,.055)
    spin = -1.65+.80*lock+rng.uniform(-.32,.32)
    for dt in (0,2,5,9,15,22,32,46,60,78):
        t = dt/24
        clipping.location = (x+vx*t+.16*math.sin(t*3)*t,
                             y+vy*t-3.25*t*t, z+.46*t+.15*t*t)
        clipping.rotation_euler = (spin*.37*t, .22*math.sin(t*2), spin*t*t)
        clipping.keyframe_insert(data_path="location",frame=release+dt)
        clipping.keyframe_insert(data_path="rotation_euler",frame=release+dt)

bpy.ops.mesh.primitive_plane_add(size=28, location=(0,0,-2.1))
bpy.context.object.name = "Espresso studio backdrop"
bpy.context.object.data.materials.append(ground)

def aim(ob, pos):
    ob.rotation_euler = (Vector(pos)-ob.location).to_track_quat("-Z","Y").to_euler()
def softbox(name, pos, power, color, w, h):
    data = bpy.data.lights.new(name,"AREA")
    data.energy, data.shape, data.color, data.size, data.size_y = power,"RECTANGLE",color,w,h
    obj = bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location = pos
    aim(obj,(0,0,0))
    return obj

key = softbox("Long overhead silk",(-2.5,3.5,6.5),690,(1,.88,.76),7,.95)
softbox("Silver edge strip",(1,-4,4.4),530,(.83,.91,1),6,.72)
softbox("Copper kicker",(4,3,.9),340,(1,.59,.34),3,.72)
softbox("Handle rim",(-4,-1.4,1.8),150,(1,.94,.82),2,.52)
scene.world = bpy.data.worlds.new("Dark studio")
scene.world.use_nodes = True
scene.world.node_tree.nodes.get("Background").inputs[0].default_value = (.28,.26,.245,1)
scene.world.node_tree.nodes.get("Background").inputs[1].default_value = .24

# The introductory camera moves across the site's own salon photograph.
# Pack the plate so the editable scene has no external dependencies.
plate_file = Path(__file__).resolve().parents[1]/"assets/images/studio-craftsmanship.jpg"
image = bpy.data.images.load(str(plate_file))
image.pack()
w = 9.15
h = w * image.size[1] / image.size[0]
plate = mesh("Stylist elevating a section • photographic plate",
             [(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],
             [(0,1,2,3)], material("Salon plate",(1,1,1)))
plate.location.x = 32
uv = plate.data.uv_layers.new()
for loop,coord in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):
    loop.uv=coord
m = plate.data.materials[0]
nodes = m.node_tree.nodes
tex = nodes.new("ShaderNodeTexImage")
tex.image = image
emit = nodes.new("ShaderNodeEmission")
m.node_tree.links.new(tex.outputs["Color"],emit.inputs["Color"])
m.node_tree.links.new(emit.outputs[0],nodes.get("Material Output").inputs["Surface"])

def camera(name):
    bpy.ops.object.camera_add()
    ob = bpy.context.object
    ob.name = name
    ob.data.type = "ORTHO"
    return ob

intro, macro = camera("01 • Salon approach"),camera("02 • Follow the cutting edge")
macro.data.type = "PERSP"
macro.data.dof.use_dof = True
macro.data.dof.aperture_fstop = 1.4
scene.camera = intro
for name,frame,cam in [("Salon",1,intro),("Match cut to the blades",34,macro)]:
    marker = scene.timeline_markers.new(name,frame=frame)
    marker.camera = cam
for frame in range(1,34):
    t = (frame-1)/32
    intro.location = (31.87-.15*t,.02+.40*t,8)
    intro.rotation_euler = (0,0,0)
    intro.data.ortho_scale = 8.22-1.75*t
    intro.keyframe_insert(data_path="location",frame=frame)
    intro.data.keyframe_insert(data_path="ortho_scale",frame=frame)

scene.frame_start,scene.frame_end = 1,152
scene.render.fps = 24
for frame in range(34,153):
    push = between(frame,34,89)
    exit_cut = between(frame,111,143)
    # Withdraw the shears once the last fiber clears. The straight hem holds in view.
    rig.location = (-2.15*exit_cut,-.43*exit_cut,.05*exit_cut)
    rig.keyframe_insert(data_path="location",frame=frame)
    handles[0].rotation_euler.z = math.radians(blade_angle(frame) + 4*exit_cut)
    handles[0].keyframe_insert(data_path="rotation_euler",frame=frame)
    settle = between(frame,124,152)
    look = Vector((.18+1.43*push-.90*settle, .14+.17*push-.42*exit_cut,0))
    macro.location = look + Vector((-.34+.58*push,-2.1+.78*push,9.7))
    aim(macro,look)
    field_width = 8.25-4.77*push+2.24*settle
    distance = (macro.location-look).length
    macro.data.lens = macro.data.sensor_width*distance/field_width
    macro.data.dof.focus_distance = distance
    macro.data.dof.keyframe_insert(data_path="focus_distance",frame=frame)
    macro.keyframe_insert(data_path="location",frame=frame)
    macro.keyframe_insert(data_path="rotation_euler",frame=frame)
    macro.data.keyframe_insert(data_path="lens",frame=frame)
    key.location.x = -2.6+1.55*push
    aim(key,(.6,0,0))
    key.keyframe_insert(data_path="location",frame=frame)
    key.keyframe_insert(data_path="rotation_euler",frame=frame)
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.use_persistent_data = True
scene.render.resolution_x,scene.render.resolution_y = 1200,960
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.filepath = "//frames/shears-"
scene.frame_set(1)
bpy.ops.object.select_all(action="DESELECT")
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            view = area.spaces.active
            view.region_3d.view_perspective = "CAMERA"
            view.overlay.show_overlays = False
            view.shading.color_type = "MATERIAL"
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out / "Atelier Shears.blend"),compress=True)
