# 词句和旁白：整句合成（matcha-icefall-zh-en + vocos，Apache-2.0）；单字仍用真人录音。每条都用识别模型听一遍，念错就换一个种子
import json,os,sys,re,subprocess,base64,numpy as np
sys.path.insert(0,'/home/user/zw/tools')
from tts import synth,istft,SR,TOK
from asr import rec
from build_voice import surface,R,SPEC
from pypinyin import pinyin,Style,load_phrases_dict,lazy_pinyin
FIX={'一场':'yi4 chang3','长得':'zhang3 de5','割得':'ge1 de5','装得':'zhuang1 de5','跑得快':'pao3 de5 kuai4','跳得高':'tiao4 de5 gao1','那一格':'na4 yi4 ge2','这一格':'zhe4 yi4 ge2','一格一格':'yi4 ge2 yi4 ge2','哪一包':'na3 yi4 bao1','种在哪里':'zhong4 zai4 na3 li3','一棵':'yi4 ke1','两棵':'liang3 ke1','要种':'yao4 zhong4','花种':'hua1 zhong3','风一吹':'feng1 yi4 chui1','下一站':'xia4 yi2 zhan4','一朵':'yi4 duo3','看一看':'kan4 yi5 kan4','抬头一看':'tai2 tou2 yi2 kan4','往前一送':'wang3 qian2 yi2 song4','一早':'yi4 zao3','一动也':'yi2 dong4 ye3','一项':'yi2 xiang4','第一项':'di4 yi1 xiang4','那一边':'na4 yi4 bian1','这一边':'zhe4 yi4 bian1','一会儿':'yi2 hui4 er5','一步':'yi2 bu4','一蹬':'yi4 deng1','歇一歇':'xie1 yi5 xie1','给谁':'gei3 shui2','点着小':'dian3 zhe5 xiao3','摸着':'mo1 zhao2','一次':'yi2 ci4','每只':'mei3 zhi1','这只':'zhe4 zhi1','那只':'na4 zhi1','两只':'liang3 zhi1','拉着':'la1 zhe5','戴着':'dai4 zhe5','系着':'ji4 zhe5','冲你':'chong4 ni3','缝起来':'feng2 qi3 lai2','等一等':'deng3 yi5 deng3','每一格':'mei3 yi4 ge2','扔一次':'reng1 yi2 ci4','那一头':'na4 yi4 tou2','关不掉':'guan1 bu2 diao4','一家人':'yi4 jia1 ren2','一粒':'yi2 li4','一颗一颗':'yi4 ke1 yi4 ke1','一颗':'yi4 ke1','一张一张':'yi4 zhang1 yi4 zhang1','一级一级':'yi4 ji2 yi4 ji2','一闪一闪':'yi4 shan3 yi4 shan3','一样一样':'yi2 yang4 yi2 yang4','一个词':'yi2 ge4 ci2','一部':'yi2 bu4','一句':'yi2 ju4','一声':'yi4 sheng1','种子':'zhong3 zi5','种到':'zhong4 dao4','种进':'zhong4 jin4','看看':'kan4 kan5','读读':'du2 du5','叶子':'ye4 zi5','影子':'ying3 zi5','铺子':'pu4 zi5','窗子':'chuang1 zi5','果子':'guo3 zi5','牌子':'pai2 zi5','房子':'fang2 zi5','帽子':'mao4 zi5','爸爸':'ba4 ba5','妈妈':'ma1 ma5','泡泡':'pao4 pao5','嘘':'xu1','扑通':'pu1 tong1','咕嘟咕嘟':'gu1 du1 gu1 du1','滴答':'di1 da1','按得越久扔得越远':'an4 de5 yue4 jiu3 reng1 de5 yue4 yuan3','站得直直的':'zhan4 de5 zhi2 zhi2 de5','睁得圆圆的':'zheng1 de5 yuan2 yuan2 de5','举得高高的':'ju3 de5 gao1 gao1 de5','看得很远':'kan4 de5 hen3 yuan3','吃得真香':'chi1 de5 zhen1 xiang1','说得对不对':'shuo1 de5 dui4 bu2 dui4','够不着':'gou4 bu4 zhao2','数也数不清':'shu3 ye3 shu3 bu4 qing1','转个身':'zhuan3 ge5 shen1','转到':'zhuan4 dao4','长高':'zhang3 gao1','长什么样':'zhang3 shen2 me5 yang4','跟谁走':'gen1 shui2 zou3','是谁':'shi4 shui2','谁把':'shui2 ba3','一位':'yi2 wei4','哪一位':'na3 yi2 wei4','这一位':'zhe4 yi2 wei4','那一位':'na4 yi2 wei4','哪一颗':'na3 yi4 ke1','这一颗':'zhe4 yi4 ke1','一块块':'yi2 kuai4 kuai4','差一点':'cha4 yi4 dian3','点一下':'dian3 yi2 xia4','一处':'yi2 chu4','空布袋':'kong1 bu4 dai4','一条长街':'yi4 tiao2 chang2 jie1','哪一样':'na3 yi2 yang4','哪一家':'na3 yi4 jia1','哪一片':'na3 yi2 pian4','这一片':'zhe4 yi2 pian4','那一片':'na4 yi2 pian4','这一支':'zhe4 yi4 zhi1','另一处':'ling4 yi2 chu4','另一座':'ling4 yi2 zuo4','另一半':'ling4 yi2 ban4','不停地':'bu4 ting2 de5','慢慢':'man4 man4','没点着':'mei2 dian3 zhao2','不下':'bu2 xia4','不对':'bu2 dui4','朋友们':'peng2 you5 men5','笑一笑':'xiao4 yi5 xiao4','招一招':'zhao1 yi5 zhao1','一笑':'yi2 xiao4','放不稳':'fang4 bu4 wen3','放进':'fang4 jin4','脚步声':'jiao3 bu4 sheng1','空空':'kong1 kong1','学一学':'xue2 yi5 xue2','选一选':'xuan3 yi5 xuan3','打声招呼':'da3 sheng1 zhao1 hu5','悄悄话':'qiao1 qiao1 hua4','得先把':'dei3 xian1 ba3','待着':'dai1 zhe5','待在':'dai1 zai4','一页':'yi2 ye4','这一页':'zhe4 yi2 ye4','另一边':'ling4 yi4 bian1','有一只':'you3 yi4 zhi1','哪一朵':'na3 yi4 duo3','跳得最远':'tiao4 de5 zui4 yuan3','东西':'dong1 xi5','眼睛':'yan3 jing5','灯笼':'deng1 long5','告诉':'gao4 su5','太阳':'tai4 yang5','试试':'shi4 shi5','得把字找回来':'dei3 ba3 zi4 zhao3 hui2 lai2','得把灯点亮':'dei3 ba3 deng1 dian3 liang4','只听字的话':'zhi3 ting1 zi4 de5 hua4','又长出':'you4 zhang3 chu1','更好藏':'geng4 hao3 cang2','藏在':'cang2 zai4','躲在':'duo3 zai4','长得有点像':'zhang3 de5 you3 dian3 xiang4','数清楚':'shu3 qing1 chu5','数一数':'shu3 yi5 shu3','有几只':'you3 ji3 zhi1','几只鸟':'ji3 zhi1 niao3','来了几只':'lai2 le5 ji3 zhi1','都跑丢了':'dou1 pao3 diu1 le5','还没学过':'hai2 mei2 xue2 guo4','背':'bei4','接着照':'jie1 zhe5 zhao4','接着演':'jie1 zhe5 yan3','捂着':'wu3 zhe5','指着':'zhi3 zhe5','亮着':'liang4 zhe5','空着':'kong1 zhe5','空空的':'kong1 kong1 de5','躲着的':'duo3 zhe5 de5','朝那边':'chao2 na4 bian1','睁不开':'zheng1 bu4 kai1','推不开':'tui1 bu4 kai1','点不亮':'dian3 bu2 liang4','关不上':'guan1 bu2 shang4','找不到':'zhao3 bu2 dao4','看不清':'kan4 bu4 qing1','读不通':'du2 bu4 tong1','不敢':'bu4 gan3','不一样':'bu2 yi2 yang4','不出来':'bu4 chu1 lai2','不太一样':'bu2 tai4 yi2 yang4','一样':'yi2 yang4','一站一站':'yi2 zhan4 yi2 zhan4','一朵一朵':'yi4 duo3 yi4 duo3','一下':'yi2 xia4','一阵':'yi2 zhen4','一路上':'yi2 lu4 shang4','一张':'yi4 zhang1','一扇':'yi2 shan4','一盏':'yi4 zhan3','一座':'yi2 zuo4','一片':'yi2 pian4','一只':'yi4 zhi1','一只鸟也没有':'yi4 zhi1 niao3 ye3 mei2 you3','一群一群':'yi4 qun2 yi4 qun2','一圈一圈':'yi4 quan1 yi4 quan1','一支':'yi4 zhi1','一笑':'yi2 xiao4','一个':'yi2 ge4','哪一个':'na3 yi2 ge4','那一盏':'na4 yi4 zhan3','那一扇':'na4 yi2 shan4','那条':'na4 tiao2','望一望':'wang4 yi5 wang4','比一比':'bi3 yi5 bi3','照一照':'zhao4 yi5 zhao4','读一读':'du2 yi5 du2','换一换':'huan4 yi5 huan4','听一听':'ting1 yi5 ting1','找一找':'zhao3 yi5 zhao3','点一点':'dian3 yi5 dian3','指一指':'zhi3 yi5 zhi3','一起':'yi4 qi3','一条':'yi4 tiao2','一遍':'yi2 bian4','一块':'yi2 kuai4','一大一小':'yi2 da4 yi4 xiao3','一门':'yi4 men2','再一次':'zai4 yi2 ci4','再来一次':'zai4 lai2 yi2 ci4','小精灵':'xiao3 jing1 ling2','小演员':'xiao3 yan3 yuan2','什么样':'shen2 me5 yang4','什么':'shen2 me5','月亮':'yue4 liang5','地方':'di4 fang5','脑袋':'nao3 dai5','星星':'xing1 xing5','漆漆':'qi1 qi1','朋友':'peng2 you5','石片':'shi2 pian4','住':'zhu4','谁':'shui2','猫狗':'mao1 gou3','地图':'di4 tu2','手电筒':'shou3 dian4 tong3','念给':'nian4 gei3','挡着':'dang3 zhe5','踩对':'cai3 dui4','还差':'hai2 cha4','缺':'que1','照片':'zhao4 pian4','走一走':'zou3 yi5 zou3','停不下来':'ting2 bu2 xia4 lai2','一排':'yi4 pai2','一串':'yi2 chuan4','一句话':'yi2 ju4 hua4','一把':'yi4 ba3','转出来':'zhuan4 chu1 lai2','对不上':'dui4 bu2 shang4','一桶':'yi4 tong3','一道':'yi2 dao4','敲一次':'qiao1 yi2 ci4','问一问':'wen4 yi5 wen4','推不动':'tui1 bu2 dong4'}
load_phrases_dict({k:[[p] for p in lazy_from] for k,v in FIX.items() if len(k)>1 for lazy_from in [[__import__('pypinyin.contrib.tone_convert',fromlist=['x']).to_tone(q) if q[-1]!='5' else q[:-1] for q in v.split()]] if len(lazy_from)==len(k)})
P={'，':',','。':'.','！':'!','？':'?','、':',','：':','}
def narr(t):
    o=[]
    for seg in re.findall(r'[\u4e00-\u9fff]+|[^\u4e00-\u9fff]',t):
        if seg in P:o.append(P[seg])
        elif re.match(r'[\u4e00-\u9fff]',seg):o+=lazy_pinyin(seg,style=Style.TONE3,neutral_tone_with_five=True)
    return o
def hear(y):
    s=rec.create_stream();s.accept_waveform(SR,np.concatenate([np.zeros(int(SR*.4)),y,np.zeros(int(SR*.9))]).astype(np.float32));s.input_finished()
    while rec.is_ready(s):rec.decode_stream(s)
    return rec.get_result(s),rec.timestamps(s) if hasattr(rec,'timestamps') else []
py=lambda t:[re.sub(r'\d','',x) for x in lazy_pinyin(re.sub(r'[^\u4e00-\u9fff]','',t),style=Style.TONE3)]
def dist(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,z in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=z))
    return d[-1]
def trim(y):
    e=np.convolve(np.abs(y),np.ones(160)/160,'same');ix=np.where(e>e.max()*.025)[0];return y[max(0,ix[0]-int(.02*SR)):min(len(y),ix[-1]+int(.07*SR))]
def norm(y,g=.12):
    y=y/np.sqrt((y[np.abs(y)>np.abs(y).max()*.1]**2).mean())*g;y=np.tanh(y*1.05)/1.05;k=int(.006*SR);y[:k]*=np.linspace(0,1,k);k=int(.04*SR);y[-k:]*=np.linspace(1,0,k);return np.clip(y,-.97,.97)
def best(t,toks,scale,seeds):
    want=py(t);c=[]
    for sd in range(seeds):
        mel,mag,a,b,n,cum,F=synth(toks,scale=scale,seed=sd,temp=.55 if sd%2 else .7);y=trim(istft(mag,a,b,256,n));h,ts=hear(norm(y));e=dist(want,py(h));dur=len(y)/SR;c.append((e+abs(dur-(.25*len(want)+.1+.25*sum(x in',.!?' for x in toks[:-1])))*.8,e,sd,y,h,ts))
        if e==0 and sd>=min(2,seeds-1):break
    return min(c,key=lambda x:x[0])
def enc(y,f,br):
    import wave;w=wave.open(f+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close();subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-codec:a','libmp3lame','-b:a',br,f+'.mp3'],check=True);return base64.b64encode(open(f+'.mp3','rb').read()).decode()
if __name__=='__main__':
    k,n=int(sys.argv[2]),int(sys.argv[3]);O='/home/user/zw/dl/v2/';os.makedirs(O,exist_ok=True);out={};bad=[]
    if sys.argv[1]=='w':T=[(t,surface(t)+['.'],1.08) for t in sorted(json.load(open('/home/user/zw/dl/texts.json')),key=len) if len(t)>1 and all(c in R for c in t)]
    else:T=[(t,narr(t),1.02) for t in json.load(open('/home/user/zw/dl/narr.json')) if len(t)>1]
    if len(sys.argv)>4:  # 只重做听着不对的和缺的
        have={};[have.update(json.load(open(O+f)) if os.path.exists(O+f) else {}) for f in (f'{sys.argv[1]}-0.json',f'{sys.argv[1]}-1.json')];BAD=set(json.load(open(O+'bad.json')));T=[x for x in T if x[0] in BAD or x[0] not in have]
    for i,(t,toks,sc) in enumerate(T):
        if i%n!=k:continue
        miss=[x for x in toks if x not in TOK]
        if miss:print('没有这个音',t,miss);continue
        s,e,sd,y,h,ts=best(t,toks,sc,(40 if len(sys.argv)>4 else 8) if sys.argv[1]=='w' else (24 if len(sys.argv)>4 else 5));y=norm(y);d=len(y)/SR;z=re.sub(r'[^\u4e00-\u9fff]','',t);L=len(z)
        m=[0]+[max(.12*(q+1),min(d-.1,ts[q+1]-ts[0])) for q in range(L-1)] if len(ts)==L else [d*q/L for q in range(L)]
        out[t]=[enc(y,O+f'{sys.argv[1]}{"x" if len(sys.argv)>4 else ""}{i:03d}','32k'),[round(float(v),3) for v in m],round(d,3)] if sys.argv[1]=='w' else [enc(y,O+f'{sys.argv[1]}{"x" if len(sys.argv)>4 else ""}{i:03d}','32k'),round(d,3)]
        if e:bad.append((t,h,e))
    json.dump(out,open(O+f'{sys.argv[1]}-{k}{"x" if len(sys.argv)>4 else ""}.json','w'),ensure_ascii=False);print(k,len(out),'听着不对的',bad)
