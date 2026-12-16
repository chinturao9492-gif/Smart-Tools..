/* Smart Tools — browser-side PDF and image utilities */
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const modal = $('#toolModal'), fields = $('#toolFields'), status = $('#status');
  if (!modal || !fields || !status) { console.error('Smart Tools: required modal elements are missing. Check index.html.'); return; }
  let activeTool = '', selectedFiles = [];
  const toolInfo = {
    'pdf-compress':['PDF Compressor','Re-save a PDF to remove some unnecessary structure. This is a lossless re-save, not a guaranteed size reduction.'],
    'pdf-merge':['PDF Merger','Choose two or more PDF files and combine them in the order selected.'],
    'pdf-split':['PDF Splitter','Extract a page range or selected pages into a new PDF.'],
    'image-pdf':['Image to PDF','Convert one or more JPG, PNG or WebP images into a PDF.'],
    'pdf-word':['PDF to Word','Extract selectable text from a PDF and create an editable DOCX. Scanned pages need OCR and are not recognized by this basic version.'],
    'pdf-jpg':['PDF to JPG','Render each PDF page as a JPG image and download them together as a ZIP.'],
    'bg-remove':['AI Background Remover','AI background removal requires a third-party AI service and an API key. This starter website does not send your photo to an unknown service.'],
    'image-resize':['Image Resizer','Resize an image by exact pixel dimensions.'],
    'image-compress':['Image Compressor','Compress an image and choose the output quality and format.'],
    'passport':['Passport Photo Maker','Create a passport-style crop using a preset canvas size. Check the required dimensions for your application.'],
    'signature':['Signature Resizer','Resize a signature image and export it with a chosen maximum file size target.'],
    'jpg-png':['JPG to PNG','Convert JPG images into PNG format.'],
    'png-jpg':['PNG to JPG','Convert PNG images into JPG format. Transparent areas become white.'],
    'webp-convert':['WebP Converter','Convert an image to WebP, JPG or PNG.']
  };
  const setStatus = (msg, error=false) => { status.textContent=msg; status.classList.toggle('error',error); };
  const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function openTool(id){
    activeTool=id; selectedFiles=[]; const [title,desc]=toolInfo[id];
    $('#modalTitle').textContent=title; $('#modalDescription').textContent=desc; setStatus('');
    fields.innerHTML = formFor(id);
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
    const input=$('#fileInput'); if(input) input.addEventListener('change',()=>{selectedFiles=[...input.files]; updateFileLabel();});
    const drop=$('.dropzone'); if(drop){drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag')});drop.addEventListener('dragleave',()=>drop.classList.remove('drag'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');const inp=$('#fileInput');const dt=new DataTransfer();[...e.dataTransfer.files].forEach(f=>dt.items.add(f));inp.files=dt.files;selectedFiles=[...inp.files];updateFileLabel();});}
    $('#runTool').textContent = id==='bg-remove'?'About this tool':'Process file →';
  }
  function upload(accept,multiple=false){return `<label class="dropzone"><input id="fileInput" type="file" accept="${accept}" ${multiple?'multiple':''}><span class="upload-symbol">↑</span><strong id="fileLabel">Click to choose ${multiple?'files':'a file'} or drag it here</strong><small>Accepted: ${accept.replaceAll(',',' · ')}</small></label>`}
  function numberField(id,label,value,min=1,max=10000){return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" value="${value}" min="${min}" max="${max}"></div>`}
  function formFor(id){
    if(id.startsWith('pdf-') && id!=='pdf-word' && id!=='pdf-jpg' && id!=='pdf-split' && id!=='pdf-compress') return upload('.pdf',true);
    switch(id){
      case 'pdf-compress': return upload('.pdf')+'<p class="field-note">Note: PDF re-saving may reduce or increase file size depending on the source document. It does not aggressively recompress embedded images.</p>';
      case 'pdf-merge': return upload('.pdf',true);
      case 'pdf-split': return upload('.pdf')+`<div class="field"><label for="pages">Pages to extract (example: 1,3-5)</label><input id="pages" type="text" placeholder="1,3-5"></div>`;
      case 'image-pdf': return upload('image/jpeg,image/png,image/webp',true)+`<div class="field"><label for="pageSize">Page size</label><select id="pageSize"><option value="a4">A4</option><option value="letter">Letter</option><option value="fit">Fit image</option></select></div>`;
      case 'pdf-word': return upload('.pdf');
      case 'pdf-jpg': return upload('.pdf')+numberField('scale','Render scale (1–3)',1.5,1,3);
      case 'bg-remove': return `<div class="field-note">To enable this feature, connect a trusted background-removal API and keep its secret key on a backend server. Never put a private API key in this public JavaScript file.</div>`;
      case 'image-resize': return upload('image/*')+`<div class="field-row">${numberField('width','Width (px)',800,1,10000)}${numberField('height','Height (px)',800,1,10000)}</div><div class="field"><label><input type="checkbox" id="keepRatio" checked> Keep aspect ratio</label></div>`;
      case 'image-compress': return upload('image/*')+numberField('quality','Quality (1–100)',75,1,100)+formatSelect(['image/jpeg','image/webp','image/png']);
      case 'passport': return upload('image/*')+`<div class="field"><label for="preset">Photo preset</label><select id="preset"><option value="413,531">35 × 45 mm (approx. 300 DPI)</option><option value="600,600">Square 2 × 2 inch (300 DPI)</option><option value="354,472">30 × 40 mm (approx. 300 DPI)</option></select></div><p class="field-note">This creates a centered crop, not an official compliance guarantee.</p>`;
      case 'signature': return upload('image/*')+`<div class="field-row">${numberField('width','Width (px)',300,1,5000)}${numberField('height','Height (px)',100,1,5000)}</div>`+numberField('maxKB','Target maximum (KB)',50,1,5000);
      case 'jpg-png': return upload('image/jpeg');
      case 'png-jpg': return upload('image/png')+numberField('quality','JPG quality (1–100)',90,1,100);
      case 'webp-convert': return upload('image/*')+formatSelect(['image/webp','image/jpeg','image/png']);
    }
    return upload('*/*');
  }
  function formatSelect(opts){return `<div class="field"><label for="outFormat">Output format</label><select id="outFormat">${opts.map(x=>`<option value="${x}">${x.split('/')[1].toUpperCase()}</option>`).join('')}</select></div>`}
  function updateFileLabel(){const el=$('#fileLabel');if(el)el.textContent=selectedFiles.length?selectedFiles.map(f=>f.name).join(', '):'Click to choose files or drag it here';}
  function close(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
  function safeName(file,ext){return (file.name.replace(/\.[^.]+$/,'').replace(/[^\w-]+/g,'_')||'smart-tools')+'.'+ext;}
  function needFiles(){if(!selectedFiles.length)throw Error('Please choose a file first.');}
  async function readBytes(file){return new Uint8Array(await file.arrayBuffer());}
  async function pdfLib(){if(!window.PDFLib)throw Error('PDF library did not load. Check your internet connection and reload the page.');return PDFLib;}
  async function run(){
    if(activeTool==='bg-remove'){setStatus('AI Background Remover is not connected yet. It needs a secure server-side API integration.',true);return;}
    try{
      $('#runTool').disabled=true;setStatus('Processing…');
      if(activeTool.startsWith('pdf-')) await runPdf();
      else await runImage();
    }catch(e){console.error(e);setStatus(e.message||'Something went wrong. Please try another file.',true);}
    finally{$('#runTool').disabled=false;}
  }
  async function runPdf(){
    needFiles();const lib=await pdfLib();
    if(activeTool==='pdf-compress'){
      const doc=await lib.PDFDocument.load(await readBytes(selectedFiles[0]));
      const bytes=await doc.save({useObjectStreams:true});download(new Blob([bytes],{type:'application/pdf'}),safeName(selectedFiles[0],'pdf'));setStatus(`Done. Original ${(selectedFiles[0].size/1024).toFixed(1)} KB → output ${(bytes.length/1024).toFixed(1)} KB. This re-save may not shrink every PDF.`);
    }else if(activeTool==='pdf-merge'){
      if(selectedFiles.length<2)throw Error('Select at least two PDF files.');
      const merged=await lib.PDFDocument.create();
      for(const f of selectedFiles){const src=await lib.PDFDocument.load(await readBytes(f));const pages=await merged.copyPages(src,src.getPageIndices());pages.forEach(p=>merged.addPage(p));}
      download(new Blob([await merged.save()],{type:'application/pdf'}),'smart-tools-merged.pdf');setStatus('Merged '+selectedFiles.length+' PDF files successfully.');
    }else if(activeTool==='pdf-split'){
      const input=$('#pages').value.trim();if(!input)throw Error('Enter page numbers or ranges, for example 1,3-5.');
      const src=await lib.PDFDocument.load(await readBytes(selectedFiles[0]));const total=src.getPageCount(),indexes=new Set();
      input.split(',').forEach(part=>{const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('Invalid page range. Example: 1,3-5');let a=+m[1],b=+(m[2]||m[1]);if(a>b)[a,b]=[b,a];if(a<1||b>total)throw Error(`Page numbers must be between 1 and ${total}.`);for(let n=a;n<=b;n++)indexes.add(n-1);});
      const out=await lib.PDFDocument.create(),pages=await out.copyPages(src,[...indexes].sort((a,b)=>a-b));pages.forEach(p=>out.addPage(p));download(new Blob([await out.save()],{type:'application/pdf'}),'smart-tools-extracted-pages.pdf');setStatus(`Extracted ${pages.length} page(s).`);
    }else if(activeTool==='image-pdf'){
      const doc=await lib.PDFDocument.create(),size=$('#pageSize').value;
      for(const f of selectedFiles){const data=await readBytes(f);let img;if(f.type==='image/png')img=await doc.embedPng(data);else if(f.type==='image/jpeg')img=await doc.embedJpg(data);else{const converted=await imageBlob(f,'image/jpeg',.95);img=await doc.embedJpg(await readBytes(converted));}
        let w,h;if(size==='a4'){w=595.28;h=841.89}else if(size==='letter'){w=612;h=792}else{w=img.width;h=img.height}
        const page=doc.addPage([w,h]),scale=Math.min(w/img.width,h/img.height),iw=img.width*scale,ih=img.height*scale;page.drawImage(img,{x:(w-iw)/2,y:(h-ih)/2,width:iw,height:ih});
      }
      download(new Blob([await doc.save()],{type:'application/pdf'}),'images-to-pdf.pdf');setStatus(`Created a PDF with ${selectedFiles.length} image(s).`);
    }else if(activeTool==='pdf-word'){
      if(!window.pdfjsLib||!window.docx)throw Error('PDF text or DOCX library did not load.');
      pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf=await pdfjsLib.getDocument({data:await readBytes(selectedFiles[0])}).promise,paras=[];
      for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i),content=await page.getTextContent();paras.push(new docx.Paragraph({text:content.items.map(x=>x.str).join(' ')}));}
      const doc=new docx.Document({sections:[{children:paras}]});const blob=await docx.Packer.toBlob(doc);download(blob,safeName(selectedFiles[0],'docx'));setStatus('DOCX created from selectable text. Layout and images may not match the original PDF.');
    }else if(activeTool==='pdf-jpg'){
      if(!window.pdfjsLib||!window.JSZip)throw Error('PDF rendering library did not load.');
      pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf=await pdfjsLib.getDocument({data:await readBytes(selectedFiles[0])}).promise,zip=new JSZip(),scale=Number($('#scale').value)||1.5;
      for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i),vp=page.getViewport({scale}),canvas=document.createElement('canvas');canvas.width=vp.width;canvas.height=vp.height;await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.9));zip.file(`page-${String(i).padStart(3,'0')}.jpg`,blob);}
      download(await zip.generateAsync({type:'blob'}),safeName(selectedFiles[0],'zip'));setStatus(`Rendered ${pdf.numPages} pages into a ZIP of JPG images.`);
    }
  }
  function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Could not read this image.'))};img.src=url;});}
  function imageBlob(file,type,quality){return new Promise(async(resolve,reject)=>{try{const img=await loadImage(file),c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)}ctx.drawImage(img,0,0);c.toBlob(b=>b?resolve(b):reject(Error('This browser does not support the selected output format.')),type,quality)}catch(e){reject(e)}})}
  async function canvasExport(img,w,h,type='image/png',quality=.92,crop=false){
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
    if(crop){const scale=Math.max(w/img.width,h/img.height),sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h)}
    else ctx.drawImage(img,0,0,w,h);
    return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image export failed.')),type,quality));
  }
  async function runImage(){
    needFiles();const file=selectedFiles[0],img=await loadImage(file);let blob,name;
    if(activeTool==='image-resize'){
      let w=Number($('#width').value),h=Number($('#height').value);if(!w||!h)throw Error('Enter valid width and height.');
      if($('#keepRatio').checked){const r=Math.min(w/img.width,h/img.height);w=Math.round(img.width*r);h=Math.round(img.height*r);}
      blob=await canvasExport(img,w,h,file.type==='image/png'?'image/png':'image/jpeg',.92);name=safeName(file,blob.type.split('/')[1]);
    }else if(activeTool==='image-compress'){
      const q=Number($('#quality').value)/100,type=$('#outFormat').value;blob=await canvasExport(img,img.width,img.height,type,q);name=safeName(file,type.split('/')[1]);
    }else if(activeTool==='passport'){
      const [w,h]=$('#preset').value.split(',').map(Number);blob=await canvasExport(img,w,h,'image/jpeg',.94,true);name='passport-photo.jpg';
    }else if(activeTool==='signature'){
      const w=Number($('#width').value),h=Number($('#height').value),target=Number($('#maxKB').value);if(!w||!h||!target)throw Error('Enter valid dimensions and target size.');
      let q=.92;blob=await canvasExport(img,w,h,'image/jpeg',q);while(blob.size>target*1024&&q>.15){q-=.08;blob=await canvasExport(img,w,h,'image/jpeg',q)}
      name='resized-signature.jpg';setStatus(`Output: ${(blob.size/1024).toFixed(1)} KB. ${blob.size>target*1024?'Target size could not be reached at this resolution.':'Target size reached.'}`);
    }else{
      let type=activeTool==='jpg-png'?'image/png':activeTool==='png-jpg'?'image/jpeg':$('#outFormat').value;
      const q=activeTool==='png-jpg'?Number($('#quality').value)/100:.92;blob=await canvasExport(img,img.width,img.height,type,q);name=safeName(file,type.split('/')[1]);
    }
    download(blob,name);if(activeTool!=='signature')setStatus(`Done. ${(file.size/1024).toFixed(1)} KB → ${(blob.size/1024).toFixed(1)} KB. Download started.`);
  }
  $$('.tool-card').forEach(card=>card.addEventListener('click',()=>openTool(card.dataset.tool)));
  $('#modalClose').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  $('#runTool').addEventListener('click',run);
  $('#resetTool').addEventListener('click',()=>{fields.innerHTML=formFor(activeTool);selectedFiles=[];setStatus('');const input=$('#fileInput');if(input)input.addEventListener('change',()=>{selectedFiles=[...input.files];updateFileLabel()});});
  $('#toolSearch').addEventListener('input',filterTools);
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');filterTools()}));
  function filterTools(){const q=$('#toolSearch').value.toLowerCase(),filter=$('.tab.active').dataset.filter;let shown=0;$$('.tool-card').forEach(c=>{const ok=(filter==='all'||c.dataset.category===filter)&&c.innerText.toLowerCase().includes(q);c.hidden=!ok;if(ok)shown++});$$('.category-block').forEach(b=>{b.hidden=!$(`.tool-card:not([hidden])[data-category="${b.id==='pdf'?'pdf':'image'}"]`)});$('#noResults').hidden=shown!==0;}
  $('#themeToggle').addEventListener('click',()=>document.body.classList.toggle('light'));
  $('#menuToggle').addEventListener('click',()=>$('.nav-links').classList.toggle('show'));
  $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>$('.nav-links').classList.remove('show')));
  $('#year').textContent=new Date().getFullYear();
})();
