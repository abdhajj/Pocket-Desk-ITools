// Documents stay in memory. Downloads create new files.
const sizeLabel=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'
function deliver(name,data,type){
 if(window.PocketFiles)return saveMobile9(name,new Blob([data],{type}))
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const banner=(k,title,sub)=>`<div class="toolBanner ${k}"><span class=bigIcon>${ic(k)}</span><div><h2>${title}</h2><p>${sub}</p></div></div>`
const tip=(s)=>'<p class="muted mt">'+s+'</p>'
let pdfMode=0,pdfs=[],pdfBusy=false
const pdfModes=['Merge','Split','Rotate','Compress']
function docs(){
 return pageHeading('PDF toolbox','Work locally with PDF copies. Originals stay unchanged.',btn('PDF editor',"go('stamp')",'primary','stamp'))+tabs(pdfModes,pdfMode,'switchPDF')+
 banner('docs', ['Combine documents','Extract or split pages','Turn pages','Reduce file size'][pdfMode],['Choose two or more files and set their order.','Extract selected pages or save a ZIP with one PDF per page.','Rotate the whole document or just the pages you choose.','Best for scanned pages. The compact copy is image-only and loses links, searchable text and forms.'][pdfMode])+
 `<section class="stack mt"><label class=drop>Choose ${pdfMode?'one PDF':'PDF files'}<input id=pdfFiles type=file accept=".pdf,application/pdf" ${pdfMode?'':'multiple'} onchange="pickPDF(this.files)"></label>
 <div id=pdfRows>${pdfRows()}</div>
 ${[1,2].includes(pdfMode)?field('Page numbers or ranges','range','','text','placeholder="All pages, or enter 1-3, 5"'):''}
 ${pdfMode===1?select('Output','splitStyle',['One selected PDF','Separate PDFs in a ZIP']):''}
 ${pdfMode===2?select('Clockwise rotation','angle',['90','180','270']):''}
 ${pdfMode===3?select('Image quality','quality',['Balanced · 120 dpi','Smaller · 85 dpi','Detailed · 150 dpi']):''}
 <div class="row wrap">${btn(pdfModes[pdfMode]+' & save','runPDF()','primary','download')}${btn('Clear','clearPDF()','plain')}<small id=pdfInfo role=status>Up to 60 MB total · Unlocked PDFs</small></div></section>`
}
function clearPDF(){if(!pdfBusy){pdfs=[];render()}}
function switchPDF(i){if(!pdfBusy){pdfMode=i;pdfs=[];render()}}
function pdfRows(){return pdfs.map((x,i)=>`<div class=task><span class="pill soft">${i+1}</span><div class=grow><b>${esc(x.file.name)}</b><small>${x.count} pages · ${sizeLabel(x.file.size)}</small></div>${i?btn('Move up','movePDF('+i+')','plain'):''}${icon('Remove PDF','x','movePDF('+i+',true)')}</div>`).join('')}
function movePDF(i,remove){if(pdfBusy)return;const [x]=pdfs.splice(i,1);if(!remove)pdfs.splice(i-1,0,x);$('pdfRows').innerHTML=pdfRows()}
function pdfStatus(s){if($('pdfInfo'))$('pdfInfo').textContent=s;else toast(s)}
async function pickPDF(files){
 if(pdfBusy||!files.length)return
 pdfBusy=true
 try{
 let next=pdfMode?[]:[...pdfs]
 if([...next.map(x=>x.file),...files].reduce((n,f)=>n+f.size,0)>60*1024*1024)throw Error('Limit the selection to 60 MB.')
 for(const file of files){
 const pdf=await PDFLib.PDFDocument.load(await file.arrayBuffer())
 next.push({file,count:pdf.getPageCount()})
 }
 pdfs=next;if($('pdfRows'))$('pdfRows').innerHTML=pdfRows();pdfStatus('Ready')
 }catch(e){pdfStatus('Check the file is an unlocked PDF within 60 MB.')}
 finally{pdfBusy=false;if($('pdfFiles'))$('pdfFiles').value=''}
}
function pagesFor(s,n){
 if(!s.trim())return Array.from({length:n},(_,i)=>i)
 let set=new Set()
 for(let z of s.split(',')){
 let m=z.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
 if(!m||+m[1]<1||+m[1]>n||m[2]&&(+m[2]<+m[1]||+m[2]>n))throw Error('Enter pages within the document, such as 1-3, 5.')
 for(let i=+m[1];i<=+(m[2]||m[1]);i++)set.add(i-1)
 }
 return [...set]
}
async function runPDF(){
 if(pdfBusy)return
 if(pdfs.length<(pdfMode?1:2))return pdfStatus(pdfMode?'Select one PDF first.':'Select at least two PDFs.')
 pdfBusy=true
 const mode=pdfMode,files=pdfs.slice(),separate=$('splitStyle')?.selectedIndex===1,angle=+$('angle')?.value,dpi=[120,85,150][$('quality')?.selectedIndex]
 try{
 const {PDFDocument,degrees}=PDFLib
 const indices=pagesFor($('range')?.value||'',files[0].count)
 pdfStatus('Preparing output…')
 let out=await PDFDocument.create(),name=pdfModes[mode],total=files.reduce((n,p)=>n+p.file.size,0)
 if(mode===3){
 const lib=await import('./assets/pdf.min.mjs')
 lib.GlobalWorkerOptions.workerSrc=new URL('assets/pdf.worker.min.mjs',location.href).href
 let doc=await lib.getDocument({data:await files[0].file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise
 try{
 for(let i=1;i<=doc.numPages;i++){
 pdfStatus('Compressing page '+i+' of '+doc.numPages)
 let pg=await doc.getPage(i),v=pg.getViewport({scale:1}),scaled=pg.getViewport({scale:Math.min(dpi/72,3200/Math.max(v.width,v.height))})
 const c=document.createElement('canvas');c.width=Math.ceil(scaled.width);c.height=Math.ceil(scaled.height)
 await pg.render({canvasContext:c.getContext('2d'),viewport:scaled}).promise
 let jpg=await out.embedJpg(c.toDataURL('image/jpeg',.68));out.addPage([v.width,v.height]).drawImage(jpg,{x:0,y:0,width:v.width,height:v.height})
 c.width=0;pg.cleanup()
 }
 }finally{await doc.destroy()}
 }else{
 for(let item of files){
 const doc=await PDFDocument.load(await item.file.arrayBuffer())
 if(mode===2){out=doc;for(let i of indices){let pg=out.getPage(i);pg.setRotation(degrees((pg.getRotation().angle+angle)%360))}}
 else if(mode===1&&separate){
 let parts=Object.create(null)
 for(let i of indices){let one=await PDFDocument.create();one.addPage((await one.copyPages(doc,[i]))[0]);parts['Page-'+(i+1)+'.pdf']=await one.save()}
 deliver('PocketDesk-Pages.zip',fflate.zipSync(parts,{level:0}),'application/zip');pdfStatus(indices.length+' pages exported');return
 }else for(let p of await out.copyPages(doc,mode===0?doc.getPageIndices():indices))out.addPage(p)
 }
 }
 const bytes=await out.save()
 if(mode===3&&bytes.length>=total){pdfStatus('The original is smaller. Try a lower quality setting.');return}
 deliver('PocketDesk-'+name+'.pdf',bytes,'application/pdf')
 pdfStatus(out.getPageCount()+' pages · '+sizeLabel(total)+' → '+sizeLabel(bytes.length))
 }catch(e){pdfStatus(e.message?.startsWith('Enter pages')?e.message:'Could not process this PDF. Try a smaller unlocked document.');console.warn(e)}
 finally{pdfBusy=false}
}
// Screenshot recognition
let shot=null,ocrText='',ocrProgress='',working=false,ocrLang=0,ocrLayout=0,ocrTone=0,area7=null,ocrVersion=0
function capture(){
 const choices=(label,id,items,i,key)=>select(label,id,items,items[i]).replace('<select ',`<select onchange="${key}=this.selectedIndex" `)
 return pageHeading(receiptMode?tr('Scan receipt','مسح الإيصال'):'Screenshot OCR',tr('Snip with Win + Shift + S or Print Screen. Return here and press Ctrl + V.','التقط الشاشة ثم عد والصق باستخدام Ctrl + V.'),
 window.desktopTool?btn(tr('Open Snipping Tool','فتح أداة القص'),'snip7()','','capture'):'')+
 `<div class="grid half mt"><section class=stack>
 <div class="row wrap">${btn(tr('Paste screenshot','لصق لقطة الشاشة'),'paste7()','','clipsPage')}<label class=drop>Choose screenshot<input type=file accept="image/png,image/jpeg,image/webp" onchange="setShot(this.files[0])"></label></div>
 <div id=ocrDrop ondragover="event.preventDefault()" ondrop="event.preventDefault();setShot(event.dataTransfer.files[0])">${shot?`<div id=ocrBox><img draggable=false id=ocrPreview alt="Screenshot preview" src="${shot}" onpointerdown="crop7(event)"><div id=selection7></div></div>`:`<div class=empty7>${ic('capture')}${tr('Drop an image here or paste a snip','أفلت صورة هنا أو الصق لقطة')}</div>`}</div>
 ${shot?`<div class="between wrap"><small>${tr('Drag over the text to read just that area.','اسحب لتحديد الجزء المطلوب.')}</small>${btn(tr('Full image','الصورة كاملة'),'area7=null;drawArea7()','plain')}</div>`:''}
 ${choices('Text language','lang',['English','Arabic','English + Arabic'],ocrLang,'ocrLang')}
 <div class="row times6">${choices(tr('Layout','التنسيق'),'layout7',tr(['Automatic','Text block','Single line','Scattered text'],['تلقائي','فقرة','سطر واحد','نص متفرق']),ocrLayout,'ocrLayout')}${choices(tr('Image','الصورة'),'tone7',tr(['Auto enhance','Original','Dark background','High contrast'],['تحسين تلقائي','الأصل','خلفية داكنة','تباين مرتفع']),ocrTone,'ocrTone')}</div>
 <div class="row wrap">${btn('Read text','readImage()','primary','capture')}${btn('Reset','clearImage()','plain')}</div></section>
 <section class=stack><div class="between wrap"><h2>Extracted text</h2>${btn(tr('Review expense','مراجعة المصروف'),'reviewReceipt10()','soft','wallet')}</div><p id=ocrStatus role=status class=feedback7>${esc(ocrProgress||tr('Choose the text language before reading.','اختر لغة النص قبل القراءة.'))}</p><textarea id=ocrResult dir=auto rows=14 oninput="ocrText=this.value" placeholder="Text will appear here…">${esc(ocrText)}</textarea><div class="row wrap">${btn('Copy','copy(ocrText)','primary','copy')}${btn(tr('Create task','إنشاء مهمة'),'ocrTask9()','','tasks')}${btn('Save note','ocrNote()')}${btn('To Excel',"sheet.a=ocrText;mode=0;go('table')")}</div></section></div>`
}
async function snip7(){
 try{if(await window.desktopTool(bridgeKey,'snip','',''))throw Error();ocrInfo(tr('Select the area, then return and press Ctrl + V.','حدّد المنطقة ثم عد والصق باستخدام Ctrl + V.'))}
 catch{ocrInfo(tr('Press Win + Shift + S to snip, then Ctrl + V.','التقط الشاشة باستخدام Win + Shift + S ثم الصقها.'))}
}
async function paste7(){
 let ticket=ocrVersion
 try{
 for(const item of await navigator.clipboard.read()){
 const type=item.types.find(t=>['image/png','image/jpeg','image/webp'].includes(t))
 if(type){const blob=await item.getType(type);if(ticket===ocrVersion&&page==='capture')setShot(blob);return}
 }
 throw Error()
 }catch{ocrInfo(tr('No image available. Copy a snip and press Ctrl + V here, or choose a saved screenshot.','انسخ لقطة ثم اضغط Ctrl + V هنا أو اختر صورة محفوظة.'))}
}
function ocrNote(){if(!ocrText.trim())return toast('Read an image first');editNote();$('title').value='Screenshot · '+day();$('bodyText').value=ocrText}
function clearImage(){
 ++ocrVersion;working=false
 if(shot)URL.revokeObjectURL(shot)
 shot=null;area7=null;ocrText='';ocrProgress='';render()
}
function setShot(f){
 if(!f)return
 if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>15000000)return ocrInfo(tr('Choose a PNG, JPEG or WebP under 15 MB.','اختر صورة بحجم أقل من ١٥ ميغابايت.'))
 ++ocrVersion;working=false
 if(shot)URL.revokeObjectURL(shot)
 shot=URL.createObjectURL(f);area7=null;ocrText='';ocrProgress=tr('Ready. Drag to select text or read the full image.','جاهز. حدّد النص أو اقرأ الصورة كاملة.');render()
}
document.addEventListener('paste',e=>{
 if(page!=='capture'||$('modal').open||!e.clipboardData)return
 const f=[...e.clipboardData.files].find(x=>x.type.startsWith('image/'))||[...e.clipboardData.items].find(x=>x.type.startsWith('image/'))?.getAsFile()
 if(f){e.preventDefault();setShot(f)}
})
function drawArea7(){
 const d=$('selection7')
 if(!d)return
 d.hidden=!area7
 if(area7)Object.assign(d.style,{left:100*area7.x+'%',top:100*area7.y+'%',width:100*area7.w+'%',height:100*area7.h+'%'})
}
function crop7(e){
 if(working)return
 const img=e.currentTarget,r=img.getBoundingClientRect(),bound=x=>Math.max(0,Math.min(1,x))
 const x=bound((e.clientX-r.left)/r.width),y=bound((e.clientY-r.top)/r.height)
 img.setPointerCapture(e.pointerId)
 img.onpointermove=ev=>{
 let a=bound((ev.clientX-r.left)/r.width),b=bound((ev.clientY-r.top)/r.height)
 area7={x:Math.min(x,a),y:Math.min(y,b),w:Math.abs(a-x),h:Math.abs(b-y)}
 drawArea7()
 }
 img.onlostpointercapture=()=>{img.onpointermove=null;if(area7&&(area7.w*r.width<5||area7.h*r.height<5))area7=null;drawArea7()}
}
function prepare7(img,tone,region){
 const {x,y,w,h}=region||{x:0,y:0,w:1,h:1}
 const W=img.naturalWidth,H=img.naturalHeight,sw=W*w,sh=H*h
 const scale=Math.min(tone===1?1:3,Math.sqrt(9000000/(sw*sh)),6000/Math.max(sw,sh))
 let c=document.createElement('canvas'),p=24
 c.width=Math.round(sw*scale)+2*p;c.height=Math.round(sh*scale)+2*p
 let ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,x*W,y*H,sw,sh,p,p,c.width-2*p,c.height-2*p)
 if(tone===1)return c
 const pixels=ctx.getImageData(p,p,c.width-2*p,c.height-2*p),a=pixels.data,hist=new Uint32Array(256)
 for(let i=0;i<a.length;i+=4){
 let g=(77*a[i]+150*a[i+1]+29*a[i+2])>>8
 a[i]=g;hist[g]++
 }
 function percentile(q){let sum=0;for(let i=0;i<256;i++)if((sum+=hist[i])>=q*a.length/4)return i;return 255}
 const low=percentile(.008),high=percentile(.992),invert=tone===2||percentile(.5)<116
 for(let i=0;i<a.length;i+=4){
 let g=high-low>=20?(a[i]-low)*255/(high-low):a[i]
 if(invert)g=255-g
 a[i]=a[i+1]=a[i+2]=tone===3?(g>150?255:0):g
 }
 ctx.putImageData(pixels,p,p);return c
}
function ocrInfo(s){ocrProgress=s;if($('ocrStatus'))$('ocrStatus').textContent=s}
// Check Arabic word boundaries against separate reads of a single line.
async function verifySpacing7(canvas,data,pass,active){
 if(!data.text.trim()||!/^[\s\u0600-\u06ff]+$/.test(data.text))return
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d')
 if(w*h>2400000)return
 const px=ctx.getImageData(0,0,w,h).data
 let min=h,max=-1,runs=[],gap=0,seen=false
 for(let x=0;x<w;x++){
 let ink=false
 for(let y=0;y<h;y++)if(px[4*(y*w+x)]<145){ink=true;min=Math.min(y,min);max=Math.max(y,max)}
 if(!ink)gap++
 else{if(gap&&seen)runs.push([x,gap]);seen=true;gap=0}
 }
 const height=max-min+1
 if(height<10)return
 const cuts=runs.filter(([,gap])=>gap>=height*.29).map(([x,gap])=>Math.floor(x-gap/2))
 if(!cuts.length||cuts.length>7||cuts.length<data.text.trim().split(/\s+/).length)return
 let left=0,words=[]
 for(const right of [...cuts,w]){
 if(!active())return
 const part=document.createElement('canvas')
 part.width=right-left+40;part.height=h
 const ctx=part.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,part.width,h)
 ctx.drawImage(canvas,left,0,right-left,h,20,0,right-left,h)
 let item=await pass(part,7)
 if(!item.text.trim())return
 words.unshift(item.text.trim());left=right
 }
 const candidate=words.join(' ')
 if(candidate.replace(/\s/g,'')===data.text.replace(/\s/g,'')){data.text=candidate;return}
 // Only add a space when both adjacent words match the full-line text exactly.
 for(let i=1;i<words.length;i++){
 const a=words[i-1],b=words[i]
 if(a.length<2||b.length<2)continue
 data.text=data.text.split(/(\s+)/).map(t=>t===a+b?a+' '+b:t).join('')
 }
}
async function readImage(){
 if(working)return
 if(!shot)return ocrInfo(tr('Choose or paste an image first.','اختر صورة أولاً.'))
 const ticket=++ocrVersion,active=()=>ticket===ocrVersion,lang=['eng','ara','eng+ara'][ocrLang],layout=ocrLayout,tone=ocrTone,region=area7
 let worker;working=true
 ocrInfo(tr('Preparing image…','جارٍ تجهيز الصورة…'))
 try{
 let img=$('ocrPreview');await img.decode();if(!active())return
 if(img.naturalWidth*img.naturalHeight>16000000)throw Error()
 const root=new URL('assets/',location.href).href
 worker=await Tesseract.createWorker(lang,1,{workerPath:root+'worker.min.js',workerBlobURL:false,corePath:root+'tesseract-core-lstm.wasm.js',langPath:root.slice(0,-1),cacheMethod:'none',logger:x=>{if(active())ocrInfo(x.status+' · '+Math.round(100*(x.progress||0))+'%')}})
 if(!active())return
 const c=prepare7(img,tone,region)
 async function pass(canvas,mode){
 await worker.setParameters({tessedit_pageseg_mode:String(mode),preserve_interword_spaces:'1',user_defined_dpi:'300'})
 return (await worker.recognize(canvas)).data
 }
 const mode=layout?[3,6,7,11][layout]:(c.width>6*c.height?7:3)
 let data=await pass(c,mode)
 if(mode===7&&lang==='ara'&&tone!==1)await verifySpacing7(c,data,pass,active)
 if(active()&&!layout&&(!data.text.trim()||data.confidence<80)){
 let alt=await pass(c,6)
 if(alt.text.trim()&&(!data.text.trim()||alt.confidence>data.confidence))data=alt
 }
 if(!active())return
 ocrText=data.text.trim()
 if($('ocrResult'))$('ocrResult').value=ocrText
 if(receiptMode&&ocrText&&page==='capture'&&!locked10&&!$('modal').open)reviewReceipt10()
 ocrInfo(ocrText?tr('OCR confidence '+data.confidence+'% · Check names and numbers.','ثقة القراءة '+data.confidence+'٪ · راجع الأسماء والأرقام.'):tr('No text found. Select a smaller area or try Text block.','لم يظهر نص. جرّب تحديد منطقة أصغر.'))
 }catch(e){if(active())ocrInfo(tr('Could not read the image. Try a smaller screenshot under 16 megapixels.','تعذرت القراءة. جرّب لقطة أصغر من ١٦ ميغابكسل.'))}
 finally{if(active())working=false;if(worker)worker.terminate()}
}
// File plans are previews. Only selected copies are placed in the archive.
let batch=[],filesMode=0,packing=false
function fileDesk(){
 return pageHeading('Batch File Renamer','Preview first. Download a ZIP of renamed or sorted copies and keep the originals.')+tabs(['Batch renamer','File organizer'],filesMode,'switchFiles')+
 banner('fileDesk',filesMode?'Group related files':'Give a batch consistent names',filesMode?'Sort by file type, extension or the month a file was last modified.':'Use a prefix, sequence and optional original name. File extensions stay intact.')+
 `<section class="stack mt"><label class=drop>Choose multiple files<input type=file multiple onchange="selectFiles(this.files)"></label><div id=planOptions class="row wrap" oninput="drawPlan()">${filesMode?select('Group by','groupFiles',['File type','Modified month','Extension']):field('Prefix','prefixFiles','Delivery-','text','maxlength=60')+field('Start at','numberFiles',1,'number','min=0 max=999999')+select('Digits','digitsFiles',['2','3','4','5'],'3')+select('Original name','keepName',['Replace','Append'])}</div>
 <div class="between wrap"><p class=muted id=batchInfo></p><div class=row>${btn('Clear','selectFiles([])','plain')}${btn('Download ZIP','pack()','primary','download')}</div></div>
 <div class=previewList id=planRows></div></section>`
}
function switchFiles(i){if(!packing){filesMode=i;render()}}
function selectFiles(f){if(packing)return;if(f.length>500||Array.from(f).reduce((n,x)=>n+x.size,0)>125000000){toast('Choose up to 500 files and 125 MB total.');return}batch=Array.from(f);document.querySelector('main input[type=file]').value='';drawPlan()}
function safeName(s){
 let name=s.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/g,'').trim()||'untitled'
 return /^(con|aux|prn|nul|com\d|lpt\d|__proto__|constructor|prototype)(\.|$)/i.test(name)?'_'+name:name
}
function filePlan(){
 const used=new Set(),start=Number($('numberFiles')?.value)
 if(!filesMode&&(!$('numberFiles').value||!Number.isInteger(start)||start<0||start>999999))throw Error('Enter a starting number from 0 to 999999.')
 return batch.map((f,i)=>{
 let cut=f.name.lastIndexOf('.'),ext=cut>0?safeName(f.name.slice(cut)):'';if(ext==='untitled')ext=''
 let stem=safeName(cut>0?f.name.slice(0,cut):f.name),folder=''
 if(filesMode){
 let type=ext.slice(1).toLowerCase()
 let groups={Images:'png jpg jpeg gif tif tiff bmp webp heic',Documents:'pdf txt doc docx rtf odt ppt pptx',Spreadsheets:'xls xlsx csv tsv ods',Media:'mp4 mp3 wav mov mkv avi',Archives:'zip rar 7z gz'}
 let group=Object.keys(groups).find(k=>groups[k].split(' ').includes(type))||'Other'
 folder=safeName([group,day(new Date(f.lastModified)).slice(0,7),type||'No extension'][$('groupFiles').selectedIndex])+'/'
 }else stem=safeName($('prefixFiles').value+String(start+i).padStart(+$('digitsFiles').value,'0')+($('keepName').selectedIndex?'-'+stem:''))
 stem=stem.slice(0,150);if(ext.length>35)throw Error('Choose files with shorter extensions.')
 let path=folder+stem+ext,n=2
 while(used.has(path.toLowerCase()))path=folder+stem+' ('+(n++)+')'+ext
 used.add(path.toLowerCase());return {f,path}
 })
}
function drawPlan(){
 try{const plan=filePlan()
 $('batchInfo').textContent=plan.length+' files · '+sizeLabel(batch.reduce((n,f)=>n+f.size,0))
 $('planRows').innerHTML=plan.length?'<div><b>Original</b><b>New path</b></div>'+plan.map(({f,path})=>'<div><span>'+esc(f.name)+'</span><b>'+esc(path)+'</b></div>').join(''):tip('Choose files to see a preview here.')}
 catch(e){$('batchInfo').textContent=e.message;$('planRows').innerHTML=''}
}
async function pack(){
 if(!batch.length)return toast('Choose files first')
 if(packing)return
 packing=true
 try{const plan=filePlan(),data=Object.create(null)
 for(let {f,path} of plan){data[path]=new Uint8Array(await f.arrayBuffer());if($('batchInfo'))$('batchInfo').textContent='Preparing '+Object.keys(data).length+' of '+plan.length}
 deliver('PocketDesk-Files.zip',fflate.zipSync(data,{level:0}),'application/zip');toast('ZIP prepared · Your originals are unchanged')
 }catch(e){toast(e.message)}finally{packing=false;if($('planRows'))drawPlan()}
}
// Preferences only. Work data is never passed to the cloud preferences callback.
const prefData=()=>({days:workWeek(),dash:dashboardPrefs(db.dash),name:db.name,start:db.start,end:db.end,dark:!!db.dark,lang:db.lang==="ar"?"ar":"en"})
let cloudPath='',cloudStatus=''
function cloudCard(){
 return `<section class="stack cloudBox"><div class="row"><span class="square green">${ic('cloud')}</span><h2>Settings backup</h2></div><p>Save your display name, working hours, language and theme. Tasks, notes, clips and shortcut text stay out of this backup.</p>
 ${cloudPath?`<div class=subtle style="overflow-wrap:anywhere">${esc(cloudPath)}\\preferences.json</div><div class="row wrap">${btn(tr('Save settings only','حفظ الإعدادات فقط'),"syncPrefs('save')",'primary','cloud')}${btn('Restore from OneDrive',"syncPrefs('read')")}</div><small>The OneDrive desktop client handles cloud upload. Save again after making changes.</small>`:'<p class=muted>To use any cloud folder, download your settings and place the JSON file in OneDrive or Google Drive. Restart the Windows app after setting up OneDrive to detect it.</p>'}
 <p id=cloudStatus role=status>${esc(cloudStatus)}</p><div>${btn('Download settings',"deliver('PocketDesk-settings.json',JSON.stringify(prefData(),null,2),'application/json')",'','download')}</div>
 <label>Import settings file<input type=file accept=".json" onchange="loadPrefs(this.files[0])"></label></section>`
}
async function detectCloud(){
 if(!window.syncPreferences)return
 cloudPath=await window.syncPreferences(bridgeKey,'path','')
 if(page==='settings'&&$('cloudMount'))$('cloudMount').innerHTML=cloudCard()
}
function prefNotice(s){cloudStatus=s;if($('cloudStatus'))$('cloudStatus').textContent=s;toast(s)}
function applyPrefs(raw){
 let p=JSON.parse(raw)
 if(typeof p.name!=='string'||!p.name.trim()||p.name.length>45||typeof p.dark!=='boolean'||![p.start,p.end].every(x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x))||p.start===p.end)throw Error()
 if(!confirm('Apply preferences for '+p.name+' ('+p.start+' – '+p.end+')? Your work data will stay intact.'))return
 if(validDays(p.days))db.days=p.days;if(p.dash)db.dash=dashboardPrefs(p.dash);Object.assign(db,{name:p.name,start:p.start,end:p.end,dark:p.dark,lang:p.lang==="ar"?"ar":"en"});persist();render();prefNotice('Settings restored')
}
async function loadPrefs(f){if(!f)return;try{applyPrefs(await f.text())}catch{prefNotice('Invalid settings file')}}
async function syncPrefs(action){
 if(action==='save'&&!confirm('Replace preferences.json in the displayed OneDrive folder using the last saved preferences?'))return
 try{
 let r=await window.syncPreferences(bridgeKey,action,action==='save'?JSON.stringify(prefData()):'')
 if(action==='read'&&r.startsWith('{'))applyPrefs(r)
 else prefNotice(r==='OK'?'Written to your OneDrive folder. Check OneDrive for sync status.':r)
 }catch{prefNotice('Unable to access settings. Check the OneDrive folder.')}
}
async function desktop(action,id){
 let n=db.notes.find(x=>x.id===id)
 if(window.desktopTool){
 const e=await window.desktopTool(bridgeKey,action,action==='mini'&&ar()?'ar':(n?.title||''),n?.body.replace(/\r?\n/g,'\r\n')||'')
 if(e)toast(e);return
 }
 if(action==='tray')return toast('Tray controls require the Windows app.')
 let panel=document.createElement('div');panel.className='floatDemo'
 panel.innerHTML='<div class=between><b>'+esc(n?.title||'Mini Pocket Desk ITools')+'</b>'+icon('Close panel','x',"this.closest('.floatDemo').remove()")+'</div>'+(n?'<p style="white-space:pre-wrap">'+esc(n.body)+'</p>':`<div class="row wrap">${btn('Search','openPalette()')}${btn('Task','editTask()')}${btn('OCR',"go('capture')")}${btn('Clips',"go('clipsPage')")}${btn('PDF',"go('docs')")}</div>`)
 document.body.append(panel)
 const handle=panel.firstElementChild
 handle.onpointerdown=e=>{if(e.target.closest('button'))return;let x=e.clientX-panel.offsetLeft,y=e.clientY-panel.offsetTop;handle.setPointerCapture(e.pointerId);handle.onpointermove=a=>{panel.style.left=Math.max(0,a.clientX-x)+'px';panel.style.top=Math.max(0,a.clientY-y)+'px'}};handle.onlostpointercapture=()=>handle.onpointermove=null
}
