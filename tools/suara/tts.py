import json,re,sys,unicodedata,numpy as np,onnxruntime as ort
from pypinyin import pinyin,Style
D='buka/kokoro-multi-lang-v1_1/'
TOK={}
for l in open(D+'tokens.txt',encoding='utf8'):
    l=l.rstrip('\n'); k,v=l.rsplit(' ',1); TOK[k if k else ' ']=int(v)
META=None; SESS=None; VOI=None
def init(th=2):
    global SESS,VOI,META
    so=ort.SessionOptions(); so.intra_op_num_threads=th; so.inter_op_num_threads=1
    SESS=ort.InferenceSession(D+'model.onnx',so,providers=['CPUExecutionProvider'])
    m=SESS.get_modelmeta().custom_metadata_map; META=dict(x.split('->') for x in m['speaker2id'].split(','))
    VOI=np.fromfile(D+'voices.bin',dtype=np.float32).reshape(103,510,1,256)
# peta suku kata → bunyi, dari leksikon huruf tunggal
SYL={}
def build():
    from collections import Counter
    c={}
    for l in open(D+'lexicon-zh.txt',encoding='utf8'):
        p=l.split()
        if len(p)<3 or len(p[0])!=1 or not p[-1].isdigit(): continue
        r=pinyin(p[0],style=Style.TONE3,neutral_tone_with_five=True,v_to_u=True)[0][0]
        if not r[-1].isdigit(): continue
        if r[-1]!=p[-1]: continue
        c.setdefault(r[:-1],Counter())[' '.join(p[1:-1])]+=1
    for k,v in c.items(): SYL[k]=v.most_common(1)[0][0].split()
build()
MARK={'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4}
def syl(s):  # "wǒ" → ("wo",3)
    s=unicodedata.normalize('NFD',s.lower()); t=5; o=''
    for ch in s:
        if ch in MARK: t=MARK[ch]
        elif ch=='\u0308': o=o[:-1]+'ü'
        elif ch.isalpha(): o+=ch
    return o,t
han=lambda c:'\u3400'<=c<='\u9fff'
def norm(b):
    if b in SYL: return b
    b2=b.replace('v','ü')
    if b2 in SYL: return b2
    if b2 in('lue','nue'): return b2.replace('ue','üe')
    return None
PUN={'，':',','、':',','。':'.','！':'!','？':'?','；':';','：':',','…':'…',',':',','.':'.','!':'!','?':'?',':':',',';':';'}
def phon(text,py,words=None):
    ys=[syl(x) for x in py.split()]; hs=[c for c in text if han(c)]
    if len(ys)!=len(hs): raise ValueError(f'jumlah beda {len(hs)}≠{len(ys)}')
    # susun daftar [huruf, suku, nada] + tanda baca, per klausa
    seq=[];k=0
    for c in text:
        if han(c): seq.append([c,ys[k][0],ys[k][1]]);k+=1
        elif c in PUN: seq.append([PUN[c]])
    # sandhi
    n=len(seq); nx=lambda i: seq[i+1] if i+1<n and len(seq[i+1])==3 else None
    for i in range(n):
        s=seq[i]
        if len(s)!=3: continue
        q=nx(i); pv=seq[i-1] if i>0 and len(seq[i-1])==3 else None
        if s[0]=='不' and s[1]=='bu' and s[2]==4 and q and q[2]==4: s[2]=2
        if s[0]=='一' and s[1]=='yi' and s[2]==1 and q and not(pv and pv[0] in '第十月零二三四五六七八九一') and q[0] not in '月二三四五六七八九零一號':
            s[2]=2 if q[2]==4 or q[0] in '個' else 4
        if s[0] in '一' and pv and q and pv[0]==q[0]: s[2]=5  # 看一看
    # 3-3: dari kanan ke kiri per pasangan kata (dibatasi klausa); deret panjang dipotong tiap 2
    i=0
    while i<n:
        if len(seq[i])==3 and seq[i][2]==3:
            j=i
            while j+1<n and len(seq[j+1])==3 and seq[j+1][2]==3: j+=1
            L=j-i+1
            if L==2: seq[i][2]=2
            elif L==3: seq[i][2]=3 if words and words.get(i) else 2; seq[i+1][2]=2
            elif L>3:
                for a in range(i,j): 
                    if (j-a)%2==1: seq[a][2]=2
            i=j+1
        else: i+=1
    out=[]
    for s in seq:
        if len(s)==1: out.append(s[0]); continue
        b=norm(s[1])
        if b is None: raise ValueError('suku tak dikenal '+s[1])
        out+=SYL[b]+[str(s[2])]
    return out
def ids(ph):
    r=[]
    for p in ph:
        if p not in TOK: raise ValueError('token '+p)
        r.append(TOK[p])
    return r
def say(ph,voice,speed=1.0):
    t=ids(ph); L=min(len(t),509); st=VOI[int(META[voice]),L].reshape(1,256)
    a=SESS.run(None,{'tokens':np.array([[0]+t+[0]],dtype=np.int64),'style':st,'speed':np.array([speed],dtype=np.float32)})[0]
    return a.reshape(-1)
def trim(a,sr=24000,pad=.05,th=.012):
    e=np.abs(a); ix=np.where(e>th)[0]
    if len(ix)==0: return a
    return a[max(0,ix[0]-int(pad*sr)):min(len(a),ix[-1]+int((pad+.06)*sr))]
if __name__=='__main__':
    print(len(SYL),'suku'); 
    for x in ['nü','lüe','xue','xiong','er','zi','shi','yue','wo','lo','o','ei','yo','n']: print(x,SYL.get(x),end=' ')
    print(phon('我是印尼人，你好嗎？','wǒ shì yìn ní rén nǐ hǎo ma'))
