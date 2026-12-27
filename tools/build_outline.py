# 立体字用的轮廓：取自 Noto Serif SC 700
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import subprocess,os,tarfile
os.makedirs('/home/user/zw/dl/f',exist_ok=True)
for fam in('serif','sans'):
    for w in((500,700,900) if fam=='serif' else (500,)):
        o=f'/home/user/zw/dl/f/{fam}{w}.woff2'
        if not os.path.exists(o):
            with tarfile.open([f'/home/user/zw/dl/{x}' for x in os.listdir('/home/user/zw/dl') if x.startswith(f'fontsource-noto-{fam}-sc')][0]) as t:
                open(o,'wb').write(t.extractfile(f'package/files/noto-{fam}-sc-chinese-simplified-{w}-normal.woff2').read());open('/home/user/zw/site/OFL-Noto.txt','wb').write(t.extractfile('package/LICENSE').read())
f=TTFont('/home/user/zw/dl/f/serif700.woff2');gs=f.getGlyphSet();cm=f.getBestCmap();U=f['head'].unitsPerEm
chars='开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不是这那谁的手子头眼耳爸妈家人好爱和也回说天日月星云雨风山火花木树林草地白红黄绿蓝他她它们叫个见吗把给走跑跳坐站出进前后到牛马羊车船河过桥石路吃喝奶米饭瓜果桃苹蛋多少几四五六七八九十两双条棵朵片块本张支鸡鸭兔虫青蛙龙尾巴长左右边面中间旁方位往找拿放拉推动住起又再书包笔纸画写字读学同听问话答怎么哪呢可以汉造物'
out={}
for c in chars:
    pen=DecomposingRecordingPen(gs);gs[cm[ord(c)]].draw(pen);cs=[];cur=None
    for op,a in pen.value:
        if op=='moveTo':cur=['M',*a[0]];cs.append(cur)
        elif op=='lineTo':cur+=['L',*a[0]]
        elif op=='curveTo':cur+=['C',*[v for p in a for v in p]]
        elif op=='qCurveTo':
            p=list(a);
            for i in range(len(p)-1):
                q=p[i];e=p[i+1] if i==len(p)-2 else ((p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);cur+=['Q',*q,*e]
    out[c]=[[x if isinstance(x,str) else round(x*1000/U) for x in k] for k in cs]
open('/home/user/zw/site/data/outline.js','w').write('// 字形轮廓取自 Noto Serif SC（SIL Open Font License 1.1）\nexport default '+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n');print(len(out),os.path.getsize('/home/user/zw/site/data/outline.js'),U)
