"""Demonstrações esquemáticas originais, em MP4 silencioso. Requer Pillow, ffmpeg e DejaVu Sans."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from math import cos,sin,pi,radians,sqrt
import subprocess,os,json,hashlib
ROOT=Path(__file__).resolve().parents[1]/'app/src/main/assets'
OUT=ROOT/'aulas'
OUT.mkdir(exist_ok=True)
# key, label, view, first cue, second cue
clips=[
 ('overhead','Tríceps acima da cabeça na polia','Push','Cotovelos estáveis','Estenda os braços'),
 ('rdl','Terra romeno com halteres','Legs','Joelhos soltos','Quadril para trás'),
 ('press','Desenvolvimento máquina','Push','Alças nos ombros','Empurre para cima'),
 ('dpress','Desenvolvimento com halteres sentado','Push','Pés apoiados','Eleve os halteres'),
 ('fly','Crucifixo máquina','Push','Abra com controle','Aproxime as mãos'),
 ('reverse','Crucifixo inverso máquina','Pull','Peito no apoio','Abra os braços'),
 ('cablefly','Crucifixo na polia','Push','Cotovelos soltos','Aproxime as mãos'),
 ('push','Tríceps na polia','Push','Cotovelos fixos','Estenda os braços'),
 ('pushrope','Tríceps corda','Push','Cotovelos fixos','Desça a corda'),
 ('pushv','Tríceps com barra V na polia','Push','Cotovelos fixos','Empurre para baixo'),
 ('curl','Rosca direta com halteres','Pull','Palmas à frente','Dobre os cotovelos'),
 ('hammer','Rosca martelo','Pull','Punhos neutros','Dobre os cotovelos'),
 ('rope','Rosca martelo na corda','Pull','Polia baixa','Puxe a corda'),
 ('lower','Rosca na polia','Pull','Cotovelos fixos','Dobre os cotovelos'),
 ('bridge','Elevação pélvica','Legs','Pés apoiados','Eleve o quadril'),
 ('hip','Elevação pélvica máquina','Legs','Costas apoiadas','Alinhe o tronco'),
 ('extension','Cadeira extensora','Legs','Joelho no eixo','Estenda os joelhos'),
 ('single','Extensora unilateral','Legs','Um lado por vez','Eleve o rolo'),
 ('bench','Agachamento ao banco','Legs','Pés firmes','Toque o banco'),
 ('legcurl','Mesa flexora','Legs','Quadril apoiado','Dobre os joelhos'),
 ('pull','Puxada neutra','Pull','Palmas frente a frente','Puxe para o peito'),
 ('row','Remada sentada','Pull','Peito no apoio','Cotovelos para trás'),
 ('face','Face pull na polia','Pull','Corda alta','Mãos ao lado do rosto'),
 ('incline','Supino inclinado máquina','Push','Costas apoiadas','Empurre na diagonal'),
 ('chest','Supino máquina','Push','Alças no peito','Empurre à frente'),
 ('lateral','Elevação lateral máquina','Push','Ombros relaxados','Eleve os braços'),
 ('latcable','Elevação lateral na polia','Push','Polia baixa','Abra um braço'),
 ('scott','Rosca Scott máquina','Pull','Braços apoiados','Dobre os cotovelos'),
 ('dbrow','Remada com halter apoiada','Pull','Mão no banco','Cotovelo para trás')
]
accent='#ff4949';white='#e6ece9';grey='#536064';dim='#303b40';bg='#141317';blue='#94d8ef'
FONT=os.environ.get('FONT','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
F={s:ImageFont.truetype(FONT,s*2) for s in (12,14,16,19)}
def pt(p):return tuple(round(x*2) for x in p)
def dot(p,w,c):
 x,y=pt(p);d.ellipse((x-w,y-w,x+w,y+w),fill=c)
def line(a,b,w=7,c=grey):
 d.line((pt(a),pt(b)),fill=c,width=round(w*2));dot(a,w,c);dot(b,w,c)
def polar(p,l,a):
 t=radians(a);return (p[0]+l*cos(t),p[1]+l*sin(t))
def conn(a,b,l,m,side):
 x,y=b[0]-a[0],b[1]-a[1];r=max(.01,(x*x+y*y)**.5);h=(r*r+l*l-m*m)/(2*r);j=sqrt(max(0,l*l-h*h))*side
 return a[0]+(x*h-y*j)/r,a[1]+(y*h+x*j)/r
def label(p,t,c=white,s=14):d.text(pt(p),t,fill=c,font=F[s],anchor='lm')
def joint(p):dot(p,12,bg);dot(p,7,white)
def limb(a,b,c,active=False):
 color=accent if active else white
 line(a,b,14,color);line(b,c,11,color);joint(b);dot(c,12,color)
def shoe(p):
 line(p,(p[0]+17,p[1]+4),10,white)
def body(h,s,ang=-90):
 line(h,s,29,'#6e8084');line(h,s,18,'#394a50');neck=polar(s,15,ang);line(s,neck,11,white);head=polar(s,29,ang);dot(head,32,white);dot(s,14,white);dot(h,16,white)
def roller(p):
 dot(p,26,grey);dot(p,16,bg);dot(p,7,blue)
def cable(a,b):line(a,b,2,blue)
def bench(x,y,w):
 line((x,y),(x,297));line((x+w,y),(x+w,297));line((x-5,y),(x+w+6,y),13)
def handle(p):dot(p,23,blue);dot(p,13,bg);dot(p,8,accent)
def scene(k,t):
 if k=='overhead':
  # Projeção lateral, com corda vindo de trás da cabeça.
  f=(337,289);h=(270,190);s=polar(h,79,-66)
  limb(h,(249,240),(218,287));shoe((218,287))
  limb(h,(321,232),f);shoe(f);body(h,s,-66)
  e=polar(s,53,-61);w=polar(e,54,-166+100*t)
  cable((149,119),w);roller((149,119));limb(s,e,w,True);joint(s)
  line(w,polar(w,11,-80),6,blue)
 elif k=='rdl':
  # Braços soltos, halteres junto às pernas. Quadril se desloca para trás.
  f=(288,287);q=polar(f,67,-86+5*t);h=polar(q,72,-98-33*t)
  angle=-90+60*t;s=polar(h,81,angle)
  body(h,s,angle);limb(h,q,f,True);shoe(f)
  w=polar(s,89,78+13*t);e=polar(s,45,78+13*t)
  limb(s,e,w);handle(w);joint(h)
 elif k in ('extension','single'):
  bench(240,228,76);line((228,228),(212,103),15)
  h=(250,207);s=(235,121);q=(328,205);f=polar(q,81,95-91*t)
  body(h,s,-97);limb(s,(242,169),(267,218));limb(h,q,f,True);shoe(f)
  line(q,polar(q,72,95-91*t),4,grey);roller(polar(q,71,95-91*t-10));joint(q)
 elif k=='legcurl':
  bench(163,218,197);h=(295,191);s=(211,186);q=(373,194);f=polar(q,79,6-99*t)
  body(h,s,-174);limb(s,(189,230),(159,218));limb(h,q,f,True);line(f,(f[0]-2,f[1]+14),10,white)
  roller(polar(q,70,-4-99*t));joint(q)
 elif k in ('bridge','hip'):
  machine=k=='hip'
  if machine:bench(125,235,97)
  s=(188,210 if machine else 281);f=(343,288);a=(42-43*t if machine else -2-24*t)
  h=polar(s,94,a);q=conn(h,f,81,84,-1)
  body(h,s,-178 if not machine else -145);limb(h,q,f,True);shoe(f)
  if machine:
   line((299,289),h,5);roller((h[0],h[1]-10));limb(s,(208,241),(247,244))
  else:limb(s,(234,287),(269,289))
 elif k=='bench':
  bench(167,229,74);f=(314,286);q=polar(f,78,-87+16*t);h=polar(q,84,-99-80*t);s=polar(h,80,-87+34*t)
  body(h,s,-90+18*t);limb(h,q,f,True);shoe(f);limb(s,polar(s,48,22-14*t),polar(s,91,15-16*t))
 elif k in ('fly','reverse','cablefly'):
  # Overhead view. Hands travel on an arc at shoulder height.
  if k=='reverse':t=1-t
  if k!='cablefly':
   line((241,196 if k=='reverse' else 257),(333,196 if k=='reverse' else 257),14)
  line((247,223),(327,223),30,grey);dot((287,222),44,white)
  for side in (-1,1):
   s=(287+side*40,222);angle=-7-89*t
   e=polar(s,58,angle if side==1 else 180-angle);w=polar(e,61,angle-17 if side==1 else 197-angle)
   if k=='cablefly':cable(w,(287+side*184,241))
   else:line((287+side*81,252),w,5)
   limb(s,e,w,True);dot(w,13,blue)
  label((28,279),'VISTA DE CIMA',blue,12)
 elif k in ('press','dpress','lateral','latcable'):
  sitting=k!='latcable'
  if sitting:bench(246,228,79);line((285,221),(285,111),70,dim)
  h=(285,205 if sitting else 191);s=(285,h[1]-77);body(h,s)
  for a in (-1,1):
   u=(285+a*32,s[1]);line(s,u,22,white);leg=(285+a*29,222 if sitting else 237);limb(h,leg,(leg[0],288));line((leg[0]-5,292),(leg[0]+6,292),10,white)
   if k in ('lateral','latcable'):
    angle=84-(72*t if k=='lateral' or a>0 else 0);e=polar(u,51,angle if a==1 else 180-angle)
    w=polar(e,46,(angle-8 if a==1 else 188-angle))
    if k=='latcable' and a>0:cable((157,286),w);roller((157,286))
    if k=='lateral':line((u[0],u[1]+4),(e[0],e[1]+6),6);roller((e[0],e[1]+7))
   else:
    e=polar(u,49,32-98*t if a==1 else 148+98*t)
    w=polar(e,46,-94+2*t if a==1 else -86-2*t)
    if k=='press':line((285+a*132,150),w,5,grey)
   limb(u,e,w,True)
   if k=='dpress':handle(w)
 elif k=='dbrow':
  bench(300,219,118);h=(227,181);s=(306,148);body(h,s,-29)
  limb(h,(249,224),(202,285));shoe((202,285));limb(s,(337,179),(367,208))
  e=polar(s,49,91+83*t);w=polar(e,52,91);limb(s,e,w,True);handle(w)
 else:
  seated=k in ('incline','chest','pull','row','scott')
  if seated:
   bench(226,222,84);h=(255,203);s=(216 if k=='incline' else 251,131 if k=='incline' else 118)
   if k in ('incline','chest'):line((233,215),(s[0]-22,s[1]-21),14)
   limb(h,(326,210),(331,287));shoe((331,287))
  else:
   h=(272,173);s=(272,97);limb(h,(275,231),(272,287));shoe((272,287))
  body(h,s,-112 if k=='incline' else -90)
  if k in ('push','pushrope','pushv'):
   e=(277,148);w=polar(e,52,-23+98*t);roller((406,35));cable((406,35),w)
  elif k in ('curl','hammer','lower','rope','scott'):
   e=(294,149) if k=='scott' else (276,149);w=polar(e,52,(48-108*t if k=='scott' else 79-130*t))
   if k=='scott':line((260,142),(316,182),16)
   if k in ('lower','rope'):roller((383,276));cable((383,276),w)
   else:handle(w)
  elif k=='pull':
   w=(303,35+101*t);e=conn(s,w,50,53,1);cable(w,(303,10));line((284,192),(313,192),16)
  elif k in ('incline','chest'):
   w=polar(s,32+69*t,-29 if k=='incline' else 0);e=conn(s,w,50,53,1);line(w,(387,222),6)
  elif k=='row':
   line((282,219),(282,148),12);w=(349-55*t,157);e=conn(s,w,54,55,1);line(w,(389,281),5)
  elif k=='face':
   w=(372-83*t,93-24*t);e=(322-70*t,103+6*t);cable(w,(432,74));roller((432,74))
  limb(s,e,w,True);joint(s)
  if k in ('pushrope','rope'):
   line(w,(w[0]+13,w[1]+(-17 if k=='pushrope' else 17)),5,blue)
  elif k in ('push','pushv','lower','chest','incline','face','row','pull'):dot(w,10,blue)
def movie(k,name,group,cue1,cue2):
 global d
 dest=OUT/(k+'.mp4')
 if not dest.exists():
  proc=subprocess.Popen(['ffmpeg','-loglevel','error','-nostdin','-threads','1','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1152x648','-r','24','-i','-','-vf','scale=576:324:flags=lanczos','-threads','2','-an','-vcodec','libx264','-profile:v','main','-crf','20','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],stdin=subprocess.PIPE)
  for i in range(120):
   t=(1-cos(2*pi*max(0,min(1,(i-9)/102))))/2
   im=Image.new('RGB',(1152,648),bg);d=ImageDraw.Draw(im)
   for x in range(24,570,24):
    for y in range(32,305,24):dot((x,y),2,'#302d34')
   line((22,298),(554,298),2,grey)
   label((22,24),'RYOTA',accent,19);label((22,47),'MOVIMENTO',white,12);label((21,73),name.split(' ')[0],blue,14)
   label((454,25),group.upper(),blue,14)
   scene(k,t)
   label((22,312),cue1 if t<.5 else cue2,white,14)
   line((352,313),(554,313),4,dim);line((352,313),(352+t*202,313),4,accent)
   proc.stdin.write(im.tobytes())
  proc.stdin.close()
  if proc.wait():raise RuntimeError(k)
 return dict(id=k,name=name,group=group,file='aulas/'+dest.name,bytes=dest.stat().st_size,author='Ryota Workout',license='Diagrama de movimento',audio='Sem áudio',description='Demonstração esquemática · '+cue1+' · '+cue2,sha256=hashlib.sha256(dest.read_bytes()).hexdigest())
if __name__=='__main__':
 data=[movie(*r) for r in clips]
 (ROOT/'aulas.js').write_text('const aulas = '+json.dumps(data,ensure_ascii=False,indent=1)+';\n',encoding='utf-8')
