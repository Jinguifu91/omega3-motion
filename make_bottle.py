# Cut the real bottle out of a white-background product photo -> assets/bottle.png
# usage: python3 make_bottle.py SRC.jpg X Y W H   (crop box around the bottle only, in source pixels)
import sys; from PIL import Image, ImageFilter; import numpy as np
src,x,y,w,h=sys.argv[1],*map(int,sys.argv[2:6])
im=Image.open(src).convert('RGB').crop((x,y,x+w,y+h)); a=np.asarray(im).astype(int)
white=(a.min(axis=2)>232)&((a.max(axis=2)-a.min(axis=2))<18)
# flood-fill background from the crop border so white parts INSIDE the bottle stay opaque
from collections import deque
H,W=white.shape; bg=np.zeros_like(white); q=deque()
for i in range(H):
    for j in (0,W-1):
        if white[i,j]: bg[i,j]=1;q.append((i,j))
for j in range(W):
    for i in (0,H-1):
        if white[i,j] and not bg[i,j]: bg[i,j]=1;q.append((i,j))
while q:
    i,j=q.popleft()
    for di,dj in ((1,0),(-1,0),(0,1),(0,-1)):
        ni,nj=i+di,j+dj
        if 0<=ni<H and 0<=nj<W and white[ni,nj] and not bg[ni,nj]: bg[ni,nj]=1;q.append((ni,nj))
alpha=Image.fromarray(((1-bg)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
out=im.convert('RGBA'); out.putalpha(alpha); out=out.crop(out.getbbox()); out.save('assets/bottle.png'); print('saved assets/bottle.png',out.size)
