---
title: "إنشاء مشروع"
---

أسهل طريقة لبدء بناء تطبيق SvelteKit هي تشغيل `npx sv create`:

```sh
npx sv create my-app
cd my-app
npm run dev
```

ينشئ الأمر الأول هيكل مشروع جديد في المجلد `my-app`، ويسألك إن كنت تريد إعداد بعض الأدوات الأساسية مثل TypeScript. انظر [توثيق الـ CLI](/docs/cli/overview) لمعرفة هذه الخيارات، و[صفحة التكاملات](./integrations) لمعرفة كيفية إعداد أدوات إضافية. بعد ذلك يشغّل `npm run dev` الـ dev server على [localhost:5173](http://localhost:5173) — تأكد من تثبيت الـ dependencies قبل تشغيله إن لم تفعل ذلك أثناء إنشاء المشروع.

هناك مفهومان أساسيان:

- كل صفحة في تطبيقك هي [Svelte](../svelte) component
- تنشئ الصفحات بإضافة ملفات إلى المجلد `src/routes` في مشروعك. تُعرض هذه الصفحات على الخادم (server) لتكون أول زيارة للمستخدم إلى تطبيقك أسرع ما يمكن، ثم يتولى تطبيق يعمل على العميل (client) زمام الأمور

جرّب تعديل الملفات لتفهم كيف يعمل كل شيء.

## إعداد المحرر [#Editor-setup]

نوصي باستخدام [Visual Studio Code (المعروف أيضًا بـ VS Code)](https://code.visualstudio.com/download) مع [إضافة Svelte](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)، لكن [هناك دعمًا لعدد كبير من المحررات الأخرى أيضًا](https://sveltesociety.dev/collection/editor-support-c85c080efc292a34).
