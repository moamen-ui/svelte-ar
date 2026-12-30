---
title: "الـ hooks"
tags: hooks
---

الـ hooks هي دوال (function) على مستوى التطبيق كله، تصرّح عنها أنت فيستدعيها SvelteKit استجابةً لأحداث (event) معيّنة، ما يمنحك تحكمًا دقيقًا في سلوك إطار العمل (framework).

هناك ثلاثة ملفات hooks، وكلها اختيارية:

- `src/hooks.server.js` — الـ hooks الخاصة بالخادم في تطبيقك
- `src/hooks.client.js` — الـ hooks الخاصة بالعميل في تطبيقك
- `src/hooks.js` — الـ hooks التي تعمل على العميل والخادم معًا

تعمل الشيفرة في هذه الـ modules عند بدء تشغيل التطبيق، ما يجعلها مناسبة لتهيئة عملاء قواعد البيانات وما شابه.

## handle

> [!NOTE] يمكن إضافتها إلى `src/hooks.server.js`

تعمل هذه الدالة (function) في كل مرة يستقبل فيها خادم SvelteKit [طلبًا (request)](web-standards#Fetch-APIs-Request) — سواء حدث ذلك أثناء تشغيل التطبيق أو أثناء [الـ prerendering](page-options#prerender) — وتحدد [الاستجابة (response)](web-standards#Fetch-APIs-Response). تستقبل كائنًا (object) اسمه `event` يمثل الطلب، ودالة اسمها `resolve` تعرض الـ route وتنشئ `Response`. يتيح لك ذلك تعديل الـ headers أو جسم الاستجابة، أو تنفيذ middleware (لرفض الطلبات التي تجاوزت الحد المسموح لمعدّل الطلبات، مثلًا).

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
declare module '#lib/server/rate-limit.js' {
	export function isRateLimited(key: string): Promise<boolean>;
}

// @filename: index.js
// ---cut---
import { building } from '$app/env';
import { isRateLimited } from '#lib/server/rate-limit.js';

/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	if (!building && (await isRateLimited(event.getClientAddress()))) {
		return new Response('Too many requests', { status: 429 });
	}

	const response = await resolve(event);
	return response;
}
```

> [!NOTE] لا يعالج SvelteKit الطلبات الموجهة إلى الـ assets الثابتة (static) — ومنها الصفحات التي عُمل لها prerender مسبقًا.

إذا عمل الـ hook المسمّى `handle` ضمن طلب remote function بدأه العميل (client)، فإن `route` و`params` و`url` تخص الصفحة التي استُدعيت منها الـ remote function، _لا_ الـ URL الخاص بالـ endpoint الذي ينشئه SvelteKit لها. لا تستخدمها أبدًا لتحديد ما إذا كان المستخدم مخوّلًا بالوصول إلى بيانات معيّنة، لأن هذه القيم جزء من الطلب الذي يمكن التلاعب به. كذلك لا يُعاد تشغيل الـ queries عندما ينتقل المستخدم بين الصفحات (إلا إذا تغيّر وسيط (argument) الـ query بسبب هذا التنقّل)، ولذلك انتبه إلى طريقة استخدامك لهذه القيم.

إذا لم تنفّذه، فقيمته الافتراضية `({ event, resolve }) => resolve(event)`.

أثناء الـ prerendering، يزحف SvelteKit على صفحاتك بحثًا عن الروابط ويعرض كل route يجده. ويستدعي عرض الـ route الدالة `handle` (وكل الـ dependencies الأخرى للـ route، مثل `load`). إذا أردت استثناء بعض الشيفرة من العمل في هذه المرحلة، فتحقق مسبقًا من أن التطبيق ليس قيد البناء ([`building`]($app-env#building)).

يمكنك تعريف عدة دوال `handle` وتنفيذها بالدالة المساعدة [`sequence`](@sveltejs-kit-hooks).

تدعم `resolve` أيضًا معاملًا (parameter) ثانيًا اختياريًا يمنحك تحكمًا أكبر في طريقة عرض الاستجابة. وهذا المعامل كائن يمكن أن يحتوي على الحقول (field) التالية:

- `transformPageChunk(opts: { html: string, done: boolean }): MaybePromise<string | undefined>` — تطبّق تحويلات مخصصة على HTML. إذا كانت `done` تساوي true فهذا هو الـ chunk الأخير. لا يُضمن أن تكون الـ chunks HTML سليمة البنية (فقد تتضمن وسم فتح عنصر (element) دون وسم إغلاقه، مثلًا)، لكنها تُقسَّم دائمًا عند حدود معقولة مثل `%sveltekit.head%` أو الـ components الخاصة بالـ layout والصفحة.
- `filterSerializedResponseHeaders(name: string, value: string): boolean` — تحدد الـ headers التي تُضمَّن في الاستجابات التي عُمل لها serialization عندما تحمّل دالة `load` موردًا باستخدام `fetch`. افتراضيًا لا يُضمَّن أي منها.
- `preload(input: { type: 'js' | 'css' | 'asset', path: string } | { type: 'font', path: string, filename: string }): boolean` — تحدد الملفات التي يُعمل لها preload. يُعمل preload للملفات عبر وسوم `<link>` تُضاف إلى الوسم `<head>`؛ وإذا كان الخيار [`output.linkHeaderPreload`](@sveltejs-kit-vite#output) مفعّلًا، فإن الصفحات التي تُعرض ديناميكيًا (dynamic) تستخدم بدلًا من ذلك [الـ header المسمّى `Link` في الاستجابة](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Link). تُستدعى هذه الدالة مع كل ملف عُثر عليه وقت البناء (build time) أثناء إنشاء الـ chunks — فإذا كان لديك مثلًا `import './styles.css` في `+page.svelte`، فسيستدعي SvelteKit الدالة `preload` بالمسار المحلَّل لملف الـ CSS هذا عند زيارة تلك الصفحة. لاحظ أن `preload` لا تُستدعى في وضع التطوير، لأنها تعتمد على تحليل يجري وقت البناء. قد يحسّن الـ preload الأداء بتنزيل الـ assets في وقت أبكر، لكنه قد يضرّ به إذا نُزّل منها الكثير دون حاجة. افتراضيًا يُعمل preload لملفات `js` و`css`. أما ملفات `asset` فلا يُعمل لها preload حاليًا، وقد نضيف ذلك لاحقًا بعد تقييم الملاحظات. وبالنسبة لملفات `font`، يحتوي `input` أيضًا على الخاصية `filename`، وهي مسار الملف المصدر نسبةً إلى جذر المشروع، حتى يتمكن المرشِّح من المطابقة عليها بدلًا من المسار المُجزَّأ بالـ hash.

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('old', 'new'),
		filterSerializedResponseHeaders: (name) => name.startsWith('x-'),
		preload: ({ type, path }) => type === 'js' || path.includes('/important/')
	});

	return response;
}
```

لاحظ أن `resolve(...)` لا ترمي خطأً أبدًا، بل تُرجع دائمًا `Promise<Response>` بالـ status code المناسب. أما إذا رُمي خطأ في موضع آخر أثناء `handle`، فيُعدّ قاتلًا، ويستجيب SvelteKit بتمثيل JSON للخطأ أو بصفحة خطأ احتياطية — يمكن تخصيصها عبر `src/error.html` — بحسب الـ header المسمّى `Accept`. يمكنك قراءة المزيد عن معالجة الأخطاء [هنا](errors).

### locals

لإضافة بيانات مخصصة إلى الطلب، بحيث تصل إلى المعالجات في `+server.js` وإلى الـ server load functions، املأ الكائن `event.locals` كما يلي.

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
type User = {
	name: string;
}

declare namespace App {
	interface Locals {
		user: User;
	}
}

const getUserInformation: (cookie: string | void) => Promise<User>;

// @filename: index.js
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUserInformation(event.cookies.get('sessionid'));

	const response = await resolve(event);

	// Note that modifying response headers isn't always safe.
	// Response objects can have immutable headers
	// (e.g. Response.redirect() returned from an endpoint).
	// Modifying immutable headers throws a TypeError.
	// In that case, clone the response or avoid creating a
	// response object with immutable headers.
	response.headers.set('x-custom-header', 'potato');

	return response;
}
```

## handleFetch

> [!NOTE] يمكن إضافتها إلى `src/hooks.server.js`

تتيح لك هذه الدالة (function) تعديل نتيجة استدعاء [`event.fetch`](load#Making-fetch-requests) (أو استبدالها) عندما يعمل على الخادم (أو أثناء الـ prerendering) داخل endpoint أو `load` أو `action` أو `handle` أو `handleError` أو `reroute`.

مثلًا، قد تُرسل دالة `load` طلبًا (request) إلى URL عام مثل `https://api.yourapp.com` عندما ينتقل المستخدم إلى الصفحة المقابلة عبر client-side routing، لكن أثناء الـ SSR قد يكون من المنطقي الاتصال بالـ API مباشرةً (متجاوزًا ما يقع بين الخادم والإنترنت العام من proxies وموازنات حمل).

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').HandleFetch} */
export async function handleFetch({ request, fetch }) {
	if (request.url.startsWith('https://api.yourapp.com/')) {
		// clone the original request, but change the URL
		request = new Request(
			request.url.replace('https://api.yourapp.com/', 'http://localhost:9999/'),
			request
		);
	}

	return fetch(request);
}
```

تتبع الطلبات المُرسلة بـ `event.fetch` نموذج بيانات الاعتماد في المتصفح — ففي الطلبات من المصدر نفسه (same-origin) تُمرَّر الـ headers المسمّاة `cookie` و`authorization` ما لم يُضبط الخيار `credentials` على `"omit"`. أما في الطلبات إلى مصدر آخر (cross-origin) فتُضمَّن `cookie` إذا كان الـ URL المطلوب ينتمي إلى نطاق فرعي لنطاق التطبيق — فمثلًا إذا كان تطبيقك على `my-domain.com` وكان الـ API على `api.my-domain.com`، فستُضمَّن الـ cookies في الطلب.

هناك أمر يجب الانتباه له: إذا كان تطبيقك والـ API على نطاقين فرعيين شقيقين (sibling) — مثل `www.my-domain.com` و`api.my-domain.com` — فلن يُضمَّن الـ cookie الذي ينتمي إلى نطاق أب (parent) مشترك مثل `my-domain.com`، لأن SvelteKit لا يملك وسيلة لمعرفة النطاق الذي ينتمي إليه الـ cookie. في هذه الحالات ستحتاج إلى تضمين الـ cookie يدويًا باستخدام `handleFetch`:

```js
/// file: src/hooks.server.js
// @errors: 2345
/** @type {import('@sveltejs/kit/hooks').HandleFetch} */
export async function handleFetch({ event, request, fetch }) {
	if (request.url.startsWith('https://api.my-domain.com/')) {
		request.headers.set('cookie', event.request.headers.get('cookie'));
	}

	return fetch(request);
}
```

## handleError

> [!NOTE] يمكن إضافتها إلى `src/hooks.server.js` و`src/hooks.client.js`

تُستدعى هذه الدالة (function) لكل خطأ يُرمى أثناء التحميل أو العرض أو الاستجابة لطلب. وهذا يتيح أمرين:

- يمكنك تسجيل الخطأ
- يمكنك إنشاء تمثيل مخصص للخطأ يصلح لعرضه على المستخدمين بأمان، فتحذف منه التفاصيل الحساسة مثل الرسائل وتتبّعات المكدّس (stack trace)

إلى جانب `event`، يستقبل الـ hook قيمة مميِّزة اسمها `kind` تخبرك بمصدر الخطأ، ويستقبل `error` نفسه:

- `'app'` — جاء الخطأ من تطبيقك عبر [`error(...)`](@sveltejs-kit#error)
  - `error` هو جسم الخطأ، ويطابق [`App.Error`](types#Error)
  - القيمة الافتراضية هي جسم الخطأ نفسه
- `'framework'` — جاء الخطأ من SvelteKit، مثل 404 أو 405 أو 413
  - `error` هو `{ status, message }`، حيث `message` نص آمن مثل `Not Found`
  - القيمة الافتراضية هي `{ status, message }` نفسه
- `'validation'` (على الخادم فقط) — جاء الخطأ من التحقّق (validation) من وسيط (argument) الـ remote function بمقارنته بـ [Standard Schema](https://standardschema.dev/)
  - `error` هو `{ status: 400, message: 'Bad Request' }`، وتحتوي `issues` على مشكلات التحقّق
  - القيمة الافتراضية هي الكائن `error`؛ ولا تُكشف المشكلات ما لم تُرجعها صراحةً
  - للوصول إلى خصائص (property) المشكلات الخاصة بمكتبة التحقّق، مرّر نوع المشكلة إلى `HandleServerError` كمعامل الأنواع (type argument)، مثل `HandleServerError<CustomIssue>`
- `'unknown'` — لا نعرف ما الذي حدث؛ رُمي الخطأ من شيفرتك أو من شيفرة تستدعيها
  - `error` هو القيمة التي رُميت، وقد تحتوي على معلومات لا يصح كشفها
  - القيمة الافتراضية هي `{ status: 500, message: 'Internal Error' }`

يشرح القسم التالي، [الأخطاء](errors)، الفئات الأخرى بتفصيل أكبر. إعادات التوجيه (redirect) ليست أخطاءً، ولا تصل إلى الـ hook أبدًا.

يُرجع الـ hook كائنًا (object) يطابق [`App.Error`](types#Error)، وفيه `status` و`message` اختياريان — أرجعهما فقط لتجاوز القيم الافتراضية في القائمة أعلاه.

> [!NOTE] إذا وسّعت `App.Error` بخصائص إضافية _مطلوبة_، فيجب أن يُرجعها الـ hook.

لإضافة مزيد من المعلومات إلى الكائن `page.error` بطريقة آمنة من حيث الأنواع، وسّع الواجهة (interface) الموجودة `App.Error` بخصائصك الإضافية. الخاصيتان `status` و`message` موجودتان فيها أصلًا ولا تحتاجان إلى إعادة التصريح. فمثلًا، يمكنك إضافة معرّف تتبّع يذكره المستخدمون عند التواصل مع الدعم:

```ts
/// file: src/app.d.ts
declare global {
	namespace App {
		interface Error {
			errorId: string;
		}
	}
}

export {};
```

```js
/// file: src/hooks.server.js
// @errors: 2322 2353
// @filename: ambient.d.ts
declare module '@sentry/sveltekit' {
	export const init: (opts: any) => void;
	export const captureException: (error: any, opts: any) => void;
}

// @filename: index.js
// ---cut---
import * as Sentry from '@sentry/sveltekit';

Sentry.init({/*...*/})

/** @type {import('@sveltejs/kit/hooks').HandleServerError} */
export async function handleError({ kind, error, event }) {
	if (kind === 'app') {
		// you created this error with `error(...)`, so it already
		// matches `App.Error` — pass it through unchanged
		return error;
	}

	const errorId = crypto.randomUUID();

	if (kind === 'framework') {
		// a 404 (or similar) — `error.status` and `error.message` are safe to
		// expose, so we keep them and just add our own property
		return { ...error, errorId };
	}

	// example integration with https://sentry.io/
	Sentry.captureException(error, {
		extra: { event, errorId }
	});

	// `status` and `message` are optional — we only override `message`,
	// so the status stays at its default of 500
	return {
		message: 'Whoops!',
		errorId
	};
}
```

```js
/// file: src/hooks.client.js
// @errors: 2322 2353
// @filename: ambient.d.ts
declare module '@sentry/sveltekit' {
	export const init: (opts: any) => void;
	export const captureException: (error: any, opts: any) => void;
}

// @filename: index.js
// ---cut---
import * as Sentry from '@sentry/sveltekit';

Sentry.init({/*...*/})

/** @type {import('@sveltejs/kit/hooks').HandleClientError} */
export async function handleError({ kind, error, event }) {
	if (kind === 'app') {
		return error;
	}

	const errorId = crypto.randomUUID();

	if (kind === 'framework') {
		return { ...error, errorId };
	}

	// example integration with https://sentry.io/
	Sentry.captureException(error, {
		extra: { event, errorId }
	});

	return {
		message: 'Whoops!',
		errorId
	};
}
```

> [!NOTE] في `src/hooks.client.js`، يكون نوع `handleError` هو `HandleClientError` بدلًا من `HandleServerError`، ويكون `event` من النوع `NavigationEvent` وليس `RequestEvent`.

الأخطاء التي سبق أن حوّلها الـ hook الخاص بالخادم لا تُمرَّر إلى الـ hook الخاص بالعميل مرة ثانية.

أثناء التطوير، إذا وقع خطأ بسبب خطأ في صياغة (syntax) شيفرة Svelte، فسيحمل الخطأ الممرَّر خاصية `frame` تُبرز موضع الخطأ.

> [!NOTE] احرص على ألا ترمي `handleError` أي خطأ _أبدًا_

## init

> [!NOTE] يمكن إضافتها إلى `src/hooks.server.js` و`src/hooks.client.js`

تعمل هذه الدالة (function) مرة واحدة، عند إنشاء الخادم أو عند بدء التطبيق في المتصفح، وهي مكان مناسب لإجراء عمل غير متزامن (asynchronous) مثل تهيئة اتصال بقاعدة البيانات.

> [!NOTE] إذا كانت بيئتك تدعم top-level await، فلا فرق حقيقيًا بين الدالة `init` وكتابة منطق التهيئة في أعلى مستوى الـ module، لكن بعض البيئات — وأبرزها Safari — لا تدعمه.

```js
// @errors: 2307
/// file: src/hooks.server.js
import * as db from '#lib/server/database.js';

/** @type {import('@sveltejs/kit/hooks').ServerInit} */
export async function init() {
	await db.connect();
}
```

> [!NOTE]
> في المتصفح، يؤخّر العمل غير المتزامن داخل `init` عملية الـ hydration، فانتبه إلى ما تضعه فيها.

## reroute

> [!NOTE] يمكن إضافتها إلى `src/hooks.js`؛ وتعمل على الخادم والعميل معًا

تعمل هذه الدالة (function) قبل `handle` وتتيح لك تغيير طريقة ترجمة الـ URLs إلى routes. يُستخدم المسار المُرجَع (الذي قيمته الافتراضية `url.pathname`) لاختيار الـ route والـ params الخاصة به.

مثلًا، قد تكون لديك صفحة `src/routes/[[lang]]/about/+page.svelte` يجب أن يُتاح الوصول إليها عبر `/en/about` أو `/de/ueber-uns` أو `/fr/a-propos`. يمكنك تنفيذ ذلك بـ `reroute`:

```js
// @errors: 2345 2304
/// file: src/hooks.js

/** @type {Record<string, string>} */
const translated = {
	'/en/about': '/en/about',
	'/de/ueber-uns': '/de/about',
	'/fr/a-propos': '/fr/about',
};

/** @type {import('@sveltejs/kit/hooks').Reroute} */
export function reroute({ url }) {
	if (url.pathname in translated) {
		return translated[url.pathname];
	}
}
```

سيُستخرج الـ param المسمّى `lang` بشكل صحيح من المسار المُرجَع.

لا يغيّر استخدام `reroute` محتوى شريط العنوان في المتصفح، ولا قيمة `event.url`.

منذ الإصدار 2.18، يمكن أن يكون الـ hook المسمّى `reroute` غير متزامن (asynchronous)، ما يتيح له مثلًا جلب البيانات من الـ backend لتحديد وجهة إعادة التوجيه. استخدم ذلك بحذر وتأكد من أنه سريع، وإلا فسيؤخّر التنقّل. وإذا احتجت إلى جلب البيانات فاستخدم `fetch` الممرَّرة وسيطًا (argument). لها [الفوائد نفسها](load#Making-fetch-requests) التي تتمتع بها `fetch` الممرَّرة إلى دوال `load`، مع تنبيه إلى أن `params` و`id` غير متاحين لـ [`handleFetch`](#handleFetch) لأن الـ route لم يُعرف بعد.

```js
// @errors: 2345 2304
/// file: src/hooks.js

/** @type {import('@sveltejs/kit/hooks').Reroute} */
export async function reroute({ url, fetch }) {
	// Ask a special endpoint within your app about the destination
	if (url.pathname === '/api/reroute') return;

	const api = new URL('/api/reroute', url);
	api.searchParams.set('pathname', url.pathname);

	const result = await fetch(api).then(r => r.json());
	return result.pathname;
}
```

> [!NOTE] تُعدّ `reroute` دالة نقية (pure) ومتماثلة القوة (idempotent). ولذلك يجب أن تُرجع الناتج نفسه دائمًا للمدخل نفسه وألا تُحدث side effects. وبناءً على هذه الافتراضات، يحتفظ SvelteKit بنتيجة `reroute` في الـ cache على العميل، فلا تُستدعى إلا مرة واحدة لكل URL فريد.

## transport

> [!NOTE] يمكن إضافتها إلى `src/hooks.js`؛ وتعمل على الخادم والعميل معًا

هذه مجموعة من الـ _transporters_ التي تتيح لك تمرير أنواع مخصصة — تُرجعها دوال `load` والـ form actions — عبر الحدود بين الخادم والعميل. يحتوي كل transporter على دالة `encode` تُرمِّز القيم على الخادم (أو تُرجع قيمة falsy لأي شيء ليس نسخة (instance) من ذلك النوع)، ودالة `decode` المقابلة لها:

```js
// @errors: 2307
/// file: src/hooks.js
import { Vector } from '#lib/math.js';

/** @type {import('@sveltejs/kit/hooks').Transport} */
export const transport = {
	Vector: {
		encode: (value) => value instanceof Vector && [value.x, value.y],
		decode: ([x, y]) => new Vector(x, y)
	}
};
```

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: الـ hooks](/tutorial/kit/handle)
