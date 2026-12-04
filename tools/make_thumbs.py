#!/usr/bin/env python3
"""Make small portrait thumbnails (img/t/<name>.webp) for avatars and tiles.
Run after adding images:  python3 tools/make_thumbs.py"""
import os
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=os.path.join(ROOT,"img"); out=os.path.join(src,"t"); os.makedirs(out,exist_ok=True)
names=[]
for f in sorted(os.listdir(src)):
    if not f.lower().endswith((".jpg",".jpeg",".png",".webp")): continue
    base=os.path.splitext(f)[0]; dst=os.path.join(out,base+".webp")
    if not os.path.exists(dst) or os.path.getmtime(dst)<os.path.getmtime(os.path.join(src,f)):
        im=Image.open(os.path.join(src,f)).convert("RGB")
        w=320; h=round(im.height*w/im.width) if im.width>w else im.height
        if im.width>w: im=im.resize((w,h),Image.LANCZOS)
        im.save(dst,"WEBP",quality=72,method=6)
    names.append(f)
open(os.path.join(out,"list.txt"),"w").write("\n".join(names)+"\n")
print(len(names),"thumbs")
