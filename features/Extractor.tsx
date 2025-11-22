import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Copy, Check, Download, AlertTriangle } from 'lucide-react';
import { extractText, extractImages } from '../services/pdfService';

interface ExtractorProps {
  file: File;
  resetFile: () => void;
}

export const Extractor: React.FC<ExtractorProps> = ({ file, resetFile }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'images'>('text');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>('');
  const [extractedText, setExtractedText] = useState<string>('');
  const [extractedImagesBlob, setExtractedImagesBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);

  const handleExtractText = async () => {
    setIsProcessing(true);
    setProgress(0);
    setStatus('Initializing extraction...');
    setExtractedText('');
    
    try {
      const text = await extractText(file, setProgress, setStatus);
      setExtractedText(text);
      setStatus(`Successfully extracted ${text.length} characters.`);
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExtractImages = async () => {
    setIsProcessing(true);
    setProgress(0);
    setStatus('Initializing rendering...');
    setExtractedImagesBlob(null);
    
    try {
      const blob = await extractImages(file, setProgress, setStatus);
      setExtractedImagesBlob(blob);
      setStatus('All pages rendered as images successfully.');
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadImages = () => {
    if (extractedImagesBlob) {
      window.saveAs(extractedImagesBlob, `${file.name.replace('.pdf', '')}_images.zip`);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto h-full flex flex-col gap-6">
      {/* Controls */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
           <div>
             <h2 className="text-xl font-bold text-white">Content Extractor</h2>
             <p className="text-gray-400 text-sm">Extract raw text or convert pages to images for Gemini 3 context.</p>
           </div>
           <button onClick={resetFile} className="text-sm text-gray-500 hover:text-white underline">Change File</button>
         </div>

         <div className="flex gap-2 bg-gray-950/50 p-1 rounded-lg border border-gray-800 mb-6 w-fit">
            <button
              onClick={() => { setActiveTab('text'); setExtractedImagesBlob(null); setExtractedText(''); setStatus(''); }}
              className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'text' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <FileText className="w-4 h-4" /> Text Mode
            </button>
            <button
              onClick={() => { setActiveTab('images'); setExtractedImagesBlob(null); setExtractedText(''); setStatus(''); }}
              className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'images' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <ImageIcon className="w-4 h-4" /> Image Mode
            </button>
         </div>

         {/* Action Area */}
         <div className="flex items-center gap-4">
            {!isProcessing && !extractedText && !extractedImagesBlob && (
               <button
                 onClick={activeTab === 'text' ? handleExtractText : handleExtractImages}
                 className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-lg shadow-lg shadow-blue-900/20 transition-all flex justify-center items-center gap-2"
               >
                 {activeTab === 'text' ? 'Start Text Extraction' : 'Render Pages to Images'}
               </button>
            )}
            
            {isProcessing && (
              <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden border border-gray-700 relative">
                <div 
                  className="bg-blue-500 h-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow">
                  {progress}% - {status}
                </div>
              </div>
            )}
         </div>
      </div>

      {/* Results Area */}
      {activeTab === 'text' && extractedText && (
        <div className="flex-1 min-h-[400px] flex flex-col bg-gray-900 border border-gray-800 rounded-xl shadow-lg overflow-hidden">
           <div className="bg-gray-800/50 border-b border-gray-800 p-3 flex justify-between items-center">
              <span className="text-xs font-mono text-gray-400">{extractedText.length.toLocaleString()} chars</span>
              <button
                onClick={copyToClipboard}
                className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-all ${copied ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy All'}
              </button>
           </div>
           <textarea
              className="flex-1 w-full bg-gray-950 p-4 text-gray-300 font-mono text-sm resize-none focus:outline-none"
              value={extractedText}
              readOnly
           />
        </div>
      )}

      {activeTab === 'images' && extractedImagesBlob && (
        <div className="bg-green-900/10 border border-green-800/50 rounded-xl p-8 flex flex-col items-center justify-center text-center animate-fade-in">
          <div className="w-16 h-16 bg-green-900/20 rounded-full flex items-center justify-center mb-4">
            <Download className="w-8 h-8 text-green-400" />
          </div>
          <h3 className="text-xl font-bold text-green-100 mb-2">Images Ready!</h3>
          <p className="text-green-400/80 max-w-md mb-6">
            All pages have been rendered as high-quality images and zipped for you. Download them, unzip, and drag specific pages into Gemini.
          </p>
          <button
            onClick={downloadImages}
            className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg shadow-lg shadow-green-900/20 transition-all"
          >
            Download ZIP
          </button>
        </div>
      )}
      
      {!isProcessing && !extractedText && !extractedImagesBlob && (
        <div className="flex-1 border-2 border-dashed border-gray-800 rounded-xl flex flex-col items-center justify-center p-12 text-gray-500 bg-gray-900/30">
          <AlertTriangle className="w-12 h-12 mb-4 opacity-50" />
          <p>Click Start to begin processing. Large files (400MB+) may take a moment.</p>
        </div>
      )}
    </div>
  );
};