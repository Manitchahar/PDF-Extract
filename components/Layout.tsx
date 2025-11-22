import React from 'react';
import { BookOpen, FileType, Github } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-900 via-gray-950 to-black text-white">
      <header className="border-b border-gray-800 backdrop-blur-md sticky top-0 z-50 bg-gray-950/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary-600 p-2 rounded-lg shadow-lg shadow-primary-900/20">
              <FileType className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight text-gray-100">PDF Prep for Gemini</h1>
              <p className="text-xs text-gray-400">Process large files locally</p>
            </div>
          </div>
          <nav className="flex gap-4 text-sm font-medium text-gray-400">
            <a href="#" className="hover:text-primary-400 transition-colors">Documentation</a>
            <a href="#" className="hover:text-primary-400 transition-colors flex items-center gap-1">
              <Github className="w-4 h-4" /> GitHub
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-gray-900 py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-600 text-sm">
          <p>© {new Date().getFullYear()} PDF Prep Tool. All processing happens in your browser.</p>
          <p className="mt-2">Designed for large file workflows.</p>
        </div>
      </footer>
    </div>
  );
};