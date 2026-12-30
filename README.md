<div dir="rtl">

# Svelte بالعربية

ترجمة عربية **غير رسمية** لتوثيق Svelte وSvelteKit المنشور على [svelte.dev](https://svelte.dev/).

**الموقع:** https://moamen-ui.github.io/svelte-ar/

هذا المشروع مستقل، ولا يتبع فريق Svelte، ولم يعتمده الفريق.

## عن الترجمة

- النص الأصلي من إعداد فريق Svelte والمساهمين فيه، والترجمة مبنية على ما عرضه svelte.dev عند إعدادها: النسخة [`1f255e8e`](https://github.com/sveltejs/svelte.dev/commit/1f255e8e4b10545b705c9f4fafee28b23a9cb658) بتاريخ 28 ديسمبر 2026. ونسخة كل مستودع من مستودعات التوثيق (Svelte وSvelteKit وCLI وأدوات الذكاء الاصطناعي) في [translation-base.json](translation-base.json).
- تُرجم التوثيق كله (205 صفحات)، والدليل التفاعلي لـ Svelte (76 تمرينًا)، و12 مقالًا من المدونة، والقوائم ونصوص الموقع **بأدوات الذكاء الاصطناعي**. وبعد الترجمة قورنت كل صفحة بالأصل الإنجليزي وصُحّحت بأداة ذكاء اصطناعي أيضًا، في مرة منفصلة. لم يراجعها مترجم، فقد تجد فيها أخطاء. عند الشك، ارجع إلى الأصل الإنجليزي.
- تبقى بالإنجليزية: أمثلة الشيفرة وتعليقاتها، والصور، وأوصاف الدوال والأنواع في صفحات المرجع، فهي مولّدة من الشيفرة المصدرية. أما خيارات `@sveltejs/kit/vite` ورسائل الأخطاء والتحذيرات فمترجمة.
- المصطلحات التقنية تبقى بالإنجليزية داخل النص العربي، وتجد مقابلها العربي في صفحة [المصطلحات](https://moamen-ui.github.io/svelte-ar/docs/svelte/arabic-terms)، وهي صفحة أضفناها وليست في التوثيق الأصلي. قواعد الترجمة في [TERMS.md](TERMS.md).

## ما يختلف عن الموقع الأصلي

- الموقع مبني من شيفرة svelte.dev نفسها، من اليمين إلى اليسار، وصفحاته ملفات ثابتة لا تحتاج إلى خادم.
- دليل SvelteKit التفاعلي غير موجود هنا، لأن تمارينه تحتاج إلى إعدادات خادم لا تتيحها GitHub Pages، وروابطه تقود إلى svelte.dev. وكذلك الـ playground وقائمة الحزم وبقية مقالات المدونة وملفات `llms.txt`.
- لم ننقل من الصفحة الرئيسية شعارات الشركات وصور الداعمين ونتائج الاستبيانات والفيديو.
- البحث يجد الكلمة العربية مع «الـ» ودونها، ومع التشكيل والهمزات ودونها.

## وجدت خطأ؟

افتح [بلاغًا في هذا المستودع](https://github.com/moamen-ui/svelte-ar/issues)، واذكر رابط الصفحة والجملة، والصياغة التي تقترحها إن وُجدت.

أما أخطاء النص الإنجليزي الأصلي فمكانها مستودعات [Svelte](https://github.com/sveltejs).

وتصلنا ملاحظات القرّاء عبر [PinSay](https://pinsay.dev)، ويُرسَل مع الملاحظة نصها وعنوان الصفحة والعنصر المختار ومقاس نافذة الصفحة والمتصفح والمنطقة الزمنية وصورة للصفحة، ولا يُرسَل الاسم ولا البريد الإلكتروني إلا إذا كتبهما القارئ. وإذا اختار القارئ «إبلاغ عن مشكلة» يصل أيضًا ما ظهر في الصفحة من أخطاء وعناوين طلباتها الأخيرة. ويُحمَّل زر PinSay نفسه من خادمها عند كل زيارة، فيصل إليها عنوان جهاز القارئ ونوع المتصفح كما يحدث مع أي سكربت خارجي.

## بناء الموقع

</div>

```bash
git clone https://github.com/moamen-ui/svelte-ar.git
cd svelte-ar
pnpm install --ignore-scripts
pnpm build      # apps/svelte.dev/build
pnpm preview    # http://localhost:4321/svelte-ar/
```

<div dir="rtl">

الملف [site.json](site.json) يجمع كل ما يخص مكان النشر: العنوان، ومنه المسار الأساسي، والشريط العلوي والتذييل وعدّاد الزيارات وزر PinSay.

عند التحديث إلى نسخة أحدث من التوثيق، غيّر `UPSTREAM_COMMIT` والملف `translation-base.json`، ومنه يأخذ الموقع التاريخ والنسخة في الشريط أعلى الصفحات.

## الترخيص

- **التوثيق وترجمته وشيفرة الموقع:** [رخصة MIT](LICENSE)، والأصل من مستودعات Svelte، مع إشعارات حقوق النشر الخاصة بها. التغييرات: الترجمة، وتحويل الموقع إلى صفحات ثابتة من اليمين إلى اليسار.
- **خط ثمانية (Thmanyah Sans):** ملك لـ[ثمانية](https://font.thmanyah.com/) وله ترخيصه الخاص، ونستخدمه هنا بإذن. **لا يشمله ترخيص هذا المستودع**، فلا تأخذ ملفاته من هنا، بل من موقعه الرسمي.
- اسم Svelte وشعاره لأصحابهما، ويُستخدمان هنا للدلالة على موضوع التوثيق فقط.

من إعداد مشروع [تعريب](https://github.com/moamen-ui/taareeb).

</div>

---

## In English

An **unofficial** Arabic translation of the Svelte and SvelteKit documentation ([svelte.dev](https://svelte.dev/)), for https://moamen-ui.github.io/svelte-ar/. It is not affiliated with or endorsed by the Svelte team.

- **Translation:** all documentation (205 pages), the Svelte tutorial (76 exercises), 12 blog posts, the menus and the texts of the site, made with AI tools. Each page was then compared with the English and corrected in a separate pass, also by an AI tool. No human translator has reviewed it. Based on what svelte.dev showed at commit [`1f255e8e`](https://github.com/sveltejs/svelte.dev/commit/1f255e8e4b10545b705c9f4fafee28b23a9cb658) (2026-12-28); the commits of the source repositories are in [translation-base.json](translation-base.json).
- **Stays in English:** code and its comments, pictures, and the descriptions of functions and types on the reference pages, which are generated from the source code. The options of `@sveltejs/kit/vite` and the error and warning messages are translated.
- **Terms:** technical terms stay in English inside the Arabic text. The page [المصطلحات](https://moamen-ui.github.io/svelte-ar/docs/svelte/arabic-terms) (glossary) gives their Arabic equivalents; it is our addition.
- **Site:** the code of svelte.dev itself, right to left and static. The SvelteKit tutorial is left out, because its exercises need HTTP headers that GitHub Pages cannot send; it is linked on svelte.dev, and so are the playground, the packages, the other blog posts and the `llms.txt` files. Company logos, photos of supporters, survey results and the video of the home page were not copied.
- **Licence:** the original is by the Svelte contributors, under the [MIT licence](LICENSE); so are the translation and the changes.
- **Typeface:** Thmanyah Sans belongs to [Thmanyah](https://font.thmanyah.com/) and has its own licence. It is used here with permission and is **not** covered by this repository's licence. Do not take the font files from here.
- **Mistakes:** please [open an issue](https://github.com/moamen-ui/svelte-ar/issues).
- **Feedback:** remarks from readers are received through [PinSay](https://pinsay.dev). A remark comes with its text, the page address, the chosen element, the window size, the browser, the time zone and a picture of the page; the name and email only when the reader writes them. With a bug report, the page's errors and recent request addresses come too. The PinSay button itself is loaded from its server on every visit, so it receives the reader's device address and browser type then, as with any external script.

Made by [Taareeb](https://github.com/moamen-ui/taareeb).
