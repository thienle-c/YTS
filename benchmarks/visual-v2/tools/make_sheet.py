"""Assemble labelled review sheets from lossless renders, leaving the art unobstructed."""
from pathlib import Path
import json
import sys
from PIL import Image, ImageDraw, ImageFont, ImageStat

base = Path(sys.argv[1])
if (base / "manifest.json").exists() and json.loads((base / "manifest.json").read_text()).get("outputs"):
    raise SystemExit("Baseline already sealed")
rtx = (base / "render.json").exists()
meta = json.loads((base / ("render.json" if rtx else "manifest.json")).read_text())
stills = base / "stills"
out = base / "out"
font_dir = Path("C:/Windows/Fonts")
dark, paper, accent = "#121d2b", "#e8eff1", "#f2bc63"


def font(size: int, bold: bool = False):
    face = font_dir / ("arialbd.ttf" if bold else "arial.ttf")
    return ImageFont.truetype(str(face), size) if face.exists() else ImageFont.load_default(size=size)


def picture(key):
    return stills / (f"f{key:04}.png" if isinstance(key, int) else key + ".png")


def sheet(file, title, rows, width, height, poses=False):
    cols = max(len(keys) for _, keys in rows)
    pad, header = 16, 108
    stride = height + 94
    target = Image.new("RGB", (pad + cols*(width+pad), header+stride*len(rows)), dark)
    pen = ImageDraw.Draw(target)
    pen.text((pad, 12), title, font=font(40, True), fill=paper)
    pen.text((pad, 66), "MINUTE TWIST    /    VISUAL ENGINE     +     V1.1     /     " + ("RTX 3060" if rtx else "PREVIEW"), font=font(18, True), fill=accent)
    for r, (name, keys) in enumerate(rows):
        y = header + r*stride
        pen.text((pad, y), name, font=font(25, True), fill=paper)
        for j, (key, label) in enumerate(keys):
            x = pad + j*(width+pad)
            with Image.open(picture(key)) as im:
                im = im.resize((width, height), Image.Resampling.LANCZOS)
                if poses:
                    pen.rectangle((x,y+37,x+width-1,y+36+height),fill="#f1e8d8")
                    target.paste(im, (x,y+37), im)
                else:
                    target.paste(im, (x,y+37))
            pen.text((x, y+height+45), label, font=font(21, True), fill=accent)
    target.save(out / (file+".jpg"), quality=95, subsampling=0)


def row(name, frames):
    return name, [(f, f"F {f:03}") for f in frames]


if len(meta["frames"]) != 54 or meta["errors"]:
    raise ValueError("Incomplete render")
for f in meta["frames"]:
    for ext in (".png",".jpg"):
        with Image.open(picture(f).with_suffix(ext)) as im:
            gray = ImageStat.Stat(im.convert("L"))
            if im.size != (1080,1920) or gray.mean[0] < 4 or gray.stddev[0] < 2:
                raise ValueError(f"Invalid frame {f}")
sheet("contact_sheet", "01    /    Shot overview", [
    row(f"{i+1:02}    {s['name']}", [60*i+t for t in meta["config"]["offsets"]])
    for i,s in enumerate(meta["shots"])], 360, 640)
labels = ["Neutral","Happy","Angry","Shocked","Confused","Blink","Walk","Run","Reach","Hold"]
sheet("character_sheet", "02    /    Cast and pose library", [
    (c["name"], [(f"pose{i*10+j}",labels[j]) for j in range(10)])
    for i,c in enumerate(meta["config"]["cast"])], 252,420,True)
sheet("lighting_comparison","03    /    Light study", [
    ("Hero    /    fixed pose and lens    /    F 030",
     [(30,"DAY"),("golden","GOLDEN"),("twist","TWIST"),("mono","MONO   /   episode preset")])],540,960)
sheet("motion_sheet", "04    /    Action timing", [
    row("05    Run cycle",[240,255,270,285,299]),
    row("06    Impact at F 325",[322,325,327,332,345]),
    row("09    Prop interaction",[480,495,510,525,539])],432,768)
print("Verified 54 JPEG + 54 PNG, dimensions and luminance. Created four review sheets.")
