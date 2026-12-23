import numpy as np,onnxruntime as ort,tts
from collections import Counter
from pypinyin import pinyin,Style
D='buka/vits-melo-tts-zh_en/'
TK={}
for l in open(D+'tokens.txt',encoding='utf8'):
    k,v=l.rstrip('\n').rsplit(' ',1); TK[k]=int(v)
MS={}
def build():
    c={}
    for l in open(D+'lexicon.txt',encoding='utf8'):
        p=l.split()
        if len(p[0])!=1 or not('\u3400'<=p[0]<='\u9fff') or len(p)!=5: continue
        r=pinyin(p[0],style=Style.TONE3,neutral_tone_with_five=True,v_to_u=True)[0][0]
        if r[-1]!=p[3]: continue
        c.setdefault(r[:-1],Counter())[(p[1],p[2])]+=1
    for k,v in c.items(): MS[k]=v.most_common(1)[0][0]
build()
S=None
def init(th=2):
    global S
    so=ort.SessionOptions(); so.intra_op_num_threads=th; S=ort.InferenceSession(D+'model.onnx',so,providers=['CPUExecutionProvider'])
def nrm(b):
    for x in (b,b.replace('v','ü'),b.replace('ue','üe')):
        if x in MS: return x
    raise ValueError('suku '+b)
def seq(text,py):   # daftar (fonem, nada) memakai sandhi dari tts.py
    ph=tts.phon(text,py)
    return ph
SY={tuple(v):k for k,v in tts.SYL.items()}
def toks(text,py,bare3=None):
    ph=tts.phon(text,py); out=[];buf=[]
    for p in ph:
        if p in '12345' and len(p)==1:
            b=nrm(SY[tuple(buf)]); i,f=MS[b]; t=int(p); out+= [(i,t),(f,t)]; buf=[]
        elif p in tts.PUN.values() and not buf: out.append(({':':',',';':','}.get(p,p),0))
        else: buf.append(p)
    return out
def say(text,py,speed=1.0,ns=.35,nw=.35,end='.'):
    q=toks(text,py)
    if end and q[-1][0] not in '.!?…': q.append((end,0))
    q=[('_',0)]+q+[('_',0)]
    x=[0];t=[0]
    for a,b in q: x+=[TK[a],0]; t+=[b,0]
    r=S.run(None,{'x':np.array([x],dtype=np.int64),'x_lengths':np.array([len(x)],dtype=np.int64),'tones':np.array([t],dtype=np.int64),'sid':np.array([1],dtype=np.int64),'noise_scale':np.array([ns],dtype=np.float32),'length_scale':np.array([1/speed],dtype=np.float32),'noise_scale_w':np.array([nw],dtype=np.float32)})[0]
    return r.reshape(-1).astype(np.float32)
if __name__=='__main__':
    import time,sys,sherpa_onnx,soundfile as sf
    from pypinyin import lazy_pinyin
    init(2)
    P='buka/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09/'
    rec=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=P+'model.int8.onnx',tokens=P+'tokens.txt',num_threads=2,language='zh',use_itn=False)
    def asr(a,sr=44100):
        s=rec.create_stream(); s.accept_waveform(sr,np.concatenate([np.zeros(sr//5,np.float32),a,np.zeros(sr//5,np.float32)])); rec.decode_stream(s); return s.result.text
    W=[x.split(' ',1) for x in '睡覺 shuì jiào|眼鏡 yǎn jìng|眼睛 yǎn jīng|北京 běi jīng|理由 lǐ yóu|買東西 mǎi dōng xi|賣東西 mài dōng xi|時間 shí jiān|事件 shì jiàn|語言 yǔ yán|遲到 chí dào|教師 jiào shī|教室 jiào shì|小雞 xiǎo jī|手機 shǒu jī|司機 sī jī|四季 sì jì|早上 zǎo shàng|飯店 fàn diàn|水果 shuǐ guǒ|我想問你一個問題 wǒ xiǎng wèn nǐ yí gè wèn tí|請往前走到路口左轉 qǐng wǎng qián zǒu dào lù kǒu zuǒ zhuǎn|這件衣服太貴了，可以便宜一點嗎 zhè jiàn yī fú tài guì le kě yǐ pián yí yì diǎn ma'.split('|')]
    for sp,ns,nw in [(1.0,.35,.35),(.85,.35,.35),(.85,.2,.1),(.85,.6,.6)]:
        h=tot=0;bad=[];d=0;t0=time.time()
        for z,p in W:
            a=say(z,p,sp,ns,nw); d+=len(a)/44100; a=tts.trim(a,44100); r=asr(a); x=lazy_pinyin(r,style=Style.TONE3); y=[tts.syl(k)[0]+str(tts.syl(k)[1]) for k in p.split()]; y=[k.rstrip('5') for k in y]; ok=sum(1 for i,q in enumerate(y) if i<len(x) and x[i].rstrip('5')==q); h+=ok;tot+=len(y)
            if ok<len(y): bad.append(z+'→'+r)
            if sp==.85 and ns==.35: sf.write('uji/melo_'+z[:4]+'.wav',a,44100) if __import__('os').makedirs('uji',exist_ok=True) is None else 0
        print(sp,ns,nw,round(h/tot,3),'dur',round(d,1),'rtf',round((time.time()-t0)/d,2),' '.join(bad),flush=True)
