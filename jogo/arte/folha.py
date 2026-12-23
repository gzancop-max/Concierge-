import sys,glob,json,os
from PIL import Image,ImageDraw
pre=sys.argv[1]; out=sys.argv[2]; T=int(sys.argv[3]) if len(sys.argv)>3 else 330; C=int(sys.argv[4]) if len(sys.argv)>4 else 6
fs=sorted(f for p in pre.split(',') for f in glob.glob(f'render/{p}*.png'))
im=Image.new('RGB',(C*T,((len(fs)-1)//C+1)*T),(28,52,54)); d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGBA'); a.thumbnail((T,T)); x,y=(i%C)*T,(i//C)*T; im.paste(a,(x,y),a); n=os.path.basename(f)[4:-4]; d.text((x+4,y+4),n,(255,220,120))
    if n.count('_')>=1:
        o,v=n.split('_',1); j=f'render/marcas_{o}.json'
        if os.path.exists(j) and '--m' in sys.argv:
            for m,(px,py) in json.load(open(j)).get(v,{}).items(): d.ellipse((x+px*T-6,y+py*T-6,x+px*T+6,y+py*T+6),outline=(0,255,255),width=2)
im.save(out,quality=88)
