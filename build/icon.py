from PIL import Image, ImageDraw
import math
N=1024
img=Image.new('RGB',(N,N)); px=img.load()
for y in range(N):
    for x in range(N):
        t=(x*0.35+y*0.65)/N
        c0=(255,184,64); c1=(255,106,0); c2=(214,40,57)
        if t<.55: u=t/.55; c=tuple(int(c0[i]+(c1[i]-c0[i])*u) for i in range(3))
        else: u=(t-.55)/.45; c=tuple(int(c1[i]+(c2[i]-c1[i])*u) for i in range(3))
        px[x,y]=c
S=4; M=N*S//2; big=Image.new('RGBA',(M,M),(0,0,0,0)); d=ImageDraw.Draw(big); cx=cy=M//2
R=int(M*0.33); w=int(M*0.035); W=(255,255,255,255)
d.ellipse([cx-R,cy-R,cx+R,cy+R],outline=W,width=w)
r2=int(R*0.30); d.ellipse([cx-r2,cy-r2,cx+r2,cy+r2],outline=W,width=w)
r3=int(R*0.10); d.ellipse([cx-r3,cy-r3,cx+r3,cy+r3],fill=W)
for k in range(8):
    a=k*math.pi/4
    d.line([cx+r2*math.cos(a),cy+r2*math.sin(a),cx+R*math.cos(a),cy+R*math.sin(a)],fill=W,width=int(w*0.8))
    kx,ky=cx+(R+w*0.2)*math.cos(a+math.pi/8),cy+(R+w*0.2)*math.sin(a+math.pi/8); kr=int(w*0.9)
    d.ellipse([kx-kr,ky-kr,kx+kr,ky+kr],fill=W)
big=big.resize((N,N),Image.LANCZOS); img.paste(big,(0,0),big)
for s in (180,192,512): img.resize((s,s),Image.LANCZOS).save(f'/home/claude/app/icons/icon-{s}.png')
