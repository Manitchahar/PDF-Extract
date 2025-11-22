// Declare external libraries loaded via CDN
declare global {
  interface Window {
    pdfjsLib: any;
    PDFLib: any;
    JSZip: any;
    saveAs: any;
  }
}

export enum AppMode {
  SPLIT = 'SPLIT',
  EXTRACT = 'EXTRACT'
}

export interface ProcessedFile {
  name: string;
  data: Blob | string;
  type: 'pdf' | 'zip' | 'text' | 'image';
}

export interface LogMessage {
  id: string;
  text: string;
  type: 'info' | 'success' | 'error';
}