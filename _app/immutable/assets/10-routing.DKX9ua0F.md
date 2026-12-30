---
title: "الـ routing"
tags: routing
---

في قلب SvelteKit يوجد _router يعتمد على نظام الملفات_. فالـ routes في تطبيقك — أي مسارات الـ URL التي يستطيع المستخدمون الوصول إليها — تُحدَّد بالمجلدات الموجودة في شيفرتك:

- `src/routes` هو الـ route الجذر
- `src/routes/about` ينشئ الـ route المسمّى `/about`
- `src/routes/blog/[slug]` ينشئ route له _param_ هو `slug`، ويمكن استخدامه لتحميل البيانات بشكل ديناميكي (dynamic) عندما يطلب المستخدم صفحة مثل `/blog/hello-world`

> [!NOTE] يمكنك تغيير `src/routes` إلى مجلد آخر بتعديل [إعدادات المشروع](@sveltejs-kit-vite).

يحتوي كل مجلد route على ملف واحد أو أكثر من _ملفات الـ route_، ويمكن التعرف عليها من البادئة (prefix) `+`.

سنعرّف بهذه الملفات بتفصيل أكبر بعد قليل، لكن إليك بعض القواعد البسيطة التي تساعدك على تذكّر طريقة عمل الـ routing في SvelteKit:

* يمكن لكل الملفات أن تعمل على الخادم (server)
* تعمل كل الملفات على العميل (client) عدا ملفات `+server`
* ملفات `+layout` و`+error` تنطبق على المجلدات الفرعية كما تنطبق على المجلد الذي توجد فيه

> [!NOTE] عند التنقّل (navigation) من الصفحة A إلى B، يحتفظ SvelteKit بالـ components المشتركة بينهما — [انظر هنا](state-management#Component-and-page-state-is-preserved) لمزيد من التفاصيل.

## +page

### +page.svelte

يعرّف الـ component المسمّى `+page.svelte` صفحة من صفحات تطبيقك. افتراضيًا تُعرض الصفحات على الخادم ([SSR](glossary#SSR)) عند الطلب (request) الأول، وفي المتصفح ([CSR](glossary#CSR)) عند التنقّل اللاحق.

```svelte
<!--- file: src/routes/+page.svelte --->
<h1>Hello and welcome to my site!</h1>
<a href="/about">About my site</a>
```

```svelte
<!--- file: src/routes/about/+page.svelte --->
<h1>About this site</h1>
<p>TODO...</p>
<a href="/">Home</a>
```

> [!NOTE] يستخدم SvelteKit العناصر (element) `<a>` للتنقّل بين الـ routes، بدلًا من component خاص بإطار عمل (framework) معيّن مثل `<Link>`.

يمكن للصفحات أن تستقبل البيانات من دوال (function) `load` عبر الـ prop المسمّى `data`.

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<h1>{data.title}</h1>
<div>{@html data.content}</div>
```

منذ الإصدار 2.24، تستقبل الصفحات أيضًا الـ prop المسمّى `params`، وتُحدَّد أنواعه (type) بناءً على الـ params الخاصة بالـ route. وهذا مفيد خصوصًا عند استخدامه مع [الـ remote functions](remote-functions):

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	import { getPost } from '../blog.remote';

	/** @type {import('./$types').PageProps} */
	let { params } = $props();

	const post = $derived(await getPost(params.slug));
</script>

<h1>{post.title}</h1>
<div>{@html post.content}</div>
```

> [!LEGACY]
> أُضيف `PageProps` في الإصدار 2.16.0. في الإصدارات الأقدم كان عليك تحديد نوع الخاصية (property) `data` يدويًا باستخدام `PageData`، انظر [$types](#\$types).
>
> في Svelte 4 كنت تستخدم `export let data` بدلًا من ذلك.

### +page.js

كثيرًا ما تحتاج الصفحة إلى تحميل بعض البيانات قبل أن تُعرض. لهذا نضيف الـ module المسمّى `+page.js` الذي يصدّر `load` function:

```js
/// file: src/routes/blog/[slug]/+page.js
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	if (params.slug === 'hello-world') {
		return {
			title: 'Hello world!',
			content: 'Welcome to our blog. Lorem ipsum dolor sit amet...'
		};
	}

	error(404, 'Not found');
}
```

تعمل هذه الدالة (function) مع `+page.svelte`، أي أنها تعمل على الخادم أثناء الـ server-side rendering، وفي المتصفح أثناء التنقّل على جهة العميل. انظر [`load`](load) للتفاصيل الكاملة عن الـ API.

بالإضافة إلى `load`، يمكن لـ `+page.js` أن يصدّر قيمًا تضبط سلوك الصفحة:

- `export const prerender = true` أو `false` أو `'auto'`
- `export const ssr = true` أو `false`
- `export const csr = true` أو `false`

يمكنك الاطلاع على مزيد من المعلومات عنها في [خيارات الصفحة](page-options).

### +page.server.js

إذا كانت الـ `load` function لا تستطيع العمل إلا على الخادم — كأن تحتاج إلى جلب بيانات من قاعدة بيانات، أو إلى الوصول إلى [متغيرات البيئة](environment-variables) الخاصة مثل مفاتيح الـ API — فيمكنك إعادة تسمية `+page.js` إلى `+page.server.js` وتغيير النوع `PageLoad` إلى `PageServerLoad`.

```js
/// file: src/routes/blog/[slug]/+page.server.js

// @filename: ambient.d.ts
declare global {
	const getPostFromDatabase: (slug: string) => {
		title: string;
		content: string;
	}
}

export {};

// @filename: index.js
// ---cut---
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const post = await getPostFromDatabase(params.slug);

	if (post) {
		return post;
	}

	error(404, 'Not found');
}
```

أثناء التنقّل على جهة العميل، يحمّل SvelteKit هذه البيانات من الخادم، ما يعني أن القيمة المُرجَعة يجب أن تكون قابلة للـ serialization باستخدام [devalue](https://github.com/rich-harris/devalue). انظر [`load`](load) للتفاصيل الكاملة عن الـ API.

وكما في `+page.js`، يمكن لـ `+page.server.js` أن يصدّر [خيارات الصفحة](page-options) — `prerender` و`ssr` و`csr`.

ويمكن أن يصدّر الملف `+page.server.js` أيضًا _actions_. فإذا كانت `load` تتيح لك قراءة البيانات من الخادم، فإن `actions` تتيح لك كتابة البيانات _إلى_ الخادم باستخدام العنصر `<form>`. ولمعرفة كيفية استخدامها، انظر قسم [الـ form actions](form-actions).

## +error

إذا حدث خطأ أثناء `load`، يعرض SvelteKit صفحة خطأ افتراضية. ويمكنك تخصيص صفحة الخطأ هذه لكل route على حدة بإضافة ملف `+error.svelte`:

```svelte
<!--- file: src/routes/blog/[slug]/+error.svelte --->
<script>
	import { page } from '$app/state';
</script>

<h1>{page.status}: {page.error.message}</h1>
```

«يصعد» SvelteKit في الشجرة بحثًا عن أقرب error boundary — فلو لم يكن الملف أعلاه موجودًا لجرّب `src/routes/blog/+error.svelte` ثم `src/routes/+error.svelte` قبل عرض صفحة الخطأ الافتراضية. وإن فشل _ذلك_ أيضًا (أو إذا رُمي الخطأ من `load` function في `+layout` الجذر، وهو يقع «فوق» `+error` الجذر)، فسيتخلى SvelteKit عن المحاولة ويعرض صفحة خطأ ثابتة (static) احتياطية، ويمكنك تخصيصها بإنشاء ملف `src/error.html`.

وإذا حدث الخطأ داخل `load` function في `+layout(.server).js`، فإن أقرب error boundary في الشجرة هو ملف `+error.svelte` _فوق_ ذلك الـ layout (لا بجانبه).

وإذا تعذّر العثور على أي route (الخطأ 404)، فسيُستخدم `src/routes/+error.svelte` (أو صفحة الخطأ الافتراضية إن لم يكن هذا الملف موجودًا).

> [!NOTE] لا يُستخدم `+error.svelte` عندما يحدث الخطأ داخل [`handle`](hooks#handle) أو داخل request handler في [+server.js](#server).

يمكنك قراءة المزيد عن معالجة الأخطاء [هنا](errors).

## +layout

حتى الآن تعاملنا مع الصفحات على أنها components مستقلة تمامًا — فعند التنقّل (navigation) يُدمَّر الـ component الحالي `+page.svelte` ويحل محله component جديد.

لكن في كثير من التطبيقات توجد عناصر (element) ينبغي أن تظهر في _كل_ صفحة، مثل شريط التنقّل العلوي أو التذييل. وبدلًا من تكرارها في كل `+page.svelte`، يمكننا وضعها في _layouts_.

### +layout.svelte

لإنشاء layout ينطبق على كل الصفحات، أنشئ ملفًا باسم `src/routes/+layout.svelte`. الـ layout الافتراضي (الذي يستخدمه SvelteKit إن لم تقدّم layout خاصًا بك) يبدو هكذا...

```svelte
<script>
	let { children } = $props();
</script>

{@render children()}
```

...لكن يمكننا إضافة ما نشاء من markup وأنماط وسلوك. والشرط الوحيد أن يتضمن الـ component الوسم `@render` لمحتوى الصفحة. فلنضف مثلًا شريط تنقّل:

```svelte
<!--- file: src/routes/+layout.svelte --->
<script>
	let { children } = $props();
</script>

<nav>
	<a href="/">Home</a>
	<a href="/about">About</a>
	<a href="/settings">Settings</a>
</nav>

{@render children()}
```

إذا أنشأنا صفحات لـ `/` و`/about` و`/settings`...

```html
/// file: src/routes/+page.svelte
<h1>Home</h1>
```

```html
/// file: src/routes/about/+page.svelte
<h1>About</h1>
```

```html
/// file: src/routes/settings/+page.svelte
<h1>Settings</h1>
```

...فسيبقى شريط التنقّل ظاهرًا دائمًا، والانتقال بين الصفحات الثلاث لن يؤدي إلا إلى استبدال `<h1>`.

يمكن للـ layouts أن تكون _متداخلة (nested)_. لنفترض أنه لا توجد لدينا صفحة `/settings` واحدة فقط، بل صفحات متداخلة مثل `/settings/profile` و`/settings/notifications` تشترك في قائمة فرعية (للاطلاع على مثال واقعي، انظر [github.com/settings](https://github.com/settings)).

يمكننا إنشاء layout ينطبق فقط على الصفحات الواقعة تحت `/settings` (مع وراثة الـ layout الجذر الذي يحتوي على شريط التنقّل العلوي):

```svelte
<!--- file: src/routes/settings/+layout.svelte --->
<script>
	/** @type {import('./$types').LayoutProps} */
	let { data, children } = $props();
</script>

<h1>Settings</h1>

<div class="submenu">
	{#each data.sections as section}
		<a href="/settings/{section.slug}">{section.title}</a>
	{/each}
</div>

{@render children()}
```

> [!LEGACY]
> أُضيف `LayoutProps` في الإصدار 2.16.0. في الإصدارات الأقدم كان عليك [تحديد أنواع الخصائص (property) يدويًا](#\$types).

يمكنك أن ترى كيف تُملأ `data` بالاطلاع على مثال `+layout.js` في القسم التالي مباشرةً.

افتراضيًا، يرث كل layout الـ layout الذي فوقه. وأحيانًا لا يكون هذا ما تريده — وفي هذه الحالة يمكن أن تساعدك [الـ layouts المتقدمة](advanced-routing#Advanced-layouts).

### +layout.js

كما يحمّل `+page.svelte` البيانات من `+page.js`، يمكن للـ component المسمّى `+layout.svelte` أن يحصل على البيانات من [`load`](load) function في `+layout.js`.

```js
/// file: src/routes/settings/+layout.js
/** @type {import('./$types').LayoutLoad} */
export function load() {
	return {
		sections: [
			{ slug: 'profile', title: 'Profile' },
			{ slug: 'notifications', title: 'Notifications' }
		]
	};
}
```

إذا صدّر `+layout.js` [خيارات الصفحة](page-options) — `prerender` و`ssr` و`csr` — فستكون هي القيم الافتراضية للصفحات الابنة (child).

والبيانات التي تُرجعها `load` function الخاصة بالـ layout متاحة أيضًا لكل صفحاته الابنة:

```svelte
<!--- file: src/routes/settings/profile/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	console.log(data.sections); // [{ slug: 'profile', title: 'Profile' }, ...]
</script>
```

> [!NOTE] كثيرًا ما تبقى بيانات الـ layout دون تغيير عند التنقّل بين الصفحات. ويُعيد SvelteKit تشغيل [`load`](load) functions بذكاء عند الحاجة فقط.

### +layout.server.js

لتشغيل `load` function الخاصة بالـ layout على الخادم، انقلها إلى `+layout.server.js` وغيّر النوع `LayoutLoad` إلى `LayoutServerLoad`.

وكما في `+layout.js`، يمكن لـ `+layout.server.js` أن يصدّر [خيارات الصفحة](page-options) — `prerender` و`ssr` و`csr`.

## +server

بالإضافة إلى الصفحات، يمكنك تعريف routes بملف `+server.js` (ويُسمّى أحيانًا «API route» أو «endpoint»)، وهو يمنحك تحكمًا كاملًا في الاستجابة (response). يصدّر ملف `+server.js` دوال (function) تقابل طرق HTTP (HTTP method) مثل `GET` و`POST` و`PATCH` و`PUT` و`DELETE` و`OPTIONS` و`HEAD` و`QUERY`، وتأخذ وسيطًا (argument) من النوع [`RequestEvent`](@sveltejs-kit#RequestEvent) وتُرجع كائنًا (object) [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response).

فمثلًا يمكننا إنشاء route باسم `/api/random-number` مع `GET` handler:

```js
/// file: src/routes/api/random-number/+server.js
import { error } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const min = Number(url.searchParams.get('min') ?? '0');
	const max = Number(url.searchParams.get('max') ?? '1');

	const d = max - min;

	if (isNaN(d) || d < 0) {
		error(400, 'min and max must be numbers, and min must be less than max');
	}

	const random = min + Math.random() * d;

	return new Response(String(random));
}
```

يمكن أن يكون الوسيط الأول لـ `Response` هو [`ReadableStream`](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)، ما يتيح عمل stream لكميات كبيرة من البيانات أو إنشاء أحداث يرسلها الخادم (server-sent events) — إلا عند النشر على platforms تحتفظ بالاستجابات مؤقتًا قبل إرسالها (buffer)، مثل AWS Lambda.

يمكنك استخدام الدالتين [`error`](@sveltejs-kit#error) و[`redirect`](@sveltejs-kit#redirect) من `@sveltejs/kit` للتيسير (لكن هذا ليس إلزاميًا).

إذا رُمي خطأ (سواء `error(...)` أو خطأ غير متوقع)، فستكون الاستجابة تمثيل JSON للخطأ، أو صفحة خطأ احتياطية — يمكن تخصيصها عبر `src/error.html` — بحسب الـ header المسمّى `Accept`. ولن يُعرض الـ component المسمّى [`+error.svelte`](#error) في هذه الحالة. يمكنك قراءة المزيد عن معالجة الأخطاء [هنا](errors).

> [!NOTE] عند إنشاء `OPTIONS` handler، لاحظ أن Vite سيضيف الـ headers المسمّاة `Access-Control-Allow-Origin` و`Access-Control-Allow-Methods` — ولن تكون موجودة في الإنتاج ما لم تضفها بنفسك.

> [!NOTE] ملفات `+layout` لا تؤثر في ملفات `+server.js`. وإذا أردت تشغيل بعض المنطق قبل كل طلب، فأضفه إلى الـ hook المسمّى [`handle`](hooks#handle) الخاص بالخادم.

### تلقّي البيانات [#Receiving-data]

بتصدير handlers من نوع `POST`/`PUT`/`PATCH`/`DELETE`/`OPTIONS`/`HEAD`/`QUERY`، يمكن استخدام ملفات `+server.js` لإنشاء API كامل:

```svelte
<!--- file: src/routes/add/+page.svelte --->
<script>
	let a = $state(0);
	let b = $state(0);
	let total = $state(0);

	async function add() {
		const response = await fetch('/api/add', {
			method: 'POST',
			body: JSON.stringify({ a, b }),
			headers: {
				'content-type': 'application/json'
			}
		});

		total = await response.json();
	}
</script>

<input type="number" bind:value={a}> +
<input type="number" bind:value={b}> =
{total}

<button onclick={add}>Calculate</button>
```

```js
/// file: src/routes/api/add/+server.js
/** @type {import('./$types').RequestHandler} */
export async function POST({ request }) {
	const { a, b } = await request.json();
	return Response.json(a + b);
}
```

> [!NOTE] عمومًا، تُعدّ [الـ form actions](form-actions) طريقة أفضل لإرسال البيانات من المتصفح إلى الخادم.

> [!NOTE] إذا صُدّر `GET` handler، فسيُرجع طلب `HEAD` قيمة `content-length` لجسم استجابة `GET` handler.

### الـ handler الاحتياطي لأي طريقة [#Fallback-method-handler]

يطابق تصدير الـ handler المسمّى `fallback` أي طلب لم تُعالَج طريقة HTTP (HTTP method) الخاصة به، بما في ذلك طرق مثل `MOVE` التي لا يوجد لها export مخصص في `+server.js`.

```js
/// file: src/routes/api/add/+server.js
/** @type {import('./$types').RequestHandler} */
export async function POST({ request }) {
	const { a, b } = await request.json();
	return Response.json(a + b);
}

// This handler will respond to PUT, PATCH, DELETE, etc.
/** @type {import('./$types').RequestHandler} */
export async function fallback({ request }) {
	return new Response(`I caught your ${request.method} request!`);
}
```

> [!NOTE] في طلبات `HEAD`، تكون الأولوية لـ `GET` handler على `fallback` handler.

### الـ content negotiation [#Content-negotiation]

يمكن وضع ملفات `+server.js` في المجلد نفسه الذي توجد فيه ملفات `+page`، فيصبح الـ route نفسه صفحة أو API endpoint. ولتحديد أيهما، يطبّق SvelteKit القواعد التالية:

- طلبات `PUT`/`PATCH`/`DELETE`/`OPTIONS`/`QUERY` يعالجها `+server.js` دائمًا لأنها لا تنطبق على الصفحات
- تُعامَل طلبات `GET`/`POST`/`HEAD` على أنها طلبات صفحات إذا كان الـ header المسمّى `accept` يعطي الأولوية لـ `text/html` (أي أنه طلب صفحة من متصفح)، وإلا فيعالجها `+server.js`.
- تتضمن الاستجابات لطلبات `GET` الـ header `Vary: Accept`، كي تخزّن الـ proxies والمتصفحات استجابات HTML واستجابات JSON في الـ cache بشكل منفصل.

## $types

في كل الأمثلة أعلاه كنا نستورد أنواعًا من ملف `$types.d.ts`. هذا ملف ينشئه SvelteKit لك في مجلد مخفي إذا كنت تستخدم TypeScript (أو JavaScript مع تعليقات JSDoc التوضيحية للأنواع)، ليمنحك أمان الأنواع (type safety) عند التعامل مع ملفات الـ route.

فمثلًا، عند تعليم `let { data } = $props()` بالنوع `PageProps` (أو `LayoutProps` في ملف `+layout.svelte`)، يعرف TypeScript أن نوع `data` هو ما تُرجعه `load`:

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>
```

> [!NOTE]
> النوعان `PageProps` و`LayoutProps`، اللذان أُضيفا في الإصدار 2.16.0، اختصار لتحديد نوع الـ prop المسمّى `data` بـ `PageData` أو `LayoutData`، إضافةً إلى props أخرى مثل `form` للصفحات أو `children` للـ layouts. في الإصدارات الأقدم كان عليك تحديد أنواع هذه الخصائص (property) يدويًا. فمثلًا للصفحة:
>
> ```js
> /// file: +page.svelte
> /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
> let { data, form } = $props();
> ```
>
> أو للـ layout:
>
> ```js
> /// file: +layout.svelte
> /** @type {{ data: import('./$types').LayoutData, children: Snippet }} */
> let { data, children } = $props();
> ```

وبالمثل، فإن تعليم `load` function بـ `PageLoad` أو `PageServerLoad` أو `LayoutLoad` أو `LayoutServerLoad` (لـ `+page.js` و`+page.server.js` و`+layout.js` و`+layout.server.js` على الترتيب) يضمن أن `params` والقيمة المُرجَعة لهما النوع الصحيح.

وإذا كنت تستخدم VS Code أو أي IDE يدعم language server protocol وإضافات TypeScript، فيمكنك الاستغناء عن هذه الأنواع _تمامًا_! فأدوات Svelte داخل الـ IDE ستُدرج الأنواع الصحيحة نيابةً عنك، فتحصل على فحص الأنواع (type checking) دون كتابتها بنفسك. وهي تعمل أيضًا مع أداة سطر الأوامر `svelte-check`.

يمكنك قراءة المزيد عن الاستغناء عن `$types` في [مقالتنا](/blog/zero-config-type-safety) عن الموضوع.

## ملفات أخرى [#Other-files]

أي ملفات أخرى داخل مجلد route يتجاهلها SvelteKit. وهذا يعني أنه يمكنك وضع الـ components والـ modules المساعدة بجوار الـ routes التي تحتاج إليها.

كما أن ملفات مثل +page.test.js و+server.spec.ts و+page.stories.svelte تُتجاهل أيضًا، ما يتيح وضع الاختبارات والـ stories بجوار ملفات الـ route.

وإذا كانت الـ components والـ modules مطلوبة في عدة routes، فمن الجيد وضعها في [`#lib`]($lib).

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: الـ routing](/tutorial/kit/pages)
- [الدليل التفاعلي: الـ API routes](/tutorial/kit/get-handlers)
- [التوثيق: الـ routing المتقدم](advanced-routing)
