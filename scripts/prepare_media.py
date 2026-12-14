"""Pacote de demonstrações selecionadas para academia, fonte CC0 v2.0.0.
Baixa um único arquivo de distribuição e confere SHA-256 de cada vídeo.
Não gera preenchimento artificial nem incorpora mídia sem licença declarada.
"""
from pathlib import Path
from urllib.request import Request, urlopen
from tempfile import TemporaryDirectory
from hashlib import sha256
import json, shutil, zipfile

ROOT=Path(__file__).resolve().parents[1]/'app/src/main/assets'
MEDIA=ROOT/'videos'
MEDIA.mkdir(exist_ok=True)
SOURCE='https://github.com/namnq/workout-free-videos'
TAG='v2.0.0'
PICKS={
 'dumbbell-bench-press':('Supino reto com halteres','Push','Peito, ombros e tríceps'),
 'dumbbell-lateral-raise':('Elevação lateral','Push','Ombros'),
 'bent-over-low-pulley-rear-delt-fly':('Crucifixo inverso na polia','Pull','Ombros posteriores'),
 'incline-dumbbell-curl':('Rosca inclinada com halteres','Pull','Bíceps'),
 'dumbbell-hammer-preacher-curl':('Rosca martelo no banco Scott','Pull','Braquial e bíceps'),
 'seated-barbell-wrist-curl':('Flexão de punho com barra','Pull','Antebraços'),
 'dumbbell-shrug':('Encolhimento com halteres','Pull','Trapézio'),
 'seated-cable-row':('Remada baixa na polia','Pull','Costas e bíceps'),
 'machine-t-bar-row':('Remada com apoio no peito','Pull','Costas e trapézio'),
 'lat-pull-down':('Puxada frontal','Pull','Costas e bíceps'),
 'straight-arm-lat-pull-down':('Pullover na polia','Pull','Costas'),
 'tall-kneeling-cable-lift':('Elevação diagonal na polia','Core','Estabilização do tronco'),
 'hyperextension':('Extensão lombar no banco','Core','Lombar e quadril'),
 'leg-press':('Leg press','Legs','Quadríceps e glúteos'),
 'machine-hack-squat':('Hack squat máquina','Legs','Quadríceps e glúteos'),
 'seated-leg-curl':('Cadeira flexora','Legs','Posteriores de coxa'),
 'standing-machine-calf-raise':('Panturrilha em pé máquina','Legs','Panturrilhas'),
 '45-degree-leg-press-calf-raise':('Panturrilha no leg press','Legs','Panturrilhas'),
 'seated-calf-raise':('Panturrilha sentada','Legs','Sóleo'),
 'hip-adduction-machine':('Cadeira adutora','Legs','Adutores'),
 'cable-hip-abduction':('Abdução de quadril na polia','Legs','Abdutores')
}
with TemporaryDirectory() as tmp:
    archive=Path(tmp)/'source.zip'
    url=SOURCE+'/archive/refs/tags/'+TAG+'.zip'
    request=Request(url,headers={'User-Agent':'RyotaWorkoutBuild/8.1'})
    with urlopen(request,timeout=90) as response, archive.open('wb') as out:
        shutil.copyfileobj(response,out,1024*1024)
    with zipfile.ZipFile(archive) as z:
        data_file=next(n for n in z.namelist() if n.endswith('/data/exercises.json'))
        prefix=data_file[:-len('data/exercises.json')]
        data=json.loads(z.read(data_file))
        license_text=z.read(prefix+'LICENSE').decode('utf-8',errors='replace')
        if 'CC0' not in license_text and 'Creative Commons' not in license_text:
            raise ValueError('Licença CC0 não localizada')
        records={e['slug']:e for e in data}
        index=[]
        for slug,(name,group,desc) in PICKS.items():
            record=records[slug]['video']
            media=z.read(prefix+record['path'])
            if sha256(media).hexdigest().lower()!=record['sha256'].lower():
                raise ValueError('SHA-256 inválido: '+slug)
            if len(media)<10000 or media[4:8]!=b'ftyp':
                raise ValueError('MP4 inválido: '+slug)
            dest=MEDIA/(slug+'.mp4')
            dest.write_bytes(media)
            index.append(dict(id=slug,name=name,group=group,description=desc,file='videos/'+dest.name,bytes=len(media),author='Workout Free Videos (namnq)',license='CC0 1.0 Universal',source=SOURCE+'/tree/'+TAG,audio='Sem áudio',sha256=sha256(media).hexdigest()))
        (MEDIA/'LICENSE-CC0.txt').write_text(license_text,encoding='utf-8')
(ROOT/'media-index.js').write_text('const videosRyota = '+json.dumps(index,ensure_ascii=False)+';\n',encoding='utf-8')
print('Vídeos:',len(index),'bytes:',sum(v['bytes'] for v in index))
