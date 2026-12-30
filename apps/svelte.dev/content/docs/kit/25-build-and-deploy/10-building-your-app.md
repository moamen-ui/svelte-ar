---
title: "بناء تطبيقك"
---

يحدث بناء تطبيق SvelteKit على مرحلتين، وكلتاهما تحدثان عند تشغيل `vite build` (عادةً عبر `npm run build`).

أولًا، ينشئ Vite نسخة إنتاج محسّنة (optimized) من شيفرة الخادم (server) وشيفرة المتصفح والـ service worker (إن كان لديك واحد). ويُنفَّذ [الـ prerendering](page-options#prerender) في هذه المرحلة إن كان مناسبًا.

ثانيًا، يأخذ الـ _adapter_ نسخة الإنتاج هذه ويهيّئها للبيئة المستهدفة — وفي الصفحات التالية مزيد من التفاصيل عن ذلك.

## أثناء البناء [#During-the-build]

يحمّل SvelteKit ملفات `+page/layout(.server).js` لديك (وكل الملفات التي تستوردها) لتحليلها أثناء البناء. وأي شيفرة يجب ألا تُنفَّذ في هذه المرحلة عليها أن تتحقق من أن قيمة `building` المستوردة من [`$app/env`]($app-env) تساوي `false`:

```js
+++import { building } from '$app/env';+++
import { initialiseDatabase } from '#lib/server/database.js';

+++if (!building) {+++
	initialiseDatabase();
+++}+++

export function load() {
	// ...
}
```

## معاينة تطبيقك [#Preview-your-app]

بعد البناء، يمكنك عرض نسخة الإنتاج محليًا بالأمر `vite preview` (عبر `npm run preview`). وإذا لم يوفّر الـ adapter تنفيذه الخاص لـ `vite preview`، فسيشغّل هذا الأمر التطبيق على Node، ولذلك فهو لا يطابق التطبيق المنشور تمامًا. وبالتالي قد لا تنطبق التعديلات الخاصة بالـ adapter، مثل [الكائن (object) `platform`](adapters#Platform-specific-context).
