"""Label without cropping. Overlays use the measured camera and billboard pose."""
from final_metrics import rc, old
import json, math
from PIL import Image, ImageDraw, ImageFont
import numpy as np
out=rc/"out"
locked,cin=rc/"locked",rc/"cinematic"
gold="#ffca68"
mint="#80e3d1"
night="#18192d"


def font(n):
    return ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf",n)


def still(root,i):
    png=root/f"stills/f{i:04}.png"
    return png if png.exists() else root/f"frames/f{i:04}.jpg"


def grid(name,title,tiles,columns=4,w=360):
    h=w*16//9
    tileh=h+60
    im=Image.new("RGB",(40+(w+14)*columns,110+tileh*math.ceil(len(tiles)/columns)),night)
    draw=ImageDraw.Draw(im)
    draw.text((24,28),"MINUTE TWIST    /    "+title,fill=gold,font=font(30))
    for i,(label,path) in enumerate(tiles):
        x=24+i%columns*(w+14)
        y=96+i//columns*tileh
        with Image.open(path) as pic:
            im.paste(pic.convert("RGB").resize((w,h),Image.Resampling.LANCZOS),(x,y))
        draw.text((x,y+h+10),label,fill=mint if i%2 else "white",font=font(19))
    im.save(out/(name+".jpg"),quality=96,subsampling=0)


def diagnostics():
    data=json.loads((cin/"out/diagnostics.json").read_text())
    tiles=[]
    for f in [30,210,270,332,450,*range(480,540)]:
        row=data[f]
        im=Image.open(still(cin,f)).convert("RGB")
        draw=ImageDraw.Draw(im)
        for y in (1276,1410):
            draw.rectangle((102,y-59,978,y+59),outline=gold,width=4)
        for face in row["view"]:
            draw.rectangle(face["box"],outline="red" if face["clip"] else mint,width=6)
        mat=np.reshape(row["camera"],(4,4),order="F")
        proj=np.reshape(row["projection"],(4,4),order="F")@np.linalg.inv(mat)
        x,y,z=row["actor"]
        theta=row.get("yaw",math.atan2(mat[0,3]-x,mat[2,3]-z))
        def project(v):
            q=proj@[*v,1]
            return (540*(1+q[0]/q[3]),960*(1-q[1]/q[3]))
        def point(p):
            u=(p[0]-300)*.00225
            return project((x+u*math.cos(theta),y+(975-p[1])*.00225,z-u*math.sin(theta)))
        for chain in row.get("chains",[]):
            points=list(map(project,chain))
            draw.line(points,fill=mint,width=6)
            for u,v in points:draw.ellipse((u-8,v-8,u+8,v+8),fill=gold)
        arms=[] if row.get("chains") else row["rig"]["arms"]
        for chain in [*row["rig"]["legs"],*arms,row["rig"]["spine"]]:
            pts=list(map(point,chain))
            draw.line(pts,fill="#ff4881",width=6)
            for a,b in pts:
                draw.ellipse((a-9,b-9,a+9,b+9),fill="white",outline="#261535",width=3)
        for foot in row["rig"]["feet"]:
            a,b=point(foot["target"])
            draw.ellipse((a-15,b-15,a+15,b+15),outline=mint if foot["contact"] else gold,width=5)
        if row.get("anchor"):
            a,b=project(row["anchor"]["point"])
            draw.ellipse((a-20,b-20,a+20,b+20),outline=gold,width=5)
        if row.get("anchor"):
            a,b=point(row["rig"]["arms"][1][2])
            draw.ellipse((a-5,b-5,a+5,b+5),fill="red")
        draw.rectangle((20,15,1060,151),fill=night)
        draw.text((40,26),f'F{f:03}  /  focus {row["focus"]:.2f} m     camera path X,Z',fill=mint,font=font(28))
        start=f//60*60
        path=np.array([[v["camera"][12],v["camera"][14]] for v in data[start:start+60]])
        path=(path-path.min(0))/(np.ptp(path,axis=0)+.00001)*[870,56]+[85,77]
        draw.line(list(map(tuple,path)),fill="white",width=4)
        a,b=path[f%60]
        draw.ellipse((a-9,b-9,a+9,b+9),fill=gold)
        file=out/f"overlay_{f}.jpg"
        if f in (30,210,270,332,450,510,525,539):im.save(file.with_suffix(".png"))
        im.save(file,quality=96)
        if f>=480 and f!=525:continue
        tiles.append((f"F{f}   /   IK + framing",file))
    grid("camera_diagnostic","JOINTS    /    TARGETS    /    SAFE AREA",tiles,3,450)


def chart():
    a,b,c=[json.loads((p/"metrics.json").read_text()) for p in (old,locked,cin)]
    im=Image.new("RGB",(1590,1110),night)
    draw=ImageDraw.Draw(im)
    draw.text((50,40),"MINUTE TWIST     /     RENDER TIME PER SHOT",fill=gold,font=font(42))
    draw.text((50,110),"Seconds   /   RTX 3060 Laptop   /   60 frames per shot   /   shorter is faster",font=font(24))
    for j,(label,col,m) in enumerate(zip(["V1","FINAL Locked","FINAL Cinematic"],[gold,mint,"#ad9afe"],[a,b,c])):
        draw.text((60+j*505,178),f'{label}    {m["total"]["wallMs"]/1000:.3f} s',font=font(30),fill=col)
        for i,r in enumerate(m["shots"]):
            x=390
            y=263+i*81+j*19
            if j==0:
                draw.text((55,y+10),f'{i+1:02}  '+r["name"],font=font(23))
            v=r["wallMs"]/1000
            draw.rectangle((x,y,x+v*15,y+11),fill=col)
            draw.text((1230+j*110,y-j*19+9),f'{v:.2f}',font=font(24),fill=col)
    im.save(out/"performance_comparison.png")


def main():
    def pairs(name,title,ids,sets):
        grid(name,title,[(f"{label}   /   F{f:03}",still(p,f)) for f in ids for label,p in sets])
    v=[("V1",old),("FINAL LOCKED",locked)]
    pairs("before_after_all_shots","LOCKED CAMERA    /    10 SHOTS",[30,90,150,210,270,325,390,450,525,570],v)
    pairs("motion_comparison","STRIDE AND REACTION",[245,255,270,285,322,325,332,345],v)
    pairs("interaction_comparison","GRIP AND LIFT",[490,510,525,539],v)
    pairs("environment_comparison","ATMOSPHERE",[90,150,450,570],v)
    pairs("crowd_comparison","30 ACTORS",[360,375,390,419],v)
    pairs("camera_comparison","FRAMING",[0,59,90,150,210,390,450,525],[("LOCKED",locked),("CINEMATIC",cin)])
    pairs("eye_contact","DIALOGUE",[180,195,210,225],v)
    p=rc/"runtime/sample/out"
    grid("lighting_comparison","FIXED POSE   /   F030",[(k+"   /   "+light.upper(),p/(k+light+".jpg")) for k in "ABC" for light in ["day","golden","twist","mono"]])
    grid("directional_lighting","KEY DIRECTION",[(str(k)+" degrees",p/f"az{k}.jpg") for k in [20,90,160]],3)
    grid("lighting_all","V1 vs FINAL",[(f"{label}   /   F{f:03}",file) for f in [30,90,150,210,270,325,390,450,510,570] for label,file in [("V1",still(old,f)),("B",still(locked,f))]])
    grid("contact_sheet","CINEMATIC",[(f"F{f}",still(cin,f)) for f in [0,30,90,150,210,255,270,285,322,325,327,332,345,390,450,510,525,539,570,599]],5)
    grid("mobile_preview","MOBILE",[(f"F{f}",still(cin,f)) for f in [30,90,150,210,270,325,390,450,525,570]],5)
    grid("profiles","BALANCED / QUALITY",[(f"{label} / F{f}",still(src,f)) for f in [30,150,390,525] for label,src in [("Balanced",cin),("Quality",rc/"quality")]])
    grid("directions","RIGHT / TOP / LEFT / BACK",[(str(a),p/f"az{a}.jpg") for a in [20,90,160,270]])
    pairs("rc4_vs_final","RC4 / FINAL    LOCKED",[270,325,390,525],[("RC4",rc.parent/"rc4/locked"),("FINAL",locked)])
    grid("prop_frames","BOTH HANDS / F480-539",[(str(f),still(cin,f)) for f in range(480,540)],10,216)
    chart()
    diagnostics()
    for item in ["contact_sheet","before_after_all_shots","character_comparison","character_turnaround","expression_library","lighting_comparison","motion_comparison","crowd_comparison","interaction_comparison","mobile_preview","camera_diagnostic","profiles","directions","variants"]:
        name={"motion_comparison":"motion_sheet","interaction_comparison":"prop_interaction"}.get(item,item)
        Image.open(out/(item+".jpg")).save(out/(name+"_final.webp"),quality=95)
    for name in ["rc4_vs_final","profiles","camera_diagnostic","lighting_comparison","character_turnaround","interaction_comparison","performance_comparison","before_after_all_shots"]:
        im=Image.open(out/(name+(".png" if name.startswith("performance") else ".jpg")))
        im.thumbnail((900,860) if name in ("rc4_vs_final","profiles","camera_diagnostic") else (800,850))
        im.save(out/(name+"_review.png"))


if __name__=="__main__":
    main()
