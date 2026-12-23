import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f'/home/user/zw/shots/{n}.png').convert('RGB') for n in sys.argv[4:]]
H=int(w*.75); ims=[i.resize((max(1,int(i.width*min(w/i.width,H/i.height))),int(i.height*min(w/i.width,H/i.height)))) for i in ims]; h=max(i.height for i in ims); r=-(-len(ims)//cols); s=Image.new('RGB',(w*cols,h*r),'#888')
for k,i in enumerate(ims): s.paste(i,((k%cols)*w,(k//cols)*h))
s.save(out,quality=86)
