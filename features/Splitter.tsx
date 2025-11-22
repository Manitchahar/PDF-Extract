import React, { useState } from 'react';
import { Layers, Download, AlertCircle, Scissors } from 'lucide-react';
import { splitPdf } from '../services/pdfService';

interface SplitterProps {
  file: File;
  resetFile: () => void;
}

export const Splitter: React.FC<SplitterProps> = ({ file, resetFile }) => {
  const [parts, setParts] = useState<number>(2);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  const addLog = (msg: string) => setLogs(prev => [...prev, msg]);

  const handleSplit = async () => {
    if (!file) return;
    setIsProcessing(true);
    setLogs([]);
    setProgress(0);
    setResultBlob(null);

    try {
      const result = await splitPdf(file, parts, setProgress, addLog);
      setResultBlob(result);
    } catch (err: any) {
      addLog(`Error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      window.saveAs(resultBlob, `${file.name.replace('.pdf', '')}_split.zip`);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-800/50">
            <Scissors className="w-6 h-6 text-blue-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-100">Split Configuration</h2>
            <p className="text-gray-400 text-sm mt-1">Divide <span className="text-white font-medium">{file.name}</span> ({(file.size / 1024 / 1024).toFixed(2)} MB) into smaller chunks.</p>
            
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">Number of Parts</label>
              <div className="flex gap-3">
                {[2, 3, 4, 5, 6, 10].map((num) => (
                  <button
                    key={num}
                    onClick={() => setParts(num)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      parts === num 
                        ? 'bg-blue-600 text-white ring-2 ring-blue-400 ring-offset-2 ring-offset-gray-900' 
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {num} Parts
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex gap-4">
              <button
                onClick={handleSplit}
                disabled={isProcessing}
                className={`flex-1 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                  isProcessing 
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-900/30'
                }`}
              >
                {isProcessing ? (
                   <span className="flex items-center gap-2">Processing... {progress}%</span>
                ) : (
                   <><Layers className="w-4 h-4" /> Split PDF</>
                )}
              </button>
              
              <button onClick={resetFile} className="px-6 py-3 rounded-lg font-medium bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Terminal / Logs */}
      {(isProcessing || logs.length > 0) && (
        <div className="bg-gray-950 border border-gray-800 rounded-xl overflow-hidden font-mono text-xs md:text-sm shadow-inner">
          <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 flex justify-between items-center">
            <span className="text-gray-400">Processing Log</span>
            {resultBlob && <span className="text-green-400 text-xs bg-green-900/20 px-2 py-1 rounded border border-green-900">Completed</span>}
          </div>
          <div className="p-4 h-48 overflow-y-auto space-y-2 text-gray-300">
            {logs.map((log, i) => (
              <div key={i} className="border-l-2 border-gray-700 pl-2">{log}</div>
            ))}
            {isProcessing && (
               <div className="animate-pulse text-blue-400 border-l-2 border-blue-500 pl-2">Working...</div>
            )}
          </div>
        </div>
      )}

      {/* Result */}
      {resultBlob && (
        <div className="bg-green-900/10 border border-green-800/50 rounded-xl p-6 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-900/20 rounded-full text-green-400">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-100">Processing Complete</h3>
              <p className="text-green-400/80 text-sm">Your split files are ready in a ZIP archive.</p>
            </div>
          </div>
          <button
            onClick={handleDownload}
            className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg shadow-lg shadow-green-900/20 transition-all flex items-center gap-2"
          >
            Download ZIP
          </button>
        </div>
      )}
    </div>
  );
};