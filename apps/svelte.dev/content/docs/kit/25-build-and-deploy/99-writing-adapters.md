---
title: "كتابة الـ adapters"
---

إذا لم يكن هناك adapter لبيئتك المفضلة، فيمكنك بناء adapter خاص بك. نوصيك بالاطلاع على [الشيفرة المصدرية لأحد الـ adapters](https://github.com/sveltejs/kit/tree/main/packages) الموجَّه إلى platform مشابه للـ platform الخاص بك، ونسخه نقطةَ بداية.

تطبّق الـ packages الخاصة بالـ adapters الـ API التالي، الذي ينشئ `Adapter`:

```js
// @errors: 2322
// @filename: ambient.d.ts
type AdapterSpecificOptions = any;

// @filename: index.js
// ---cut---
import { getRequest, setResponse } from '@sveltejs/kit/node';

/** @param {AdapterSpecificOptions} options */
export default function (options) {
	/** @type {import('@sveltejs/kit').Adapter} */
	const adapter = {
		name: 'adapter-package-name',
		async adapt(builder) {
			// adapter implementation
		},
		supports: {
			read: ({ config, route }) => {
				// Return `true` if the route with the given `config` can use `read`
				// from `$app/server` in production, return `false` if it can't.
				// Or throw a descriptive error describing how to configure the deployment
			},
			instrumentation: () => {
				// Return `true` if this adapter supports loading `instrumentation.server.js`.
				// Return `false if it can't, or throw a descriptive error.
			}
		},
		vite: {
			// set this to `true` to disable the default Node server during `vite preview`
			customPreview: false,
			getRequest(options) {
				const request = getRequest(options);
				// modify the Request object here if needed
				return request;
			},
			setResponse(res, response) {
				// handle WebSockets here, for example
				setResponse(res, response);
			},
			plugins: {
				// add plugins here to integrate with Vite
				pre: [],
				post: []
			}
		}
	};

	return adapter;
}
```

الخاصيتان `name` و`adapt` مطلوبتان، أما `vite` و`supports` فاختياريتان.

داخل الدالة `adapt`، هناك عدة أمور ينبغي أن ينفذها الـ adapter:

- تنظيف مجلد البناء
- كتابة مخرجات SvelteKit باستخدام `builder.writeClient` و`builder.writeServer` و`builder.writePrerendered`
- إنتاج شيفرة تقوم بما يلي:
	- تستورد نسخة (instance) `server` التي يولّدها `${builder.generateServerInstance()}`
	- تنفّذ `await server.init({ env, read })`
	- تستمع إلى الطلبات (request) القادمة من الـ platform، وتحوّلها إلى [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) قياسي عند الحاجة، ثم تستدعي الدالة (function) `server.respond(request, { getClientAddress })` لتوليد [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response) وترسله استجابةً
	- تمرّر أي معلومات خاصة بالـ platform إلى SvelteKit عبر الخيار `platform` الذي يُمرَّر إلى `server.respond`
- عمل bundle للمخرجات حتى لا تحتاج إلى تثبيت الـ dependencies على الـ platform المستهدف، إن لزم ذلك
- وضع الملفات الثابتة (static) الخاصة بالمستخدم وملفات JS/CSS المولَّدة في المكان الصحيح للـ platform المستهدف

نوصي، متى أمكن، بوضع مخرجات الـ adapter ضمن المجلد `build/`، وبوضع أي مخرجات وسيطة ضمن `.svelte-kit/[adapter-name]`.
