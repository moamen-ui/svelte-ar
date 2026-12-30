---
title: await
---

منذ Svelte 5.36، يمكنك استخدام الكلمة المفتاحية (keyword) `await` داخل الـ components في ثلاثة أماكن لم تكن متاحة من قبل:

- في المستوى الأعلى من `<script>` الخاص بالـ component
- داخل تصريحات `$derived(...)`
- داخل الـ markup

هذه الميزة تجريبية (experimental) حاليًا، ولا بد أن تفعّلها صراحةً بإضافة الخيار `experimental.async` في المكان الذي [تضبط](/docs/kit/configuration) فيه Svelte، وهو عادةً `svelte.config.js`:

```js
/// file: svelte.config.js
export default {
	compilerOptions: {
		experimental: {
			async: true
		}
	}
};
```

سيُزال هذا الخيار التجريبي في Svelte 6.

## التحديثات المتزامنة [#Synchronized-updates]

عندما يعتمد تعبير `await` على قطعة معينة من الحالة (state)، لا تنعكس التغييرات في تلك الحالة على واجهة المستخدم إلا بعد اكتمال العمل غير المتزامن (asynchronous)، حتى لا تُترك واجهة المستخدم في حالة غير متسقة. بعبارة أخرى، في مثال كهذا...

<!-- codeblock:start {"title":"Synchronized updates"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let a = $state(1);
	let b = $state(2);

	async function add(a, b) {
		await new Promise((f) => setTimeout(f, 500)); // artificial delay
		return a + b;
	}
</script>

<input type="number" bind:value={a}>
<input type="number" bind:value={b}>

<p>{a} + {b} = {await add(a, b)}</p>
```
<!-- codeblock:end -->

...إذا زدت قيمة `a`، فلن يُحدَّث محتوى `<p>` فورًا ليصبح هكذا —

```html
<p>2 + 2 = 3</p>
```

— بل سيُحدَّث النص إلى `2 + 2 = 4` عندما تكتمل `add(a, b)`.

يمكن أن تتداخل التحديثات، فيظهر تحديث سريع في واجهة المستخدم بينما لا يزال تحديث بطيء سابق قيد التنفيذ.

## التزامن في التنفيذ [#Concurrency]

ينفّذ Svelte أكبر قدر ممكن من العمل غير المتزامن (asynchronous) بالتوازي (parallel). فمثلًا، إذا كان في الـ markup لديك تعبيرا `await`...

```svelte
<p>{await one(x)}</p>
<p>{await two(y)}</p>
```

...فستعمل الدالتان (function) معًا في الوقت نفسه لأنهما تعبيران مستقلان، رغم أنهما متتاليان _في الشكل_.

لا ينطبق هذا على تعبيرات `await` المتتالية داخل `<script>` أو داخل الدوال غير المتزامنة (async functions)؛ فهذه تعمل مثل أي شيفرة JavaScript غير متزامنة أخرى. ويُستثنى من ذلك تعبيرات `$derived` المستقلة، إذ تُحدَّث كل منها باستقلال، مع أنها تعمل بالتتابع عند إنشائها أول مرة:

```js
/** @param {number} x */
async function one(x) { return x; }
/** @param {number} y */
async function two(y) { return y; }
let x = $state(1);
let y = $state(2);
// ---cut---
// `b` will not be created until `a` has resolved,
// but once created they will update independently
// even if `x` and `y` update simultaneously
let a = $derived(await one(x));
let b = $derived(await two(y));
```

> [!NOTE] إذا كتبت شيفرة كهذه، فتوقّع أن يعرض عليك Svelte التحذير [`await_waterfall`](runtime-warnings#Client-warnings-await_waterfall)

## الإشارة إلى حالات التحميل [#Indicating-loading-states]

لعرض واجهة نائبة (placeholder)، يمكنك لفّ المحتوى داخل `<svelte:boundary>` مع snippet مسمّى [`pending`](svelte-boundary#Properties-pending). يظهر هذا الـ snippet عند إنشاء الـ boundary أول مرة، ولا يظهر في التحديثات اللاحقة، فهذه تُنسَّق على مستوى التطبيق كله.

بعد أن يكتمل محتوى الـ boundary لأول مرة ويحلّ محل الـ snippet المسمّى `pending`، يمكنك رصد أي عمل غير متزامن (asynchronous) لاحق باستخدام [`$effect.pending()`]($effect#$effect.pending). وهذا ما تستخدمه، مثلًا، لعرض مؤشر دوّار بعبارة «نتحقق من مدخلاتك بشكل غير متزامن» بجانب حقل في نموذج (form).

ويمكنك أيضًا استخدام [`settled()`](svelte#settled) للحصول على promise يكتمل عندما ينتهي التحديث الحالي:

```js
let color = 'red';
let answer = -1;
let updating = false;
// ---cut---
import { tick, settled } from 'svelte';

async function onclick() {
	updating = true;

	// without this, the change to `updating` will be
	// grouped with the other changes, meaning it
	// won't be reflected in the UI
	await tick();

	color = 'octarine';
	answer = 42;

	await settled();

	// any updates affected by `color` or `answer`
	// have now been applied
	updating = false;
}
```

## معالجة الأخطاء [#Error-handling]

تنتقل الأخطاء الصادرة من تعبيرات `await` صعودًا إلى أقرب [error boundary](svelte-boundary).

## الـ server-side rendering [#Server-side-rendering]

يدعم Svelte الـ SSR غير المتزامن (asynchronous) عبر الـ API المسمّى `render(...)`. ولاستخدامه، يكفي أن تنتظر القيمة المُرجَعة بـ `await`:

```js
/// file: server.js
import { render } from 'svelte/server';
import App from './App.svelte';

const { head, body } = +++await+++ render(App);
```

> [!NOTE] إذا كنت تستخدم إطار عمل (framework) مثل SvelteKit، فهو ينفّذ هذه الخطوة نيابةً عنك.

إذا صادف Svelte أثناء الـ SSR عنصر `<svelte:boundary>` معه snippet مسمّى `pending`، فسيعرض هذا الـ snippet ويتجاهل بقية المحتوى. أما كل تعبيرات `await` الواقعة خارج الـ boundaries التي لها `pending` snippets، فستكتمل ويُعرض محتواها قبل أن تُرجع `await render(...)` نتيجتها.

> [!NOTE] نخطط مستقبلًا لإضافة تنفيذ يعتمد الـ streaming، يعرض المحتوى في الخلفية.

## الـ forking [#Forking]

يتيح الـ API المسمّى [`fork(...)`](svelte#fork)، الذي أُضيف في 5.42، تشغيل تعبيرات `await` التي _تتوقع_ حدوثها في القريب العاجل. والغرض الأساسي منه أن تستخدمه أطر العمل (framework) مثل SvelteKit لتنفيذ الـ preloading عندما يُظهر المستخدمون، مثلًا، نيتهم في الانتقال إلى صفحة أخرى.

```svelte
<script>
	import { fork } from 'svelte';
	import Menu from './Menu.svelte';

	let open = $state(false);

	/** @type {import('svelte').Fork | null} */
	let pending = null;

	function preload() {
		pending ??= fork(() => {
			open = true;
		});
	}

	function discard() {
		pending?.discard();
		pending = null;
	}
</script>

<button
	onfocusin={preload}
	onfocusout={discard}
	onpointerenter={preload}
	onpointerleave={discard}
	onclick={() => {
		pending?.commit();
		pending = null;

		// in case `pending` didn't exist
		// (if it did, this is a no-op)
		open = true;
	}}
>open menu</button>

{#if open}
	<!-- any async work inside this component will start
	     as soon as the fork is created -->
	<Menu onclose={() => open = false} />
{/if}
```

## تنبيهات [#Caveats]

لأن هذه ميزة تجريبية (experimental)، فقد تتغير تفاصيل معالجة `await` (والـ APIs المرتبطة بها مثل `$effect.pending()`) بتغييرات كاسرة (breaking change) خارج إصدار major وفق semver، مع أننا نعتزم إبقاء هذه التغييرات في أدنى حد ممكن.

## التغييرات الكاسرة [#Breaking-changes]

تعمل الـ effects بترتيب مختلف قليلًا عندما تكون قيمة الخيار `experimental.async` هي `true`. فتحديدًا، تعمل الـ effects الخاصة بالكتل (block) مثل `{#if ...}` و`{#each ...}` الآن قبل `$effect.pre` أو `beforeUpdate` في الـ component نفسه، وهذا يعني أنه في [حالات نادرة جدًا](/playground/untitled?#H4sIAAAAAAAAE22R3VLDIBCFX2WLvUhnTHsf0zre-Q7WmfwtFV2BgU1rJ5N3F0jaOuoVcPbw7VkYhK4_URTiGYkMnIyjDjLsFGO3EvdCKkIvipdB8NlGXxSCPt96snbtj0gctab2-J_eGs2oOWBE6VunLO_2es-EDKZ5x5ZhC0vPNWM2gHXGouNzAex6hHH1cPHil_Lsb95YT9VQX6KUAbS2DrNsBdsdDFHe8_XSYjH1SrhELTe3MLpsemajweiWVPuxHSbKNd-8eQTdE0EBf4OOaSg2hwNhhE_ABB_ulJzjj9FULvIcqgm5vnAqUB7wWFMfhuugQWkcAr8hVD-mq8D12kOep24J_IszToOXdveGDsuNnZwbJUNlXsKnhJdhUcTo42s41YpOSneikDV5HL8BktM6yRcCAAA=) يمكن تحديث كتلة يُفترض ألا تعود موجودة، لكن ذلك لا يحدث إلا إذا حدّثت الحالة (state) داخل effect، [وهو أمر ينبغي لك تجنبه]($effect#When-not-to-use-$effect).
