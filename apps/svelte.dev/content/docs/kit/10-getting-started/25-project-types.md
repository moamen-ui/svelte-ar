---
title: "أنواع المشاريع"
---

يوفّر SvelteKit إمكانية ضبط الـ rendering، مما يتيح لك بناء مشروعك ونشره بعدة طرق مختلفة. يمكنك بناء جميع أنواع التطبيقات الواردة أدناه وغيرها بـ SvelteKit. إعدادات الـ rendering لا تستبعد بعضها بعضًا، ويمكنك اختيار الطريقة المثلى لعرض كل جزء من تطبيقك.

إن لم تكن لديك طريقة محددة تريد بناء تطبيقك بها، فلا تقلق! الـ adapter الذي تختاره، مع قدر يسير من الإعدادات، هو ما يتحكم في طريقة بناء تطبيقك ونشره وعرضه، ويمكنك تغيير ذلك في أي وقت لاحقًا. أما [بنية المشروع](project-structure) والـ [routing](glossary#Routing) فيبقيان كما هما أيًّا كان نوع المشروع الذي تختاره.

## الـ rendering الافتراضي [#Default-rendering]

افتراضيًا، عندما يزور المستخدم موقعًا، يعرض SvelteKit الصفحة الأولى بـ [server-side rendering (SSR)](glossary#SSR)، ويعرض الصفحات اللاحقة بـ [client-side rendering (CSR)](glossary#CSR). يحسّن استخدام SSR في العرض الأول ظهور الموقع في محركات البحث (SEO) والأداء الذي يلمسه المستخدم عند التحميل الأول للصفحة. بعد ذلك يتولى الـ client-side rendering تحديث الصفحة دون إعادة عرض الـ components المشتركة، وهذا أسرع في العادة ويزيل الوميض عند التنقل بين الصفحات. وقد سُميت التطبيقات المبنية بهذا الأسلوب الهجين في العرض أيضًا [التطبيقات الانتقالية (transitional apps)](https://2021.jamstackconf.com/talk/c17544108e71/transitional-apps/).

## توليد المواقع الثابتة [#Static-site-generation]

يمكنك استخدام SvelteKit بوصفه [static site generator (SSG)](glossary#SSG) يعمل [prerender](glossary#Prerendering) لموقعك بالكامل بعرض ثابت باستخدام [`adapter-static`](adapter-static). ويمكنك أيضًا استخدام [الخيار prerender](page-options#prerender) لعمل prerender لبعض الصفحات فقط، ثم اختيار adapter آخر لعرض الصفحات الأخرى ديناميكيًا على الخادم (server).

قد تتعامل الأدوات المصممة لتوليد المواقع الثابتة وحدها مع عملية الـ prerendering على نطاق أوسع وبكفاءة أكبر وقت البناء (build time) عند عرض عدد كبير جدًا من الصفحات. وعند العمل على مواقع ثابتة كبيرة جدًا، يمكنك تفادي طول مدة البناء باستخدام [Incremental Static Regeneration (ISR) إذا كنت تستخدم `adapter-vercel`](adapter-vercel#Incremental-Static-Regeneration). وعلى خلاف مولّدات المواقع الثابتة المصممة لهذا الغرض وحده، يتيح لك SvelteKit المزج بين أنواع مختلفة من الـ rendering في صفحات مختلفة بسلاسة.

## تطبيق الصفحة الواحدة [#Single-page-app]

تعتمد [الـ SPAs](glossary#SPA) على [client-side rendering (CSR)](glossary#CSR) وحده. يمكنك [بناء الـ SPAs](single-page-apps) بـ SvelteKit. وكما في كل أنواع تطبيقات SvelteKit، يمكنك كتابة الـ backend بـ SvelteKit أو [بلغة أخرى أو إطار عمل (framework) آخر](#Separate-backend). وإن كنت تبني تطبيقًا بلا backend أو بـ [backend منفصل](#Separate-backend)، فيمكنك ببساطة تجاوز الأجزاء من التوثيق التي تتحدث عن ملفات `server` وتجاهلها.

## تطبيق متعدد الصفحات [#Multi-page-app]

لا يُستخدم SvelteKit عادةً لبناء [تطبيقات تقليدية متعددة الصفحات](glossary#MPA). ومع ذلك يمكنك استخدام [`data-sveltekit-reload`](link-options#data-sveltekit-reload) لعرض كل الروابط على الخادم (server) بكتابة `<body data-sveltekit-reload>`، أو لعرض روابط محددة بوضعه في موضع أدق. لا يزيل هذا الـ router الذي يعمل على العميل، لكن إن لم تكن بحاجة إلى JavaScript في صفحة ما فيمكنك إزالة كل JavaScript منها بـ [`csr = false`](page-options#csr)، وعندها تُعرض أي روابط فيها على الخادم عند الضغط عليها.

## الـ backend المنفصل [#Separate-backend]

إن كان الـ backend مكتوبًا بلغة أخرى مثل Go أو Java أو PHP أو Ruby أو Rust أو C#، فهناك عدة طرق لنشر تطبيقك. الطريقة التي نوصي بها أكثر هي نشر الـ frontend المبني بـ SvelteKit بمعزل عن الـ backend باستخدام `adapter-node` أو adapter خاص بـ serverless. ويفضّل بعض المستخدمين ألا تكون لديهم عملية منفصلة يديرونها، فينشرون تطبيقهم بوصفه [SPA](single-page-apps) يقدّمه خادم الـ backend الخاص بهم، لكن انتبه إلى أن تطبيقات الصفحة الواحدة أسوأ من حيث SEO والأداء.

وإن كنت تستخدم backend خارجيًا، فيمكنك ببساطة تجاوز الأجزاء من التوثيق التي تتحدث عن ملفات `server` وتجاهلها. وقد ترغب أيضًا في الرجوع إلى [الأسئلة الشائعة عن كيفية إرسال طلبات إلى backend منفصل](faq#How-do-I-use-a-different-backend-API-server).

## تطبيق serverless [#Serverless-app]

من السهل تشغيل تطبيقات SvelteKit على منصات serverless. [الـ adapter الافتراضي دون إعداد](adapter-auto) يشغّل تطبيقك تلقائيًا على عدد من المنصات المدعومة، أو يمكنك استخدام [`adapter-vercel`](adapter-vercel) أو [`adapter-netlify`](adapter-netlify) أو [`adapter-cloudflare`](adapter-cloudflare) للحصول على إعدادات خاصة بكل منصة. كما تتيح لك [الـ adapters التي يقدمها المجتمع](/packages#sveltekit-adapters) نشر تطبيقك على أي بيئة serverless تقريبًا. وبعض هذه الـ adapters، مثل [`adapter-vercel`](adapter-vercel) و[`adapter-netlify`](adapter-netlify)، يوفّر الخيار `edge` لدعم [edge rendering](glossary#Edge) بزمن استجابة أقل.

## خادمك الخاص [#Your-own-server]

يمكنك النشر على خادمك الخاص أو على VPS باستخدام [`adapter-node`](adapter-node).

## الحاوية [#Container]

يمكنك استخدام [`adapter-node`](adapter-node) لتشغيل تطبيق SvelteKit داخل حاوية مثل Docker أو LXC.

## المكتبة [#Library]

يمكنك إنشاء مكتبة تستخدمها تطبيقات Svelte الأخرى بالـ add-on المسمّى [`@sveltejs/package`](packaging) الخاص بـ SvelteKit، وذلك باختيار خيار المكتبة عند تشغيل [`sv create`](/docs/cli/sv-create).

## تطبيق يعمل دون اتصال [#Offline-app]

يدعم SvelteKit الـ [service workers](service-workers) دعمًا كاملًا، مما يتيح لك بناء أنواع كثيرة من التطبيقات مثل التطبيقات التي تعمل دون اتصال و[تطبيقات الويب التقدمية](glossary#PWA).

## تطبيق الجوال [#Mobile-app]

يمكنك تحويل [SvelteKit SPA](single-page-apps) إلى تطبيق جوال باستخدام [Tauri](https://v2.tauri.app/start/frontend/sveltekit/) أو [Capacitor](https://capacitorjs.com/solution/svelte). وتتوفر ميزات الجوال مثل الكاميرا وتحديد الموقع الجغرافي والإشعارات الفورية عبر plugins لكلتا المنصتين.

تعمل منصات تطوير الجوال هذه بتشغيل خادم ويب محلي ثم تقديم تطبيقك على الهاتف كما يفعل مضيف ثابت. وقد تجد أن الخيار [`bundleStrategy: 'single'`](@sveltejs-kit-vite#output) مفيد لتقليل عدد الطلبات. فمثلًا، وقت كتابة هذا النص، يستخدم الخادم المحلي في Capacitor بروتوكول HTTP/1، وهو يحدّ من عدد الاتصالات التي تعمل في الوقت نفسه (concurrent).

## تطبيق سطح المكتب [#Desktop-app]

يمكنك تحويل [SvelteKit SPA](single-page-apps) إلى تطبيق سطح مكتب باستخدام [Tauri](https://v2.tauri.app/start/frontend/sveltekit/) أو [Wails](https://wails.io/docs/guides/sveltekit/) أو [Electron](https://www.electronjs.org/).

## إضافة للمتصفح [#Browser-extension]

يمكنك بناء إضافات للمتصفح باستخدام [`adapter-static`](adapter-static) أو [الـ adapters التي يقدمها المجتمع](/packages#sveltekit-adapters) والمصممة خصيصًا للإضافات.

## الأجهزة المدمجة [#Embedded-device]

بفضل كفاءة الـ rendering في Svelte، يمكن تشغيله على الأجهزة منخفضة الطاقة. وقد تحدّ الأجهزة المدمجة مثل المتحكمات الدقيقة والتلفزيونات من عدد الاتصالات التي تعمل في الوقت نفسه (concurrent). ولتقليل عدد الطلبات في الوقت نفسه، قد تجد أن الخيار [`bundleStrategy: 'single'`](@sveltejs-kit-vite#output) مفيد في إعداد النشر هذا.
