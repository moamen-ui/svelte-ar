---
title: "الأسئلة الشائعة"
---

## موارد أخرى [#Other-resources]

انظر أيضًا [الأسئلة الشائعة في Svelte](../svelte/faq) و[الأسئلة الشائعة في `vite-plugin-svelte`](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/faq.md) للحصول على إجابات الأسئلة المتعلقة بهاتين المكتبتين.

## ماذا يمكنني أن أبني باستخدام SvelteKit؟ [#What-can-I-make-with-SvelteKit]

انظر [توثيق أنواع المشاريع](project-types) لمزيد من التفاصيل.

## ما المتصفحات التي يدعمها SvelteKit؟ [#Which-browsers-does-SvelteKit-support]

يستهدف وقت التشغيل (runtime) الخاص بالعميل (client) في SvelteKit المتصفحات نفسها التي يستهدفها [الخيار `build.target` الافتراضي في Vite](https://vite.dev/config/build-options#build-target)، وهو `'baseline-widely-available'`. ومع Vite 8 يعني هذا Chrome 111 وEdge 111 وFirefox 114 وSafari 16.4 أو الإصدارات الأحدث.

لا يتضمن وقت التشغيل الخاص بالعميل أي polyfills. فضبط `build.target` على قيمة أقل لا يغيّر إلا طريقة تحويل الصياغة (syntax)، ولا يضيف الـ APIs المفقودة؛ لذا إذا أردت دعم متصفحات أقدم فعليك إضافة الـ polyfills بنفسك، مثلًا عبر [`@vitejs/plugin-legacy`](https://github.com/vitejs/vite/tree/main/packages/plugin-legacy).

تُسجَّل [الـ service workers](service-workers) بالخيار `type: 'module'`، لذا لن تسجّلها المتصفحات التي لا تدعم الـ service workers من نوع module.

## كيف أضمّن تفاصيل من package.json في تطبيقي؟ [#How-do-I-include-details-from-package.json-in-my-application]

إذا أردت تضمين رقم إصدار تطبيقك أو معلومات أخرى من `package.json` في التطبيق، فيمكنك تحميل ملف JSON على النحو التالي:

```ts
// @errors: 2732
/// file: vite.config.js
import pkg from './package.json' with { type: 'json' };
```

## كيف أصلح الخطأ الذي يظهر لي عند تضمين package؟ [#How-do-I-fix-the-error-I'm-getting-trying-to-include-a-package]

تعود معظم المشكلات المتعلقة بتضمين مكتبة إلى تغليف غير صحيح لها. يمكنك التحقق من توافق تغليف مكتبة ما مع Node.js بإدخالها في [موقع publint](https://publint.dev/).

وفيما يلي بعض الأمور التي يجب مراعاتها عند التحقق من أن المكتبة مغلّفة بشكل صحيح:

- يتقدّم الحقل (field) `exports` على بقية حقول نقطة الدخول مثل `main` و`module`. وقد لا تكون إضافة الحقل `exports` متوافقة مع الإصدارات السابقة، لأنها تمنع الـ deep imports.
- يجب أن تنتهي ملفات ESM بالامتداد `.mjs` ما لم يكن `"type": "module"` مضبوطًا، وعندئذٍ يجب أن تنتهي ملفات CommonJS بالامتداد `.cjs`.
- يجب تعريف `main` إذا لم يكن `exports` معرّفًا. ويجب أن يشير إلى ملف CommonJS أو ESM وأن يلتزم بالنقطة السابقة. وإذا كان الحقل `module` معرّفًا، فيجب أن يشير إلى ملف ESM.
- وزّع الـ components الخاصة بـ Svelte كملفات `.svelte` غير مصرّفة، وشيفرة JavaScript بصيغة ESM. وإذا كانت الـ components تستخدم لغات أو صياغة (syntax) لا يستطيع Svelte التعامل معها مباشرة، مثل SCSS، فعالجها مسبقًا باستخدام preprocessor قبل تشغيل [`svelte-package`](./packaging).

تعمل المكتبات في المتصفح مع Vite على أفضل وجه عندما توزّع إصدار ESM، خصوصًا إذا كانت من الـ dependencies الخاصة بمكتبة components لـ Svelte. وقد يكون من المفيد أن تقترح على مؤلفي المكتبات توفير إصدار ESM. ومع ذلك، ينبغي أن تعمل الـ dependencies بصيغة CommonJS (CJS) أيضًا، لأن [`vite-plugin-svelte` يطلب من Vite عمل pre-bundle لها](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/faq.md#what-is-going-on-with-vite-and-pre-bundling-dependencies) افتراضيًا باستخدام `rolldown` لتحويلها إلى ESM.

إذا استمرت المشكلات، فننصحك بالبحث في [issue tracker الخاص بـ Vite](https://github.com/vitejs/vite/issues) وفي issue tracker الخاص بالمكتبة المعنية. وأحيانًا يمكن تجاوز المشكلة بتعديل قيم الإعدادات [`optimizeDeps`](https://vitejs.dev/config/#dep-optimization-options) أو [`ssr`](https://vitejs.dev/config/#ssr-options)، لكننا ننصح بأن يكون ذلك حلًا مؤقتًا فقط، وأن يكون الحل الدائم هو إصلاح المكتبة نفسها.

## كيف أستخدم الـ view transitions API؟ [#How-do-I-use-the-view-transitions-API]

رغم أن SvelteKit لا يوفّر تكاملًا خاصًا مع [الـ view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/)، يمكنك استدعاء `document.startViewTransition` داخل [`onNavigate`]($app-navigation#onNavigate) لتشغيل view transition عند كل تنقّل (navigation) من جهة العميل (client).

```js
// @errors: 2339 2810
import { onNavigate } from '$app/navigation';

onNavigate((navigation) => {
	if (!document.startViewTransition) return;

	return new Promise((resolve) => {
		document.startViewTransition(async () => {
			resolve();
			await navigation.complete;
		});
	});
});
```

لمزيد من التفاصيل، انظر مقال ["Unlocking view transitions"](/blog/view-transitions) في مدونة Svelte.

## كيف أُعدّ قاعدة البيانات؟ [#How-do-I-set-up-a-database]

ضع الشيفرة التي تستعلم من قاعدة البيانات في [الـ server route](./routing#server)، ولا تستعلم من قاعدة البيانات داخل ملفات `.svelte`. يمكنك إنشاء ملف `db.js` أو ما شابهه يُنشئ الاتصال فور تحميله ويجعل العميل (client) متاحًا في التطبيق كله كـ singleton. ويمكنك تنفيذ أي شيفرة إعداد تُنفَّذ مرة واحدة في `hooks.server.js`، واستيراد الـ helpers الخاصة بقاعدة البيانات في أي endpoint يحتاج إليها.

يمكنك استخدام [الـ CLI الخاص بـ Svelte](/docs/cli/overview) لإعداد تكاملات قاعدة البيانات تلقائيًا.

## كيف أستخدم مكتبة تعمل من جهة العميل وتصل إلى `document` أو `window`؟ [#How-do-I-use-a-client-side-library-accessing-document-or-window]

إذا احتجت إلى الوصول إلى المتغيرين (variable) `document` أو `window`، أو احتجت إلى تشغيل شيفرة من جهة العميل (client) فقط، فيمكنك لفّها بفحص `browser`:

```js
/// <reference types="@sveltejs/kit" />
// ---cut---
import { browser } from '$app/env';

if (browser) {
	// client-only code here
}
```

ويمكنك أيضًا تشغيل الشيفرة داخل `onMount` إذا أردت تشغيلها بعد أن يُعرض الـ component في الـ DOM أول مرة:

```js
// @filename: ambient.d.ts
// @lib: ES2015
declare module 'some-browser-only-library';

// @filename: index.js
// ---cut---
import { onMount } from 'svelte';

onMount(async () => {
	const { method } = await import('some-browser-only-library');
	method('hello world');
});
```

وإذا كانت المكتبة التي تريد استخدامها بلا side effects، فيمكنك أيضًا استيرادها استيرادًا ثابتًا (static)، وستُحذف بالـ tree-shaking من البناء الخاص بالخادم (server)، حيث يُستبدل `onMount` تلقائيًا بدالة (function) فارغة.

```js
// @filename: ambient.d.ts
// @lib: ES2015
declare module 'some-browser-only-library';

// @filename: index.js
// ---cut---
import { onMount } from 'svelte';
import { method } from 'some-browser-only-library';

onMount(() => {
	method('hello world');
});
```

وأخيرًا، يمكنك التفكير في استخدام كتلة (block) `{#await}`:
```svelte
<!--- file: index.svelte --->
<script>
	import { browser } from '$app/env';

	const promise = browser
		? import('./BrowserComponent.svelte')
		: import('./ServerComponent.svelte');
</script>

{#await promise}
	<p>Loading...</p>
{:then module}
	<module.default />
{:catch error}
	<p>Something went wrong: {error.message}</p>
{/await}
```

## كيف أستخدم خادم API مختلفًا في الـ backend؟ [#How-do-I-use-a-different-backend-API-server]

يمكنك استخدام [`event.fetch`](./load#Making-fetch-requests) لطلب (request) البيانات من خادم API خارجي، لكن انتبه إلى أنك ستحتاج إلى التعامل مع [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)، وهو ما يسبّب تعقيدات، منها أن الطلبات تحتاج عمومًا إلى preflight، مما يرفع زمن التأخير (latency). وقد تزيد الطلبات إلى نطاق فرعي منفصل زمن التأخير أيضًا بسبب عملية بحث DNS إضافية وإعداد TLS وغيرها. وإذا أردت استخدام هذه الطريقة فقد تجد [`handleFetch`](./hooks#handleFetch) مفيدًا.

وهناك طريقة أخرى هي إعداد proxy لتفادي متاعب CORS. ففي الإنتاج تعمل rewrite لمسار مثل `/api` ليتجه إلى خادم الـ API، وفي التطوير المحلي استخدم الخيار [`server.proxy`](https://vitejs.dev/config/server-options.html#server-proxy) في Vite.

وتعتمد طريقة إعداد الـ rewrites في الإنتاج على منصة النشر التي تستخدمها. وإذا لم تكن الـ rewrites خيارًا متاحًا، فيمكنك بدلًا من ذلك إضافة [API route](./routing#server):

```js
/// file: src/routes/api/[...path]/+server.js
/** @type {import('./$types').RequestHandler} */
export function GET({ params, url }) {
	return fetch(`https://example.com/${params.path + url.search}`);
}
```

(لاحظ أنك قد تحتاج أيضًا، بحسب احتياجاتك، إلى عمل proxy لطلبات `POST` و`PATCH` وغيرها، وإلى تمرير `request.headers`.)

## كيف أستخدم الـ middleware؟ [#How-do-I-use-middleware]

يبني `@sveltejs/adapter-node` شيفرة middleware يمكنك استخدامها مع خادمك الخاص في وضع الإنتاج. أما في التطوير فيمكنك إضافة middleware إلى Vite عبر plugin خاص بـ Vite. مثال:

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

+++/** @type {import('vite').Plugin} */
const myPlugin = {
	name: 'log-request-middleware',
	configureServer(server) {
		server.middlewares.use((req, res, next) => {
			console.log(`Got request ${req.url}`);
			next();
		});
	}
};+++

export default defineConfig({
	plugins: [
		+++myPlugin,+++
		sveltekit({
			adapter: adapter()
		})
	]
});
```

انظر [توثيق `configureServer` في Vite](https://vitejs.dev/guide/api-plugin.html#configureserver) لمزيد من التفاصيل، بما في ذلك كيفية التحكم في الترتيب.

## كيف أستخدم Yarn؟ [#How-do-I-use-Yarn]

### هل يعمل مع Yarn 2؟ [#Does-it-work-with-Yarn-2]

نوعًا ما. ميزة Plug'n'Play، أو ما يُعرف بـ 'pnp'، معطوبة (فهي تخرج عن خوارزمية تحليل الـ modules في Node، و[لا تعمل بعد مع الـ modules الأصلية في JavaScript](https://github.com/yarnpkg/berry/issues/638) التي يستخدمها SvelteKit، ومعه [عدد متزايد من الـ packages](https://github.com/wooorm/npm-esm-vs-cjs)). يمكنك استخدام `nodeLinker: 'node-modules'` في ملف [`.yarnrc.yml`](https://yarnpkg.com/configuration/yarnrc#nodeLinker) لتعطيل pnp، لكن الأسهل على الأرجح استخدام npm أو [pnpm](https://pnpm.io/)، فهما بالسرعة والكفاءة نفسيهما تقريبًا، ولكن دون مشكلات التوافق.

### كيف أستخدمه مع Yarn 3؟ [#How-do-I-use-with-Yarn-3]

يُعدّ دعم ESM في أحدث إصدارات Yarn (الإصدار 3) حاليًا [تجريبيًا (experimental)](https://github.com/yarnpkg/berry/pull/2161).

يبدو أن الخطوات التالية تعمل، وإن كانت نتائجك قد تختلف. أنشئ أولًا تطبيقًا جديدًا:

```sh
yarn create svelte myapp
cd myapp
```

ثم فعّل Yarn Berry:

```sh
yarn set version berry
yarn install
```

من أبرز ميزات Yarn Berry إمكانية وجود cache عام واحد للـ packages بدلًا من نسخ متعددة لكل مشروع على القرص. لكن ضبط `enableGlobalCache` على true يؤدي إلى فشل البناء، ولذلك يُنصح بإضافة ما يلي إلى ملف `.yarnrc.yml`:

```yaml
nodeLinker: node-modules
```

سيؤدي هذا إلى تنزيل الـ packages إلى مجلد node_modules محلي، ويتجنب المشكلة المذكورة أعلاه، وهو أفضل خيار لديك لاستخدام الإصدار 3 من Yarn في الوقت الحالي.
