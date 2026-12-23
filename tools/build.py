# 把 site/ 整理成可以直接放到任何静态网站的 dist/：去掉测试页，写图标、清单、许可和离线文件表
import os,shutil,json,hashlib,subprocess,glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
R='/home/user/zw/';S=R+'site/';D=R+'dist/'
f=TTFont(S+'fonts/song-700.woff2');gs=f.getGlyphSet();n=f.getBestCmap()[ord('字')];p=SVGPathPen(gs);gs[n].draw(p);U=f['head'].unitsPerEm;k=360/U
open(S+'icon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="56" fill="#a74428"/><rect x="30" y="30" width="452" height="452" rx="34" fill="none" stroke="#fff6df" stroke-width="9"/><path transform="translate(76 {76+360*.88:.0f}) scale({k:.4f} -{k:.4f})" fill="#fff6df" d="{p.getCommands()}"/></svg>')
json.dump({"name":"汉字造物书","short_name":"造物书","lang":"zh-Hans","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#f7f4ea","theme_color":"#f7f4ea","icons":[{"src":"icon.svg","sizes":"any","type":"image/svg+xml","purpose":"any"},{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"}]},open(S+'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
ofl=open(S+'OFL-Noto.txt',encoding='utf8').read() if os.path.exists(S+'OFL-Noto.txt') else ''
kai=open('/home/user/dl/OFL.txt',encoding='utf8').read()
mit=open(R+'node_modules/three/LICENSE',encoding='utf8').read()
if ofl: open(S+'LICENSES.txt','w').write('这里用到的开源作品\n\n1. three.js（立体画面）　MIT\n'+mit+'\n\n2. Noto Serif SC 思源宋体（题名和字卡，只留了用到的字）　SIL Open Font License 1.1\n'+ofl+'\n\n3. LXGW WenKai 霞鹜文楷（换一种字体时用，只留了用到的字）　SIL Open Font License 1.1\n'+kai+'\n\n4. @hanzikite/pinyin-mp3（单音节真人录音）　The Unlicense，公有领域\nhttps://www.npmjs.com/package/@hanzikite/pinyin-mp3\n\n5. matcha-icefall-zh-en 与 vocos-16khz-univ（词句和旁白的合成声音）　Apache License 2.0\nhttps://github.com/k2-fsa/sherpa-onnx\n')
if os.path.isdir('/home/user/zw/dist'): shutil.rmtree('/home/user/zw/dist')
skip={'view.html','pics.html','package.json','OFL-Noto.txt'}
shutil.copytree(S,D,ignore=lambda d,ns:[x for x in ns if x in skip])
js=sorted(glob.glob(D+'**/*.js',recursive=True))
for j in js:
    if j.endswith('sw.js'): continue
    r=subprocess.run([R+'node_modules/.bin/esbuild',j,'--minify','--charset=utf8','--target=es2020','--log-level=error'],capture_output=True,text=True,check=True);open(j,'w').write(r.stdout)
pre=[os.path.relpath(j,D) for j in js if '/js/' in j]+['data/curriculum.js','data/outline.js']
h=open(D+'index.html').read().replace('</head>',''.join(f'<link rel="modulepreload" href="{x}">\n' for x in pre)+'</head>');open(D+'index.html','w').write(h)
files=sorted(os.path.relpath(os.path.join(d,x),D) for d,_,fs in os.walk(D) for x in fs if x!='sw.js')
v=hashlib.sha1(b''.join(open(D+x,'rb').read() for x in files)).hexdigest()[:8]
sw=open(D+'sw.js').read().replace("const V = 'zaowu-1'; const FILES = ['./'];",f"const V = 'zaowu-{v}'; const FILES = {json.dumps(['./']+[x for x in files if x not in('index.html','LICENSES.txt')])};");assert v in sw;open(D+'sw.js','w').write(sw)
print(len(files)+1,'个文件',sum(os.path.getsize(D+x) for x in files)//1024,'KB','版本',v)
