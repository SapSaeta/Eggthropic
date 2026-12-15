"""Rebuild the orthographic carton layers with Blender 4.3.
blender -b -t 6 -P scripts/cartons.py -- 6 12 24 32 white brown
Convert the transparent PNGs from /tmp to public/cartons/*.webp (quality 88).
All dimensions are given in units of one egg pocket.
"""
import bpy
import sys
import math as m
from mathutils import Vector

def mesh(name, verts, faces, mat, thickness=0, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    if thickness:
        mod = obj.modifiers.new("Pulp", "SOLIDIFY")
        mod.thickness = thickness
        mod.offset = 0
    if bevel:
        mod = obj.modifiers.new("Lip", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        mod.use_clamp_overlap = False
        mod.angle_limit = .62
    for p in data.polygons:
        p.use_smooth = True

def material(color, rough=.67):
    mat = bpy.data.materials.new("Material")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color,1)
    shader.inputs["Roughness"].default_value = rough
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 110
    noise.inputs["Detail"].default_value = 3
    coords = nodes.new("ShaderNodeTexCoord")
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .45 if rough > .6 else .14
    bump.inputs["Distance"].default_value = .008
    link = mat.node_tree.links.new
    link(coords.outputs['Object'],noise.inputs['Vector'])
    link(noise.outputs["Fac"],bump.inputs["Height"])
    link(bump.outputs["Normal"],shader.inputs["Normal"])
    return mat

def light(x,y,z,energy,size):
    bpy.ops.object.light_add(type='AREA',location=(x,y,z))
    obj = bpy.context.object
    obj.data.energy = energy
    obj.data.shape = 'DISK'
    obj.data.size = size
    obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()

def stage(name,w,h,center,sin,px):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.world = bpy.data.worlds.new("Studio")
    s.world.color = (.085,.075,.097)
    s.render.engine = 'CYCLES'
    s.cycles.samples = 36
    s.cycles.max_bounces = 3
    s.cycles.use_denoising = False
    s.render.film_transparent = True
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - High Contrast'
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = max(w,h)
    cos = m.sqrt(1-sin*sin)
    cam.location = (0,-10*cos+center*sin,10*sin+center*cos)
    cam.rotation_euler = (m.acos(sin),0,0)
    s.camera = cam
    s.render.resolution_x = round(px*w)
    s.render.resolution_y = round(px*h)
    s.render.resolution_percentage = 100
    s.render.filepath = "/tmp/carton-"+name+".png"

def smooth(x):
    t = min(1,max(0,x))
    return t*t*(3-2*t)

def carton(name):
    cols,rows = {"6":(3,2),"12":(6,2),"24":(6,4),"32":(8,4)}[name]
    stage(name,cols+.36,rows*.68+1.68,.54,.68,264 if cols==3 else 186)
    light(-4,-3,6,560,4)
    light(4,-2,4,118,3)
    light(2,4,5,370,3)
    pulp = material((.415,.195,.725))
    verts,faces = [],[]
    n = 48
    nx,ny = cols*n+10, rows*n+10
    for j in range(ny+1):
        for i in range(nx+1):
            x,y = (i-nx/2)/n,(j-ny/2)/n
            dx,dy = abs(x)-cols/2,abs(y)-rows/2
            # Rounded outside corners
            a,b = max(0,dx+.14),max(0,dy+.14)
            if a*b:
                f = 1-max(a,b)/m.hypot(a,b)
                x -= m.copysign(f*a,x)
                y -= m.copysign(f*b,y)
            u,v = abs((x+cols/2)%1-.5),abs((y+rows/2)%1-.5)
            d = (u**2.5+v**2.5)**.4
            edge = max(dx,dy)
            z = -.54+.55*smooth((d-.254)/.27)
            z += .36*smooth((d-.475)/.174) * (1-smooth((edge+.25)/.25))
            z += .056*smooth((edge+.018)/.071)
            verts.append((x,y,z))
            k = len(verts)-1
            if i*j:
                faces.append((k-nx-2,k-nx-1,k,k-1))
    mesh("Mould",verts,faces,pulp,.043,.012)
    # Nested rounded rectangular loops form a shallow open lid with index tab.
    verts,faces = [],[]
    for margin,depth in [(0,0),(.055,0),(.115,.12),(.152,.136)]:
        w = cols/2+.088-margin
        h = .52-margin
        r = .19-margin*.64
        points = []
        for j in range(4):
            for i in range(17):
                theta = (j+i/16)*m.pi/2
                x = (w-r)*(1 if j in (0,3) else -1)+r*m.cos(theta)
                z = (h-r)*(1 if j<2 else -1)+r*m.sin(theta)+.5
                points.append((x,z))
            if j==0:
                for i in range(65):
                    x = (w-r)*(1-(i+1)/33)
                    z = h+.5+.166*(1-smooth((x+cols*.19)/.19))
                    points.append((x,z))
        size = len(points)
        for i,(x,z) in enumerate(points):
            if 17+65<=i<34+65:
                z += .166*smooth((z-.62)/.13)
            k = len(verts)
            verts.append((x,rows/2+.095+z*.32+depth,z))
            if margin:
                end = k+1 if i+1<size else k+1-size
                faces.append((k-size,end-size,end,k))
    faces.append(tuple(range(len(verts)-size,len(verts))))
    mesh("Folder lid",verts,faces,pulp,.046,.014)

def egg(name):
    stage(name,1,1.3,0,0,410)
    light(-2,-2.5,3,343,2.4)
    light(3,1,2,185,2)
    light(1,-2,-2,9,3)
    brown = name=='brown'
    mat = material((.47,.148,.037) if brown else (.91,.844,.77),.34 if brown else .56)
    verts,faces=[],[]
    for j in range(81):
        a = m.pi*j/80
        r = .469*m.sin(a)*(1+.184*m.cos(a))
        for i in range(96):
            b = i*m.tau/96
            verts.append((r*m.cos(b),r*m.sin(b),-.63*m.cos(a)))
            if j:
                k = len(verts)-1
                end = k+1 if i<95 else k-95
                faces.append((k-96,end-96,end,k))
    mesh("Egg",verts,faces,mat)

for name in sys.argv[sys.argv.index('--')+1:]:
    (carton if name.isnumeric() else egg)(name)
    bpy.ops.render.render(write_still=True)
