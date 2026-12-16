/* Smart Tools — browser-side PDF and image utilities */
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const modal = $('#toolModal'), fields = $('#toolFields'), status = $('#status');
  let activeTool = '', selectedFiles = [];

  const toolInfo = {
    'pdf-compress':['PDF Compressor','Re-save a PDF. Size reduction is not guaranteed.'],
    'pdf-merge':['PDF Merger','Combine two or more PDF files.'],
    'pdf-split':['PDF Splitter','Extract selected pages from a PDF.'],
    'image-pdf':['Image to PDF','Convert images into PDF.'],
    'pdf-word':['PDF to Word','Extract selectable PDF text into DOCX.'],
    'pdf-jpg':['PDF to JPG','Convert PDF pages into JPG images.'],
    'bg-remove':['AI Background Remover','This feature requires a secure AI API integration.'],
    'image-resize':['Image Resizer','Resize an image.'],
    'image-compress':['Image Compressor','Compress an image.'],
    'passport':['Passport Photo Maker','Create a passport-style crop.'],
    'signature':['Signature Resizer','Resize a signature image.'],
    'jpg-png':['JPG to PNG','Convert JPG into PNG.'],
    'png-jpg':['PNG to JPG','Convert PNG into JPG.'],
    'webp-convert
