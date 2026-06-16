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
      case 'classic': return 'font-serif text-black border-double border-4 border-slate-800 bg-[#fefdfb] print:bg-white print:border-black';
      case 'creative': return 'font-tajawal text-slate-800 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 border-indigo-100 rounded-2xl print:bg-none print:rounded-none';
      case 'distinctive': return 'font-cairo text-slate-800 border-l-8 border-indigo-600 bg-white print:border-black';
      case 'fantastic': return 'font-tajawal text-indigo-950 bg-[#faf5ff] border-dashed border-2 border-fuchsia-300 print:bg-white print:border-solid print:border-black';
      case 'natural': return 'font-cairo text-emerald-950 bg-emerald-50/30 border-emerald-200 border-t-8 print:bg-white print:border-black';
      case 'simple': return 'font-cairo text-gray-900 bg-white border border-gray-100 print:border-none';
      case 'dynamic': return 'font-tajawal text-slate-800 shadow-xl border-t-8 border-r-8 border-blue-500 bg-white print:shadow-none print:border-black';
      default: return 'font-cairo text-slate-800 bg-white border-slate-200';
    }
  };

  const getTableStyles = (theme: StyleTheme) => {
    switch (theme) {
      case 'classic': return { border: 'border-slate-800', thBg: 'bg-stone-200', thText: 'text-stone-900', hColor: 'text-stone-900', accent: 'border-stone-800' };
      case 'creative': return { border: 'border-purple-200', thBg: 'bg-gradient-to-l from-indigo-100 to-purple-100', thText: 'text-indigo-900', hColor: 'text-indigo-700', accent: 'border-indigo-200' };
      case 'natural': return { border: 'border-emerald-300', thBg: 'bg-emerald-100', thText: 'text-emerald-900', hColor: 'text-emerald-800', accent: 'border-emerald-200 text-emerald-600' };
      case 'fantastic': return { border: 'border-fuchsia-300', thBg: 'bg-fuchsia-100', thText: 'text-fuchsia-900', hColor: 'text-fuchsia-700', accent: 'border-fuchsia-200 text-fuchsia-500' };
      case 'dynamic': return { border: 'border-blue-400', thBg: 'bg-blue-600', thText: 'text-white', hColor: 'text-blue-700', accent: 'border-blue-500 text-blue-500' };
      case 'distinctive': return { border: 'border-indigo-200', thBg: 'bg-indigo-600', thText: 'text-white', hColor: 'text-indigo-900', accent: 'border-indigo-600 text-indigo-600' };
      default: return { border: 'border-slate-300', thBg: 'bg-slate-100', thText: 'text-slate-800', hColor: 'text-slate-800', accent: 'border-slate-300 text-slate-600' };
    }
  };

  const tStyle = getTableStyles(theme);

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
            h1: ({node, ...props}) => <h1 className={cn("text-3xl font-bold mb-6 text-center pb-4 border-b", tStyle.hColor, tStyle.accent)} {...props} />,
            h2: ({node, ...props}) => <h2 className={cn("text-2xl font-bold mt-8 mb-4 border-dashed pb-2 border-b", tStyle.hColor, tStyle.accent)} {...props} />,
            h3: ({node, ...props}) => <h3 className={cn("text-xl font-bold mt-6 mb-3", tStyle.hColor)} {...props} />,
            p: ({node, ...props}) => <p className="mb-4 leading-relaxed text-lg" {...props} />,
            ul: ({node, ...props}) => <ul className={cn("list-disc list-inside mb-4 space-y-2", tStyle.accent.includes('text') ? tStyle.accent.split(' ').find(c => c.startsWith('text-')) : 'marker:text-indigo-500')} {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-2 marker:font-bold" {...props} />,
            li: ({node, ...props}) => <li className="text-lg" {...props} />,
            strong: ({node, ...props}) => <strong className={cn("font-bold font-tajawal", tStyle.hColor)} {...props} />,
            table: ({node, ...props}) => <div className="overflow-x-auto mb-6"><table className={cn("w-full border-collapse border", tStyle.border)} {...props} /></div>,
            th: ({node, ...props}) => <th className={cn("border p-3 text-right font-bold", tStyle.border, tStyle.thBg, tStyle.thText)} {...props} />,
            td: ({node, ...props}) => <td className={cn("border p-3 align-top", tStyle.border)} {...props} />,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
