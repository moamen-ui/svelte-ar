---
title: "الـ modules الخاصة بالخادم"
---

كصديق جيد، يحفظ SvelteKit أسرارك. فعندما تكتب الـ backend والـ frontend في المستودع نفسه، يسهل أن تستورد بيانات حساسة إلى شيفرة الـ frontend عن غير قصد — مثل متغيرات البيئة (environment variable) التي تحتوي على مفاتيح API. ويوفّر SvelteKit طريقة تمنع ذلك منعًا تامًا: الـ modules الخاصة بالخادم.

## متغيرات البيئة الخاصة [#Private-environment-variables]

لا يمكن استيراد الـ module [`$app/env/private`](environment-variables) إلا في modules تعمل على الخادم فقط، مثل [`hooks.server.js`](hooks) أو [`+page.server.js`](routing#page-page.server.js).

## أدوات مساعدة خاصة بالخادم [#Server-only-utilities]

وبالمثل، لا يمكن استيراد الـ module [`$app/server`]($app-server)، الذي يحتوي الدالة (function) [`read`]($app-server#read) لقراءة الـ assets من نظام الملفات، إلا في شيفرة تعمل على الخادم.

## الـ modules الخاصة بك [#Your-modules]

يمكنك جعل أي module خاصًا بالخادم بطريقتين:

- أضف مقطع `server` إلى اسم الملف، مثل `server.js` أو `secrets.server.ts`. وهذا يصلح لأي ملف في مجلد المشروع.
- ضعه في مجلد باسم `server` في أي موضع من مشروعك عدا داخل `src/routes` أو مجلد `static`، مثل `src/lib/server/config.js` أو `src/lib/data/server/user/profile.js`.

> [!LEGACY]
>  في SvelteKit 2 كانت مجلدات `server` معتمدة داخل مجلد `src/lib` فقط.

> [!NOTE] الـ modules الواقعة خارج مجلد العمل، وتلك الموجودة داخل `node_modules` (مثل الـ packages القادمة من npm)، _لا_ تخضع لهذه القواعد. وإذا أردت نشر package يحتوي module خاصًا بالخادم، فأضف `import '$app/server'` في أعلى ذلك الملف.

## كيف تعمل [#How-it-works]

كلما وُجدت شيفرة موجَّهة للعموم تستورد شيفرة خاصة بالخادم (سواء بصورة مباشرة أو غير مباشرة)...

```js
// @errors: 7005
/// file: #lib/server/secrets.js
export const atlantisCoordinates = [/* redacted */];
```

```js
// @errors: 2307 7006 7005
/// file: src/routes/utils.js
export { atlantisCoordinates } from '#lib/server/secrets.js';

export const add = (a, b) => a + b;
```

```html
/// file: src/routes/+page.svelte
<script>
	import { add } from './utils.js';
</script>
```

...فسيرمي SvelteKit خطأ:

```
Cannot import #lib/server/secrets.ts into code that runs in the browser, as this could leak sensitive information.

 src/routes/+page.svelte imports
  src/routes/utils.js imports
   #lib/server/secrets.ts

If you're only using the import as a type, change it to `import type`.
```

مع أن الشيفرة الموجَّهة للعموم — `src/routes/+page.svelte` — لا تستخدم إلا الـ export المسمّى `add` ولا تستخدم الـ export السري `atlantisCoordinates`، فإن الشيفرة السرية قد تنتهي ضمن JavaScript الذي ينزّله المتصفح، ولذلك تُعدّ سلسلة الاستيراد غير آمنة.

وتعمل هذه الميزة أيضًا مع الاستيراد الديناميكي (dynamic)، حتى لو كان مسار الاستيراد مركّبًا، مثل ``await import(`./${foo}.js`)``.

> [!NOTE] لا تفرّق أطر العمل (framework) المخصصة للـ unit test، مثل Vitest، بين الشيفرة الخاصة بالخادم والشيفرة الموجَّهة للعموم. ولهذا السبب يُعطَّل رصد الاستيراد غير المسموح به عند تشغيل الاختبارات، ويُعرف ذلك من القيمة `process.env.TEST === 'true'`.

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: متغيرات البيئة](/tutorial/kit/env-static-private)
