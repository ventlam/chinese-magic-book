# 单字用真人原声；词句把真人单字接起来，按连读变调换字音，再用 PSOLA 调时长和音高
import json,os,subprocess,numpy as np,parselmouth,base64,sys
from parselmouth.praat import call
SR=24000;D='/home/user/zw/dl/syl/'
R=dict(zip('开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不给两先因为却走','kai1 men2 deng1 guan1 wo3 ni3 lai2 qu4 da4 xiao3 zai4 shang4 xia4 li3 wai4 you3 mao1 gou3 kan4 kou3 yi1 er4 san1 zhi1 niao3 fei1 shui3 yu2 le5 bu4 gei3 liang3 xian1 yin1 wei4 que4 zou3'.split()))
SPEC={'看门':'kan1 men2','只有':'zhi3 you3'}
def surface(t):
    s=SPEC[t].split() if t in SPEC else [R[c] for c in t];n=len(s);lex=s[:]
    if t in SPEC and len(s)>1 and lex[0][-1]=='3' and lex[1][-1]=='3':s[0]=s[0][:-1]+'2'
    for i,c in enumerate(t):
        nx=lex[i+1][-1] if i+1<n else ''
        if c=='一' and n>1 and not t.startswith('一二三'):s[i]='yi2' if nx=='4' else 'yi4' if nx in'123' else 'yi1'
        if c=='不' and nx=='4':s[i]='bu2'
    i=0
    while i<n:                                   # 三声连读
        j=i
        while j<n and lex[j][-1]=='3':j+=1
        k=j-i
        if k>=2 and not(t in SPEC):
            if t[i:j]=='水里':s[j-1]='li5'         # “水里”的“里”念得轻
            else:
                for q in range(j-2,i-1,-2):s[q]=s[q][:-1]+'2'
        i=max(j,i+1)
    return s
import tarfile
TG=tarfile.open('/home/user/dl/hanzikite-pinyin-mp3-1.0.0.tgz')
def ensure(f):
    if os.path.exists(D+f+'.wav'):return
    open(D+f+'.mp3','wb').write(TG.extractfile(f'package/mp3/{f}.mp3').read());subprocess.run(['ffmpeg','-v','error','-y','-i',D+f+'.mp3','-af','highpass=f=70','-ac','1','-ar','24000',D+f+'.wav'],check=True)
def wav(s,mid=False):
    f={'li5':'li3'}.get(s,s);ensure(f);x=parselmouth.Sound(D+f+'.wav');y=x.values[0].copy();e=np.convolve(np.abs(y),np.ones(240)/240,'same');m=e.max();ix=np.where(e>m*(.035 if s[-1]!='3' else .05))[0];iz=np.where(e>m*(.2 if mid else .07))[0];a=max(0,ix[0]-int(.012*SR));b=min(len(y),(iz[-1] if mid is not None else ix[-1])+int(.02*SR));return y[a:b]
def full(s):
    y=wav(s,None);y=y/np.sqrt((y[np.abs(y)>np.abs(y).max()*.1]**2).mean())*.13;n=int(.008*SR);y[:n]*=np.linspace(0,1,n);n=int(.05*SR);y[-n:]*=np.linspace(1,0,n);return np.clip(y,-.95,.95)
LONG=('x','sh','zh','q','k','s','f')
def contour(s,prev,last):
    t=s[-1]
    if t=='1':return [350,354,354,352,348]
    if t=='2':return [232,226,242,276,312 if last else 298]
    if t=='3':return [212,186,166,174,214] if last else [214,192,174,166,166]
    if t=='4':return [374,352,300,246,206] if last else [370,350,312,268,236]
    return {'1':[275,262,246,230,216],'2':[300,286,268,248,232],'3':[246,262,266,258,246],'4':[212,204,196,188,180]}.get(prev,[250]*5)
def clause(t):
    ss=surface(t);n=len(ss);seg=[];tg=[]
    for i,s in enumerate(ss):
        last=i==n-1;y=wav(s,not last);t3=s[-1]=='3'
        if t3 and not last:y=y[:int(len(y)*.62)]
        if s[-1]=='5':y=y[:int(len(y)*.55)]
        v=y[np.abs(y)>np.abs(y).max()*.12];y=y/np.sqrt((v**2).mean())*(.13 if s[-1]!='5' else .095);k=int(.006*SR);y[:k]*=np.linspace(0,1,k);k=int(.018*SR);y[-k:]*=np.linspace(1,0,k)
        d=(.42 if last else .285 if n<=3 else .262)+(.035 if s.startswith(LONG) else 0)
        if s[-1]=='5':d=.26 if last else .19
        if last and s[-1]=='4':d-=.05
        d=min(d,len(y)/SR*1.05);seg.append(y);tg.append(d)
    raw=np.concatenate(seg);st=np.cumsum([0]+[len(y) for y in seg])/SR;x=parselmouth.Sound(raw,SR);mn=call(x,'To Manipulation',.01,110,620);pt=x.to_pitch(.005,110,620);P=call(mn,'Extract pitch tier');call(P,'Remove points between',0,x.get_total_duration())
    for i,s in enumerate(ss):
        a,b=st[i],st[i+1];ts=pt.xs();f=pt.selected_array['frequency'];ok=[u for u,q in zip(ts,f) if q>0 and a+.01<u<b-.01];
        if len(ok)<4:ok=[a+(b-a)*.35,b-.03]
        v0=max(ok[0],a+(b-a)*.12) if s[0] in'kqxszfh' or s.startswith(('sh','zh')) else ok[0];v1=ok[-1];c=contour(s,ss[i-1][-1] if i else '',i==n-1);dec=1.03-.11*(i/max(1,n-1)) if n>1 else 1
        for k,h in enumerate(c):call(P,'Add point',v0+(v1-v0)*k/4,h*dec)
    call([mn,P],'Replace pitch tier');DT=call('Create DurationTier','d',0,x.get_total_duration());e=1e-4
    for i in range(n):
        a,b=st[i],st[i+1];r=tg[i]/(b-a);r=max(.3,min(1.4,r));call(DT,'Add point',a+e,r);call(DT,'Add point',b-e,r)
    call([mn,DT],'Replace duration tier');y=call(mn,'Get resynthesis (overlap-add)').values[0].copy();y=y/np.sqrt((y[np.abs(y)>np.abs(y).max()*.1]**2).mean())*.13;y=np.clip(y,-.95,.95);k=int(.05*SR);y[-k:]*=np.linspace(1,0,k)
    out=[0];[out.append(out[-1]+max(.3,min(1.4,tg[i]/(st[i+1]-st[i])))*(st[i+1]-st[i])) for i in range(n)];return y,[round(v,3) for v in out[:-1]],ss
if __name__=='__main__':
    T=json.load(open('/home/user/zw/dl/texts.json'));O='/home/user/zw/dl/clip/';os.makedirs(O,exist_ok=True);man={};U={}
    unit={};order=''.join(R)
    for t in sorted(T,key=len):
        if len(t)==1 and t in R:y,m,ss=full(R[t]),[0],[R[t]]
        else:y,m,ss=clause(t)
        g=1 if all(order.index(c)<10 for c in t) else 2 if all(order.index(c)<20 for c in t) else 3 if all(order.index(c)<30 for c in t) else 0
        f=O+f'{len(man):03d}';parselmouth.Sound(y,SR).save(f+'.wav','WAV');subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','40k',f+'.mp3'],check=True)
        man[t]=dict(d=round(len(y)/SR,3),m=m,s=' '.join(ss),f=f+'.mp3',g=g)
    json.dump(man,open('/home/user/zw/dl/voice.json','w'),ensure_ascii=False)
    for g in(0,1,2,3):
        o={t:[base64.b64encode(open(v['f'],'rb').read()).decode(),v['m'],v['d']] for t,v in man.items() if v['g']==g};p=f'/home/user/zw/site/data/voice{g}.js';open(p,'w').write('// 单字是真人录音（@hanzikite/pinyin-mp3，Unlicense），词句由这些录音接成\nexport default '+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n');print(g,len(o),os.path.getsize(p)//1024,'KB')
