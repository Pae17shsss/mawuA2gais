import sys; sys.argv=['satu.py','0','1','2']
exec(open('render.py',encoding='utf8').read().split("L=json.load(open('teks.json'))")[0]); A1n=A1
def bagi(a,sr):
    w=int(sr*.01); e=np.array([np.sqrt(np.mean(a[i:i+w]**2)) for i in range(0,len(a)-w,w)]); th=max(.006,e.max()*.06); q=e<th; seg=[];i=0
    while i<len(q):
        if not q[i]:
            j=i
            while j<len(q) and (not q[j] or (j+6<len(q) and not all(q[j:j+7]))): j+=1
            if j-i>8: seg.append((max(0,(i-4))*w,min(len(a),(j+4)*w)))
            i=j
        else: i+=1
    return [a[s:t] for s,t in seg]
for z,p in [('書','shū'),('國','guó'),('點','diǎn'),('冷','lěng'),('渴','kě'),('綠','lǜ'),('幫','bāng'),('門','mén'),('課','kè'),('好','hǎo'),('熱','rè'),('想','xiǎng')]:
    for sp in (.8,.7):
        a=melo.say(f'{z}，{z}，{z}',' '.join([p]*3),sp,.25,.2); s=bagi(a,44100); o=[]
        for x in s:
            y=fin(x,44100); g=np.zeros(9000,np.float32); o.append(run(A1,np.concatenate([y,g,y,g,y]),44100)+f'({len(x)/44100:.2f}s)')
        print(z,sp,'utuh:',run(A1,a,44100),'potong:',o,flush=True)
