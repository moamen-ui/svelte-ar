---
title: "دليل الـ migration إلى Svelte 5"
---

يأتي الإصدار 5 بصياغة (syntax) ونظام reactivity أُعيد بناؤهما بالكامل. قد يبدو مختلفًا في البداية، لكنك ستلاحظ سريعًا كثيرًا من أوجه الشبه. يشرح هذا الدليل التغييرات بالتفصيل ويوضّح كيف ترقّي مشروعك، ونذكر معه أيضًا _لماذا_ أجرينا هذه التغييرات.

لست مضطرًا إلى الانتقال إلى الصياغة الجديدة فورًا — فما زال Svelte 5 يدعم صياغة Svelte 4 القديمة، ويمكنك الجمع بين الـ components التي تستخدم الصياغة الجديدة وتلك التي تستخدم القديمة والعكس. نتوقع أن يتمكن كثيرون من الترقية بتغيير بضعة أسطر فقط في البداية. وهناك أيضًا [migration script](#Migration-script) يساعدك على تنفيذ كثير من هذه الخطوات تلقائيًا.

## تغييرات صياغة الـ reactivity [#Reactivity-syntax-changes]

في قلب Svelte 5 يوجد الـ runes API الجديد. الـ runes في جوهرها تعليمات للمصرّف (compiler) تخبر Svelte بما هو تفاعلي. ومن حيث الصياغة، الـ runes دوال (function) تبدأ بعلامة الدولار.

### let → $state

في Svelte 4 كان تصريح `let` على المستوى الأعلى من الـ component تفاعليًا ضمنيًا. أما في Svelte 5 فالأمور أكثر وضوحًا: يكون المتغير (variable) تفاعليًا حين يُنشأ بالـ rune المسمّى `$state`. لننقل العدّاد إلى الـ runes mode بلفّه في `$state`:

```svelte
<script>
	let count = +++$state(0)+++;
</script>
```

لا شيء آخر يتغير. فـ `count` ما زال الرقم نفسه، وتقرؤه وتكتب إليه مباشرةً، دون wrapper مثل `.value` أو `getCount()`.

> [!DETAILS] لماذا أجرينا هذا التغيير
> كان كون `let` تفاعليًا ضمنيًا على المستوى الأعلى يعمل جيدًا، لكنه جعل الـ reactivity محصورًا في ذلك المستوى — فأي تصريح `let` في مكان آخر لم يكن تفاعليًا. وهذا أجبرك على اللجوء إلى الـ stores عند نقل الشيفرة خارج المستوى الأعلى من الـ components لإعادة استخدامها. أي أنك اضطررت إلى تعلّم نموذج reactivity منفصل تمامًا، وغالبًا لم تكن النتيجة مريحة في التعامل. ولأن الـ reactivity أصبح أوضح في Svelte 5، يمكنك الاستمرار في استخدام الـ API نفسه خارج المستوى الأعلى من الـ components. انتقل إلى [الدليل التفاعلي](/tutorial) لمعرفة المزيد.

### $: → $derived/$effect

في Svelte 4 كان يمكن استخدام عبارة (statement) `$:` على المستوى الأعلى من الـ component للتصريح عن اشتقاق (derivation)، أي حالة (state) تُعرَّف بالكامل من حساب يعتمد على حالة أخرى. أما في Svelte 5 فيتحقق ذلك بالـ rune المسمّى `$derived`:

```svelte
<script>
	let count = $state(0);
	---$:--- +++const+++ double = +++$derived(count * 2)+++;
</script>
```

كما هو الحال مع `$state`، لا شيء آخر يتغير. فـ `double` ما زال الرقم نفسه، وتقرؤه مباشرةً دون wrapper مثل `.value` أو `getDouble()`.

كان يمكن أيضًا استخدام عبارة `$:` لإنشاء side effects. أما في Svelte 5 فيتحقق ذلك بالـ rune المسمّى `$effect`:

```svelte
<script>
	let count = $state(0);

	---$:---+++$effect(() =>+++ {
		if (count > 5) {
			alert('Count is too high!');
		}
	}+++);+++
</script>
```

لاحظ أن [توقيت عمل `$effect` يختلف]($effect#Understanding-dependencies) عن توقيت عمل `$:`.

> [!DETAILS] لماذا أجرينا هذا التغيير
> كانت `$:` اختصارًا رائعًا وسهل البدء: كان بإمكانك وضع `$:` أمام معظم الشيفرة فتعمل بطريقة ما. لكن هذه البديهية نفسها صارت هي عيبه كلما تعقّدت شيفرتك، لأن فهمها والاستدلال عليها لم يكن سهلًا. هل قصدت الشيفرة إنشاء اشتقاق أم side effect؟ مع `$derived` و`$effect` عليك اتخاذ قرار مسبق أكبر قليلًا (تنبيه: في 90% من الحالات تريد `$derived`)، لكن نفسك في المستقبل وزملاءك في الفريق سيجدون الأمر أسهل.
>
> وكانت هناك أيضًا أمور يجب الانتباه لها يصعب اكتشافها:
>
> - كانت `$:` تُحدَّث مباشرةً قبل العرض فقط، أي أنك قد تقرأ قيمًا قديمة بين عمليات إعادة العرض
> - كانت `$:` تعمل مرة واحدة فقط في كل tick، أي أن العبارات قد تعمل أقل مما تتوقع
> - كانت الـ dependencies في `$:` تُحدَّد بالتحليل الثابت (static analysis) لها. وهذا ينجح في معظم الحالات، لكنه قد ينكسر بطرق خفية عند إعادة هيكلة الشيفرة (refactoring)، كأن تنتقل الـ dependencies إلى دالة (function) فلا تعود ظاهرة
> - كانت عبارات `$:` تُرتَّب أيضًا بالتحليل الثابت للـ dependencies. وفي بعض الحالات قد يحدث تعادل فيكون الترتيب خاطئًا، فتحتاج إلى تدخّل يدوي. وقد ينكسر الترتيب كذلك عند إعادة هيكلة الشيفرة حين لا تعود بعض الـ dependencies ظاهرة.
>
> وأخيرًا، لم تكن صديقة لـ TypeScript (اضطرت أدوات المحرر لدينا إلى حيل كثيرة لجعلها صالحة في TypeScript)، وكان ذلك عائقًا أمام جعل نموذج الـ reactivity في Svelte شاملًا حقًا.
>
> يعالج `$derived` و`$effect` هذه المشكلات كلها لأنهما:
>
> - يُرجعان دائمًا أحدث قيمة
> - يعملان بالقدر اللازم ليستقر كل شيء
> - يحدّدان الـ dependencies وقت التشغيل (runtime)، فلا تتأثران بإعادة الهيكلة
> - ينفّذان الـ dependencies حسب الحاجة، فلا تتأثران بمشكلات الترتيب
> - صديقان لـ TypeScript

### export let → $props

في Svelte 4 كانت خصائص (property) الـ component تُعلَن بـ `export let`، وكل خاصية في تصريح مستقل. أما في Svelte 5 فتُعلَن كل الخصائص عبر الـ rune المسمّى `$props` بالتفكيك (destructuring):

```svelte
<script>
	---export let optional = 'unset';---
	---export let required;---
	+++let { optional = 'unset', required } = $props();+++
</script>
```

هناك حالات عدة يصبح فيها التصريح عن الخصائص أقل مباشرةً من بضعة تصريحات `export let`:

- تريد إعادة تسمية الخاصية، مثلًا لأن اسمها معرّف محجوز (مثل `class`)
- لا تعرف مسبقًا ما الخصائص الأخرى المتوقعة
- تريد تمرير كل الخصائص إلى component آخر

وكانت هذه الحالات كلها تحتاج إلى صياغة (syntax) خاصة في Svelte 4:

- إعادة التسمية: `export { klass as class}`
- الخصائص الأخرى: `$$restProps`
- كل الخصائص: `$$props`

أما في Svelte 5 فيجعل الـ rune المسمّى `$props` ذلك مباشرًا دون أي صياغة إضافية خاصة بـ Svelte:

- إعادة التسمية: استخدم إعادة تسمية الخصائص `let { class: klass } = $props();`
- الخصائص الأخرى: استخدم الـ spread `let { foo, bar, ...rest } = $props();`
- كل الخصائص: لا تفكّك `let props = $props();`

```svelte
<script>
	---let klass = '';---
	---export { klass as class};---
	+++let { class: klass, ...rest } = $props();+++
</script>
<button class={klass} {...---$$restProps---+++rest+++}>click me</button>
```

> [!DETAILS] لماذا أجرينا هذا التغيير
> كان `export let` من أكثر قرارات الـ API إثارةً للجدل، وكثر النقاش حول ما إذا كان عليك أن تفكّر في الخاصية على أنها `export`ed أو `import`ed. أما `$props` فلا يعاني هذه المشكلة. وهو متسق كذلك مع بقية الـ runes، والفكرة العامة تختصر في أن «كل ما هو خاص بالـ reactivity في Svelte هو rune».
>
> وكانت هناك أيضًا قيود كثيرة حول `export let` تطلّبت API إضافيًا كما رأيت أعلاه. أما `$props` فيجمع هذا كله في مفهوم واحد يعتمد بقوة على صياغة التفكيك العادية في JavaScript.

## تغييرات الأحداث [#Event-changes]

خضعت معالجات الأحداث (event handler) لتجديد في Svelte 5. ففي Svelte 4 نستخدم التوجيه (directive) `on:` لإرفاق مستمع (listener) بعنصر (element)، أما في Svelte 5 فهي خصائص (property) كأي خاصية أخرى (أي ببساطة: احذف النقطتين):

```svelte
<script>
	let count = $state(0);
</script>

<button on---:---click={() => count++}>
	clicks: {count}
</button>
```

ولأنها مجرد خصائص، يمكنك استخدام الصيغة المختصرة (shorthand) المعتادة...

```svelte
<script>
	let count = $state(0);

	function onclick() {
		count++;
	}
</script>

<button {onclick}>
	clicks: {count}
</button>
```

...مع أنه من الأفضل عادةً، عند استخدام دالة (function) معالجة مسمّاة، أن تختار لها اسمًا أكثر وصفًا.

### أحداث الـ component [#Component-events]

في Svelte 4 كان بإمكان الـ components أن تعمل dispatch لأحداث (event) بإنشاء dispatcher عبر `createEventDispatcher`.

هذه الدالة مهملة (deprecated) في Svelte 5. وبدلًا منها ينبغي أن تقبل الـ components _callback props_ — أي أن تمرّر دوالًا (function) كخصائص (property) إلى هذه الـ components:

```svelte
<!--- file: App.svelte --->
<script>
	import Pump from './Pump.svelte';

	let size = $state(15);
	let burst = $state(false);

	function reset() {
		size = 15;
		burst = false;
	}
</script>

<Pump
	---on:---inflate={(power) => {
		size += power---.detail---;
		if (size > 75) burst = true;
	}}
	---on:---deflate={(power) => {
		if (size > 0) size -= power---.detail---;
	}}
/>

{#if burst}
	<button onclick={reset}>new balloon</button>
	<span class="boom">💥</span>
{:else}
	<span class="balloon" style="scale: {0.01 * size}">
		🎈
	</span>
{/if}
```

```svelte
<!--- file: Pump.svelte --->
<script>
	---import { createEventDispatcher } from 'svelte';---
	---const dispatch = createEventDispatcher();---

	+++let { inflate, deflate } = $props();+++
	let power = $state(5);
</script>

<button onclick={() => ---dispatch('inflate', power)---+++inflate(power)+++}>
	inflate
</button>
<button onclick={() => ---dispatch('deflate', power)---+++deflate(power)+++}>
	deflate
</button>
<button onclick={() => power--}>-</button>
Pump power: {power}
<button onclick={() => power++}>+</button>
```

### الـ bubbling للأحداث [#Bubbling-events]

بدلًا من كتابة `<button on:click>` لـ«إعادة توجيه» الحدث (event) من العنصر (element) إلى الـ component، ينبغي أن يقبل الـ component callback prop باسم `onclick`:

```svelte
<script>
	+++let { onclick } = $props();+++
</script>

<button ---on:click--- +++{onclick}+++>
	click me
</button>
```

لاحظ أن هذا يعني أيضًا أنه يمكنك عمل spread لمعالجات الأحداث على العنصر مع بقية الـ props، بدلًا من إعادة توجيه كل حدث على حدة بشكل مرهق:

```svelte
<script>
	let props = $props();
</script>

<button ---{...$$props} on:click on:keydown on:all_the_other_stuff--- +++{...props}+++>
	click me
</button>
```

### معدِّلات الأحداث [#Event-modifiers]

في Svelte 4 يمكنك إضافة معدِّلات الأحداث (event modifier) إلى المعالجات:

```svelte
<button on:click|once|preventDefault={handler}>...</button>
```

المعدِّلات خاصة بـ `on:` ولذلك لا تعمل مع معالجات الأحداث الحديثة. والأفضل إضافة أمور مثل `event.preventDefault()` داخل المعالج نفسه، لأن المنطق كله يصبح في مكان واحد بدلًا من أن يتوزع بين المعالج والمعدِّلات.

ولأن معالجات الأحداث مجرد دوال، يمكنك إنشاء wrappers خاصة بك عند الحاجة:

```svelte
<script>
	function once(fn) {
		return function (event) {
			if (fn) fn.call(this, event);
			fn = null;
		};
	}

	function preventDefault(fn) {
		return function (event) {
			event.preventDefault();
			fn.call(this, event);
		};
	}
</script>

<button onclick={once(preventDefault(handler))}>...</button>
```

أما `self`، فقارن `event.target` بـ `event.currentTarget`. يسجّل هذا المعالج النقرات على الزر نفسه:

```svelte
<button onclick={(event) => {
	if (event.target === event.currentTarget) {
		console.log('clicked the button');
	}
}}>
	Click <span>this</span> button
</button>
```

هناك ثلاثة معدِّلات — `capture` و`passive` و`nonpassive` — لا يمكن التعبير عنها كدوال (function) wrapper، لأنها يجب أن تُطبَّق عند ربط المعالج لا عند تشغيله.

بالنسبة لـ `capture`، نضيف المعدِّل إلى اسم الحدث:

```svelte
<button onclickcapture={...}>...</button>
```

أما تغيير الخيار [`passive`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#using_passive_listeners) في معالج الحدث فليس أمرًا يُفعل باستخفاف. وإذا كانت لديك حالة استخدام له — وغالبًا ليست لديك! — فستحتاج إلى استخدام attachment لتطبيق المعالج بنفسك عبر [`on`](svelte-events#on) (أرجِع دالة التنظيف من `on` ليزيل Svelte المستمع عند destroy الـ attachment):

```svelte
<script>
	import { on } from 'svelte/events';

	/** @param {HTMLElement} node */
	function listenForWheel(node) {
		return on(node, 'wheel', (event) => console.log(event.deltaY), { passive: true });
	}
</script>

<div {@attach listenForWheel}>Scroll here</div>
```

### معالجات متعددة للحدث [#Multiple-event-handlers]

في Svelte 4 كان هذا ممكنًا:

```svelte
<button on:click={one} on:click={two}>...</button>
```

لا يُسمح بتكرار السمات (attribute) أو الخصائص (property) على العناصر (element) — وهذا يشمل الآن معالجات الأحداث (event). افعل هذا بدلًا من ذلك:

```svelte
<button
	onclick={(e) => {
		one(e);
		two(e);
	}}
>
	...
</button>
```

وعند عمل spread للـ props، يجب أن تأتي معالجات الأحداث المحلية _بعد_ الـ spread، وإلا فقد تُستبدل:

```svelte
<button
	{...props}
	onclick={(e) => {
		doStuff(e);
		props.onclick?.(e);
	}}
>
	...
</button>
```

> [!DETAILS] لماذا أجرينا هذا التغيير
> كان `createEventDispatcher` دائمًا يحتاج إلى قدر من الشيفرة المتكررة (boilerplate):
>
> - استيراد الدالة (function)
> - استدعاء الدالة للحصول على دالة dispatch
> - استدعاء دالة dispatch تلك بنص وربما ببيانات إضافية (payload)
> - استرجاع الـ payload في الطرف الآخر عبر الخاصية `.detail`، لأن الحدث نفسه كان دائمًا `CustomEvent`
>
> كان استخدام callback props في الـ components ممكنًا دائمًا، لكن بما أنك كنت مضطرًا إلى الاستماع لأحداث الـ DOM بـ `on:`، بدا استخدام `createEventDispatcher` لأحداث الـ components منطقيًا للاتساق في الصياغة. أما الآن، وقد صار لدينا سمات الأحداث (`onclick`)، فقد انعكس الوضع: صارت callback props هي الخيار الأكثر منطقية.
>
> ويمكن القول إن حذف معدِّلات الأحداث من التغييرات التي تبدو خطوة إلى الوراء لمن أحبّوا الصياغة المختصرة للمعدِّلات. ولأنها لا تُستخدم كثيرًا، قايضنا مساحة أصغر للـ API بوضوح أكبر. كما كانت المعدِّلات غير متسقة، لأن معظمها كان قابلًا للاستخدام على عناصر الـ DOM فقط.
>
> ولم يعد ممكنًا كذلك وجود مستمعين متعددين للحدث نفسه، لكنه كان نمطًا سيئًا (anti-pattern) على أي حال لأنه يضر بالقراءة: إن كان هناك كثير من السمات يصعب ملاحظة وجود معالجين ما لم يكونا متجاورين. كما يوحي بأن المعالجين مستقلان، بينما في الواقع قد يمنع شيء مثل `event.stopImmediatePropagation()` داخل `one` استدعاء `two`.
>
> بإهمال `createEventDispatcher` والتوجيه `on:` لصالح callback props وخصائص العناصر العادية، نحقق ما يلي:
>
> - نخفّض منحنى التعلّم في Svelte
> - نزيل الشيفرة المتكررة، خصوصًا حول `createEventDispatcher`
> - نزيل العبء الإضافي (overhead) لإنشاء كائنات `CustomEvent` لأحداث قد لا يستمع إليها أحد أصلًا
> - نضيف إمكانية عمل spread لمعالجات الأحداث
> - نضيف إمكانية معرفة أي معالجات أحداث مُرِّرت إلى الـ component
> - نضيف إمكانية التعبير عن كون معالج حدث معيّن مطلوبًا أو اختياريًا
> - نزيد أمان الأنواع (type safety) (كان من المستحيل عمليًا في السابق أن يضمن Svelte أن الـ component لا يعمل dispatch لحدث بعينه)

## الـ snippets بدلًا من الـ slots [#Snippets-instead-of-slots]

في Svelte 4 يمكن تمرير المحتوى إلى الـ components باستخدام الـ slots. يستبدل Svelte 5 بها الـ snippets، وهي أقوى وأكثر مرونة، ولذلك صارت الـ slots مهملة (deprecated) في Svelte 5.

لكنها ما زالت تعمل، ويمكنك تمرير snippets إلى component يستخدم slots:

```svelte
<!--- file: Child.svelte --->
<slot />
<hr />
<slot name="foo" message="hello" />
```

```svelte
<!--- file: Parent.svelte --->
<script>
	import Child from './Child.svelte';
</script>

<Child>
	default child content

	{#snippet foo({ message })}
		message from child: {message}
	{/snippet}
</Child>
```

(العكس غير صحيح — لا يمكنك تمرير محتوى slotted إلى component يستخدم الوسوم [`{@render ...}`](/docs/svelte/@render).)

عند استخدام الـ custom elements ما زال عليك استخدام `<slot />` كما في السابق. وفي إصدار مستقبلي، حين يزيل Svelte نسخته الداخلية من الـ slots، سيترك هذه الـ slots كما هي، أي سيُخرج وسم DOM عاديًا بدلًا من تحويله.

### المحتوى الافتراضي [#Default-content]

في Svelte 4 كانت أسهل طريقة لتمرير جزء من واجهة المستخدم إلى الـ component الابن هي `<slot />`. أما في Svelte 5 فيتم ذلك باستخدام الـ prop المسمّى `children`، ثم يُعرض بـ `{@render children()}`:

```svelte
<script>
	+++let { children } = $props();+++
</script>

---<slot />---
+++{@render children?.()}+++
```

### عدة أماكن للمحتوى [#Multiple-content-placeholders]

إذا أردت عدة أماكن لواجهة المستخدم فكان عليك استخدام named slots. أما في Svelte 5 فاستخدم props، وسمِّها كما تشاء، ثم اعرضها بـ `{@render ...}`:

```svelte
<script>
	+++let { header, main, footer } = $props();+++
</script>

<header>
	---<slot name="header" />---
	+++{@render header()}+++
</header>

<main>
	---<slot name="main" />---
	+++{@render main()}+++
</main>

<footer>
	---<slot name="footer" />---
	+++{@render footer()}+++
</footer>
```

### تمرير البيانات إلى الأعلى [#Passing-data-back-up]

في Svelte 4 كنت تمرّر البيانات إلى `<slot />` ثم تسترجعها بـ `let:` في الـ component الأب. أما في Svelte 5 فتتولى الـ snippets هذه المهمة:

```svelte
<!--- file: App.svelte --->
<script>
	import List from './List.svelte';
</script>

<List items={['one', 'two', 'three']} ---let:item--->
	+++{#snippet item(text)}+++
		<span>{text}</span>
	+++{/snippet}+++
	---<span slot="empty">No items yet</span>---
	+++{#snippet empty()}
		<span>No items yet</span>
	{/snippet}+++
</List>
```

```svelte
<!--- file: List.svelte --->
<script>
	let { items, +++item, empty+++ } = $props();
</script>

{#if items.length}
	<ul>
		{#each items as entry}
			<li>
				---<slot item={entry} />---
				+++{@render item(entry)}+++
			</li>
		{/each}
	</ul>
{:else}
	---<slot name="empty" />---
	+++{@render empty?.()}+++
{/if}
```

> [!DETAILS] لماذا أجرينا هذا التغيير
> كانت الـ slots سهلة البدء، لكن كلما صارت حالة الاستخدام أكثر تقدمًا ازدادت الصياغة تعقيدًا وإرباكًا:
>
> - كانت صياغة `let:` مربكة لكثيرين لأنها _تنشئ_ متغيرًا (variable)، بينما _تستقبل_ كل التوجيهات (directive) الأخرى ذات `:` متغيرًا
> - لم يكن نطاق (scope) المتغير المصرَّح عنه بـ `let:` واضحًا. ففي المثال أعلاه قد يبدو أن بإمكانك استخدام الـ slot prop المسمّى `item` داخل الـ slot المسمّى `empty`، لكن هذا غير صحيح
> - كان لا بد من تطبيق الـ named slots على عنصر (element) عبر السمة `slot`. وأحيانًا لم تكن تريد إنشاء عنصر، فاضطررنا إلى إضافة `<svelte:fragment>`
> - كان يمكن أيضًا تطبيق الـ named slots على component، مما غيّر دلالات الأماكن التي تتوفر فيها توجيهات `let:` (حتى اليوم كثيرًا ما لا نعرف نحن القائمين على المشروع أي الاتجاهين هو الصحيح)
>
> تحل الـ snippets هذه المشكلات كلها بأنها أوضح وأكثر قابلية للقراءة بكثير. وهي في الوقت نفسه أقوى، إذ تتيح لك تعريف أجزاء من واجهة المستخدم يمكنك عرضها في _أي مكان_، لا تمريرها كـ props إلى component فحسب.

## الـ migration script [#Migration-script]

صار لديك الآن فهم جيد لما كان قبل التغيير وما بعده، وكيف ترتبط الصياغة القديمة بالجديدة. ولعلّك لاحظت أيضًا أن كثيرًا من عمليات الـ migration هذه تقنية ومتكررة — وهو عمل لا تريد أن تؤديه يدويًا.

رأينا الرأي نفسه، ولذلك نوفّر migration script ينفّذ معظم عملية الـ migration تلقائيًا. يمكنك ترقية مشروعك باستخدام `npx sv migrate svelte-5`، وسيقوم بما يلي:

- يرفع إصدارات الـ dependencies الأساسية في `package.json`
- ينتقل إلى runes (`let` → `$state` وغيرها)
- ينتقل إلى سمات (attribute) الأحداث (event) لعناصر (element) الـ DOM (`on:click` → `onclick`)
- ينقل إنشاء الـ slots إلى وسوم render (`<slot />` → `{@render children()}`)
- ينقل استخدامات الـ slots إلى snippets (`<div slot="x">...</div>` → `{#snippet x()}<div>...</div>{/snippet}`)
- ينقل عمليات إنشاء الـ components الواضحة (`new Component(...)` → `mount(Component, ...)`)

يمكنك أيضًا نقل component واحد في VS Code عبر الأمر `Migrate Component to Svelte 5 Syntax`، أو في الـ playground عبر الزر `Migrate`.

لا يمكن عمل migration لكل شيء تلقائيًا، وبعض عمليات الـ migration تحتاج إلى تنظيف يدوي بعد ذلك. وتصف الأقسام التالية هذه الحالات بمزيد من التفصيل.

### run

قد ترى أن الـ migration script حوّل بعض عبارات `$:` لديك إلى دالة `run` مستوردة من `svelte/legacy`. يحدث هذا إذا لم يستطع الـ script تحويل العبارة بثقة إلى `$derived` فاعتبرها side effect. وقد يكون هذا في بعض الحالات خاطئًا، والأفضل حينها تغييرها لاستخدام `$derived`. وفي حالات أخرى قد يكون صحيحًا، لكن بما أن عبارات `$:` كانت تعمل على الخادم أيضًا بينما لا يعمل `$effect` هناك، فليس من الآمن تحويلها إليه. لذلك تُستخدم `run` كحل مؤقت. تحاكي `run` معظم خصائص `$:`، فهي تعمل مرة واحدة على الخادم، وتعمل على العميل كـ `$effect.pre` (يعمل `$effect.pre` _قبل_ تطبيق التغييرات على الـ DOM، وغالبًا ستريد استخدام `$effect` بدلًا منه).

```svelte
<script>
	---import { run } from 'svelte/legacy';---
	---run(() => {---
	+++$effect(() => {+++
		// some side effect code
	})
</script>
```

### معدِّلات الأحداث [#Event-modifiers]

لا تنطبق معدِّلات الأحداث (event) على سمات (attribute) الأحداث (فلا يمكنك مثلًا كتابة `onclick|preventDefault={...}`). لذلك، عند تحويل توجيهات (directive) الأحداث إلى سمات أحداث، نحتاج إلى دوال (function) بديلة عن هذه المعدِّلات. تُستورد هذه الدوال من `svelte/legacy`، وينبغي الانتقال بعيدًا عنها لاحقًا واستخدام شيء مثل `event.preventDefault()` مباشرةً.

```svelte
<script>
	---import { preventDefault } from 'svelte/legacy';---
</script>

<button
	onclick={---preventDefault---((event) => {
		+++event.preventDefault();+++
		// ...
	})}
>
	click me
</button>
```

### ما لا يُحوَّل تلقائيًا [#Things-that-are-not-automigrated]

لا يحوّل الـ migration script الدالة `createEventDispatcher`، وعليك تعديل هذه الأجزاء يدويًا. والسبب أن ذلك محفوف بالمخاطر، إذ قد يؤدي إلى كسر الشيفرة عند مستخدمي الـ component، وهو ما لا يستطيع الـ script اكتشافه.

ولا يحوّل الـ script كذلك `beforeUpdate/afterUpdate`، لأن من المستحيل تحديد القصد الفعلي من الشيفرة. وكقاعدة عامة يمكنك غالبًا الجمع بين `$effect.pre` (الذي يعمل في اللحظة نفسها التي كان يعمل فيها `beforeUpdate`) و`tick` (المستورد من `svelte`، ويتيح لك الانتظار حتى تُطبَّق التغييرات على الـ DOM ثم تنفيذ عمل ما).

## لم تعد الـ components أصنافًا [#Components-are-no-longer-classes]

في Svelte 3 و4 كانت الـ components أصنافًا (class). أما في Svelte 5 فهي دوال (function) ويجب إنشاء نسخها بطريقة مختلفة. إذا احتجت إلى إنشاء نسخ الـ components يدويًا، فاستخدم `mount` أو `hydrate` (المستوردتين من `svelte`) بدلًا من ذلك. وإذا ظهر لك هذا الخطأ عند استخدام SvelteKit، فجرّب أولًا الترقية إلى أحدث إصدار من SvelteKit، فهو يضيف دعم Svelte 5. وإذا كنت تستخدم Svelte دون SvelteKit، فمن المرجح أن لديك ملف `main.js` (أو ما يشبهه) يجب تعديله:

```js
+++import { mount } from 'svelte';+++
import App from './App.svelte'

---const app = new App({ target: document.getElementById("app") });---
+++const app = mount(App, { target: document.getElementById("app") });+++

export default app;
```

لـ `mount` و`hydrate` الـ API نفسه تمامًا. والفرق أن `hydrate` تلتقط HTML الذي أنتجه Svelte على الخادم داخل الهدف (target) وتعمل له hydrate. وكلتاهما تُرجعان كائنًا (object) يضم exports الـ component، وربما معرِّفات وصول (accessor) للـ props إذا صُرِّف الـ component بالخيار `accessors: true`. ولا يتضمن هذا الكائن الدوال `$on` و`$set` و`$destroy` التي قد تعرفها من الـ API الخاص بالـ components من نوع الأصناف. وهذه بدائلها:

بالنسبة إلى `$on`، بدلًا من الاستماع للأحداث، مرّرها عبر الخاصية `events` في وسيط (argument) الخيارات.

```js
+++import { mount } from 'svelte';+++
import App from './App.svelte'

---const app = new App({ target: document.getElementById("app") });
app.$on('event', callback);---
+++const app = mount(App, { target: document.getElementById("app"), events: { event: callback } });+++
```

> [!NOTE] لاحظ أن استخدام `events` غير مستحسن — فاستخدم بدلًا منه [callbacks](#Event-changes)

بالنسبة إلى `$set`، استخدم `$state` بدلًا منه لإنشاء كائن props تفاعلي وتعديله. وإذا كنت تفعل ذلك داخل ملف `.js` أو `.ts`، فعدّل الامتداد ليتضمن `.svelte`، أي `.svelte.js` أو `.svelte.ts`.

```js
+++import { mount } from 'svelte';+++
import App from './App.svelte'

---const app = new App({ target: document.getElementById("app"), props: { foo: 'bar' } });
app.$set({ foo: 'baz' });---
+++const props = $state({ foo: 'bar' });
const app = mount(App, { target: document.getElementById("app"), props });
props.foo = 'baz';+++
```

بالنسبة إلى `$destroy`، استخدم `unmount` بدلًا منه.

```js
+++import { mount, unmount } from 'svelte';+++
import App from './App.svelte'

---const app = new App({ target: document.getElementById("app"), props: { foo: 'bar' } });
app.$destroy();---
+++const app = mount(App, { target: document.getElementById("app") });
unmount(app);+++
```

وكحل مؤقت، يمكنك بدلًا من ذلك استخدام `createClassComponent` أو `asClassComponent` (المستوردتين من `svelte/legacy`) للإبقاء على الـ API نفسه المعروف من Svelte 4 بعد إنشاء النسخة.

```js
+++import { createClassComponent } from 'svelte/legacy';+++
import App from './App.svelte'

---const app = new App({ target: document.getElementById("app") });---
+++const app = createClassComponent({ component: App, target: document.getElementById("app") });+++

export default app;
```

إذا كنت تعتمد على مكتبة ما زالت تستخدم `new Component(...)`، فابحث عن إصدار محدَّث منها. وكحل مؤقت، يمكنك ضبط خيار المصرّف (compiler) المهمل `compatibility.componentApi` على `4` لتبقى تلك الشيفرة تعمل دون تعديل. يضيف هذا عبئًا إضافيًا (overhead) صغيرًا على كل component، ويضيف أيضًا الدالتين `$set` و`$on` إلى نسخ الـ components التي تحصل عليها عبر `bind:this`.

```js
/// svelte.config.js
export default {
	compilerOptions: {
		compatibility: {
			componentApi: 4
		}
	}
};
```

لاحظ أن `mount` و`hydrate` ليستا متزامنتين (synchronous)، فأمور مثل `onMount` لن تكون قد استُدعيت بحلول عودة الدالة، ولن يكون الـ pending block الخاص بالـ promises قد عُرض بعد (لأن `#await` تنتظر microtask تحسبًا لـ promise يكتمل فورًا). وإذا احتجت إلى هذا الضمان، فاستدعِ `flushSync` (المستوردة من `'svelte'`) بعد استدعاء `mount/hydrate`.

### تغييرات الـ API الخاص بالخادم [#Server-API-changes]

وبالمثل، لم تعد للـ components دالة `render` عند تصريفها لـ server-side rendering. بدلًا من ذلك، مرّر الـ component إلى الدالة `render` من `svelte/server`:

```js
+++import { render } from 'svelte/server';+++
import App from './App.svelte';

---const { html, head } = App.render({ props: { message: 'hello' }});---
+++const { html, head } = render(App, { props: { message: 'hello' }});+++
```

في Svelte 4 كان عرض component إلى سلسلة نصية (string) يُرجع أيضًا الـ CSS الخاص بكل الـ components. أما في Svelte 5 فلم يعد ذلك يحدث افتراضيًا، لأنك في أغلب الأحيان تستخدم سلسلة أدوات تتولى الأمر بطرق أخرى (مثل SvelteKit). وإذا احتجت إلى أن تُرجع `render` الـ CSS، فاضبط خيار المصرّف (compiler) المسمّى `css` على `'injected'` وسيضيف عناصر `<style>` إلى `head`.

### تغييرات أنواع الـ components [#Component-typing-changes]

ينعكس التحول من الأصناف إلى الدوال في الأنواع (typings) أيضًا: فـ `SvelteComponent`، وهو الصنف الأساسي في Svelte 4، صار مهملًا لصالح النوع الجديد `Component` الذي يحدد شكل الدالة لأي component في Svelte. لتعريف شكل component يدويًا في ملف `d.ts`:

```ts
import type { Component } from 'svelte';
export declare const MyComponent: Component<{
	foo: string;
}>;
```

ولتحديد أن component من نوع معين مطلوب:

```js
import { ComponentA, ComponentB } from 'component-library';
---import type { SvelteComponent } from 'svelte';---
+++import type { Component } from 'svelte';+++

---let C: typeof SvelteComponent<{ foo: string }> = $state(---
+++let C: Component<{ foo: string }> = $state(+++
	Math.random() ? ComponentA : ComponentB
);
```

كما أن نوعي الأدوات المساعدة `ComponentEvents` و`ComponentType` مهملان أيضًا. فـ `ComponentEvents` لم يعد له داعٍ لأن الأحداث (event) تُعرَّف الآن كـ callback props، و`ComponentType` لم يعد له داعٍ لأن النوع الجديد `Component` هو نوع الـ component أصلًا (أي أن `ComponentType<SvelteComponent<{ prop: string }>>` يعادل `Component<{ prop: string }>`).

### تغييرات bind:this [#bind:this-changes]

لأن الـ components لم تعد أصنافًا، فإن استخدام `bind:this` لم يعد يُرجع نسخة صنف (class) عليها الدوال `$set` و`$on` و`$destroy`. بل يُرجع فقط exports النسخة (`export function/const`)، وإذا كنت تستخدم الخيار `accessors` فيُرجع أيضًا زوج getter/setter لكل خاصية (property).

## لم يعد `<svelte:component>` ضروريًا [#svelte:component-is-no-longer-necessary]

في Svelte 4 تكون الـ components _ثابتة (static)_ — فإذا عرضت `<Thing>` ثم تغيرت قيمة `Thing`، [فلن يحدث شيء](/playground/7f1fa24f0ab44c1089dcbb03568f8dfa?version=4.2.18). ولجعلها ديناميكية (dynamic) كان عليك استخدام `<svelte:component>`.

لم يعد هذا صحيحًا في Svelte 5:

```svelte
<script>
	import A from './A.svelte';
	import B from './B.svelte';

	let Thing = $state();
</script>

<select bind:value={Thing}>
	<option value={A}>A</option>
	<option value={B}>B</option>
</select>

<!-- these are equivalent -->
<Thing />
<svelte:component this={Thing} />
```
أثناء الانتقال، تذكّر أن اسم الـ component يجب أن يبدأ بحرف كبير (`Thing`) ليتميز عن العناصر (element)، ما لم تستخدم الصياغة النقطية (dot notation).

### الصياغة النقطية تدل على component [#Dot-notation-indicates-a-component]

في Svelte 4 كان `<foo.bar>` ينشئ عنصرًا (element) اسم وسمه `"foo.bar"`. أما في Svelte 5 فيُعامَل `foo.bar` كـ component. وهذا مفيد خصوصًا داخل كتل `each`:

```svelte
{#each items as item}
	<item.component {...item.props} />
{/each}
```

## تغيّر معالجة المسافات البيضاء [#Whitespace-handling-changed]

كان Svelte سابقًا يستخدم خوارزمية معقدة جدًا لتحديد ما إذا كان ينبغي الإبقاء على المسافات البيضاء أم لا. ويبسّط Svelte 5 ذلك، فيسهل على المطوّر فهمه. والقواعد هي:

- تُختزل المسافات البيضاء بين العقد (node) إلى مسافة واحدة
- تُزال المسافات البيضاء في بداية الوسم (tag) ونهايته بالكامل

  يختلف هذا السلوك الجديد قليلًا عن العرض الأصلي في HTML. فمثلًا، يعرض `<p>foo<span> - bar</span></p>`:

  - `foo - bar` في HTML
  - `foo- bar` في Svelte 5

  يمكنك إعادة المسافة المفقودة بنقلها إلى خارج `<span>`...

  ```svelte
  <p>foo <span>- bar</span></p>
  ```

  ...أو، إذا لزم الأمر لأسباب تتعلق بالتنسيق، بإدراجها كتعبير (expression):

  ```svelte
  <p>foo<span>{' '}- bar</span></p>
  ```

- تنطبق بعض الاستثناءات، مثل الإبقاء على المسافات البيضاء داخل وسوم `pre`

وكما في السابق، يمكنك تعطيل إزالة المسافات البيضاء بضبط الخيار `preserveWhitespace` في إعدادات المصرّف (compiler)، أو لكل component على حدة في `<svelte:options>`.

## يلزم متصفح حديث [#Modern-browser-required]

يتطلب Svelte 5 متصفحًا حديثًا (أي ليس Internet Explorer) لأسباب عدة:

- يستخدم [`Proxies`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)
- تستخدم العناصر (element) التي لها bindings من نوع `clientWidth`/`clientHeight`/`offsetWidth`/`offsetHeight` الكائن (object) [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver) بدلًا من حيلة `<iframe>` الملتوية
- يستخدم `<input type="range" bind:value={...} />` مستمع الحدث (event listener) `input` فقط، دون الاستماع إلى أحداث `change` كبديل احتياطي (fallback)

لم يعد الخيار `legacy` في المصرّف (compiler)، الذي كان يولّد شيفرة أضخم لكنها متوافقة مع IE، موجودًا.

## تغييرات خيارات المصرّف [#Changes-to-compiler-options]

- أُزيلت القيم `false`/`true` (المهملة أصلًا من قبل) والقيمة `"none"` من القيم الصالحة للخيار `css`
- أُعيد توظيف الخيار `legacy`
- أُزيل الخيار `hydratable`. فالـ components في Svelte قابلة للـ hydration دائمًا الآن
- أُزيل الخيار `enableSourcemap`. فالـ source maps تُولَّد دائمًا الآن، ويمكن للأدوات أن تتجاهلها إن شاءت
- أُزيل الخيار `tag`. استخدم `<svelte:options customElement="tag-name" />` داخل الـ component بدلًا منه
- أُزيلت الخيارات `loopGuardTimeout` و`format` و`sveltePath` و`errorMode` و`varsReport`

## الـ prop المسمّى `children` محجوز [#The-children-prop-is-reserved]

يتحول المحتوى داخل وسوم الـ component إلى الـ snippet prop المسمّى `children`. ولا يمكنك أن تُنشئ prop آخر بهذا الاسم.

## تغييرات كاسرة في الـ runes mode [#Breaking-changes-in-runes-mode]

بعض التغييرات الكاسرة (breaking change) لا تنطبق إلا حين يكون الـ component في الـ runes mode.

### الحالة تُغلَّف بـ proxy [#State-is-proxied]

الكائنات (object) والمصفوفات (array) المصرَّح عنها بـ `$state` هي [proxies](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy) تفاعلية بعمق (deeply reactive)، وليست الكائنات العادية التي مرّرتها. وقد لا تقبل الـ APIs الخاصة بالأطراف الثالثة — وبعض الدوال (function) المدمجة مثل `structuredClone` — الـ proxy، فقد ترمي أخطاء أو تتصرف بشكل غير متوقع عند تمريره إليها.

إذا احتجت إلى نسخة عادية وثابتة من حالتك (state) لتمريرها إلى مثل هذه الـ APIs، فاستخدم [`$state.snapshot`]($state#$state.snapshot):

```js
let user = $state({ name: 'Ada' });

// fails, because `user` is a proxy rather than a plain object
structuredClone(user);

// works — snapshot returns a plain object
structuredClone($state.snapshot(user));
```

### لا يُسمح بالـ bindings إلى exports الـ component [#Bindings-to-component-exports-are-not-allowed]

لا يمكن عمل bind مباشر إلى exports الـ components التي في الـ runes mode. فمثلًا، إذا كان في الـ component المسمّى `A` السطر `export const foo = ...` ثم كتبت `<A bind:foo />` فسيحدث خطأ. استخدم `bind:this` بدلًا من ذلك — `<A bind:this={a} />` — ثم صِل إلى الـ export بـ `a.foo`. يسهّل هذا التغيير الاستدلال على الشيفرة، لأنه يفرض فصلًا واضحًا بين الـ props والـ exports.

### يجب التصريح عن الـ bindings صراحةً بـ `$bindable()` [#Bindings-need-to-be-explicitly-defined-using-$bindable()]

في صياغة Svelte 4 تكون كل خاصية (property) مصرَّح عنها بـ `export let` قابلة للـ bind، أي يمكنك عمل `bind:` لها. أما في الـ runes mode فالخصائص ليست bindable افتراضيًا: عليك تحديد الـ props القابلة للـ bind بالـ rune المسمّى `$bindable`.

وإذا كانت للخاصية القابلة للـ bind قيمة افتراضية (مثل `let { foo = $bindable('bar') } = $props();`)، فعليك تمرير قيمة غير `undefined` إلى تلك الخاصية إذا كنت تعمل bind لها. يمنع هذا السلوك الملتبس — إذ يجب أن تكون للأب والابن القيمة نفسها — ويحسّن الأداء (ففي Svelte 4 كانت القيمة الافتراضية تُعكس إلى الأب، مما يتسبب في دورات عرض إضافية مهدرة).

### يُتجاهل الخيار `accessors` [#accessors-option-is-ignored]

يؤدي ضبط الخيار `accessors` على `true` إلى جعل خصائص (property) الـ component متاحة مباشرةً على نسخة الـ component (instance).

```svelte
<svelte:options accessors={true} />

<script>
	// available via componentInstance.name
	export let name;
</script>
```

في الـ runes mode لا تتاح الخصائص أبدًا على نسخة الـ component. يمكنك استخدام exports الـ component بدلًا من ذلك إذا احتجت إلى إتاحتها.

```svelte
<script>
	let { name } = $props();
	// available via componentInstance.getName()
	export const getName = () => name;
</script>
```

وبدلًا من ذلك، إذا كان المكان الذي تُنشأ فيه النسخ تحت سيطرتك، فيمكنك أيضًا استخدام الـ runes داخل ملفات `.js/.ts` بتعديل امتدادها ليتضمن `.svelte`، أي `.svelte.js` أو `.svelte.ts`، ثم استخدام `$state`:

```js
+++import { mount } from 'svelte';+++
import App from './App.svelte'

---const app = new App({ target: document.getElementById("app"), props: { foo: 'bar' } });
app.foo = 'baz'---
+++const props = $state({ foo: 'bar' });
const app = mount(App, { target: document.getElementById("app"), props });
props.foo = 'baz';+++
```

### يُتجاهل الخيار `immutable` [#immutable-option-is-ignored]

ليس لضبط الخيار `immutable` أي أثر في الـ runes mode. فقد حلّت محل هذا المفهوم طريقة عمل `$state` وصيغه المتفرعة.

### لم تعد الأصناف «تفاعلية تلقائيًا» [#Classes-are-no-longer-auto-reactive]

في Svelte 4 كان تنفيذ ما يلي يُفعّل الـ reactivity:

```svelte
<script>
	let foo = new Foo();
</script>

<button on:click={() => (foo.value = 1)}>{foo.value}</button
>
```

وذلك لأن المصرّف (compiler) كان يعامل الإسناد (assignment) إلى `foo.value` كتعليمة لتحديث كل ما يشير إلى `foo`. أما في Svelte 5 فيُحدَّد الـ reactivity وقت التشغيل (runtime) لا وقت التصريف (compile time)، ولذلك ينبغي أن تعرّف `value` كحقل `$state` تفاعلي في الصنف `Foo`. ولف `new Foo()` بـ `$state(...)` لن يكون له أي أثر — فالكائنات والمصفوفات العادية (vanilla) فقط هي التي تصبح تفاعلية بعمق.

### أحداث اللمس passive [#Touch-events-are-passive]

عند استخدام سمات (attribute) الأحداث (event) `ontouchstart` و`ontouchmove`، تكون المعالجات [passive](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#using_passive_listeners) لتتوافق مع الإعدادات الافتراضية للمتصفحات. وهذا يحسّن الاستجابة كثيرًا لأنه يتيح للمتصفح تمرير المستند فورًا، بدلًا من انتظار معرفة ما إذا كان معالج الحدث سيستدعي `event.preventDefault()`.

وفي الحالات النادرة جدًا التي تحتاج فيها إلى منع هذه السلوكيات الافتراضية للحدث، استخدم [`on`](/docs/svelte/svelte-events#on) بدلًا من ذلك (مثلًا داخل action).

### صياغة السمات والـ props أكثر صرامة [#Attribute-prop-syntax-is-stricter]

في Svelte 4 لم يكن لازمًا وضع قيم السمات (attribute) المعقدة بين علامتي اقتباس:

<!-- prettier-ignore -->
```svelte
<Component prop=this{is}valid />
```

وهذا فخ سهل الوقوع فيه. في الـ runes mode، إذا أردت دمج عدة أجزاء معًا فيجب أن تضع القيمة بين علامتي اقتباس:

```svelte
<Component prop="this{is}valid" />
```

لاحظ أن Svelte 5 سيحذّر أيضًا إذا وضعت تعبيرًا واحدًا بين علامتي اقتباس، مثل `answer="{42}"` — ففي Svelte 6 سيؤدي ذلك إلى تحويل القيمة إلى سلسلة نصية (string)، بدلًا من تمريرها كرقم.

### بنية HTML أكثر صرامة [#HTML-structure-is-stricter]

في Svelte 4 كان مسموحًا لك بكتابة شيفرة HTML يصلحها المتصفح عند عرضها على الخادم. فمثلًا كان بإمكانك كتابة هذا...

```svelte
<table>
	<tr>
		<td>hi</td>
	</tr>
</table>
```

... فيُدرج المتصفح تلقائيًا عنصر `<tbody>`:

```svelte
<table>
	<tbody>
		<tr>
			<td>hi</td>
		</tr>
	</tbody>
</table>
```

يتشدد Svelte 5 في بنية HTML ويرمي خطأ من المصرّف (compiler) في الحالات التي كان المتصفح سيصلح فيها الـ DOM.

## تغييرات كاسرة أخرى [#Other-breaking-changes]

### الـ bindings القديمة للـ components أثناء الـ teardown [#Legacy-component-bindings-during-teardown]

في الـ legacy mode، حين يستخدم الأب `bind:` لقراءة `export const` من ابنه، قد يُمسح الـ binding قبل تشغيل callback الـ `onDestroy` في الأب. في [هذا المثال](/playground/e7886cdc76d14523bec2b84ea5ace46f?version=5.60.2) يقرأ الـ callback القيمة `null` في Svelte 5، والقيمة المصدَّرة في Svelte 4.

إذا كانت عملية التنظيف تحتاج إلى القيمة، فاحفظها أثناء بقاء الابن في حالة mount. فبالنسبة إلى ابن يُعمل له mount مع أبيه، التقط القيمة في [`onMount`](/docs/svelte/lifecycle-hooks#onMount) وأرجِع دالة (function) التنظيف من `onMount`.

### تحقق أشد من إسناد `@const` [#Stricter-const-assignment-validation]

لم يعد مسموحًا الإسناد إلى أجزاء مفكَّكة من تصريح `@const`. وكان السماح بذلك سهوًا من الأصل.

### صار :is(...) و:has(...) و:where(...) ضمن النطاق [#:is()-:has()-and-:where()-are-scoped]

لم يكن Svelte سابقًا يحلّل المحدِّدات (selector) داخل `:is(...)` و`:has(...)` و`:where(...)`، فكان يعاملها عمليًا على أنها عامة (global). أما Svelte 5 فيحلّلها في سياق الـ component الحالي. لذلك قد تُعامَل بعض المحدِّدات الآن على أنها غير مستخدمة إذا كانت تعتمد على تلك المعاملة. ولإصلاح ذلك، استخدم `:global(...)` داخل المحدِّدات `:is(...)/:has(...)/:where(...)`.

وعند استخدام التوجيه `@apply` من Tailwind، أضف محدِّد `:global` للإبقاء على القواعد التي تستخدم محدِّدات `:is(...)` التي يولّدها Tailwind:

<!-- prettier-ignore -->
```css
main +++:global+++ {
	@apply bg-blue-100 dark:bg-blue-900;
}
```

### موضع الـ CSS hash لم يعد حتميًا [#CSS-hash-position-no-longer-deterministic]

كان Svelte سابقًا يُدرج الـ CSS hash في آخر المحدِّد دائمًا. لم يعد ذلك مضمونًا في Svelte 5. ولا يكسر هذا شيئًا إلا إذا [كانت لديك محدِّدات CSS غريبة جدًا](https://stackoverflow.com/questions/15670631/does-the-order-of-classes-listed-on-an-item-affect-the-css).

### الـ scoped CSS يستخدم :where(...) [#Scoped-CSS-uses-:where()]

لتجنب المشكلات الناتجة عن تغيّر الأولوية (specificity) بشكل لا يمكن التنبؤ به، تستخدم محدِّدات الـ scoped CSS الآن معدِّلات المحدِّد `:where(.svelte-xyz123)` إلى جانب `.svelte-xyz123` (حيث `xyz123` هو، كما في السابق، hash لمحتوى `<style>`). يمكنك قراءة مزيد من التفاصيل [هنا](https://github.com/sveltejs/svelte/pull/10443).

وإذا احتجت إلى دعم متصفحات قديمة جدًا لا تدعم `:where`، فيمكنك تعديل الـ CSS الناتج يدويًا، على حساب تغيّر الأولوية بشكل لا يمكن التنبؤ به:

```js
// @errors: 2552
css = css.replace(/:where\((.+?)\)/, '$1');
```

### أُعيدت تسمية رموز الأخطاء والتحذيرات [#Error-warning-codes-have-been-renamed]

أُعيدت تسمية رموز الأخطاء والتحذيرات. كانت سابقًا تفصل الكلمات بشرطات، وصارت الآن تستخدم الشرطة السفلية (مثلًا يصبح foo-bar هو foo_bar). وإضافةً إلى ذلك، أُعيدت صياغة عدد قليل من الرموز قليلًا.

### تقليص عدد فضاءات الأسماء [#Reduced-number-of-namespaces]

تقلّص عدد فضاءات الأسماء (namespace) الصالحة التي يمكنك تمريرها إلى الخيار `namespace` في المصرّف (compiler) إلى `html` (الافتراضي) و`mathml` و`svg`.

لم يكن فضاء الأسماء المسمّى `foreign` مفيدًا إلا لـ Svelte Native، الذي نخطط لدعمه بطريقة مختلفة في إصدار 5.x minor.

### تغييرات beforeUpdate/afterUpdate [#beforeUpdate-afterUpdate-changes]

لم يعد `beforeUpdate` يعمل مرتين في أول عملية عرض إذا عدّل متغيرًا (variable) يُشار إليه في الـ template.

ستعمل callbacks الـ `afterUpdate` في الـ component الأب الآن بعد callbacks الـ `afterUpdate` في أي component ابن.

لم يعد `beforeUpdate/afterUpdate` يعملان إذا كان الـ component يحتوي على `<slot>` وتحدّث محتواه.

كلتا الدالتين غير مسموح بهما في الـ runes mode — استخدم `$effect.pre(...)` و`$effect(...)` بدلًا منهما.

### عبارات `$:` ترى القيم المربوطة قبل `onMount` [#$:-statements-can-see-bound-values-before-onMount]

في Svelte 4، إذا ضبط component ابن prop مربوطًا أثناء التهيئة (مثلًا عبر قيمة افتراضية مثل `export let foo = true`)، فإن عبارات `$:` في الأب لم ترَ تلك القيمة إلا بعد تشغيل `onMount`. أما في Svelte 5 فهي ترى القيمة قبل `onMount`:

```svelte
<!--- file: App.svelte --->
<script>
	import { onMount } from 'svelte';
	import Child from './Child.svelte';

	let foo;

	onMount(() => {
		foo = false;
	});

	$: if (foo) {
		// runs in Svelte 5, but not in Svelte 4
		console.log('foo is true');
	}
</script>

<Child bind:foo />
```

```svelte
<!--- file: Child.svelte --->
<script>
	export let foo = true;
</script>
```

وإذا كان ينبغي للأب أن يحدد القيمة الأولية، فهيّئها في مكان التصريح عنها (`let foo = false`) بدلًا من تهيئتها في `onMount`.

### تغيّر سلوك `contenteditable` [#contenteditable-behavior-change]

إذا كانت لديك عقدة `contenteditable` مع binding مقابل لها _و_ قيمة تفاعلية بداخلها (مثال: `<div contenteditable=true bind:textContent>count is {count}</div>`)، فلن تُحدَّث القيمة داخل الـ contenteditable عند تحديث `count`، لأن الـ binding يتحكم في المحتوى بالكامل منذ اللحظة الأولى، وينبغي ألا يُحدَّث إلا من خلاله.

### سمات `oneventname` لم تعد تقبل قيمًا نصية [#oneventname-attributes-no-longer-accept-string-values]

في Svelte 4 كان يمكن تحديد سمات (attribute) الأحداث (event) على عناصر (element) HTML كنص:

```svelte
<button onclick="alert('hello')">...</button>
```

هذا غير مستحسن، ولم يعد ممكنًا في Svelte 5، حيث تحل خصائص (property) مثل `onclick` محل `on:click` كآلية لإضافة معالجات الأحداث.

### تتحول `null` و`undefined` إلى نص فارغ [#null-and-undefined-become-the-empty-string]

في Svelte 4 كانت `null` و`undefined` تُطبعان كنص مطابق لاسمهما. وفي 99 حالة من كل 100 تريد أن تتحولا إلى نص فارغ بدلًا من ذلك، وهو ما تفعله معظم أطر العمل (framework) الأخرى. لذلك تتحول `null` و`undefined` في Svelte 5 إلى نص فارغ.

### قيم `bind:files` لا يمكن أن تكون إلا `null` أو `undefined` أو `FileList` [#bind:files-values-can-only-be-null-undefined-or-FileList]

صار `bind:files` الآن two-way binding. ولذلك، عند ضبط قيمة، يجب أن تكون إما falsy (أي `null` أو `undefined`) أو من النوع `FileList`.

### تتفاعل الـ bindings الآن مع إعادة ضبط النماذج [#Bindings-now-react-to-form-resets]

لم تكن الـ bindings تأخذ سابقًا حدث `reset` الخاص بالنماذج (form) في الحسبان، ولذلك قد تفقد القيم تزامنها مع الـ DOM. يعالج Svelte 5 ذلك بوضع مستمع `reset` على المستند (document) واستدعاء الـ bindings عند الحاجة.

### لم يعد `walk` مصدَّرًا [#walk-no-longer-exported]

كان `svelte/compiler` يعيد تصدير `walk` من `estree-walker` للتيسير. لم يعد ذلك صحيحًا في Svelte 5، فاستورده مباشرةً من `estree-walker` إذا احتجت إليه.

### المحتوى داخل `svelte:options` ممنوع [#Content-inside-svelte:options-is-forbidden]

في Svelte 4 كان يمكن أن يكون هناك محتوى داخل الوسم `<svelte:options />`. كان يُتجاهل، لكن كان بإمكانك كتابة شيء هناك. أما في Svelte 5 فالمحتوى داخل ذلك الوسم خطأ من المصرّف (compiler).

### عناصر `<slot>` داخل الـ shadow roots التصريحية تبقى كما هي [#slot-elements-in-declarative-shadow-roots-are-preserved]

كان Svelte 4 يستبدل الوسم `<slot />` في كل الأماكن بنسخته الخاصة من الـ slots. أما Svelte 5 فيحتفظ بها إذا كانت ابنًا لعنصر `<template shadowrootmode="...">`.

### وسم `<svelte:element>` يجب أن يكون تعبيرًا [#svelte:element-tag-must-be-an-expression]

في Svelte 4 تُعد `<svelte:element this="div">` شيفرة صالحة. وهذا قليل المعنى — فالأجدر أن تكتب `<div>` ببساطة. وفي الحالة النادرة جدًا التي تحتاج فيها فعلًا إلى قيمة حرفية لسبب ما، يمكنك فعل هذا:

```svelte
<svelte:element this=+++{+++"div"+++}+++>
```

لاحظ أنه بينما كان Svelte 4 يعامل `<svelte:element this="input">` (مثلًا) تمامًا كما يعامل `<input>` لتحديد توجيهات (directive) `bind:` التي يمكن تطبيقها، لا يفعل Svelte 5 ذلك.

### يشغّل `mount` الـ transitions افتراضيًا [#mount-plays-transitions-by-default]

تشغّل الدالة `mount`، المستخدمة لعرض شجرة component، الـ transitions افتراضيًا ما لم يُضبط الخيار `intro` على `false`. وهذا يختلف عن الـ components القديمة من نوع الأصناف (class) التي لم تكن تشغّل الـ transitions افتراضيًا عند إنشائها يدويًا.

### عدم إصلاح اختلافات الـ hydration في `<img src={...}>` و`{@html ...}` [#img-src-and-html-hydration-mismatches-are-not-repaired]

في Svelte 4، إذا اختلفت قيمة السمة `src` أو الوسم `{@html ...}` بين الخادم والعميل (أي عند حدوث hydration mismatch)، فإن الاختلاف يُصلَح. وهذا مكلف جدًا: فضبط السمة `src` (حتى لو كانت قيمتها النهائية نفسها) يعيد تحميل الصور والـ iframes، وإعادة إدراج قدر كبير من HTML بطيئة.

وبما أن هذه الاختلافات نادرة للغاية، يفترض Svelte 5 أن القيم لم تتغير، لكنه ينبّهك في التطوير إذا لم يكن الأمر كذلك. ولفرض التحديث يمكنك فعل شيء كهذا:

```svelte
<script>
	let { markup, src } = $props();

	if (typeof window !== 'undefined') {
		// stash the values...
		const initial = { markup, src };

		// unset them...
		markup = src = undefined;

		$effect(() => {
			// ...and reset after we've mounted
			markup = initial.markup;
			src = initial.src;
		});
	}
</script>

{@html markup}
<img {src} />
```

### يعمل الـ hydration بطريقة مختلفة [#Hydration-works-differently]

يستخدم Svelte 5 تعليقات HTML أثناء الـ server-side rendering لجعل الـ hydration على العميل أمتن وأكفأ. لذلك يجب ألا تزيل التعليقات من ناتج HTML إذا كنت تنوي عمل hydrate له، وإذا كتبت يدويًا شيفرة HTML ليعمل component في Svelte على عمل hydrate لها، فعليك تعديلها لتتضمن هذه التعليقات في المواضع الصحيحة.

### سمات `onevent` تعتمد تفويض الأحداث [#onevent-attributes-are-delegated]

تحل سمات (attribute) الأحداث (event) محل توجيهات (directive) الأحداث: فبدلًا من `on:click={handler}` تكتب `onclick={handler}`. ومن أجل التوافق مع الإصدارات السابقة، ما زالت صياغة `on:event` مدعومة وتتصرف كما في Svelte 4. لكن بعض سمات `onevent` تعتمد تفويض الأحداث (event delegation)، أي عليك الحرص على ألا توقف انتشار الحدث (propagation) يدويًا في هذه الحالات، وإلا فقد لا يصل أبدًا إلى المستمع الخاص بذلك النوع من الأحداث عند الجذر.

### تستخدم `--style-props` عنصرًا مختلفًا [#style-props-uses-a-different-element]

يستخدم Svelte 5 عنصرًا إضافيًا هو `<svelte-css-wrapper>` بدلًا من `<div>` لتغليف الـ component عند استخدام الخصائص المخصصة (custom property) في CSS.

<!-- TODO in final docs, add link to corresponding section for more details -->
