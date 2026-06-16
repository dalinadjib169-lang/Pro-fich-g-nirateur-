import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// دالة لتدوير المفاتيح (Key Rotation)
function getRotatedApiKey(): string | null {
  const keysStr = process.env.GEMINI_API_KEY;
  if (!keysStr) return null;
  const keys = keysStr.split(',').map(k => k.trim()).filter(k => k.length > 0);
  if (keys.length === 0) return null;
  return keys[Math.floor(Math.random() * keys.length)];
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to handle generation
  app.post("/api/generate", async (req, res) => {
    try {
      const {
        documentType,
        teacherInfo,
        specificConfig,
        aiPrompt,
        style
      } = req.body;

      const currentApiKey = getRotatedApiKey();
      if (!currentApiKey) {
        return res.status(500).json({ error: "Gemini API key is not configured. يرجى إضافة مفتاح API في متغيرات البيئة." });
      }

      // تهيئة عميل الذكاء الاصطناعي بالمفتاح المختار
      const ai = new GoogleGenAI({ apiKey: currentApiKey });

      let systemInstruction = `أنت خبير تربوي ومفتش في التربية والتعليم للأنظمة العربية (خاصة النظام الجزائري).
مهمتك هي مساعدة الأساتذة في إعداد وثائق تربوية احترافية (مذكرات، اختبارات، سلاسل تمارين، ملخصات).
يجب أن يكون الناتج النهائي دقيقاً، لغة عربية سليمة، ومهيكلاً بشكل يسهل قراءته وطباعته.`;

      let dataContext = `
معلومات الأستاذ والسياق:
- الأستاذ: ${teacherInfo.firstName} ${teacherInfo.lastName}
- المؤسسة: ${teacherInfo.institution}
- الطور: ${teacherInfo.stage}
- المادة: ${teacherInfo.subject}
- المستوى/القسم: ${teacherInfo.grade}
- المقطع التعلمي: ${teacherInfo.section}
- المورد/المحتوى المعرفي: ${teacherInfo.resource}
- الكفاءة المستهدفة: ${teacherInfo.competence}
`;

      let taskPrompt = "";

      if (documentType === 'fiche') {
        taskPrompt = `المطلوب: قم بإعداد "مذكرة تربوية" (Lesson Plan) وتدرج بيداغوجي كامل مفصل بناءً على المعطيات أعلاه.
تضمّن الكفاءات الختامية، الوضعية الانطلاقية، سيرورة التعلم (تمهيد، بناء التعلمات، تقويم تکويني/ختامي)، مع تحديد المدة الزمنية وأنشطة الأستاذ والتلميذ.`;
      } else if (documentType === 'exam') {
        let examDetails = `تفاصيل الاختبار المطلوب:
- عدد التمارين: ${specificConfig.numExercises}
`;
        specificConfig.exercises.forEach((ex: any, idx: number) => {
           examDetails += `- التمرين ${idx + 1}: يستهدف الكفاءات التالية: ${ex.competences}\n`;
        });
        if (specificConfig.hasSituation) {
           examDetails += `- يتضمن "وضعية إدماجية" (Situation d'intégration) في الأخير تتعلق بالموضوع.\n`;
        }

        taskPrompt = `المطلوب: إعداد موضوع "اختبار أو فرض" (Exam/Test) للتلاميذ بناءً على المعطيات:
${examDetails}
قم بصياغة التمارين بشكل دقيق وعلمي ومناسب لمستوى التلاميذ.`;
      } else if (documentType === 'series') {
        taskPrompt = `المطلوب: إعداد "سلسلة تمارين ومسائل" (Exercise Series) متدرجة الصعوبة تدعم المورد المعرفي المذكور وتراعي الكفاءة المستهدفة.`;
      } else if (documentType === 'summary') {
        taskPrompt = `المطلوب: إعداد "ملخص شامل ومركز" (Summary) للدرس أو المقطع التعلمي المذكور. ركز على المفاهيم الأساسية، القواعد، وأمثلة توضيحية مبسطة.`;
      }

      let languagePrompt = "الرجاء كتابة المخرجات باللغة العربية السليمة.";
      if (teacherInfo.subject === 'اللغة الفرنسية') {
         languagePrompt = "الرجاء كتابة المخرجات (المذكرة/الاختبار/السلسلة) باللغة الفرنسية (ما عدا الترويسة والعناوين العامة إذا لزم الأمر، لكن المحتوى الأساسي بالفرنسية).";
      } else if (teacherInfo.subject === 'اللغة الإنجليزية') {
         languagePrompt = "الرجاء كتابة المخرجات (المذكرة/الاختبار/السلسلة) باللغة الإنجليزية (ما عدا الترويسة والعناوين العامة إذا لزم الأمر، لكن المحتوى الأساسي بالإنجليزية).";
      }

      let finalPrompt = `${dataContext}\n\n${taskPrompt}\n\n${languagePrompt}\n\nالتوجيهات الإضافية من الأستاذ: ${aiPrompt}\n\n
توجيهات التنسيق: استخدم Markdown لتنسيق النص. استخدم العناوين (H1, H2, H3)، القوائم المققطة، الجداول إذا لزم الأمر، والخط الغامق للتركيز.
لا تضف أي مقدمات أو خاتمات خارجة عن النص المطلوب (أعطني المحتوى المباشر الجاهز للاستخدام).`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: finalPrompt }] }],
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ result: response.text });

    } catch (error: any) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate content" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
