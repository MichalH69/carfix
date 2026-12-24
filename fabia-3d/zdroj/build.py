import numpy as np, json, struct, sys
from skimage.measure import marching_cubes
import fast_simplification
from scipy.interpolate import PchipInterpolator as P, splprep, splev
from scipy.ndimage import map_coordinates,spline_filter,gaussian_filter
S=3.879e-3
X=lambda px:(px-2)*S; Y=lambda py:(571-py)*S
PX=lambda x:x/S+2;   PY=lambda y:571-y/S
# ---------- 2D signed distance grids (side view, metres, negative inside) ----------
g=0.004; gx=np.arange(-.2,4.2,g); gy=np.arange(-.1,1.65,g); GX,GY=np.meshgrid(gx,gy,indexing='ij')
def polysdf(p,x,y):
    p=np.asarray(p,float); d=np.full(x.shape,1e9); ins=np.zeros(x.shape,bool)
    q=np.roll(p,-1,0)
    for (ax,ay),(bx,by) in zip(p,q):
        ex,ey=bx-ax,by-ay; L=ex*ex+ey*ey
        if L<1e-14: continue
        t=np.clip(((x-ax)*ex+(y-ay)*ey)/L,0,1)
        d=np.minimum(d,(x-ax-t*ex)**2+(y-ay-t*ey)**2)
        if by!=ay:
            c=((ay>y)!=(by>y))&(x<(bx-ax)*(y-ay)/(by-ay)+ax); ins^=c
    return np.where(ins,-1,1)*np.sqrt(d)
def rnd(p,r,n=6):
    """round polygon corners: r px (scalar or per vertex)"""
    p=np.asarray(p,float); m=len(p); r=np.broadcast_to(r,(m,)); o=[]
    for i in range(m):
        a,b,c=p[i-1],p[i],p[(i+1)%m]; u=a-b; v=c-b; lu,lv=np.hypot(*u),np.hypot(*v)
        k=min(r[i],lu*.48,lv*.48)
        if k<.05: o.append(b); continue
        A=b+u/lu*k; C=b+v/lv*k
        for t in np.linspace(0,1,n): o.append((1-t)**2*A+2*t*(1-t)*b+t*t*C)
    return np.array(o)
class Side:
    def __init__(s,pts,r=0,smooth=0):
        p=rnd(pts,r); s.g=polysdf(np.c_[X(p[:,0]),Y(p[:,1])],GX,GY); s.o=1
        if smooth: s.o=3; s.g=spline_filter(gaussian_filter(s.g,smooth),3)
    def __call__(s,x,y):
        return map_coordinates(s.g,[(x-gx[0])/g,(y-gy[0])/g],order=s.o,mode='nearest',prefilter=False)
def smax(a,b,r):
    h=np.clip(.5+.5*(a-b)/r,0,1); return b+(a-b)*h+r*h*(1-h)
def sst(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# ---------- body ----------
sil=[(24,506),(13,496),(11,480),(9,462),(8.5,440),(11,428),(17,419),(21,409),(28,392),(36,376),(43,369),(53,364.5),(75,356.5),(100,347),(140,336),(180,327),(220,318),(238,315),(250,316.5),(258,317),
 (300,291.5),(340,268.5),(400,239),(445,219),(470,211),(500,203.5),(540,199),(590,197),(640,197),(700,199),(760,201),(800,203.5),(840,207),(868,211),(884,222),(900,234),(940,264),(979,303),(990,307),(996,316),(1000,330),(1001.5,346),
 (999.6,349.6),(1000,389),(1005,396),(1006.4,412.6),(1013,417),(1020,425),(1022,437),(1021.5,455),(1018,470),(1010,486),(998,501),(950,507.5),(760,512),(306,512),(125,507)]
SIL=Side(sil,[1 if p==(1006.4,412.6) else 6 for p in sil],.7)
Wt=P([150,197,222,322,334,350,365,372,395,420,445,470,490,505,520],[.43,.515,.562,.745,.766,.787,.801,.806,.810,.811,.806,.797,.786,.773,.755])
Wp=P([-60,0,50,100,160,216,300,500,700,850,930,980,1021,1090],[.84,.865,.925,.968,.992,1,.996,1,1,1,.985,.955,.93,.9])
af=P([-200,0,150,215,265,300,340,390,450,560,640,1200],[.25,.25,.22,.190,.148,.138,.136,.128,.10,.02,0,0])
ar=P([-200,740,840,900,960,1021,1200],[0,0,.07,.13,.17,.2,.2])
crown=P([-200,40,120,205,270,310,370,450,600,850,980,1100],[.012,.02,.034,.030,.016,.015,.021,.026,.03,.026,.012,.01])
FW,RW=(216,494),(848,495)
def shear(x,z):
    p=np.clip(PX(x),-190,1190); az=np.abs(z)/.7
    return x-af(p)*az**1.75+ar(p)*az**2.9
from scipy.interpolate import RegularGridInterpolator as RG
PIL=RG(([190,222,232,242,255,270,285,300,315,330,345,360],[640,700,760,800,830,850,870,890,905,920,935,950,1000,1090]),np.array([
 [.63,.54,.49,.45,.42,.40,.39,.375,.36,.345,.33,.32,.28,.21],[.74,.653,.604,.564,.528,.506,.498,.484,.471,.457,.444,.430,.385,.30],[.76,.685,.628,.592,.570,.549,.520,.487,.472,.458,.444,.431,.386,.30],[.78,.714,.659,.621,.592,.573,.557,.528,.505,.482,.457,.432,.388,.30],
 [.80,.745,.694,.660,.634,.614,.595,.574,.552,.529,.506,.484,.41,.30],[.83,.777,.727,.694,.669,.652,.635,.618,.601,.579,.557,.535,.46,.34],[.86,.807,.758,.726,.701,.685,.668,.652,.639,.624,.602,.581,.51,.38],[.90,.850,.796,.755,.730,.714,.698,.682,.670,.658,.641,.620,.55,.43],
 [.97,.918,.865,.829,.800,.780,.759,.739,.723,.707,.691,.675,.63,.55],[.99,.939,.891,.859,.835,.818,.802,.784,.771,.758,.745,.731,.70,.65],[1.1,1.1,1.0,.95,.93,.91,.89,.87,.86,.85,.84,.83,.82,.82],[1.2]*14]),bounds_error=False,fill_value=None)
from scipy.interpolate import RectBivariateSpline as RB
from scipy.ndimage import gaussian_filter as GF
_py=np.arange(150,401,5.); _px=np.arange(560,1131,10.); PIL=RB(_py,_px,GF(PIL(np.stack(np.meshgrid(np.clip(_py,190,360),_px,indexing='ij'),-1).reshape(-1,2)).reshape(len(_py),len(_px)),(2.4,2.4),mode='nearest'),kx=3,ky=3)
def halfw(x,y):
    px=np.clip(PX(x),-59,1089); py=PY(y); t=np.clip(py+(px-450)*.034,151,519)
    w=Wt(t)*Wp(px)
    for cx,cy in(FW,RW):
        d=np.hypot(px-cx,(py-cy))
        w=w+.0075*sst(134,108,d)*sst(362,384,py)+.0025*sst(106,98,d)
    # sill
    w=w+.006*sst(494,498,py)*sst(300,310,px)*sst(765,755,px)
    m=(px>640)&(py<360)
    if np.any(m):
        w=np.array(w,float); b=PIL.ev(np.clip(py[m],190,360),px[m])+.005; a=w[m]; k=.040; h_=np.clip(.5+.5*(b-a)/k,0,1); w[m]=b*(1-h_)+a*h_-k*h_*(1-h_)
    return w
ZT=lambda py:np.interp(py,[150,195,211,224,254,280,306.2,314,328,348.4,366,389.5,413.6,440,600],[.42,.43,.455,.480,.524,.562,.604,.610,.5985,.587,.5775,.559,.533,.53,.53])
_pp=np.arange(150,601,2.); _dd=GF(np.interp(_pp,[190,206,216,221,226,232,240,248,256,264,272,280,288,296,302,308,313,320,328,340,350,360,372,384,395,405,413,422,432],[0,3,12.5,14,12.5,10.5,11,12,13.5,14.2,13.6,11.6,9.2,6.8,4.4,1.4,-.4,-2,-4,-5.2,-7,-9.4,-10.2,-10.2,-7.4,-4.2,-2.4,-.6,0]),1.6)*S
def rearfix(px,py,az):
    zt=ZT(py); d=np.interp(py,_pp,_dd); t=az/zt
    a=np.where(t<1,np.clip(t,0,None)**2.9,1.)
    out=np.where(d>0,1+np.clip(t-1,0,.5)*1.2,1-sst(0,1,(az-zt)/(.745-zt)))   # outside the hatch line: glass area keeps turning, lamp corner fades out
    return d*a*np.where(t<1,1.,out)*sst(836,866,px)
def body(x,y,z):
    az=np.abs(z); px=np.clip(PX(x),-190,1090)
    xs=shear(x,z)+.052*sst(378,406,PY(y))*sst(200,90,px)*np.clip(az/.7,0,1.2)**1.75
    if np.any(px>836): xs=xs+rearfix(px,PY(y),az)
    zc=.303+(np.clip(px,60,260)-60)/200*.07
    bulge=.008*sst(zc+.02,zc-.02,az)*sst(55,85,px)*sst(300,250,px)
    ys=y+crown(px)*(az/.7)**2-bulge
    r=.05+.03*sst(300,120,px)
    return smax(SIL(xs,ys),az-halfw(x,y),r)
def grad(f,v,h=.0015):
    G=np.stack([f(*(v+np.eye(3)[i]*h).T)-f(*(v-np.eye(3)[i]*h).T) for i in range(3)],1)/(2*h)
    return G
h=float(sys.argv[1]) if len(sys.argv)>1 else .014
ax=np.arange(-.06,4.05,h); ay=np.arange(.12,1.52,h); az=np.arange(-2*h,.92,h)
vol=np.empty((len(ax),len(ay),len(az)),np.float32)
for i in range(0,len(ax),40):
    a=np.stack(np.meshgrid(ax[i:i+40],ay,az,indexing='ij'),-1); vol[i:i+40]=body(a[...,0],a[...,1],a[...,2])
V,F,_,_=marching_cubes(vol,0,spacing=(h,h,h)); V=V+[ax[0],ay[0],az[0]]
for _ in range(4):
    G=grad(body,V); V=V-(body(*V.T)/np.maximum((G**2).sum(1),.2))[:,None]*G
def refine(V,F,pick):   # conforming split of the edges chosen by pick(V[a],V[b]); new points are projected on the surface
    e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,i=np.unique(e,axis=0,return_inverse=True); i=i.ravel().reshape(3,-1).T; m=pick(u[:,0],u[:,1]); idx=np.where(m,np.cumsum(m)-1+len(V),-1)
    P_=(V[u[m,0]]+V[u[m,1]])/2
    for _ in range(3):
        G=grad(body,P_); P_=P_-(body(*P_.T)/np.maximum((G**2).sum(1),.2))[:,None]*G
    E=idx[i]; n=(E>=0).sum(1); out=[F[n==0]]; V2=np.vstack([V,P_])
    q=n==3; f,g_=F[q],E[q]; out+=[np.c_[f[:,0],g_[:,0],g_[:,2]],np.c_[f[:,1],g_[:,1],g_[:,0]],np.c_[f[:,2],g_[:,2],g_[:,1]],g_]
    q=n==1; f,g_=F[q],E[q]; k=(g_>=0).argmax(1); r_=np.arange(len(f)); a,b,c=f[r_,k],f[r_,(k+1)%3],f[r_,(k+2)%3]; p=g_[r_,k]; out+=[np.c_[a,p,c],np.c_[p,b,c]]
    q=n==2; f,g_=F[q],E[q]; k=(g_<0).argmax(1); r_=np.arange(len(f)); a,b,c=f[r_,k],f[r_,(k+1)%3],f[r_,(k+2)%3]; p,t_=g_[r_,(k+1)%3],g_[r_,(k+2)%3]; out+=[np.c_[c,t_,p],np.c_[a,b,p],np.c_[a,p,t_]]
    return V2,np.vstack(out)
for lim,fine in ((.17,0),(.09,1),(.09,1)):   # sharper creases get a finer mesh
    N=grad(body,V,.004); N/=np.linalg.norm(N,axis=1)[:,None]; py_,px_=PY(V[:,1]),PX(V[:,0]); zone=(px_>940)&(py_>409)&(py_<424)&(V[:,2]>-.01) if fine else ((px_>925)&(py_>300)&(py_<435)&(V[:,2]>-.01))|((px_>860)&(py_>285)&(py_<345)&(V[:,2]>.6))
    V,F=refine(V,F,lambda a,b:(np.einsum('ij,ij->i',N[a],N[b])<np.cos(lim))&zone[a]&zone[b])
N=sum(q/np.linalg.norm(q,axis=1)[:,None] for q in (grad(body,V,.004),grad(body,V,.008),grad(body,V,.014))); N/=np.linalg.norm(N,axis=1)[:,None]   # wider steps: no ripple from the 4 mm grid
if np.einsum('ij,ij->i',np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),N[F[:,0]]).mean()<0: F=F[:,::-1]
M=(V,N,F)
print('mesh',len(V),len(F),'bbox',V.min(0),V.max(0))
# ---------- cutting ----------
def compact(V,N,F):
    u,i=np.unique(F,return_inverse=True); return V[u],N[u],i.reshape(-1,3)
def split(M,d):
    """returns (d<0 part, d>=0 part)"""
    V,N,F=M; d=np.where(np.abs(d)<1e-7,1e-7,d); neg=d[F]<0; c=neg.sum(1); out=[]
    e={}
    mix=(c==1)|(c==2); FM=F[mix]; NM=neg[mix]
    odd=np.where(NM.sum(1)==1,NM.argmax(1),(~NM).argmax(1)); r=np.arange(len(FM))
    A,B,C=FM[r,odd],FM[r,(odd+1)%3],FM[r,(odd+2)%3]
    def cut(a,b):
        t=(d[a]/(d[a]-d[b]))[:,None]; n=N[a]*(1-t)+N[b]*t; return V[a]*(1-t)+V[b]*t,n/np.linalg.norm(n,axis=1)[:,None]
    v1,n1=cut(A,B); v2,n2=cut(A,C); k=len(V); m=len(FM); I1=k+r; I2=k+m+r
    V2=np.vstack([V,v1,v2]); N2=np.vstack([N,n1,n2])
    tip=np.c_[A,I1,I2]; q=np.vstack([np.c_[I1,B,C],np.c_[I1,C,I2]]); an=NM.sum(1)==1; an2=np.r_[an,an]
    Fn=np.vstack([F[c==3],tip[an],q[~an2]]); Fp=np.vstack([F[c==0],tip[~an],q[an2]])
    # weld duplicated cut vertices
    def weld(f):
        a,b,f=compact(V2,N2,f)
        if not len(a): return a,b,f
        key=np.round(a*2e5).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); f=inv[f]
        f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; return a[ix],b[ix],f
    return weld(Fn),weld(Fp)
GAP=.0022
def take(M,fn,gap=GAP):
    d=fn(M[0]); a,_=split(M,d+gap); _,b=split(M,d-gap); return a,b
SEAL=[]
def takes(M,fn,gap=GAP,w=.014,depth=.013):
    d=fn(M[0]); a,_=split(M,np.abs(d)-w); SEAL.append((a[0]-a[1]*depth,a[1],a[2])); return take(M,fn,gap)
def union(*f): return lambda v:np.minimum.reduce([q(v) for q in f])
def inter(*f): return lambda v:np.maximum.reduce([q(v) for q in f])
def side(p,r=0):
    s=Side(p,r); return lambda v:s(v[:,0],v[:,1])
def frontv(p,r=0):   # (z metres, py) polygon viewed from front/back
    p=np.asarray(p,float); q=rnd(np.c_[p[:,0]/S,p[:,1]],r); q=np.c_[q[:,0]*S,Y(q[:,1])]
    return lambda v:polysdf(q,np.abs(v[:,2]),v[:,1])
xs=lambda v:PX(shear(v[:,0],v[:,2]))
_,M=split(M,M[0][:,2])                       # right half (z>0)
M=split(M,-(M[0][:,2]-0))[0] if False else M
def subdiv(M,n=1):
    for _ in range(n):
        V,N,F=M; e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,i=np.unique(e,axis=0,return_inverse=True); i=i.ravel().reshape(3,-1).T+len(V)
        m=(V[u[:,0]]+V[u[:,1]])/2; k=N[u[:,0]]+N[u[:,1]]; k/=np.linalg.norm(k,axis=1)[:,None]
        M=(np.vstack([V,m]),np.vstack([N,k]),np.vstack([np.c_[F[:,0],i[:,0],i[:,2]],np.c_[F[:,1],i[:,1],i[:,0]],np.c_[F[:,2],i[:,2],i[:,1]],i]))
    return M
parts={}
# wheel openings
def arch(cx,cy,r,x0,x1):
    c=[(cx+r*np.cos(a),cy+r*np.sin(a)*1.0) for a in np.linspace(np.pi,2*np.pi,40)]
    return side([*c,(x1,545),(x0,545)])
zmin=lambda z0:(lambda v:z0-v[:,2])
A1=inter(arch(216,494,92,124,307),zmin(.52)); A2=inter(arch(848,497,92,760,940),zmin(.52))
_,M=take(M,A1,0); _,M=take(M,A2,0)
front=lambda px:(lambda v:(PX(v[:,0])-px)*S); back=lambda px:(lambda v:(px-PX(v[:,0]))*S)
# lamps
hl=inter(frontv([(.3445,379.6),(.80,380.8),(.80,406.2),(.665,407),(.585,408),(.48,410.6),(.3465,414.2)],[3,0,0,5,6,6,3]),
         side([(-40,340),(101,379),(88,397),(78,408.5),(60,430),(-40,440)],[0,2,3,3,0,0]))
parts['headlight'],_=take(M,hl); _,M=split(M,hl(M[0])-.0040)
ZH=lambda py:np.interp(py,[195,211,221,227,252,278,305.5,308.5,314,327.5,347.2,365.7,389,413.5],[.43,.452,.470,.482,.518,.5585,.595,.604,.607,.5955,.583,.569,.5515,.5305])   # side edge of the hatch: distance from the middle by height
hzl=lambda v:v[:,2]-ZH(PY(v[:,1]))
rl=inter(side([(1010,327.2),(968,327.2),(960.5,329),(955,332.6),(951.5,338.8),(949,349),(947,367),(947.5,385),(950,402),(955,406.6),(961,408.8),(970.5,411.7),(981,413.7),(1010,414)],[0,3,2,2,2,2,2,2,2,2,2,2,0,0]),back(938),lambda v:-hzl(v))
parts['taillight'],M=takes(M,rl)
# glass
ws=inter(side([(142,360.5),(200,345.6),(250,334),(292,321.5),(318,308),(340,294.5),(380,271.5),(420,249.5),(450,234),(478,222),(520,150),(142,150)],[0,0,8,3,6,6,6,6,6,0,0,0]),lambda v:(xs(v)-446)*S,lambda v:(261-xs(v))*S)
parts['windscreen'],M=takes(M,ws,w=.012,depth=.007)
def edge(k,fn,w):
    a,_=split(parts[k],fn(parts[k][0])+w); parts[k],b=a,_; return b
def bedges(F):
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); k=e[:,0]*10**7+e[:,1]; r=e[:,1]*10**7+e[:,0]
    return e[~np.isin(k,r)]
from scipy.spatial import cKDTree
def edge3(k,w):   # border of constant width measured on the glass itself
    V,N,F=parts[k]; e=bedges(F); e=e[(V[e[:,0],2]>1e-3)|(V[e[:,1],2]>1e-3)]; b=np.vstack([V[e[:,0]]*(1-t)+V[e[:,1]]*t for t in(0,.25,.5,.75)])
    d,_=cKDTree(b).query(V); a,c=split(parts[k],w(V)-d); parts[k]=a; return c
parts['frit']=edge3('windscreen',lambda v:.024+.008*sst(248,230,PY(v[:,1]))+.028*sst(300,314,PY(v[:,1])))   # 24 mm at the sides (measured on a front photo; the drawing S00-0208 has the edge of the opening there as well)
cowl=inter(lambda v:(xs(v)-261)*S,lambda v:(240-xs(v))*S,side([(142,360.5),(200,345.6),(250,334),(292,321.5),(330,300),(330,150),(142,150)],[0,8,8,0,0,0,0]))
_,M=take(M,cowl); SEAL[-1]=split(SEAL[-1],cowl(SEAL[-1][0]+SEAL[-1][1]*.007)-.002)[1]   # no groove strip where the cowl panel lies
rw=inter(back(846),lambda v:hzl(v)+.0032,lambda v:(PY(v[:,1])-np.interp(v[:,2],[0,.2,.4,.5,.6],[302.2,302.8,304.2,305.0,305.8]))*S,lambda v:(np.interp(v[:,2],[0,.25,.42,.46,.49],[226.1,226.8,227.2,228.2,230.5])-PY(v[:,1]))*S)
parts['rearglass'],M=takes(M,rw,w=.012,depth=.007); SEALZ=SEAL.pop(); parts['fritR']=edge('rearglass',lambda v:np.maximum(np.maximum(rw(v),hzl(v)+.0392),(PY(v[:,1])-np.interp(v[:,2],[0,.2,.4,.5,.6],[302.2,302.8,304.2,305.0,305.8]))*S+.006),.034)
# hatch
hatch=inter(lambda v:(848-xs(v))*S,hzl,lambda v:(PY(v[:,1])-413.8)*S)
parts['hatch'],M=takes(M,hatch)
# rear bumper
rb=side([(905,434),(941,402),(953,401),(988,414),(1060,414),(1060,540),(880,540)],[0,4,4,0,0,0,0])
parts['rbumper'],M=takes(M,inter(rb,back(880))); SR_=[SEAL.pop()]   # gap strips that belong to the bumpers are kept apart
# front bumper
fb=inter(side([(-40,395),(86,395),(88,400),(150,429.5),(170,440),(170,560),(-40,560)],[0,0,3,0,0,0,0]),frontv([(-.5,423.4),(.298,422.7),(.3485,416.6),(.3485,390),(.95,390),(.95,565),(-.5,565)],[0,2,1,0,0,0,0]))
parts['fbumper'],M=takes(M,inter(fb,front(165))); SF_=[SEAL.pop()]
# bonnet (with grille surround)
bn=inter(side([(-40,380),(100,380),(107,376.5),(118,370),(142,360.5),(200,345.6),(250,334),(292,321.5),(330,300),(330,150),(-40,150)],[0,3,5,6,8,8,8,0,0,0,0]),lambda v:(xs(v)-239)*S)
bn=union(bn,inter(front(80),frontv([(-.5,300),(.3405,300),(.3405,413.6),(.296,419.8),(-.5,420.6)],[0,0,2,3,0])))
parts['bonnet'],M=take(M,bn)
# doors
fd=side([(319,365),(323,345),(333,318.5),(350,304),(380,281),(420,257.5),(460,238),(500,224.5),(540,217),(570,214),(603,213.5),(596,257),(586.5,330),(582,400),(579.5,440),(579.5,488.5),(322,488.5),(320,440),(318,400)],[8,8,3]+[6]*7+[0,8,8,8,8,2,2,8,8])
rd=side([(603,213.5),(700,216),(782,220),(800,227),(812,238),(840,271),(849,286),(853,306),(850,326),(840,350),(820,377),(790,407),(757,441),(731,470),(716,484),(702,489),(579.5,488.5),(579.5,440),(582,400),(586.5,330),(596,257)],[0]+[6]*14+[8,2,8,8,8,8])
ou=lambda v:.35-v[:,2]
G0,_=split(M,np.maximum(np.minimum(fd(M[0]),rd(M[0]))-.050,ou(M[0])))   # body side around the doors, kept for the inner structure
FD,M=takes(M,inter(fd,ou)); parts['spara_F']=SEAL.pop(); RD,M=takes(M,inter(rd,ou)); parts['spara_R']=SEAL.pop(); FD0,RD0=FD,RD   # dark strips under the gaps of the doors, shown only while the doors are closed
UN_=[(319,365),(323,345),(333,318.5),(350,304),(380,281),(420,257.5),(460,238),(500,224.5),(540,217),(570,214),(603,213.5),(700,216),(782,220),(800,227),(812,238),(840,271),(849,286),(853,306),(850,326),(840,350),(820,377),(790,407),(757,441),(731,470),(716,484),(702,489),(322,488.5),(320,440),(318,400)]; rU_=[8,8,3]+[6]*7+[0]+[6]*13+[8,2,8,8,8]; un_=side(UN_,rU_)   # outline of both doors together
_,M=split(M,np.maximum(un_(M[0])-GAP/2,ou(M[0])))   # no crumbs of the body side between the corners of the two doors
w1=side([(347,329),(362,311),(384,290.5),(420,265),(460,243.5),(500,231),(540,225),(585.5,222.5),(565,327.5),(400,333.5),(349,335)],[4]+[8]*6+[2,2,0,2])
w2=side([(617,221.5),(700,223.5),(770,227),(764,320),(611,326)],[2,8,2,2,2])
w3=side([(775,228),(790,233.5),(802,243),(835,286),(839,300),(838,312),(832,318.5),(769,320)],[2,6,8,8,6,4,4,2])
fl=side([(352,331),(368,311),(386,294),(386,333.2),(353,334.4)],1)   # mirror triangle handled as trim
parts['glassF'],FD=take(FD,w1,.0); parts['doorF']=FD; parts['gumaF']=edge('glassF',w1,.011)
g2,RD=take(RD,w2,.0); g3,RD=take(RD,w3,.0); parts['glassR']=g2; parts['glassQ']=g3; parts['doorR']=RD; parts['gumaR']=edge('glassR',w2,.011); parts['gumaQ']=edge('glassQ',w3,.011)
# fuel flap
import itertools
fc=side([(898+16.2*np.cos(a),342.5+16.2*np.sin(a)) for a in np.linspace(0,2*np.pi,32,endpoint=False)])
fl_=inter(fc,ou); d_=fl_(M[0]); zap_,_=split(M,d_-.006); parts['zaplata']=(zap_[0]+zap_[1]*.0002,zap_[1],zap_[2]); flap0,_=split(M,d_+.0012); ring0,_=split(M,d_-.0012); _,ring0=split(ring0,fl_(ring0[0])+.0012); parts['fuelflap']=flap0; parts['flapring']=ring0; _,M=split(M,d_-.0012)
# roof separate from body side frame is one panel
parts['shell']=M
# sub cuts: bumpers, grille
b=parts['fbumper']
parts['fstrip'],b=takes(b,inter(frontv([(.262,451.5),(.42,451),(1,451),(1,466),(.262,466)],[0,8,0,0,0]),side([(-40,451),(98,451),(98,466),(-40,466)],[0,7,7,0])),.001,.006,.004); SF_.append(SEAL.pop())
parts['intake'],b=take(b,inter(frontv([(-.5,466.6),(.672,466.6),(.668,477),(.640,484.5),(.56,487.8),(-.5,487.8)],[0,2,5,6,8,0]),side([(-40,440),(61,440),(59,500),(-40,500)])),.001)
parts['fbumper']=b
b=parts['rbumper']; parts['rstrip'],b=takes(b,side([(955,441.4),(1060,441.4),(1060,453.5),(955,453.5)],[4,0,0,4]),.001,.006,.004); SR_.append(SEAL.pop()); parts['rbumper']=b
b=parts['bonnet']
col_=[(.0490*np.cos(t),380.7+10.8*np.sin(t)) for t in np.linspace(np.pi/2,.12,14)]
gr=inter(frontv([(-.5,391.5),*col_,(.0515,379.3),(.0535,378.0),(.0575,377.3),(.064,377.1),(.12,377.5),(.20,378.8),(.281,380.4),(.2835,383),(.279,409.4),(-.5,409.4)],[0]*18+[0,8,8,1.6,1.6,3,0]),front(90))
gf=inter(frontv([(-.5,366.6),(0,366.6),(.10,367.4),(.20,369.4),(.300,372.6),(.3405,380),(.3425,413.5),(.300,419.4),(-.5,420.2)],[0,0,8,8,6,5,5,7,0]),front(90))
parts['grille'],b=take(b,gr,.0); gc=inter(frontv([(-.5,371.0),(0,371.0),(.05,371.7),(.12,372.4),(.20,373.8),(.296,376.0),(.3060,379.6),(.3010,412.8),(.288,414.6),(-.5,414.6)],[0,0,8,8,8,2,3,2.4,2,0]),front(90))
parts['chromering'],b=take(b,gc,.0); parts['grilleframe'],b=take(b,gf,.0012); parts['bonnet']=b
b=parts['hatch']
pr=inter(frontv([(-.5,349.8),(.3325,349.3),(.3155,367.5),(.2935,394.3),(-.5,395.2)],[0,1.5,3,5,0]),back(960)); parts['platerec'],b=take(b,pr,.0); parts['hatch']=b
# sill strip mouldings: patches lifted off doors
def patch(M,fn,off):
    a,_=take(M,fn,0); V,N,F=a; return (V+N*off,N,F)
parts['mouldF']=patch(parts['doorF'],side([(323.5,441),(578,440.5),(578,447.5),(324.5,449)],[1,2,2,1]),.009)
parts['mouldR']=patch(parts['doorR'],side([(582.5,440.4),(754.5,439),(752,444.5),(582.5,446.8)],[2,1,1,2]),.009)
parts['sill']=patch(M,inter(side([(308,497),(759,497),(759,505),(308,505)],1),lambda v:.6-v[:,2]),.004)
# ---------- thickness: rims + inner skins ----------
def rim(M,t,skipmid=True,m=None):   # wall along the open edges; t = depth (number or one value per vertex)
    V,N,F=M; e=bedges(F); t=np.broadcast_to(np.asarray(t,float).reshape(-1),len(V)) if np.ndim(t)==0 or np.size(t)==1 else np.asarray(t,float).reshape(-1)
    if skipmid: e=e[~((V[e[:,0],2]<1e-4)&(V[e[:,1],2]<1e-4))]
    if m is not None: e=e[m[e[:,0]]&m[e[:,1]]]
    a,b=V[e[:,0]],V[e[:,1]]; a2=a-N[e[:,0]]*t[e[:,0],None]; b2=b-N[e[:,1]]*t[e[:,1],None]; n=np.cross(b-a,a2-a); n=-n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
    s_=np.zeros_like(V); np.add.at(s_,e[:,0],n); np.add.at(s_,e[:,1],n); s_/=np.maximum(np.linalg.norm(s_,axis=1),1e-9)[:,None]   # smooth shading along the wall, sharp corners kept
    na,nb=[np.where((np.einsum('ij,ij->i',s_[e[:,i]],n)>.85)[:,None],s_[e[:,i]],n) for i in(0,1)]
    k=len(e); i=np.arange(k); return np.vstack([a,b,a2,b2]),np.vstack([na,nb,na,nb]),np.vstack([np.c_[i,i+2*k,i+k],np.c_[i+k,i+2*k,i+3*k]])
def inner(M,t): V,N,F=M; return V-N*t,-N,F[:,::-1]
def merge(*m):
    o=0;v=[];n=[];f=[]
    for a,b,c in m: v.append(a);n.append(b);f.append(c+o);o+=len(a)
    return np.vstack(v),np.vstack(n),np.vstack(f)
def topv(p,r):   # polygon seen from above: (x px, z metres)
    p=np.array(p,float); q=rnd(np.c_[p[:,0],p[:,1]/S],r); q=np.c_[X(q[:,0]),q[:,1]*S]; return lambda v:polysdf(q,shear(v[:,0],v[:,2]),np.abs(v[:,2]))
WIN=[topv([(128,-.4),(128,.168),(150,.150),(224,.034),(230,0),(230,-.4)],[0,8,6,5,5,0]),topv([(130,.222),(130,.338),(226,.372),(222,.120)],6),topv([(136,.402),(138,.502),(160,.533),(226,.552),(228,.428)],6)]
bi=parts['bonnet']; wi_,fr_=split(bi,union(*WIN)(bi[0])); wi_=(wi_[0]-wi_[1]*.004,wi_[1],wi_[2]); fr_=(fr_[0]-fr_[1]*.018,-fr_[1],fr_[2][:,::-1]); wl_=rim(wi_,.014); BIN=merge((wi_[0],-wi_[1],wi_[2][:,::-1]),fr_,(wl_[0],-wl_[1],wl_[2][:,::-1]))
# the body volume is closed at the bottom: open it, the floor, sills and the undertray are separate chassis parts; the bumpers keep only their folded lower edge
dno={'shell':lambda v:np.maximum(v[:,1]-.262,np.abs(v[:,2])-.778),
 'fbumper':lambda v:np.maximum(v[:,1]-.268,np.interp(np.abs(v[:,2]),[0,.30,.46,.60,.665,.70],[.200,.205,.240,.330,.480,.80])-v[:,0]),
 'rbumper':lambda v:np.maximum(v[:,1]-.300,v[:,0]-np.interp(np.abs(v[:,2]),[0,.30,.50,.60,.66,.70],[3.805,3.795,3.730,3.665,3.600,3.30]))}
for k,f_ in dno.items(): _,parts[k]=split(parts[k],f_(parts[k][0]))
T=dict(doorF=.045,doorR=.045,hatch=.03,bonnet=.018,shell=.03,fbumper=.012,rbumper=.012)
for k,t in T.items():
    m=parts[k]
    if k=='shell':   # thin edge at the foot of the windscreen pillar, where the wing, bonnet and glass meet
        q_=m[0]; t=(t-.020*np.exp(-(((PX(q_[:,0])-291)/16)**2+((PY(q_[:,1])-322)/12)**2)**2)*(q_[:,2]>.55))[:,None]
    if k in('doorF','doorR'): t=(.031+.023*sst(.985,.925,m[0][:,1]))[:,None]
    if k in('doorF','doorR'):   # window openings have black seals, the outer edges are painted
        ok_=(np.abs(w1(m[0])) if k=='doorF' else np.minimum(np.abs(w2(m[0])),np.abs(w3(m[0]))))<.0016; parts[k+'_okno']=rim(m,t,True,ok_); parts[k]=merge(m,rim(m,t,True,~ok_)); parts[k+'_in']=inner(m,t); continue
    parts[k]=merge(m,rim(m,t)); parts[k+'_in']=inner(m,t)
parts['bonnet_in']=BIN
# ---------- door openings in the body, pillar and roof trims, door cards ----------
def nrm(V,F):
    f_=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n_=np.zeros_like(V)
    for k_ in range(3): np.add.at(n_,F[:,k_],f_)
    return n_/np.maximum(np.linalg.norm(n_,axis=1),1e-12)[:,None]
xB=lambda py:np.interp(py,[213.5,257,330,400,440,488.5],[603,596,586.5,582,579.5,579.5])   # line between the doors
# edge of the metal flange of both openings, measured on two photos of bare Fabia I hatchback shells (camera solved from the door outline and the wheel arch), side view, px
OF_=[(353.4,478.2),(352.6,410),(351,350),(349.6,316),(382,289.7),(404,273.8),(424,261.2),(447,248.6),(468,239.8),(490,232.8),(515,228.6),(540,225.3),(567,223),(587.3,222.6),(584,247),(578.5,269),(572.5,296),(568,320),(563.5,348),(557.4,405),(549.4,478.4)]
OR_=[(596.7,479.4),(600.5,402),(602.5,361),(604.5,333),(605.5,312),(606.5,280),(607.5,247),(609.8,220.5),(640,220.3),(700,220.2),(750,221.7),(770,223.7),(787,230.5),(800,241),(813.5,254),(825,269.5),(833,283),(837.5,294),(840,303),(841.6,317),(833,324),(817,334),(800,349),(791.5,361.5),(777.5,383),(764,401),(746,422.5),(726.5,446.5),(709.5,463),(686,479.2)]
rF_=[28,8,8,16,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,38]; rR_=[36,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,6,8,4,8,8,8,8,8,8,10,12,14]
oF=side(OF_,rF_); oR=side(OR_,rR_)
hl_=[.40,.62,.75,.87,.95,1.02,1.10,1.40]; dfl=lambda y:np.interp(y,hl_,[.076,.080,.079,.066,.050,.041,.039,.039])   # depth of the flange under the outer skin: 83 mm at the lock (dimension e = 1450.8 mm)
off=lambda M,d:(M[0]-M[1]*np.reshape(d,(-1,1)),M[1],M[2])
turn=lambda M:(M[0],-M[1],M[2][:,::-1])
def wall(A,B,F,m):   # wall between two copies of a patch, only along the border vertices chosen by m
    e=bedges(F); e=e[m[e[:,0]]&m[e[:,1]]]; a,b,c,d=A[e[:,0]],A[e[:,1]],B[e[:,0]],B[e[:,1]]; n=np.cross(b-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]; k=len(e); i=np.arange(k)
    s_=np.zeros_like(A); np.add.at(s_,e[:,0],n); np.add.at(s_,e[:,1],n); s_/=np.maximum(np.linalg.norm(s_,axis=1),1e-9)[:,None]; na,nb=[np.where((np.einsum('ij,ij->i',s_[e[:,j]],n)>.85)[:,None],s_[e[:,j]],n) for j in(0,1)]
    return np.vstack([a,b,c,d]),np.vstack([na,nb,na,nb]),np.vstack([np.c_[i,i+k,i+2*k],np.c_[i+k,i+3*k,i+2*k]])
otv=lambda v:np.minimum(oF(v),oR(v)); obrys=lambda v:np.minimum(fd(v),rd(v))
G1,_=split(G0,-otv(G0[0])); P1,_=split(G1,un_(G1[0])+.0195); mo=np.abs(otv(P1[0]))<.0016
dA=lambda v:dfl(v[:,1]); A_=off(P1,dA(P1[0])); A_=(A_[0],nrm(A_[0],P1[2]),P1[2]); ram_=[A_]   # the cut edge itself lies under the door seal
def povrch(x,y):   # point of the closed body side above (x, y) and its outward normal
    z=np.full(len(x),.95); 
    for zz in np.arange(.95,.34,-.004): b=body(x,y,np.full(len(x),zz)); z=np.where((b>0)&(z-zz<.0061),zz,z)
    z=z-.004; a_,b_=z.copy(),z+.004
    for _ in range(12): m_=(a_+b_)/2; t_=body(x,y,m_)>0; b_=np.where(t_,m_,b_); a_=np.where(t_,a_,m_)
    p=np.c_[x,y,(a_+b_)/2]; n=grad(body,p,.006); return p,n/np.linalg.norm(n,axis=1)[:,None]
def obvod(P_,r_,fn,step=.011):   # points along the flange, normal of the skin and the direction into the opening
    q=rnd(np.array(P_,float),r_,8); q=np.c_[X(q[:,0]),Y(q[:,1])]; q=np.vstack([q,q[:1]]); l=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; k=int(l[-1]/step); t=np.arange(k)*l[-1]/k; x,y=np.interp(t,l,q[:,0]),np.interp(t,l,q[:,1])
    for _ in range(3): x,y=[(np.roll(a,1)+a*2+np.roll(a,-1))/4 for a in (x,y)]
    p,n=povrch(x,y); t=np.roll(p,-1,0)-np.roll(p,1,0); t/=np.linalg.norm(t,axis=1)[:,None]; m=np.cross(t,n); m/=np.linalg.norm(m,axis=1)[:,None]; v=p+m*.006; s_=np.sign(np.median(fn(p)-fn(v))); return p,n,m*s_
def profil(p,n,m,sec):   # sweep: sec = list of (towards the opening, depth), arrays along the path
    R=[p+m*np.reshape(a,(-1,1))-n*np.reshape(d,(-1,1)) for a,d in sec]; k=len(p); V=np.vstack(R); i=np.arange(k); j=np.roll(i,-1); F=np.vstack([np.vstack([np.c_[i+a*k,j+a*k,i+(a+1)*k],np.c_[j+a*k,j+(a+1)*k,i+(a+1)*k]]) for a in range(len(R)-1)]); return V,F
def tesneni(P_,r_,fn):
    p,n,m=obvod(P_,r_,fn); y=p[:,1]; d=dfl(y); h=np.interp(y,hl_,[.022,.022,.021,.018,.014,.0095,.0085,.0085]); o=np.ones(len(y)); b=np.minimum(np.interp(y,hl_,[.021,.021,.021,.024,.030,.034,.034,.034]),np.maximum(-un_(p)-.002,.014))
    c1=[(-b,d+.001),(-b,d-.30*h),(-b*.82,d-.72*h),(-b*.52,d-h),(-b*.18,d-1.02*h),(.0045*o,d-.80*h),(.0090*o,d-.38*h),(.0104*o,d+.002)]; c2=[(.0104*o,d+.002),(.0112*o,d+.0065),(.0096*o,d+.0120),(.0040*o,d+.0155),(-.0050*o,d+.0168),(-.0125*o,d+.0160),(-.0135*o,d+.0120)]
    out=[]
    for c in (c1,c2):
        V,F=profil(p,n,m,c); N=nrm(V,F); w=np.einsum('ij,ij->i',N,V-np.tile(p+m*(-.004)-n*(d+.006)[:,None],(len(c),1)))
        if np.median(w)<0: F=F[:,::-1]; N=-N
        out.append((V,N,F))
    return out
p_,n_,m_=obvod(UN_,rU_,un_,.013); q_=p_+m_*.020; q_,nq_=povrch(q_[:,0],q_[:,1]); d_,dq_=dfl(p_[:,1]),dfl(q_[:,1])   # the inner end lies exactly on the flange panel (same skin point and normal)
def lem(sec):
    R=[]
    for a,d in sec:
        w=np.clip(a/.020,0,1.3); n=n_*(1-w)+nq_*w; n/=np.linalg.norm(n,axis=1)[:,None]; R.append((p_+m_*a if a<0 else p_*(1-w)+q_*w)-n*np.reshape(d,(-1,1)))
    k=len(p_); i=np.arange(k); j=np.roll(i,-1); return np.vstack(R),np.vstack([np.vstack([np.c_[i+a*k,j+a*k,i+(a+1)*k],np.c_[j+a*k,j+(a+1)*k,i+(a+1)*k]]) for a in range(len(R)-1)])
V_,F_=lem([(-.0026,.002),(-.0022,.012)]+[(.0010+.0190*(1-np.cos(t)),.023+((d_*(1-t/np.pi*2)+dq_*t/np.pi*2)-.0236)*np.sin(t)) for t in np.linspace(0,np.pi/2,9)]+[(.0255,dq_-.0006)]); N_=nrm(V_,F_)
if np.median(np.einsum('ij,ij->i',N_,np.tile(m_+n_,(len(V_)//len(p_),1))))<0: F_=F_[:,::-1]; N_=-N_
parts['ram']=merge(*ram_,(V_,N_,F_))
t1_,t2_=tesneni(OF_,rF_,oF),tesneni(OR_,rR_,oR); parts['tesneni_dveri']=merge(t1_[0],t2_[0]); parts['lem_dveri']=merge(t1_[1],t2_[1])
dv=lambda v:.028+(dfl(v[:,1])+.0145-.028+np.interp(v[:,1],[.40,.60,.95,1.10],[.012,.022,.020,.010])*sst(.0,.034,otv(v)))*(1-sst(.002,.052,un_(v))); I_=turn(off(G1,dv(G1[0]))); I_=(I_[0],nrm(I_[0],I_[2]),I_[2])
def hladit(M,n):   # calm the folds of a thick offset: neighbours are averaged, the borders stay
    import scipy.sparse as sp
    V,N,F=compact(*M); k=len(V); e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); A=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(k,k)).tocsr(); A.data[:]=1; A=sp.diags(1/np.maximum(A.sum(1).A1,1))@A
    f=np.ones(k,bool); f[bedges(F).ravel()]=False; U=V.copy()
    for i in range(n): U[f]=(.5*U+.5*(A@U))[f]
    return U,nrm(U,F),F
I_=hladit(I_,24); parts['obklad_h'],parts['obklad_d']=split(I_,.952-I_[0][:,1])
def deci(M,red):
    V,N,F=compact(*M); mid=(V[:,2]<1e-4).any()
    if mid:   # the middle plane: simplify both halves together, then cut them apart again
        V2=np.vstack([V,V*[1,1,-1]]); N2=np.vstack([N,N*[1,1,-1]]); F2=np.vstack([F,F[:,::-1]+len(V)]); _,a,b=np.unique(np.round(V2*2e5).astype(np.int64),axis=0,return_index=True,return_inverse=True); V,N,F=V2[a],N2[a],b.ravel()[F2]
        F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])]
    e=bedges(F); u=np.unique(e); w_=np.full(len(V),-1); w_[u]=len(V)+np.arange(len(u)); VX=np.vstack([V,V[u]+N[u]*.03]); FX=np.vstack([F,np.c_[e[:,1],e[:,0],w_[e[:,0]]],np.c_[e[:,1],w_[e[:,0]],w_[e[:,1]]]])   # a temporary fence keeps the borders in place
    q,f=fast_simplification.simplify(VX.astype(np.float32),FX.astype(np.uint32),target_count=int(len(F)*(1-red))+len(u),agg=3); q=q.astype(float); f=f.astype(np.int64)
    o_=cKDTree(V).query(q,k=1)[0]<.0145; f=f[o_[f].all(1)]
    n=nrm(q,f); d,i=cKDTree(V).query(q,k=1); m=np.einsum('ij,ij->i',n,N[i]); n=np.where(((m>.35)&(d<.006))[:,None],N[i],n); R=(q,n,f)
    if mid: R,_=split(R,-q[:,2]); R[0][np.abs(R[0][:,2])<1e-6,2]=0
    return R
def karta(D,ob,hr,dep,vrstvy,za=()):   # door trim: ob = outline along the opening, hr = upper edge at the window, layers = [(name, region <0 inside, depth change)]; the first match wins, every region gets a skirt, so that the steps are closed
    c=lambda v:np.maximum(ob(v),hr(v)); A,_=split(D,c(D[0])); A=subdiv(A,1); out={'':[],'sterka':[]}; e=lambda V:.5+.5*(1-(1-np.clip(-c(V)/.024,0,1))**2)
    def deska(M,o,t_=.045):
        if not len(M[2]): return []
        V,N,F=M; d=.056+(np.maximum(dep(V)+(o(V) if callable(o) else o),.058)-.056)*e(V); V1=V-N*d[:,None]; F1=F[:,::-1]; up=np.abs(hr(V))<.0004; s_=np.where(up,.0195,np.minimum(np.maximum(d-t_,.050),d-.001)); W=wall(V-N*s_[:,None],V1,F,np.ones(len(V),bool))
        q=wall(V-N*.0120+[0,.0035,0],V-N*.0215+[0,.0008,0],F,up); out['sterka'].append(turn(q)); return [deci((V1,nrm(V1,F1),F1),.62),turn(W)]
    for n,f,o in za: out.setdefault(n,[]).extend(deska(split(A,f(A[0]))[0],o,.002))   # back walls of the pockets
    for n,f,o,*t_ in vrstvy: B,A=split(A,f(A[0])); out.setdefault(n,[]).extend(deska(B,o,*t_))
    out[''].extend(deska(A,0)); return {k:merge(*[m for m in v if len(m[2])]) for k,v in out.items() if v}
nad=lambda x,y:(lambda v:(PY(v[:,1])-np.interp(PX(v[:,0]),x,y))*S)   # <0 above a line drawn in the side view
def bump(v,a,b,c,d,r): px,py=PX(v[:,0]),PY(v[:,1]); return sst(a-r,a+r,px)*sst(b+r,b-r,px)*sst(c-r,c+r,py)*sst(d+r,d-r,py)
def depF(v):
    a=np.interp(v[:,1],[.33,.40,.50,.60,.70,.80,.88,.915,.94],[.072,.085,.103,.113,.116,.110,.090,.074,.058]); c=np.interp(v[:,1],[.33,.45,.60,.70,.80,.90,.94],[.070,.090,.096,.097,.086,.058,.048])   # thinner next to the end of the dashboard
    k=sst(392,424,PX(v[:,0])); return np.minimum(a,c)*(1-k)+a*k
depR=lambda v:np.interp(v[:,1],[.33,.40,.50,.60,.70,.80,.90,.94,.965],[.072,.085,.103,.113,.116,.110,.088,.072,.056])
cF=(lambda v:oF(v)+.0165,lambda v:(np.interp(PX(v[:,0]),[345,400,565],[333.5,332.1,326.3])-PY(v[:,1]))*S)
cR=(lambda v:oR(v)+.0165,lambda v:(np.interp(PX(v[:,0]),[611,764,832],[324.9,318.9,317.3])-PY(v[:,1]))*S)
# regions of the door trims, side view px: measured on a photo of four original trims (fitted to the measured openings), the crank version according to S70-0278 and S70-0185
blokF=side([(336,326),(354.8,331.9),(369.1,335),(380.3,345.4),(387.3,357.8),(389,363.4),(386.4,373.5),(387.6,387.2),(388.1,390.6),(383.1,395.6),(373.1,408.2),(363.1,417.7),(356,420.2),(336,421)],[0,0,4,5,5,2,3,3,2,5,8,6,2,0])
kapF=side([(393.4,451.4),(396.4,446.6),(416.7,435.4),(440.6,424.6),(451.2,427.6),(512.2,429.4),(514.6,433),(513.4,441),(504.6,444.6),(478.3,449.6),(398.1,450.4)],[3,3,6,5,5,4,4,8,8,20,2]); retF=side([(393,451.4),(398.1,450.8),(478.3,449.6),(504.6,444.6),(513.6,440.6),(508,448.8),(487.3,453),(452.2,455.6),(417.3,456.2),(399.9,454.8)],[1,3,20,8,2,6,12,12,12,8])
latF=side([(383.6,363.4),(403.9,361),(446.5,354.6),(474.4,351.5),(517.6,348.4),(556.1,346.2),(572,345.2),(566,424.8),(451.1,425.1),(443.2,422.3),(433.4,415.2),(415.8,404.9),(400.1,393.1),(394.9,390.4),(389.8,390.4),(387.6,387.2),(386.4,373.5)],[1,2,2,2,2,2,0,0,3,3,3,4,3,2,1,2,3]); repF=side([(397.5,394.4),(369.6,421.9),(391.4,443.4),(438.4,421)],3)
kF_=karta(FD0,*cF,depF,[('',blokF,lambda v:-.012+.0012*(PY(v[:,1])<363.5)),('',nad([340,357,383.6,403.9,446.5,474.4,517.6,556.1,570],[363.6,363.5,363.1,361,354.6,351.5,348.4,346.2,345.4]),.0035),('',kapF,-.030),('',retF,.005,.004),('latka',latF,-.0015),('',repF,-.003)],[('',union(kapF,retF),-.0302)])
latR=side([(638.6,358.8),(644.5,352.4),(694.8,346.1),(801.2,337.3),(803.3,339.9),(784.5,365.4),(765.5,391.2),(758.8,397.7),(751.8,399.3),(708.9,400.4),(675.8,388.9),(647.7,371.6)],[4,4,6,2,2,8,8,4,4,14,14,14]); otvR=side([(610,426.4),(703.6,427.6),(700.6,433.6),(613,432.6)],[2,2,2,2]); kapR=side([(606.3,428.7),(612.3,423.1),(706,424.8),(707.6,428.1),(697.9,444.6),(685.1,460),(675.6,465.6),(622.1,465.5),(610.5,459.9)],[3,4,3,3,8,8,6,8,6])
kR_=karta(RD0,*cR,depR,[('',nad([590,607.9,661.1,710.4,759.6,817.5,840],[348.4,346.8,341.8,337.6,334.2,331.6,330.6]),.0035),('latka',latR,-.0015),('kapsa',otvR,-.028),('',kapR,lambda v:.004+.011*sst(424,440,PY(v[:,1])),.004),('',lambda v:(np.interp(PX(v[:,0]),[590,740.5,780],[423.7,420.9,420.2])-PY(v[:,1]))*S,-.003)],[('kapsa',kapR,-.0284)])
for k,o in(('F',kF_),('R',kR_)): parts['karta'+k]=o['']; parts['latka'+k]=o['latka']; parts['guma'+k]=merge(parts['guma'+k],o['sterka']); 'kapsa' in o and parts.__setitem__('kapsa'+k,o['kapsa'])
for k,ln in(('doorF_in',lambda v:np.interp(PX(v[:,0]),[340,565],[337.6,330.8])),('doorR_in',lambda v:np.interp(PX(v[:,0]),[605,764,840],[329.6,323.4,321.6]))):   # black window frames, painted door below
    a_,b_=split(parts[k],PY(parts[k][0][:,1])-ln(parts[k][0])); parts[k]=b_; parts[k.replace('_in','_ram')]=a_
a_,b_=split(parts['shell_in'],np.maximum(.952-parts['shell_in'][0][:,1],1.10-parts['shell_in'][0][:,0])); parts['strop']=a_; parts['shell_in']=b_
for k in('mouldF','mouldR','sill'): parts[k]=merge(parts[k],rim(parts[k],.01,False))
wl=union(frontv([(.40,350.6),(.590,350.8),(.690,352.0),(.707,354.4),(.708,363.4),(.700,364.6),(.575,366.4),(.40,367.6)],[0,0,3,2,2,1,0,0]),frontv([(.40,378.2),(.560,377.2),(.697,375.6),(.706,377.2),(.697,384.2),(.632,389.4),(.545,392.8),(.40,395)],[0,0,2,2,4,4,0,0])); wl0_=wl; wl=lambda v:np.maximum(wl0_(v),rl(v)+.0070)
parts['taillight']=subdiv(parts['taillight'],2); parts['tailwhite'],parts['taillight']=take(parts['taillight'],wl,.0)
parts['taillight']=merge(parts['taillight'],rim(merge(parts['taillight'],parts['tailwhite']),.02))
# ---- headlamp: clear lens with a ribbed band (top and inner edge), three reflector bowls, housing
lens=parts['headlight']; lens=subdiv(lens,1); yb_=np.interp(lens[0][:,2],[.3465,.48,.585,.665,.80],[414.2,410.6,408,407,406.2]); zi_=.3455+np.interp(PY(lens[0][:,1]),[379,384,390,397,405,414],[.0335,.0275,.0235,.0215,.0215,.0230])
parts['lensrib'],_=split(lens,np.minimum((yb_-3.0-PY(lens[0][:,1]))*S,lens[0][:,2]-zi_))
parts['lensrib']=(parts['lensrib'][0]-parts['lensrib'][1]*.003,parts['lensrib'][1],parts['lensrib'][2])
L=subdiv(lens,1)
def lx(z,y):
    x=np.linspace(-.05,.6,1300); s_=body(x,np.full_like(x,y),np.full_like(x,z)); i=np.where((s_[1:]<0)&(s_[:-1]>=0))[0][0]; return x[i]
BOWL=[(.432,.683,.105,.062,.150),(.543,.678,.105,.058,.150),(.645,.689,.080,.046,.110)]   # z, y, depth, curvature across, curvature up
def nrm(V,F):
    f_=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n_=np.zeros_like(V)
    for k_ in range(3): np.add.at(n_,F[:,k_],f_)
    return n_/np.maximum(np.linalg.norm(n_,axis=1),1e-12)[:,None]
def skirt(A,B,F):   # wall between the borders of two copies of one patch
    e=bedges(F); e=e[~((A[e[:,0],2]<1e-4)&(A[e[:,1],2]<1e-4))]; a,b,c,d=A[e[:,0]],A[e[:,1]],B[e[:,0]],B[e[:,1]]; n=np.cross(b-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]; k=len(e); i=np.arange(k); return np.vstack([a,b,c,d]),np.vstack([n]*4),np.vstack([np.c_[i,i+k,i+2*k],np.c_[i+k,i+3*k,i+2*k]])
bw=lambda i:(lambda V:lx(*BOWL[i][:2])+BOWL[i][2]-(V[:,2]-BOWL[i][0])**2/BOWL[i][3]-(V[:,1]-BOWL[i][1])**2/BOWL[i][4])
m1,m_=split(L,bw(1)(L[0])-bw(0)(L[0])); m2,m3=split(m_,bw(2)(m_[0])-bw(1)(m_[0])); lh_=[]
for i_,(V,N,F) in enumerate((m1,m2,m3)):
    V1=V.copy(); V1[:,0]=np.maximum(V[:,0]+.006,bw(i_)(V)); lh_.append((V1,nrm(V1,F),F))
V,N,F=L; V1=V.copy(); V1[:,0]=np.maximum(V[:,0]+.006,np.maximum.reduce([bw(i_)(V) for i_ in range(3)])); parts['lamphouse']=merge(*lh_); parts['lampwall']=skirt(V-N*.002,V1,F)
print('lamp centres',[(z_,y_,round(float(lx(z_,y_)),3)) for z_,y_,*_ in BOWL])
def housing(M):
    V,N,F=M; e=bedges(F); xb=lambda z:.300+.125*np.clip((z-.345)/.34,0,1); cz,cy=.51,.685
    def lay(i,t,sc): p=V[i].copy(); p[:,0]=p[:,0]*(1-t)+np.maximum(xb(p[:,2]),p[:,0]+.012)*t; p[:,2]=cz+(p[:,2]-cz)*sc; p[:,1]=cy+(p[:,1]-cy)*sc; return p
    out=[]
    lv=[(0,1),(.18,1.0),(.20,.965),(.93,.95),(1,.90)]
    for (t0,s0),(t1,s1) in zip(lv,lv[1:]):
        a,b,c,d=lay(e[:,0],t0,s0),lay(e[:,1],t0,s0),lay(e[:,0],t1,s1),lay(e[:,1],t1,s1); n=np.cross(b-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]; k=len(e); i=np.arange(k); out.append((np.vstack([a,b,c,d]),np.vstack([n]*4),np.vstack([np.c_[i,i+k,i+2*k],np.c_[i+k,i+3*k,i+2*k]])))
    a,b=lay(e[:,0],1,.90),lay(e[:,1],1,.90); c=np.repeat(((a+b)/2).mean(0)[None],len(e),0); n=np.repeat([[1.,0,0]],len(e),0); k=len(e); i=np.arange(k); out.append((np.vstack([a,b,c]),np.vstack([n]*3),np.c_[i,i+k,i+2*k])); return merge(*out)
parts['lampbody']=housing(lens)
Lp=np.array([(114,373),(118,370),(142,360.5),(170,353),(200,345.6),(225,339.5),(250,334),(275,327),(290,322)],float)
tt=np.linspace(0,1,60); u=np.linspace(0,1,len(Lp)); lx_=X(np.interp(tt,u,Lp[:,0])); ly=Y(np.interp(tt,u,Lp[:,1])); nA=len(tt)
lz=np.zeros(nA)
for i in range(nA):
    zz=np.linspace(.2,.9,700); bb=body(np.full(700,lx_[i]),np.full(700,ly[i]),zz); lz[i]=zz[np.argmin(np.abs(bb))]
RX=[.432,.462,.495,.537,.62,.70,.78,.84,.89,.945,.985,1.006,1.13]; RY=[.756,.754,.758,.770,.797,.822,.844,.860,.875,.893,.911,.925,.930]; RZ=[.572,.625,.655,.668,.672,.670,.667,.663,.654,.635,.598,.560,.545]
fy=np.interp(lx_,RX,RY)-.006; fz=np.interp(lx_,RX,RZ)+.034; fz=np.minimum(fz,lz-.022); fy=np.minimum(fy,ly-.030)
rows=[(ly-.003,lz-.004),(ly-.015,lz-.009),(ly-.022,lz-.018),(ly-.024-.35*np.maximum(ly-.024-fy,0),lz-.018-.35*(lz-.018-fz)),(fy+.003,fz+.006),(fy,fz)]
G_=np.array([np.c_[lx_,yy,zz] for yy,zz in rows]); gv=G_.reshape(-1,3); gf_=[]
for r_ in range(len(rows)-1):
    for i in range(nA-1):
        a_=r_*nA+i; gf_+=[(a_,a_+1,a_+nA),(a_+1,a_+nA+1,a_+nA)]
gf_=np.array(gf_); fn=np.cross(gv[gf_[:,1]]-gv[gf_[:,0]],gv[gf_[:,2]]-gv[gf_[:,0]]); vn=np.zeros_like(gv)
for k_ in range(3): np.add.at(vn,gf_[:,k_],fn)
vn/=np.linalg.norm(vn,axis=1)[:,None]
if vn[:,1].mean()<0: vn=-vn; gf_=gf_[:,::-1]
parts['apron']=(gv,vn,gf_)
for k_,l_ in dict(seal=SEAL,seal_F=SF_,seal_R=SR_).items(): _se=merge(*l_); parts[k_]=split(_se,np.maximum(_se[0][:,1]-.275,np.abs(_se[0][:,2])-.776))[1]
parts['seal_sklo']=SEALZ
# recessed inserts
def push(k,t):
    V,N,F=parts[k]; e=rim(parts[k],t); parts[k]=(V-N*t,N,F); parts[k+'_rim']=e
def fx(y,z):
    x=np.linspace(-.05,.42,1900); s_=body(x,np.full_like(x,y),np.full_like(x,z)); i=np.where((s_[1:]<0)&(s_[:-1]>=0))[0]
    if not len(i): return np.nan
    i=i[0]; t=s_[i]/(s_[i]-s_[i+1]); return x[i]*(1-t)+x[i+1]*t
def bars(L):   # L: list of rings (k,4,3) -> flat shaded prisms
    v=[];n=[];f=[];o=0
    for R in L:
        R=np.asarray(R,float); k,m,_=R.shape; c=R.mean(1)
        for j in range(m):
            q=(j+1)%m
            for i in range(k-1):
                a,b,d,e=R[i,j],R[i,q],R[i+1,j],R[i+1,q]; w=np.cross(b-a,d-a)+np.cross(e-d,e-b); w/=max(np.linalg.norm(w),1e-12)
                if np.dot(w,(a+b+d+e)/4-(c[i]+c[i+1])/2)<0: w=-w; t=[(0,2,1),(1,2,3)]
                else: t=[(0,1,2),(1,3,2)]
                v+=[a,b,d,e]; n+=[w]*4; f+=[tuple(o+z for z in q_) for q_ in t]; o+=4
        for i,sg in ((0,-1),(k-1,1)):
            w=np.cross(R[i,1]-R[i,0],R[i,3]-R[i,0]); w/=max(np.linalg.norm(w),1e-12); d=(c[1]-c[0]) if i==0 else (c[-1]-c[-2])
            if np.dot(w,d)*sg<0: w=-w
            v+=list(R[i]); n+=[w]*4; f+=[(o,o+1,o+2),(o,o+2,o+3)] if np.dot(np.cross(R[i,1]-R[i,0],R[i,2]-R[i,0]),w)>0 else [(o,o+2,o+1),(o,o+3,o+2)]; o+=4
    return np.array(v),np.array(n),np.array(f)
def smooth(rows,flip=False):   # rows of points -> smooth strip
    G=np.array(rows,float); m,k,_=G.shape; v=G.reshape(-1,3); f=[]
    for i in range(m-1):
        for j in range(k-1): a=i*k+j; f+=[(a,a+1,a+k),(a+1,a+k+1,a+k)]
    f=np.array(f); f=f[:,::-1] if flip else f; return v,nrm(v,f),f
top_=lambda z:np.interp(z,[0,.049,.0515,.0535,.0575,.064,.12,.20,.281],[391.5,382,379.3,378,377.3,377.1,377.5,378.8,380.4]) if z>.049 else 380.7+10.8*np.sqrt(max(0,1-(z/.049)**2))
rr=[]
for i in range(14):
    z=.01002+i*.02004; ya,yb=Y(top_(z)-.9),Y(409.9); q=[]
    for y in np.linspace(ya,yb,8):
        x=fx(y,z)
        if np.isnan(x): continue
        q.append([[x+.0055,y,z-.0019],[x+.0055,y,z+.0019],[x+.0245,y,z+.0009],[x+.0245,y,z-.0009]])
    rr.append(q)
parts['lamely']=bars(rr)
rr=[]
def bar_(py,z0,z1,h0,h1,d0,d1,n=10): rr.append([[[fx(Y(py),z)+d0,Y(py)-h0,z],[fx(Y(py),z)+d0,Y(py)+h0,z],[fx(Y(py),z)+d1,Y(py)+h1,z],[fx(Y(py),z)+d1,Y(py)-h1,z]] for z in np.linspace(z0,z1,n)])
def post_(z0,z1,w0,w1,p0,p1,d0,d1,n=6): rr.append([[[fx(y,z)+d0,y,z-w0],[fx(y,z)+d0,y,z+w0],[fx(y,z)+d1,y,z+w1],[fx(y,z)+d1,y,z-w1]] for y,z in zip(np.linspace(Y(p0),Y(p1),n),np.linspace(z0,z1,n))])
bar_(475.6,0,.274,.0032,.0026,.012,.044,12); bar_(475.6,.300,.506,.0032,.0026,.006,.044); bar_(485.9,.300,.506,.0046,.0040,.003,.044); bar_(485.9,0,.274,.0046,.0040,.004,.044,12)
post_(.2835,.2885,.0135,.0135,466.2,488.0,.002,.044); post_(.5065,.5065,.0045,.0045,466.2,488.0,.003,.044)
for z in (.355,.435): post_(z,z+.004,.0014,.0011,466.4,487.6,.013,.044,4)
for z in (.054,.156,.222): post_(z,z,.0014,.0011,466.4,487.6,.014,.044,4)
for i in range(7): bar_(468.6+i*2.35,.528,.640 if i<5 else .625,.0012,.0024,.034,.044,6)
parts['zebra']=bars(rr)
# painted ledge behind the upper edge of the bumper
zz=np.r_[np.linspace(0,.29,15),np.linspace(.298,.3380,6)]; pe=np.interp(zz,[0,.298,.3485],[423.4,422.7,416.6]); ye=Y(pe); xe=np.array([fx(y,z) for y,z in zip(ye,zz)]); dp=np.interp(zz,[0,.16,.30,.3485],[.078,.071,.056,.012])
row=lambda f,dy:np.c_[xe+dp*f,ye+dy,zz]
parts['pena']=smooth([row(0,-.0100),row(.17,-.0100),row(.18,.0005)],True)
parts['lista_narazniku']=smooth([row(.18,-.002),row(.20,.0010),row(.60,.0010),row(.66,.0030),row(.70,.0070),row(.75,.0080),row(.97,.0080),row(1,.0060),row(1,-.014)],True)
Oz=lambda z:np.interp(z,[0,.05,.12,.20,.296],[370.8,371.4,372.1,373.5,375.9]); Iz=lambda z:np.interp(z,[.064,.12,.20,.281],[377.1,377.5,378.8,380.4]); pr_=[]
for t in np.linspace(np.pi/2,.12,16): z_=.0585*(1-(t-.12)/(np.pi/2-.12)); pr_.append(((.049*np.cos(t),380.7+10.8*np.sin(t)),(z_,Oz(z_))))
for (zi,pi_),z_ in zip([(.0506,379.5),(.0516,378.6),(.0533,377.85),(.0560,377.3),(.0595,377.05),(.0640,377.1)],[.0592,.0600,.0610,.0622,.0635,.0655]): pr_.append(((zi,pi_),(z_,Oz(z_))))
for z_ in np.linspace(.070,.274,16): pr_.append(((z_,Iz(z_)),(z_*1.02,Oz(z_*1.02))))
for i_,o_ in [((.2785,380.35),(.2885,375.85)),((.2815,380.75),(.2965,376.25)),((.2829,381.5),(.3030,377.4)),((.2834,382.7),(.3056,379.4))]: pr_.append((i_,o_))
for k_ in np.linspace(.06,.95,12): pr_.append(((.2834-.0043*k_,382.7+26*k_),(.3056-.0044*k_,379.4+31.9*k_)))
for i_,o_ in [((.2790,408.4),(.3008,412.0)),((.2782,409.0),(.2985,413.5)),((.2766,409.35),(.2940,414.3)),((.2735,409.4),(.2865,414.6))]: pr_.append((i_,o_))
for z_ in np.linspace(.262,0,18): pr_.append(((z_,409.4),(z_*1.04,414.6)))
prof=[(0,-.010),(0,.0035),(.05,.0068),(.14,.0092),(.30,.0104),(.50,.0108),(.70,.0104),(.86,.0090),(.95,.0066),(1,.0036),(1,-.004)]; rows_=[]
for (zi,pi_),(zo,po) in pr_:
    q=[]
    for u_,h_ in prof: z_=zo+(zi-zo)*u_; y_=Y(po+(pi_-po)*u_); q.append((fx(y_,z_),y_,z_,h_))
    rows_.append(q)
rows_=np.array(rows_); W_=rows_[...,:3].reshape(-1,3); n_=grad(body,W_); n_/=np.linalg.norm(n_,axis=1)[:,None]; W_=W_+n_*rows_[...,3].reshape(-1,1); parts['chromering']=smooth(W_.reshape(rows_.shape[0],rows_.shape[1],3))
if np.einsum('ij,ij->i',parts['chromering'][1],n_).mean()<0: v_,q_,f_=parts['chromering']; parts['chromering']=(v_,-q_,f_[:,::-1])
push('grille',.032); push('intake',.045)
V,N,F=subdiv(parts['platerec'],1); py_=PY(V[:,1]); lim_=np.interp(py_,[350,370,394],[.328,.3125,.291]); bot_=np.interp(V[:,2],[0,.291],[395.4,394.2]); e_=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
V1=V-N*(.017*e_((bot_-py_)/8.0)*e_((lim_-V[:,2])/.026))[:,None]; parts['platerec']=merge((V1,nrm(V1,F),F),skirt(V,V1,F))
V,N,F=parts['grilleframe']; e=rim((V,N,F),.02); parts['grilleframe']=(V+N*.004,N,F)
# ---------- fewer triangles where nobody needs them (inner skins, seals) ----------
for k_,r_ in dict(shell_in=.75,strop=.55,obklad_h=.6,obklad_d=.7,hatch_in=.75,fbumper_in=.8,rbumper_in=.8,doorF_in=.7,doorR_in=.7,doorF_ram=.6,doorR_ram=.6,windscreen=.5,rearglass=.4,ram=.25).items():
    if k_ in parts: n0_=len(parts[k_][2]); parts[k_]=deci(parts[k_],r_); print(k_,n0_,len(parts[k_][2]),end=' | ')
# ---------- write GLB (KHR_mesh_quantization) ----------
bufs=[];views=[];acc=[];meshes=[];nodes=[];o=0;Q=8000.
def view(b,t):
    global o
    b+=b'\0'*(-len(b)%4); views.append(dict(buffer=0,byteOffset=o,byteLength=len(b),target=t)); bufs.append(b); o+=len(b); return len(views)-1
tot=0
for k,m in parts.items():
    V,N,F=compact(*m)
    if not len(F): print('EMPTY',k); continue
    q=np.round(V*Q).astype('<i2'); a=np.zeros((len(V),4),'<i2'); a[:,:3]=q; n=np.zeros((len(V),4),'i1'); n[:,:3]=np.round(N*127)
    vp=view(a.tobytes(),34962); views[vp]['byteStride']=8; vn_=view(n.tobytes(),34962); views[vn_]['byteStride']=4
    big=len(V)>65535; vi=view(F.astype('<u4' if big else '<u2').tobytes(),34963); c=len(acc)
    acc+=[dict(bufferView=vp,componentType=5122,count=len(V),type='VEC3',min=q.min(0).tolist(),max=q.max(0).tolist()),dict(bufferView=vn_,componentType=5120,normalized=True,count=len(V),type='VEC3'),dict(bufferView=vi,componentType=5125 if big else 5123,count=int(F.size),type='SCALAR')]
    meshes.append(dict(name=k,primitives=[dict(attributes=dict(POSITION=c,NORMAL=c+1),indices=c+2)])); nodes.append(dict(name=k,mesh=len(meshes)-1,scale=[1/Q]*3)); tot+=len(F)
b=b''.join(bufs)
j=json.dumps(dict(asset=dict(version='2.0',generator='fabia build.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(b))])).encode(); j+=b' '*(-len(j)%4)
import os; os.makedirs('out',exist_ok=True)
open('out/fabia.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
print(len(b)/1e6,'MB',tot,'tris')
