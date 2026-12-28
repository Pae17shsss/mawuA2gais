import sys,os,json,hashlib,numpy as np,sherpa_onnx,opencc,time,subprocess,re
from pypinyin import pinyin,Style
import tts,melo
part,nproc,maxp=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); male=sys.argv[4] if len(sys.argv)>4 else ''
os.environ['OMP_NUM_THREADS']='1'
os.makedirs('klip',exist_ok=True)
if male: tts.init(1)
else: melo.init(1)
P='buka/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09/'
A1=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=P+'model.int8.onnx',tokens=P+'tokens.txt',num_threads=1,language='zh',use_itn=False)
Q='buka/sherpa-onnx-paraformer-zh-2024-03-09/'
ADA_PAR=os.path.exists(Q)   # Paraformer (950 MB) opsional: tanpa itu hanya SenseVoice yang memeriksa
FF=os.environ.get('FFMPEG','ffmpeg')   # ffmpeg dari PATH, atau jalur lain lewat FFMPEG (mis. dari paket imageio-ffmpeg)
A2=None
def par():
    global A2
    if A2 is None: A2=sherpa_onnx.OfflineRecognizer.from_paraformer(paraformer=Q+'model.int8.onnx',tokens=Q+'tokens.txt',num_threads=1)
    return A2
T2S=opencc.OpenCC('t2s')
def run(r,a,sr):
    # ke 16k dengan interpolasi FFT sederhana
    import scipy.signal as ss
    b=ss.resample_poly(a,160,441) if sr==44100 else ss.resample_poly(a,2,3)
    b=np.concatenate([np.zeros(3200),b,np.zeros(3200)]).astype(np.float32); s=r.create_stream(); s.accept_waveform(16000,b); r.decode_stream(s); return re.sub(r'[^\u3400-\u9fff]','',s.result.text)
VAR={'妳':'你','她':'他','它':'他','嘛':'吗','哪':'那','裡':'里','裏':'里'}
def cmpr(txt,py,got):
    # kembalikan (jumlah beda suku, jumlah beda nada)
    ex=[(T2S.convert(c),)+tts.syl(y) for c,y in zip([c for c in txt if tts.han(c)],py.split())]
    gp=[]
    for c in got:
        r=pinyin(c,style=Style.TONE3,heteronym=True,neutral_tone_with_five=True,v_to_u=True)[0]; gp.append((c,r))
    # sejajarkan (Levenshtein) dengan biaya: 0 sama, 0.4 beda nada saja, 1 beda suku
    n,m=len(ex),len(gp)
    def cost(e,g):
        ec=VAR.get(e[0],e[0]); gc=VAR.get(g[0],g[0])
        if ec==gc: return 0
        b=e[1].replace('v','ü'); best=1
        for r in g[1]:
            rb,rt=r[:-1],int(r[-1]) if r[-1].isdigit() else 5
            if rb==b:
                if rt==e[2] or rt==5 or e[2]==5 or (e[2]==3 and rt==2): return 0
                best=.4
        return best
    d=np.zeros((n+1,m+1)); d[:,0]=np.arange(n+1); d[0,:]=np.arange(m+1)
    for i in range(1,n+1):
        for j in range(1,m+1): d[i,j]=min(d[i-1,j]+1,d[i,j-1]+1,d[i-1,j-1]+cost(ex[i-1],gp[j-1]))
    return float(d[n,m])
def fin(a,sr):
    a=tts.trim(a,sr,pad=.045,th=.01); r=np.sqrt(np.mean(a**2))+1e-9; g=min(.105/r,.93/(np.abs(a).max()+1e-9)); a=a*g; k=int(.008*sr); a[:k]*=np.linspace(0,1,k); k=int(.03*sr); a[-k:]*=np.linspace(1,0,k); return np.concatenate([np.zeros(int(.02*sr)),a,np.zeros(int(.05*sr))]).astype(np.float32)
L=json.load(open('teks.json')); L=[x for x in L if x['p']<=maxp and (x['v']=='M')==bool(male)]
L=[x for i,x in enumerate(L) if i%nproc==part]; log=f"log_{'m' if male else 'f'}{part}.jsonl"; done=set()
if os.path.exists(log): done={json.loads(l)['id'] for l in open(log)}
out=open(log,'a'); t0=time.time(); dur=0
SET=[(.88,.3,.3,'.'),(.88,.2,.1,'.'),(.84,.35,.35,','),(.92,.45,.4,'.'),(.8,.25,.2,'.')]
for x in L:
    id=hashlib.md5((x['v']+x['k']).encode()).hexdigest()[:12]
    if id in done: continue
    best=None
    for t,(sp,ns,nw,end) in enumerate(SET):
        try:
            if male: a=tts.say(tts.phon(x['t'],x['py'])+([] if x['t'][-1] in '。？！' else ['.']),male,[.9,.86,.94,.82,.98][t]); sr=24000
            else: a=melo.say(x['t'],x['py'],sp,ns,nw,end); sr=44100
        except Exception as e: best=(9,None,0,str(e)[:60]); break
        a=fin(a,sr); g=run(A1,a,sr); e=cmpr(x['t'],x['py'],g)
        if e>0 and ADA_PAR:
            g2=run(par(),a,sr); e2=cmpr(x['t'],x['py'],g2)
            if e2<e: e,g=e2,g2
        if best is None or e<best[0]: best=(e,a,sr,g)
        if e==0: break
    e,a,sr,g=best; rec={'id':id,'k':x['k'],'v':x['v'],'e':round(e,2),'n':x['n'],'g':g if e else ''}
    if a is not None:
        rec['d']=round(len(a)/sr,2); dur+=rec['d']; pc=(np.clip(a,-1,1)*32767).astype('<i2').tobytes()
        subprocess.run([FF,'-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','32k','-reservoir','0','-write_xing','0','-id3v2_version','0','-f','mp3',f'klip/{id}.mp3'],input=pc,check=True)
    out.write(json.dumps(rec,ensure_ascii=False)+'\n'); out.flush()
