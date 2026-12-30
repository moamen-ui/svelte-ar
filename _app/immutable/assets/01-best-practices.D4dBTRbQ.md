---
title: "أفضل الممارسات"
skill: true
name: svelte-core-bestpractices
description: Guidance on writing fast, robust, modern Svelte code. Load this skill whenever in a Svelte project and asked to write/edit or analyze a Svelte component or module. Covers reactivity, event handling, styling, integration with libraries and more.
---

<!-- llm-ignore-start -->
يعرض هذا المستند بعض أفضل الممارسات التي تساعدك على كتابة تطبيقات Svelte سريعة ومتينة. وهو متاح أيضًا على هيئة skill مسمّى `svelte-core-bestpractices` للـ agents الخاصة بك.
<!-- llm-ignore-end -->

## `$state`

لا تستخدم الـ rune المسمّى `$state` إلا للمتغيرات (variable) التي يجب أن تكون _تفاعلية_ (reactive)، أي المتغيرات التي تتسبب في تحديث `$effect` أو `$derived` أو تعبير (expression) في الـ template. أما كل ما عدا ذلك فيمكن أن يبقى متغيرًا عاديًا.

تصبح الكائنات (object) والمصفوفات (array) (`$state({...})` أو `$state([...])`) تفاعلية بعمق، أي أن تعديلها (mutation) يُطلق تحديثات. وهذا له مقايضة (trade-off): فمقابل الـ reactivity الدقيق يجب أن تُحوَّل الكائنات إلى proxies، وهذا يضيف عبئًا إضافيًا (overhead) على الأداء. وحين تتعامل مع كائنات كبيرة لا يُعاد إسنادها إلا بالكامل (ولا تُعدَّل جزئيًا)، فاستخدم `$state.raw` بدلًا منه. وهذا هو الحال غالبًا مع استجابات (response) الـ API مثلًا.

## `$derived`

لحساب قيمة انطلاقًا من الحالة (state)، استخدم `$derived` بدلًا من `$effect`:

```js
// @errors: 2451
let num = 0;
// ---cut---
// do this
let square = $derived(num * num);

// don't do this
let square;

$effect(() => {
	square = num * num;
});
```

> [!NOTE] تتلقى `$derived` تعبيرًا (expression) _لا_ دالة (function). وإذا احتجت إلى استخدام دالة (لأن التعبير معقد مثلًا) فاستخدم `$derived.by`.

الـ deriveds قابلة للكتابة، أي يمكنك الإسناد إليها تمامًا كما في `$state`، مع فرق أنها تُقيَّم من جديد عندما يتغير تعبيرها.

إذا كان تعبير الـ derived كائنًا (object) أو مصفوفة (array) فسيُرجَع كما هو، ولا يصبح تفاعليًا بعمق. لكن يمكنك في الحالات النادرة التي تحتاج فيها إلى ذلك استخدام `$state` داخل `$derived.by`.

## `$effect`

الـ effects مخرج طوارئ (escape hatch) ويجب تجنّبها في الغالب. وبوجه خاص، تجنّب تحديث الحالة (state) داخل الـ effects.

- إذا احتجت إلى مزامنة الحالة مع مكتبة خارجية مثل D3، فغالبًا يكون استخدام [`{@attach ...}`](@attach) أنظف
- وإذا احتجت إلى تشغيل شيفرة استجابةً لتفاعل المستخدم، فضعها مباشرةً في معالج الحدث (event handler) أو استخدم [function binding](bind#Function-bindings) بحسب الحالة
- وإذا احتجت إلى تسجيل القيم لأغراض تصحيح الأخطاء، فاستخدم [`$inspect`]($inspect)
- وإذا احتجت إلى مراقبة شيء خارج Svelte، فاستخدم [`createSubscriber`](svelte-reactivity#createSubscriber)

لا تغلّف محتوى الـ effect بـ `if (browser) {...}` أو ما يشبهه أبدًا، فالـ effects لا تعمل على الخادم.

## `$props`

تعامل مع الـ props على أنها ستتغير. فمثلًا، يُفضَّل في الغالب أن تُحسب القيم التي تعتمد على الـ props بالـ rune المسمّى `$derived`:

```js
// @errors: 2451
let { type } = $props();

// do this
let color = $derived(type === 'danger' ? 'red' : 'green');

// don't do this — `color` will not update if `type` changes
let color = type === 'danger' ? 'red' : 'green';
```

## `$inspect.trace`

يُعدّ `$inspect.trace` أداةً لتصحيح أخطاء الـ reactivity. فإذا كان شيء ما لا يتحدث كما ينبغي، أو يعمل أكثر من اللازم، فيمكنك إضافة `$inspect.trace(label)` في أول سطر من `$effect` أو `$derived.by` (أو أي دالة (function) يستدعيانها) لتتبّع الـ dependencies الخاصة بهما ومعرفة أيها تسبّب في التحديث.

## كتلة `#key` [#key-block]

تفيد كتلة (block) `#key` حين تريد تشغيل الـ transitions أو الـ animations عند تغيّر تعبير (expression) معين، لكنها قد تكون مكلفة جدًا: فهي تعمل unmount لكل عنصر (element) أو component بداخلها في كل مرة، لذا يجب استخدامها في أضيق الحدود. فبدلًا من استخدام `#key` لإعادة تشغيل التعبيرات الموجودة في `<script>` الخاص بـ component ابن، مثلًا، فكّر في تغليف هذه التعبيرات بـ `$derived`.

## الأحداث [#Events]

تُعامَل كل سمة (attribute) تبدأ بـ `on` في أي عنصر على أنها مستمع (listener) للأحداث (event):

```svelte
<button onclick={() => {...}}>click me</button>

<!-- attribute shorthand also works -->
<button {onclick}>...</button>

<!-- so do spread attributes -->
<button {...props}>...</button>
```

وإذا احتجت إلى إرفاق مستمعات بـ `window` أو `document` فيمكنك استخدام `<svelte:window>` و`<svelte:document>`:

```svelte
<svelte:window onkeydown={...} />
<svelte:document onvisibilitychange={...} />
```

تجنّب استخدام `onMount` أو `$effect` لهذا الغرض.

## الـ snippets [#Snippets]

الـ [snippets](snippet) وسيلة لتعريف أجزاء markup قابلة لإعادة الاستخدام، يمكن إنشاء نسخ منها بالوسم [`{@render ...}`](@render) أو تمريرها إلى الـ components على هيئة props. ويجب التصريح عنها داخل الـ template.

```svelte
{#snippet greeting(name)}
  <p>hello {name}!</p>
{/snippet}

{@render greeting('world')}
```

> [!NOTE] يمكن الإشارة داخل `<script>` إلى الـ snippets المصرَّح عنها في المستوى الأعلى من الـ component (أي ليست داخل عناصر (element) أو كتل (block)). والـ snippet الذي لا يشير إلى حالة الـ component متاح أيضًا في `<script module>`، وعندها يمكن تصديره لتستخدمه components أخرى.

## كتل each [#Each-blocks]

يُفضَّل استخدام [كتل (block) each ذات المفتاح](each#Keyed-each-blocks)، فهذا يحسّن الأداء إذ يتيح لـ Svelte إدراج العناصر أو إزالتها بدقة بدلًا من تحديث الـ DOM الخاص بالعناصر الموجودة.

> [!NOTE] يجب أن يحدّد المفتاح (key) الكائن (object) بشكل فريد. لا تستخدم الفهرس (index) مفتاحًا.

تجنّب التفكيك (destructuring) إذا كنت تحتاج إلى تعديل العنصر (مع `bind:value={item.count}` مثلًا).

## استخدام متغيرات JavaScript في CSS [#Using-JavaScript-variables-in-CSS]

إذا كان لديك متغير (variable) JS تريد استخدامه داخل CSS، فيمكنك ضبط خاصية مخصصة (custom property) في CSS بالتوجيه (directive) `style:`.

```svelte
<div style:--columns={columns}>...</div>
```

ويمكنك بعد ذلك الإشارة إلى `var(--columns)` داخل `<style>` الخاص بالـ component.

## تنسيق الـ component الابن [#Styling-child-components]

تنحصر أنماط CSS الموجودة في `<style>` الخاص بالـ component في نطاقه (scope). وإذا احتاج component أب (parent) إلى التحكم في أنماط ابنه (child)، فالطريقة المفضلة هي استخدام الخصائص المخصصة (custom property) في CSS:

```svelte
<!-- Parent.svelte -->
<Child --color="red" />

<!-- Child.svelte -->
<h1>Hello</h1>

<style>
	h1 {
		color: var(--color);
	}
</style>
```

وإذا تعذّر ذلك (لأن الـ component الابن يأتي من مكتبة مثلًا) فيمكنك استخدام `:global` لتجاوز الأنماط:

```svelte
<div>
	<Child />
</div>

<style>
	div :global {
		h1 {
			color: red;
		}
	}
</style>
```

## الـ context [#Context]

فكّر في استخدام الـ context بدلًا من التصريح عن الحالة (state) في module مشترك. فهذا يحصر الحالة في الجزء من التطبيق الذي يحتاج إليها، ويلغي احتمال تسرّبها بين المستخدمين عند عمل server-side rendering.

استخدم `createContext` بدلًا من `setContext` و`getContext`، لأنها توفّر أمان الأنواع (type safety).

## العمل غير المتزامن في Svelte [#Async-Svelte]

إذا كنت تستخدم الإصدار 5.36 أو أحدث، فيمكنك استخدام [await expressions](await-expressions) و[hydratable](hydratable) لاستخدام الـ promises مباشرةً داخل الـ components. لاحظ أن ذلك يتطلب تفعيل الخيار `experimental.async` ضمن خيارات الـ plugin في `vite.config.js` أو في `svelte.config.js`، لأنها لم تُعدّ مستقرة تمامًا بعد.

## تجنّب الميزات القديمة [#Avoid-legacy-features]

استخدم الـ runes mode دائمًا في الشيفرة الجديدة، وتجنّب الميزات التي لها بدائل أحدث:

- استخدم `$state` بدلًا من الـ reactivity الضمني (مثل `let count = 0; count += 1`)
- استخدم `$derived` و`$effect` بدلًا من إسنادات `$:` وعباراتها (لكن لا تستخدم الـ effects إلا حين لا يوجد حل أفضل)
- استخدم `$props` بدلًا من `export let` و`$$props` و`$$restProps`
- استخدم `onclick={...}` بدلًا من `on:click={...}`
- استخدم `{#snippet ...}` و`{@render ...}` بدلًا من `<slot>` و`$$slots` و`<svelte:fragment>`
- استخدم `<DynamicComponent>` بدلًا من `<svelte:component this={DynamicComponent}>`
- استخدم `import Self from './ThisComponent.svelte'` و`<Self>` بدلًا من `<svelte:self>`
- استخدم الأصناف (class) ذات حقول (field) `$state` لمشاركة الـ reactivity بين الـ components، بدلًا من الـ stores
- استخدم `{@attach ...}` بدلًا من `use:action`
- استخدم المصفوفات (array) والكائنات (object) بأسلوب clsx في السمات `class`، بدلًا من التوجيه `class:`
