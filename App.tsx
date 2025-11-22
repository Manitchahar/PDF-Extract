import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Splitter } from './features/Splitter';
import { Extractor } from './features/Extractor';
import { AppMode } from './types';
import { UploadCloud, Layers, FileSearch, X, File } from 'lucide-react';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<AppMode | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
      } else {
        alert("Please upload a PDF file.");
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const reset = () => {
    setFile(null);
    setMode(null);
  };

  return (
    <Layout>
      {!file ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-2xl mx-auto animate-fade-in-up">
          <div className="text-center mb-8 space-y-4">
            <h2 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400">
              Tame Your Massive PDFs
            </h2>
            <p className="text-gray-400 text-lg max-w-md mx-auto">
              Gemini struggling with your 400MB file? Split it into chunks or extract pure text content directly in your browser.
            </p>
          </div>

          <div 
            className={`w-full p-10 rounded-2xl border-2 border-dashed transition-all duration-200 ease-in-out group cursor-pointer relative bg-gray-900/50
              ${dragActive ? 'border-blue-500 bg-blue-900/10' : 'border-gray-700 hover:border-gray-500 hover:bg-gray-900'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              accept=".pdf"
              onChange={handleChange}
            />
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className={`p-4 rounded-full bg-gray-800 transition-transform group-hover:scale-110 duration-300 ${dragActive ? 'bg-blue-600' : ''}`}>
                <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-white' : 'text-gray-400'}`} />
              </div>
              <div className="text-center">
                <p className="text-gray-200 font-semibold text-lg">
                  Click to upload or drag and drop
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  PDFs up to 1GB supported (Client-side)
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : !mode ? (
        <div className="max-w-4xl mx-auto animate-fade-in">
          <div className="bg-gray-900/50 border border-gray-800 p-4 rounded-lg flex items-center justify-between mb-10">
             <div className="flex items-center gap-3">
               <div className="bg-red-500/20 p-2 rounded-lg">
                 <File className="w-5 h-5 text-red-400" />
               </div>
               <div>
                 <p className="font-medium text-gray-200">{file.name}</p>
                 <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
               </div>
             </div>
             <button onClick={reset} className="p-2 hover:bg-gray-800 rounded-full transition-colors">
               <X className="w-5 h-5 text-gray-400" />
             </button>
          </div>

          <h2 className="text-2xl font-bold text-center mb-8 text-gray-100">Choose Your Strategy</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <button 
              onClick={() => setMode(AppMode.SPLIT)}
              className="group relative overflow-hidden bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-blue-500/50 p-8 rounded-2xl text-left transition-all duration-300 shadow-xl hover:shadow-blue-900/10"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <Layers className="w-32 h-32" />
              </div>
              <div className="relative z-10">
                <div className="bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 border border-blue-800/30 group-hover:scale-110 transition-transform">
                  <Layers className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Split into Parts</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Break the PDF into smaller chunks (e.g., 4 parts of 100MB each). You can then upload these parts individually to Gemini.
                </p>
              </div>
            </button>

            <button 
              onClick={() => setMode(AppMode.EXTRACT)}
              className="group relative overflow-hidden bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-purple-500/50 p-8 rounded-2xl text-left transition-all duration-300 shadow-xl hover:shadow-purple-900/10"
            >
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                 <FileSearch className="w-32 h-32" />
              </div>
              <div className="relative z-10">
                <div className="bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4 border border-purple-800/30 group-hover:scale-110 transition-transform">
                  <FileSearch className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Extract Content</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Parse the whole document now. Get a massive text block to copy-paste, or download all pages as images to feed the model visually.
                </p>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="animate-fade-in">
          {mode === AppMode.SPLIT ? (
            <Splitter file={file} resetFile={reset} />
          ) : (
            <Extractor file={file} resetFile={reset} />
          )}
        </div>
      )}
    </Layout>
  );
};

export default App;