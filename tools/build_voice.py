# 单字用真人原声；词句把真人单字接起来，按连读变调换字音，再用 PSOLA 调时长和音高
import json,os,subprocess,numpy as np,parselmouth,base64,sys
from parselmouth.praat import call
SR=24000;D='/home/user/zw/dl/syl/'
R=dict(zip('开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不给两先因为却走是这那谁的手子头眼耳爸妈家人好爱和也回说天日月星云雨风山火花木树林草地白红黄绿蓝他她它们叫个见吗把跑跳坐站出进前后到牛马羊车船河过桥石路吃喝奶米饭瓜果桃苹蛋多少几四五六七八九十双条棵朵片块本张支鸡鸭兔虫青蛙龙尾巴长左右边面中间旁方位往找拿放拉推动住起又再书包笔纸画写字读学同听问话答怎么哪呢可以','kai1 men2 deng1 guan1 wo3 ni3 lai2 qu4 da4 xiao3 zai4 shang4 xia4 li3 wai4 you3 mao1 gou3 kan4 kou3 yi1 er4 san1 zhi1 niao3 fei1 shui3 yu2 le5 bu4 gei3 liang3 xian1 yin1 wei4 que4 zou3 shi4 zhe4 na4 shui2 de5 shou3 zi5 tou2 yan3 er3 ba4 ma1 jia1 ren2 hao3 ai4 he2 ye3 hui2 shuo1 tian1 ri4 yue4 xing1 yun2 yu3 feng1 shan1 huo3 hua1 mu4 shu4 lin2 cao3 di4 bai2 hong2 huang2 lv4 lan2 ta1 ta1 ta1 men5 jiao4 ge4 jian4 ma5 ba3 pao3 tiao4 zuo4 zhan4 chu1 jin4 qian2 hou4 dao4 niu2 ma3 yang2 che1 chuan2 he2 guo4 qiao2 shi2 lu4 chi1 he1 nai3 mi3 fan4 gua1 guo3 tao2 ping2 dan4 duo1 shao3 ji3 si4 wu3 liu4 qi1 ba1 jiu3 shi2 shuang1 tiao2 ke1 duo3 pian4 kuai4 ben3 zhang1 zhi1 ji1 ya1 tu4 chong2 qing1 wa1 long2 wei3 ba1 chang2 zuo3 you4 bian1 mian4 zhong1 jian1 pang2 fang1 wei4 wang3 zhao3 na2 fang4 la1 tui1 dong4 zhu4 qi3 you4 zai4 shu1 bao1 bi3 zhi3 hua4 xie3 zi4 du2 xue2 tong2 ting1 wen4 hua4 da2 zen3 me5 na3 ne5 ke3 yi3'.split()))
SPEC={'看门':'kan1 men2','只有':'zhi3 you3'}
# 第十六到第十八组：“找一找”中间那个“一”念轻声；“只有”念 zhǐ
SPEC.update({'找一找'+w:'zhao3 yi5 zhao3 '+p for w,p in [('木头','mu4 tou5'),('石头','shi2 tou5'),('苹果','ping2 guo3'),('桃子','tao2 zi5'),('鸡蛋','ji1 dan4'),('小船','xiao3 chuan2'),('小车','xiao3 che1'),('小鱼','xiao3 yu2')]})
SPEC.update({'写一写':'xie3 yi5 xie3','问一问':'wen4 yi5 wen4','听一听':'ting1 yi5 ting1','哪里':'na2 li5','去哪里':'qu4 na2 li5','你们去哪里':'ni3 men5 qu4 na2 li5','你们去哪里呢':'ni3 men5 qu4 na2 li5 ne5'})
SPEC.update({'只有'+w+'可以进来':'zhi2 you3 '+p+' ke2 yi3 jin4 lai2' for w,p in [('小鸟','xiao2 niao3'),('小猫','xiao3 mao1'),('小狗','xiao2 gou3'),('小兔','xiao3 tu4'),('小鸭','xiao3 ya1'),('小羊','xiao3 yang2'),('白的','bai2 de5'),('黄的','huang2 de5'),('红的','hong2 de5'),('蓝的','lan2 de5'),('小猫和小狗','xiao3 mao1 he2 xiao2 gou3')]})
# 第十三组：玩的时候念出来的东西，有些字还没教，读音写在这里
SPEC.update({'一条围巾':'yi4 tiao2 wei2 jin1','一条绳子':'yi4 tiao2 sheng2 zi5','一双袜子':'yi4 shuang1 wa4 zi5','一双鞋':'yi4 shuang1 xie2','一双手套':'yi4 shuang1 shou3 tao4','一双筷子':'yi4 shuang1 kuai4 zi5','一棵白菜':'yi4 ke1 bai2 cai4','一片叶子':'yi2 pian4 ye4 zi5','一片面包':'yi2 pian4 mian4 bao1','一块蛋糕':'yi2 kuai4 dan4 gao1','一块积木':'yi2 kuai4 ji1 mu4','一本书':'yi4 ben3 shu1','一张纸':'yi4 zhang1 zhi3','一张画':'yi4 zhang1 hua4','一支笔':'yi4 zhi1 bi3','一支蜡烛':'yi4 zhi1 la4 zhu2','一个球':'yi2 ge4 qiu2'})
# 轻声：第二个字念得又短又轻
LIGHT={'石头':'shi2 tou5','木头':'mu4 tou5','前头':'qian2 tou5','后头':'hou4 tou5','看见':'kan4 jian5','爸爸':'ba4 ba5','妈妈':'ma1 ma5','星星':'xing1 xing5','尾巴':'wei3 ba5'}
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
    for w,v in LIGHT.items():
        k=t.find(w)
        while k>=0:s[k+1]=v.split()[1] if v[-1]=='5' else s[k+1];k=t.find(w,k+1)
    return s
import tarfile
TG=tarfile.open('/home/user/dl/hanzikite-pinyin-mp3-1.0.0.tgz')
def ensure(f):
    if os.path.exists(D+f+'.wav'):return
    open(D+f+'.mp3','wb').write(TG.extractfile(f'package/mp3/{f}.mp3').read());subprocess.run(['ffmpeg','-v','error','-y','-i',D+f+'.mp3','-af','highpass=f=70','-ac','1','-ar','24000',D+f+'.wav'],check=True)
def wav(s,mid=False):
    f={'li5':'li3','zi5':'zi3','men5':'men2','me5':'me4','lv4':'luu4'}.get(s,s);ensure(f);x=parselmouth.Sound(D+f+'.wav');y=x.values[0].copy();e=np.convolve(np.abs(y),np.ones(240)/240,'same');m=e.max();ix=np.where(e>m*(.035 if s[-1]!='3' else .05))[0];iz=np.where(e>m*(.2 if mid else .07))[0];a=max(0,ix[0]-int(.012*SR));b=min(len(y),(iz[-1] if mid is not None else ix[-1])+int(.02*SR));return y[a:b]
def full(s):
    y=wav(s,None);y=y[:int(len(y)*.6)] if s in('men5','me5') else y          # “们”念轻声，短一点
    y=y/np.sqrt((y[np.abs(y)>np.abs(y).max()*.1]**2).mean())*.13;n=int(.008*SR);y[:n]*=np.linspace(0,1,n);n=int(.05*SR);y[-n:]*=np.linspace(1,0,n);return np.clip(y,-.95,.95)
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
if __name__=='__main__': # 只出单字；词句由 build_voice2.py 合成，pack_voice.py 装进 site/data
    T=[t for t in json.load(open('/home/user/zw/dl/texts.json')) if len(t)==1 and t in R];O='/home/user/zw/dl/clip/';os.makedirs(O,exist_ok=True);V='/home/user/zw/dl/voice.json';man=json.load(open(V)) if os.path.exists(V) else {}
    for t in T:
        if t in man:continue
        y=full(R[t]);f=O+'zi-'+R[t];parselmouth.Sound(y,SR).save(f+'.wav','WAV');subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a','40k',f+'.mp3'],check=True)
        man[t]=dict(d=round(len(y)/SR,3),m=[0],s=R[t],f=f+'.mp3')
    json.dump(man,open(V,'w'),ensure_ascii=False);print(len(T),'个单字')
