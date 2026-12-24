# Запускать после добавления новых PNG
import os,json
m={l:sorted((f[:-4] for f in os.listdir('assets/planet/'+l) if f.endswith('.png')),key=lambda n:(n!='base',n)) for l in ['grass','sand','water','pattern']}
open('assets/manifest.js','w').write('window.MANIFEST='+json.dumps(m,ensure_ascii=False)+';\n')
