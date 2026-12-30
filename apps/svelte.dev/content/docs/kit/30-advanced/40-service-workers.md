---
title: "الـ service workers"
---

تعمل الـ service workers كخوادم proxy تعالج طلبات (request) الشبكة داخل تطبيقك. وهذا يتيح لتطبيقك العمل دون اتصال بالإنترنت، لكن حتى إن لم تكن بحاجة إلى دعم العمل دون اتصال (أو لم يكن تنفيذه واقعيًا بحكم نوع التطبيق الذي تبنيه)، فكثيرًا ما يستحق الأمر استخدام الـ service workers لتسريع التنقّل عبر عمل precache لملفات JS وCSS الناتجة من البناء.

في SvelteKit، إن وُجد الملف `src/service-worker/index.ts` فسيُضمَّن في الـ bundle ويُسجَّل تلقائيًا.

> [!NOTE] الملف `src/service-worker.ts` أو `.js` صالح أيضًا، لكن راجع قسم [أمان الأنواع](#Type-safety) أدناه

## داخل الـ service worker [#Inside-the-service-worker]

لكي يؤدي الـ service worker عملًا مفيدًا، ستحتاج غالبًا إلى استيراد بعض الأشياء:

- الـ module [`$app/service-worker`]($app-service-worker) يصدّر `self`، وهو ببساطة `globalThis` مُعرَّف بالنوع [`ServiceWorkerGlobalScope`](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope) (بشرط أن تتبع [هذه الخطوات](#Type-safety))، حتى تكون أنواع أحداث (event) `fetch` صحيحة
- الـ module [`$app/env`]($app-env) يصدّر `version`، وهو مفيد لإنشاء caches خاصة بكل عملية نشر
- الـ module [`$app/manifest`]($app-manifest) يصدّر ملفات البناء `immutable` وملفات الـ `assets` وأي محتوى `prerendered`، مما يتيح لك ملء الـ caches

قد يبدو الـ service worker النموذجي هكذا:

```js
/// file: src/service-worker.js
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />
// ---cut---
import { self } from '$app/service-worker';
import { version } from '$app/env';
import { immutable, assets } from '$app/manifest';
import { resolve } from '$app/paths';

// Create a unique cache name for this deployment
const CACHE = `cache-${version}`;

// `immutable`/`assets` paths from `$app/manifest` are relative to the
// base path, so resolve them to absolute pathnames that can be matched
// against `url.pathname` in the `fetch` handler
const ASSETS = [
	...immutable.map((asset) => resolve(asset.path)), // the Vite output
	...assets.map((asset) => resolve(asset.path))  // everything in `static`
];

self.addEventListener('install', (event) => {
	// Create a new cache and add all files to it
	async function addFilesToCache() {
		const cache = await caches.open(CACHE);
		await cache.addAll(ASSETS);
	}

	event.waitUntil(addFilesToCache());
});

self.addEventListener('activate', (event) => {
	// Remove previous cached data from disk
	async function deleteOldCaches() {
		for (const key of await caches.keys()) {
			if (key !== CACHE) await caches.delete(key);
		}
	}

	event.waitUntil(deleteOldCaches());
});

self.addEventListener('fetch', (event) => {
	// ignore POST requests etc
	if (event.request.method !== 'GET') return;

	async function respond() {
		const url = new URL(event.request.url);
		const cache = await caches.open(CACHE);

		// `immutable`/`assets` can always be served from the cache
		if (ASSETS.includes(url.pathname)) {
			const response = await cache.match(url.pathname);

			if (response) {
				return response;
			}
		}

		// for everything else, try the network first...
		try {
			const response = await fetch(event.request);

			if (response.status === 200 && !response.headers.get('cache-control')?.includes('no-store')) {
				// ...and cache responses in the background for next time....
				void cache.put(event.request, response.clone());
			}

			return response;
		} catch (error) {
			// ...otherwise fall back to previously cached data if it exists...
			const response = await cache.match(event.request);

			if (response) {
				return response;
			}

			// ...or throw the error
			throw error;
		}
	}

	event.respondWith(respond());
});
```

> [!NOTE] احرص عند استخدام الـ cache! ففي بعض الحالات تكون البيانات القديمة أسوأ من أن تكون البيانات غير متاحة أثناء العمل دون اتصال. وبما أن المتصفحات تفرّغ الـ caches حين تمتلئ، فاحرص كذلك على ألا تخزّن فيها ملفات كبيرة مثل ملفات الفيديو.

## أمان الأنواع [#Type-safety]

تعمل الـ service workers في بيئة مختلفة عن بقية تطبيقك، ولذلك تحتاج إلى أنواع (type) مختلفة. تأكد من أن ملف `tsconfig.json` في جذر مشروعك يستثني شيفرة الـ service worker...

```json
/// file: tsconfig.json
{
	"extends": "$app/tsconfig",
	"include": ["src", "test"],
	"exclude": ["src/service-worker"]
}
```

...وأن الملف `src/service-worker/index.ts` يجاوره ملف `tsconfig.json` مستقل، يضبط الأنواع الصحيحة عبر توسيع [`$app/tsconfig/service-worker`]($app-tsconfig-service-worker):

```json
/// file: src/service-worker/tsconfig.json
{
	"extends": "$app/tsconfig/service-worker"
}
```

## التسجيل اليدوي [#Manual-registration]

يمكنك [تعطيل التسجيل التلقائي](@sveltejs-kit-vite#serviceWorker) إذا احتجت إلى تسجيل الـ service worker بمنطقك الخاص. أما التسجيل الافتراضي، الذي يُحقَن في شيفرة HTML المولَّدة على الخادم، فيشبه ما يلي:

```js
if ('serviceWorker' in navigator) {
	const script_url = './service-worker.js';
	const policy = globalThis?.window?.trustedTypes?.createPolicy(
		'sveltekit-trusted-url',
		{ createScriptURL(url) { return url; } }
	);
	const sanitised = policy?.createScriptURL(script_url) ?? script_url;
	addEventListener('load', function () {
		navigator.serviceWorker.register(sanitised, { type: 'module' });
	});
}
```

> [!NOTE] يُضمَّن الـ service worker في الـ bundle عند البناء للإنتاج، لا أثناء التطوير.

## تحديث الـ service worker [#Updating-the-service-worker]

تتحقق المتصفحات من وجود service worker محدَّث عند حدوث تنقّل بتحميل الصفحة كاملةً داخل نطاقه (scope)، وبعد الأحداث (event) الوظيفية مثل `push` و`sync`. والتنقّل من جهة العميل (client) ليس من هذين النوعين، ولذلك فإن التنقّل داخل تطبيقك لن يؤدي وحده إلى التقاط الـ service worker الخاص بعملية نشر جديدة.

لا يستدعي SvelteKit الدالة (function) [`registration.update()`](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/update) إلا ضمن معالجة التعافي من الأخطاء — أي إذا فشل تحميل module خاص بـ route أو انتهى تنقّل برمز حالة يدل على خطأ، وكشف [الـ version polling](@sveltejs-kit-vite#version) أن التطبيق أُعيد نشره، فيُحدَّث الـ service worker قبل أن يلجأ SvelteKit إلى التنقّل بتحميل الصفحة كاملةً.

وإذا أردت أن تُلتقط عمليات النشر الجديدة بسرعة أكبر، فيمكنك تشغيل فحص التحديث بنفسك — مثلًا عند كل تنقّل من جهة العميل، في الـ layout الجذري:

```js
import { afterNavigate } from '$app/navigation';

afterNavigate(async () => {
	if ('serviceWorker' in navigator) {
		const registration = await navigator.serviceWorker.getRegistration();
		await registration?.update();
	}
});
```

ولن يؤدي هذا إلى أن يتولى الـ service worker الجديد (إن وُجد) الصفحة الحالية فورًا، بل سيُثبَّت في الخلفية ويتولاها بمجرد أن ينخفض عدد علامات التبويب التي يديرها الـ service worker الحالي إلى صفر.

## حلول أخرى [#Other-solutions]

صُمّم تنفيذ الـ service worker في SvelteKit ليسهل العمل به، وهو على الأرجح حل مناسب لمعظم المستخدمين. لكن خارج SvelteKit، تعتمد كثير من تطبيقات PWA على مكتبة [Workbox](https://web.dev/learn/pwa/workbox). وإذا كنت معتادًا على Workbox فقد تفضّل [الـ plugin الخاص بـ Vite PWA](https://vite-pwa-org.netlify.app/frameworks/sveltekit.html).

## المراجع [#References]

لمزيد من المعلومات العامة عن الـ service workers، نوصي بـ[توثيق MDN](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers).
