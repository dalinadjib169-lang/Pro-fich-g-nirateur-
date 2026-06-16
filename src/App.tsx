import React, { useState, useEffect } from 'react';
import { DocumentType, TeacherInfo, StyleTheme, ExamConfig } from './types';
import { TeacherProfileForm } from './components/TeacherProfileForm';
import { GenerationConfig } from './components/GenerationConfig';
import { PreviewArea } from './components/PreviewArea';
import { BookOpen, FileText, ClipboardList, PenTool, Sparkles, Loader2 } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_TEACHER_INFO: TeacherInfo = {
  firstName: '',
  lastName: '',
  institution: '',
  stage: '',
  subject: '',
  grade: '',
  section: '',
  resource: '',
  competence: ''
};

const DEFAULT_EXAM_CONFIG: ExamConfig = {
  numExercises: 1,
  exercises: [{ id: '1', competences: '' }],
  hasSituation: false
};

const DOC_TYPES: { type: DocumentType; label: string; icon: React.ReactNode }[] = [
  { type: 'fiche', label: 'مذكرة تربوية', icon: <BookOpen size={20} /> },
  { type: 'exam', label: 'اختبار / فرض', icon: <PenTool size={20} /> },
  { type: 'series', label: 'سلسلة تمارين', icon: <ClipboardList size={20} /> },
  { type: 'summary', label: 'ملخص درس', icon: <FileText size={20} /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<DocumentType>('fiche');
  const [teacherInfo, setTeacherInfo] = useState<TeacherInfo>(DEFAULT_TEACHER_INFO);
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [styleTheme, setStyleTheme] = useState<StyleTheme>('professional');
  const [examConfig, setExamConfig] = useState<ExamConfig>(DEFAULT_EXAM_CONFIG);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>('');

  // Load saved info on mount
  useEffect(() => {
    handleLoadInfo();
  }, []);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSaveInfo = () => {
    localStorage.setItem('proFicheTeacherInfo', JSON.stringify(teacherInfo));
    setSuccessMsg('تم حفظ معلومات الأستاذ بنجاح!');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleLoadInfo = () => {
    const saved = localStorage.getItem('proFicheTeacherInfo');
    if (saved) {
      try {
        setTeacherInfo(JSON.parse(saved));
        setSuccessMsg('تم استرجاع البيانات المحفوظة بنجاح!');
        setTimeout(() => setSuccessMsg(null), 3000);
      } catch (e) {
        console.error('Failed to parse saved info');
      }
    }
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    
    if (!teacherInfo.subject || !teacherInfo.grade) {
      setErrorMsg("الرجاء إدخال المادة والمستوى على الأقل لضمان جودة التوليد.");
      return;
    }

    setIsGenerating(true);
    setGeneratedContent('');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: activeTab,
          teacherInfo,
          specificConfig: examConfig,
          aiPrompt,
          style: styleTheme
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        console.error("Server API Error Data:", errData);
        throw new Error((errData && errData.error) ? `${errData.error} (التفاصيل: ${errData.details || 'بدون تفاصيل'})` : `فشل الاتصال بخادم الذكاء الاصطناعي (Status: ${response.status}). قد يكون مفتاح API غير متوفر أو غير صالح.`);
      }

      const data = await response.json();
      setGeneratedContent(data.result);
    } catch (error: any) {
      setErrorMsg(error.message || "حدث خطأ أثناء التوليد. الرجاء المحاولة مرة أخرى.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen relative pb-20 bg-[#0F0F12] text-gray-200 font-sans">
      
      {/* Header matching Elegant Dark HTML */}
      <header id="no-print-area" className="flex items-center justify-between px-4 sm:px-8 py-4 bg-[#16161A] border-b border-gray-800 shadow-xl mb-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/20">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-tajawal">PRO FICHE GÉNÉRATEUR</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden sm:block">منصة إعداد الوثائق البيداغوجية الاحترافية</p>
          </div>
        </div>
      </header>

      <div id="no-print-area" className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Tab Navigation */}
        <div className="flex w-full overflow-x-auto hide-scrollbar mb-6 bg-[#16161A] rounded-xl p-1 shadow border border-gray-800">
          {DOC_TYPES.map((tab) => (
            <button
              key={tab.type}
              onClick={() => setActiveTab(tab.type)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded text-sm font-bold font-tajawal transition-all whitespace-nowrap",
                activeTab === tab.type
                  ? "bg-indigo-600 text-white shadow"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Main Inputs Form */}
          <TeacherProfileForm 
            info={teacherInfo} 
            onChange={setTeacherInfo} 
            onSave={handleSaveInfo}
            onLoad={handleLoadInfo}
          />

          {/* Type Specific Configuration */}
          <GenerationConfig 
            type={activeTab}
            aiPrompt={aiPrompt}
            setAiPrompt={setAiPrompt}
            styleTheme={styleTheme}
            setStyleTheme={setStyleTheme}
            examConfig={examConfig}
            setExamConfig={setExamConfig}
          />

          <AnimatePresence>
            {errorMsg && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-4 bg-red-900/40 border border-red-500/50 rounded-xl text-red-200 text-sm font-tajawal shadow-lg">
                ⚠️ {errorMsg}
              </motion.div>
            )}
            {successMsg && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-4 bg-green-900/40 border border-green-500/50 rounded-xl text-green-200 text-sm font-tajawal shadow-lg">
                ✅ {successMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Button */}
          <div className="flex justify-center mt-4">
            <button
              disabled={isGenerating}
              onClick={handleGenerate}
              className={cn(
                "w-full sm:w-auto py-4 px-12 text-sm text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-colors",
                isGenerating 
                  ? "bg-gray-700 cursor-not-allowed" 
                  : "bg-indigo-600 hover:bg-indigo-500"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>جاري التوليد بذكاء...</span>
                </>
              ) : (
                <>
                  <span>توليد {DOC_TYPES.find(t => t.type === activeTab)?.label} الآن</span>
                  <span className="text-lg">🚀</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Output Section */}
      <AnimatePresence>
        {generatedContent && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 pb-16"
          >
            <PreviewArea content={generatedContent} theme={styleTheme} />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
