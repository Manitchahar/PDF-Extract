import { LogMessage } from '../types';

// Configure worker
const configurePdfJs = () => {
  if (window.pdfjsLib && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  }
};

export const splitPdf = async (
  file: File,
  parts: number,
  onProgress: (percent: number) => void,
  onLog: (msg: string) => void
): Promise<Blob | null> => {
  try {
    onLog(`Loading ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)...`);
    onProgress(5);

    const arrayBuffer = await file.arrayBuffer();
    const { PDFDocument } = window.PDFLib;
    
    const srcDoc = await PDFDocument.load(arrayBuffer);
    const totalPages = srcDoc.getPageCount();
    onLog(`Loaded successfully. Total pages: ${totalPages}`);
    
    if (parts > totalPages) {
      throw new Error(`Cannot split ${totalPages} pages into ${parts} parts.`);
    }

    const pagesPerPart = Math.ceil(totalPages / parts);
    const zip = new window.JSZip();

    onLog(`Splitting into ${parts} parts (~${pagesPerPart} pages each)...`);

    for (let i = 0; i < parts; i++) {
      const start = i * pagesPerPart;
      const end = Math.min(start + pagesPerPart, totalPages);
      
      if (start >= totalPages) break;

      const subDoc = await PDFDocument.create();
      const range = [];
      for(let p = start; p < end; p++) range.push(p);
      
      const copiedPages = await subDoc.copyPages(srcDoc, range);
      copiedPages.forEach((page: any) => subDoc.addPage(page));

      const pdfBytes = await subDoc.save();
      const partNum = i + 1;
      const partName = `${file.name.replace('.pdf', '')}_part_${partNum}.pdf`;
      
      zip.file(partName, pdfBytes);
      
      const progress = 10 + Math.round(((i + 1) / parts) * 80);
      onProgress(progress);
      onLog(`Created Part ${partNum}: Pages ${start + 1} to ${end}`);
    }

    onLog('Generating ZIP file...');
    const content = await zip.generateAsync({ type: "blob" });
    onProgress(100);
    onLog('Done! Ready for download.');
    return content;

  } catch (error: any) {
    console.error(error);
    throw new Error(error.message || "Failed to split PDF");
  }
};

export const extractText = async (
  file: File,
  onProgress: (percent: number) => void,
  onLog: (msg: string) => void
): Promise<string> => {
  configurePdfJs();
  try {
    onLog('Reading file for text extraction...');
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;
    
    let fullText = '';
    
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      
      fullText += `--- Page ${i} ---\n${pageText}\n\n`;
      
      const percent = Math.round((i / totalPages) * 100);
      onProgress(percent);
      if (i % 10 === 0) onLog(`Processed page ${i} of ${totalPages}...`);
    }
    
    onLog('Text extraction complete.');
    return fullText;
  } catch (error: any) {
    console.error(error);
    throw new Error("Failed to extract text. The file might be encrypted or scanned images.");
  }
};

export const extractImages = async (
  file: File,
  onProgress: (percent: number) => void,
  onLog: (msg: string) => void
): Promise<Blob> => {
  configurePdfJs();
  try {
    onLog('Reading file for visual extraction...');
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;
    
    const zip = new window.JSZip();
    const folder = zip.folder("extracted_pages");

    // Limit resolution for 400MB files to avoid crashing browser
    const scale = 1.5; 

    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });
      
      // Create off-screen canvas
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context!,
        viewport: viewport
      }).promise;

      // Convert to blob
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
      
      if (blob) {
        folder!.file(`page_${i.toString().padStart(3, '0')}.jpg`, blob);
      }

      const percent = Math.round((i / totalPages) * 100);
      onProgress(percent);
      if (i % 5 === 0) onLog(`Rendered page ${i} of ${totalPages}...`);
    }

    onLog('Zipping images...');
    const content = await zip.generateAsync({ type: "blob" });
    return content;
  } catch (error: any) {
    console.error(error);
    throw new Error("Failed to render pages.");
  }
};