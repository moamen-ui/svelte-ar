---
title: "الـ remote functions"
---

<blockquote class="since note">
	<p>متاح منذ الإصدار 2.27</p>
</blockquote>

الـ remote functions أداة للتواصل الآمن من حيث الأنواع (type-safe) بين العميل (client) والخادم (server). يمكن _استدعاؤها_ في أي مكان من تطبيقك، لكنها _تعمل_ دائمًا على الخادم، ولذلك تستطيع الوصول بأمان إلى [الـ modules الخاصة بالخادم](server-only-modules) التي تحوي أمورًا مثل متغيرات البيئة (environment variable) وعملاء قواعد البيانات (database client).

وبالجمع بينها وبين دعم Svelte التجريبي (experimental) لـ [`await`](/docs/svelte/await-expressions) يمكنك تحميل البيانات والتعامل معها مباشرةً داخل الـ components.

هذه الميزة تجريبية حاليًا، أي أنها قد تحوي أخطاء وقابلة للتغيير دون إشعار. عليك تفعيلها صراحةً (opt in) بإضافة الخيارين `compilerOptions.experimental.async` و`experimental.remoteFunctions` إلى الـ plugin الخاص بـ SvelteKit في ملف `vite.config.js`:

```js
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			experimental: {
				+++remoteFunctions: true+++
			},
			compilerOptions: {
				experimental: {
					+++async: true+++
				}
			}
		})
	],
});
```

## نظرة عامة [#Overview]

تُصدَّر الـ remote functions من _remote module_، وهو ملف يتضمن اسمه مقطعًا هو `remote` (مثل `remote.ts` أو `data.remote.ts`). وهي أربعة أنواع: `query` و`form` و`command` و`prerender`. على جهة العميل تُحوَّل الدوال (function) المصدَّرة إلى wrappers حول `fetch` تستدعي نظيراتها على الخادم عبر endpoint من نوع HTTP يُنشأ تلقائيًا. يمكن وضع الـ remote modules في أي مكان داخل المجلد `src` (عدا مجلد `server`، فالملفات الموجودة فيه [لا يمكن استيرادها في الشيفرة الخاصة بالعميل](server-only-modules))، ويمكن للمكتبات الخارجية التي تذكر `@sveltejs/kit` في `peerDependencies` أن توفّرها أيضًا.

## query

تتيح لك الدالة `query` قراءة البيانات الديناميكية من الخادم.

> [!NOTE] للبيانات _الثابتة_ فكّر في استخدام الدوال (function) [`prerender`](#prerender) بدلًا منها. لا يمكن استخدام الـ queries عند عمل prerender للصفحة كاملة — أي عندما يُطبَّق [`export const prerender = true`](page-options#prerender) على الصفحة أو على layout أب (parent) لها — كما في حالة استخدام [`adapter-static`](adapter-static).

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import { query } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = query(async () => {
	const posts = await db.sql`
		SELECT title, slug
		FROM post
		ORDER BY published_at
		DESC
	`;

	return posts;
});
```

> [!NOTE] سترى في هذه الصفحة عمليات import من modules وهمية مثل `#lib/server/database.js` و`#lib/server/auth.js`. الغرض منها التوضيح فقط، ويمكنك استخدام أي عميل لقاعدة البيانات وأي إعداد للمصادقة تفضّله.
>
> الدالة `db.sql` في المثال أعلاه [دالة قالب موسومة (tagged template function)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates) تعمل escape للقيم المُدرجة فيها.

يعمل الـ query الذي ترجعه `getPosts` عمل [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) يكتمل بالقيمة `posts`:

```svelte
<!--- file: src/routes/blog/+page.svelte --->
<script>
	import { getPosts } from './data.remote';
</script>

<h1>Recent posts</h1>

<ul>
	{#each await getPosts() as { title, slug } (slug)}
		<li><a href="/blog/{slug}">{title}</a></li>
	{/each}
</ul>
```

إلى أن يكتمل الـ promise — وعند حدوث خطأ فيه — يُستدعى أقرب [`<svelte:boundary>`](../svelte/svelte-boundary).

يُوصى باستخدام `await`، لكن يوفّر الـ query أيضًا بديلًا عن ذلك هو الخصائص (property) `loading` و`error` و`current`:

```svelte
<!--- file: src/routes/blog/+page.svelte --->
<script>
	import { getPosts } from './data.remote';

	const query = getPosts();
</script>

<h1>Recent posts</h1>

{#if query.error}
	<p>oops!</p>
{:else if query.loading}
	<p>loading...</p>
{:else}
	<ul>
		{#each query.current as { title, slug } (slug)}
			<li><a href="/blog/{slug}">{title}</a></li>
		{/each}
	</ul>
{/if}
```

> [!NOTE] سنستخدم صيغة `await` في بقية هذه الصفحة.

### وسائط الـ query [#Query-arguments]

يمكن للـ queries أن تقبل وسيطًا (argument)، مثل `slug` لمنشور بعينه:

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	import { getPost } from '../data.remote';

	let { params } = $props();

	const post = $derived(await getPost(params.slug));
</script>

<h1>{post.title}</h1>
<div>{@html post.content}</div>
```

بما أن `getPost` تكشف endpoint من نوع HTTP، فمن المهم التحقّق (validation) من هذا الوسيط للتأكد من أن نوعه صحيح. لذلك يمكننا استخدام أي مكتبة تحقّق تدعم [Standard Schema](https://standardschema.dev/) مثل [Zod](https://zod.dev/) أو [Valibot](https://valibot.dev/):

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { query } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => {
	const [post] = await db.sql`
		SELECT * FROM post
		WHERE slug = ${slug}
	`;

	if (!post) error(404, 'Not found');
	return post;
});
```

يُجرى serialization لكل من الوسيط والقيمة المُرجَعة بواسطة [devalue](https://github.com/sveltejs/devalue)، وهي تتعامل مع أنواع مثل `Date` و`Map` (ومع الأنواع المخصصة المعرَّفة في [الـ transport hook](hooks#transport)) إضافةً إلى JSON.

> [!NOTE] في وسائط `query` و`prerender` (لا في القيم المُرجَعة) تُرتَّب الكائنات (object) والـ maps والـ sets بحيث تعطي النسخ التي لها الأعضاء نفسها مفتاح cache واحدًا. فمثلًا `getPosts({ limit: 10, offset: 10 })` و`getPosts({ offset: 10, limit: 10 })` تعطيان مفتاح cache نفسه. وإن كان الترتيب مهمًّا لك فاستخدم مصفوفة (array).

### إزالة التكرار [#Deduplication]

عند استدعاء query، يعمل SvelteKit serialization للوسيط (argument) الذي استُدعي به ويستخدمه مفتاح cache. على الخادم يُستخدم ذلك لإنشاء cache خاص بالطلب (request) الواحد، فلا ينفَّذ العمل إلا مرة واحدة مهما تكرر استدعاء الـ query نفسه. وعلى العميل يفعل SvelteKit شيئًا مشابهًا: كل الاستدعاءات المتطابقة للـ query تشير إلى النسخة (instance) نفسها.

يمكنك استخدام `await` مع query في أي سياق — الـ components ومعالجات الأحداث (event handler) والـ universal `load` functions والـ callbacks غير المتزامنة (asynchronous) — وسيزيل SvelteKit التكرار بينها وبين أي مستهلك آخر يستخدم الـ query نفسه. مثال:

```svelte
<script>
	import { getData } from './data.remote.js';

  // awaited inside the component template — populates the cache
  const data = getData();
</script>

<p>{await data}</p>

<!-- this dedupes with the component-level use above; no extra request -->
<button onclick={async () => console.log(await getData())}>
	click me!
</button>
```

يبقى الـ cache مشتركًا ما دام الـ query قيد الاستخدام الفعلي: معروضًا في component، أو منتظَرًا حاليًا بـ `await`، أو مُشارًا إليه بأي شكل. وحين لا يستخدمه أحد تُحرَّر القيمة المخزّنة.

### عمل refresh للـ queries [#Refreshing-queries]

يمكن إعادة جلب أي query عبر الدالة `refresh` الخاصة به، فتأتي بأحدث قيمة من الخادم:

```svelte
<button onclick={() => getPosts().refresh()}>
	Check for new posts
</button>
```

> [!NOTE] تُخزَّن الـ queries في الـ cache ما دامت موجودة في الصفحة، أي أن `getPosts() === getPosts()`. ولهذا لا تحتاج إلى مرجع مثل `const posts = getPosts()` لتحديث الـ query.

## query.batch

تعمل `query.batch` مثل `query`، لكنها تعمل batch للطلبات التي تحدث ضمن الـ macrotask نفسه. وهذا يحل ما يُعرف بمشكلة n+1: فبدلًا من أن ينتج عن كل query استدعاء منفصل لقاعدة البيانات (مثلًا)، تُجمَّع الـ queries التي تحدث في الوقت نفسه معًا.

على الخادم يستقبل الـ callback مصفوفة (array) بالوسائط (argument) التي استُدعيت بها الدالة، ويجب أن يُرجع دالة بالصيغة `(input: Input, index: number) => Output`. ثم يستدعي SvelteKit هذه الدالة مع كل وسيط على حدة ليحسم كل استدعاء بنتيجته.

```js
/// file: weather.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { query } from '$app/server';
import * as db from '#lib/server/database.js';

export const getWeather = query.batch(v.string(), async (cityIds) => {
	const weather = await db.sql`
		SELECT * FROM weather
		WHERE city_id = ANY(${cityIds})
	`;
	const lookup = new Map(weather.map(w => [w.city_id, w]));

	return (cityId) => lookup.get(cityId);
});
```

```svelte
<!--- file: Weather.svelte --->
<script>
	import CityWeather from './CityWeather.svelte';
	import { getWeather } from './weather.remote';

	let { cities } = $props();
	let limit = $state(5);
</script>

<h2>Weather</h2>

{#each cities.slice(0, limit) as city (city.id)}
	<h3>{city.name}</h3>
	<CityWeather weather={await getWeather(city.id)} />
{/each}

{#if cities.length > limit}
	<button onclick={() => limit += 5}>
		Load more
	</button>
{/if}
```

## query.live

تُستخدم `query.live` للوصول إلى البيانات الآنية (real-time) من الخادم. تتصرف مثل `query`، لكن الـ callback — وهو في العادة [دالة مولِّدة (generator function)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/function*) غير متزامنة (asynchronous) — يُرجع `AsyncIterable`:

```js
import { query } from '$app/server';

export const getTime = query.live(async function* () {
	while (true) {
		yield new Date();
		await new Promise((f) => setTimeout(f, 1000));
	}
});
```

أثناء الـ SSR تُرجع `await getTime()` أول قيمة يُنتجها المولِّد (yield) ثم تغلق الـ iterator. تُجرى serialization لهذه القيمة الأولية وتُستخدم من جديد أثناء الـ hydration.

على العميل يبقى الـ query متصلًا ما دام قيد الاستخدام الفعلي في component. تتشارك النسخ المتعددة اتصالًا واحدًا. وحين لا يبقى أي استخدام فعّال ينقطع الـ stream ويتوقف التكرار على جهة الخادم.

تكشف الـ live queries الخاصية `connected` والدالة `reconnect()`:

```svelte
<script>
	import { getTime } from './time.remote.js';

	const time = getTime();
</script>

<p>{await time}</p>
<p>connected: {time.connected}</p>
<button onclick={() => time.reconnect()}>Reconnect</button>
```

إذا انقطع الاتصال تصبح `connected` تساوي `false`. يحاول SvelteKit إعادة الاتصال بشكل سلبي (أي بانتظار المحاولة التالية) مع exponential backoff، وبشكل استباقي إذا تحوّلت `navigator.onLine` من `false` إلى `true`.

وعلى خلاف `query`، لا تملك الـ live queries الدالة `refresh()` لأنها تحدّث نفسها بنفسها.

إذا احتجت إلى وصول مباشر وأمري (imperative) إلى الـ stream الأساسي للقيم — بدلًا من الخاصية (property) التفاعلية (reactive) `current` — فنُسخ الـ live query نفسها [قابلة للتكرار بشكل غير متزامن (async-iterable)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of). يمكنك استخدام `for await` على النسخة مباشرةً:

```js
// @filename: time.remote.ts
import type { RemoteLiveQueryFunction } from '$app/server';
export declare const getTime: RemoteLiveQueryFunction<undefined, Date>;
// @errors: 2304
// @filename: index.js
import { getTime } from './time.remote.js';
// ---cut---
async function logTimes() {
	for await (const value of getTime()) {
		console.log(value);
		if (someCondition) break;
	}
}
```

تتشارك المستهلكات المتعددة للـ live query نفسه اتصالًا واحدًا أساسيًا، سواء كانت تفاعلية (عبر `await` أو `current`) أو حلقات `for await` أمرية. والقيمة الأولى التي تصل إلى iterator في `for await` هي آخر قيمة وصلت إن كانت متاحة، وهذا يطابق سلوك الانتظار المباشر للمورد بـ `await`. أما القيم اللاحقة فتصل كلما وصلت قيمة جديدة من الخادم. وإذا وصلت القيم أسرع مما يستهلكها المستهلك، يُحتفظ بآخر قيمة معلّقة فقط — فالـ live streams ليست سجلًّا للأحداث (event).

وعلى الخادم تنضم `for await` كذلك إلى تكرار مشترك لكل طلب للمولِّد الأساسي، فلا تشغّل المستهلكات التي تعمل في الوقت نفسه داخل الطلب نفسه المولِّد الذي كتبتَه أنت أكثر من مرة.

> [!NOTE] من الضروري ألا تخزّن استجابات الـ live query في الـ cache داخل service worker، لأن الاستجابة المستنسخة ستواصل البثّ طويلًا بعد إغلاق الصفحة. تأكد من أن منطق الـ cache لديك يستثني أي استجابة تحمل header اسمه `Cache-Control` وقيمته تتضمن `no-store`.

## form

تسهّل الدالة `form` كتابة البيانات إلى الخادم. تأخذ callback يستقبل `data` مبنية من [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) المرسلة...

```ts
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}

declare module '#lib/server/auth.js' {
	interface User {
		name: string;
	}

	/**
	 * Gets a user's info from their cookies, using `getRequestEvent`
	 */
	export function getUser(): Promise<User | null>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
import { query, form } from '$app/server';
import * as db from '#lib/server/database.js';
import * as auth from '#lib/server/auth.js';

export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => { /* ... */ });

export const createPost = form(
	v.object({
		title: v.pipe(v.string(), v.nonEmpty()),
		content:v.pipe(v.string(), v.nonEmpty())
	}),
	async ({ title, content }) => {
		// Check the user is logged in
		const user = await auth.getUser();
		if (!user) error(401, 'Unauthorized');

		const slug = title.toLowerCase().replace(/ /g, '-');

		// Insert into the database
		await db.sql`
			INSERT INTO post (slug, title, content)
			VALUES (${slug}, ${title}, ${content})
		`;

		// Redirect to the newly created page
		redirect(303, `/blog/${slug}`);
	}
);
```

...وتُرجع كائنًا (object) يمكن عمل spread له على العنصر (element) `<form>`. يُستدعى الـ callback كلما أُرسل النموذج (form).

```svelte
<!--- file: src/routes/blog/new/+page.svelte --->
<script>
	import { createPost } from '../data.remote';
</script>

<h1>Create a new post</h1>

<form {...createPost}>
	<!-- form content goes here -->

	<button>Publish!</button>
</form>
```

يحتوي كائن النموذج على الخاصيتين `method` و`action` اللتين تتيحان له العمل دون JavaScript (أي أنه يرسل البيانات ويعيد تحميل الصفحة). وفيه كذلك [attachment](/docs/svelte/@attach) يطبّق progressive enhancement على النموذج متى توفّر JavaScript، فيرسل البيانات _دون_ إعادة تحميل الصفحة كلها.

وكما في `query`، إذا كان الـ callback يستخدم `data` المرسلة فينبغي [التحقّق منها](#query-Query-arguments) بتمرير [Standard Schema](https://standardschema.dev) وسيطًا (argument) أول إلى `form`.

### الحقول [#Fields]

يتكوّن النموذج من مجموعة _حقول_ (field) يحدّدها الـ schema. في حالة `createPost` لدينا حقلان هما `title` و`content`، وكلاهما سلسلة نصية (string). للحصول على السمات (attribute) الخاصة بحقل ما، استدعِ دالته `.as(...)` وحدّد [نوع الإدخال](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#input_types) المطلوب. وفي معظم أنواع الإدخال يمكنك أيضًا تمرير وسيط (argument) ثانٍ — `.as(type, value)` — للتحكم في القيمة المعروضة:

```svelte
<form {...createPost}>
	<label>
		<h2>Title</h2>
		+++<input {...createPost.fields.title.as('text')} />+++
	</label>

	<label>
		<h2>Write your post</h2>
		+++<textarea {...createPost.fields.content.as('text')}></textarea>+++
	</label>

	<button>Publish!</button>
</form>
```

تتيح هذه السمات لـ SvelteKit ضبط نوع الإدخال الصحيح، وضبط `name` الذي تُبنى منه `data` الممرَّرة إلى الـ handler، وملء `value` في النموذج (مثلًا بعد إرسال فاشل، حتى لا يضطر المستخدم إلى إعادة إدخال كل شيء)، وضبط الحالة (state) [`aria-invalid`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid).

يفيد تمرير وسيط ثانٍ إلى `.as(...)` عند عرض نموذج من بيانات موجودة، مثل نموذج التعديل أو النسخ المتعددة المنشأة بـ [`for(...)`](#form-Multiple-instances-of-a-form). فهو يضبط قيمة العنصر (element) عند عرضه، ويتحكم أيضًا في قيمته عند إعادة ضبط النموذج (reset). تحتاج حقول `radio` و`submit` و`hidden` إلى هذه القيمة دائمًا، وتحتاجها حقول `checkbox` حين تمثّل خيارًا واحدًا في حقل من نوع مصفوفة (array). وفي حقول `radio` و`checkbox` هذه يحدّد الوسيط الثاني الخيار نفسه، ولذلك توضع حالة كونه محدّدًا الآن في وسيط ثالث، مثل `.as('radio', option, settings.visibility === option)` أو `.as('checkbox', tag, settings.tags.includes(tag))`. أما حقول `file` فلا يمكن ملؤها بهذه الطريقة.

> [!NOTE] تستخدم السمة `name` المولَّدة صيغة كائنات (object) JS (مثل `nested.array[0].value`). ولا تُدعم مفاتيح (key) نصية تحتاج إلى علامات اقتباس مثل `object['nested-array'][0].value`. وداخليًا تُسبق أسماء حقول `checkbox` المنطقية (boolean) والحقول الرقمية بـ `b:` و`n:` على الترتيب، لتُعلِم SvelteKit بتحويل القيم من نصوص قبل التحقّق.

يمكن تداخل الحقول في كائنات ومصفوفات، ويمكن أن تكون قيمها سلاسل نصية أو أرقامًا أو قيمًا منطقية أو كائنات `File`. فمثلًا إذا كان الـ schema لديك هكذا...

```js
/// file: data.remote.js
import * as v from 'valibot';
import { form } from '$app/server';
// ---cut---
const datingProfile = v.object({
	name: v.string(),
	photo: v.file(),
	info: v.object({
		height: v.number(),
		likesDogs: v.optional(v.boolean(), false)
	}),
	attributes: v.array(v.string())
});

export const createProfile = form(datingProfile, (data) => { /* ... */ });
```

...فقد يبدو نموذجك هكذا:

```svelte
<script>
	import { createProfile } from './data.remote';

	const { name, photo, info, attributes } = createProfile.fields;
</script>

<form {...createProfile} enctype="multipart/form-data">
	<label>
		<input {...name.as('text')} /> Name
	</label>

	<label>
		<input {...photo.as('file')} /> Photo
	</label>

	<label>
		<input {...info.height.as('number')} /> Height (cm)
	</label>

	<label>
		<input {...info.likesDogs.as('checkbox')} /> I like dogs
	</label>

	<h2>My best attributes</h2>
	<input {...attributes[0].as('text')} />
	<input {...attributes[1].as('text')} />
	<input {...attributes[2].as('text')} />

	<button>submit</button>
</form>
```

بما أن النموذج يحتوي على حقل `file`، أضفنا السمة `enctype="multipart/form-data"`. أما قيمتا `info.height` و`info.likesDogs` فتُحوَّلان إلى رقم وقيمة منطقية على الترتيب.

> [!NOTE] إذا كان حقل `checkbox` غير محدَّد فلن تدخل قيمته في كائن [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData) الذي يبني منه SvelteKit الـ `data`. ولهذا يجب أن نعطي القيمة افتراضيًا `false` في الـ schema بدلًا من الاكتفاء بجعلها اختيارية. ففي Valibot يعني ذلك استخدام `v.optional(v.boolean(), false)` بدل `v.boolean()` وحدها، وفي Zod استخدام `z.boolean().default(false)` بدل `z.boolean()` وحدها.

أما حقل `checkbox` الذي يجب تحديده، مثل الموافقة على شروط الخدمة، فاستخدم `z.literal(true)` في Zod أو `v.pipe(v.optional(v.boolean(), false), v.literal(true))` في Valibot. وعندها يفشل التحقّق إذا لم يُحدَّد الحقل.

في حقول `radio` و`checkbox` التي تنتمي كلها إلى الحقل نفسه، يجب تحديد `value` وسيطًا ثانيًا لـ `.as(...)`:

```js
/// file: constants.js
export const operatingSystems = /** @type {const} */ (['windows', 'mac', 'linux']);
export const languages = /** @type {const} */ (['html', 'css', 'js']);
```

```js
/// file: data.remote.js
// @filename: constants.js
export const operatingSystems = /** @type {const} */ (['windows', 'mac', 'linux']);
export const languages = /** @type {const} */ (['html', 'css', 'js']);
// @filename: index.js
import * as v from 'valibot';
import { form } from '$app/server';
// ---cut---
import { operatingSystems, languages } from './constants';

export const survey = form(
	v.object({
		operatingSystem: v.picklist(operatingSystems),
		languages: v.optional(v.array(v.picklist(languages)), []),
	}),
	(data) => { /* ... */ },
);
```

```svelte
<form {...survey}>
	<h2>Which operating system do you use?</h2>

	{#each operatingSystems as os}
		<label>
			<input {...survey.fields.operatingSystem.as('radio', os)}>
			{os}
		</label>
	{/each}

	<h2>Which languages do you write code in?</h2>

	{#each languages as language}
		<label>
			<input {...survey.fields.languages.as('checkbox', language)}>
			{language}
		</label>
	{/each}

	<button>submit</button>
</form>
```

أو يمكنك استخدام `select` و`select multiple`:

```svelte
<form {...survey}>
	<h2>Which operating system do you use?</h2>

	<select {...survey.fields.operatingSystem.as('select')}>
		{#each operatingSystems as os}
			<option>{os}</option>
		{/each}
	</select>

	<h2>Which languages do you write code in?</h2>

	<select {...survey.fields.languages.as('select multiple')}>
		{#each languages as language}
			<option>{language}</option>
		{/each}
	</select>

	<button>submit</button>
</form>
```

> [!NOTE] كما في حقول `checkbox` غير المحدَّدة، إذا لم يُختَر شيء فستكون البيانات `undefined`. ولهذا يستخدم الحقل `languages` الصيغة `v.optional(v.array(...), [])` بدل `v.array(...)` وحدها.

### التحقّق برمجيًا [#Programmatic-validation]

إضافةً إلى التحقّق التصريحي (declarative) بالـ schema، يمكنك تعليم الحقول على أنها غير صالحة برمجيًا داخل الـ handler الخاص بالنموذج (form) باستخدام الـ helper المسمّى `invalid` من `@sveltejs/kit`. وهذا مفيد في الحالات التي لا يمكنك فيها معرفة صلاحية شيء ما إلا بعد محاولة تنفيذ إجراء.

- ترمي (throw) مثل `redirect` أو `error`
- تقبل عدة وسائط (argument) يمكن أن تكون نصوصًا (للمشكلات المتعلقة بالنموذج كله — ولن تظهر إلا في `fields.allIssues()`)، أو مشكلات متوافقة مع standard-schema (للمشكلات المتعلقة بحقل بعينه). استخدم المعامل (parameter) `issue` لإنشاء هذه المشكلات بأمان من حيث الأنواع:

```js
// @errors: 18046
/// file: src/routes/shop/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function buy(qty: number): Promise<void>
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { invalid } from '@sveltejs/kit';
import { form } from '$app/server';
import * as db from '#lib/server/database.js';

export const buyHotcakes = form(
	v.object({
		qty: v.pipe(
			v.number(),
			v.minValue(1, 'you must buy at least one hotcake')
		)
	}),
	async (data, issue) => {
		try {
			await db.buy(data.qty);
		} catch (e) {
			if (e.code === 'OUT_OF_STOCK') {
				invalid(
					issue.qty(`we don't have enough hotcakes`)
				);
			}
		}
	}
);
```

### التحقّق [#Validation]

إذا لم تجتز البيانات المرسلة الـ schema فلن يعمل الـ callback. وبدلًا من ذلك تُرجع الدالة `issues()` الخاصة بكل حقل غير صالح مصفوفة (array) من كائنات `{ message: string }`، وتُضبط السمة `aria-invalid` (التي تُرجعها `as(...)`) على `true`:

```svelte
<form {...createPost}>
	<label>
		<h2>Title</h2>

+++		{#each createPost.fields.title.issues() as issue}
			<p class="issue">{issue.message}</p>
		{/each}+++

		<input {...createPost.fields.title.as('text')} />
	</label>

	<label>
		<h2>Write your post</h2>

+++		{#each createPost.fields.content.issues() as issue}
			<p class="issue">{issue.message}</p>
		{/each}+++

		<textarea {...createPost.fields.content.as('text')}></textarea>
	</label>

	<button>Publish!</button>
</form>
```

إذا كان `title` صالحًا، أو لم يُتحقَّق منه بعد، فستُرجع `createPost.fields.title.issues()` القيمة `undefined`.

لست مضطرًا إلى انتظار إرسال النموذج (form) للتحقّق من البيانات — يمكنك استدعاء `validate()` برمجيًا، مثلًا داخل callback من نوع `oninput` (فيتحقّق من البيانات عند كل ضغطة مفتاح) أو `onchange`:

```svelte
<form {...createPost} oninput={() => createPost.validate()}>
	<!-- -->
</form>
```

افتراضيًا تُتجاهل المشكلات المتعلقة بعناصر (element) النموذج التي لم يتفاعل معها المستخدم بعد. وللتحقّق من _كل_ الحقول استدعِ `validate({ all: true })`.

وللتحقّق على جهة العميل يمكنك تحديد schema _preflight_ يملأ `issues()` ويمنع إرسال البيانات إلى الخادم إذا لم تجتز التحقّق:

```svelte
<script>
	import * as v from 'valibot';
	import { createPost } from '../data.remote';

	const schema = v.object({
		title: v.pipe(v.string(), v.nonEmpty()),
		content: v.pipe(v.string(), v.nonEmpty())
	});
</script>

<h1>Create a new post</h1>

<form {...+++createPost.preflight(schema)+++}>
	<!-- -->
</form>
```

> [!NOTE] يمكن أن يكون schema الـ preflight هو الكائن (object) نفسه الذي تستخدمه على الخادم إن كان ذلك مناسبًا، لكنه لن يستطيع إجراء فحوص تخص الخادم مثل «هذه القيمة موجودة بالفعل في قاعدة البيانات». لاحظ أنه لا يمكنك تصدير schema من ملف `.remote.ts` أو `.remote.js`، لذا يجب تصديره إما من module مشترك أو من كتلة `<script module>` في الـ component الذي يحوي `<form>`.

للحصول على قائمة تضم _كل_ المشكلات بدلًا من مشكلات حقل واحد فقط، استخدم الدالة `fields.allIssues()`:

```svelte
{#each createPost.fields.allIssues() as issue}
	<p>{issue.message}</p>
{/each}
```

وكما في الحقول المفردة، تُرجع `createPost.fields.allIssues()` القيمة `undefined` إذا كان النموذج كله صالحًا (أو لم يُتحقَّق منه بعد).

### قراءة قيم الحقول وتعيينها [#Getting-setting-inputs]

لكل حقل دالة `value()` تعكس قيمته الحالية. وتتحدّث تلقائيًا كلما تفاعل المستخدم مع النموذج (form):

```svelte
<form {...createPost}>
	<!-- -->
</form>

<div class="preview">
	<h2>{createPost.fields.title.value()}</h2>
	<div>{@html render(createPost.fields.content.value())}</div>
</div>
```

وبدلًا من ذلك تُرجع `createPost.fields.value()` كائنًا (object) هو `{ title, content }`.

لا تعكس `value()` الخاصة بالحقل القيم الافتراضية الممرَّرة وسيطًا (argument) ثانيًا إلى `as` (كما في `fields.title.as('text', '...')`) إلا بعد تعديل الحقل أو إرساله. ويمكنك تحديث حقل (أو مجموعة حقول) برمجيًا عبر الدالة `set(...)`:

```svelte
<script>
	import { createPost } from '../data.remote';

	// this...
	createPost.fields.set({
		title: 'My new blog post',
		content: 'Lorem ipsum dolor sit amet...'
	});

	// ...is equivalent to this:
	createPost.fields.title.set('My new blog post');
	createPost.fields.content.set('Lorem ipsum dolor sit amet');
</script>
```

### التعامل مع البيانات الحساسة [#Handling-sensitive-data]

في حالة إرسال النموذج (form) دون progressive enhancement (أي حين لا يتوفّر JavaScript لأي سبب) تُملأ `value()` كذلك إذا كانت البيانات المرسلة غير صالحة، حتى لا يضطر المستخدم إلى ملء النموذج كله من جديد.

يمكنك منع إعادة البيانات الحساسة (مثل كلمات المرور وأرقام بطاقات الائتمان) إلى المستخدم باستخدام اسم يبدأ بشرطة سفلية:

```svelte
<form {...register}>
	<label>
		Username
		<input {...register.fields.username.as('text')} />
	</label>

	<label>
		Password
		<input +++{...register.fields._password.as('password')}+++ />
	</label>

	<button>Sign up!</button>
</form>
```

في هذا المثال، إذا لم تجتز البيانات التحقّق فسيُملأ أول `<input>` فقط عند إعادة تحميل الصفحة.

### القيم المُرجَعة وإعادة التوجيه [#Returns-and-redirects]

يستخدم المثال أعلاه [`redirect(...)`](@sveltejs-kit#redirect) الذي ينقل المستخدم إلى الصفحة المُنشأة حديثًا. وبدلًا من ذلك يمكن للـ callback أن يُرجع بيانات، وعندها تكون متاحة في `createPost.result`:

```ts
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}

declare module '#lib/server/auth.js' {
	interface User {
		name: string;
	}

	/**
	 * Gets a user's info from their cookies, using `getRequestEvent`
	 */
	export function getUser(): Promise<User | null>;
}
// @filename: index.js
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
import { query, form } from '$app/server';
import * as db from '#lib/server/database.js';
import * as auth from '#lib/server/auth.js';

export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => { /* ... */ });

// ---cut---
export const createPost = form(
	v.object({/* ... */}),
	async (data) => {
		// ...

		return { success: true };
	}
);
```

```svelte
<!--- file: src/routes/blog/new/+page.svelte --->
<script>
	import { createPost } from '../data.remote';
</script>

<h1>Create a new post</h1>

<form {...createPost}>
	<!-- -->
</form>

{#if createPost.result?.success}
	<p>Successfully published!</p>
{/if}
```

هذه القيمة _مؤقتة_ — تختفي إذا أعدت الإرسال أو انتقلت إلى صفحة أخرى أو أعدت تحميل الصفحة.

> [!NOTE] لا يلزم أن تدل قيمة `result` على النجاح — فيمكن أن تحوي أيضًا أخطاء تحقّق، مع أي بيانات ينبغي أن تعيد ملء النموذج (form) عند إعادة تحميل الصفحة.

إذا حدث خطأ أثناء الإرسال فسيُعرض أقرب صفحة `+error.svelte`.

### enhance

يمكننا تخصيص ما يحدث عند إرسال النموذج (form) بواسطة الدالة `enhance`:

```svelte
<!--- file: src/routes/blog/new/+page.svelte --->
<script>
	import { createPost } from '../data.remote';
	import { showToast } from '#lib/toast.js';
</script>

<h1>Create a new post</h1>

<form {...createPost.enhance(async (form) => {
	try {
		if (await form.submit()) {
			form.element.reset();

			showToast('Successfully published!');
		} else {
			showToast('Invalid data!');
		}
	} catch (error) {
		showToast('Oh no! Something went wrong');
	}
})}>
	<!-- -->
</form>
```

> [!NOTE] عند استخدام `enhance` لا يُعاد ضبط `<form>` تلقائيًا — عليك استدعاء `form.element.reset()` إذا أردت مسح الحقول.

يستقبل الـ callback نسخة طبق الأصل من نسخة (instance) النموذج. وفيها كل الخصائص (property) والدوال (function) نفسها ما عدا `enhance`، وتنفّذ `form.submit()` الإرسال مباشرةً دون إعادة تشغيل callback الـ enhance. وداخل الـ callback تكون `form.element` معرَّفة دائمًا.

### عدة نسخ من النموذج [#Multiple-instances-of-a-form]

قد يتكرر بعض النماذج (form) ضمن قائمة. في هذه الحالة يمكنك إنشاء نسخ (instance) منفصلة من دالة `form` عبر `for(id)` لتحقيق العزل بينها.

وحين ينبغي أن تعرض كل نسخة قيمًا مختلفة، مرّرها وسيطًا (argument) ثانيًا إلى `.as(...)`:

```svelte
<!--- file: src/routes/todos/+page.svelte --->
<script>
	import { getTodos, modifyTodo } from '../data.remote';
</script>

<h1>Todos</h1>

{#each await getTodos() as todo (todo.id)}
	{const modify = modifyTodo.for(todo.id)}
	<form {...modify}>
		<input {...modify.fields.description.as('text', todo.description)} />
		<button disabled={!!modify.pending}>save changes</button>
	</form>
{/each}
```

### عدة أزرار إرسال [#Multiple-submit-buttons]

يمكن أن يحتوي `<form>` على عدة أزرار إرسال. فمثلًا قد يكون لديك نموذج (form) واحد يتيح تسجيل الدخول أو إنشاء حساب بحسب الزر الذي ضُغط.

ولتحقيق ذلك أضف إلى الـ schema حقلًا لقيمة الزر، واستخدم `as('submit', value)` لربطه:

```svelte
<!--- file: src/routes/login/+page.svelte --->
<script>
	import { loginOrRegister } from '#lib/auth';
</script>

<form {...loginOrRegister}>
	<label>
		Your username
		<input {...loginOrRegister.fields.username.as('text')} />
	</label>

	<label>
		Your password
		<input {...loginOrRegister.fields._password.as('password')} />
	</label>

	<button {...loginOrRegister.fields.action.as('submit', 'login')}>login</button>
	<button {...loginOrRegister.fields.action.as('submit', 'register')}>register</button>
</form>
```

وفي الـ handler الخاص بالنموذج يمكنك معرفة أي زر ضُغط:

```js
/// file: #lib/auth.js
import * as v from 'valibot';
import { form } from '$app/server';

export const loginOrRegister = form(
	v.object({
		username: v.string(),
		_password: v.string(),
		action: v.picklist(['login', 'register'])
	}),
	async ({ username, _password, action }) => {
		if (action === 'login') {
			// handle login
		} else {
			// handle registration
		}
	}
);
```

## command

تتيح لك الدالة `command`، مثل `form`، كتابة البيانات إلى الخادم. لكنها، على خلاف `form`، ليست مرتبطة بعنصر (element) معيّن ويمكن استدعاؤها من أي مكان.

> [!NOTE] فضّل `form` متى أمكن، لأنها تتراجع تدريجيًا بسلاسة إذا عُطّل JavaScript أو فشل تحميله.

وكما في `query` و`form`، إذا كانت الدالة (function) تقبل وسيطًا (argument) فينبغي [التحقّق منه](#query-Query-arguments) بتمرير [Standard Schema](https://standardschema.dev) وسيطًا أول إلى `command`.

```ts
/// file: likes.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { query, command } from '$app/server';
import * as db from '#lib/server/database.js';

export const getLikes = query(v.string(), async (id) => {
	const [row] = await db.sql`
		SELECT likes
		FROM item
		WHERE id = ${id}
	`;

	return row.likes;
});

export const addLike = command(v.string(), async (id) => {
	await db.sql`
		UPDATE item
		SET likes = likes + 1
		WHERE id = ${id}
	`;
});
```

والآن ما عليك سوى استدعاء `addLike` من (مثلًا) معالج حدث (event handler):

```svelte
<!--- file: +page.svelte --->
<script>
	import { getLikes, addLike } from './likes.remote';
	import { showToast } from '#lib/toast.js';

	let { item } = $props();
</script>

<button
	onclick={async () => {
		try {
			await addLike(item.id);
		} catch (error) {
			showToast('Something went wrong!');
		}
	}}
>
	add like
</button>

<p>likes: {await getLikes(item.id)}</p>
```

> [!NOTE] لا يمكن استدعاء الـ commands أثناء العرض.

## الـ single-flight mutations [#Single-flight-mutations]

الغرض من [`form`](#form) و[`command`](#command) كليهما هو _تعديل البيانات_ (mutation). وفي حالات كثيرة يؤدي تعديل البيانات إلى عمل invalidate لبيانات أخرى. افتراضيًا تتعامل `form` مع ذلك بعمل invalidate تلقائي لكل الـ queries والـ `load` functions بعد كل إرسال ناجح، لمحاكاة ما يحدث عند إعادة تحميل الصفحة كاملةً بالطريقة التقليدية. أما `command` فلا تفعل شيئًا. وفي العادة لن يكون أي من الخيارين هو الحل الأمثل — فعمل invalidate لكل شيء مُهدِر على الأرجح، إذ من غير المحتمل أن يغيّر إرسال النموذج (form) _كل_ ما يُعرض في صفحتك. وفي حالة `command` فإن عدم فعل شيء يعني على الأرجح _نقصًا_ في الـ invalidation، فتبقى بيانات قديمة معروضة. وفي الحالتين كثيرًا ما تحتاج إلى رحلتين إلى الخادم: الأولى لتنفيذ التعديل، والثانية بعد اكتماله لإعادة طلب البيانات من أي queries تريد تحديثها.

يحل SvelteKit هاتين المشكلتين بـ _الـ single-flight mutations_: يمكن لإرسال `form` أو استدعاء `command` أن يعمل refresh للـ queries ويعيد نتائجها إلى العميل في طلب واحد.

### الـ refreshes التي يقودها الخادم [#Server-driven-refreshes]

في معظم الظروف يعرف الـ handler على الخادم أي بيانات على العميل ينبغي تحديثها بناءً على وسائطه (argument):

```js
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
import { query, form } from '$app/server';
const slug = '';
const post = { id: '' };
/** @type {any} */
const externalApi = '';
// ---cut---
export const getPosts = query(async () => { /* ... */ });

export const getPost = query(v.string(), async (slug) => { /* ... */ });

export const createPost = form(
	v.object({/* ... */}),
	async (data) => {
		// form logic goes here...

		// Refresh `getPosts()` on the server, and send
		// the data back with the result of `createPost`
		// it's safe to throw away the promise from `refresh`,
		// as the framework awaits it for us before serving the response
		+++void getPosts().refresh();+++

		// Redirect to the newly created page
		redirect(303, `/blog/${slug}`);
	}
);

export const updatePost = form(
	v.object({ id: v.string() }),
	async (post) => {
		// form logic goes here...
		const result = externalApi.update(post);

		// The API already gives us the updated post,
		// no need to refresh it, we can set it directly
		+++getPost(post.id).set(result);+++
	}
);
```

بما أن مفتاح كل query يُبنى من وسائطه، فإن `getPost(post.id).set(result)` على الخادم تعرف أنها يجب أن تبحث عن `getPost(id)` المطابقة على العميل لتحدّثها. وينطبق الأمر نفسه على `getPosts().refresh()` — فهي تعرف أنها يجب أن تبحث عن `getPosts()` دون وسيط على العميل.

استدعاء `refresh()` أو `set()` أو `reconnect()` في أي موضع داخل الـ handler الخاص بـ `form` يستبدل الـ invalidation الافتراضي لكل الـ queries والـ `load` functions في ذلك الإرسال، فلا يتحدّث إلا الـ queries التي عملت لها refresh.

### إعادة اتصال الـ live queries في التعديلات [#Reconnecting-live-queries-in-mutations]

يمكن للـ single-flight mutations أيضًا إعادة الاتصال بنسخ `query.live`. في الـ handler الخاص بـ `form` أو `command` استدعِ `.reconnect()` على مورد الـ live query الذي تريد إعادة الاتصال به:

```js
import * as v from 'valibot';
import { form, query } from '$app/server';

export const getNotifications = query.live(v.string(), async function* (userId) {
	while (true) {
		yield await db.notifications(userId);
		await wait(1000);
	}
});

export const markAllRead = form(v.object({ userId: v.string() }), async ({ userId }) => {
	// mutation logic...
	+++getNotifications(userId).reconnect();+++
});
```

يجدول هذا إعادة اتصال للنسخ الفعّالة المطابقة على العميل، ويطبّقها ضمن استجابة التعديل (أي في الرحلة نفسها التي تحمل نتيجة `form` أو `command`). قد تحتاج إلى ذلك مثلًا إذا كان الـ command يعدّل cookie يحتاج الـ live query إلى إعادة التشغيل ليلتقطه.

### الـ refreshes التي يطلبها العميل [#Client-requested-refreshes]

للأسف، الحياة ليست دائمًا بسيطة كالمثال السابق. فالخادم يعرف دائمًا أي _دوال (function)_ query ينبغي تحديثها، لكنه قد لا يعرف أي _نسخ_ محددة منها ينبغي تحديثها. فمثلًا إذا كانت `getPosts({ filter: 'author:santa' })` معروضة على العميل فلن يحدّثها استدعاء `getPosts().refresh()` في الـ handler على الخادم. سيلزمك استدعاء `getPosts({ filter: 'author:santa' }).refresh()` بدلًا منه — لكن كيف لك أن تعرف أي تركيبات من المرشّحات معروضة حاليًا على العميل، خصوصًا إذا كان وسيط (argument) الـ query أعقد من كائن (object) بمفتاح واحد؟

يجعل SvelteKit ذلك سهلًا بالسماح للعميل بأن _يطلب_ من الخادم تحديث بيانات محددة باستخدام `submit().updates` (في `form`) أو `myCommand().updates` (في `command`):

```ts
import type { RemoteQueryUpdate, RemoteQuery } from '$app/server';
interface Post {}
declare function submit(): Promise<any> & {
	updates(...updates: RemoteQueryUpdate[]): Promise<any>;
}

declare function getPosts(args: { filter: string }): RemoteQuery<Post[]>;
declare const newPost: Post;
// ---cut---
await submit().updates(
	// to request all active instances of getPosts
	getPosts,
	// to request a specific instance
	getPosts({ filter: 'author:santa' }),
	// to request a specific instance with an optimistic override
	getPosts({ filter: 'author:santa' }).withOverride((posts) => [newPost, ...posts])
);
```

ولا يكفي أن يطلب العميل التحديثات، بل عليك أن تقبلها من جهة الخادم أيضًا:

```js
import * as v from 'valibot';
import { error, redirect } from '@sveltejs/kit';
const slug = '';
const post = { id: '' };
/** @type {any} */
const externalApi = '';
// ---cut---
import { query, form, requested } from '$app/server';

export const getPosts = query(v.object({ filter: v.string() }), async ({ filter }) => { /* ... */ });

export const createPost = form(
	v.object({/* ... */}),
	async (data) => {
		// form logic goes here...

		+++for (const { query } of requested(getPosts, 1)) {+++
		+++	void query.refresh();+++
		+++}+++

		// Redirect to the newly created page
		redirect(303, `/blog/${slug}`);
	}
);
```

تمنحك `requested` وصولًا إلى الـ queries التي طلب العميل عمل refresh لها. كل عنصر فيها كائن بالشكل `{ arg, query, ignore }`: فـ `arg` هو القيمة التي استقبلتها دالة تنفيذ الـ query — أي الوسيط _بعد_ أن تحقّق منه الـ schema (وحوّله إن كان ذلك منطبقًا) — و`query` هو `RemoteQuery` مرتبط مسبقًا بمفتاح الـ cache الأصلي لدى العميل، ولذلك فاستدعاء `query.refresh()` / `query.set(...)` يحدّث النسخة الصحيحة على العميل. استدعِ `ignore()` إذا كنت لا تريد عن قصد تحديث نسخة معيّنة:

```js
import { requested, query } from '$app/server';

export const getPosts = query('unchecked', ({ filter }) => {
	return ['foo', 'bar'];
});
// ---cut---
for (const { arg, query, ignore } of requested(getPosts, 10)) {
	if (arg.filter === 'author:santa') {
		void query.refresh();
	} else {
		ignore();
	}
}
```

يجب أن يُعمل refresh أو set أو reconnect (للـ live query) لكل تحديث مطلوب، أو أن يُتجاهَل صراحةً. وإلا دخل الـ query المقابل في حالة خطأ على العميل. وإذا فشل تحليل وسيط أو التحقّق منه فسيفشل ذلك الـ query أيضًا، لكن الـ command كله لن يفشل.

المعامل (parameter) الثاني لـ `requested` هو `limit`، وهو أقصى عدد من العناصر ستُرجعه. وأي طلبات refresh تتجاوز هذا الحد ستفشل على العميل.

> [!NOTE] المعامل `limit` مطلوب لأن قائمة طلبات الـ refresh يتحكم فيها العميل — فكل عنصر يجعل الخادم يتحقّق من وسيط ويعيد عادةً جلب بيانات، وبالتالي فالقائمة غير المحدودة خطر على شكل حجب للخدمة (denial-of-service). اختر حدًّا يعكس أسوأ حالة أنت مستعد لتحمّلها في كل طلب. _يمكنك_ تمرير `Infinity` إذا قررت صراحةً قبول أي عدد من الـ refreshes، لكن ذلك غير موصى به.

وتتيح `requested` أيضًا صيغة مختصرة (shorthand) بسيطة حين يكون كل ما تريده هو عمل refresh لنسخ الـ query المطلوبة:

```ts
import { requested } from '$app/server';
import type { RemoteQueryFunction } from '$app/server';
declare const getPosts: RemoteQueryFunction<any, any>;
// ---cut---
// this is the same as looping over the result and calling `void query.refresh()`.
await requested(getPosts, 1).refreshAll();
```

وإذا أردت أن تتجاهل عن قصد كل التحديثات المحددة فاستخدم `ignoreAll`:

```js
import { requested, query } from '$app/server';

export const getPosts = query('unchecked', ({ filter }) => {
	return ['foo', 'bar'];
});

// ---cut---
await requested(getPosts, 10).ignoreAll();
```

لا تتجاهل `ignoreAll` إلا العناصر الواقعة ضمن `limit` المحدد. أما العناصر الزائدة فتظل تفشل على العميل.

> [!NOTE] لماذا يجب على الـ command أن يسمّي كل query يريد عمل refresh له؟ لسببين:
>
> - **حجم الـ bundle.** لو استطاع الـ command عمل refresh لأي query في تطبيقك ضمنيًا، لاضطر SvelteKit إلى تضمين شيفرة كل query في الـ bundle الخاص بالـ command على الخادم، لأنه لا يعرف مسبقًا أيها سيُستدعى.
> - **حجب الخدمة.** يستطيع أي مستخدم خبيث فحص تبويب الشبكة لديه ليعرف أي queries يستخدمها تطبيقك، ثم يرسل طلب POST إلى command بقائمة من آلاف الـ refreshes يحددها العميل. والدفاع الوحيد هو أن يصرّح الـ handler على الخادم بالـ queries التي يرضى بعمل refresh لها — وبأي كمية (ومن هنا جاء `limit` الإلزامي).

## prerender

تشبه الدالة `prerender` الدالة `query`، إلا أنها تُستدعى وقت البناء (build time) لعمل prerender للنتيجة. استخدمها للبيانات التي لا تتغير أكثر من مرة واحدة لكل إعادة نشر.

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import { prerender } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = prerender(async () => {
	const posts = await db.sql`
		SELECT title, slug
		FROM post
		ORDER BY published_at
		DESC
	`;

	return posts;
});
```

يمكنك استخدام دوال `prerender` في صفحات ديناميكية (dynamic) في ما عدا ذلك، مما يتيح prerendering جزئيًا لبياناتك. ينتج عن ذلك تنقّل سريع جدًا، لأن البيانات المُعمَل لها prerender يمكن أن تُستضاف على CDN مع بقية الـ assets الثابتة (static).

في المتصفح تُحفظ البيانات المُعمَل لها prerender باستخدام الـ [`Cache`](https://developer.mozilla.org/en-US/docs/Web/API/Cache) API. يبقى هذا الـ cache بعد إعادة تحميل الصفحة، ويُمسح عندما يزور المستخدم أول مرة إصدارًا جديدًا من تطبيقك.

> [!NOTE] لا ينبغي استخدام دوال `prerender` للبيانات الخاصة، لأنها تعمل وقت البناء وتُقدَّم نتائجها علنًا بوصفها ملفات ثابتة.

### وسائط الـ prerender [#Prerender-arguments]

كما في الـ queries، يمكن لدوال `prerender` أن تقبل وسيطًا (argument) ينبغي [التحقّق منه](#query-Query-arguments) بـ [Standard Schema](https://standardschema.dev/):

```js
/// file: src/routes/blog/data.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function sql(strings: TemplateStringsArray, ...values: any[]): Promise<any[]>;
}
// @filename: index.js
// ---cut---
import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { prerender } from '$app/server';
import * as db from '#lib/server/database.js';

export const getPosts = prerender(async () => { /* ... */ });

export const getPost = prerender(v.string(), async (slug) => {
	const [post] = await db.sql`
		SELECT * FROM post
		WHERE slug = ${slug}
	`;

	if (!post) error(404, 'Not found');
	return post;
});
```

يحفظ SvelteKit تلقائيًا أي استدعاءات لـ `getPost(...)` يعثر عليها الـ crawler الخاص به أثناء [عمل prerender للصفحات](page-options#prerender)، لكن يمكنك أيضًا تحديد القيم التي ينبغي استدعاؤها بها عبر الخيار `inputs`:

```js
/// file: src/routes/blog/data.remote.js
import * as v from 'valibot';
import { prerender } from '$app/server';
// ---cut---

export const getPost = prerender(
	v.string(),
	async (slug) => { /* ... */ },
	{
		inputs: () => [
			'first-post',
			'second-post',
			'third-post'
		]
	}
);
```

افتراضيًا تُستبعد دوال `prerender` من الـ bundle الخاص بالخادم، أي أنه لا يمكنك استدعاؤها بوسائط لم يُعمل لها prerender. ويمكنك تغيير هذا السلوك بضبط `dynamic: true`:

```js
/// file: src/routes/blog/data.remote.js
import * as v from 'valibot';
import { prerender } from '$app/server';
// ---cut---

export const getPost = prerender(
	v.string(),
	async (slug) => { /* ... */ },
	{
		+++dynamic: true+++,
		inputs: () => [
			'first-post',
			'second-post',
			'third-post'
		]
	}
);
```

## التعامل مع أخطاء التحقّق [#Handling-validation-errors]

ما دمت _أنت_ لا تمرّر بيانات غير صالحة إلى الـ remote functions، فهناك سببان فقط لفشل الوسيط (argument) الممرَّر إلى دالة `command` أو `query` أو `prerender` في التحقّق:

- تغيّر توقيع الدالة (function) بين إصدارين منشورين، وبعض المستخدمين ما زالوا على إصدار أقدم من تطبيقك
- شخص يحاول مهاجمة موقعك بإرسال بيانات سيئة إلى الـ endpoints المكشوفة

في الحالة الثانية لا نريد أن نقدّم أي مساعدة للمهاجم، لذلك سيولّد SvelteKit استجابة عامة [400 Bad Request](https://http.dog/400). تمرّ إخفاقات التحقّق عبر الـ hook المسمّى [`handleError`](hooks#handleError) الخاص بالخادم، مع `kind: 'validation'` وكائن `error` يحوي `{ status, message }` والـ `issues` الخاصة بالتحقّق. يمكنك استخدام المشكلات لتسجيل الإخفاق أو لتخصيص الاستجابة:

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').HandleServerError} */
export function handleError({ kind, issues }) {
	if (kind === 'validation') {
		console.error(issues);
		return {
			message: 'Nice try, hacker!'
		};
	}
}
```

احرص على التفكير جيدًا قبل كشف مشكلات التحقّق، فقد تعطي المهاجم معلومات مفيدة. أما إرجاع `error` دون تغيير فآمن — فهو، بخلاف `issues`، لا يحوي سوى الحالة (status) والرسالة العامتين.

وإذا كنت تعرف ما تفعله وتريد إيقاف التحقّق (opt out)، فيمكنك تمرير السلسلة النصية (string) `'unchecked'` بدل الـ schema:

```ts
/// file: data.remote.ts
import { query } from '$app/server';

export const getStuff = query('unchecked', async ({ id }: { id: string }) => {
	// the shape might not actually be what TypeScript thinks
	// since bad actors might call this function with other arguments
});
```

## استخدام `getRequestEvent` [#Using-getRequestEvent]

داخل `query` و`form` و`command` يمكنك استخدام [`getRequestEvent`]($app-server#getRequestEvent) للحصول على كائن (object) [`RequestEvent`](@sveltejs-kit#RequestEvent) الحالي. وهذا يسهّل بناء abstractions للتعامل مع الـ cookies مثلًا:

```ts
/// file: user.remote.js
// @filename: ambient.d.ts
interface User {
	name: string;
	avatar: string;
}

declare module '#lib/server/database.js' {
	export function findUser(sessionId: string | undefined): Promise<User | null>;
}

// @filename: index.js
// ---cut---
import { getRequestEvent, query } from '$app/server';
import { findUser } from '#lib/server/database.js';

export const getProfile = query(async () => {
	const user = await getUser();

	return user && {
		name: user.name,
		avatar: user.avatar
	};
});

// this query could be called from multiple places, but
// the function will only run once per request
const getUser = query(async () => {
	const { cookies } = getRequestEvent();

	return await findUser(cookies.get('session_id'));
});
```

لاحظ أن بعض خصائص `RequestEvent` تختلف داخل الـ remote functions:

- لا يمكنك ضبط الـ headers (باستثناء كتابة الـ cookies، وذلك داخل دوال `form` و`command` فقط)
- داخل دوال `query` (بما فيها `query.batch` و`query.live`) يرمي الوصول إلى `route` أو `params` أو `url` خطأً. فالـ queries تُخزَّن في الـ cache بحسب وسائطها ولا يُعاد تشغيلها عندما ينتقل المستخدم إلى صفحة أخرى، فتصبح النتائج المعتمدة على هذه القيم قديمة دون أن يلاحظ الـ cache ذلك. مرّر القيم من الصفحة وسائط (argument) إلى الـ query بدلًا من ذلك. ويمكنك مع ذلك استخلاص سياق موثوق من الـ cookies أو الـ headers في الـ hook المسمّى [`handle`](hooks#handle) ووضعه في `locals`، لكن انتبه إلى أن `handle` في طلبات الـ query يرى عنوان URL الخاص بالـ endpoint البعيد، لا عنوان الصفحة
- في دوال `form` و`command` تتعلق `route` و`params` و`url` بالصفحة التي استُدعيت منها الـ remote function، و_ليس_ بعنوان URL الخاص بالـ endpoint الذي ينشئه SvelteKit للـ remote function. لا تستخدمها أبدًا لتحديد ما إذا كان المستخدم مخوَّلًا بالوصول إلى بيانات معيّنة، فهذه القيم جزء من الطلب الذي يمكن التلاعب به

## تبعات ذلك على المصادقة [#Implications-for-authentication]

بما أن استدعاء الـ remote function قد يأتي من أي صفحة، فقد يتلاعب العميل بعنوان URL الخاص بحدث الطلب (request event). لذلك _يجب_ أن تجري فحوص المصادقة مباشرةً داخل الـ remote functions التي تحتاج إليها. ويمكن إنشاء هذا الفحص كـ helper مشترك:

```js
/// file: src/lib/server/auth.js
// @filename: ambient.d.ts
interface User {
	id: string;
	name: string;
}

declare namespace App {
	interface Locals {
		user: User | null;
	}
}

// @filename: index.js
// ---cut---
import { redirect } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';

export function requireLogin() {
	const { locals } = getRequestEvent();

	if (!locals.user) redirect(303, '/login');

	return locals.user;
}
```

والآن يمكنك استخدامه في أي remote function تتطلب المصادقة:

```js
/// file: src/lib/projects.remote.js
// @filename: ambient.d.ts
declare module '#lib/server/auth.js' {
	export function requireLogin(): { id: string; name: string };
}

declare module '#lib/server/database.js' {
	export function getProjects(
		userId: string
	): Promise<Array<{ id: string; name: string }>>;
}

// @filename: index.js
// ---cut---
import { query } from '$app/server';
import { requireLogin } from '#lib/server/auth.js';
import { getProjects } from '#lib/server/database.js';

export const getMyProjects = query(async () => {
	const user = requireLogin();

	return await getProjects(user.id);
});
```

> [!NOTE] لا يمكن استخدام `redirect` داخل دوال `command`، لذا ينبغي أن تستخدم الـ commands الدالة (function) [`error(401)`](@sveltejs-kit#error) بدلًا منها.

والآن، أي component يستدعي `getMyProjects` لن يُعرض إلا إذا كان المستخدم مسجّلًا الدخول، أيًّا كانت الصفحة التي تستخدمه:

```svelte
<!--- file: src/lib/ProjectList.svelte --->
<script>
	import { getMyProjects } from '#lib/projects.remote.js';
</script>

<ul>
	{#each await getMyProjects() as project (project.id)}
		<li><a href="/projects/{project.id}">{project.name}</a></li>
	{/each}
</ul>
```

## إعادة التوجيه [#Redirects]

داخل دوال `query` و`form` و`prerender` يمكن استخدام الدالة (function) [`redirect(...)`](@sveltejs-kit#redirect). أما داخل دوال `command` فهذا _غير_ ممكن، لأنه ينبغي تجنّب إعادة التوجيه هنا. (إذا كان لا بد من ذلك، فيمكنك إرجاع كائن `{ redirect: location }` والتعامل معه على العميل.)
