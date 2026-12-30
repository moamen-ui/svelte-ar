---
title: "الـ form actions"
tags: forms
---

يمكن للملف `+page.server.js` أن يصدّر _actions_، وهي تتيح لك إرسال البيانات إلى الخادم (server) بطلب `POST` عبر العنصر (element) `<form>`.

عند استخدام `<form>` فإن JavaScript على جهة العميل اختيارية، لكن يمكنك بسهولة تطبيق الـ _progressive enhancement_ على تفاعلات النموذج (form) باستخدام JavaScript لتقديم أفضل تجربة للمستخدم.

> [!NOTE] تغطي [الـ remote function المسمّاة `form`](remote-functions#form) التجريبية (experimental) حالات الاستخدام نفسها التي تغطيها الـ form actions، وتضيف أمان الأنواع (type safety) والـ [single-flight mutations](remote-functions#Single-flight-mutations). الـ form actions مكتملة الميزات وستظل تعمل، لكن التطوير الجديد يتركّز على الـ remote functions، وهي مرشّحة لتصبح الطريقة الموصى بها للتواصل مع الخادم. فكّر في استخدام الـ remote functions في المشاريع الجديدة، مع مراعاة أن الـ API قد يتغيّر ما دامت الميزة تجريبية.

## الـ default actions [#Default-actions]

في أبسط الحالات تصرّح الصفحة عن `default` action:

```js
/// file: src/routes/login/+page.server.js
/** @satisfies {import('./$types').Actions} */
export const actions = {
	default: async (event) => {
		// TODO log the user in
	}
};
```

لاستدعاء هذا الـ action من الصفحة `/login`، أضف `<form>` فحسب — دون حاجة إلى JavaScript:

```svelte
<!--- file: src/routes/login/+page.svelte --->
<form method="POST">
	<label>
		Email
		<input name="email" type="email">
	</label>
	<label>
		Password
		<input name="password" type="password">
	</label>
	<button>Log in</button>
</form>
```

لو ضغط أحدهم على الزر، فسيرسل المتصفح بيانات النموذج (form) إلى الخادم بطلب `POST`، فيعمل الـ default action.

> [!NOTE] تستخدم الـ actions طلبات `POST` دائمًا، لأن طلبات `GET` ينبغي ألا يكون لها أي side effects أبدًا.

يمكننا أيضًا استدعاء الـ action من صفحات أخرى (مثلًا إذا كان في شريط التنقّل الموجود في الـ layout الجذر عنصر لتسجيل الدخول) بإضافة السمة (attribute) `action` التي تشير إلى الصفحة:

```html
/// file: src/routes/+layout.svelte
<form method="POST" action="/login">
	<!-- content -->
</form>
```

إرسال هذا النموذج ينقلك إلى `/login` سواء نجح الـ action أو فشل — هذا ما يفعله المتصفح، وهو ما يحاكيه [`enhance`](#Progressive-enhancement-enhance). وإن كنت تفضّل البقاء في مكانك ومعالجة النتيجة هناك، فستجد طريقة لذلك في قسم [الـ progressive enhancement](#Progressive-enhancement-enhance).

## الـ named actions [#Named-actions]

بدلًا من `default` action واحد، يمكن للصفحة أن تحتوي على أي عدد تحتاجه من الـ actions المسمّاة:

```js
/// file: src/routes/login/+page.server.js
/** @satisfies {import('./$types').Actions} */
export const actions = {
---	default: async (event) => {---
+++	login: async (event) => {+++
		// TODO log the user in
	},
+++	register: async (event) => {
		// TODO register the user
	}+++
};
```

لاستدعاء action مسمّى، أضف معامل استعلام (query parameter) يتكوّن من الاسم مسبوقًا بالمحرف `/`:

```svelte
<!--- file: src/routes/login/+page.svelte --->
<form method="POST" action="?/register">
```

```svelte
<!--- file: src/routes/+layout.svelte --->
<form method="POST" action="/login?/register">
```

إضافةً إلى السمة `action`، يمكننا استخدام السمة `formaction` في زر لإرسال بيانات النموذج (form) نفسها بطلب `POST` إلى action مختلف عن الـ action الخاص بالعنصر (element) الأب (parent) `<form>`:

```svelte
/// file: src/routes/login/+page.svelte
<form method="POST" +++action="?/login"+++>
	<label>
		Email
		<input name="email" type="email">
	</label>
	<label>
		Password
		<input name="password" type="password">
	</label>
	<button>Log in</button>
	+++<button formaction="?/register">Register</button>+++
</form>
```

> [!NOTE] لا يمكن الجمع بين الـ default actions والـ named actions، لأنك إذا أرسلت `POST` إلى action مسمّى دون إعادة توجيه (redirect)، فسيبقى معامل الاستعلام في الـ URL، ما يعني أن طلب `POST` التالي المخصص للـ default action سيذهب إلى الـ action المسمّى السابق.

## تشريح الـ action [#Anatomy-of-an-action]

يستقبل كل action كائنًا (object) من النوع `RequestEvent`، يتيح لك قراءة البيانات بـ `request.formData()`. وبعد معالجة الطلب (request) — كتسجيل دخول المستخدم بتعيين cookie مثلًا — يمكن للـ action أن يردّ ببيانات تصبح متاحة عبر الخاصية (property) `form` في الصفحة المقابلة، وعبر `page.form` في التطبيق كله، إلى حين التحديث التالي.

```js
/// file: src/routes/login/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/db.js';

// @filename: index.js
// ---cut---
import * as db from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ cookies }) {
	const user = await db.getUserFromSession(cookies.get('sessionid'));
	return { user };
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
	login: async ({ cookies, request }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		const user = await db.getUser(email);
		cookies.set('sessionid', await db.createSession(user));

		return { success: true };
	},
	register: async (event) => {
		// TODO register the user
	}
};
```

```svelte
<!--- file: src/routes/login/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();
</script>

{#if form?.success}
	<!-- this message is ephemeral; it exists because the page was rendered in
	       response to a form submission. it will vanish if the user reloads -->
	<p>Successfully logged in! Welcome back, {data.user.name}</p>
{/if}
```

> [!LEGACY]
> أُضيف `PageProps` في الإصدار 2.16.0. في الإصدارات الأقدم كان عليك تحديد نوع كل من الخاصيتين `data` و`form` على حدة:
> ```js
> /// file: +page.svelte
> /** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
> let { data, form } = $props();
> ```
>
> أما في Svelte 4 فكنت تستخدم `export let data` و`export let form` للتصريح عن الخصائص.

### أخطاء التحقّق [#Validation-errors]

إذا تعذّرت معالجة الطلب بسبب بيانات غير صالحة، فيمكنك إرجاع أخطاء التحقّق (validation) إلى المستخدم — مع القيم التي أرسلها سابقًا في النموذج (form) — ليحاول من جديد. تتيح لك الدالة (function) `fail` إرجاع رمز حالة HTTP (HTTP status code)، وهو عادةً 400 أو 422 في حالة أخطاء التحقّق، مع البيانات. يتوفر رمز الحالة عبر `page.status` وتتوفر البيانات عبر `form`:

عند استخدام `enhance` (أو إرسال طلب `fetch` مع الـ header المسمّى `accept: application/json`)، يطابق رمز حالة استجابة (response) HTTP الرمزَ الذي مُرّر إلى `fail`. وحين يُرجع الـ action بيانات تكون حالة الاستجابة 200، وحين لا يُرجع شيئًا (أي `undefined`) تكون الحالة 204. هذا يسهّل تتبّع نتائج إرسال النماذج باستخدام أدوات المراقبة (observability).

```js
/// file: src/routes/login/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/db.js';

// @filename: index.js
// ---cut---
+++import { fail } from '@sveltejs/kit';+++
import * as db from '#lib/server/db.js';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	login: async ({ cookies, request }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

+++		if (!email) {
			return fail(400, { email, missing: true });
		}+++

		const user = await db.getUser(email);

+++		if (!user || user.password !== db.hash(password)) {
			return fail(400, { email, incorrect: true });
		}+++

		cookies.set('sessionid', await db.createSession(user));

		return { success: true };
	},
	register: async (event) => {
		// TODO register the user
	}
};
```

> [!NOTE] لاحظ أننا نُرجع البريد الإلكتروني فقط إلى الصفحة — دون كلمة المرور، وذلك احتياطًا.

```svelte
/// file: src/routes/login/+page.svelte
<form method="POST" action="?/login">
+++	{#if form?.missing}<p class="error">The email field is required</p>{/if}
	{#if form?.incorrect}<p class="error">Invalid credentials!</p>{/if}+++
	<label>
		Email
		<input name="email" type="email" +++value={form?.email ?? ''}+++>
	</label>
	<label>
		Password
		<input name="password" type="password">
	</label>
	<button>Log in</button>
	<button formaction="?/register">Register</button>
</form>
```

يجب أن تكون البيانات المُرجَعة قابلة للتحويل إلى JSON (serializable). وما عدا ذلك، فالبنية متروكة لك بالكامل. فإذا كان في الصفحة عدة نماذج مثلًا، فيمكنك تمييز النموذج `<form>` الذي تخصّه البيانات المُرجَعة في `form` بخاصية `id` أو ما يشبهها.

### إعادة التوجيه [#Redirects]

تعمل إعادة التوجيه (والأخطاء) تمامًا كما في [`load`](load#Redirects):

```js
// @errors: 2345
/// file: src/routes/login/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/db.js';

// @filename: index.js
// ---cut---
import { fail, +++redirect+++ } from '@sveltejs/kit';
import * as db from '#lib/server/db.js';

/** @satisfies {import('./$types').Actions} */
export const actions = {
	login: async ({ cookies, request, +++url+++ }) => {
		const data = await request.formData();
		const email = data.get('email');
		const password = data.get('password');

		const user = await db.getUser(email);
		if (!user) {
			return fail(400, { email, missing: true });
		}

		if (user.password !== db.hash(password)) {
			return fail(400, { email, incorrect: true });
		}

		cookies.set('sessionid', await db.createSession(user));

+++		if (url.searchParams.has('redirectTo')) {
			redirect(303, url.searchParams.get('redirectTo'));
		}+++

		return { success: true };
	},
	register: async (event) => {
		// TODO register the user
	}
};
```

## تحميل البيانات [#Loading-data]

بعد تشغيل الـ action تُعرض الصفحة من جديد (إلا إذا حدثت إعادة توجيه أو خطأ غير متوقع)، وتصل القيمة التي أرجعها الـ action إلى الصفحة في الـ prop المسمّى `form`. وهذا يعني أن الـ load functions الخاصة بصفحتك ستعمل بعد اكتمال الـ action.

لاحظ أن `handle` يعمل قبل استدعاء الـ action، ولا يعمل من جديد قبل الـ load functions. فإذا كنت مثلًا تستخدم `handle` لتعبئة `event.locals` اعتمادًا على cookie، فعليك تحديث `event.locals` عندما تعيّن الـ cookie أو تحذفه داخل الـ action:

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
declare namespace App {
	interface Locals {
		user: {
			name: string;
		} | null
	}
}

// @filename: global.d.ts
declare global {
	function getUser(sessionid: string | undefined): {
		name: string;
	};
}

export {};

// @filename: index.js
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUser(event.cookies.get('sessionid'));
	return resolve(event);
}
```

```js
/// file: src/routes/account/+page.server.js
// @filename: ambient.d.ts
declare namespace App {
	interface Locals {
		user: {
			name: string;
		} | null
	}
}

// @filename: index.js
// ---cut---
/** @type {import('./$types').PageServerLoad} */
export function load(event) {
	return {
		user: event.locals.user
	};
}

/** @satisfies {import('./$types').Actions} */
export const actions = {
	logout: async (event) => {
		event.cookies.delete('sessionid');
		event.locals.user = null;
	}
};
```

## الـ progressive enhancement [#Progressive-enhancement]

في الأقسام السابقة بنينا action لتسجيل الدخول في `/login` [يعمل دون JavaScript على جهة العميل](https://kryogenix.org/code/browser/everyonehasjs.html) — دون أي `fetch`. هذا رائع، لكن عندما تتوفر JavaScript _فعلًا_ يمكننا تحسين تفاعلات النموذج (form) تدريجيًا لتقديم تجربة مستخدم أفضل.

### enhance

أسهل طريقة لتحسين النموذج (form) تدريجيًا هي إضافة الـ [attachment](/docs/svelte/@attach) المسمّى `enhance`:

```svelte
/// file: src/routes/login/+page.svelte
<script>
	+++import { enhance } from '$app/forms';+++

	/** @type {import('./$types').PageProps} */
	let { form } = $props();
</script>

<form method="POST" +++{@attach enhance()}+++>
```

> [!NOTE] لا يمكن استخدام `enhance` إلا مع النماذج التي تحمل `method="POST"` وتشير إلى actions معرّفة في ملف `+page.server.js`. ولن يعمل مع `method="GET"` وهي الطريقة الافتراضية للنماذج التي لا تحدد طريقة. محاولة استخدام `enhance` مع نموذج لا يحمل `method="POST"`، أو إرسال النموذج إلى endpoint من نوع `+server.js`، ستؤدي إلى خطأ.

> [!LEGACY] قبل الإصدار 3.7.0 من SvelteKit كان يمكن استخدام `enhance` على هيئة [action](/docs/svelte/use) فقط، مثل `<form method="POST" use:enhance>`.

عند استدعاء `enhance()` دون وسيط (argument) فإنه يحاكي سلوك المتصفح الأصلي، لكن دون إعادة تحميل الصفحة كاملةً. وهو يفعل ما يلي:

- إذا كان الـ action في الصفحة التي ترسل منها النموذج، فإنه يحاكي إعادة تحميل الصفحة الحالية، ويحدّث الخاصية `form` و`page.form` و`page.status` عند الاستجابة الناجحة أو غير الصالحة
- إذا كان الـ action في صفحة مختلفة (مثل `<form action="/somewhere/else" ..>`)، فإنه ينتقل إلى الـ URL الخاص بالـ action عند الاستجابة الناجحة _أو_ غير الصالحة، ويعبّئ الخاصية `form` و`page.status` لتلك الصفحة، تمامًا كما يفعل الإرسال الأصلي. ويُضاف عنصر جديد إلى السجل (history entry)
- يعيد ضبط العنصر `<form>`
- يحدّث كل البيانات باستخدام `refreshAll` عند الاستجابة الناجحة
- يستدعي `goto` عند استجابة إعادة التوجيه
- يعرض أقرب `+error` boundary إذا حدث خطأ غير متوقع — أي الأقرب إلى route الخاص بالـ _action_، إذا كان الـ action في صفحة مختلفة
- [يعيد التركيز](accessibility#Focus-management) إلى العنصر (element) المناسب

> [!NOTE] هناك أمران يستحقان الانتباه بخصوص الـ URL:
>
> المكان الذي يصل إليه الإرسال هو `result.location` — أي قيمة `action` في النموذج بعد حذف المعامل (parameter) `?/actionName`، لأن هذا المعامل أدّى مهمته بمجرد تشغيل الـ action. فالقيمة `action="/login?/do-login"` تصل إلى `/login`، وتبقى معاملات الاستعلام الأخرى، فالقيمة `action="/login?redirectTo=/dashboard&/do-login"` تصل إلى `/login?redirectTo=/dashboard`. وترى الـ load functions الخاصة بالوجهة هذا الـ URL عبر `url.search`.
>
> ولهذا نتيجتان تستحقان الانتباه:
>
> - القيمة _النسبية_ (relative) في `action` تستبدل سلسلة الاستعلام كلها كـ side effect لطريقة حلّ الـ URL — فالقيمة `action="?/delete"` في الصفحة `/items?page=2` تُحَلّ إلى `/items?/delete`، فيُسقط الإرسال المحسَّن والأصلي كلاهما `page=2`. اكتب `action="?page=2&/delete"` للحفاظ عليه.
> - بدون JavaScript لا يستطيع المتصفح حذف أي شيء، فيتركك الإرسال غير المحسَّن عند الـ URL الخام للـ action (`/login?/do-login`). وإعادة تحميل هذا الـ URL هي طلب `GET` عادي لا يعيد تشغيل الـ action ويعرض الصفحة بصورة طبيعية، فالفرق شكلي فقط — لكن الـ load function قد يرى قيمة مختلفة لـ `url.search` بحسب توفر JavaScript.

إذا كنت لا تريد أن يؤدي الإرسال إلى صفحة أخرى إلى التنقّل — وهي حاجة شائعة في عناصر تسجيل الدخول أو الاشتراك في النشرة البريدية الموجودة في الـ layout والتي ترسل إلى action في صفحة أخرى — فمرّر `navigate: false` إلى `update`، فتحصل على السلوك نفسه الذي كان في SvelteKit 2:

```svelte
<form
	method="POST"
	action="/other/page?/subscribe"
	{@attach enhance(() => async ({ update }) => {
		await update({ navigate: false });
	})}
>
```

تُطبَّق النتيجة على الصفحة التي أنت فيها: يُحدَّث `form` و`page.form` و`page.status`، وتعرض نتائج الخطأ أقرب `+error` boundary للـ route الحالي.

### تخصيص enhance [#Customising-enhance]

لتخصيص السلوك يمكنك تمرير `SubmitFunction` تعمل قبل إرسال النموذج (form) مباشرةً، وتُرجع (اختياريًا) callback يعمل مع `ActionResult`.

```svelte
<form
	method="POST"
	{@attach enhance(({ formElement, formData, action, cancel, submitter }) => {
		// `formElement` is this `<form>` element
		// `formData` is its `FormData` object that's about to be submitted
		// `action` is the URL to which the form is posted
		// calling `cancel()` will prevent the submission
		// `submitter` is the `HTMLElement` that caused the form to be submitted

		return async ({ result, update }) => {
			// `result` is an `ActionResult` object
			// `update` is a function which triggers the default logic that would be triggered if this callback wasn't set
		};
	})}
>
```

يمكنك استخدام هاتين الدالتين (function) لإظهار مؤشرات التحميل وإخفائها، وما إلى ذلك.

إذا أرجعت callback فإنك تتجاوز السلوك الافتراضي بعد الإرسال. ولاستعادته استدعِ `update`، وهي تقبل المعاملات `navigate` و`refreshAll` و`reset`، أو استخدم `applyAction` مع النتيجة:

```svelte
/// file: src/routes/login/+page.svelte
<script>
	import { enhance, +++applyAction+++ } from '$app/forms';

	/** @type {import('./$types').PageProps} */
	let { form } = $props();
</script>

<form
	method="POST"
	{@attach enhance(({ formElement, formData, action, cancel }) => {
		return async ({ result }) => {
			// `result` is an `ActionResult` object
+++			if (result.type === 'redirect') {
				goto(result.location);
			} else {
				await applyAction(result);
			}+++
		};
	})}
>
```

> [!NOTE] تقبل `update` هذه الخيارات:
>
> - `reset: false` إذا كنت لا تريد إعادة ضبط قيم `<form>` بعد الإرسال الناجح
> - `refreshAll` يتحكم في تحديث كل البيانات بعد الإرسال. قيمته الافتراضية `true` للنتائج الناجحة و`false` للفاشلة. وحين ينتقل الإرسال إلى صفحة أخرى، فإن ضبطه على `false` _لا_ يمنع تشغيل الـ load functions الخاصة بالوجهة نفسها — بل يسمح فقط بإعادة استخدام بيانات الـ layout المشتركة. أما `invalidateAll` فهو اسم بديل (alias) مهمل (deprecated) لـ `refreshAll`
> - `navigate: false` يطبّق على الصفحة الحالية أي نتيجة ليست إعادة توجيه بدلًا من الانتقال إلى `result.location`. أما إعادة التوجيه فتُتّبع دائمًا

يعتمد سلوك `applyAction(result)` على قيمة `result.type`:

- `success` و`failure` — يعيّن `page.status` إلى `result.status`، ويحدّث `form` و`page.form` إلى `result.data`
- `redirect` — يستدعي `goto(result.location, { refreshAll: true })`
- `error` — يعرض أقرب `+error` boundary للـ route الحالي مع `result.error`

في جميع الحالات [يُعاد ضبط التركيز](accessibility#Focus-management). ولا ينتقل `applyAction` إلى `location` في نتيجة لا تتضمن إعادة توجيه، ولا يحدّث البيانات. استخدم `update` للحصول على السلوك المحسَّن الافتراضي كاملًا، بما في ذلك نقل بيانات النموذج وحالته إلى صفحة أخرى عند الانتقال. وعند تنفيذ التحسين يدويًا، افحص `result.location` واستخدم [`goto`]($app-navigation#goto) أو [`refreshAll`]($app-navigation#refreshAll) بحسب الحاجة.

### مستمع حدث مخصص [#Custom-event-listener]

يمكننا أيضًا تنفيذ الـ progressive enhancement بأنفسنا، دون `enhance`، بمستمع حدث (event listener) عادي على `<form>`:

```svelte
<!--- file: src/routes/login/+page.svelte --->
<script>
	import { refreshAll, goto } from '$app/navigation';
	import { applyAction, deserialize } from '$app/forms';

	/** @type {import('./$types').PageProps} */
	let { form } = $props();

	/** @param {SubmitEvent & { currentTarget: EventTarget & HTMLFormElement}} event */
	async function handleSubmit(event) {
		event.preventDefault();
		const data = new FormData(event.currentTarget, event.submitter);

		const response = await fetch(event.currentTarget.action, {
			method: 'POST',
			body: data
		});

		/** @type {import('$app/forms').ActionResult} */
		const result = deserialize(await response.text());

		if (result.type !== 'redirect' && result.location !== undefined) {
			if (result.location === location.pathname + location.search) {
				if (result.type === 'success') await refreshAll();
			} else {
				await goto(result.location, { refreshAll: result.type === 'success' });
			}
		}

		await applyAction(result);
	}
</script>

<form method="POST" onsubmit={handleSubmit}>
	<!-- content -->
</form>
```

لاحظ أن عليك عمل `deserialize` للاستجابة (response) قبل معالجتها، باستخدام الدالة (function) المقابلة من `$app/forms`. فالدالة `JSON.parse()` لا تكفي، لأن الـ form actions — مثل الـ load functions — تدعم أيضًا إرجاع كائنات (object) `Date` و`BigInt`.

إذا كان لديك ملف `+server.js` بجانب `+page.server.js`، فستُوجَّه طلبات (request) `fetch` إليه افتراضيًا. ولإرسال `POST` إلى action في `+page.server.js` بدلًا من ذلك، استخدم الـ header المخصص `x-sveltekit-action`:

```js
// @errors: 2532 2304
const response = await fetch(this.action, {
	method: 'POST',
	body: data,
+++	headers: {
		'x-sveltekit-action': 'true'
	}+++
});
```

## بدائل [#Alternatives]

الـ form actions هي الطريقة المفضلة لإرسال البيانات إلى الخادم، لأنه يمكن تحسينها تدريجيًا، لكن يمكنك أيضًا استخدام ملفات [`+server.js`](routing#server) لكشف (مثلًا) API بصيغة JSON. وإليك كيف قد يبدو هذا التفاعل:

```svelte
<!--- file: src/routes/send-message/+page.svelte --->
<script>
	function rerun() {
		fetch('/api/ci', {
			method: 'POST'
		});
	}
</script>

<button onclick={rerun}>Rerun CI</button>
```

```js
// @errors: 2355 1360 2322
/// file: src/routes/api/ci/+server.js
/** @type {import('./$types').RequestHandler} */
export function POST() {
	// do something
}
```

## طريقة GET مقابل POST [#GET-vs-POST]

كما رأينا، لاستدعاء form action يجب استخدام `method="POST"`.

بعض النماذج (form) لا تحتاج إلى إرسال بيانات إلى الخادم بـ `POST` — مثل حقول البحث. عندئذٍ يمكنك استخدام `method="GET"` (أو عدم كتابة `method` أصلًا، فهما سواء)، وسيعاملها SvelteKit معاملة العناصر `<a>`، فيستخدم الـ router على جهة العميل بدلًا من التنقّل الكامل بين الصفحات:

```html
<form action="/search">
	<label>
		Search
		<input name="q">
	</label>
</form>
```

إرسال هذا النموذج سينقل إلى `/search?q=...` ويستدعي الـ load function دون أن يستدعي أي action. وكما في العناصر `<a>`، يمكنك ضبط السمات (attribute) [`data-sveltekit-reload`](link-options#data-sveltekit-reload) و[`data-sveltekit-replacestate`](link-options#data-sveltekit-replacestate) و[`data-sveltekit-reset`](link-options#data-sveltekit-reset) على `<form>` للتحكم في سلوك الـ router.

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: النماذج](/tutorial/kit/the-form-element)
