import subprocess,os,re,json,glob
S=''.join(open(f,encoding='utf8').read() for f in glob.glob('/home/user/zw/site/js/**/*.js',recursive=True) if 'three.js' not in f)+open('/home/user/zw/site/index.html',encoding='utf8').read()
d=json.load(open('/mnt/project-files/shizi-game/plan/curriculum.json'));child=''.join(d['order'][:120])+'给两先因为却认力'
adult=''.join(u['title']+u['action']+u['rubric'] for u in d['units'][:12])+''.join(r['lesson'] for b in d['school'] for r in b['rows'] if any(c in d['order'][:120] for c in r['chars']))+'一年级上下'
ch=sorted(set(c for c in S+child+adult if ord(c)>0x2000 or 32<=ord(c)<127 or c in 'āáǎàēéěèīíǐìōóǒòūúǔùü·'));t='/home/user/zw/dl/ch.txt';open(t,'w').write(''.join(ch));os.makedirs('/home/user/zw/site/fonts',exist_ok=True)
def sub(src,out,tf):subprocess.run(['pyftsubset',src,'--text-file='+tf,'--flavor=woff2','--output-file=/home/user/zw/site/fonts/'+out,'--layout-features=*'],check=True,stderr=subprocess.DEVNULL);print(out,os.path.getsize('/home/user/zw/site/fonts/'+out)//1024,'KB')
sub('/home/user/zw/dl/f/serif500.woff2','song-500.woff2',t);sub('/home/user/zw/dl/f/serif700.woff2','song-700.woff2',t)
k='/home/user/zw/dl/k.txt';open(k,'w').write(''.join(sorted(set(child))));sub('/home/user/dl/kai500.woff2','kai.woff2',k);print(len(ch))
