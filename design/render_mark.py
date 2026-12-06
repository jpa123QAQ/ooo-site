"""Render the studio-lit oOo mark offline. Optional tooling: NumPy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / 'public' / 'assets'
W, H = 2160, 1200
grid_y, grid_x = np.mgrid[0:H, 0:W].astype('float32')
pixels_per_unit = 409.5
world_x = (grid_x - W / 2) / pixels_per_unit
world_y = (H / 2 - grid_y) / pixels_per_unit

def rotation(x, y, z):
    a, b, c = np.deg2rad([x, y, z])
    rx = [[1,0,0], [0,np.cos(a),-np.sin(a)], [0,np.sin(a),np.cos(a)]]
    ry = [[np.cos(b),0,np.sin(b)], [0,1,0], [-np.sin(b),0,np.cos(b)]]
    rz = [[np.cos(c),-np.sin(c),0], [np.sin(c),np.cos(c),0], [0,0,1]]
    return np.array(rz) @ np.array(ry) @ np.array(rx)

def smooth(lo, hi, x):
    t = np.clip((x-lo)/(hi-lo), 0, 1)
    return t*t*(3-2*t)

def render():
    zbuffer = np.full((H,W), -99.,dtype='float32')
    canvas = np.zeros((H,W,4), dtype='uint8')
    rings = [(-1.42,-.25,.35,.56,.118,(22,-35,-15)), (.02,.13,0,1.02,.163,(24,-30,-15)), (1.46,-.34,.16,.6,.117,(18,-35,-15))]
    for cx,cy,cz,radius,tube,angles in rings:
        rot = rotation(*angles).astype('float32')
        box = (np.abs(world_x-cx) < radius+tube+.02) & (np.abs(world_y-cy)<radius+tube+.02)
        px,py=world_x[box]-cx,world_y[box]-cy
        pz=np.full_like(px, 1.6)
        def local(col):
            return px*rot[0,col]+py*rot[1,col]+pz*rot[2,col]
        for _ in range(99):
            a,b,c = local(0),local(1),local(2)
            distance = np.hypot(np.hypot(a,b)-radius,c)-tube
            pz -= np.clip(distance,0,.25)
        edge = np.hypot(a,b)
        normals = np.stack([a*(1-radius/np.maximum(edge,.001)), b*(1-radius/np.maximum(edge,.001)), c],axis=1)
        normals /= np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),.0001)
        nx,ny,nz=(normals@rot.T).T
        # Studio strip lights reflected in polished, finely machined metal.
        u,v,w=2*nx*nz,2*ny*nz,2*nz*nz-1
        sky = .18+.38*smooth(-.18,.45,v)+.24*smooth(.54,.67,v)
        dark = .8*(smooth(-.45,-.40,v)-smooth(-.20,-.08,v))
        band = np.exp(-((v-.18*u-.12)/.105)**2)*.48
        side = np.exp(-((u+.64)/.12)**2)*(.22+.15*w)
        fresnel = (1-np.clip(nz,0,1))**3
        sheen = np.clip(sky-dark*.33+band+side+fresnel*.42,.055,1)
        grain = np.sin(np.arctan2(c,edge-radius)*295)*.01
        rgb=np.stack([sheen*.90+.030+grain,sheen*.945+.041+grain,sheen+.067+grain],axis=1)
        valid=(np.abs(distance)<.0012)&(pz+cz>zbuffer[box])
        patch=canvas[box]
        patch[valid,:3]=np.uint8(np.clip(rgb[valid],0,1)*255)
        patch[valid,3]=255
        canvas[box]=patch
        zbuffer[box]=np.where(valid,pz+cz,zbuffer[box])
    return Image.fromarray(canvas)

if __name__ == '__main__':
    render_image=render()
    for width in [480,960,1440]:
        render_image.resize((width,round(H*width/W)),Image.Resampling.LANCZOS).save(OUT/f'echo-{width}.webp',quality=91,method=6)
    # The social card uses the same original mark as the homepage.
    card=Image.new('RGB',(1200,630),'#0b1018')
    draw=ImageDraw.Draw(card)
    for offset in range(3):
        draw.ellipse((530-offset*38,93-offset*12,1182+offset*38,530+offset*12),outline='#253041',width=1)
    item=render_image.resize((700,389),Image.Resampling.LANCZOS)
    card.paste(item,(505,110),item)
    font=ImageFont.truetype('arial.ttf',92)
    draw.text((64,205),'oOo',font=font,fill='#eff3f9')
    draw.text((67,326),'Echo of Time',font=ImageFont.truetype('arial.ttf',41),fill='#c3cedd')
    card.save(OUT/'share.png',optimize=True)
    mark = Image.new('RGBA',(256,256))
    draw = ImageDraw.Draw(mark)
    draw.rounded_rectangle((1,1,254,254),radius=49,fill='#141b27')
    for bounds in [(37,116,96,175),(87,83,169,165),(160,116,219,175)]:
        draw.ellipse(bounds,outline='#f2f5fb',width=9)
    mark.save(OUT/'favicon.ico', sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])

