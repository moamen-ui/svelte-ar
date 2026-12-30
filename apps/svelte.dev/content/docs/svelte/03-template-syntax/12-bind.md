---
title: bind:
tags: template-bind
---

تتدفق البيانات عادةً إلى الأسفل، من الأب (parent) إلى الابن (child). أما التوجيه (directive) `bind:` فيتيح للبيانات أن تتدفق في الاتجاه المعاكس، من الابن إلى الأب.

الصياغة (syntax) العامة هي `bind:property={expression}`، حيث `expression` هو [_lvalue_](https://press.rebus.community/programmingfundamentals/chapter/lvalue-and-rvalue/) (أي متغير (variable) أو خاصية (property) في كائن (object)). وعندما يكون التعبير (expression) معرّفًا يحمل اسم الخاصية نفسه، يمكنك حذف التعبير — أي أن الصيغتين التاليتين متكافئتان:

<!-- prettier-ignore -->
```svelte
<input bind:value={value} />
<input bind:value />
```


ينشئ Svelte مستمع أحداث (event listener) يحدّث القيمة المرتبطة. وإذا كان للعنصر (element) مستمع للحدث نفسه أصلًا، فسيُستدعى ذلك المستمع قبل تحديث القيمة المرتبطة.

معظم الـ bindings من النوع _two-way_، أي أن تغيّر القيمة يؤثر في العنصر والعكس صحيح. وبعضها _للقراءة فقط_ (readonly)، أي أن تغيير قيمتها لا يؤثر في العنصر.

## الـ bindings بالدوال [#Function-bindings]

يمكنك أيضًا استخدام `bind:property={get, set}`، حيث `get` و`set` دالتان (function)، ما يتيح لك التحقّق (validation) من القيمة وتحويلها:

```svelte
<input bind:value={
	() => value,
	(v) => value = v.toLowerCase()}
/>
```

وفي الـ bindings التي للقراءة فقط مثل [الـ bindings الخاصة بالأبعاد](#Dimensions)، يجب أن تكون قيمة `get` هي `null`:

```svelte
<div
	bind:clientWidth={null, redraw}
	bind:clientHeight={null, redraw}
>...</div>
```

> [!NOTE]
> الـ bindings بالدوال متاحة في Svelte 5.9.0 وما بعده.

## `<input bind:value>`

يتيح التوجيه (directive) `bind:value` على عنصر `<input>` عمل bind للخاصية (property) `value` في ذلك الحقل:

<!-- prettier-ignore -->
```svelte
<script>
	let message = $state('hello');
</script>

<input bind:value={message} />
<p>{message}</p>
```

وفي حقول الأرقام (`type="number"` أو `type="range"`) تُحوَّل القيمة إلى رقم:

<!-- codeblock:start {"title":"Numeric bindings"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let a = $state(1);
	let b = $state(2);
</script>

<label>
	<input type="number" bind:value={a} min="0" max="10" />
	<input type="range" bind:value={a} min="0" max="10" />
</label>

<label>
	<input type="number" bind:value={b} min="0" max="10" />
	<input type="range" bind:value={b} min="0" max="10" />
</label>

<p>{a} + {b} = {a + b}</p>
```
<!-- codeblock:end -->

إذا كان الحقل فارغًا أو غير صالح (في حالة `type="number"`)، تكون القيمة `undefined`.

منذ الإصدار 5.6.0، إذا كان لعنصر `<input>` القيمة `defaultValue` وكان جزءًا من نموذج (form)، فإنه يعود إلى تلك القيمة بدلًا من السلسلة النصية (string) الفارغة عند إعادة تعيين النموذج. لاحظ أن القيمة المرتبطة تتقدّم في العرض الأول ما لم تكن `null` أو `undefined`.

```svelte
<script>
	let value = $state('');
</script>

<form>
	<input bind:value defaultValue="not the empty string">
	<input type="reset" value="Reset">
</form>
```

> [!NOTE]
> استخدم أزرار إعادة التعيين بحذر، وتأكد من ألا ينقر عليها المستخدمون عن غير قصد وهم يحاولون إرسال النموذج.

## `<input bind:checked>`

يمكن عمل bind لمربعات الاختيار (checkbox) باستخدام `bind:checked`:

```svelte
<label>
	<input type="checkbox" bind:checked={accepted} />
	Accept terms and conditions
</label>
```

منذ الإصدار 5.6.0، إذا كانت لعنصر `<input>` السمة (attribute) `defaultChecked` وكان جزءًا من نموذج (form)، فإنه يعود إلى تلك القيمة بدلًا من `false` عند إعادة تعيين النموذج. لاحظ أن القيمة المرتبطة تتقدّم في العرض الأول ما لم تكن `null` أو `undefined`.

```svelte
<script>
	let checked = $state(true);
</script>

<form>
	<input type="checkbox" bind:checked defaultChecked={true}>
	<input type="reset" value="Reset">
</form>
```

> [!NOTE] استخدم `bind:group` مع أزرار الاختيار المنفرد (radio) بدلًا من `bind:checked`.

## `<input bind:indeterminate>`

يمكن أن تكون مربعات الاختيار في حالة [غير محدّدة (indeterminate)](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/indeterminate)، بغض النظر عن كونها محدّدة أو غير محدّدة:

```svelte
<script>
	let checked = $state(false);
	let indeterminate = $state(true);
</script>

<form>
	<input type="checkbox" bind:checked bind:indeterminate>

	{#if indeterminate}
		waiting...
	{:else if checked}
		checked
	{:else}
		unchecked
	{/if}
</form>
```

## `<input bind:group>`

يمكن للحقول (input) التي تعمل معًا أن تستخدم `bind:group`:

<!-- codeblock:start {"title":"bind:group"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let tortilla = $state('Plain');

	/** @type {string[]} */
	let fillings = $state([]);
</script>

<h1>Customize your burrito</h1>

<!-- grouped radio inputs are mutually exclusive -->
<label><input type="radio" bind:group={tortilla} value="Plain" /> Plain</label>
<label><input type="radio" bind:group={tortilla} value="Whole wheat" /> Whole wheat</label>
<label><input type="radio" bind:group={tortilla} value="Spinach" /> Spinach</label>

<!-- grouped checkbox inputs populate an array -->
<label><input type="checkbox" bind:group={fillings} value="Rice" /> Rice</label>
<label><input type="checkbox" bind:group={fillings} value="Beans" /> Beans</label>
<label><input type="checkbox" bind:group={fillings} value="Cheese" /> Cheese</label>
<label><input type="checkbox" bind:group={fillings} value="Guac (extra)" /> Guac (extra)</label>

<p>Tortilla: {tortilla}</p>
<p>Fillings: {fillings.join(', ') || 'None'}</p>

<style>
	label {
		display: block;
	}
</style>
```
<!-- codeblock:end -->

> [!NOTE] تُبنى المصفوفة (array) الخاصة بمجموعة مربعات الاختيار من المربعات المحدّدة في نسخة (instance) واحدة من الـ component. فإذا كان كل مربع اختيار في component مستقل، فإن تحديد أحدها يستبدل المصفوفة بدلًا من الإضافة إليها. أما مجموعات أزرار الاختيار المنفرد فتعمل عبر الـ components، ما دامت القيمة مرتبطة من خلال prop من النوع [`$bindable`]($bindable).

## `<input bind:files>`

على عناصر `<input>` ذات `type="file"`، يمكنك استخدام `bind:files` للحصول على [`FileList` الخاصة بالملفات المحدّدة](https://developer.mozilla.org/en-US/docs/Web/API/FileList). وعندما تريد تحديث الملفات برمجيًا، فعليك دائمًا استخدام كائن (object) من النوع `FileList`. ولا يمكن حاليًا إنشاء كائنات `FileList` مباشرةً، لذا عليك إنشاء كائن [`DataTransfer`](https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer) جديد والحصول على `files` منه.

```svelte
<script>
	let files = $state();

	function clear() {
		files = new DataTransfer().files; // null or undefined does not work
	}
</script>

<label for="avatar">Upload a picture:</label>
<input accept="image/png, image/jpeg" bind:files id="avatar" name="avatar" type="file" />
<button onclick={clear}>clear</button>
```

كما لا يمكن تعديل كائنات `FileList`، فإذا أردت مثلًا حذف ملف واحد من القائمة، فعليك إنشاء كائن `DataTransfer` جديد وإضافة الملفات التي تريد الإبقاء عليها.

> [!NOTE] قد لا يتوفر `DataTransfer` في بيئات تشغيل (runtime) JavaScript على الخادم. وترك الحالة (state) المرتبطة بـ `files` دون تهيئة يمنع أخطاء محتملة إذا عُمل render للـ components على الخادم.

## `<select bind:value>`

يقابل الـ binding على قيمة `<select>` الخاصية (property) `value` في العنصر `<option>` المحدّد، ويمكن أن تكون أي قيمة (لا السلاسل النصية فقط كما هو معتاد في الـ DOM).

```svelte
<select bind:value={selected}>
	<option value={a}>a</option>
	<option value={b}>b</option>
	<option value={c}>c</option>
</select>
```

يتصرف العنصر `<select multiple>` على نحو مشابه لمجموعة مربعات الاختيار. والمتغير (variable) المرتبط مصفوفة (array) فيها قيمة مقابلة للخاصية `value` في كل `<option>` محدّد.

```svelte
<select multiple bind:value={fillings}>
	<option value="Rice">Rice</option>
	<option value="Beans">Beans</option>
	<option value="Cheese">Cheese</option>
	<option value="Guac (extra)">Guac (extra)</option>
</select>
```

وعندما تطابق قيمة `<option>` نصَّ محتواه، يمكن حذف السمة (attribute).

```svelte
<select multiple bind:value={fillings}>
	<option>Rice</option>
	<option>Beans</option>
	<option>Cheese</option>
	<option>Guac (extra)</option>
</select>
```

يمكنك منح `<select>` قيمة افتراضية بإضافة السمة `selected` إلى `<option>` الذي ينبغي تحديده مبدئيًا (أو إلى عدة خيارات في حالة `<select multiple>`). وإذا كان `<select>` جزءًا من نموذج (form)، فسيعود إلى ذلك التحديد عند إعادة تعيين النموذج. لاحظ أن القيمة المرتبطة تتقدّم في العرض الأول إذا لم تكن `undefined`.

```svelte
<select bind:value={selected}>
	<option value={a}>a</option>
	<option value={b} selected>b</option>
	<option value={c}>c</option>
</select>
```

منذ الإصدار 5.57.0، إذا كان لعنصر `<select>` القيمة `defaultValue` وكان جزءًا من نموذج، فإنه يعود إلى تلك القيمة بدلًا من السلسلة النصية الفارغة عند إعادة تعيين النموذج. لاحظ أن القيمة المرتبطة تتقدّم في العرض الأول ما لم تكن `null` أو `undefined`.

```svelte
<form>
	<select bind:value defaultValue="b">
		<option>a</option>
		<option>b</option>
		<option>c</option>
	</select>
	<input type="reset" value="Reset">
</form>
```

## `<audio>`

لعناصر `<audio>` مجموعة bindings خاصة بها — خمسة من النوع two-way...

- [`currentTime`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime)
- [`playbackRate`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/playbackRate)
- [`paused`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/paused)
- [`volume`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/volume)
- [`muted`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/muted)

...وستة للقراءة فقط:

- [`duration`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/duration)
- [`buffered`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/buffered)
- [`seekable`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seekable)
- [`seeking`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeking_event)
- [`ended`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ended)
- [`readyState`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/readyState)
- [`played`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/played)

```svelte
<audio src={clip} bind:duration bind:currentTime bind:paused></audio>
```

## `<video>`

تدعم عناصر (element) `<video>` الـ bindings نفسها الموجودة في عناصر [`<audio>`](#audio)، إضافةً إلى الـ bindings التي للقراءة فقط [`videoWidth`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/videoWidth) و[`videoHeight`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/videoHeight).

## `<img>`

لعناصر `<img>` اثنان من الـ bindings للقراءة فقط:

- [`naturalWidth`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/naturalWidth)
- [`naturalHeight`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/naturalHeight)

## `<details bind:open>`

تدعم عناصر `<details>` الـ binding مع الخاصية `open`.

```svelte
<details bind:open={isOpen}>
	<summary>How do you comfort a JavaScript bug?</summary>
	<p>You console it.</p>
</details>
```

## `window` و`document` [#window-and-document]

لعمل binding مع خصائص `window` و`document`، انظر [`<svelte:window>`](svelte-window) و[`<svelte:document>`](svelte-document).

## الـ bindings مع contenteditable [#Contenteditable-bindings]

تدعم العناصر (element) التي لها السمة (attribute) `contenteditable` الـ bindings التالية:

- [`innerHTML`](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML)
- [`innerText`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/innerText)
- [`textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)

> [!NOTE] هناك [فروق دقيقة بين `innerText` و`textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent#differences_from_innertext).

<!-- for some reason puts the comment and html on same line -->
<!-- prettier-ignore -->
```svelte
<div contenteditable="true" bind:innerHTML={html}></div>
```

## الأبعاد [#Dimensions]

لكل العناصر (element) المرئية الـ bindings التالية التي للقراءة فقط، وتُحدَّث عبر [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver):

- [`clientWidth`](https://developer.mozilla.org/en-US/docs/Web/API/Element/clientWidth)
- [`clientHeight`](https://developer.mozilla.org/en-US/docs/Web/API/Element/clientHeight)
- [`offsetWidth`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetWidth)
- [`offsetHeight`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetHeight)

<!-- codeblock:start {"title":"ResizeObserver bindings"} -->
```svelte
<!--- file: App.svelte --->
<div bind:offsetWidth={width} bind:offsetHeight={height}>
	<Chart {width} {height} />
</div>
```
<!-- codeblock:end -->

يمكنك أيضًا عمل binding مع خصائص (property) الكائن (object) [`ResizeObserverEntry`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry):

- [`contentRect`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/contentRect) — كائن `DOMRectReadOnly` يصف صندوق المحتوى (content box)، بعرض `width` وارتفاع `height` مقيسين بـ CSS pixels
- [`contentBoxSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/contentBoxSize) — حجم صندوق المحتوى مقيسًا بـ CSS pixels
- [`borderBoxSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/borderBoxSize) — حجم صندوق الحدود (border box) مقيسًا بـ CSS pixels، شاملًا الحشو (padding) والحدود
- [`devicePixelContentBoxSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/devicePixelContentBoxSize) — حجم صندوق المحتوى مقيسًا ببكسلات الجهاز (device pixels) بدلًا من CSS pixels

الثلاثة الأخيرة مصفوفات (array) من كائنات [`ResizeObserverSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverSize) (وهي مصفوفات لأن العنصر قد يتوزع على عدة أعمدة). ولكل كائن الخاصيتان `inlineSize` و`blockSize` اللتان تتبعان اتجاه الكتابة (writing mode) للعنصر: ففي اتجاهات الكتابة الأفقية تقابلان العرض والارتفاع على التوالي، وفي اتجاهات الكتابة العمودية تقابلان الارتفاع والعرض. وفي عناصر SVG تصفان الصندوق المحيط (bounding box) في نظام الإحداثيات الحالي — ويتطابق حجم صندوق المحتوى مع حجم صندوق الحدود.

هذه الـ bindings للقراءة فقط وتكون `undefined` حتى يصل أول إشعار، لذا ينبغي استخدام optional chaining لقراءة القيم:

<!-- codeblock:start {"title":"ResizeObserver bindings"} -->
```svelte
<!--- file: App.svelte --->
<script>
	/** @type {ResizeObserverSize[] | undefined} */
	let size = $state();
</script>

<div bind:contentBoxSize={size}>Resize the window to update this element's size.</div>
<p>inline: {size?.[0].inlineSize}px; block: {size?.[0].blockSize}px</p>
```
<!-- codeblock:end -->

> [!NOTE] العناصر ذات `display: inline` ليس لها عرض ولا ارتفاع (باستثناء العناصر ذات الأبعاد «الجوهرية» (intrinsic) مثل `<img>` و`<canvas>`)، ولا يمكن مراقبتها بـ `ResizeObserver`. ستحتاج إلى تغيير نمط `display` لهذه العناصر إلى قيمة أخرى مثل `inline-block`. ولاحظ أن تحويلات CSS لا تُطلق الـ callbacks الخاصة بـ `ResizeObserver`.

## bind:this

```svelte
<!--- copy: false --->
bind:this={dom_node}
```

للحصول على مرجع إلى عقدة (node) في الـ DOM، استخدم `bind:this`. وتبقى القيمة `undefined` إلى أن يُعمل mount للـ component — أي أن عليك قراءتها داخل effect أو معالج حدث (event handler)، لا أثناء تهيئة الـ component:

```svelte
<script>
	/** @type {HTMLCanvasElement} */
	let canvas;

	$effect(() => {
		const ctx = canvas.getContext('2d');
		drawStuff(ctx);
	});
</script>

<canvas bind:this={canvas}></canvas>
```

إذا كان تعبير (expression) [`$derived`]($derived) يقرأ المرجع قبل أن يُعمل mount للعنصر (element)، فصرّح عن المرجع بـ [`$state`]($state). في هذا المثال تكون `context` في البداية `undefined`. وعندما يُسند Svelte العنصر إلى `canvas`، تتحدّث `context` ويصبح الزر مفعّلًا.

<!-- codeblock:start {"title":"Using bind:this with $derived"} -->
```svelte
<!--- file: App.svelte --->
<script>
	/** @type {HTMLCanvasElement | undefined} */
	let canvas = $state();
	const context = $derived(canvas?.getContext('2d'));
</script>

<canvas bind:this={canvas}></canvas>
<button disabled={!context} onclick={() => context?.fillRect(0, 0, 50, 50)}>Draw</button>
```
<!-- codeblock:end -->

تدعم الـ components أيضًا `bind:this`، ما يتيح لك التعامل مع نسخ (instance) الـ component برمجيًا.

```svelte
<!--- file: App.svelte --->
<ShoppingCart bind:this={cart} />

<button onclick={() => cart.empty()}> Empty shopping cart </button>
```

```svelte
<!--- file: ShoppingCart.svelte --->
<script>
	// All instance exports are available on the instance object
	export function empty() {
		// ...
	}
</script>
```

> [!NOTE] عند استخدام [الـ bindings بالدوال](#Function-bindings)، فإن الـ getter مطلوب لضمان تفريغ القيمة الصحيحة (nullify) عند تدمير الـ component أو العنصر.

## `bind:property` للـ components [#bind:property-for-components]

```svelte
bind:property={variable}
```

يمكنك عمل binding مع الـ props الخاصة بالـ component بالصياغة (syntax) نفسها المستخدمة مع العناصر (element).

```svelte
<Keypad bind:value={pin} />
```

مع أن الـ props في Svelte تفاعلية دون binding، فإن هذا الـ reactivity يتدفق افتراضيًا إلى الأسفل فقط، أي إلى داخل الـ component. ويتيح استخدام `bind:property` أن تتدفق التغييرات التي تطرأ على الخاصية (property) من داخل الـ component إلى الخارج.

لجعل خاصية قابلة للـ binding، استخدم الـ rune المسمّى [`$bindable`]($bindable):

```svelte
<script>
	let { readonlyProperty, bindableProperty = $bindable() } = $props();
</script>
```

تصريح الخاصية بأنها bindable يعني أنه _يمكن_ استخدامها مع `bind:`، لا أنه _يجب_ استخدامها معه.

ويمكن أن تكون للخصائص الـ bindable قيمة احتياطية (fallback):

```svelte
<script>
	let { bindableProperty = $bindable('fallback value') } = $props();
</script>
```

تُطبَّق هذه القيمة الاحتياطية _فقط_ عندما لا تكون الخاصية مرتبطة. وعندما تكون الخاصية مرتبطة وتوجد قيمة احتياطية، يُنتظر من الأب أن يوفّر قيمة غير `undefined`، وإلا يُرمى خطأ وقت التشغيل (runtime). وهذا يمنع مواقف يصعب فهمها لا يتضح فيها أي القيمتين تُطبَّق.
