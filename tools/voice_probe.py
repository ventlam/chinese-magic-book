import tarfile,subprocess,os,numpy as np,parselmouth
S='kai1 men2 deng1 guan1 wo3 ni3 lai2 qu4 da4 xiao3 xiao2 zai4 shang4 xia4 li3 li wai4 you3 you2 mao1 gou3 gou2 kan4 kan1 kou3 kou2 yi1 yi2 yi4 er4 san1 zhi1 zhi3 niao3 niao2 fei1 shui3 shui2 yu2 le5 bu4 bu2 gei3 liang3 xian1 yin1 wei4 que4 zou3'.split()
os.makedirs('/home/user/zw/dl/syl',exist_ok=True)
with tarfile.open('/home/user/dl/hanzikite-pinyin-mp3-1.0.0.tgz') as t:
    names=set(t.getnames())
    for s in S:
        n=f'package/mp3/{s}.mp3'
        if n not in names: print('缺',s);continue
        o=f'/home/user/zw/dl/syl/{s}.wav'
        if not os.path.exists(o):
            open(o[:-3]+'mp3','wb').write(t.extractfile(n).read());subprocess.run(['ffmpeg','-v','error','-y','-i',o[:-3]+'mp3','-af','highpass=f=70','-ac','1','-ar','24000',o],check=True)
        x=parselmouth.Sound(o);p=x.to_pitch(0.005,100,600);f=p.selected_array['frequency'];v=f[f>0];it=x.to_intensity(80)
        q=[int(v[min(len(v)-1,int(k*(len(v)-1)))]) for k in(0,.25,.5,.75,1)] if len(v) else None
        print(f'{s:8s} {x.get_total_duration():.2f}s 有声{len(v)*.005:.2f}s f0 {q} max {it.values.max():.0f}dB')
