# Базовые расцветки на вашей развёртке
from PIL import Image
import numpy as np
im=np.array(Image.open('assets/planet/template.png').convert('RGBA'))[::2,::2]
a=im[...,3]>127;H,W=a.shape
cols=np.where(a.any(0))[0];g=np.split(cols,np.where(np.diff(cols)>1)[0]+1)
ys=np.where(a.any(1))[0]
P=np.zeros((H,W,3));M=np.zeros((H,W),bool)
for i,c in enumerate(g):
    for y in ys:
        x=c[a[y,c]]
        if len(x)<1: continue
        lat=(0.5-(y-ys[0])/(ys[-1]-ys[0]))*np.pi
        lon=(i+(x-x[0]+.5)/len(x))*np.pi/3
        P[y,x]=np.stack([np.cos(lat)*np.cos(lon),np.full(len(x),np.sin(lat)),np.cos(lat)*np.sin(lon)],1);M[y,x]=1
x,y,z=P[...,0],P[...,1],P[...,2]
n=np.sin(3.1*x+1.7*y+1)+np.sin(3.7*y-2.3*z+2)+np.sin(4.1*z+2.9*x)+.35*np.sin(9*x+7*y-8*z)
dots=(np.sin(17*x)*np.sin(17*y+1)*np.sin(17*z+2))>.45
def save(layer,name,mask,color):
    o=np.zeros((H,W,4),np.uint8);o[mask&M]=(*bytes.fromhex(color),255)
    Image.fromarray(o).save(f'assets/planet/{layer}/{name}.png',optimize=True)
for k,c in dict(base='7a861f',mint='4fb58a',autumn='c9822f',lilac='8d7ac9').items(): save('grass',k,M,c)
for k,c in dict(base='ecd08a',pink='f2a7b5',white='e9eef7').items(): save('sand',k,n>.9,c)
for k,c in dict(base='3f8fe0',turquoise='2fc4c9',violet='6f5bd8').items(): save('water',k,n>1.35,c)
save('pattern','base',dots&(n<.9),'a9b845');save('pattern','flowers',dots&(n<.9),'ffd1e8')
save('pattern','stars',dots&(n<.9),'ffc53d')
