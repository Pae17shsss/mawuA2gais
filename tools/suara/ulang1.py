# Putaran ketiga: kata satu huruf dipotong dari pengulangan "書，書，書" karena satu suku kata lepas sering terdengar janggal. python3 ulang1.py <bagian> <jumlah>
import sys; A0,N0=int(sys.argv[1]),int(sys.argv[2])
exec(open('satu.py',encoding='utf8').read().split('for z,p in')[0])
import re
tts.SYL['shei']=['ㄕ','ㄟ']; melo.SY[tuple(tts.SYL['shei'])]='shei'; melo.MS['shei']=('sh','ei')
S={}
for f in sorted(os.listdir('.'),key=lambda f:(f.startswith('log_u'),f)):
    if re.match(r'log_[fu]\d\.jsonl$',f):
        for l in open(f): r=json.loads(l); S[r['id']]=r
L=[x for x in json.load(open('teks.json')) if x['p']<=2 and x['v']=='F' and x['n']==1]; AN=[]
for x in L:
    i=hashlib.md5((x['v']+x['k']).encode()).hexdigest()[:12]; r=S.get(i)
    if r is None or r['e']>0: AN.append((i,x))
AN=AN[A0::N0]; print('antre',len(AN),flush=True); out=open(f'log_u{A0+5}.jsonl','a'); n=0
for i,x in AN:
    best=None; z,p=x['k'],x['py']
    for sp,ns,nw in [(.7,.25,.2),(.62,.25,.2),(.78,.3,.3),(.66,.15,.1),(.55,.3,.3),(.72,.45,.4)]:
        a=melo.say(f'{z}，{z}，{z}',' '.join([p]*3),sp,ns,nw)
        for s in bagi(a,44100):
            if not .2<len(s)/44100<.75: continue
            y=fin(s,44100); g0=np.zeros(9000,np.float32); t=np.concatenate([y,g0,y,g0,y])
            for r in (A1,None):
                g=run(r or par(),t,44100); e=cmpr(z*3,' '.join([p]*3),g); e=0 if e<=.4 else e
                if best is None or e<best[0]: best=(e,y,g)
                if e==0: break
            if best[0]==0: break
        if best and best[0]==0: break
    if not best: continue
    e,y,g=best; rec={'id':i,'k':z,'v':'F','e':round(e,2),'n':1,'g':g if e else '','u':1,'m':'potong','d':round(len(y)/44100,2)}
    if e==0:
        n+=1; pc=(np.clip(y,-1,1)*32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','44100','-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','32k','-reservoir','0','-write_xing','0','-id3v2_version','0','-f','mp3',f'klip/{i}.mp3'],input=pc,check=True)
        out.write(json.dumps(rec,ensure_ascii=False)+'\n'); out.flush()
print('lolos',n,flush=True)
