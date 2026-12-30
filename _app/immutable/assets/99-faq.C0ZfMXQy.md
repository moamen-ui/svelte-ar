---
title: "الأسئلة الشائعة"
---

## أنا جديد على Svelte. من أين أبدأ؟ [#I'm-new-to-Svelte.-Where-should-I-start]

نرى أن أفضل طريقة للبدء هي اللعب عبر [الدليل التفاعلي](/tutorial). تركّز كل خطوة فيه على جانب واحد محدد، ومن السهل متابعتها. ستعدّل وتشغّل components حقيقية من Svelte داخل متصفحك مباشرةً.

تكفي من خمس إلى عشر دقائق لتبدأ العمل، ونحو ساعة ونصف لتنهي الدليل كاملًا.

## أين أجد الدعم؟ [#Where-can-I-get-support]

إذا كان سؤالك عن صياغة (syntax) معينة، فـ[توثيق المرجع](/docs/svelte) مكان جيد للبدء.

يُعدّ Stack Overflow منتدى شائعًا لطرح الأسئلة المتعلقة بالشيفرة، أو إذا كنت عالقًا عند خطأ محدد. اقرأ الأسئلة الموجودة التي وُسمت بـ [Svelte](https://stackoverflow.com/questions/tagged/svelte+or+svelte-3)، أو [اطرح سؤالك](https://stackoverflow.com/questions/ask?tags=svelte)!

وهناك منتديات ومحادثات على الإنترنت تصلح للنقاش حول أفضل الممارسات وبنية التطبيق، أو للتعرف على بقية مستخدمي Svelte. و[الـ Discord الخاص بنا](/chat) و[قناة Reddit](https://www.reddit.com/r/sveltejs/) مثالان على ذلك. أما إذا كان لديك سؤال برمجي يمكن الإجابة عنه، فغالبًا ما يكون Stack Overflow أنسب.

## هل توجد موارد من جهات خارجية؟ [#Are-there-any-third-party-resources]

يحتفظ Svelte Society بـ[قائمة كتب وفيديوهات](https://sveltesociety.dev/collection/a-list-of-books-and-courses-ac01dd10363184fa).

## كيف أجعل VS Code يلوّن صياغة ملفات .svelte؟ [#How-can-I-get-VS-Code-to-syntax-highlight-my-.svelte-files]

توجد [إضافة VS Code رسمية لـ Svelte](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode).

## هل توجد أداة لتنسيق ملفات .svelte تلقائيًا؟ [#Is-there-a-tool-to-automatically-format-my-.svelte-files]

يمكنك استخدام prettier مع الـ plugin المسمّى [prettier-plugin-svelte](https://www.npmjs.com/package/prettier-plugin-svelte).

## كيف أوثّق الـ components الخاصة بي؟ [#How-do-I-document-my-components]

في المحررات التي تستخدم Svelte Language Server، يمكنك توثيق الـ components والدوال (function) والـ exports بتعليقات مكتوبة بتنسيق خاص.

````svelte
<script>
	/** What should we call the user? */
	export let name = 'world';
</script>

<!--
@component
Here's some documentation for this component.
It will show up on hover.

- You can use markdown here.
- You can also use code blocks here.
- Usage:
  ```svelte
  <main name="Arethra">
  ```
-->
<main>
	<h1>
		Hello, {name}
	</h1>
</main>
````

ملاحظة: الوسم `@component` ضروري في تعليق HTML الذي يصف الـ component.

## هل يتوسع Svelte مع كبر المشروع؟ [#Does-Svelte-scale]

نعم. يصرّف Svelte كل component إلى شيفرة JavaScript تستخدم runtime مشتركًا بين جميع الـ components، فشيفرة JavaScript في تطبيقك هي هذا الـ runtime مضافًا إليه الشيفرة المصرَّفة لكل component. الـ runtime في Svelte 5 أكبر منه في Svelte 4، لكن Svelte 5 يصرّف الـ components إلى شيفرة أقل، فتكلّف إضافة المزيد من الـ components أقل مما كانت.

يحمّل [SvelteKit](/docs/kit) [فقط الشيفرة اللازمة للصفحة الحالية](/docs/kit/performance)، فيعتمد ما يحمّله الزائر على الصفحات التي يزورها، لا على حجم التطبيق كله. وللاطلاع على ما ينتهي به الأمر داخل الـ bundle، استخدم أداة لعرض الـ bundle مثل [rollup-plugin-visualizer](https://www.npmjs.com/package/rollup-plugin-visualizer).

## هل توجد مكتبة لـ components واجهة المستخدم؟ [#Is-there-a-UI-component-library]

توجد عدة [مكتبات لـ components واجهة المستخدم](/packages#component-libraries)، إضافةً إلى components مستقلة، مدرجة في [صفحة الـ packages](/packages).

## كيف أختبر تطبيقات Svelte؟ [#How-do-I-test-Svelte-apps]

تحدد بنية تطبيقك ومكان تعريف المنطق فيه أفضل طريقة لاختباره اختبارًا سليمًا. ومن المهم أن تعرف أن ليس كل منطق مكانه داخل الـ component، ومن ذلك تحويل البيانات، وإدارة الحالة (state) المشتركة بين الـ components، والتسجيل (logging) وغيرها. وتذكّر أن مكتبة Svelte لها مجموعة اختبارات خاصة بها، فلا حاجة إلى كتابة اختبارات للتحقق من تفاصيل التنفيذ التي يوفّرها Svelte.

يضم تطبيق Svelte عادةً ثلاثة أنواع من الاختبارات: الـ unit test، والـ component test، والـ end-to-end test (E2E).

_الـ unit tests_: تركّز على اختبار منطق العمل بمعزل عن غيره، وغالبًا ما تتحقق من دوال (function) منفردة ومن الحالات النادرة (edge case). وبتقليص مساحة هذه الاختبارات تبقى خفيفة وسريعة، وكلما أخرجت منطقًا أكبر من الـ components أمكن تغطية جزء أكبر من تطبيقك بها. وعند إنشاء مشروع SvelteKit جديد، سيُسأل إن كنت تريد إعداد [Vitest](https://vitest.dev/) للـ unit testing. وهناك عدد من الـ test runners الأخرى التي يمكن استخدامها أيضًا.

_الـ component tests_: يتطلب التحقق من أن الـ component يعمل mount ويتفاعل كما هو متوقع طوال دورة حياته أداةً توفّر Document Object Model (DOM). يمكن تصريف الـ components (لأن Svelte مصرّف وليس مكتبة عادية) وعمل mount لها، لإجراء التحققات على بنية العناصر (element) والمستمعات (listener) والحالة وسائر إمكانات الـ component. وتتراوح أدوات اختبار الـ components بين تنفيذ داخل الذاكرة مثل jsdom مع test runner مثل [Vitest](https://vitest.dev/)، وحلول تستعين بمتصفح فعلي لتوفير اختبار مرئي مثل [Playwright](https://playwright.dev/docs/test-components) أو [Cypress](https://www.cypress.io/).

_الـ end-to-end tests_: لكي تتأكد من قدرة مستخدميك على التفاعل مع تطبيقك، لا بد من اختباره ككل وبأقرب صورة ممكنة إلى الإنتاج. ويكون ذلك بكتابة end-to-end tests (E2E) تحمّل نسخة منشورة من تطبيقك وتتفاعل معها لمحاكاة طريقة تفاعل المستخدم. وعند إنشاء مشروع SvelteKit جديد، سيُسأل إن كنت تريد إعداد [Playwright](https://playwright.dev/) للـ end-to-end testing. وهناك مكتبات E2E أخرى كثيرة متاحة للاستخدام أيضًا.

بعض الموارد للبدء مع الاختبار:

- [توثيق Svelte عن الاختبار](/docs/svelte/testing)
- [إعداد Vitest باستخدام Svelte CLI](/docs/cli/vitest)
- [Svelte Testing Library](https://testing-library.com/docs/svelte-testing-library/example/)
- [اختبار components Svelte في Cypress](https://docs.cypress.io/guides/component-testing/svelte/overview)
- [مثال على استخدام uvu test runner مع JSDOM](https://github.com/lukeed/uvu/tree/master/examples/svelte)
- [اختبار components Svelte باستخدام Vitest وPlaywright](https://davipon.hashnode.dev/test-svelte-component-using-vitest-playwright)
- [اختبار الـ components مع WebdriverIO](https://webdriver.io/docs/component-testing/svelte)

## هل يوجد router؟ [#Is-there-a-router]

مكتبة الـ routing الرسمية هي [SvelteKit](/docs/kit). يوفّر SvelteKit router قائمًا على نظام الملفات، وserver-side rendering (SSR)، وhot module reloading (HMR) في package واحد سهل الاستخدام. وهو يشبه Next.js مع React وNuxt.js مع Vue. كما يدعم SvelteKit الـ routing المعتمد على hash لتطبيقات العميل (client).

ومع ذلك، يمكنك استخدام أي مكتبة router. وتجد أمثلة على الـ routers المتاحة [في صفحة الـ packages](/packages#routing).

## كيف أكتب تطبيق جوال باستخدام Svelte؟ [#How-do-I-write-a-mobile-app-with-Svelte]

مع أن معظم تطبيقات الجوال تُكتب دون استخدام JavaScript، فإذا أردت الاستفادة من الـ components الموجودة لديك ومن معرفتك بـ Svelte عند بناء تطبيقات الجوال، فيمكنك تحويل [SvelteKit SPA](https://kit.svelte.dev/docs/single-page-apps) إلى تطبيق جوال باستخدام [Tauri](https://v2.tauri.app/start/frontend/sveltekit/) أو [Capacitor](https://capacitorjs.com/solution/svelte). وتتوفر ميزات الجوال مثل الكاميرا وتحديد الموقع الجغرافي والإشعارات الفورية عبر plugins للمنصتين.

ويمكنك أيضًا كتابة تطبيقات بـ Svelte تُصرَّف إلى components أصلية (native) باستخدام [Symbiote Native](https://docs.symbiote-native.dev/)، الذي يستفيد من البنية التحتية التي يوفّرها React Native.

ويدعم Svelte 5 كذلك، بشكل تجريبي، [custom renderers](custom-renderers)، وهي تتيح للـ components أن تُعرض في وجهات غير الـ DOM. وسيتيح هذا دعم أطر عمل (framework) جوال إضافية مثل Lynx JS وSvelte Native، كما سيعتمد Symbiote Native هذا الـ API أيضًا. كان Svelte Native خيارًا متاحًا مع Svelte 4، لكن Svelte 5 لا يدعمه حاليًا. يتيح Svelte Native كتابة تطبيقات NativeScript بـ components من Svelte تحتوي على [components واجهة NativeScript](https://docs.nativescript.org/ui/) بدلًا من عناصر (element) الـ DOM.

## هل أستطيع أن أطلب من Svelte ألا يزيل الأنماط غير المستخدمة؟ [#Can-I-tell-Svelte-not-to-remove-my-unused-styles]

لا. يزيل Svelte هذه الأنماط من الـ component ويحذّرك منها، وذلك لمنع مشكلات كانت ستنشأ لولا ذلك.

يعمل الـ scoped styles في Svelte بتوليد صنف (class) فريد لكل component، وإضافته إلى العناصر (element) ذات الصلة في الـ component والتي يتحكم فيها Svelte، ثم إضافته إلى كل محدِّد (selector) في أنماط ذلك الـ component. وحين لا يستطيع المصرّف (compiler) معرفة العناصر التي ينطبق عليها محدِّد معين، يكون أمامه خياران سيئان للإبقاء عليه:

- إن أبقى المحدِّد وأضاف إليه الصنف الخاص بالنطاق، فمن المرجح ألا يطابق المحدِّد العناصر المقصودة في الـ component، وبالتأكيد لن يطابقها إن أنشأها component ابن أو `{@html ...}`.
- وإن أبقى المحدِّد دون إضافة الصنف الخاص بالنطاق، فسيتحول النمط إلى نمط عام (global) يؤثر في الصفحة كلها.

إذا احتجت إلى تنسيق شيء لا يستطيع Svelte تحديده وقت التصريف (compile time)، فعليك أن تفعّل الأنماط العامة صراحةً باستخدام `:global(...)`. لكن تذكّر أيضًا أنه يمكنك لفّ جزء فقط من المحدِّد بـ `:global(...)`. فالمحدِّد `.foo :global(.bar) { ... }` ينسّق أي عناصر `.bar` تظهر داخل عناصر `.foo` في الـ component. وما دام في الـ component الحالي عنصر أب تنطلق منه، فإن المحدِّدات العامة جزئيًا من هذا النوع ستمكّنك في الغالب من تحقيق ما تريد.

## هل ما زال Svelte v2 متاحًا؟ [#Is-Svelte-v2-still-available]

لا تُضاف إليه ميزات جديدة، ومن المرجح ألا تُصلَح فيه الأخطاء إلا إذا كانت بالغة السوء أو تمثّل ثغرة (vulnerability) أمنية من نوع ما.

ولا يزال التوثيق متاحًا [هنا](https://github.com/sveltejs/v2.svelte.dev/tree/master/content).

## كيف أستخدم hot module reloading؟ [#How-do-I-do-hot-module-reloading]

نوصي باستخدام [SvelteKit](/docs/kit)، فهو يدعم HMR دون إعداد، وهو مبني على [Vite](https://vitejs.dev/) و[svelte-hmr](https://github.com/sveltejs/svelte-hmr). وهناك أيضًا plugins من المجتمع لـ [rollup](https://github.com/rixo/rollup-plugin-svelte-hot) و[webpack](https://github.com/sveltejs/svelte-loader).
