import React from 'react';
import { DocumentType, StyleTheme, ExamConfig } from '../types';
import { Textarea } from './ui/Input';
import { cn } from '../lib/utils';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  type: DocumentType;
  aiPrompt: string;
  setAiPrompt: (val: string) => void;
  styleTheme: StyleTheme;
  setStyleTheme: (val: StyleTheme) => void;
  examConfig: ExamConfig;
  setExamConfig: (val: ExamConfig) => void;
}

const STYLES: { value: StyleTheme; label: string; icon: string; glow: string }[] = [
  { value: 'professional', label: 'احترافي', icon: '💎', glow: 'shadow-[0_0_15px_rgba(59,130,246,0.5)] border-blue-500 text-blue-400 bg-blue-900/20' },
  { value: 'creative', label: 'إبداعي', icon: '🎨', glow: 'shadow-[0_0_15px_rgba(168,85,247,0.5)] border-purple-500 text-purple-400 bg-purple-900/20' },
  { value: 'distinctive', label: 'مميز', icon: '✨', glow: 'shadow-[0_0_15px_rgba(234,179,8,0.5)] border-yellow-500 text-yellow-400 bg-yellow-900/20' },
  { value: 'fantastic', label: 'خرافي', icon: '🌌', glow: 'shadow-[0_0_15px_rgba(236,72,153,0.5)] border-pink-500 text-pink-400 bg-pink-900/20' },
  { value: 'natural', label: 'طبيعي', icon: '🌿', glow: 'shadow-[0_0_15px_rgba(34,197,94,0.5)] border-green-500 text-green-400 bg-green-900/20' },
  { value: 'classic', label: 'كلاسيكي', icon: '📜', glow: 'shadow-[0_0_15px_rgba(217,119,6,0.5)] border-amber-500 text-amber-400 bg-amber-900/20' },
  { value: 'simple', label: 'بسيط', icon: '⚪', glow: 'shadow-[0_0_15px_rgba(209,213,219,0.5)] border-gray-400 text-gray-300 bg-gray-800' },
  { value: 'dynamic', label: 'ديناميكي', icon: '⚡', glow: 'shadow-[0_0_15px_rgba(249,115,22,0.5)] border-orange-500 text-orange-400 bg-orange-900/20' },
];

export function GenerationConfig({
  type,
  aiPrompt,
  setAiPrompt,
  styleTheme,
  setStyleTheme,
  examConfig,
  setExamConfig,
}: Props) {
  
  const handleExerciseChange = (id: string, competences: string) => {
    setExamConfig({
      ...examConfig,
      exercises: examConfig.exercises.map(ex => ex.id === id ? { ...ex, competences } : ex)
    });
  };

  const addExercise = () => {
    setExamConfig({
      ...examConfig,
      numExercises: examConfig.numExercises + 1,
      exercises: [
        ...examConfig.exercises,
        { id: Math.random().toString(36).substring(7), competences: '' }
      ]
    });
  };

  const removeExercise = (id: string) => {
    if (examConfig.exercises.length <= 1) return;
    setExamConfig({
      ...examConfig,
      numExercises: examConfig.numExercises - 1,
      exercises: examConfig.exercises.filter(ex => ex.id !== id)
    });
  };

  return (
    <div className="bg-[#16161A] p-5 rounded-xl border border-gray-800 flex flex-col gap-4 shadow-sm mt-6">
      
      {/* Exam Specific Config */}
      {type === 'exam' && (
        <div className="bg-[#1F1F24] border border-gray-700 rounded-lg p-3 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-gray-700">
            <h3 className="text-xs font-bold text-gray-300 font-tajawal">إعدادات الاختبار / الفرض</h3>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-[10px] text-gray-400 uppercase">إضافة وضعية إدماجية</span>
              <input 
                type="checkbox" 
                checked={examConfig.hasSituation}
                onChange={(e) => setExamConfig({ ...examConfig, hasSituation: e.target.checked })}
                className="w-4 h-4 accent-indigo-500 rounded border-gray-600 focus:ring-indigo-500 bg-[#0F0F12]"
              />
            </label>
          </div>
          
          <div className="space-y-3">
            {examConfig.exercises.map((ex, index) => (
              <div key={ex.id} className="flex gap-2 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={ex.competences}
                    onChange={(e) => handleExerciseChange(ex.id, e.target.value)}
                    placeholder={`الكفاءات المستهدفة للتمرين ${index + 1} (مثال: حساب المحيط، استخراج فكرة...)`}
                    className="w-full px-3 py-2 text-sm bg-[#0F0F12] border border-gray-700 text-gray-200 placeholder:text-gray-600 rounded focus:outline-none focus:border-indigo-500"
                  />
                </div>
                {examConfig.exercises.length > 1 && (
                  <button 
                    onClick={() => removeExercise(ex.id)}
                    className="p-2 text-red-500 hover:bg-red-900/20 hover:text-red-400 rounded transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
            <button 
              onClick={addExercise}
              className="flex items-center gap-2 text-[10px] font-medium text-indigo-400 hover:text-indigo-300 px-2 py-1 rounded bg-indigo-900/10 hover:bg-indigo-900/30 transition-colors"
            >
              <Plus size={14} /> إضافة تمرين
            </button>
          </div>
        </div>
      )}

      {/* Common Config */}
      <h2 className="text-sm font-bold text-indigo-400 border-r-2 border-indigo-500 pr-2">تخصيص النمط والذكاء الاصطناعي</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5 md:col-span-1">
          <label className="text-[10px] text-gray-500 uppercase font-tajawal">ستايل وتنسيق المخرج</label>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {STYLES.map(style => {
              const isSelected = styleTheme === style.value;
              return (
                <label 
                  key={style.value}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all duration-300 border font-tajawal",
                    isSelected 
                      ? style.glow 
                      : "bg-[#1F1F24] border-gray-700 text-gray-400 hover:bg-gray-800 hover:border-gray-600"
                  )}
                >
                  <input 
                    type="radio" 
                    name="styleTheme" 
                    value={style.value} 
                    checked={isSelected}
                    onChange={() => setStyleTheme(style.value as StyleTheme)}
                    className="sr-only" 
                  />
                  <span className={cn("text-xl mb-1.5 transition-transform duration-300", isSelected ? "scale-125" : "")}>{style.icon}</span>
                  <span className="text-[10px] sm:text-xs font-bold">{style.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-2">
          <Textarea 
            label="توجيه الذكاء الاصطناعي" 
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="اكتب تعليمات إضافية هنا (مثال: ركز على الجانب التطبيقي، أضف رسوم بيانية، اجعل المستوى متقدم...)"
            className="h-full italic bg-[#0F0F12]"
          />
        </div>
      </div>
    </div>
  );
}
