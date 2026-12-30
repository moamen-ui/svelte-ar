---
title: "مقدمة"
---

## قبل أن نبدأ [#Before-we-begin]

> [!NOTE] إن كنت جديدًا على Svelte أو SvelteKit، فننصحك بالاطلاع على [الدليل التفاعلي](/tutorial/kit).
>
> وإن واجهتك مشكلة، فاطلب المساعدة في [غرفة الدردشة على Discord](/chat).

## ما SvelteKit؟ [#What-is-SvelteKit]

SvelteKit إطار عمل (framework) للتطوير السريع لتطبيقات ويب قوية وعالية الأداء، ويعتمد على [Svelte](../svelte). إن كنت قادمًا من React فـ SvelteKit يشبه Next، وإن كنت قادمًا من Vue فهو يشبه Nuxt.

لمعرفة المزيد عن أنواع التطبيقات التي يمكنك بناؤها بـ SvelteKit، انظر [توثيق أنواع المشاريع](project-types).

## ما Svelte؟ [#What-is-Svelte]

باختصار، Svelte طريقة لكتابة الـ components الخاصة بواجهة المستخدم — مثل شريط التنقل أو قسم التعليقات أو نموذج (form) الاتصال — التي يراها المستخدمون ويتفاعلون معها في متصفحاتهم. يحوّل مصرّف (compiler) Svelte الـ components الخاصة بك إلى شيفرة JavaScript تعمل على توليد HTML الصفحة، وإلى CSS ينسّق الصفحة. لا يلزمك أن تعرف Svelte لتفهم بقية هذا الدليل، لكن معرفته تفيدك. وإن أردت أن تتعلم المزيد، فانظر [الدليل التفاعلي لـ Svelte](/tutorial).

## الفرق بين SvelteKit وSvelte [#SvelteKit-vs-Svelte]

يعرض Svelte الـ components الخاصة بواجهة المستخدم. يمكنك تركيب هذه الـ components وعرض صفحة كاملة باستخدام Svelte وحده، لكنك تحتاج إلى أكثر من Svelte لكتابة تطبيق كامل.

يساعدك SvelteKit على بناء تطبيقات الويب مع اتباع أفضل الممارسات الحديثة، ويقدّم حلولًا لتحديات التطوير الشائعة. فهو يوفّر كل شيء، من الوظائف الأساسية — مثل [router](glossary#Routing) يحدّث واجهتك عند الضغط على رابط — إلى القدرات الأكثر تقدمًا. وتشمل قائمة ميزاته الطويلة: [تحسينات البناء](https://vitejs.dev/guide/features.html#build-optimizations) التي تحمّل أقل قدر لازم من الشيفرة؛ و[الدعم دون اتصال](service-workers)؛ و[الـ preloading](link-options#data-sveltekit-preload-data) للصفحات قبل أن ينتقل المستخدم إليها؛ و[الـ rendering القابل للضبط](page-options) لمعالجة أجزاء مختلفة من تطبيقك على الخادم (server) عبر [SSR](glossary#SSR)، أو في المتصفح عبر [client-side rendering](glossary#CSR)، أو وقت البناء (build time) عبر [الـ prerendering](glossary#Prerendering)؛ و[تحسين الصور](images)؛ وغير ذلك الكثير. بناء تطبيق يلتزم بكل أفضل الممارسات الحديثة أمر شديد التعقيد، لكن SvelteKit يتولى كل الأعمال المملة نيابةً عنك لتتفرغ للجزء الإبداعي.

ينعكس أي تغيير في شيفرتك على المتصفح فورًا، فتحصل على تجربة تطوير فائقة السرعة وغنية بالميزات، وذلك بالاعتماد على [Vite](https://vitejs.dev/) مع [Svelte plugin](https://github.com/sveltejs/vite-plugin-svelte) لتنفيذ [Hot Module Replacement (HMR)](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/config.md#hot).
