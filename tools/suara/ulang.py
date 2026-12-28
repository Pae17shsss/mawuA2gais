# Putaran kedua: klip yang belum lolos, pinyinnya berubah, atau belum pernah dirender. python3 ulang.py <bagian> <jumlah>
import sys,os,json,re
A,N=int(sys.argv[1]),int(sys.argv[2]); PM=int((sys.argv+['2'])[3]); sys.argv=['ulang.py',str(A),str(N),'2']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'render.py'),encoding='utf8').read().split("L=json.load(open('teks.json'))")[0])
tts.SYL['shei']=['ㄕ','ㄟ']; melo.SY[tuple(tts.SYL['shei'])]='shei'; melo.MS['shei']=('sh','ei'); tts.init(1)
_s=tts.syl
tts.syl=lambda x: ('er',5) if x=='r' else _s(x)   # 一點兒: 兒 ringan
S={}
for f in os.listdir('.'):
    if re.match(r'log_[fmu]\d\.jsonl$',f):
        for l in open(f):
            r=json.loads(l); S[r['id']]=r if r['id'] not in S or r['e']<=S[r['id']]['e'] or f[4]=='u' else S[r['id']]
old={x['v']+x['k']:x['py'] for x in json.load(open('teks0.json'))} if os.path.exists('teks0.json') else {}
L=[x for x in json.load(open('teks.json')) if x['p']<=PM]; AN=[]
for x in L:
    i=hashlib.md5((x['v']+x['k']).encode()).hexdigest()[:12]; r=S.get(i); ub=old.get(x['v']+x['k'],x['py'])!=x['py']
    if r is None or (not r.get('u') and (r['e']>(.4 if x['n']>=8 else 0) or ub)): AN.append((i,x))   # yang sudah diulang tidak diulang lagi
AN=[q for j,q in enumerate(AN) if j%N==A]; print('antre',len(AN),flush=True); out=open(f'log_u{A}.jsonl','a')
SET=[(.86,.3,.3,'.'),(.8,.2,.1,'.'),(.75,.3,.2,','),(.9,.5,.5,'!'),(.84,.1,.05,'.'),(.7,.35,.3,'.')]
for i,x in AN:
    best=None; one=x['n']==1
    M=x['v']=='M'; opt=[('k',s) for s in (.9,.84,.96,.8,1.0)] if M else [('m',s) for s in SET]+([] if x['n']<4 else [('k',.9),('k',.84)])
    for eng,s in opt:
        try:
            if eng=='m': a=melo.say(x['t'],x['py'],*s); sr=44100
            else: a=tts.say(tts.phon(x['t'],x['py'])+([] if x['t'][-1] in '。？！' else ['.']),'zm_010' if M else 'zf_001',s); sr=24000
        except Exception as e: best=best or (9,None,0,str(e)[:50],eng); break
        a=fin(a,sr); g0=np.zeros(int(sr*.22),np.float32); t=np.concatenate([a,g0,a,g0,a]) if one else a; T=x['t']*3 if one else x['t']; P=' '.join([x['py']]*3) if one else x['py']
        for r in ((A1,None) if ADA_PAR else (A1,)):
            g=run(r or par(),t,sr); e=cmpr(T,P,g)
            if one: e=0 if e<=.4 else e
            if best is None or e<best[0]: best=(e,a,sr,g,eng)
            if e==0: break
        if best[0]==0: break
    e,a,sr,g,eng=best; rec={'id':i,'k':x['k'],'v':x['v'],'e':round(e,2),'n':x['n'],'g':g if e else '','u':1,'m':eng}
    if a is not None:
        rec['d']=round(len(a)/sr,2); pc=(np.clip(a,-1,1)*32767).astype('<i2').tobytes()
        subprocess.run([FF,'-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','32k','-reservoir','0','-write_xing','0','-id3v2_version','0','-f','mp3',f'klip/{i}.mp3'],input=pc,check=True)
    out.write(json.dumps(rec,ensure_ascii=False)+'\n'); out.flush()
