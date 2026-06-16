import React, { useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { StyleTheme } from '../types';
import { cn } from '../lib/utils';
import { Download, Printer, Copy } from 'lucide-react';

interface Props {
  content: string;
  theme: StyleTheme;
}

export function PreviewArea({ content, theme }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  if (!content) return null;

  const getThemeClasses = (theme: StyleTheme) => {
    switch (theme) {
      case 'professional': return 'font-cairo text-slate-900 bg-white shadow-sm border-slate-200 print:shadow-none print:border-none';
      case 'classic': return 'font-serif text-black border-double border-4 border-slate-800 bg-[#fdfaf6] print:bg-white print:border-black';
      case 'creative': return 'font-tajawal text-slate-800 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 border-indigo-100 rounded-2xl print:bg-none print:rounded-none';
      case 'distinctive': return 'font-cairo text-slate-800 border-l-4 border-indigo-600 bg-white print:border-black';
      case 'fantastic': return 'font-tajawal text-indigo-950 bg-indigo-50/30 border-dashed border-2 border-indigo-300 print:bg-white print:border-solid print:border-black';
      case 'natural': return 'font-cairo text-emerald-950 bg-emerald-50/30 border-emerald-200 border-b-4 print:bg-white print:border-black';
      case 'simple': return 'font-cairo text-gray-900 bg-white border-0 print:border-none';
      case 'dynamic': return 'font-tajawal text-slate-800 shadow-lg border-t-8 border-indigo-500 bg-white print:shadow-none print:border-black';
      default: return 'font-cairo text-slate-800 bg-white border-slate-200';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyToWord = () => {
    if (!printRef.current) return;
    
    // Create a blob with the HTML content, Word can understand this if we copy it right
    const html = `
      <html dir="rtl">
        <head>
          <style>
             body { font-family: 'Arial', sans-serif; }
             h1, h2, h3 { color: #333; }
             table { border-collapse: collapse; width: 100%; }
             td, th { border: 1px solid #ccc; padding: 8px; }
          </style>
        </head>
        <body>
          ${printRef.current.innerHTML}
        </body>
      </html>
    `;
    
    const blob = new Blob([html], { type: 'text/html' });
    const data = [new ClipboardItem({ 'text/html': blob })];
    
    navigator.clipboard.write(data).then(() => {
      alert('تم النسخ! يمكنك الآن لصق المحتوى مباشرة في مستند Word.');
    }).catch(err => {
      console.error('Failed to copy: ', err);
      // Fallback
      navigator.clipboard.writeText(printRef.current?.innerText || '');
      alert('تم نسخ النص.');
    });
  };

  return (
    <div className="mt-12 flex flex-col items-center">
      <div className="w-full max-w-5xl flex justify-between items-end mb-4 px-2">
        <h2 className="text-sm font-bold text-indigo-400 border-r-2 border-indigo-500 pr-2">النتيجة النهائية</h2>
        <div className="flex gap-2">
          <button 
            onClick={handleCopyToWord}
            className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-gray-300 bg-gray-800 border border-gray-700 hover:bg-gray-700 rounded transition-colors"
          >
            <Copy size={14} /> DOCX (WORD)
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-blue-400 bg-blue-900/20 border border-blue-900/50 rounded transition-colors"
          >
            <Printer size={14} /> طباعة / PDF
          </button>
        </div>
      </div>

      <div 
        ref={printRef}
        className={cn(
          "w-full max-w-5xl p-8 sm:p-12 min-h-[800px] border relative overflow-hidden transition-all duration-300",
          getThemeClasses(theme),
          "print-container markdown-body bg-white text-black" // We force white bg and black text for the generated document paper feel.
        )}
      >
        <ReactMarkdown
          components={{
            h1: ({node, ...props}) => <h1 className="text-3xl font-bold mb-6 text-center border-b pb-4" {...props} />,
            h2: ({node, ...props}) => <h2 className="text-2xl font-bold mt-8 mb-4 border-b border-dashed pb-2" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-xl font-bold mt-6 mb-3" {...props} />,
            p: ({node, ...props}) => <p className="mb-4 leading-relaxed text-lg" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc list-inside mb-4 space-y-2 marker:text-indigo-500" {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-2 marker:font-bold" {...props} />,
            li: ({node, ...props}) => <li className="text-lg" {...props} />,
            strong: ({node, ...props}) => <strong className="font-bold font-tajawal" {...props} />,
            table: ({node, ...props}) => <div className="overflow-x-auto mb-6"><table className="w-full border-collapse border border-slate-300" {...props} /></div>,
            th: ({node, ...props}) => <th className="border border-slate-300 bg-slate-100 p-3 text-right font-bold" {...props} />,
            td: ({node, ...props}) => <td className="border border-slate-300 p-3 align-top" {...props} />,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
