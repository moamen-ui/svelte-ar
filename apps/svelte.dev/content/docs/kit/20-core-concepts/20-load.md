---
title: "تحميل البيانات"
tags: load
---

قبل أن يُعرض الـ component المسمّى [`+page.svelte`](routing#page-page.svelte) (والـ components المسمّاة [`+layout.svelte`](routing#layout-layout.svelte) التي تحتويه)، نحتاج غالبًا إلى جلب بعض البيانات. ونفعل ذلك بتعريف `load` functions.

## بيانات الصفحة [#Page-data]

يمكن أن يكون بجوار ملف `+page.svelte` ملف `+page.js` يصدّر `load` function، وتصبح القيمة التي تُرجعها متاحة للصفحة عبر الـ prop المسمّى `data`:

```js
/// file: src/routes/blog/[slug]/+page.js
/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	return {
		post: {
			title: `Title for ${params.slug} goes here`,
			content: `Content for ${params.slug} goes here`
		}
	};
}
```

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<h1>{data.post.title}</h1>
<div>{@html data.post.content}</div>
```

> [!LEGACY]
> قبل الإصدار 2.16.0، كان لا بد من تحديد نوع الـ props في الصفحة والـ layout كلٍّ على حدة:
> ```js
> /// file: +page.svelte
> /** @type {{ data: import('./$types').PageData }} */
> let { data } = $props();
> ```
>
> أما في Svelte 4 فكنت تستخدم `export let data` بدلًا من ذلك.

بفضل الـ module المسمّى `$types` الذي يُولَّد تلقائيًا، نحصل على أمان كامل للأنواع (type safety).

تعمل `load` function الموجودة في ملف `+page.js` على الخادم وفي المتصفح معًا (إلا إذا اقترنت بـ `export const ssr = false`، فعندئذٍ ستعمل [في المتصفح فقط](page-options#ssr)). وإذا كان لا بد أن تعمل `load` function _دائمًا_ على الخادم — لأنها تستخدم متغيرات بيئة (environment variable) خاصة، أو تصل إلى قاعدة بيانات مثلًا — فمكانها الملف `+page.server.js`.

قد تبدو النسخة الأقرب إلى الواقع من `load` function الخاصة بمقال المدونة، والتي تعمل على الخادم فقط وتجلب البيانات من قاعدة بيانات، على هذا النحو:

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPost(slug: string): Promise<{ title: string, content: string }>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	return {
		post: await db.getPost(params.slug)
	};
}
```

لاحظ أن النوع تغيّر من `PageLoad` إلى `PageServerLoad`، لأن الـ server `load` functions تستطيع الوصول إلى وسائط (argument) إضافية. ولمعرفة متى تستخدم `+page.js` ومتى تستخدم `+page.server.js`، انظر [الـ universal مقابل الـ server](load#Universal-vs-server).

## بيانات الـ layout [#Layout-data]

يمكن لملفات `+layout.svelte` أيضًا أن تحمّل البيانات، عبر `+layout.js` أو `+layout.server.js`.

```js
/// file: src/routes/blog/[slug]/+layout.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPostSummaries(): Promise<Array<{ title: string, slug: string }>>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load() {
	return {
		posts: await db.getPostSummaries()
	};
}
```

```svelte
<!--- file: src/routes/blog/[slug]/+layout.svelte --->
<script>
	/** @type {import('./$types').LayoutProps} */
	let { data, children } = $props();
</script>

<main>
	<!-- +page.svelte is `@render`ed here -->
	{@render children()}
</main>

<aside>
	<h2>More posts</h2>
	<ul>
		{#each data.posts as post}
			<li>
				<a href="/blog/{post.slug}">
					{post.title}
				</a>
			</li>
		{/each}
	</ul>
</aside>
```

> [!LEGACY]
> أُضيف `LayoutProps` في الإصدار 2.16.0. وفي الإصدارات الأقدم كان لا بد من تحديد نوع كل خاصية (property) على حدة:
> ```js
> /// file: +layout.svelte
> /** @type {{ data: import('./$types').LayoutData, children: Snippet }} */
> let { data, children } = $props();
> ```

البيانات التي تُرجعها `load` functions الخاصة بالـ layout متاحة للـ components المسمّاة `+layout.svelte` الفرعية، وللـ component المسمّى `+page.svelte`، وكذلك للـ layout الذي تنتمي إليه.

```svelte
/// file: src/routes/blog/[slug]/+page.svelte
<script>
	+++import { page } from '$app/state';+++

	/** @type {import('./$types').PageProps} */
	let { data } = $props();

+++	// we can access `data.posts` because it's returned from
	// the parent layout `load` function
	let index = $derived(data.posts.findIndex(post => post.slug === page.params.slug));
	let next = $derived(data.posts[index + 1]);+++
</script>

<h1>{data.post.title}</h1>
<div>{@html data.post.content}</div>

+++{#if next}
	<p>Next post: <a href="/blog/{next.slug}">{next.title}</a></p>
{/if}+++
```

> [!NOTE] إذا أرجعت عدة `load` functions بيانات تحمل المفتاح (key) نفسه، فإن الأخيرة هي التي «تفوز». فإذا أرجعت `load` الخاصة بالـ layout القيمة `{ a: 1, b: 2 }` وأرجعت `load` الخاصة بالصفحة القيمة `{ b: 3, c: 4 }`، فالنتيجة هي `{ a: 1, b: 3, c: 4 }`.

## page.data

يستطيع الـ component المسمّى `+page.svelte`، وكل component من نوع `+layout.svelte` فوقه، الوصول إلى بياناته الخاصة بالإضافة إلى كل بيانات الآباء (parent).

وفي بعض الحالات نحتاج إلى العكس: أن يصل layout أب إلى بيانات الصفحة أو إلى بيانات layout ابن. فقد يريد الـ layout الجذر، مثلًا، الوصول إلى الخاصية `title` التي تُرجعها `load` function في `+page.js` أو `+page.server.js`. ويمكن فعل ذلك عبر `page.data`:

```svelte
<!--- file: src/routes/+layout.svelte --->
<script>
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.data.title}</title>
</svelte:head>
```

تأتي معلومات الأنواع الخاصة بـ `page.data` من `App.PageData`.

## الـ universal مقابل الـ server [#Universal-vs-server]

كما رأينا، هناك نوعان من `load` functions:

* الملفان `+page.js` و`+layout.js` يصدّران _universal_ `load` functions تعمل على الخادم وفي المتصفح معًا
* الملفان `+page.server.js` و`+layout.server.js` يصدّران _server_ `load` functions تعمل على جهة الخادم فقط

من الناحية المفاهيمية هما الشيء نفسه، لكن بينهما فروق مهمة يجب الانتباه إليها.

### متى تعمل كل load function؟ [#When-does-which-load-function-run]

الـ server `load` functions تعمل _دائمًا_ على الخادم.

افتراضيًا، تعمل الـ universal `load` functions على الخادم أثناء الـ SSR عندما يزور المستخدم صفحتك لأول مرة. ثم تعمل مرة أخرى أثناء الـ hydration، فتعيد استخدام أي استجابات (response) جاءت من [طلبات fetch](#Making-fetch-requests). وكل الاستدعاءات اللاحقة للـ universal `load` functions تحدث في المتصفح. ويمكنك تخصيص هذا السلوك عبر [خيارات الصفحة](page-options). وإذا عطّلت [الـ server-side rendering](page-options#ssr) فستحصل على SPA، وستعمل الـ universal `load` functions _دائمًا_ على العميل.

إذا كان الـ route يحتوي على universal `load` function وserver `load` function معًا، فإن الـ server `load` تعمل أولًا.

تُستدعى `load` function وقت التشغيل (runtime)، إلا إذا عملت [prerender](page-options#prerender) للصفحة، فعندئذٍ تُستدعى وقت البناء (build time).

### المدخلات [#Input]

تستطيع كلٌّ من الـ universal `load` functions والـ server `load` functions الوصول إلى خصائص (property) تصف الطلب (request) وهي `params` و`route` و`url`، وإلى دوال (function) متنوعة وهي `fetch` و`setHeaders` و`parent` و`depends` و`untrack`. وستجد شرحها في الأقسام التالية.

تُستدعى الـ server `load` functions بالكائن (object) `ServerLoadEvent`، الذي يرث `cookies` و`getClientAddress` و`locals` و`platform` و`request` من `RequestEvent`.

أما الـ universal `load` functions فتُستدعى بالكائن `LoadEvent`، وله الخاصية `data`. وإذا كانت لديك `load` functions في `+page.js` و`+page.server.js` معًا (أو في `+layout.js` و`+layout.server.js`)، فإن القيمة التي تُرجعها الـ server `load` function تصبح الخاصية `data` في وسيط (argument) الـ universal `load` function.

### المخرجات [#Output]

تستطيع الـ universal `load` function أن تُرجع كائنًا (object) يحتوي أي قيم، بما في ذلك أشياء مثل أصناف (class) مخصصة وconstructors الخاصة بالـ components.

أما الـ server `load` function فيجب أن تُرجع بيانات يمكن عمل serialize لها بواسطة [devalue](https://github.com/rich-harris/devalue)، أي كل ما يمكن تمثيله بـ JSON بالإضافة إلى أشياء مثل `BigInt` و`Date` و`Map` و`Set` و`RegExp`، أو المراجع المتكررة والدائرية، حتى يمكن نقلها عبر الشبكة. ويمكن أن تتضمن بياناتك [promises](#Streaming-with-promises)، وفي هذه الحالة ستُرسل إلى المتصفحات بالـ streaming. وإذا احتجت إلى عمل serialize وdeserialize لأنواع مخصصة، فاستخدم [الـ transport hooks](hooks#transport).

### متى تستخدم أيًّا منهما [#When-to-use-which]

الـ server `load` functions مناسبة حين تحتاج إلى الوصول إلى البيانات مباشرةً من قاعدة بيانات أو من نظام الملفات، أو إلى استخدام متغيرات بيئة (environment variable) خاصة.

والـ universal `load` functions مفيدة حين تحتاج إلى عمل `fetch` لبيانات من API خارجي دون الحاجة إلى بيانات اعتماد خاصة، لأن SvelteKit يستطيع جلب البيانات مباشرةً من الـ API بدلًا من المرور عبر خادمك. وهي مفيدة أيضًا حين تحتاج إلى إرجاع شيء لا يمكن عمل serialize له، مثل constructor خاص بـ component من Svelte.

وفي حالات نادرة قد تحتاج إلى استخدام الاثنين معًا، فمثلًا قد تحتاج إلى إرجاع نسخة (instance) من صنف (class) مخصص تمت تهيئتها ببيانات من خادمك. وعند استخدامهما معًا، لا تُمرَّر القيمة التي تُرجعها الـ server `load` إلى الصفحة مباشرةً، بل إلى الـ universal `load` function (في الخاصية `data`):

```js
/// file: src/routes/+page.server.js
/** @type {import('./$types').PageServerLoad} */
export async function load() {
	return {
		serverMessage: 'hello from server load function'
	};
}
```

```js
/// file: src/routes/+page.js
// @errors: 18047
/** @type {import('./$types').PageLoad} */
export async function load({ data }) {
	return {
		serverMessage: data.serverMessage,
		universalMessage: 'hello from universal load function'
	};
}
```

## استخدام بيانات الـ URL [#Using-URL-data]

كثيرًا ما تعتمد `load` function على الـ URL بشكل أو بآخر. ولهذا توفّر لك `load` function الخصائص `url` و`route` و`params`.

### url

نسخة (instance) من [`URL`](https://developer.mozilla.org/en-US/docs/Web/API/URL)، تحتوي على خصائص (property) مثل `origin` و`hostname` و`pathname` و`searchParams` التي تحتوي على سلسلة الاستعلام بعد تحليلها في كائن (object) [`URLSearchParams`](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams). ولا يمكن الوصول إلى `url.hash` أثناء `load`، لأنه غير متاح على الخادم.

> [!NOTE] في بعض البيئات يُشتق هذا من الـ headers الخاصة بالطلب أثناء الـ server-side rendering. فإذا كنت تستخدم [adapter-node](adapter-node) مثلًا، فقد تحتاج إلى ضبط الـ adapter كي يكون الـ URL صحيحًا.

### route

يحتوي على اسم مجلد الـ route الحالي، بالنسبة إلى `src/routes`:

```js
/// file: src/routes/a/[b]/[...c]/+page.js
/** @type {import('./$types').PageLoad} */
export function load({ route }) {
	console.log(route.id); // '/a/[b]/[...c]'
}
```

### params

تُشتق `params` من `url.pathname` و`route.id`.

إذا كانت قيمة `route.id` هي `/a/[b]/[...c]` وقيمة `url.pathname` هي `/a/x/y/z`، فسيبدو الكائن `params` هكذا:

```json
{
	"b": "x",
	"c": "y/z"
}
```

## إرسال طلبات fetch [#Making-fetch-requests]

لجلب البيانات من API خارجي أو من handler في `+server.js`، يمكنك استخدام الدالة `fetch` المتوفرة، وهي تتصرف مثل [الـ web API الأصلي `fetch`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) مع بعض الميزات الإضافية:

- يمكن استخدامها لإرسال طلبات مصحوبة ببيانات اعتماد على الخادم، لأنها ترث الـ headers المسمّاة `cookie` و`authorization` من طلب الصفحة.
- يمكنها إرسال طلبات نسبية (relative) على الخادم (فعادةً يتطلب `fetch` عنوان URL يتضمن الـ origin حين يُستخدم في بيئة الخادم).
- الطلبات الداخلية (مثل الطلبات إلى routes من نوع `+server.js`) تذهب مباشرةً إلى دالة (function) الـ handler حين تعمل على الخادم، دون العبء الإضافي (overhead) لاستدعاء HTTP.
- أثناء الـ server-side rendering، تُلتقط الاستجابة وتُضمَّن داخل HTML المعروض، وذلك بالتدخل في الدوال `text` و`json` و`arrayBuffer` الخاصة بالكائن `Response`. لاحظ أنه _لن_ يُعمل serialize للـ headers ما لم تُضمَّن صراحةً عبر [`filterSerializedResponseHeaders`](hooks#handle).
- أثناء الـ hydration، تُقرأ الاستجابة من HTML، مما يضمن الاتساق ويمنع طلب شبكة إضافيًا. فإذا ظهر لك تحذير في طرفية المتصفح عند استخدام `fetch` الخاصة بالمتصفح بدلًا من `fetch` الخاصة بـ `load`، فهذا هو السبب.

```js
/// file: src/routes/items/[id]/+page.js
/** @type {import('./$types').PageLoad} */
export async function load({ fetch, params }) {
	const res = await fetch(`/api/items/${params.id}`);
	const item = await res.json();

	return { item };
}
```

## الـ cookies [#Cookies]

تستطيع الـ server `load` function الحصول على [`cookies`](@sveltejs-kit#Cookies) كما هو موضح أدناه. وعند ضبط الـ cookies، يوفّر SvelteKit قيمًا افتراضية للخيارات `httpOnly` و`secure` و`path` — كما هو موضح في [توثيق الـ API](@sveltejs-kit#Cookies) — لتحسين الأمان وتجربة المطوّر.

```js
/// file: src/routes/+layout.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getUser(sessionid: string | undefined): Promise<{ name: string, avatar: string }>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load({ cookies }) {
	const sessionid = cookies.get('sessionid');

	return {
		user: await db.getUser(sessionid)
	};
}
```

لا تُمرَّر الـ cookies عبر الدالة `fetch` المتوفرة إلا إذا كان المضيف المستهدف هو نفسه مضيف تطبيق SvelteKit أو نطاقًا فرعيًا أكثر تحديدًا منه.

فمثلًا، إذا كان SvelteKit يخدم my.domain.com:
- domain.com لن يستقبل الـ cookies
- my.domain.com سيستقبل الـ cookies
- api.domain.com لن يستقبل الـ cookies
- sub.my.domain.com سيستقبل الـ cookies

أما الـ cookies الأخرى فلن تُمرَّر عند ضبط `credentials: 'include'`، لأن SvelteKit لا يعرف إلى أي نطاق ينتمي كل cookie (فالمتصفح لا يمرّر هذه المعلومة)، ولذلك ليس من الآمن تمرير أيٍّ منها. استخدم [الـ hook المسمّى handleFetch](hooks#handleFetch) للالتفاف على ذلك.

## الـ headers [#Headers]

تستطيع الـ server `load` functions والـ universal `load` functions كلتاهما الوصول إلى الدالة `setHeaders`، التي تستطيع، حين تعمل على الخادم، ضبط الـ headers الخاصة بالاستجابة. (وحين تعمل في المتصفح لا يكون لـ `setHeaders` أي تأثير.) وهذا مفيد إذا أردت مثلًا أن تُخزَّن الصفحة في الـ cache:

```js
// @errors: 2322 1360
/// file: src/routes/products/+page.js
/** @type {import('./$types').PageLoad} */
export async function load({ fetch, setHeaders }) {
	const url = `https://cms.example.com/products.json`;
	const response = await fetch(url);

	// Headers are only set during SSR, caching the page's HTML
	// for the same length of time as the underlying data.
	setHeaders({
		age: response.headers.get('age'),
		'cache-control': response.headers.get('cache-control')
	});

	return response.json();
}
```

ضبط الـ header نفسه أكثر من مرة (حتى في `load` functions منفصلة) يُعدّ خطأ. فلا يمكنك ضبط header معيّن إلا مرة واحدة باستخدام `setHeaders`. كما لا يمكنك إضافة header باسم `set-cookie` بواسطة `setHeaders`؛ استخدم `cookies.set(name, value, options)` بدلًا من ذلك.

## استخدام بيانات الأب [#Using-parent-data]

من المفيد أحيانًا أن تصل `load` function إلى بيانات `load` function أب (parent)، ويمكن ذلك عبر `await parent()`:

```js
/// file: src/routes/+layout.js
/** @type {import('./$types').LayoutLoad} */
export function load() {
	return { a: 1 };
}
```

```js
/// file: src/routes/abc/+layout.js
/** @type {import('./$types').LayoutLoad} */
export async function load({ parent }) {
	const { a } = await parent();
	return { b: a + 1 };
}
```

```js
/// file: src/routes/abc/+page.js
/** @type {import('./$types').PageLoad} */
export async function load({ parent }) {
	const { a, b } = await parent();
	return { c: a + b };
}
```

```svelte
<!--- file: src/routes/abc/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<!-- renders `1 + 2 = 3` -->
<p>{data.a} + {data.b} = {data.c}</p>
```

> [!NOTE] لاحظ أن `load` function في `+page.js` تستقبل البيانات المدمجة من `load` functions الخاصة بالـ layout كلتيهما، وليس من الأب المباشر فقط.

داخل `+page.server.js` و`+layout.server.js`، تُرجع `parent` البيانات من ملفات `+layout.server.js` الخاصة بالآباء.

وفي `+page.js` أو `+layout.js` ستُرجع البيانات من ملفات `+layout.js` الخاصة بالآباء. لكن غياب `+layout.js` يُعامَل كأنه الدالة `({ data }) => data`، أي أنها ستُرجع أيضًا البيانات من ملفات `+layout.server.js` الخاصة بالآباء التي لم يحجبها ملف `+layout.js`.

احرص على ألا تُنشئ waterfalls عند استخدام `await parent()`. هنا مثلًا، لا تعتمد `getData(params)` على نتيجة استدعاء `parent()`، لذلك ينبغي أن نستدعيها أولًا لتجنب تأخير العرض.

```js
/// file: +page.js
// @filename: ambient.d.ts
declare function getData(params: Record<string, string>): Promise<{ meta: any }>

// @filename: index.js
// ---cut---
/** @type {import('./$types').PageLoad} */
export async function load({ params, parent }) {
	---const parentData = await parent();---
	const data = await getData(params);
	+++const parentData = await parent();+++

	return {
		...data,
		meta: { ...parentData.meta, ...data.meta }
	};
}
```

## الأخطاء [#Errors]

إذا رُمي خطأ (error) أثناء `load`، فسيُعرض أقرب [`+error.svelte`](routing#error). وبالنسبة إلى [أخطاء التطبيق](errors#App-errors)، استخدم الـ helper المسمّى `error` من `@sveltejs/kit` لتحديد رمز حالة HTTP ورسالة اختيارية:

```js
/// file: src/routes/admin/+layout.server.js
// @filename: ambient.d.ts
declare namespace App {
	interface Locals {
		user?: {
			name: string;
			isAdmin: boolean;
		}
	}
}

// @filename: index.js
// ---cut---
import { error } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
	if (!locals.user) {
		error(401, 'not logged in');
	}

	if (!locals.user.isAdmin) {
		error(403, 'not an admin');
	}
}
```

يؤدي استدعاء `error(...)` إلى رمي استثناء (exception)، مما يسهّل إيقاف التنفيذ من داخل دوال (function) الـ helpers.

يُمرَّر كل خطأ إلى [الـ hook المسمّى `handleError`](hooks#handleError). ويُعامَل [الخطأ غير المعروف](errors#Unknown-errors) على أنه خطأ 500 Internal Error ما لم يقرر الـ hook خلاف ذلك.

> [!NOTE] [في SvelteKit 1.x](migrating-to-sveltekit-2#redirect-and-error-are-no-longer-thrown-by-you) كان عليك أن ترمي الخطأ بنفسك بـ `throw`

## إعادة التوجيه [#Redirects]

لإعادة توجيه المستخدمين، استخدم الـ helper المسمّى `redirect` من `@sveltejs/kit` لتحديد الموقع الذي يجب أن يُعاد توجيههم إليه، مع رمز حالة من النوع `3xx`. (أثناء التنقّل على جهة العميل لا يكون لرمز الحالة أي تأثير.) وكما في `error(...)`، يؤدي استدعاء `redirect(...)` إلى رمي استثناء، مما يسهّل إيقاف التنفيذ من داخل دوال (function) الـ helpers.

```js
/// file: src/routes/user/+layout.server.js
// @filename: ambient.d.ts
declare namespace App {
	interface Locals {
		user?: {
			name: string;
		}
	}
}

// @filename: index.js
// ---cut---
import { redirect } from '@sveltejs/kit';

/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
	if (!locals.user) {
		redirect(307, '/login');
	}
}
```

> [!NOTE] لا تستخدم `redirect()` داخل كتلة `try {...}`، لأن إعادة التوجيه ستُطلق عبارة `catch` فورًا.

في المتصفح، يمكنك أيضًا الانتقال برمجيًا خارج `load` function باستخدام [`goto`]($app-navigation#goto) من [`$app/navigation`]($app-navigation).

> [!NOTE] [في SvelteKit 1.x](migrating-to-sveltekit-2#redirect-and-error-are-no-longer-thrown-by-you) كان عليك أن ترمي `redirect` بنفسك بـ `throw`

## الـ streaming مع الـ promises [#Streaming-with-promises]

عند استخدام server `load`، تُرسَل الـ promises إلى المتصفح بالـ streaming فور اكتمالها. وهذا مفيد إذا كانت لديك بيانات بطيئة وغير أساسية، إذ يمكنك بدء عرض الصفحة قبل أن تتوفر كل البيانات:

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare global {
	const loadPost: (slug: string) => Promise<{ title: string, content: string }>;
	const loadComments: (slug: string) => Promise<{ content: string }>;
}

export {};

// @filename: index.js
// ---cut---
/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	return {
		// make sure the `await` happens at the end, otherwise we
		// can't start loading comments until we've loaded the post
		comments: loadComments(params.slug),
		post: await loadPost(params.slug)
	};
}
```

وهذا مفيد لإنشاء حالات تحميل هيكلية (skeleton)، مثلًا:

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<h1>{data.post.title}</h1>
<div>{@html data.post.content}</div>

{#await data.comments}
	Loading comments...
{:then comments}
	{#each comments as comment}
		<p>{comment.content}</p>
	{/each}
{:catch error}
	<p>error loading comments: {error.message}</p>
{/await}
```

عند عمل streaming للبيانات، احرص على معالجة رفض الـ promises معالجة صحيحة. وبالتحديد، قد ينهار الخادم بخطأ «unhandled promise rejection» إذا فشل promise محمَّل بطريقة lazy قبل أن يبدأ العرض (وهي اللحظة التي يُلتقط فيها الفشل) ولم يعالج الخطأ بأي طريقة. وعند استخدام `fetch` الخاصة بـ SvelteKit مباشرةً داخل `load` function، يعالج SvelteKit هذه الحالة نيابةً عنك. أما بالنسبة إلى الـ promises الأخرى، فيكفي إرفاق `catch` فارغة (noop) بالـ promise لتعليمه على أنه معالَج.

```js
/// file: src/routes/+page.server.js
/** @type {import('./$types').PageServerLoad} */
export function load({ fetch }) {
	const ok_manual = Promise.reject();
	ok_manual.catch(() => {});

	return {
		ok_manual,
		ok_fetch: fetch('/fetch/that/could/fail'),
		dangerous_unhandled: Promise.reject()
	};
}
```

> [!NOTE] في المنصات التي لا تدعم الـ streaming، مثل AWS Lambda أو Firebase، تُخزَّن الاستجابات مؤقتًا في buffer. وهذا يعني أن الصفحة لن تُعرض إلا بعد اكتمال كل الـ promises. وإذا كنت تستخدم proxy (مثل NGINX)، فتأكد من أنه لا يعمل buffer لاستجابات الخادم الذي يمرّر إليه الطلبات.

> [!NOTE] لا يعمل الـ streaming للبيانات إلا عند تفعيل JavaScript. وينبغي أن تتجنب إرجاع الـ promises من universal `load` function إذا كانت الصفحة تُعرض على الخادم، لأنها _لا_ تُرسل بالـ streaming، بل يُعاد إنشاء الـ promise عندما تعمل الدالة (function) من جديد في المتصفح.

> [!NOTE] لا يمكن تغيير الـ headers ورمز الحالة الخاصَّين بالاستجابة بعد أن تبدأ بالـ streaming، ولذلك لا يمكنك استدعاء `setHeaders` أو رمي عمليات إعادة توجيه داخل promise يُرسَل بالـ streaming.

> [!NOTE] [في SvelteKit 1.x](migrating-to-sveltekit-2#Top-level-promises-are-no-longer-awaited) كانت الـ promises في المستوى الأعلى تُنتظر تلقائيًا بـ await، ولم تكن تُرسل بالـ streaming إلا الـ promises المتداخلة.

## التحميل بالتوازي [#Parallel-loading]

عند عرض صفحة (أو التنقّل إليها)، يشغّل SvelteKit جميع `load` functions في الوقت نفسه، فيتجنب حدوث waterfall في الطلبات. وأثناء التنقّل على جهة العميل، تُجمَّع نتيجة استدعاء عدة server `load` functions في استجابة واحدة. وبعد أن تُرجع جميع `load` functions نتائجها، تُعرض الصفحة.

## إعادة تشغيل الـ load functions [#Rerunning-load-functions]

يتتبّع SvelteKit الـ dependencies الخاصة بكل `load` function لتجنب إعادة تشغيلها دون داعٍ أثناء التنقّل.

فمثلًا، لنفترض زوجًا من `load` functions كالتالي...

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPost(slug: string): Promise<{ title: string, content: string }>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	return {
		post: await db.getPost(params.slug)
	};
}
```

```js
/// file: src/routes/blog/[slug]/+layout.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPostSummaries(): Promise<Array<{ title: string, slug: string }>>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load() {
	return {
		posts: await db.getPostSummaries()
	};
}
```

...فالدالة (function) الموجودة في `+page.server.js` سيُعاد تشغيلها إذا انتقلنا من `/blog/trying-the-raw-meat-diet` إلى `/blog/i-regret-my-choices` لأن `params.slug` تغيّر. أما الموجودة في `+layout.server.js` فلن يُعاد تشغيلها، لأن البيانات ما زالت صالحة. بعبارة أخرى، لن نستدعي `db.getPostSummaries()` مرة ثانية.

وأي `load` function تستدعي `await parent()` سيُعاد تشغيلها أيضًا إذا أُعيد تشغيل `load` function أب.

لا ينطبق تتبّع الـ dependencies _بعد_ أن تُرجع `load` function نتيجتها. فمثلًا، الوصول إلى `params.x` داخل [promise](#Streaming-with-promises) متداخل لن يؤدي إلى إعادة تشغيل الدالة عندما تتغير `params.x`. (لا تقلق، سيظهر لك تحذير أثناء التطوير إذا فعلت ذلك دون قصد.) بدلًا من ذلك، اقرأ المعامل (parameter) في الجزء الرئيسي من `load` function.

تُتتبَّع معاملات البحث (search parameter) بشكل مستقل عن بقية الـ url. فمثلًا، الوصول إلى `event.url.searchParams.get("x")` داخل `load` function سيجعلها تعمل من جديد عند الانتقال من `?x=1` إلى `?x=2`، لكن ليس عند الانتقال من `?x=1&y=1` إلى `?x=1&y=2`.

### إيقاف تتبّع الـ dependencies [#Untracking-dependencies]

في حالات نادرة قد ترغب في استثناء شيء ما من آلية تتبّع الـ dependencies. ويمكنك فعل ذلك بالدالة `untrack` المتوفرة:

```js
/// file: src/routes/+page.js
/** @type {import('./$types').PageLoad} */
export async function load({ untrack, url }) {
	// Untrack url.pathname so that path changes don't trigger a rerun
	if (untrack(() => url.pathname === '/')) {
		return { message: 'Welcome!' };
	}
}
```

### الـ invalidation اليدوي [#Manual-invalidation]

يمكنك أيضًا إعادة تشغيل `load` functions الخاصة بالصفحة الحالية باستخدام [`invalidate(url)`]($app-navigation#invalidate)، التي تعيد تشغيل كل `load` functions التي تعتمد على `url`، وباستخدام [`refreshAll()`]($app-navigation#refreshAll)، التي تعيد تشغيل كل `load` function وكل الـ queries النشطة. ولا تعتمد الـ server `load` functions تلقائيًا على `url` جُلب بـ fetch أبدًا، تجنبًا لتسريب الأسرار إلى العميل.

> [!NOTE] لا تعيد `refreshAll` ضبط `page.state`، على عكس سلفها المهمل `invalidateAll`.

تعتمد `load` function على `url` إذا استدعت `fetch(url)` أو `depends(url)`. لاحظ أن `url` يمكن أن يكون معرّفًا مخصصًا يبدأ بـ `[a-z]:`:

```js
/// file: src/routes/random-number/+page.js
/** @type {import('./$types').PageLoad} */
export async function load({ fetch, depends }) {
	// load reruns when `invalidate('https://api.example.com/random-number')` is called...
	const response = await fetch('https://api.example.com/random-number');

	// ...or when `invalidate('app:random')` is called
	depends('app:random');

	return {
		number: await response.json()
	};
}
```

```svelte
<!--- file: src/routes/random-number/+page.svelte --->
<script>
	import { invalidate, refreshAll } from '$app/navigation';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	function rerunLoadFunction() {
		// any of these will cause the `load` function to rerun
		invalidate('app:random');
		invalidate('https://api.example.com/random-number');
		invalidate(url => url.href.includes('random-number'));
		refreshAll();
	}
</script>

<p>random number: {data.number}</p>
<button onclick={rerunLoadFunction}>Update random number</button>
```

### متى يُعاد تشغيل الـ load functions؟ [#When-do-load-functions-rerun]

باختصار، يُعاد تشغيل `load` function في الحالات التالية:

- إذا أشارت إلى خاصية (property) في `params` تغيّرت قيمتها
- إذا أشارت إلى خاصية في `url` (مثل `url.pathname` أو `url.search`) تغيّرت قيمتها. أما الخصائص في `request.url` فلا تُتتبَّع
- إذا استدعت `url.searchParams.get(...)` أو `url.searchParams.getAll(...)` أو `url.searchParams.has(...)` وتغيّر المعامل (parameter) المعني. والوصول إلى خصائص أخرى في `url.searchParams` له التأثير نفسه الذي للوصول إلى `url.search`.
- إذا استدعت `await parent()` وأُعيد تشغيل `load` function أب (parent)
- إذا استدعت server `load` function ابنة (child) `await parent()` وكان يُعاد تشغيلها، وكان الأب أيضًا server `load` function. أما universal `load` function التي تستدعي `await parent()` فتعيد استخدام بيانات الأب الموجودة بدلًا من ذلك
- إذا صرّحت عن dependency على URL معيّن عبر [`fetch`](#Making-fetch-requests) (في الـ universal `load` فقط) أو [`depends`](@sveltejs-kit#LoadEvent)، ثم عُلِّم ذلك الـ URL على أنه غير صالح بواسطة [`invalidate(url)`]($app-navigation#invalidate)
- إذا أُجبرت كل `load` functions النشطة على إعادة التشغيل بواسطة [`refreshAll()`]($app-navigation#refreshAll)

قد تتغير `params` و`url` استجابةً للنقر على رابط `<a href="..">`، أو [التفاعل مع `<form>`](form-actions#GET-vs-POST)، أو استدعاء [`goto`]($app-navigation#goto)، أو [`redirect`](@sveltejs-kit#redirect).

لاحظ أن إعادة تشغيل `load` function تحدّث الـ prop المسمّى `data` داخل `+layout.svelte` أو `+page.svelte` المقابل، ولا تؤدي إلى إعادة إنشاء الـ component. ونتيجةً لذلك تبقى الحالة (state) الداخلية محفوظة. وإذا لم يكن هذا ما تريده، فيمكنك إعادة ضبط ما تحتاج إلى إعادة ضبطه داخل callback الخاص بـ [`afterNavigate`]($app-navigation#afterNavigate)، و/أو لفّ الـ component في كتلة (block) [`{#key ...}`](../svelte/key).

## آثار ذلك على المصادقة [#Implications-for-authentication]

هناك ميزتان في تحميل البيانات لهما آثار مهمة على فحوص المصادقة (auth):
- الـ layout `load` functions لا تعمل مع كل طلب، مثلًا أثناء التنقّل على جهة العميل بين الـ routes الفرعية. [(متى يُعاد تشغيل الـ load functions؟)](load#Rerunning-load-functions-When-do-load-functions-rerun)
- تعمل `load` functions الخاصة بالـ layout والصفحة في الوقت نفسه ما لم تُستدعَ `await parent()`. وإذا رمت `load` الخاصة بالـ layout خطأً، فستعمل `load` الخاصة بالصفحة، لكن العميل لن يستقبل البيانات التي أرجعتها.

هناك عدة استراتيجيات ممكنة لضمان إجراء فحص المصادقة قبل الشيفرة المحمية.

لمنع الـ waterfalls في البيانات والحفاظ على الـ caches الخاصة بـ `load` functions في الـ layout:
- استخدم [الـ hook المسمّى `handle`](auth#Integration-points-Protecting-multiple-routes) لحماية عدة routes، قبل أن تعمل أي `load` functions
- استخدم حواجز المصادقة (auth guards) مباشرةً داخل `load` functions في `+page.server.js` للحماية الخاصة بكل route

إن وضع auth guard في `+layout.server.js` يستلزم أن تستدعي كل الصفحات الفرعية `await parent()` قبل الشيفرة المحمية. وما لم تعتمد كل صفحة فرعية على البيانات التي تُرجعها `await parent()`، فإن الخيارات الأخرى ستكون أفضل أداءً.

## استخدام `getRequestEvent` [#Using-getRequestEvent]

عند تشغيل الـ server `load` functions، يمكن أيضًا الحصول على الكائن `event` الممرَّر إلى الدالة (function) كوسيط (argument) عبر [`getRequestEvent`]($app-server#getRequestEvent). وهذا يتيح للمنطق المشترك (مثل auth guards) أن يصل إلى معلومات الطلب الحالي دون الحاجة إلى تمريرها من دالة إلى أخرى.

فمثلًا، قد تكون لديك دالة تشترط أن يكون المستخدم مسجّلًا الدخول، وتعيد توجيهه إلى `/login` إن لم يكن كذلك:

```js
/// file: src/lib/server/auth.js
// @filename: ambient.d.ts
interface User {
	name: string;
}

declare namespace App {
	interface Locals {
		user?: User;
	}
}

// @filename: index.ts
// ---cut---
import { redirect } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';

export function requireLogin() {
	const { locals, url } = getRequestEvent();

	// assume `locals.user` is populated in `handle`
	if (!locals.user) {
		const redirectTo = url.pathname + url.search;
		const params = new URLSearchParams({ redirectTo });

		redirect(303, `/login?${params}`);
	}

	return locals.user;
}
```

الآن يمكنك استدعاء `requireLogin` في أي `load` function (أو في [form action](form-actions) مثلًا) لضمان أن المستخدم مسجّل الدخول:

```js
/// file: +page.server.js
// @filename: ambient.d.ts

declare module '#lib/server/auth.js' {
	interface User {
		name: string;
	}

	export function requireLogin(): User;
}

// @filename: index.ts
// ---cut---
import { requireLogin } from '#lib/server/auth.js';

export function load() {
	const user = requireLogin();

	// `user` is guaranteed to be a user object here, because otherwise
	// `requireLogin` would throw a redirect and we wouldn't get here
	return {
		message: `hello ${user.name}!`
	};
}
```

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: تحميل البيانات](/tutorial/kit/page-data)
- [الدليل التفاعلي: الأخطاء وإعادة التوجيه](/tutorial/kit/error-basics)
- [الدليل التفاعلي: التحميل المتقدم](/tutorial/kit/await-parent)
