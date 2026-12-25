# Делает цветные варианты из ваших base.png (форма и оттенки сохраняются)
from PIL import Image
import numpy as np
SKINS={'sand':{'pink':'f2a7b5','white':'e9eef7'},
 'water':{'blue':'3f8fe0','turquoise':'2fc4c9','violet':'6f5bd8'},
 'pattern':{'green':'a9b845','flowers':'ffd1e8','stars':'ff9a3d'}}
for layer,variants in SKINS.items():
    a=np.array(Image.open(f'assets/planet/{layer}/base.png').convert('RGBA')).astype(float)
    lum=a[...,:3]@[.299,.587,.114]
    k=lum/np.percentile(lum[a[...,3]>200],75)   # тёмные места остаются темнее
    for name,c in variants.items():
        o=a.copy();o[...,:3]=np.clip(k[...,None]*np.array(list(bytes.fromhex(c))),0,255)
        Image.fromarray(o.astype(np.uint8)).save(f'assets/planet/{layer}/{name}.png',optimize=True)
