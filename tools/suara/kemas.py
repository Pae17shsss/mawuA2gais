# Mengemas klip yang lolos → <tujuan>/suara/*.bin + <tujuan>/suara.js. python3 kemas.py ../../
import sys,os,re,json,hashlib
dst=sys.argv[1]; R={}
for f in sorted(os.listdir('.'),key=lambda f:(f.startswith('log_u'),f)):
    if re.match(r'log_[fmu]\d\.jsonl$',f):
        for l in open(f): r=json.loads(l); R[r['id']]=r
def fnv(s):
    h=0x811c9dc5
    for b in s.encode(): h=((h^b)*0x01000193)&0xffffffff
    return b36(h)
def b36(n):
    o=''
    while True:
        n,r=divmod(n,36); o='0123456789abcdefghijklmnopqrstuvwxyz'[r]+o
        if not n: return o
T=json.load(open('teks.json')); old={x['v']+x['k']:x['py'] for x in json.load(open('teks0.json'))} if os.path.exists('teks0.json') else {}
def urut(x):
    g=x['g']; m=re.match(r'([a-zA-Z]+)(\d*)',g); return ({'b':0,'T':1,'pola':2,'vs':3,'w':4,'sim':5,'x':6}[m[1]],int(m[2] or 0))
ok=[];no=0;H={}
for x in T:
    i=hashlib.md5((x['v']+x['k']).encode()).hexdigest()[:12]; r=R.get(i); p=f'klip/{i}.mp3'
    if not r or not os.path.exists(p) or r['e']>(.4 if x['n']>=8 else 0) or (old.get(x['v']+x['k'],x['py'])!=x['py'] and not r.get('u')): no+=1; continue
    h=fnv(x['v']+x['k']); assert H.get(h,x['v']+x['k'])==x['v']+x['k'],('sidik jari bentrok',h); H[h]=x['v']+x['k']; ok.append((urut(x),h,r['d'],p))
ok.sort(key=lambda a:a[0]); od=os.path.join(dst,'suara'); os.makedirs(od,exist_ok=True); P=[]; buf=b'';ls=[];last=None
def tutup():
    global buf,ls
    if not buf: return
    n=f'p{len(P)+1:03d}-{hashlib.sha256(buf).hexdigest()[:8]}'; open(os.path.join(od,n+'.bin'),'wb').write(buf); P.append([n,' '.join(ls)]); buf=b'';ls=[]
for g,h,d,p in ok:
    b=open(p,'rb').read(); assert b[0]==0xff and b[1]&0xe0==0xe0,p
    if len(buf)+len(b)>360000 or (g!=last and len(buf)>150000): tutup()
    last=g; buf+=b; ls.append(f'{h}.{b36(round(d*10))}.{b36(len(b))}')
tutup(); mb=round(sum(os.path.getsize(os.path.join(od,q[0]+'.bin')) for q in P)/1048576)
open(os.path.join(dst,'suara.js'),'w').write('/* dibuat otomatis oleh tools/suara/kemas.py: paket → sidik jari teks, lama, panjang */\nwindow.XB_SUARA='+json.dumps({'mb':mb,'p':P},separators=(',',':'))+';\n')
print('klip',len(ok),'tidak dipakai',no,'paket',len(P),'MB',mb)
