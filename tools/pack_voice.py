# 把录音和合成的词句装进 site/data：单字=真人录音，词句和旁白=整句合成
import json,base64,os
D='/home/user/zw/dl/';V=D+'v2/';M=json.load(open(D+'voice.json'));o={g:{} for g in range(7)};order='开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不是这那谁的手子头眼耳爸妈家人好爱和也回说天日月星云雨风山火花'
W={};N={}
for f in('w-0','w-1','w-0x','w-1x'):W.update(json.load(open(V+f+'.json'))) if os.path.exists(V+f+'.json') else None
for f in('n-0','n-1','n-0x','n-1x'):N.update(json.load(open(V+f+'.json'))) if os.path.exists(V+f+'.json') else None
T=json.load(open(D+'texts.json'));G=json.load(open(D+'narr.json'));miss=[]
for t in T:
    if len(t)==1:v=M.get(t);e=[base64.b64encode(open(v['f'],'rb').read()).decode(),v['m'],v['d']] if v else None
    else:e=W.get(t)
    if not e:miss.append(t);continue
    g=max(((order.index(c)//10+1) if c in order else 0) for c in t) if all(c in order for c in t) else 0;o[g][t]=e
for g in o:
    p=f'/home/user/zw/site/data/voice{g}.js';open(p,'w').write('// 单字是真人录音（@hanzikite/pinyin-mp3，Unlicense），词句是整句合成（matcha-icefall-zh-en，Apache-2.0）\nexport default '+json.dumps(o[g],ensure_ascii=False,separators=(',',':'))+';\n');print('voice',g,len(o[g]),os.path.getsize(p)//1024,'KB')
n={g:{} for g in range(7)}
for t,g in G.items():
    if len(t)<2:continue
    if t in N:n[g][t]=N[t]
    else:miss.append(t)
for g in n:
    p=f'/home/user/zw/site/data/narr{g}.js';open(p,'w').write('export default '+json.dumps(n[g],ensure_ascii=False,separators=(',',':'))+';\n');print('narr',g,len(n[g]),os.path.getsize(p)//1024,'KB')
print('还缺',miss)
