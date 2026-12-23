# 课程数据 → 网页用的模块。保留全部一千字和一百组，只去掉演示用的排课样本
import json
d=json.load(open('/mnt/project-files/shizi-game/plan/curriculum.json'))
d.pop('simulations',None);d.pop('sources',None)
for b in d['school']: b.pop('sources',None)
open('/home/user/zw/site/data/curriculum.js','w').write('export default '+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
import os;print(os.path.getsize('/home/user/zw/site/data/curriculum.js'))
