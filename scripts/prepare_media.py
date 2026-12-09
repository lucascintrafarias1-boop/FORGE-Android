"""Empacota vídeos CDC em domínio público e gera índice local.
Não redistribui conteúdo de licença incerta. Sem dados de usuários.
"""
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen
from hashlib import md5
import json, time

ROOT=Path(__file__).resolve().parents[1]/'app/src/main/assets'
MEDIA=ROOT/'videos'
MEDIA.mkdir(exist_ok=True)
VIDEOS=[
 ('chest','Chest Press','Supino máquina','Push','Peito, ombros e tríceps'),
 ('row','Row Machine','Remada sentada','Pull','Costas, trapézio e bíceps'),
 ('legpress','Seated Leg Press','Leg press','Legs','Quadríceps e glúteos'),
 ('legextension','Leg Extension','Cadeira extensora','Legs','Quadríceps'),
 ('legcurl','Leg Curl','Mesa flexora','Legs','Posteriores de coxa'),
 ('shoulder','Overhead Press','Desenvolvimento máquina','Push','Ombros e tríceps'),
 ('biceps','Bicep Machine','Rosca Scott máquina','Pull','Bíceps'),
 ('triceps','Arm Extension','Tríceps máquina sentada','Push','Tríceps'),
 ('abdominal','Abdominal Machine','Abdominal máquina','Core','Abdômen')
]
index=[]
for key, english, name, group, desc in VIDEOS:
    filename='Muscle_Strengthening_at_the_Gym_-_'+english.replace(' ','_')+'.webm'
    digest=md5(filename.encode()).hexdigest()
    url='https://upload.wikimedia.org/wikipedia/commons/'+digest[0]+'/'+digest[:2]+'/'+quote(filename)
    dest=MEDIA/(key+'.webm')
    for attempt in range(3):
        try:
            req=Request(url,headers={'User-Agent':'RyotaWorkoutMediaBuild/1.0 (GitHub: lucascintrafarias1-boop/FORGE-Android; public-domain media packaging)'})
            with urlopen(req,timeout=45) as response:
                data=response.read(30_000_001)
            if len(data)>30_000_000 or len(data)<100_000 or data[:4]!=b'\x1a\x45\xdf\xa3':
                raise ValueError('Arquivo WebM inválido')
            dest.write_bytes(data)
            break
        except Exception as exc:
            print(key,attempt+1,exc,flush=True)
            if attempt==2: raise
            time.sleep(3*(attempt+1))
    index.append(dict(id=key,name=name,group=group,description=desc,file='videos/'+dest.name,bytes=dest.stat().st_size,author='Centers for Disease Control and Prevention (CDC)',license='Domínio público — governo federal dos EUA',source='https://commons.wikimedia.org/wiki/File:'+filename))
    print(key,dest.stat().st_size,flush=True)
(ROOT/'media-index.js').write_text('const videosRyota = '+json.dumps(index,ensure_ascii=False)+';\n',encoding='utf-8')
print('Vídeos:',len(index),'bytes:',sum(x['bytes'] for x in index))
