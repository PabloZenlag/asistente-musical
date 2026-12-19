# Copia la página y los sonidos a app/ con la fuente incluida (funciona sin internet)
import re,shutil,os
src=open('../index.html').read()
os.makedirs('app/fonts',exist_ok=True)
ff=''
for w in (400,500,700,900):
    shutil.copy(f'node_modules/@fontsource/archivo/files/archivo-latin-{w}-normal.woff2',f'app/fonts/a{w}.woff2')
    ff+=f"@font-face{{font-family:Archivo;font-weight:{w};font-display:swap;src:url(fonts/a{w}.woff2) format('woff2')}}\n"
src=re.sub(r'<link href="https://fonts.googleapis.com[^>]*>', '<style>'+ff+'</style>', src)
assert 'fonts.googleapis' not in src
open('app/index.html','w').write(src)
if os.path.exists('app/sf'): shutil.rmtree('app/sf')
shutil.copytree('../sf','app/sf')
if os.path.exists('app/js'): shutil.rmtree('app/js')
shutil.copytree('../js','app/js')
# Iconos: icon.png para la ventana, icon.ico para el instalador
shutil.copy('assets/icon.png','app/icon.png')
os.makedirs('dist',exist_ok=True)
shutil.copy('assets/icon.ico','dist/icon.ico')
