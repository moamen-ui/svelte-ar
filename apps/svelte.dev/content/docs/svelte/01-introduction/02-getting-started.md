---
title: "البدء"
---

نوصي باستخدام [SvelteKit](../kit) الذي يتيح لك [بناء أي شيء تقريبًا](../kit/project-types). وهو إطار العمل (framework) الرسمي للتطبيقات من فريق Svelte، ويعمل بالاعتماد على [Vite](https://vite.dev/). أنشئ مشروعًا جديدًا بالأمر:

```sh
npx sv create myapp
cd myapp
npm install
npm run dev
```

لا تقلق إن لم تكن تعرف Svelte بعد! يمكنك تجاهل الميزات الكثيرة التي يضيفها SvelteKit الآن، والتعمق فيها لاحقًا.

## بدائل SvelteKit [#Alternatives-to-SvelteKit]

يمكنك أيضًا استخدام Svelte مباشرةً مع Vite عبر [vite-plugin-svelte](https://github.com/sveltejs/vite-plugin-svelte)، وذلك بتنفيذ الأمر `npm create vite@latest` واختيار الخيار `svelte` (أو، في مشروع قائم، بإضافة الـ plugin إلى ملف `vite.config.js`). بعد ذلك يولّد الأمر `npm run build` ملفات HTML وJS وCSS داخل المجلد `dist`. وفي معظم الحالات ستحتاج غالبًا إلى [اختيار مكتبة للـ routing](/packages#routing) أيضًا.

>[!NOTE] يُستخدم Vite كثيرًا بمفرده لبناء [تطبيقات الصفحة الواحدة، أي SPA](../kit/glossary#SPA)، ويمكنك أيضًا [بناؤها باستخدام SvelteKit](../kit/single-page-apps).

وهناك أيضًا [plugins لأدوات bundler أخرى](/packages#bundler-plugins)، لكننا نوصي باستخدام Vite.

لإضافة Svelte إلى صفحات يخدمها backend غير مكتوب بـ JavaScript، مثل Rails أو Laravel، اتبع [دليل Vite للتكامل مع الـ backend](https://vite.dev/guide/backend-integration)، ثم اعرض الـ components داخل الصفحة باستخدام [`mount`](imperative-component-api#mount).

## أدوات المحرر [#Editor-tooling]

يتولى فريق Svelte صيانة [إضافة VS Code](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)، كما توجد تكاملات مع [محررات](https://sveltesociety.dev/collection/editor-support-c85c080efc292a34) وأدوات أخرى متنوعة.

يمكنك كذلك فحص شيفرتك من سطر الأوامر باستخدام [`npx sv check`](https://svelte.dev/docs/cli/sv-check).

## الحصول على المساعدة [#Getting-help]

لا تتردد في طلب المساعدة في [غرفة Discord](/chat)! ويمكنك أيضًا العثور على إجابات في [Stack Overflow](https://stackoverflow.com/questions/tagged/svelte).
