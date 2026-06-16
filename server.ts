import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// دالة لتدوير المفاتيح (Key Rotation)
function getRotatedApiKey(): string | null {
  const keys: string[] = [];
  
  // تجميع كل المفاتيح من المتغيرات التي تبدأ بـ GEMINI_API_KEY
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('GEMINI_API_KEY') && value) {
      // قد يكون هناك عدة مفاتيح مفصولة بفاصلة في متغير واحد
      const subKeys = value.split(',').map(k => k.trim()).filter(k => k.length > 0);
      keys.push(...subKeys);
    }
  }

  // استخدام المفتاح الافتراضي في حال لم يتم العثور على أي مفتاح في متغيرات البيئة
  // تمت إزالة المفتاح الثابت لأنه تم الإبلاغ عن تسريبه
  // if (keys.length === 0) {
  //   keys.push("YOUR_KEY_HERE");
  // }

  if (keys.length === 0) return null;
  
  // اختيار مفتاح عشوائي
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
**هام جداً لهيكلة المذكرة (حسب المنهج الجزائري):**
1. يجب أن تبدأ المذكرة بـ "ترويسة" (رأس الورقة) تحتوي على معلومات الأستاذ، المادة، الطور، المستوى، المقطع التعلمي والمورد المعرفي بشكل منظم.
2. يجب بناء "سيرورة التعلم" أو الأنشطة داخل **جدول Markdown** (المراحل، المدة، أنشطة الأستاذ، أنشطة التلميذ، التقويم). لا تكتبها كنص عادي، بل يجب أن تكون في جدول.
3. تضمّن الكفاءات الختامية، الوضعية الانطلاقية (إن وجدت)، وسيرورة التعلم (تمهيد، بناء التعلمات، تقويم تکويني/ختامي).`;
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

      let stylePrompt = "استخدم أسلوباً أكاديمياً وتربوياً رسمياً.";
      if (style) {
        stylePrompt = `الستايل المطلوب للمخرجات: ${style}. 
        يجب أن تتبنى نبرة وصياغة تتناسب مع هذا الستايل. 
        - إذا كان "إبداعي" (Creative): استخدم أفكاراً غير تقليدية وتنسيقات جذابة.
        - إذا كان "طبيعي" (Natural): اجعل النص سلساً وقريباً للفهم البسيط والمباشر.
        - إذا كان "خرافي" (Epic): استخدم صياغة قوية جداً وحماسية مع عبارات ملهمة.
        - إذا كان "احترافي" (Professional): استخدم مصطلحات بيداغوجية دقيقة جداً وعالية المستوى.
        - إذا كان "بسيط": بسّط المعلومات لأقصى حد.`;
      }

      let finalPrompt = `النمط والستايل المطلوب للمخرجات: ${stylePrompt}\n\n${dataContext}\n\n${taskPrompt}\n\n${languagePrompt}\n\nالتوجيهات الإضافية من الأستاذ: ${aiPrompt}\n\n
توجيهات الهيكلة والتنسيق الإجبارية: 
1. يجب استخدام تنسيق Markdown للناتج النهائي بالكامل.
2. المذكرة يجب أن تحتوي على ترويسة (Header) تضم معلومات المؤسسة، الأستاذ، المادة والمستوى في شكل نقاط أو جدول صغير.
3. سير الدرس (التمهيد، بناء التعلمات، التقويم) يجب أن يوضع بالتفصيل في **جدول Markdown** (Table) يحتوي على الأعمدة التالية على الأقل: [المراحل، المدة الزمنية، أنشطة الأستاذ، أنشطة التلميذ، التقويم]. إذا لم تستخدم جدول Markdown لسيرورة الدرس سيعتبر المخرج خاطئاً.
4. تأكد أن كل أسلوب (Style) يتم تطبيقه في طريقة صياغة الكلمات والعناوين والمقدمات.
لا تضف أي مقدمات أو خاتمات خارجة عن النص (أعطني المحتوى المباشر الجاهز للاستخدام).`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [{ role: "user", parts: [{ text: finalPrompt }] }],
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ result: response.text });

    } catch (error: any) {
      console.error("AI Generation Error Details:", error);
      const errorMsg = error.message || error.toString() || "Failed to generate content";
      
      if (error.status === 403 || errorMsg.includes("leaked") || errorMsg.includes("PERMISSION_DENIED")) {
        return res.status(500).json({ 
          error: "لقد تم إيقاف مفتاح API الحالي بسبب تسريبه. يرجى إضافة مفتاح API جديد وصالح في قسم 'أسرار' (Secrets) أو من خلال Vercel.", 
          details: error.statusText || error.status || "403 Forbidden"
        });
      }

      if (error.status === 429 || errorMsg.includes("429") || errorMsg.includes("Quota") || errorMsg.includes("quota")) {
        return res.status(500).json({ 
          error: "لقد نفذ رصيد مفتاحك المجاني (Quota). لكي تعمل المعاينة هنا، عليك إضافة مفاتيحك الخاصة في قسم (أسرار Secrets) في هذه المنصة. أما في Vercel فسيعمل التطبيق إذا أضفت المتغيرات هناك.", 
          details: error.statusText || error.status || "429 Too Many Requests"
        });
      }

      res.status(500).json({ error: errorMsg, details: error.statusText || error.status });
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
