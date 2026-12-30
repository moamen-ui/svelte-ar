---
title: "إدارة الحالة"
---

إذا اعتدت بناء تطبيقات تعمل على العميل (client) فقط، فقد تبدو إدارة الحالة (state) في تطبيق يمتد بين الخادم (server) والعميل مخيفة بعض الشيء. يقدّم هذا القسم نصائح لتفادي بعض الأمور الشائعة التي يجب الانتباه لها.

## تجنّب الحالة المشتركة على الخادم [#Avoid-shared-state-on-the-server]

المتصفحات _تحتفظ بالحالة (stateful)_، فالحالة (state) تُخزَّن في الذاكرة أثناء تفاعل المستخدم مع التطبيق. أما الخوادم فهي على العكس _لا تحتفظ بالحالة (stateless)_، إذ يتحدد محتوى الاستجابة (response) بالكامل من محتوى الطلب (request).

هذا من الناحية النظرية. أما في الواقع فكثيرًا ما تعمل الخوادم مدة طويلة ويشترك فيها عدة مستخدمين. ولهذا من المهم ألا تخزّن البيانات في متغيرات (variable) مشتركة. مثلًا، لنتأمل هذه الشيفرة:

```js
// @errors: 7034 7005
/// file: +page.server.js
let user;

/** @type {import('./$types').PageServerLoad} */
export function load() {
	return { user };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
	default: async ({ request }) => {
		const data = await request.formData();

		// NEVER DO THIS!
		user = {
			name: data.get('name'),
			embarrassingSecret: data.get('secret')
		};
	}
}
```

المتغير `user` مشترك بين كل من يتصل بهذا الخادم. فلو أرسلت أليس سرًا محرجًا، ثم زار بوب الصفحة بعدها، لعرف بوب سرّ أليس. وفوق ذلك، حين تعود أليس إلى الموقع في وقت لاحق من اليوم، قد يكون الخادم قد أُعيد تشغيله فضاعت بياناتها.

بدلًا من ذلك، عليك _مصادقة_ المستخدم باستخدام [`cookies`](load#Cookies)، وحفظ البيانات في قاعدة بيانات.

## لا side-effects داخل الـ load function [#No-side-effects-in-load]

للسبب نفسه، يجب أن تكون الـ load functions لديك _نقية (pure)_، أي بلا side-effects (باستثناء استدعاء `console.log(...)` من حين لآخر). فمثلًا، قد تُغريك الكتابة في store أو في حالة (state) عامة من داخل الدالة `load` لتستخدم القيمة في الـ components:

```js
/// file: +page.js
// @filename: ambient.d.ts
declare module '#lib/user.js' {
	export const user: { set: (value: any) => void };
}

// @filename: index.js
// ---cut---
import { user } from '#lib/user.js';

/** @type {import('./$types').PageLoad} */
export async function load({ fetch }) {
	const response = await fetch('/api/user');

	// NEVER DO THIS!
	user.set(await response.json());
}
```

وكما في المثال السابق، يضع هذا معلومات مستخدم واحد في مكان مشترك بين _كل_ المستخدمين. بدلًا من ذلك، أرجِع البيانات فحسب...

```js
/// file: +page.js
/** @type {import('./$types').PageLoad} */
export async function load({ fetch }) {
	const response = await fetch('/api/user');

+++	return {
		user: await response.json()
	};+++
}
```

...ومرّرها إلى الـ components التي تحتاج إليها، أو استخدم [`page.data`](load#page.data).

وإذا كنت لا تستخدم الـ SSR، فلا خطر من كشف بيانات مستخدم لمستخدم آخر عن غير قصد. لكن عليك مع ذلك تجنّب الـ side-effects في الـ `load` functions، فسيصبح تطبيقك أسهل بكثير في فهم سلوكه بدونها.

## استخدام الحالة والـ stores مع الـ context [#Using-state-and-stores-with-context]

قد تتساءل كيف نستطيع استخدام `page.data` وغيرها من [حالة التطبيق (app state)]($app-state) إذا كنا لا نستطيع استخدام الحالة (state) العامة. الجواب أن app state والـ app stores على الخادم تستخدم [الـ context API](/tutorial/svelte/context-api) في Svelte: تُربط الحالة (أو الـ store) بشجرة الـ components عبر `setContext`، وعندما تعمل subscribe تسترجعها بـ `getContext`. ويمكننا فعل الشيء نفسه مع حالتنا الخاصة:

```svelte
<!--- file: src/routes/+layout.svelte --->
<script>
	import { setContext } from 'svelte';

	/** @type {import('./$types').LayoutProps} */
	let { data } = $props();

	// Pass a function referencing our state
	// to the context for child components to access
	setContext('user', () => data.user);
</script>
```

```svelte
<!--- file: src/routes/user/+page.svelte --->
<script>
	import { getContext } from 'svelte';

	// Retrieve user store from context
	const user = getContext('user');
</script>

<p>Welcome {user().name}</p>
```

> [!NOTE] نمرّر دالة (function) إلى `setContext` للحفاظ على الـ reactivity عبر الـ boundaries. اقرأ المزيد [هنا](/docs/svelte/$state#Passing-state-into-functions)

> [!LEGACY]
> يمكنك أيضًا استخدام الـ stores من `svelte/store` لهذا الغرض، لكن يوصى عند استخدام Svelte 5 بالاعتماد على الـ reactivity في كل مكان (universal reactivity) بدلًا من ذلك.

إذا حدّثت قيمة حالة قائمة على الـ context في صفحات أو components أعمق بينما تُعرض الصفحة عبر الـ SSR، فلن يؤثر ذلك في القيمة داخل الـ component الأب (parent)، لأنه يكون قد عُرض بالفعل حين تتحدث قيمة الحالة. على العكس من ذلك، تنتشر القيمة على العميل (حين يكون الـ CSR مفعّلًا، وهو الافتراضي) فتتفاعل الـ components والصفحات والـ layouts الأعلى في التسلسل الهرمي مع القيمة الجديدة. ولهذا يوصى عمومًا بتمرير الحالة إلى الأسفل نحو الـ components بدلًا من تمريرها إلى الأعلى، تفاديًا لـ 'وميض' القيم أثناء تحديثات الحالة في الـ hydration.

وإذا كنت لا تستخدم الـ SSR (وتستطيع ضمان أنك لن تحتاج إليه مستقبلًا)، فيمكنك بأمان إبقاء الحالة في module مشترك دون استخدام الـ context API.

## حالة الـ component والصفحة تبقى محفوظة [#Component-and-page-state-is-preserved]

عندما تنتقل داخل تطبيقك، يعيد SvelteKit استخدام الـ components الموجودة للـ layout والصفحة. فمثلًا، إذا كان لديك route كهذا...

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	// THIS CODE IS BUGGY!
	const wordCount = data.content.split(' ').length;
	const estimatedReadingTime = wordCount / 250;
</script>

<header>
	<h1>{data.title}</h1>
	<p>Reading time: {Math.round(estimatedReadingTime)} minutes</p>
</header>

<div>{@html data.content}</div>
```

...فإن الانتقال من `/blog/my-short-post` إلى `/blog/my-long-post` لن يؤدي إلى عمل destroy للـ layout والصفحة وكل الـ components بداخلها ثم إعادة إنشائها. بل سيتحدث الـ prop المسمّى `data` (وبالتالي `data.title` و`data.content`) كما يحدث مع أي component آخر في Svelte، ولأن الشيفرة لا يُعاد تشغيلها، فإن الـ lifecycle hooks مثل `onMount` و`onDestroy` لن تعمل من جديد، ولن يُعاد حساب `estimatedReadingTime`.

بدلًا من ذلك، علينا أن نجعل القيمة [_تفاعلية (reactive)_](/tutorial/svelte/state):

```svelte
/// file: src/routes/blog/[slug]/+page.svelte
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();

+++	let wordCount = $derived(data.content.split(' ').length);
	let estimatedReadingTime = $derived(wordCount / 250);+++
</script>
```

> [!NOTE] إذا كانت الشيفرة في `onMount` و`onDestroy` تحتاج إلى العمل من جديد بعد التنقّل، فيمكنك استخدام [afterNavigate]($app-navigation#afterNavigate) و[beforeNavigate]($app-navigation#beforeNavigate) على التوالي.

يعني إعادة استخدام الـ components بهذه الطريقة أن أمورًا مثل موضع التمرير في الشريط الجانبي تبقى محفوظة، وأنك تستطيع بسهولة تحريك القيم المتغيرة بحركات انتقالية. وإذا احتجت فعلًا إلى عمل destroy للـ component وإعادة عمل mount له بالكامل عند التنقّل، فيمكنك استخدام هذا النمط:

```svelte
<script>
	import { page } from '$app/state';
</script>

{#key page.url.pathname}
	<BlogPost title={data.title} content={data.title} />
{/key}
```

## تخزين الحالة في الـ URL [#Storing-state-in-the-URL]

إذا كانت لديك حالة (state) يجب أن تبقى بعد إعادة التحميل و/أو تؤثر في الـ SSR، مثل عوامل التصفية أو قواعد الترتيب في جدول، فإن معاملات (parameter) البحث في الـ URL (مثل `?sort=price&order=ascending`) مكان مناسب لوضعها. يمكنك وضعها في سمات (attribute) مثل `<a href="...">` أو `<form action="...">`، أو ضبطها برمجيًا عبر `goto('?key=value')`. ويمكن الوصول إليها داخل الـ `load` functions عبر المعامل `url`، وداخل الـ components عبر `page.url.searchParams`.

## تخزين الحالة المؤقتة في الـ snapshots [#Storing-ephemeral-state-in-snapshots]

بعض أجزاء الحالة (state) في واجهة المستخدم، مثل 'هل الأكورديون مفتوح؟'، قابلة للتخلص منها؛ فإذا انتقل المستخدم بعيدًا أو أعاد تحميل الصفحة، فلا يهم أن تضيع هذه الحالة. وأحيانًا تريد _فعلًا_ أن تبقى البيانات إذا انتقل المستخدم إلى صفحة أخرى ثم عاد، لكن تخزين الحالة في الـ URL أو في قاعدة بيانات سيكون مبالغة. ولهذا يوفّر SvelteKit [الـ snapshots](snapshots)، التي تتيح لك ربط حالة الـ component بعنصر السجل (history entry).
