import React, { useMemo } from 'react';
import { TeacherInfo } from '../types';
import { Input, Select } from './ui/Input';
import { Save, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  info: TeacherInfo;
  onChange: (info: TeacherInfo) => void;
  onSave: () => void;
  onLoad: () => void;
}

const STAGES = [
  { value: 'الابتدائي', label: 'الابتدائي' },
  { value: 'المتوسط', label: 'المتوسط' },
  { value: 'الثانوي', label: 'الثانوي' },
];

const SUBJECTS = [
  { value: 'اللغة العربية', label: 'اللغة العربية' },
  { value: 'الرياضيات', label: 'الرياضيات' },
  { value: 'التربية الإسلامية', label: 'التربية الإسلامية' },
  { value: 'التربية المدنية', label: 'التربية المدنية' },
  { value: 'التاريخ والجغرافيا', label: 'التاريخ والجغرافيا' },
  { value: 'التربية العلمية', label: 'التربية العلمية (ابتدائي)' },
  { value: 'علوم الطبيعة والحياة', label: 'علوم الطبيعة والحياة' },
  { value: 'العلوم الفيزيائية والتكنولوجيا', label: 'العلوم الفيزيائية والتكنولوجيا' },
  { value: 'اللغة الفرنسية', label: 'اللغة الفرنسية' },
  { value: 'اللغة الإنجليزية', label: 'اللغة الإنجليزية' },
  { value: 'اللغة الأمازيغية', label: 'اللغة الأمازيغية' },
  { value: 'الإعلام الآلي', label: 'الإعلام الآلي' },
  { value: 'الفلسفة', label: 'الفلسفة (ثانوي)' },
  { value: 'الهندسة / التكنولوجيا', label: 'الهندسة / التكنولوجيا (ثانوي)' },
];

const GRADES_PRIMARY = [
  { value: 'السنة الأولى', label: 'السنة الأولى' },
  { value: 'السنة الثانية', label: 'السنة الثانية' },
  { value: 'السنة الثالثة', label: 'السنة الثالثة' },
  { value: 'السنة الرابعة', label: 'السنة الرابعة' },
  { value: 'السنة الخامسة', label: 'السنة الخامسة' },
];

const GRADES_MIDDLE = [
  { value: 'السنة الأولى', label: 'السنة الأولى' },
  { value: 'السنة الثانية', label: 'السنة الثانية' },
  { value: 'السنة الثالثة', label: 'السنة الثالثة' },
  { value: 'السنة الرابعة', label: 'السنة الرابعة' },
];

const GRADES_SECONDARY = [
  { value: 'السنة الأولى', label: 'السنة الأولى' },
  { value: 'السنة الثانية', label: 'السنة الثانية' },
  { value: 'السنة الثالثة', label: 'السنة الثالثة' },
];

export function TeacherProfileForm({ info, onChange, onSave, onLoad }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    onChange({ ...info, [e.target.name]: e.target.value });
  };

  const isFrench = info.subject === 'اللغة الفرنسية';
  const isEnglish = info.subject === 'اللغة الإنجليزية';

  const t = useMemo(() => ({
    sectionLabel: isFrench ? 'Projet / Séquence' : isEnglish ? 'Unit / Sequence' : 'المقطع التعلمي / الوحدة',
    resourceLabel: isFrench ? 'Ressource / Leçon' : isEnglish ? 'Resource / Lesson' : 'المورد / المحتوى المعرفي',
    competenceLabel: isFrench ? 'Compétence visée' : isEnglish ? 'Target Competence' : 'الكفاءة المستهدفة',
    sectionPlaceholder: isFrench ? 'ex: Projet 1 Séquence 2' : isEnglish ? 'ex: Unit 1 Sequence 2' : 'المقطع الأول...',
    resourcePlaceholder: isFrench ? 'Titre de la leçon' : isEnglish ? 'Title of the lesson' : 'عنوان الدرس المستهدف',
    competencePlaceholder: isFrench ? 'L\'élève sera capable de...' : isEnglish ? 'The learner will be able to...' : 'القدرة على...',
    dir: (isFrench || isEnglish) ? 'ltr' : 'rtl',
    font: (isFrench || isEnglish) ? 'font-sans text-left' : 'font-cairo'
  }), [isFrench, isEnglish]);

  const currentGrades = info.stage === 'الابتدائي' ? GRADES_PRIMARY 
                      : info.stage === 'الثانوي' ? GRADES_SECONDARY
                      : GRADES_MIDDLE;

  return (
    <div className="bg-[#16161A] p-5 rounded-xl border border-gray-800 flex flex-col gap-4 shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-4">
        <div>
          <h2 className="text-sm font-bold text-indigo-400 border-r-2 border-indigo-500 pr-2">المعلومات الأساسية</h2>
          <p className="text-gray-500 text-xs mt-1">البيانات الأساسية التي ستظهر في ترويسة الوثائق</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onLoad}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 font-medium bg-gray-800 hover:bg-gray-700 rounded-md transition-colors"
            title="استرجاع البيانات المحفوظة"
          >
            <RefreshCw size={14} />
            <span>استرجاع</span>
          </button>
          <button 
            onClick={onSave}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-md transition-colors"
            title="تذكرني (حفظ البيانات للمرات القادمة)"
          >
            <Save size={14} />
            <span>تذكرني</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <Input label="الاسم" name="firstName" value={info.firstName} onChange={handleChange} placeholder="أدخل الاسم" />
        <Input label="اللقب" name="lastName" value={info.lastName} onChange={handleChange} placeholder="أدخل اللقب" />
        <Input label="المؤسسة" name="institution" value={info.institution} onChange={handleChange} placeholder="اسم المؤسسة التربوية" />
        
        <Select label="الطور التعلمي" name="stage" value={info.stage} onChange={handleChange} options={STAGES} />
        <Select label="المادة" name="subject" value={info.subject} onChange={handleChange} options={SUBJECTS} />
        <Select label="المستوى / القسم" name="grade" value={info.grade} onChange={handleChange} options={currentGrades} disabled={!info.stage} />
        
        <Input 
          label={t.sectionLabel} 
          name="section" 
          value={info.section} 
          onChange={handleChange} 
          placeholder={t.sectionPlaceholder} 
          dir={t.dir}
          className={t.font}
        />
        <Input 
          label={t.resourceLabel} 
          name="resource" 
          value={info.resource} 
          onChange={handleChange} 
          placeholder={t.resourcePlaceholder} 
          dir={t.dir}
          className={t.font}
        />
        <Input 
          label={t.competenceLabel} 
          name="competence" 
          value={info.competence} 
          onChange={handleChange} 
          placeholder={t.competencePlaceholder} 
          className={cn("md:col-span-2 lg:col-span-1", t.font)}
          dir={t.dir}
        />
      </div>
    </div>
  );
}
