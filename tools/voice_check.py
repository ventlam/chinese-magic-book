import json,parselmouth,numpy as np,sys
m=json.load(open('/home/user/zw/dl/voice.json'));bad=0;n=0
want=dict(zip('12345',['平高','升','低','降','轻']))
def shape(f,t,last):
    a,b,c=f[0],f[len(f)//2],f[-1];mn,mx=min(f),max(f)
    if t=='1':return mx-mn<70 and np.mean(f)>300
    if t=='2':return c>a+25 and c>b
    if t=='3':return mn<200 and np.mean(f)<235
    if t=='4':return a>c+60 and a>290
    return np.mean(f)<330
for t,v in m.items():
    if len(t)==1:continue
    x=parselmouth.Sound(v['f'][:-3]+'wav');p=x.to_pitch(.005,120,600);F=p.selected_array['frequency'];X=p.xs();st=v['m']+[v['d']];ss=v['s'].split()
    for i,s in enumerate(ss):
        q=[f for u,f in zip(X,F) if st[i]+.03<u<st[i+1]-.02 and f>0]
        n+=1
        if len(q)<6 or not shape(np.convolve(q,np.ones(3)/3,'valid'),s[-1],i==len(ss)-1):
            bad+=1
            if bad<16:print(t,s,[int(q[int(k*(len(q)-1))]) for k in(0,.25,.5,.75,1)] if q else None)
print('音节',n,'调形不符',bad)
