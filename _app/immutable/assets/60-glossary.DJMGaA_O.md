---
title: "مسرد SvelteKit"
---

تقدّم نواة SvelteKit محرك عرض (rendering) قابلًا للضبط بدرجة عالية. يشرح هذا القسم بعض المصطلحات المستخدمة عند الحديث عن الـ rendering. ويوجد في التوثيق أعلاه مرجع لضبط هذه الخيارات.

## CSR

الـ client-side rendering (CSR) هو توليد محتوى الصفحة في المتصفح باستخدام JavaScript.

يستخدم SvelteKit الـ client-side rendering افتراضيًا بعد تحميل المستند الأولي، لكن يمكنك إيقاف JavaScript عبر [خيار الصفحة `csr = false`](page-options#csr).

## Edge

يعني الـ rendering على الـ edge عرض التطبيق داخل شبكة توصيل المحتوى (CDN) القريبة من المستخدم. وبذلك يقطع الطلب (request) والاستجابة (response) الخاصان بالصفحة مسافة أقصر، فيقل زمن التأخير (latency).

## التطبيق الهجين [#Hybrid-app]

يستخدم SvelteKit افتراضيًا نمط عرض هجينًا: يحمّل الـ HTML الأولي من الخادم (server) عبر الـ SSR، ثم يحدّث محتوى الصفحة في التنقلات (navigation) اللاحقة عبر الـ client-side rendering (CSR).

## Hydration

تحتفظ الـ components في Svelte ببعض الحالة (state) وتحدّث الـ DOM عندما تتحدث هذه الحالة. وعند جلب البيانات أثناء الـ SSR، يحتفظ SvelteKit بهذه البيانات افتراضيًا ويرسلها إلى العميل (client) مع الـ HTML الذي عرضه الخادم (server). بعدها تُهيَّأ الـ components على العميل بتلك البيانات دون الحاجة إلى استدعاء الـ API endpoints نفسها مرة أخرى. ثم يتحقق Svelte من أن الـ DOM في الحالة المتوقعة، ويربط مستمعي الأحداث (event listener)، وتسمى هذه العملية hydration. وبعد أن يكتمل الـ hydration للـ components، تستطيع التفاعل مع تغيّر الـ props كأي component جديد في Svelte.

يعمل SvelteKit hydrate للصفحات افتراضيًا، لكن يمكنك إيقاف JavaScript عبر [خيار الصفحة `csr = false`](page-options#csr).

## ISR

تتيح الـ incremental static regeneration (ISR) توليد صفحات ثابتة (static) في موقعك عندما يطلبها الزوار، دون إعادة نشر الموقع. وقد يقلل ذلك وقت البناء (build time) مقارنةً بمواقع [SSG](#SSG) ذات العدد الكبير من الصفحات. ويمكنك [استخدام ISR مع `adapter-vercel`](adapter-vercel#Incremental-Static-Regeneration).

## MPA

التطبيقات التقليدية التي تعرض كل صفحة على الخادم (server)، مثل التطبيقات المكتوبة بلغات غير JavaScript، تُسمى غالبًا multi-page apps (MPA).

## Prerendering

الـ prerendering هو حساب محتوى الصفحة وقت البناء (build time) وحفظ الـ HTML لعرضه لاحقًا. وله فوائد الصفحات التقليدية التي يعرضها الخادم (server)، مع تجنّب إعادة حساب الصفحة لكل زائر، فيتوسع تقريبًا دون تكلفة مع ازدياد عدد الزوار. أما المقايضة (trade-off) فهي أن عملية البناء تصبح أكثر كلفة، وأن المحتوى الذي عُمل له prerender لا يمكن تحديثه إلا ببناء نسخة جديدة من التطبيق ونشرها.

ولكي يكون المحتوى prerenderable، يجب أن يحصل أي مستخدمين يطلبانه مباشرة على المحتوى نفسه من الخادم، وألا تحتوي الصفحة على [actions](form-actions). لاحظ أنه لا يزال بإمكانك عمل prerender للمحتوى الذي يُحمَّل بحسب الـ params الخاصة بالصفحة، ما دام جميع المستخدمين سيرون المحتوى نفسه. ويُعرف عمل prerender لكل صفحات تطبيقك أيضًا باسم [Static Site Generation](#SSG).

والصفحات التي عُمل لها prerender لا تقتصر على المحتوى الثابت (static)، فيمكنك بناء صفحات مخصصة للمستخدم إذا جُلبت بيانات خاصة به وعُرضت على العميل (client). لكن ذلك مقيّد بأنك ستواجه عيوب عدم استخدام الـ SSR لذلك المحتوى، كما ورد أعلاه.

يمكنك في SvelteKit التحكم في الـ prerendering عبر [خيار الصفحة `prerender`](page-options#prerender) وعبر [إعداد `prerender`](@sveltejs-kit-vite#prerender) في الـ plugin الخاص بـ SvelteKit داخل الملف `vite.config.js`.


## PWA

الـ progressive web app (PWA) هو تطبيق يُبنى باستخدام الـ web APIs وتقنياتها، لكنه يعمل كتطبيق للجوال أو سطح المكتب. ويمكن [تثبيت المواقع المقدَّمة كـ PWAs](https://web.dev/learn/pwa/installation)، مما يتيح لك إضافة اختصار للتطبيق على مشغّل التطبيقات أو الشاشة الرئيسية أو قائمة «ابدأ». وتستخدم كثير من الـ PWAs الـ [service workers](service-workers) لبناء قدرات العمل دون اتصال.

## Routing

عندما تنتقل إلى صفحة جديدة، بالضغط على رابط أو باستخدام زري الأمام والخلف في المتصفح، يعترض SvelteKit افتراضيًا محاولة التنقّل (navigation) ويتولاها بنفسه، بدل أن يدع المتصفح يرسل طلبًا (request) إلى الخادم (server) لجلب الصفحة المقصودة. ثم يحدّث SvelteKit المحتوى المعروض على العميل (client) بعرض الـ component الخاص بالصفحة الجديدة، وقد يستدعي هذا الـ component بدوره الـ API endpoints اللازمة. وتسمى عملية تحديث الصفحة على العميل استجابةً لمحاولة التنقّل client-side routing.

يستخدم SvelteKit الـ client-side routing افتراضيًا، لكن يمكنك تجاوزه عبر [`data-sveltekit-reload`](link-options#data-sveltekit-reload).

## SPA

الـ single-page app (SPA) هو تطبيق تحمّل فيه كل الطلبات (request) إلى الخادم (server) ملف HTML واحدًا، ثم يجري الـ client-side rendering بحسب الـ URL المطلوب. ويجري كل التنقّل (navigation) على العميل (client) في عملية تسمى client-side routing، فيتحدث محتوى كل صفحة وتبقى عناصر (element) الـ layout المشتركة دون تغيير يُذكر. وحين نشير إلى الـ SPA في هذا الموقع، فنحن نقصد هذا التعريف، أي أن الـ SPA يقدّم هيكلًا فارغًا عند الطلب الأول. ولا ينبغي الخلط بينه وبين [التطبيق الهجين](#Hybrid-app) الذي يقدّم HTML عند الطلب الأول. وللـ SPA أثر كبير على الأداء، لأنه يفرض رحلتين عبر الشبكة قبل أن يبدأ العرض. ولأن نمط الـ SPA يضر بالأداء وبالـ SEO ضررًا كبيرًا، فلا نوصي به إلا في حالات محدودة جدًا، كأن يُغلَّف داخل تطبيق للجوال.

يمكنك في SvelteKit [بناء SPAs باستخدام `adapter-static`](single-page-apps).

## SSG

الـ Static Site Generation (SSG) مصطلح يشير إلى موقع يُعمل prerender لكل صفحاته. ومن فوائد ذلك أنك لا تحتاج إلى صيانة خوادم (server) أو الدفع مقابلها لتنفيذ الـ SSR. فبعد التوليد يمكن تقديم الموقع من الـ CDNs، فيكون زمن وصول أول بايت (time to first byte) ممتازًا. ويُشار إلى أسلوب التقديم هذا غالبًا باسم JAMstack.

يمكنك في SvelteKit توليد موقع ثابت باستخدام [`adapter-static`](adapter-static)، أو بضبط كل صفحة ليُعمل لها [prerender](#Prerendering) عبر [خيار الصفحة `prerender`](page-options#prerender) أو [إعداد `prerender`](@sveltejs-kit-vite#prerender) في الـ plugin الخاص بـ SvelteKit داخل الملف `vite.config.js`.

## SSR

الـ server-side rendering (SSR) هو توليد محتوى الصفحة على الخادم (server). ويُفضَّل كثيرًا، لأجل الأداء والـ SEO، إرجاع محتوى الصفحة من الخادم عبر الـ SSR أو الـ prerendering. فهو يحسّن الأداء كثيرًا بتجنّب الرحلات الإضافية عبر الشبكة التي يحتاجها الـ SPA، ويجعل تطبيقك متاحًا للمستخدمين إذا تعطّل JavaScript أو عُطّل، وهذا يحدث [أكثر مما تظن](https://kryogenix.org/code/browser/everyonehasjs.html). وبعض محركات البحث تستطيع فهرسة المحتوى المولَّد ديناميكيًا على العميل (client)، لكن ذلك يستغرق غالبًا وقتًا أطول حتى في هذه الحالات.

في SvelteKit، يُعمل الـ SSR لطلب الصفحة الأول افتراضيًا. ويمكنك تعطيل الـ SSR عبر [خيار الصفحة `ssr`](page-options#ssr).
