---
title: "بنية المشروع"
---

يبدو مشروع SvelteKit النموذجي هكذا:

```tree
my-project/
├ src/
│ ├ lib/
│ │ └ [your lib files]
│ ├ routes/
│ │ └ [your routes]
│ ├ service-worker/
│ │ ├ index.js
│ │ └ tsconfig.json
│ ├ app.html
│ ├ error.html
│ ├ hooks.client.js
│ ├ hooks.server.js
│ ├ instrumentation.server.js
│ └ params.js
├ static/
│ └ [your static assets]
├ tests/
│ └ [your tests]
├ package.json
├ tsconfig.json
└ vite.config.js
```

ستجد أيضًا ملفات شائعة مثل `.gitignore` و`.npmrc` (وكذلك `.prettierrc` و`eslint.config.js` وغيرها، إن اخترت هذه الخيارات عند تشغيل `npx sv create`).

## ملفات المشروع [#Project-files]

### src

يحتوي المجلد `src` على لبّ مشروعك. كل ما فيه اختياري عدا `src/routes` و`src/app.html`.

- `lib` يحتوي على شيفرة المكتبة الخاصة بك (الأدوات المساعدة والـ components)، ويمكن استيرادها عبر الاسم البديل (alias) [`#lib`]($lib)، أو تجميعها للتوزيع باستخدام [`svelte-package`](packaging)
  - المجلدات المسمّاة `server`، على أي عمق، تجعل كل شيفرة بداخلها [خاصة بالخادم](server-only-modules). وسيمنعك SvelteKit من استيرادها في شيفرة العميل (client).
- `routes` يحتوي على الـ [routes](routing) الخاصة بتطبيقك. ويمكنك أيضًا وضع الـ components الأخرى التي تُستخدم داخل route واحد فقط هنا
- `service-worker` يحتوي على الـ [service worker](service-workers) الخاص بك
- `app.html` هو الـ template الخاص بصفحتك — مستند HTML يحتوي على العناصر النائبة (placeholder) التالية:
  - `%sveltekit.head%` — عناصر `<link>` و`<script>` التي يحتاج إليها التطبيق، إضافةً إلى أي محتوى في `<svelte:head>`
  - `%sveltekit.body%` — الـ markup الخاص بالصفحة المعروضة. ينبغي أن يوضع داخل `<div>` أو عنصر آخر، لا مباشرةً داخل `<body>`، تفاديًا للأخطاء التي تسببها إضافات المتصفح حين تحقن عناصر تُتلفها عملية الـ hydration بعد ذلك. وسيحذّرك SvelteKit أثناء التطوير إن لم يكن الأمر كذلك
  - `%sveltekit.assets%` — إما [`paths.assets`](@sveltejs-kit-vite#paths) إن حُدّد، أو مسار نسبي إلى [`paths.base`](@sveltejs-kit-vite#paths)
  - `%sveltekit.nonce%` — الـ nonce الخاص بـ [CSP](@sveltejs-kit-vite#csp) للروابط والـ scripts المضافة يدويًا، إن استُخدم
  - `%sveltekit.env.[NAME]%` - يُستبدل وقت العرض بمتغير البيئة (environment variable) `[NAME]`، ويجب أن يكون معرَّفًا بوصفه متغيرًا عامًا في `src/env`. وتكون قيمته `''` إن لم يوجد ما يطابقه.
  - `%sveltekit.version%` — إصدار التطبيق، ويمكن تحديده بالإعداد [`version`](@sveltejs-kit-vite#version)
- `error.html` هي الصفحة التي تُعرض حين يفشل كل ما عداها. ويمكن أن تحتوي على العناصر النائبة التالية:
  - `%sveltekit.status%` — حالة HTTP
  - `%sveltekit.error.message%` — رسالة الخطأ
- `hooks.client.js` يحتوي على الـ [hooks](hooks) الخاصة بالعميل
- `hooks.server.js` يحتوي على الـ [hooks](hooks) الخاصة بالخادم
- `params.js` يحتوي على أي [param matchers](advanced-routing#Matching) يحتاج إليها تطبيقك
- `instrumentation.server.js` يحتوي على إعداد [المراقبة (observability)](observability) وشيفرة الـ instrumentation
  - يتطلب دعمًا من الـ adapter. وإن كان الـ adapter الذي تستخدمه يدعمه، فمن المضمون أن يعمل قبل تحميل شيفرة تطبيقك وتشغيلها.

(يعتمد وجود ملفات `.js` أو `.ts` في المشروع على اختيارك استخدام TypeScript عند إنشاء المشروع.)

إن أضفت [Vitest](https://vitest.dev) عند إعداد مشروعك، فستوجد الـ unit tests الخاصة بك في المجلد `src` بامتداد `.test.js`.

### static

تُوضع هنا الـ assets الثابتة (static) التي ينبغي تقديمها دون أي تغيير في اسمها — مثل `robots.txt`. الأفضل عمومًا تقليل عدد الـ assets في `static/` واستيرادها بدلًا من ذلك بـ `import`. فاستخدام `import` يتيح لـ [المعالجة المدمجة في Vite](images#Vite's-built-in-handling) أن تعطي الـ asset اسمًا فريدًا مبنيًا على hash لمحتواه، لكي يمكن عمل cache له.

### tests

إن أضفت [Playwright](https://playwright.dev/) لاختبار المتصفح عند إعداد مشروعك، فستوجد الاختبارات في هذا المجلد.

### package.json

يجب أن يتضمن الملف `package.json` كلًّا من `@sveltejs/kit` و`svelte` و`vite` ضمن `devDependencies`.

وعند إنشاء مشروع بـ `npx sv create`، ستلاحظ أن `package.json` يتضمن `"type": "module"`. ويعني هذا أن ملفات `.js` تُفسَّر على أنها modules أصلية في JavaScript تستخدم الكلمتين المفتاحيتين (keyword) `import` و`export`. أما ملفات CommonJS القديمة فتحتاج إلى امتداد `.cjs`.

### vite.config.js

مشروع SvelteKit في حقيقته مجرد مشروع [Vite](https://vitejs.dev) يستخدم الـ plugin المسمّى [`@sveltejs/kit/vite`](@sveltejs-kit-vite)، إلى جانب أي [إعدادات Vite](https://vitejs.dev/config/) أخرى. ويقبل الـ plugin [إعدادات](@sveltejs-kit-vite) Svelte وSvelteKit.

### tsconfig.json

يضبط هذا الملف (أو `jsconfig.json`، إن كنت تفضّل ملفات `.js` المفحوصة الأنواع على ملفات `.ts`) إعدادات TypeScript، إن أضفت فحص الأنواع (type checking) أثناء `npx sv create`. ولأن SvelteKit يعتمد على ضبط إعدادات معينة بطريقة محددة، فإنه يولّد [module لإعدادات TypeScript]($app-tsconfig) توسّعه إعداداتك الخاصة باستخدام `extends`.

## ملفات أخرى [#Other-files]

### .svelte-kit

أثناء تطوير مشروعك وبنائه، يولّد SvelteKit ملفات في المجلد `.svelte-kit` (ويمكن ضبطه عبر [`outDir`](@sveltejs-kit-vite#outDir)). يمكنك تجاهل محتوياته وحذفها في أي وقت (ستُولَّد من جديد عند تشغيل `dev` أو `build` في المرة التالية).
