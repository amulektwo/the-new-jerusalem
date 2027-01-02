"""Reader for the design .npz models: V (n,3) vertices, F flat [count, i0, i1, ...], M material id per VERTEX, T tone per vertex."""
import numpy as np
INT=['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone','shade','beryl','berylglass','lightglass','dawnblue','bluestone','bluesilk','deepgem','gemdark','gemlight','lifeleaf','fruit','water','pearl','tile','goldleaf']
EXT=['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber','sapphire','sapstone','roof','shade','shaft','beryl','berylglass','lightglass','dawnblue','bluestone','bluesilk','deepgem','gemdark','gemlight','lifeleaf','fruit']
def load(path):
    d=np.load(path); V=d['V'].astype(np.float64); F=d['F']; M=d['M'].astype(int)
    faces=[]; i=0; L=F.tolist(); n=len(L)
    while i<n: k=L[i]; faces.append(L[i+1:i+1+k]); i+=k+1
    return V,faces,M
def triangles(V,faces,M):
    """fan triangulation -> (T (t,3) indices, material per triangle, face number per triangle)"""
    T=[];fm=[];fid=[]
    for f,p in enumerate(faces):
        for j in range(1,len(p)-1): T.append((p[0],p[j],p[j+1])); fm.append(M[p[0]]); fid.append(f)
    return np.array(T),np.array(fm),np.array(fid)
