from pathlib import Path
from base64 import b64encode
import json
p=Path('.')
def data(name):return b64encode((p/'assets'/name).read_bytes()).decode()
s=(p/'index.html').read_text().replace('<link rel="stylesheet" href="theme.css">','<style>'+(p/'theme.css').read_text()+'</style>')
for name in ['pdf-lib.min.js','fflate.js','tesseract.min.js','exceljs.min.js','qrcode.js','JsBarcode.all.min.js']:
 s=s.replace('src="assets/'+name+'"','src="data:text/javascript;base64,'+data(name)+'"')
tools=(p/'tools.js').read_text()
boot="""const localBlob=(b64)=>URL.createObjectURL(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'text/javascript'}))
const localAssets=Object.fromEntries(Object.entries("""+json.dumps({f.name:data(f.name) for f in (p/'assets').iterdir() if f.suffix=='.mjs'})+""").map(([k,v])=>[k,localBlob(v)]))
const langData="""+json.dumps({n:'data:application/octet-stream;base64,'+data(n) for n in ['eng.traineddata.gz','ara.traineddata.gz']})+"""
const bundledWorker=URL.createObjectURL(new Blob([`const originalFetch=self.fetch;const assets=${JSON.stringify(langData)};self.fetch=(url,...args)=>originalFetch(assets[String(url).split('/').pop()]||url,...args);`,atob('"""+data('tesseract-core-lstm.wasm.js')+"""'),';\\n',atob('"""+data('worker.min.js')+"""')],{type:'text/javascript'}))
"""
tools=tools.replace("import('./assets/pdf.min.mjs')","import(localAssets['pdf.min.mjs'])").replace("new URL('assets/pdf.worker.min.mjs',location.href).href","localAssets['pdf.worker.min.mjs']").replace("root+'worker.min.js'","bundledWorker").replace("root+'tesseract-core-lstm.wasm.js'","'core.js'").replace("root.slice(0,-1)","'https://workmate.invalid/data'")
s=s.replace('<script src="tools.js"></script>','<script>'+boot+tools+'</script>')
s=s.replace('/*licenses*/','window.notices='+json.dumps((p/'Notices.txt').read_text()).replace('</','<\\/')+';')
for f in ['studio.js','arabic.js','plus.js','daily.js','editions.js','upgrade.js']:
 s=s.replace('<script src="'+f+'"></script>','<script>'+Path(f).read_text()+'</script>')
Path('PocketDesk-Browser-v1.0.html').write_text(s)

# A self-contained file remains usable without a service worker. Build the
# separate static web package using just the public assets in this allowlist.
import hashlib,zipfile,shutil
web=p/'web'
dist=p/'dist'
dist.mkdir(exist_ok=True)
files=['icon-192.png','icon-512.png','manifest.webmanifest']
for f in files:shutil.copyfile(web/f,dist/f)
sw=(web/'sw.js').read_text()
revision=hashlib.sha256(s.encode()+sw.encode()+b''.join((dist/f).read_bytes() for f in files)).hexdigest()[:16]
meta=f'''<meta name="wm-build" content="{revision}">
<meta name="theme-color" content="#5134b8">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icon-192.png">
<link rel="apple-touch-icon" href="./icon-192.png">'''
(dist/'index.html').write_text(s.replace('<title>',meta+'<title>',1))
(dist/'sw.js').write_text(sw.replace('__VERSION__',revision))
with zipfile.ZipFile('PocketDesk-Web-v1.0.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in files+['index.html','sw.js']:z.write(dist/f,f)

# Keep the Android Studio project on the exact same portable interface.
android=Path('android/app/src/main')
if android.exists():
 (android/'assets').mkdir(exist_ok=True)
 shutil.copyfile('PocketDesk-Browser-v1.0.html',android/'assets/index.html')
 shutil.copyfile('web/icon-192.png',android/'res/drawable-nodpi/pocket.png')
