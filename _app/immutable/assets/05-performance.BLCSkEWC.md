---
title: "الأداء"
---

يبذل SvelteKit دون إعداد جهدًا كبيرًا ليجعل تطبيقاتك سريعة قدر الإمكان:

- الـ code splitting، بحيث لا يُحمَّل إلا الشيفرة التي تحتاجها الصفحة الحالية
- الـ preloading للـ assets، بحيث تُمنع الـ waterfalls (أي ملفات تطلب ملفات أخرى)
- الـ hashing لأسماء الملفات، بحيث يمكن عمل cache للـ assets إلى الأبد
- دمج الطلبات (request coalescing)، بحيث تُجمَّع البيانات المجلوبة من عدة server `load` functions منفصلة في طلب HTTP واحد
- التحميل بالتوازي (parallel)، بحيث تجلب universal `load` functions المنفصلة بياناتها في الوقت نفسه
- تضمين البيانات (data inlining)، بحيث يمكن إعادة استخدام الطلبات التي تُجرى بـ `fetch` أثناء الـ server-side rendering في المتصفح دون إرسال طلب جديد
- الـ invalidation المحافظ، بحيث لا يُعاد تشغيل `load` functions إلا عند الضرورة
- الـ prerendering (ويمكن ضبطه لكل route على حدة عند الحاجة)، بحيث تُقدَّم الصفحات التي لا تحتوي على بيانات ديناميكية (dynamic) فورًا
- الـ preloading للروابط، بحيث تُستبق متطلبات البيانات والشيفرة للتنقّل من جهة العميل (client)

ومع ذلك، لا نستطيع (حتى الآن) القضاء على جميع مصادر البطء. ولتحصل على أقصى أداء، ينبغي أن تنتبه إلى النصائح التالية.

## تشخيص المشكلات [#Diagnosing-issues]

يُعدّ [PageSpeed Insights](https://pagespeed.web.dev/) من Google، و[WebPageTest](https://www.webpagetest.org/) (للتحليل الأكثر تقدمًا)، من أفضل الوسائل لفهم سلوك الأداء في موقع نُشر بالفعل على الإنترنت.

ويتضمن متصفحك أيضًا أدوات مطوّرين مفيدة لتحليل موقعك، سواء كان منشورًا أو يعمل محليًا:

* Chrome - أدوات [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview#devtools) و[Network](https://developer.chrome.com/docs/devtools/network) و[Performance](https://developer.chrome.com/docs/devtools/performance)
* Edge - أدوات [Lighthouse](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/lighthouse/lighthouse-tool) و[Network](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/network/) و[Performance](https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/evaluate-performance/)
* Firefox - أدوات [Network](https://firefox-source-docs.mozilla.org/devtools-user/network_monitor/) و[Performance](https://hacks.mozilla.org/2022/03/performance-tool-in-firefox-devtools-reloaded/)
* Safari - [تحسين أداء صفحة الويب](https://developer.apple.com/library/archive/documentation/NetworkingInternetWeb/Conceptual/Web_Inspector_Tutorial/EnhancingyourWebpagesPerformance/EnhancingyourWebpagesPerformance.html)

لاحظ أن موقعك عند تشغيله محليًا في وضع `dev` سيسلك سلوكًا مختلفًا عن تطبيقك في الإنتاج، لذا أجرِ اختبارات الأداء في وضع [preview](building-your-app#Preview-your-app) بعد البناء.

### إضافة أدوات القياس [#Instrumenting]

إذا لاحظت في تبويب Network في متصفحك أن استدعاء الـ API يستغرق وقتًا طويلًا وأردت فهم السبب، فيمكنك تجهيز الـ backend بأدوات قياس مثل [OpenTelemetry](https://opentelemetry.io/) أو [Server-Timing headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Server-Timing).

## تحسين الـ assets [#Optimizing-assets]

### الصور [#Images]

غالبًا ما يكون تقليل حجم ملفات الصور من أكثر التغييرات تأثيرًا في أداء الموقع. يوفّر Svelte الـ package المسمّى `@sveltejs/enhanced-img`، الموضَّح في صفحة [الصور](images)، لتسهيل ذلك. كما أن Lighthouse مفيد في تحديد أكثر الصور إضرارًا بالأداء.

### الفيديوهات [#Videos]

قد تكون ملفات الفيديو كبيرة جدًا، لذا ينبغي توخّي عناية إضافية لضمان تحسينها:

- اضغط الفيديوهات بأدوات مثل [Handbrake](https://handbrake.fr/)، وفكّر في تحويلها إلى صيغ مناسبة للويب مثل `.webm` أو `.mp4`.
- يمكنك [عمل lazy loading للفيديوهات](https://web.dev/articles/lazy-loading-video) الموجودة أسفل الجزء المرئي من الصفحة باستخدام `preload="none"` (مع ملاحظة أن هذا سيبطئ التشغيل عندما يبدأه المستخدم _فعلًا_).
- أزل المسار الصوتي من الفيديوهات الصامتة باستخدام أداة مثل [FFmpeg](https://ffmpeg.org/).

### الخطوط [#Fonts]

يعمل SvelteKit تلقائيًا preload لملفات `.js` و`.css` الحرجة عندما يزور المستخدم صفحة، لكنه _لا_ يعمل preload للخطوط افتراضيًا، لأن ذلك قد يؤدي إلى تنزيل ملفات غير ضرورية (مثل أوزان الخطوط التي يشير إليها الـ CSS الخاص بك لكنها غير مستخدمة فعليًا في الصفحة الحالية). ومع ذلك، فإن عمل preload للخطوط بالشكل الصحيح قد يُحدث فرقًا كبيرًا في إحساس المستخدم بسرعة موقعك. في الـ hook المسمّى [`handle`](hooks#handle)، يمكنك استدعاء `resolve` مع مرشّح `preload` يشمل خطوطك:

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	return resolve(event, {
		preload: (asset) => {
			if (asset.type === 'font') {
				return asset.filename === 'node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2';
			}

			return true;
		}
	});
}
```

الخاصية `filename` هي اسم الملف المصدر نسبةً إلى جذر المشروع، وهي متاحة فقط عندما يكون `asset.type === 'font'`، لأن Vite يعمل bundling لملفات JS وCSS.

يمكنك تقليل حجم ملفات الخطوط عبر [تقسيمها إلى مجموعات فرعية (subsetting)](https://web.dev/learn/performance/optimize-web-fonts#subset_your_web_fonts).

## تقليل حجم الشيفرة [#Reducing-code-size]

### إصدار Svelte [#Svelte-version]

نوصي بتشغيل أحدث إصدار من Svelte. فـ Svelte 5 أصغر وأسرع من Svelte 4، الذي هو بدوره أصغر وأسرع من Svelte 3.

### الـ packages [#Packages]

يمكن أن يساعدك [`rollup-plugin-visualizer`](https://www.npmjs.com/package/rollup-plugin-visualizer) في معرفة أي الـ packages تساهم أكثر في حجم موقعك. وقد تجد أيضًا فرصًا لإزالة الشيفرة بفحص ناتج البناء يدويًا (استخدم `build: { minify: false }` في [إعدادات Vite](https://vitejs.dev/config/build-options.html#build-minify) لجعل الناتج مقروءًا، لكن تذكّر التراجع عن ذلك قبل نشر تطبيقك)، أو عبر تبويب Network في أدوات المطوّر بمتصفحك.

### السكربتات الخارجية [#External-scripts]

حاول تقليل عدد السكربتات الخارجية (third-party) العاملة في المتصفح. فمثلًا، بدلًا من استخدام تحليلات (analytics) تعتمد على JavaScript، فكّر في حلول تعمل من جهة الخادم، مثل التي تقدمها منصات كثيرة تتوفر لها SvelteKit adapters، ومنها [Cloudflare](https://www.cloudflare.com/web-analytics/) و[Netlify](https://docs.netlify.com/monitor-sites/site-analytics/) و[Vercel](https://vercel.com/docs/analytics).

ولتشغيل سكربتات الجهات الخارجية في Web Worker (مما يتجنب حجب الخيط الرئيسي)، استخدم [تكامل Partytown مع SvelteKit](https://partytown.qwik.dev/sveltekit/).

### التحميل الانتقائي [#Selective-loading]

الشيفرة المستوردة بتصريحات `import` الثابتة (static) تُجمَّع تلقائيًا مع بقية صفحتك. وإذا كان لديك جزء من الشيفرة لا تحتاجه إلا عند تحقق شرط معيّن، فاستخدم صيغة `import(...)` الديناميكية (dynamic) لعمل lazy loading للـ component بصورة انتقائية.

## التنقّل [#Navigation]

### الـ preloading [#Preloading]

يمكنك تسريع التنقّلات من جهة العميل (client) بعمل preload استباقي للشيفرة والبيانات اللازمة، باستخدام [خيارات الروابط](link-options). وهذا مضبوط افتراضيًا على العنصر (element) `<body>` عند إنشاء تطبيق SvelteKit جديد.

### البيانات غير الأساسية [#Non-essential-data]

بالنسبة إلى البيانات بطيئة التحميل التي لا تحتاجها فورًا، يمكن أن يحتوي الكائن (object) الذي تُرجعه `load` function على promises بدلًا من البيانات نفسها. وفي server `load` functions، سيؤدي ذلك إلى [عمل stream للبيانات](load#Streaming-with-promises) بعد التنقّل (أو بعد التحميل الأول للصفحة).

### منع الـ waterfalls [#Preventing-waterfalls]

من أكبر قاتلات الأداء ما يُعرف بالـ _waterfall_، وهو سلسلة من الطلبات (request) تُنفَّذ بالتتابع. ويمكن أن يحدث ذلك على الخادم أو في المتصفح، لكنه مكلف بصورة خاصة عند التعامل مع بيانات يجب أن تقطع مسافة أطول أو تمرّ عبر شبكات أبطأ، كمستخدم جوال يرسل طلبًا إلى خادم بعيد.

في المتصفح، يمكن أن تحدث الـ waterfalls عندما يطلق الـ HTML سلاسل من الطلبات، كأن يطلب الـ HTML ملف JS، فيطلب هذا ملف CSS، فيطلب هذا صورة خلفية وخط ويب. سيحل SvelteKit هذه الفئة من المشكلات إلى حد كبير نيابةً عنك بإضافة وسوم أو headers من نوع [`modulepreload`](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/modulepreload)، لكن عليك مراجعة [تبويب Network في أدوات المطوّر](#Diagnosing-issues) للتأكد مما إذا كانت هناك موارد إضافية تحتاج إلى preload.
- انتبه إلى هذا بصورة خاصة إذا كنت تستخدم [خطوط الويب](#Optimizing-assets-Fonts)، لأنها تحتاج إلى معالجة يدوية.
- تفعيل [وضع الـ SPA](single-page-apps) سيسبّب هذه الـ waterfalls. ففي وضع الـ SPA تُولَّد صفحة فارغة تجلب JavaScript الذي يحمّل الصفحة ويعرضها في النهاية. وينتج عن ذلك رحلات ذهاب وإياب إضافية عبر الشبكة قبل أن يمكن عرض بكسل واحد.

يمكن أن تحدث الـ waterfalls أيضًا في الاستدعاءات إلى الـ backend، سواء أُجريت من المتصفح أو من الخادم. فمثلًا، إذا أجرت universal `load` function استدعاءً للـ API لجلب المستخدم الحالي، ثم استخدمت التفاصيل من تلك الاستجابة (response) لجلب قائمة بالمحفوظات، ثم استخدمت _تلك_ الاستجابة لجلب تفاصيل كل واحد منها، فسينتهي الأمر بأن يجري المتصفح عدة طلبات متتابعة. وهذا قاتل للأداء، خصوصًا للمستخدمين الموجودين فعليًا بعيدًا عن الـ backend الخاص بك.
- لتفادي هذه المشكلة، استخدم [server `load` functions](load#Universal-vs-server) لإجراء الطلبات إلى خدمات الـ backend التي يعتمد عليها تطبيقك من الخادم بدلًا من المتصفح. لكن لاحظ أن server `load` functions ليست محصّنة هي الأخرى من الـ waterfalls (وإن كانت أقل كلفة بكثير، لأنها نادرًا ما تتضمن رحلات ذات زمن تأخير (latency) مرتفع). فمثلًا، إذا استعلمت من قاعدة البيانات عن المستخدم الحالي ثم استخدمت تلك البيانات لإجراء استعلام ثانٍ عن قائمة المحفوظات، فسيكون الأفضل أداءً عادةً إصدار استعلام واحد يستخدم database join.

## الاستضافة [#Hosting]

ينبغي أن يكون الـ frontend الخاص بك في مركز البيانات نفسه الذي يوجد فيه الـ backend لتقليل زمن التأخير (latency). وفي المواقع التي لا تملك backend مركزيًا، تدعم كثير من SvelteKit adapters النشر على الـ _edge_، أي معالجة طلبات كل مستخدم من خادم قريب منه. وقد يقلل هذا أزمنة التحميل كثيرًا. بل إن بعض الـ adapters يدعم [ضبط النشر لكل route على حدة](page-options#config). وينبغي أن تفكّر كذلك في تقديم الصور من CDN (وهي عادةً شبكات edge) — فمنصات الاستضافة التي تدعمها كثير من SvelteKit adapters تفعل ذلك تلقائيًا.

تأكد من أن مضيفك يستخدم HTTP/2 أو أحدث. ينشئ الـ code splitting في Vite عددًا كبيرًا من الملفات الصغيرة للاستفادة من الـ cache، وهذا يمنح أداءً ممتازًا، لكنه يفترض أن ملفاتك يمكن تحميلها بالتوازي عبر HTTP/2.

## قراءة إضافية [#Further-reading]

في معظم الأحوال، بناء تطبيق SvelteKit عالي الأداء هو نفسه بناء أي تطبيق ويب عالي الأداء. ويمكنك تطبيق المعلومات الواردة في مصادر الأداء العامة مثل [Core Web Vitals](https://web.dev/explore/learn-core-web-vitals) على أي تجربة ويب تبنيها.
