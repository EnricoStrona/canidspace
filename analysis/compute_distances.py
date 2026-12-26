#!/usr/bin/env python3
# Claude Science — the python cells of one conversation, exported 2026-12-26 17:04 UTC
# assembled by Claude Science from its record of each cell (the cell's code as read back after it ran) — the code that RAN, nothing re-derived but for ACCOUNT-ID-REMOVED, which stands for an account's folder in a path, and for a cell marked kept, which stands indented inside try/except and ends with the statement that failed; run it top to bottom in one interpreter

# ── cell 1 · run_jyk3wq1nctbvw9b0e42hz96v3f · succeeded ─────────────────────────────────────────────
import os,sys,shutil
print(sys.version, os.getcwd(), os.environ.get('CS_WORKDIR'))
print(os.path.exists('/tmp/dl'), os.path.exists('/mnt/project-files'), os.cpu_count(), shutil.disk_usage('.').free/1e9)

# ── A separate Python from here: the variables above aren't in it ──

# ── cell 2 · run_jzsys49f5k2y1n61h3956mz2k2 · succeeded ─────────────────────────────────────────────
import subprocess as sp, pandas as pd, numpy as np, os, sys, shutil, urllib.request, gzip, re
D='/tmp/dl/'; os.environ['PATH']=os.path.dirname(sys.executable)+':'+os.environ['PATH']
print([shutil.which(x) for x in ('liftOver','bcftools','plink','plink2')])
f=D+'canFam2ToCanFam3.over.chain.gz'
if not os.path.exists(f): urllib.request.urlretrieve('https://hgdownload.soe.ucsc.edu/goldenPath/canFam2/liftOver/canFam2ToCanFam3.over.chain.gz',f)
g=pd.read_csv(D+'gpl.txt',sep='\t',comment=None,skiprows=0,names=list(range(8)),dtype=str,engine='c',on_bad_lines='skip')
i=g.index[g[0]=='ID'][0]; g=g.iloc[i+1:]; g=g[g[2].notna()][[0,1,2,3]]; g.columns=['id','chr','pos','al']; g['pos']=g.pos.astype(int)
print(len(g), g.al.value_counts().to_dict())
def lift(df,chain):
    b=df[df.pos>0]; b[['id','chr','pos']].assign(c='chr'+b.chr,s=b.pos-1,e=b.pos)[['c','s','e','id']].to_csv('/tmp/dl/a.bed',sep='\t',header=False,index=False)
    sp.run(['liftOver','/tmp/dl/a.bed',chain,'/tmp/dl/b.bed','/tmp/dl/u.bed'],check=True,capture_output=True)
    o=pd.read_csv('/tmp/dl/b.bed',sep='\t',names=['c','s','pos','id'],dtype={'c':str}); o['chr']=o.c.str[3:]; return o[['id','chr','pos']]
m3=lift(g,f); print('canFam3',len(m3))
s=pd.read_csv(D+'snpmap.txt',sep='\t'); s.columns=['id','chr','pos']; s['chr']=s.chr.astype(str)
j=m3.merge(s,on='id'); print('check vs Talenti canFam3 positions: n',len(j),'same',((j.chr_x==j.chr_y)&(j.pos_x==j.pos_y)).mean())
m4=lift(m3,D+'canFam3ToCanFam4.over.chain.gz'); m4=m4[m4.chr.isin([str(k) for k in range(1,39)])].merge(g[['id','al']],on='id')
m4=m4[m4.al.isin(['[A/G]','[A/C]','[T/C]','[T/G]'])].drop_duplicates(['chr','pos'],keep=False); print('autosomal, unambiguous, canFam4',len(m4))
m4.assign(c='chr'+m4.chr)[['c','pos']].sort_values(['c','pos']).to_csv(D+'sites.txt',sep='\t',header=False,index=False); m4.to_pickle(D+'m4.pkl')
print(sp.run(f"bcftools view -h {D}SNPs.bcf | grep '^##contig' | head -3",shell=True,capture_output=True,text=True).stdout)

# ── cell 3 · run_zs15rbr5vgdfk3m8k67rh1gs5v · succeeded ─────────────────────────────────────────────
import time; t0=time.time()
code={'AA':0,'AB':1,'BB':2}
ids=m4.id.values; pos_ix={k:i for i,k in enumerate(ids)}
def meta(g):
    T=[];B=[];A=[]
    for l in gzip.open(f'/tmp/geo/{g}_series_matrix.txt.gz','rt',errors='replace'):
        p=[x.strip('"\n\r') for x in l.split('\t')[1:]]
        if l.startswith('!Sample_title'):T=p
        if l.startswith('!Sample_geo_acc'):A=p
        if l.startswith('!Sample_char') and 'breed:' in l:B=[x.replace('breed: ','') for x in p]
    return pd.DataFrame(dict(gsm=A,title=T,breed=B,series=g))
def align(df):  # df index snp id, int8
    out=np.full((len(ids),df.shape[1]),-1,np.int8); k=np.array([pos_ix.get(x,-1) for x in df.index]); ok=k>=0; out[k[ok]]=df.values[ok]; return out
def conv(df): 
    v=df.values.astype(str); o=np.full(v.shape,-1,np.int8)
    for a,b in code.items(): o[v==a]=b
    return pd.DataFrame(o,index=df.index,columns=df.columns)
M=[];S=[]
for g in ['GSE96736','GSE83160','GSE70454']:
    L=gzip.open(f'/tmp/geo/{g}_series_matrix.txt.gz','rt',errors='replace').read().split('!series_matrix_table_begin\n')[1].split('!series_matrix_table_end')[0]
    import io; d=pd.read_csv(io.StringIO(L),sep='\t',index_col=0,dtype=str); mm=meta(g); assert list(d.columns)==list(mm.gsm)
    M.append(align(conv(d))); S.append(mm); print(g,d.shape,'missing',round((M[-1]<0).mean(),3),round(time.time()-t0))
d=pd.read_csv('/tmp/dl/talenti.txt.gz',sep='\t',skiprows=9,index_col=0,dtype=str); d=d[[c for c in d.columns if not c.startswith('Unnamed')]]
d=d.apply(lambda s:s.str[:2]); mm=meta('GSE121027'); mm['num']=mm.title.str.extract(r'(\d+)\s*$')[0]; print(d.shape,len(mm),set(mm.num)==set(d.columns),mm.num.duplicated().sum())
d=d[mm.num]; M.append(align(conv(d))); S.append(mm)
print('missing Talenti',round((M[-1]<0).mean(),3),round(time.time()-t0))

# ── cell 4 · run_wzj1tqz72115f0yc21md6fe7xb · succeeded ─────────────────────────────────────────────
mm=meta('GSE90441'); mm['num']=mm.title.str.extract(r'^(\d+)')[0]
with open('/tmp/dl/parker_gt.txt') as fh:
    h=fh.readline().rstrip('\r\n').split('\t'); nums=[x.replace('.GType','') for x in h[1:]]
    out=np.full((len(ids),len(nums)),-1,np.int8); lut=np.full(65536,-1,np.int8)
    for a,b in code.items(): lut[ord(a[0])*256+ord(a[1])]=b
    n=0;bad=0
    for l in fh:
        k,r=l.rstrip('\r\n').split('\t',1); ix=pos_ix.get(k)
        if ix is None: continue
        b=np.frombuffer(r.encode(),np.uint8)
        if len(b)!=3*len(nums)-1: bad+=1; continue
        out[ix]=lut[b[0::3].astype(int)*256+b[1::3]]; n+=1
print(n,bad,len(nums),'titles in header',mm.num.isin(nums).sum(),'dup',len(nums)-len(set(nums)))
col={x:i for i,x in enumerate(nums)}; keep=mm.num.isin(col); mm=mm[keep]; 
M.append(out[:,[col[x] for x in mm.num]]); S.append(mm)
C=np.concatenate(M,1); CS=pd.concat(S,ignore_index=True); CS['call']=(C>=0).mean(0); CS['het']=(C==1).sum(0)/(C>=0).sum(0)
print(C.shape,CS.groupby('series').agg(n=('call','size'),call=('call','median'),mincall=('call','min'),het=('het','median')))
os.makedirs(os.environ['CS_WORKDIR']+'/.cache',exist_ok=True) if 'CS_WORKDIR' in os.environ else None
np.savez_compressed('/tmp/dl/chip.npz',C=C); CS.to_pickle('/tmp/dl/chip_s.pkl')
print(CS[CS.call<.9][['breed','series','call','het']].to_string()[:1500])

# ── cell 5 · run_ymfw66avmsj3rpf9vrtw5epv7h · succeeded ─────────────────────────────────────────────
from concurrent.futures import ThreadPoolExecutor
os.makedirs('/tmp/dl/x',exist_ok=True)
sm=sp.run(['bcftools','query','-l',D+'SNPs.bcf'],capture_output=True,text=True).stdout.split(); print(len(sm))
def ex(c):
    m4[m4.chr==c].sort_values('pos').assign(c='chr'+c)[['c','pos']].to_csv(f'/tmp/dl/x/{c}.t',sep='\t',header=False,index=False)
    r=sp.run(f"bcftools view -r chr{c} -T /tmp/dl/x/{c}.t -m2 -M2 -v snps {D}SNPs.bcf -Ou | bcftools query -f '%CHROM\\t%POS\\t%REF\\t%ALT\\t%FILTER[\\t%GT]\\n' | tr -d '|/' > /tmp/dl/x/{c}.txt",shell=True,capture_output=True,text=True); return c,r.returncode,r.stderr[-200:]
t0=time.time()
with ThreadPoolExecutor(4) as p:
    for r in p.map(ex,[str(k) for k in range(1,39)]):
        if r[1] or r[2]: print(r)
        else: print(r[0],round(time.time()-t0),end=' | ',flush=True)

# ── cell 6 · run_d08thzh4y0xkd85h7jrv4kgm6c · succeeded ─────────────────────────────────────────────
t0=time.time(); key={(c,p):i for i,(c,p) in enumerate(zip(m4.chr.values,m4.pos.values))}
W=np.full((len(ids),len(sm)),-1,np.int8); fl={}; strand=set('AT')
cnt=dict(sites=0,amb=0,notpass=0)
for c in range(1,39):
    for l in open(f'/tmp/dl/x/{c}.txt','rb'):
        p=l.rstrip(b'\n').split(b'\t',5); ch,po,r,a,f=[x.decode() for x in p[:5]]; cnt['sites']+=1
        if (r in strand)==(a in strand): cnt['amb']+=1; continue
        if f!='PASS': cnt['notpass']+=1; continue
        b=np.frombuffer(p[5],np.uint8); 
        if len(b)!=3*len(sm)-1: cnt['len']=cnt.get('len',0)+1; continue
        x=b[0::3].astype(np.int16); y=b[1::3].astype(np.int16); g=(x-48)+(y-48); g[(x==46)|(y==46)]=-9
        if a in strand: g=np.where(g>=0,2-g,g)
        W[key[(ch[3:],int(po))]]=np.where(g>=0,g,-1)
print(cnt,round(time.time()-t0))
okc=(CS.call.values>=.8); sC=C[:,okc]; cs=CS[okc].reset_index(drop=True)
miss_w=(W<0).mean(1); miss_c=np.array([(sC[:,(cs.series==s).values]<0).mean(1) for s in cs.series.unique()]).max(0)
snp=(miss_w<.05)&(miss_c<.05); print('dropped samples',(~okc).sum(),'SNPs kept',snp.sum())
ds=pd.read_csv(D+'samples.txt',sep='\t').set_index('sampleName').reindex(sm); print(ds['Breed/Type'].isna().sum(), ds.inAnalyzedSNV.value_counts().to_dict())
frq=lambda G:np.where(G>=0,G,0).sum(1)/(2*np.maximum((G>=0).sum(1),1))
E={'Boxer':'Boxer','Mastiff':'Mastiff','Leonberger':'Leonberger','Bloodhound':'Bloodhound','Basset Hound':'Basset Hound','Kuvasz':'Kuvasz','Newfoundland':'Newfoundland','Whippet':'Whippet','Keeshond':'Keeshond','Saint Bernard':'Saint Bernard','Pomeranian':'Pomeranian','Collie':'Collie','Ibizan Hound':'Ibizan Hound','Bolognese':'Bolognese','Volpino Italiano':'Volpino Italiano','Spinone Italiano':'Spinone Italiano'}
dd=[]
an=(ds.inAnalyzedSNV==True).values
for a,b in E.items():
    fa=frq(sC[:,(cs.breed==a).values]); fb=frq(W[:,(ds['Breed/Type']==b).values&an]); dd.append(fa-fb); print(a,'r=%.3f'%np.corrcoef(fa[snp],fb[snp])[0,1],end='; ')
dd=np.array(dd); md=np.abs(dd.mean(0)); print('\nmean platform shift quantiles',np.quantile(md[snp],[.5,.9,.99,.999]))
good=snp&(md<.2); print('SNPs final',good.sum())

# ── cell 7 · run_4zn9g5y6hf5mf1etvcpg8dbhrx · succeeded ─────────────────────────────────────────────
fw=frq(W[:,an&(ds.Category=='Breed_Dogs').values]); 
for s in cs.series.unique():
    fs=frq(sC[:,(cs.series==s).values]); d=fs-fw; flip=np.abs(fs-(1-fw)); 
    print(s,'r with Dog10K breeds %.3f'%np.corrcoef(fs[good],fw[good])[0,1],'|d|>.3:',(np.abs(d[good])>.3).sum(),'of which flip fits:',((np.abs(d)>.3)&(flip<.12))[good].sum(), 'q99 %.3f'%np.quantile(np.abs(d[good]),.99))
# nearest neighbours of individuals: IBS in one matrix
G=np.concatenate([W[good][:,an],sC[good]],1); 
lab=pd.DataFrame(dict(breed=list(ds['Breed/Type'][an])+list(cs.breed),src=['Dog10K']*an.sum()+list(cs.series),cat=list(ds.Category[an])+['chip']*len(cs),sid=list(np.array(sm)[an])+list(cs.gsm)))
P=[(G==k).astype(np.float32) for k in (0,1,2)]; V=(G>=0).astype(np.float32)
n=V.T@V; X=P[1]+2*P[2]; # |gi-gj| sum = sum over combos
d1=P[0].T@P[1]; d1=d1+d1.T; e=P[1].T@P[2]; d1+=e+e.T; d2=P[0].T@P[2]; d2=d2+d2.T
IBS=(d1+2*d2)/(2*n); np.fill_diagonal(IBS,np.nan); print(G.shape,round(time.time()-t0))
for b in ['Bolognese','Volpino Italiano','Spinone Italiano','Lagotto Romagnolo','Boxer','Mastiff']:
    a=((lab.breed==b)&(lab.src=='Dog10K')).values; c=((lab.breed==b)&(lab.src!='Dog10K')).values
    print(b,a.sum(),c.sum(),'within D10K %.4f within chip %.4f between %.4f'%(np.nanmean(IBS[np.ix_(a,a)]),np.nanmean(IBS[np.ix_(c,c)]),IBS[np.ix_(a,c)].mean()), 'vs others %.4f'%np.nanmean(IBS[np.ix_(c,~(a|c)&(lab['cat']!='Wolf').values)]))

# ── cell 8 · run_jwf40cjk2e7qze8fyyda856kh7 · succeeded ─────────────────────────────────────────────
np.save('/tmp/dl/IBS.npy',IBS.astype(np.float32)); lab.to_pickle('/tmp/dl/lab.pkl')
D2=np.where(np.isnan(IBS),9,IBS); nn=D2.argmin(1); br=lab.breed.values
lab['nnb']=br[nn]; lab['nnd']=D2.min(1); lab['nns']=lab.src.values[nn]
print(lab.assign(same=lab.breed==lab.nnb).groupby('src').same.mean())
t=lab[lab.src=='GSE121027'].copy(); t['num']=CS[okc].reset_index(drop=True).title[cs.series=='GSE121027'].values
print(t[['num','breed','nnb','nns','nnd']].iloc[::7].to_string())
print('duplicates (dist<.02):',(D2.min(1)<.02).sum(), lab[lab.nnd<.02].groupby(['src','nns']).size())

# ── cell 9 · run_yws81q45qh7xr0h7fkhk1wfcrn · failed — kept as far as the statement that failed in the chat, since later cells may use what it set before that; a re-run prints its error and goes on ──
try:
    dt=pd.read_csv('/tmp/dl/talenti_detail.txt.gz',sep='\t',skiprows=10,dtype=str,nrows=273*3000); print(dt.columns.tolist(), dt['Sample ID'].nunique())
    dt['g']=dt['Allele1 - AB']+dt['Allele2 - AB']; q=dt.pivot(index='SNP Name',columns='Sample ID',values='g')
    cc=[c for c in q.columns if c in d.columns]; r=q.index.intersection(d.index); a=q.loc[r,cc]; b=d.loc[r,cc]; ok=(a!='--')&(b!='--')
except Exception:
    __import__("builtins").print("cell 9 failed; going on:", __import__("builtins").ascii(__import__("sys").exc_info()[1]))

# ── cell 10 · run_xc5x41pqvvvr9zva67c2m5wqpp · succeeded ────────────────────────────────────────────
import tarfile, struct
t0=time.time()
def idat(b):
    assert b[:4]==b'IDAT'; ver,nf=struct.unpack('<qi',b[4:16]); F={}
    for i in range(nf):
        c,o=struct.unpack('<Hq',b[16+10*i:26+10*i]); F[c]=o
    N=struct.unpack('<i',b[F[1000]:F[1000]+4])[0]
    return np.frombuffer(b,'<i4',N,F[102]), np.frombuffer(b,'<u2',N,F[104])
gg=pd.read_csv(D+'gpl.txt',sep='\t',names=list(range(8)),dtype=str,on_bad_lines='skip'); gg=gg.iloc[gg.index[gg[0]=='ID'][0]+1:]; addr=dict(zip(gg[0],pd.to_numeric(gg[5],errors='coerce')))
# SNP order from detail file (one sample per SNP block) is the order used by the export: use GenotypeCalls order
gt=pd.read_csv('/tmp/dl/talenti.txt.gz',sep='\t',skiprows=9,index_col=0,dtype=str); gt=gt[[c for c in gt.columns if not c.startswith('Unnamed')]].apply(lambda s:s.str[:2]); order=list(gt.index); print(len(order),order[:3],'null addr',pd.isna([addr.get(k,np.nan) for k in order]).mean())
use=np.arange(0,20000,40)  # 500 SNPs
useA=np.array([addr.get(order[i],np.nan) for i in use]); 
R={};Gm={}
tf=tarfile.open('/tmp/dl/RAW.tar')
for mbr in tf:
    g=mbr.name.split('_')[0]; i,mn=idat(gzip.decompress(tf.extractfile(mbr).read())); s=pd.Series(mn,index=i); v=s.reindex(useA).values
    (R if 'Red' in mbr.name else Gm)[g]=v
gs=sorted(R); RR=np.array([R[g] for g in gs]); GG=np.array([Gm[g] for g in gs]); print(RR.shape,'missing addresses',np.isnan(RR).mean(),round(time.time()-t0))
print(RR[0][:6],GG[0][:6])

# ── cell 11 · run_g7zy5sd0q833wr8eccng50yks2 · succeeded ────────────────────────────────────────────
I=pd.read_csv('/tmp/dl/int500.txt',sep='\t',names=['id','k','x','y'],dtype={'id':str}); X=I.pivot(index='id',columns='k',values='x'); Y=I.pivot(index='id',columns='k',values='y')
A=np.concatenate([X.values,Y.values],1).astype(float); B=np.concatenate([RR,GG],1)
D_=np.array([np.median(np.abs(A-b),axis=1) for b in B]); best=D_.argmin(1); srt=np.sort(D_,1); print('median abs diff to best',np.quantile(srt[:,0],[0,.5,.9,1]),'second',np.quantile(srt[:,1],[0,.5,.9,1]))
tm=meta('GSE121027'); tm['num']=tm.title.str.extract(r'(\d+)\s*$')[0]; T=tm.set_index('gsm').loc[gs]; T['col']=X.index.values[best]; T['exact']=srt[:,0]
print('scan already under its own number:',(T.col==T.num).sum(),'unique columns used',T.col.nunique()); print(T.head(8).to_string())
gc=gt.iloc[use].T.reindex(X.index); th=np.arctan2(Y.values.astype(float),X.values)*2/np.pi
for k in('AA','AB','BB'): print(k,np.nanmedian(th[(gc.values==k)]).round(2),end=' ')

# ── cell 12 · run_ev2b5eagmkn5dkbyqvre287vvk · succeeded ────────────────────────────────────────────
ex=T.exact==0; print('scans with exact column',ex.sum(),'unique cols among exact',T.col[ex].nunique(),'columns',X.shape[0],'exact duplicate columns',X.shape[0]-len(X.drop_duplicates()))
print('scans identical to each other', len(B)-len(np.unique(B,axis=0)))
# relabel columns
c2b=T[ex].drop_duplicates('col').set_index('col').breed
tl=lab.src=='GSE121027'; nums=CS[okc].reset_index(drop=True).title[cs.series=='GSE121027'].str.extract(r'(\d+)\s*$')[0].values
newb=pd.Series(nums).map(c2b).values; idx=np.where(tl)[0]; keepc=pd.notna(newb); ii=idx[keepc]; nb=newb[keepc]
# drop exact-duplicate columns
sub=IBS[np.ix_(ii,ii)].copy(); sub[np.isnan(sub)]=9; first=np.array([not (sub[i,:i]<.001).any() for i in range(len(ii))]); ii=ii[first]; nb=nb[first]; print('usable columns',len(ii))
br2=lab.breed.values.copy(); br2[idx]='??'; br2[ii]=nb; ok2=br2!='??'; DD=D2[np.ix_(ok2,ok2)]; bb=br2[ok2]; n2=DD.argmin(1); sr=lab.src.values[ok2]
s=(sr=='GSE121027'); print('Italian nearest neighbour same breed: before 0.096, after %.3f'%(bb[n2]==bb)[s].mean())
print(pd.crosstab(bb[s],bb[n2][s]!=bb[s]).to_string()); print(T.groupby('breed').size().to_dict())

# ── cell 13 · run_vfc7qhszcberwzrqmshf2xggy0 · succeeded ────────────────────────────────────────────
t0=time.time(); gi=ids[good]; adr=np.array([addr[k] for k in gi]).astype(int)
RRa=np.zeros((273,len(gi)),np.float32); GGa=RRa.copy(); ixg={g:i for i,g in enumerate(gs)}
tf=tarfile.open('/tmp/dl/RAW.tar'); base=None
for mbr in tf:
    g=mbr.name.split('_')[0]; i,mn=idat(gzip.decompress(tf.extractfile(mbr).read()))
    if base is None or len(i)!=len(base) or not np.array_equal(i,base): base=i.copy(); loc=np.searchsorted(i,adr); assert (i[loc]==adr).all()
    (RRa if 'Red' in mbr.name else GGa)[ixg[g]]=mn[loc]
def qn(M):
    r=np.argsort(np.argsort(M,1),1); return np.sort(M,1).mean(0)[r].astype(np.float32)
x,y=qn(RRa),qn(GGa); th=np.arctan2(y,x)*2/np.pi; r_=np.log(x+y)
Gc=pd.DataFrame(gt.values,index=gt.index,columns=gt.columns).loc[gi]; mp={'AA':0,'AB':1,'BB':2,'--':-1}
exi=np.where(T.exact.values==0)[0]; tr=np.stack([Gc[c].map(mp).values for c in T.col.values[exi]]).astype(np.int8) # n x snp
def call(train,ytr,test):
    mu=np.full((3,train.shape[1]),np.nan,np.float32); sd=mu.copy()
    for k in range(3):
        w=(ytr==k); n=w.sum(0); m=np.where(w,train,0).sum(0)/np.maximum(n,1); v=np.where(w,(train-m)**2,0).sum(0)/np.maximum(n,1); mu[k]=np.where(n>=2,m,np.nan); sd[k]=np.sqrt(v+.03**2)
    # classes never seen: expected from global medians
    for k,g0 in enumerate(np.nanmedian(mu,1)): mu[k]=np.where(np.isnan(mu[k]),g0,mu[k])
    z=np.abs(test[None]-mu[:,None])/.08; o=np.sort(z,0); c=z.argmin(0).astype(np.int8); c[(o[0]>2.5)|(o[1]-o[0]<1)]=-1; return c
rng=np.random.default_rng(1); f=rng.integers(0,5,len(exi)); pr=np.full(tr.shape,-1,np.int8)
for k in range(5): pr[f==k]=call(th[exi[f!=k]],tr[f!=k],th[exi[f==k]])
o=(pr>=0)&(tr>=0); print('held-out: agreement %.4f, call rate %.3f, worst sample %.4f'%((pr==tr)[o].mean(),(pr>=0).mean(),min(((pr==tr)&o).sum(1)/o.sum(1))),round(time.time()-t0))
allc=call(th[exi],tr,th); allc[exi]=tr; TG=allc  # published calls where the scan has them
rest=np.setdiff1d(np.arange(273),exi); print('recovered scans',len(rest),'call rate',np.quantile((TG[rest]>=0).mean(1),[0,.1,.5]).round(3))

# ── cell 14 · run_xmp5p3ngqc9bzx7wvdzxb36ev4 · succeeded ────────────────────────────────────────────
import gc as _g
for v in ('P','V','X','Y','n','e','d1','d2','IBS','D2','DD','RRa','GGa','x','y','th','r_'): globals().pop(v,None)
_g.collect(); t0=time.time()
nt=(cs.series!='GSE121027').values
G=np.concatenate([W[good][:,an],sC[good][:,nt],TG.T],1)
TT=T.reset_index()
lab=pd.DataFrame(dict(sid=list(np.array(sm)[an])+list(cs.gsm[nt])+list(TT.gsm),breed=list(ds['Breed/Type'][an])+list(cs.breed[nt])+list(TT.breed),src=['Dog10K']*an.sum()+list(cs.series[nt])+['GSE121027']*273,cat=list(ds.Category[an])+['chip']*(nt.sum()+273)))
cr=(G>=0).mean(0); k=cr>.8; print('low call dropped',(~k).sum()); G=G[:,k]; lab=lab[k].reset_index(drop=True)
N=G.shape[1]; num=np.zeros((N,N),np.float32); den=num.copy()
for s in range(0,G.shape[0],20000):
    g=G[s:s+20000]; Q=[(g==j).astype(np.float32) for j in(0,1,2)]; v=(g>=0).astype(np.float32)
    a=Q[0].T@Q[1]; b=Q[1].T@Q[2]; c=Q[0].T@Q[2]; num+=a+a.T+b+b.T+2*(c+c.T); den+=v.T@v
IBS=num/(2*den); np.fill_diagonal(IBS,np.nan); lab['het']=(G==1).sum(0)/(G>=0).sum(0)
np.savez_compressed('/tmp/dl/merged.npz',G=G,snp=gi); np.save('/tmp/dl/IBS2.npy',IBS); lab.to_pickle('/tmp/dl/lab2.pkl'); print(G.shape,round(time.time()-t0))
D2=np.where(np.isnan(IBS),9,IBS); lab['nnb']=lab.breed.values[D2.argmin(1)]; print(lab.assign(s=lab.breed==lab.nnb).groupby('src').s.mean().round(3).to_dict())
i,j=np.where(np.triu(D2<.03,1)); print('near-identical pairs',len(i)); print(pd.DataFrame(dict(a=lab.src.values[i],b=lab.src.values[j],same=lab.breed.values[i]==lab.breed.values[j])).value_counts().to_string())

# ── cell 15 · run_ky8gh5r6xzqp42q8g39rm7gt58 · succeeded ────────────────────────────────────────────
R0={'American Cocker Spaniel':'Cocker Spaniel','Akita':'Akita (chip)','Alaskan Malamute (AMAL)':'Alaskan Malamute','Siberian Husky (HUSK)':'Siberian Husky','American Staffordshire Bull Terrier':'American Staffordshire Terrier','Anatolian Shepherd':'Anatolian Shepherd Dog','Apennine Wolf':'Wolf Italy','Azawahk':'Azawakh','Bergamasco Sheepdog':'Bergamasco','Bulldog':'English Bulldog','Caucasian Shepherd':'Caucasian Ovcharka','Central Asian Sheepdog':'Central Asian Shepherd Dog','Curly Coated Retriever':'Curly-Coated Retriever','Flat Coated Retriever':'Flat-Coated Retriever','Foxhound':'American Foxhound','German Shepherd':'German Shepherd Dog','Maremma':'Maremma Sheepdog','Papillon':'Continental Toy Spaniel (Papillon)','Parson Russell':'Parson Russell Terrier','Petit Basset Griffon Vendeen':'Petit Basset Griffon Vendeen','Portuguese Water dog':'Portuguese Water Dog','Shar Pei':'Chinese Shar-Pei','Standard Poodle':'Poodle','Toy Poodle':'Poodle (small)','Miniature Poodle':'Poodle (small)','Groenendael':'Belgian Sheepdog','American Akita':'American Akita','Bloodhound ':'Bloodhound','Belgian Sheepdog ':'Belgian Sheepdog','Brussels Griffon (smooth)':'Brussels Griffon','Wolf':'Wolf (chip)'}
VG={'China':'East Asia','Cambodia':'East Asia','Myanmar':'East Asia','Thailand':'East Asia','Philippines':'East Asia','Mongolian Bankhar Dog':'East Asia','Afghanistan':'Central Asia','Tajikistan':'Central Asia','Uzbekistan':'Central Asia','Iran':'Middle East','Azerbaijan':'Middle East','Nepal':'South Asia','Sri Lanka':'South Asia','Congo':'Africa','Kenya':'Africa','Liberia':'Africa','Bulgaria':'Europe','Fiji':'Pacific','French Polynesia':'Pacific','Alaska':'Arctic'}
def pop(r):
    if r['cat']=='Village_Dogs': return 'VD '+VG.get(r.breed,'Americas')
    if r['cat']=='Wolf': return 'Wolf '+r.breed
    return R0.get(r.breed,r.breed)
lab['pop']=lab.apply(pop,axis=1)
# duplicates: keep the first (Dog10K)
i,j=np.where(np.triu(D2<.03,1)); w=np.array([lab['pop'][a]==lab['pop'][b] for a,b in zip(i,j)]); print('cross-name identical pairs:',[(lab.breed[a],lab.breed[b]) for a,b,q in zip(i,j,w) if not q])
drop=set(j[w]); keep=~lab.index.isin(drop); print('duplicate dogs removed',len(drop))
def purity(keep):
    out=[]; pops=lab['pop'].values
    cnt=lab[keep]['pop'].value_counts()
    for q in np.where(keep)[0]:
        p=pops[q]; 
        if cnt[p]<3 or p.startswith(('VD','Wolf','Golden','Unknown')): continue
        own=np.where(keep&(pops==p))[0]; own=own[own!=q]; mo=IBS[q,own].mean()
        oth=np.where(keep&(pops!=p))[0]; k5=oth[np.argsort(IBS[q,oth])[:3]]; mk=IBS[q,k5].mean()
        ow=np.sort(IBS[q,own])[:3].mean()
        out.append((q,p,lab.src[q],len(own)+1,mo,ow,mk,lab['pop'][k5[0]]))
    return pd.DataFrame(out,columns='ix pop src n own own3 oth3 nearest'.split())
pu=purity(keep); bad=pu[pu.own3>pu.oth3+.01]; print(len(pu),'closer to another breed:',len(bad)); print(bad.sort_values('pop')[['pop','src','n','own3','oth3','nearest']].round(3).to_string())

# ── cell 16 · run_87tfpjf6mherv0bx8ayvhwmwza · succeeded ────────────────────────────────────────────
keep=~lab.index.isin(drop); keep[[1538,1146]]=False
lab.loc[lab['pop'].isin(['American Akita','Akita (chip)']),'pop']='American Akita'
# wolves: Himalayan / other split
wl=lab[(lab['pop'].str.startswith('Wolf'))&keep]; wp=IBS[np.ix_(wl.index,wl.index)]; 
cn=wl[wl['pop']=='Wolf China']; print('China wolves mean distance to Russian wolves',[round(np.nanmean(IBS[q,wl.index[wl['pop']=='Wolf Russia']]),3) for q in cn.index],'China-China\n',np.round(IBS[np.ix_(cn.index,cn.index)],2))
def popmat(keep):
    names=sorted(lab[keep]['pop'].unique()); Z=np.array([(keep&(lab['pop']==p)).values for p in names],float); n=Z.sum(1); I0=np.nan_to_num(IBS); S_=Z@I0@Z.T; Dm=S_/np.outer(n,n); w=np.where(n>1,np.diag(S_)/np.maximum(n*(n-1),1),np.nan); return names,n.astype(int),Dm,w
names,n,Dm,w=popmat(keep); np.fill_diagonal(Dm,np.nan); print(len(names)); nx={p:i for i,p in enumerate(names)}
def near(p,k=5): o=np.argsort(np.where(np.isnan(Dm[nx[p]]),9,Dm[nx[p]]))[:k]; return ', '.join(f'{names[a]} {Dm[nx[p],a]:.3f}' for a in o)
for p in ['Czechoslovakian Wolfdog','Saarloos Wolfdog','Lupo Italiano','German Shepherd Dog','Basenji','Bergamasco',"Fonni's Dog",'Maremma Sheepdog','Cane Corso',"Cirneco dell'Etna",'Wolf Italy','Dingo','VD Pacific','Boxer','Labrador Retriever','Pug','Xoloitzcuintli']: print(p,n[nx[p]],'|',near(p))

# ── cell 17 · run_qxd3abqscpgh0kr85wz35jtqyw · succeeded ────────────────────────────────────────────
nonb={'Unknown','German shepherd mix','Bandog','Golden Jackal','Coyote','Anglo-Francais hound','Pit Bull Terrier','Wolf (chip)','Wolf Eurasia','Wolf Europe'}
P0=[p for p in names if p not in nonb]; ix=np.array([nx[p] for p in P0]); Dd=Dm[np.ix_(ix,ix)].astype(float); nn_=n[ix]; isw=np.array([p.startswith('Wolf') for p in P0])
def centre(Dd,isw):
    a=np.zeros(len(Dd)); dog=~isw; 
    for _ in range(60):
        M_=Dd-a[None,:]; new=np.nanmedian(M_[:,dog],1); 
        a=(a+new)/2 if _ else new/2
    m=np.nanmedian((Dd-a[:,None]-a[None,:])[np.ix_(dog,dog)]); return a,m
a,m=centre(Dd,isw); K=-(Dd-a[:,None]-a[None,:]-m)  # excess sharing, 0 = unrelated
px={p:i for i,p in enumerate(P0)}
def nk(p,k=6): v=np.where(np.isnan(K[px[p]]),-9,K[px[p]]); o=np.argsort(-v)[:k]; return ', '.join(f'{P0[q]} {K[px[p],q]*1000:.0f}' for q in o)
for p in ['Czechoslovakian Wolfdog','Lupo Italiano','Basenji','Bergamasco',"Fonni's Dog",'Maremma Sheepdog','Cane Corso',"Cirneco dell'Etna",'Wolf Italy','Dingo','Boxer','Labrador Retriever','Pug','Xoloitzcuintli',"Mannara's Dog",'Border Collie','Akbash','Rottweiler','Levriero Meridionale','Lagotto Romagnolo','Bracco Italiano','Volpino Italiano','Italian Greyhound','Norwegian Lundehund','Tibetan Mastiff','Beagle','VD Africa']: print(p,'|',nk(p))
u=K[np.triu_indices(len(K),1)]; print('sharing x1000 quantiles',np.round(np.nanquantile(u,[.01,.05,.5,.95,.99,.999])*1000,1))

# ── cell 18 · run_9y8w59bd587w37y7zqt9zvs04w · succeeded ────────────────────────────────────────────
print(' ; '.join(f'{p}:{k}' for p,k in zip(P0,nn_)))
import importlib
print({m:bool(importlib.util.find_spec(m)) for m in ['umap','sklearn','openTSNE','networkx']})
h=lab[keep].groupby('pop').het.agg(['mean','count']); print(h['mean'].describe().round(3).to_dict())
b=lab[keep].groupby(['pop','src']).het.agg(['mean','count']).reset_index(); b=b[b['count']>=4]; pv=b.pivot(index='pop',columns='src',values='mean'); print(pv[pv.notna().sum(1)>1].round(3).to_string())

# ── cell 19 · run_6f5cqn4e440qhtw8ant84k9kcv · succeeded ────────────────────────────────────────────
print(' ; '.join(f'{p}:{k}' for p,k in zip(P0,nn_) if 'English S'<=p<='Wf'))
psc=pd.concat([pd.read_csv(f'/tmp/dl/psc_{c}.txt',sep='\t',header=None) for c in (1,12,25)]); g_=psc.groupby(2)[[3,4,5]].sum(); print(psc.head(2).to_string()); wgs=(g_[5]/g_.sum(1)); 
sid=lab.sid.astype(str); m_=sid.isin(wgs.index); print(m_.sum(), np.corrcoef(wgs.reindex(sid[m_]).values, lab.het[m_])[0,1])
x=lab[m_&keep].assign(w=wgs.reindex(sid[m_&keep]).values).groupby('pop')[['w','het']].mean(); print(x.corr().round(3)); print(x.sort_values('w').iloc[list(range(6))+list(range(-14,0))].round(4))

# ── added by Claude Science, not run in the chat ──
# These cells ran in separate Python sessions. Each __variables__ call simulates a session switch by saving, clearing or restoring variables (keep and back are cell numbers).
# If you re-run this file, the working directory, global random seeds, open figures and library settings will still carry over between cells.
def __variables__(keep, names, back, saved={}):
    now = __import__("sys")._getframe(1).f_locals
    if keep:
        saved[keep] = {**now}
    for n in names.split():
        now.pop(n, None)
    now.update({**saved.pop(back, {}), **now})

# ── Python restarted. Earlier variables are gone ──
__variables__(keep=0, names="A B C D D2 E IBS K L P R R0 S VG X Y a b best br c centre ch d dd drop ds e f g g_ gg gs h i ids isw j k keep key l lab m m_ mn n nb near nn o out p pop popmat psc q r range rng s sub t u v w x y z", back=0)

# ── cell 20 · run_1rf6te9ebay9zyg7a6wfcafcgt · succeeded ────────────────────────────────────────────
import numpy as np, pandas as pd, warnings, os; warnings.filterwarnings('ignore')
IBS=np.load('/tmp/dl/IBS2.npy').astype(float); lab=pd.read_pickle('/tmp/dl/lab2.pkl').reset_index(drop=True)
R0={'American Cocker Spaniel':'Cocker Spaniel','Akita':'American Akita','Alaskan Malamute (AMAL)':'Alaskan Malamute','Siberian Husky (HUSK)':'Siberian Husky','American Staffordshire Bull Terrier':'American Staffordshire Terrier','Anatolian Shepherd':'Anatolian Shepherd Dog','Apennine Wolf':'Wolf Italy','Azawahk':'Azawakh','Bergamasco Sheepdog':'Bergamasco','Bulldog':'English Bulldog','Caucasian Shepherd':'Caucasian Ovcharka','Central Asian Sheepdog':'Central Asian Shepherd Dog','Curly Coated Retriever':'Curly-Coated Retriever','Flat Coated Retriever':'Flat-Coated Retriever','Foxhound':'American Foxhound','German Shepherd':'German Shepherd Dog','Maremma':'Maremma Sheepdog','Papillon':'Continental Toy Spaniel (Papillon)','Parson Russell':'Parson Russell Terrier','Portuguese Water dog':'Portuguese Water Dog','Shar Pei':'Chinese Shar-Pei','Standard Poodle':'Poodle','Toy Poodle':'Poodle (small)','Miniature Poodle':'Poodle (small)','Groenendael':'Belgian Sheepdog','Brussels Griffon (smooth)':'Brussels Griffon','Wolf':'Wolf (chip)'}
VG={'China':'East Asia','Cambodia':'East Asia','Myanmar':'East Asia','Thailand':'East Asia','Philippines':'East Asia','Mongolian Bankhar Dog':'East Asia','Afghanistan':'Central Asia','Tajikistan':'Central Asia','Uzbekistan':'Central Asia','Iran':'Middle East','Azerbaijan':'Middle East','Nepal':'South Asia','Sri Lanka':'South Asia','Congo':'Africa','Kenya':'Africa','Liberia':'Africa','Bulgaria':'Europe','Fiji':'Pacific','French Polynesia':'Pacific','Alaska':'Arctic'}
def pop(r):
    if r['cat']=='Village_Dogs': return 'VD '+VG.get(r.breed,'Americas')
    if r['cat']=='Wolf': return 'Wolf '+r.breed
    return R0.get(r.breed,r.breed)
lab['pop']=lab.apply(pop,axis=1); print('village dogs elsewhere:',lab[(lab['pop']=='VD Americas')].breed.value_counts().to_dict())
D2=np.where(np.isnan(IBS),9,IBS); i,j=np.where(np.triu(D2<.03,1)); same=lab['pop'].values[i]==lab['pop'].values[j]
keep=~lab.index.isin(j[same]); keep[[1538,1146]]=False   # AHT filed twice as Teddy Roosevelt Terrier; a small poodle labelled Poodle
NONB={'Unknown','German shepherd mix','Bandog','Golden Jackal','Coyote','Anglo-Francais hound','Pit Bull Terrier','Wolf (chip)','Wolf Eurasia','Wolf Europe','German Spitz','Segugio Italiano'}
keep&=~lab['pop'].isin(NONB).values
def popmat(keep,lab=lab):
    P=sorted(lab[keep]['pop'].unique()); Z=np.array([(keep&(lab['pop'].values==p)) for p in P],float); n=Z.sum(1).astype(int); D=(Z@np.nan_to_num(IBS)@Z.T)/np.outer(n,n); np.fill_diagonal(D,np.nan); return P,n,D
def centre(D,isw):
    a=np.nanmedian(D[:,~isw],1)/2
    for _ in range(80): a=(a+np.nanmedian((D-a[None,:])[:,~isw],1))/2
    R=D-a[:,None]-a[None,:]; return -(R-np.nanmedian(R[np.ix_(~isw,~isw)]))
P,n,D=popmat(keep); isw=np.array([p.startswith('Wolf') for p in P]); K=centre(D,isw); print(len(P),'populations',int(keep.sum()),'animals; n<3:',(n<3).sum())
from scipy.stats import spearmanr
from scipy.sparse.csgraph import shortest_path
iu=np.triu_indices(len(P),1); Kf=np.where(np.isnan(K),-9,K)
def fid(X,ks=(5,10,20)):
    E=np.linalg.norm(X[:,None]-X[None],axis=2); np.fill_diagonal(E,1e9); o={}
    for k in ks:
        A=np.argsort(-Kf,1)[:,:k]; B=np.argsort(E,1)[:,:k]; o[f'keep{k}']=np.mean([len(set(a)&set(b))/k for a,b in zip(A,B)])
    o['rho']=spearmanr(E[iu],-K[iu])[0]; return {k:round(float(v),3) for k,v in o.items()}
km=np.nanmax(K); sat=.12
d=np.clip(1-np.clip(K,-.004,sat)/sat,.02,None); np.fill_diagonal(d,0)
import umap
from sklearn.manifold import TSNE,MDS
res={}
mds=MDS(2,metric='precomputed',n_init=1,init='random',random_state=0,max_iter=500) if 'metric_mds' in MDS.__init__.__code__.co_varnames else MDS(2,dissimilarity='precomputed',n_init=1,random_state=0,max_iter=500)
res['mds']=mds.fit_transform(d)
for sd in (0,1): res[f'tsne15_{sd}']=TSNE(2,metric='precomputed',init='random',perplexity=15,random_state=sd).fit_transform(d)
res['tsne30']=TSNE(2,metric='precomputed',init='random',perplexity=30,random_state=0).fit_transform(d)
res['tsne30m']=TSNE(2,metric='precomputed',init=(res['mds']/res['mds'].std()*1e-4),perplexity=30,random_state=0).fit_transform(d)
for nn in (10,15,30): res[f'umap{nn}']=umap.UMAP(n_neighbors=nn,min_dist=.4,metric='precomputed',random_state=0,init=res['mds']/res['mds'].std()*5).fit_transform(d)
for k,v in res.items(): print(k,fid(np.asarray(v)))
print('random',fid(np.random.default_rng(0).normal(size=(len(P),2))))

# ── cell 21 · run_wjbgm1x7ydrxhb37r294mzg6za · succeeded ────────────────────────────────────────────
from scipy.cluster.hierarchy import linkage,fcluster,leaves_list
from scipy.spatial.distance import squareform
os.makedirs('/tmp/dl/lay',exist_ok=True); init=res['mds']/res['mds'].std()*1e-4; best=None
for pp in (12,15,20):
    for sd in range(3):
        for nm,ini in (('mds',init+np.random.default_rng(sd).normal(size=init.shape)*2e-5),('rand','random')):
            t=TSNE(2,metric='precomputed',init=ini.astype('f4') if nm=='mds' else ini,perplexity=pp,random_state=sd).fit_transform(d); f=fid(t); sc=f['keep5']+f['keep10']+f['rho']
            if best is None or sc>best[0]: best=(sc,pp,sd,nm,f,t)
print(best[:5]); np.save('/tmp/dl/lay/tsne_best.npy',best[5])
Dl=.2-np.clip(K,-.02,.2); np.fill_diagonal(Dl,0); L=linkage(squareform(Dl,checks=False),'average')
c=fcluster(L,45,'maxclust'); 
for g in pd.Series(c).value_counts().index:
    print(f'[{(c==g).sum()}]',', '.join(P[i] for i in leaves_list(L) if c[i]==g))

# ── cell 22 · run_18pb3bgv7q2bt5rtv98rgad0fs · succeeded ────────────────────────────────────────────
S={'basale':"Chinese Shar-Pei;Shiba Inu;Hokkaido;American Akita;Japanese Akita;Kishu;Thai Ridgeback;Shikoku;Chow Chow;Dingo;Kintamani;Tibetan Mastiff;Kai Ken;Formosan Mountain Dog;Xigou",
'artico':"Siberian Husky;Alaskan Malamute;Greenland Dog;Samoyed","toyasia":"Tibetan Terrier;Lhasa Apso;Pekingese;Shih Tzu;Tibetan Spaniel;Japanese Chin",
'oriente':"Kangal;Anatolian Shepherd Dog;Akbash;Kars;Caucasian Ovcharka;Central Asian Shepherd Dog;Turkish Mastiff;Sarabi;Afghan Hound;Saluki;Tazi;Sloughi;Azawakh",
'levriero':"Borzoi;Silken Windhound;Hortaya Borzaya;Polish Greyhound;Galgo Espanol;Irish Wolfhound;Scottish Deerhound;Whippet;Greyhound;Magyar Agar;Italian Greyhound",
'nordico':"Icelandic Sheepdog;Norwegian Buhund;Swedish Lapphund;Hallefors Elkhound;Norwegian Elkhound;Swedish Elkhound;Swedish White Elkhound;Finnish Spitz;Norrbottenspitz",
'spitz':"German Spitz Mittel;German Spitz Klein;Pomeranian;American Eskimo Dog;Japanese Spitz;German Giant Spitz;Keeshond;Volpino Italiano",
'pastore':"Border Collie;Australian Kelpie;Collie;Shetland Sheepdog;Old English Sheepdog;Australian Shepherd;Cardigan Welsh Corgi;Pembroke Welsh Corgi;Australian Cattle Dog;English Shepherd",
'lupino':"German Shepherd Dog;White Swiss Shepherd Dog;Shiloh Shepherd;East-European shepherd;Bohemian Shepherd;Czechoslovakian Wolfdog;Saarloos Wolfdog;Lupo Italiano;Old German Shepherd;Tamaskan;Lupino del Gigante;Belgian Sheepdog;Belgian Tervuren;Belgian Laekenois;Belgian Malinois;Dutch Shepherd",
'pastoreEU':"Beauceron;Briard;Picardy Shepherd;Pyrenean Shepherd;Catalan Sheepdog;Mudi;Puli;Pumi;Croatian Sheepdog;Bergamasco;Schapendoes;Polish Lowland Sheepdog",
'guardiano':"Maremma Sheepdog;Mannara's Dog;Pastore della Sila;Mastino Abruzzese;Great Pyrenees;Pyrenean Mastiff;Spanish Mastiff;Kuvasz;Polish Tatra Sheepdog;Slovak Cuvac",
'alpino':"Appenzeller Sennenhund;Entlebucher Mountain Dog;Bernese Mountain Dog;Greater Swiss Mountain Dog;Broholmer;Landseer;Newfoundland;Leonberger;Saint Bernard",
'molosso':"English Bulldog;Boxer;Mastiff;Bullmastiff;Bull Terrier;Miniature Bull Terrier;Staffordshire Bull Terrier;American Staffordshire Terrier;French Bulldog;Boston Terrier;Dogue de Bordeaux;Cane Corso;Neapolitan Mastiff;Great Dane;Dogo Argentino;American Bulldog;Continental Bulldog;Dogo Canario;Boerboel",
'terrier':"Norfolk Terrier;Norwich Terrier;Skye Terrier;Scottish Terrier;Cairn Terrier;West Highland White Terrier;Bedlington Terrier;Airedale Terrier;Border Terrier;Smooth Fox Terrier;Welsh Terrier;Lakeland Terrier;Irish Terrier;Kerry Blue Terrier;Yorkshire Terrier;Australian Terrier;Silky Terrier;Parson Russell Terrier",
'segugio':"Beagle;Bloodhound;Basset Hound;American Foxhound;Harrier;English Foxhound;Petit Basset Griffon Vendeen;Hamiltonstovare;Swiss Hound;Finnish Hound;Blue Gascony Griffon;Treeing Walker Coonhound;Dachshund;Bavarian Mountain Scent Hound;Alpine Dachsbracke;Segugio Italiano Pelo Forte;Segugio Italiano Pelo Raso",
'mediterraneo':"Cirneco dell'Etna;Pharaoh Hound;Ibizan Hound;Portuguese Podengo;Portuguese Podengo Pequeno",
'ferma':"English Pointer;English Setter;Irish Setter;Gordon Setter;Bracco Italiano;Spinone Italiano;Brittany;Vizsla;German Shorthaired Pointer;Weimaraner;French Spaniel;Large Munsterlander;Wirehaired Pointing Griffon",
'spaniel':"English Cocker Spaniel;Cocker Spaniel;English Springer Spaniel;Clumber Spaniel;Sussex Spaniel;Field Spaniel;Welsh Springer Spaniel;Cavalier King Charles Spaniel;English Toy Spaniel;Irish Water Spaniel;Boykin Spaniel;American Water Spaniel;German Spaniel",
'riporto':"Labrador Retriever;Golden Retriever;Flat-Coated Retriever;Curly-Coated Retriever;Chesapeake Bay Retriever",
'pinscher':"Doberman Pinscher;German Pinscher;Miniature Pinscher;Standard Schnauzer;Giant Schnauzer;Miniature Schnauzer;Rottweiler;Black Russian Terrier;Prague Ratter;English Toy Terrier;Manchester Terrier (Standard)",
'compagnia':"Maltese;Bichon Frise;Bolognese;Havanese;Coton de Tulear;Poodle;Poodle (small);Barbet;Pug;Affenpinscher;Brussels Griffon;Continental Toy Spaniel (Papillon);Chihuahua;Chinese Crested;Portuguese Water Dog"}
grp={p:g for g,s in S.items() for p in s.split(';')}; assert not set(grp)-set(P),set(grp)-set(P)
for p in P:
    if p.startswith('Wolf'): grp[p]='selvatico'
    if p.startswith('VD'): grp[p]='villaggio'
pi={p:i for i,p in enumerate(P)}; G_=list(S); free=[p for p in P if not p.startswith(('Wolf','VD'))]
def score(p,g_):
    o={}
    for g in G_:
        m=[pi[q] for q in free if q!=p and g_.get(q)==g]
        o[g]=np.sort(K[pi[p],m])[::-1][:4].mean() if m else -1
    return o
for it in range(30):
    new=dict(grp); ch=0
    for p in free:
        o=score(p,grp); b=max(o,key=o.get)
        if grp.get(p)!=b and (p not in grp or o[b]>o[grp[p]]+.002): new[p]=b; ch+=1; 
    grp=new
    if ch==0: break
print('iterations',it)
mv=[(p,[g for g,s in S.items() if p in s.split(';')],grp[p]) for p in free if any(p in s.split(';') and g!=grp[p] for g,s in S.items())]; print('moved from seed:',mv)
for g in G_:
    print(f'== {g}',', '.join(f"{p}{'' if max(score(p,grp).values())>.008 else '?'}" for p in free if grp[p]==g))

# ── cell 23 · run_b1t59mwk3hpmggmzwv8a7xj0rk · succeeded ────────────────────────────────────────────
def top(p,k=5): o=np.argsort(-Kf[pi[p]])[:k]; return ', '.join(f'{P[q]} {K[pi[p],q]*1000:.0f}' for q in o)
def sc(p): o=score(p,grp); return ' '.join(f'{g}:{o[g]*1000:.0f}' for g in sorted(o,key=o.get)[::-1][:3])
for p in ['Airedale Terrier','Irish Terrier','Kerry Blue Terrier','Soft Coated Wheaten Terrier','Glen of Imaal Terrier','Chesapeake Bay Retriever','Old English Sheepdog','Azawakh','Sloughi','Basenji','Canaan Dog','Levriero Meridionale','Central Asian Shepherd Dog','Tibetan Terrier','Tibetan Spaniel','Japanese Chin','Lhasa Apso','Pekingese','Shih Tzu','Finnish Spitz','Norrbottenspitz','Norwegian Lundehund','Icelandic Sheepdog','Norwegian Elkhound','Pastore della Sila','Picardy Shepherd','Mudi','Bergamasco','Cretan Tracer','Hovawart','Xoloitzcuintli','Peruvian Hairless','Bouvier des Flandres','Polish Lowland Sheepdog','Schapendoes','Stabyhoun','Lagotto Romagnolo','Curly-Coated Retriever','Dalmatian','Hellenic Hound','Posavac Hound','Zagar','Estrela Mountain Dog','Carolina Dog','Dachshund','Miniature Schnauzer','Eurasier','Elo','Russian Tsvetnaya Bolonka','Swedish Vallhund','Lowchen','Barbet','Kuvasz','Puli','Briard','Rottweiler','Chinook','Rhodesian Ridgeback','VD Europe','VD Americas','VD Pacific','VD Arctic','VD Central Asia','VD Middle East']: print(p,n[pi[p]],'|',top(p),'|',sc(p) if p in free else '')

# ── cell 24 · run_c4bksrdw2w6w7wxs75ep4arjqg · succeeded ────────────────────────────────────────────
S2={k:v for k,v in S.items()}
S2['basale']+=';'+S2.pop('toyasia'); S2['nordico']+=';'+S2.pop('artico')+';Norwegian Lundehund;Swedish Vallhund'
S2['oriente']+=';Basenji;Canaan Dog;Levriero Meridionale'
S2['terrier']+=';Glen of Imaal Terrier;Soft Coated Wheaten Terrier;Rat Terrier;Toy Fox Terrier;Lancashire Heeler;Brazilian Terrier;Kromfohrlander'
S2['pastoreEU']+=';Bouvier des Flandres;Portuguese Sheepdog;Hovawart'
S2['guardiano']+=';Estrela Mountain Dog;Saint Miguel Cattle Dog'
S2['segugio']+=';Hellenic Hound;Posavac Hound'
S2['compagnia']+=';Schipperke;Peruvian Hairless;Xoloitzcuintli;Lowchen;Spanish Water Dog'
S2['ferma']+=';Lagotto Romagnolo;Stabyhoun'
TOL=.0055; seed={p:g for g,s in S2.items() for p in s.split(';')}; grp=dict(seed); G_=list(S2)
for p in P:
    if p.startswith('Wolf'): grp[p]='selvatico'
    if p.startswith('VD'): grp[p]='villaggio'
for it in range(40):
    new=dict(grp); ch=0
    for p in free:
        o=score(p,grp); b=max(o,key=o.get); s=seed.get(p)
        if s is not None and o[b]-o[s]<=TOL: b=s
        if grp.get(p)!=b: new[p]=b; ch+=1
    grp=new
    if not ch: break
print(it,'moved:',[(p,s,grp[p]) for p,s in seed.items() if grp[p]!=s])
best_s={p:max(score(p,grp).values()) for p in free}
for g in G_: print(f'== {g} [{sum(grp[p]==g for p in free)}]',', '.join(p for p in free if grp[p]==g))
print('weak:',[p for p in free if best_s[p]<.006])
own=np.mean([max(score(p,grp),key=score(p,grp).get)==grp[p] for p in free]); print('own group is top',round(own,3))
# support: SNP-free check, leave half the dogs out
import pickle; pickle.dump(dict(P=P,n=n,D=D,K=K,grp=grp,seed=seed,best_s=best_s,keep=keep,lab=lab),open('/tmp/dl/lay/state.pkl','wb'))

# ── cell 25 · run_dft5ng4bv4frkax4432xecjv9w · succeeded ────────────────────────────────────────────
import json
lab.loc[lab['pop'].isin(['Wolf Kazakhstan','Wolf Azerbaijan']),'pop']='Wolf Russia'   # single animals, pooled in the Eurasian entry
old=dict(x.split('=') for x in open('/tmp/w/cat/old.txt').read().strip().split(';')); it=json.load(open('/tmp/w/cat/it.json')); 
new=[(l.rstrip('\n').split('|')+['']*3)[:7] for l in open('/tmp/w/cat/new.txt')]
p2id={v:k for k,v in old.items()}; p2id.update({r[0]:r[1] for r in new})
P,n,D=popmat(keep); print('no id:',set(P)-set(p2id),'no data:',set(p2id)-set(P)); assert len(set(p2id.values()))==len(p2id) and not {r[1] for r in new}&{b['id'] for b in it['BREEDS']}
isw=np.array([p.startswith('Wolf') for p in P]); K=centre(D,isw); Kf=np.where(np.isnan(K),-9,K); pi={p:i for i,p in enumerate(P)}; iu=np.triu_indices(len(P),1); free=[p for p in P if not p.startswith(('Wolf','VD'))]
S2['riporto']+=';Nova Scotia Duck Tolling Retriever'; TOL=.0065; seed={p:g for g,s in S2.items() for p in s.split(';')}; grp=dict(seed); G_=list(S2)
for p in P:
    if p.startswith('Wolf'): grp[p]='selvatico'
    if p.startswith('VD'): grp[p]='villaggio'
for t in range(40):
    nw=dict(grp); ch=0
    for p in free:
        o=score(p,grp); b=max(o,key=o.get); s=seed.get(p)
        if s is not None and o[b]-o[s]<=TOL: b=s
        if grp.get(p)!=b: nw[p]=b; ch+=1
    grp=nw
    if not ch: break
print('moved from seed:',[(p,s,grp[p]) for p,s in seed.items() if grp[p]!=s]); print(pd.Series(grp).value_counts().to_dict())
def todist(K): d=np.clip(1-np.clip(K,-.004,sat)/sat,.02,None); np.fill_diagonal(d,0); return d
d=todist(Kf); m=MDS(2,metric='precomputed',n_init=4,init='random',random_state=0,max_iter=500) if 'metric_mds' in MDS.__init__.__code__.co_varnames else MDS(2,dissimilarity='precomputed',n_init=4,random_state=0,max_iter=500)
X0=m.fit_transform(d); X0=X0/X0.std()*1e-4; best=None; alls=[]
for pp in (12,15,20,25):
    for sd in range(5):
        t=TSNE(2,metric='precomputed',init=(X0+np.random.default_rng(sd).normal(size=X0.shape)*2e-5).astype('f4'),perplexity=pp,random_state=sd).fit_transform(d); f=fid(t); s=f['keep5']+f['keep10']+f['rho']; alls.append((pp,sd,s))
        if best is None or s>best[0]: best=(s,pp,sd,f,t)
print('best',best[1:4],'spread of score',round(min(a[2] for a in alls),3),round(best[0],3)); X=best[4]
# stability: split dogs of each breed in two halves
rng=np.random.default_rng(1); half=np.zeros(len(lab),bool)
for p in P:
    q=np.where(keep&(lab['pop'].values==p))[0]; rng.shuffle(q); half[q[:len(q)//2]]=True
big=[p for p in P if n[pi[p]]>=6]; sub=keep&lab['pop'].isin(big).values
Ka,Kb=[centre(popmat(sub&h)[2],np.array([p.startswith('Wolf') for p in sorted(big)])) for h in (half,~half)]
u=np.triu_indices(len(big),1); print('two halves of the dogs: r =',round(np.corrcoef(Ka[u],Kb[u])[0,1],3),'breeds',len(big),'nearest agrees',round(np.mean([np.nanargmax(np.where(np.isnan(Ka[i]),-9,Ka[i])) in np.argsort(-np.where(np.isnan(Kb[i]),-9,Kb[i]))[:3] for i in range(len(big))]),3))
# old layout on the same shared entries
C=it['CLADES']; B={b['id']:b for b in it['BREEDS']}; sh=[k for k in old]; ox=np.array([[C[B[k]['clade']]['x']+B[k]['ox'],C[B[k]['clade']]['z']+B[k]['oz']] for k in sh]); q=[pi[old[k]] for k in sh]; Ks=K[np.ix_(q,q)]
def fid2(X,K_,ks=(5,10)):
    Kq=np.where(np.isnan(K_),-9,K_); E=np.linalg.norm(X[:,None]-X[None],axis=2); np.fill_diagonal(E,1e9); w=np.triu_indices(len(X),1); return {**{f'keep{k}':round(np.mean([len(set(a)&set(b))/k for a,b in zip(np.argsort(-Kq,1)[:,:k],np.argsort(E,1)[:,:k])]),3) for k in ks},'rho':round(spearmanr(E[w],-K_[w])[0],3)}
print('shared entries',len(sh),'old',fid2(ox,Ks),'new',fid2(X[q],Ks),'chance5',round(5/(len(sh)-1),3))
print('--links'); allk=K[iu]
for a,b in it['BRIDGES']:
    if a in old and b in old:
        i,j=pi[old[a]],pi[old[b]]; k=K[i,j]; r1=1+(Kf[i]>k).sum(); r2=1+(Kf[j]>k).sum(); print(a,b,f'{k*1000:.1f} pct {100*np.mean(allk<k):.1f} rank {r1}/{r2}')
    else: print(a,b,'no data')
psc=pd.concat([pd.read_csv(f'/tmp/dl/psc_{c}.txt',sep='\t',header=None) for c in (1,12,25)]); g_=psc.groupby(2)[[3,4,5]].sum(); w=(g_[5]/g_.sum(1)); lab['w']=lab.sid.astype(str).map(w); dog=keep&~lab['pop'].str.startswith('Wolf').values&lab.w.notna().values
byp=lab[dog].groupby('pop').agg(w=('w','mean'),h=('het','mean'),c=('w','size')); byp=byp[byp.c>=3]; cf=np.polyfit(byp.h,byp.w,1); print('het chip->genome breeds',len(byp),'r',round(byp.corr().w.h,3),cf.round(4),'resid sd',round((byp.w-np.polyval(cf,byp.h)).std(),4)); print(byp.w.describe().round(4).to_dict())
pickle.dump(dict(P=P,n=n,D=D,K=K,X=X,grp=grp,seed=seed,p2id=p2id,cf=cf,best=best[1:4]),open('/tmp/dl/lay/final.pkl','wb')); lab.to_pickle('/tmp/dl/lay/lab.pkl'); np.save('/tmp/dl/lay/keep.npy',keep)

# ── cell 26 · run_tr6rfhh9k0tdfjsgwthxvje2gf · succeeded ────────────────────────────────────────────
h=lab[keep].groupby('pop').het.mean(); wg=lab[keep&lab.w.notna().values].groupby('pop').w.agg(['mean','size'])
def divw(p):
    if p in wg.index and wg['size'][p]>=3: return wg['mean'][p],'genome'
    if p.startswith('Wolf'): return (wg['mean'][p] if p in wg.index else np.nan),'genome'
    return np.polyval(cf,h[p]),'chip'
dv={p:divw(p) for p in P}; print({p:dv[p] for p in P if p.startswith(('Wolf','VD'))})
fr=pd.Series({p:dv[p][0] for p in free}); pc=fr.rank(pct=True)
raw=D.copy()
def neigh(p,k=5):
    i=pi[p]; v=Kf[i].copy()
    if p in free and p not in ('Czechoslovakian Wolfdog','Saarloos Wolfdog'): v[isw]=-9
    if p.startswith('VD'): v[isw]=-9
    return [P[q] for q in np.argsort(-v)[:k]]
for k,p in old.items(): print(k,grp[p],n[pi[p]],f'{100*pc.get(p,np.nan):.0f}%',' / '.join(p2id[q] for q in neigh(p)))
for p in ['Czechoslovakian Wolfdog','Saarloos Wolfdog']: print(p,round(K[pi[p],pi['Wolf Russia']]*1000,1),1+(Kf[pi[p]]>K[pi[p],pi['Wolf Russia']]).sum(),neigh(p,12))
print([ (p,round(K[pi[p],pi['Wolf Russia']]*1000)) for p in sorted(free,key=lambda p:-K[pi[p],pi['Wolf Russia']])[:25]])

# ── cell 27 · run_krrnxqq19c4xkaf020tfx46wn6 · succeeded ────────────────────────────────────────────
ks=list(old); 
for k in ks[ks.index('saluki'):ks.index('beauceron')+1]:
    p=old[k]; print(k,grp[p],n[pi[p]],f'{100*pc.get(p,np.nan):.0f}%',' / '.join(p2id[q] for q in neigh(p)))
fig_=pd.DataFrame(X,columns=['x','y']).assign(g=[grp[p] for p in P]).groupby('g').agg(['median','std']).round(0); print(fig_)

# ── cell 28 · run_2ce8rc0r7356sjwfj1xnp3ytgv · succeeded ────────────────────────────────────────────
SK={'Dog10K':'dog10k','GSE121027':'talenti2018','GSE90441':'dreger2016profiles','GSE83160':'dreger2016fonni','GSE70454':'decker2015','GSE96736':'parker2017'}
Xc=X-X.mean(0); Xc=Xc/np.linalg.norm(Xc,axis=1).max()*58
wn=[p for p in P if p.startswith('Wolf') and not np.isnan(dv[p][0])]; rat=np.mean([dv[p][0]/h[p] for p in wn]); print('wolf genome/chip ratio',round(rat,3),'spread',np.round([dv[p][0]/h[p] for p in wn],2))
m0=float(np.nanmedian(D[np.ix_(~isw,~isw)])); print('typical distance',round(m0,3))
ent={}
for p in P:
    i=pi[p]; w=dv[p][0]; u=n[i]<3
    if np.isnan(w): w=h[p]*rat; u=True
    s=max(score(p,grp).values()) if p in free else 9
    nb=neigh(p); src=[SK[x] for x in lab[keep&(lab['pop']==p).values].src.value_counts().index]
    ent[p2id[p]]=dict(group=grp[p],x=round(float(Xc[i,0]),2),z=round(float(Xc[i,1]),2),n=int(n[i]),div=round(float(np.clip(w/.105,0.02,1)),2),divU=bool(u),divPct=float(pc.get(p,.5)),weak=bool(s<.006),near=[p2id[q] for q in nb],nearD=[round(m0-float(K[i,pi[q]]),3) for q in nb],src=src)
E_=lambda k:np.array([ent[k]['x'],ent[k]['z']])
wc=np.mean([E_(k) for k in ent if ent[k]['group']=='selvatico'],0); est={}
def nudge(c,ang,r): return dict(x=round(float(c[0]+r*np.cos(ang)),2),z=round(float(c[1]+r*np.sin(ang)),2))
occ=np.array([[e['x'],e['z']] for e in ent.values()])
def freepos(c,rmax=6):
    best=None
    for r in np.arange(1.5,rmax,.5):
        for a_ in np.linspace(0,2*np.pi,24,endpoint=False):
            q=c+r*np.array([np.cos(a_),np.sin(a_)]); s=np.linalg.norm(occ-q,axis=1).min()
            if s>1.6: return q
            if best is None or s>best[0]: best=(s,q)
    return best[1]
for k,c,g in [('lupo-arabo',E_('lupo-iraniano'),'selvatico'),('lupo-indiano',E_('lupo-iraniano'),'selvatico'),('lupo-tibetano',E_('lupo-cinese'),'selvatico'),('lupo-artico',wc,'selvatico'),('lupo-nordoccidentale',wc,'selvatico'),('lupo-messicano',wc,'selvatico'),('lupo-orientale',wc,'selvatico'),('ngsd',E_('dingo'),'basale'),('jrt',E_('parson-russell'),'terrier'),('labradoodle',(E_('poodle')+E_('labrador'))/2,'compagnia')]:
    q=c if k=='labradoodle' else freepos(np.array(c)); occ=np.vstack([occ,q]); est[k]=dict(group=g,x=round(float(q[0]),2),z=round(float(q[1]),2))
allk=K[iu]; TAL={'bergamasco|briard','bergamasco|bernese','cane-paratore|boxer','pastore-sila|rottweiler','cane-corso|rottweiler','fonnese|gsd','mannara|gsd','lupo-italiano|gsd','gsd|xolo','maremma|mannara','maremma|pastore-sila'}
br=[]
for a_,b_ in [tuple(x) for x in it['BRIDGES']]+[('clc','gsd'),('clc','lupo-euroasiatico'),('saarloos','gsd'),('clc','saarloos'),('rottweiler','black-russian'),('greenland','cane-villaggio-artico')]:
    if a_ in ent and b_ in ent:
        idp={v:k for k,v in p2id.items()}; i,j=pi[idp[a_]],pi[idp[b_]]; k=K[i,j]; r=min(1+(Kf[i]>k).sum(),1+(Kf[j]>k).sum()); pcx=np.mean(allk<k); key=f'{a_}|{b_}'
        if pcx>=.95: br.append([a_,b_,'measured',None])
        elif key in TAL: br.append([a_,b_,'published','talenti2018'])
        elif r<=3: br.append([a_,b_,'measured',None])
        else: print('dropped',key,round(k*1000,1),round(pcx,2),r)
    else: br.append([a_,b_,'estimate',None])
print([b for b in br if b[2]!='measured'])
json.dump(dict(entries=ent,estimates=est,bridges=br),open('/tmp/w/cat/state.json','w'))
ids=[p2id[p] for p in P]; Kr=np.where(np.isnan(K),0,np.round(K*10000)).astype(int); json.dump(dict(ids=ids,n=[int(v) for v in n],affinity=[Kr[i,:i].tolist() for i in range(len(ids))]),open('/tmp/w/out/genetic-affinity.json','w'),separators=(',',':'))
E=np.linalg.norm(occ[:,None]-occ[None],axis=2); np.fill_diagonal(E,9); print('closest plane gap',E.min().round(2),'median nn',np.median(E.min(1)).round(2)); print('mean nearest-neighbour in own group',np.mean([ent[k]['near'][0] in ent and ent[ent[k]['near'][0]]['group']==ent[k]['group'] for k in ent]).round(3))

# ── cell 29 · run_27n093jngz1510zac32d7ss4ah · succeeded ────────────────────────────────────────────
R=78; mind=2.3
def spread(Y,mind,it_=600):
    Y=Y.copy()
    for _ in range(it_):
        dl=Y[:,None]-Y[None]; ds=np.linalg.norm(dl,axis=2); np.fill_diagonal(ds,99); m_=ds<mind
        if not m_.any(): break
        u_=dl/np.maximum(ds,1e-6)[...,None]; Y+=.25*(np.where(m_,mind-ds,0)[...,None]*u_).sum(1)
    return Y,ds.min()
keys=list(ent); Y0=np.array([Xc[pi[p]] for p in P])/58*R; ek=list(est); Y1=np.array([[est[k]['x'],est[k]['z']] for k in ek])/58*R
Y,mn=spread(np.vstack([Y0+np.random.default_rng(0).normal(size=Y0.shape)*.01,Y1]),mind); Y=Y-Y.mean(0); XF=Y[:len(P)]; print('min gap',mn.round(2),'max radius',np.linalg.norm(Y,axis=1).max().round(1),'fidelity before',fid(X),'after',fid(XF)); print('shared: old',fid2(ox,Ks),'new',fid2(XF[q_ids:=[pi[old[k]] for k in sh]],Ks))
for i,p in enumerate(P): ent[p2id[p]].update(x=round(float(XF[i,0]),2),z=round(float(XF[i,1]),2))
for i,k in enumerate(ek): est[k].update(x=round(float(Y[len(P)+i,0]),2),z=round(float(Y[len(P)+i,1]),2))
json.dump(dict(entries=ent,estimates=est,bridges=br),open('/tmp/w/cat/state.json','w'))
dd=np.linalg.norm(XF[:,None]-XF[None],axis=2)[iu]; print('plane distance quantiles',np.quantile(dd,[.01,.05,.25,.5,.75,.95,1]).round(1)); 
for lo,hi in [(0,8),(8,16),(16,40),(40,80),(80,200)]: m_=(dd>=lo)&(dd<hi); print(lo,hi,m_.sum(),'median sharing',round(np.nanmedian(allk[m_])*1000,1))

# ── cell 30 · run_f8zyfba0c36k86m1g8h5k0bfb0 · succeeded ────────────────────────────────────────────
import os
try:  # load Claude Science's figure helpers
    exec(open(os.environ["CS_PLUGINS"] + "/claude-science/skills/sci-core-figure-style/kernel.py", "rb").read())
except (KeyError, OSError):
    print("figure helpers not loaded")
    apply_figure_style = set_frame = panel_letter = goodness_arrow = check_figure = render_check = panel_crops = lambda *a, **k: {}
import matplotlib.pyplot as plt
apply_figure_style(sizes=(12,10,9),frame='none')
src=open('/tmp/w/repo/analysis/build_catalogue.py').read() if os.path.exists('/tmp/w/repo/analysis/build_catalogue.py') else ''
import re as _re
GI={m[0]:(m[1],m[2]) for m in _re.findall(r'^"(\w+)": \("([^"]+)", .*"(#[0-9a-f]{6})"\),$',src,_re.M)}
dark=lambda c,f=.72: '#'+''.join(f'{int(int(c[i:i+2],16)*f):02x}' for i in (1,3,5))
fig,ax=plt.subplots(1,2,figsize=(12.5,6.6),gridspec_kw=dict(width_ratios=[1,1.45],wspace=.04))
gs=[grp[old[k]] for k in sh]
for a,pts,gg,s in ((ax[0],ox,gs,24),(ax[1],XF,[grp[p] for p in P],20)):
    a.scatter(pts[:,0],-pts[:,1],s=s,c=[dark(GI[g][1],.85) for g in gg],lw=0); a.set_xticks([]);a.set_yticks([]);a.set_aspect('equal');a.margins(.06)
f1,f2=fid2(ox,Ks),fid2(XF[[pi[old[k]] for k in sh]],Ks)
ax[0].set_title(f"Prima: posizioni inserite a mano ({len(sh)} voci con dati)\n{100*f1['keep5']:.0f}% delle 5 razze più affini resta vicino")
ax[1].set_title(f"Ora: posizioni calcolate dai genotipi ({len(P)} voci)\n{100*f2['keep5']:.0f}% sulle stesse {len(sh)} voci")
occ2=list(XF*[1,-1]); 
for g in GI:
    q=XF[[grp[p]==g for p in P]]*[1,-1]
    if g=='villaggio': continue
    c=np.median(q,0); d_=np.linalg.norm(q-c,axis=1); core=q[d_<=np.quantile(d_,.7)+1e-6]
    best=None; w_=len(GI[g][0])*1.55; 
    for r in np.arange(0,46,2.):
        for t in np.linspace(0,2*np.pi,24,endpoint=False):
            u_=c+r*np.array([np.cos(t),np.sin(t)]); dx=np.maximum(np.abs(np.array(occ2)[:,0]-u_[0])-w_/2,0); dy=np.maximum(np.abs(np.array(occ2)[:,1]-u_[1])-2,0); s=np.hypot(dx,dy).min()
            if s>1.6 and (best is None or r<best[0]): best=(r,u_)
        if best: break
    u_=best[1]; ax[1].annotate(GI[g][0],xy=core[np.argmin(np.linalg.norm(core-u_,axis=1))],xytext=u_,ha='center',va='center',fontsize=9,color=dark(GI[g][1],.5),arrowprops=dict(arrowstyle='-',lw=.5,color='#8a8a8a',shrinkA=1,shrinkB=2))
    occ2+= [u_+[x_,0] for x_ in np.linspace(-w_/2,w_/2,7)]
# Shows: Piano delle razze prima e dopo: due diagrammi a punti, un punto per voce, colore per gruppo genetico. Delle 5 razze più affini resta vicino il 37% prima e il 57% ora, sulle stesse 110 voci.
# Methods:
# 1. Genotipi pubblici (Dog10K e cinque serie GEO) uniti su marcatori comuni; cani duplicati fra studi tolti
# 2. Distanza genetica media fra ogni coppia di voci, corretta per la distanza media di ciascuna voce da tutte le altre
# 3. Piano ottenuto con t-SNE dalle distanze; voci sovrapposte allontanate leggermente
# 4. Fedeltà: quota delle 5 voci geneticamente più affini che sono anche fra le 5 più vicine nel piano
fig.savefig('piano-prima-e-dopo.png'); check_figure(fig,'piano-prima-e-dopo.png',final_width_in=12.5,min_pt=8); plt.close(fig)

# ── cell 31 · run_knc9w0d07rymaba86knffcxtj7 · succeeded ────────────────────────────────────────────
apply_figure_style(sizes=(12,10,9),frame='none')
fig,ax=plt.subplots(1,2,figsize=(12.5,7),gridspec_kw=dict(width_ratios=[1,1.5],wspace=.06))
for a,pts,gg,s in ((ax[0],ox,gs,30),(ax[1],XF,[grp[p] for p in P],24)):
    a.scatter(pts[:,0],-pts[:,1],s=s,c=[dark(GI[g][1],.85) for g in gg],lw=0); a.set_xticks([]);a.set_yticks([]);a.set_aspect('equal'); L=np.abs(pts).max()*1.16; a.set_xlim(-L,L); a.set_ylim(-L,L)
ax[0].set_title(f"Prima, a mano: {100*f1['keep5']:.0f}% delle razze più affini vicino",pad=14); ax[1].set_title(f"Ora, dai genotipi: {100*f2['keep5']:.0f}% sulle stesse {len(sh)} voci",pad=14)
occ2=[q for q in XF*[1,-1]]; order_=sorted(GI,key=lambda g:-sum(v==g for v in grp.values()))
for g in order_:
    if g=='villaggio': continue
    q=XF[[grp[p]==g for p in P]]*[1,-1]; c=np.median(q,0); core=q[np.linalg.norm(q-c,axis=1)<=np.quantile(np.linalg.norm(q-c,axis=1),.5)+1e-6]; w_=len(GI[g][0])*2.5; best=None
    for u_ in [np.array([x_,y_]) for x_ in np.arange(-84+w_/2,85-w_/2,2.) for y_ in np.arange(-84,85,2.)]:
        A_=np.array(occ2); s=np.hypot(np.maximum(np.abs(A_[:,0]-u_[0])-w_/2,0),np.maximum(np.abs(A_[:,1]-u_[1])-2.4,0)).min()
        e=core[np.argmin(np.linalg.norm(core-u_,axis=1))]; r=np.hypot(max(abs(e[0]-u_[0])-w_/2,0),e[1]-u_[1])
        if s>1.5 and (best is None or r<best[0]): best=(r,u_,e)
    r,u_,e=best; ax[1].annotate(GI[g][0],xy=e,xytext=u_,ha='center',va='center',fontsize=9,color=dark(GI[g][1],.5),arrowprops=dict(arrowstyle='-',lw=.6,color='#8a8a8a',shrinkA=0,shrinkB=2))
    occ2+=[u_+[x_,0] for x_ in np.linspace(-w_/2,w_/2,9)]
# Shows: Piano delle razze prima e dopo: due diagrammi a punti, un punto per voce, colore per gruppo genetico. Delle 5 razze più affini resta vicino il 37% prima e il 57% ora, sulle stesse 110 voci.
# Changed: titoli accorciati ed etichette spostate per non sovrapporsi.
# Methods:
# 1. Genotipi pubblici (Dog10K e cinque serie GEO) uniti su marcatori comuni; cani duplicati fra studi tolti
# 2. Distanza genetica media fra ogni coppia di voci, corretta per la distanza media di ciascuna voce da tutte le altre
# 3. Piano ottenuto con t-SNE dalle distanze; voci sovrapposte allontanate leggermente
# 4. Fedeltà: quota delle 5 voci geneticamente più affini che sono anche fra le 5 più vicine nel piano
fig.savefig('piano-prima-e-dopo.png'); check_figure(fig,'piano-prima-e-dopo.png',final_width_in=12.5,min_pt=8); plt.close(fig)
import shutil; print(os.getcwd())

