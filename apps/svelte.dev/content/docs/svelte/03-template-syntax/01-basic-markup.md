---
title: "أساسيات الـ markup"
---

يمكنك أن تعدّ الـ markup داخل الـ component في Svelte بمثابة «HTML++».

## الوسوم [#Tags]

الوسم (tag) المكتوب بأحرف صغيرة، مثل `<div>`، يمثّل عنصر HTML عاديًا (element). أما الوسم الذي يبدأ بحرف كبير أو يستخدم الصيغة النقطية، مثل `<Widget>` أو `<my.stuff>`، فيشير إلى _component_.

```svelte
<script>
	import Widget from './Widget.svelte';
</script>

<div>
	<Widget />
</div>
```

## سمات العناصر [#Element-attributes]

تعمل السمات (attribute) افتراضيًا تمامًا مثل نظيراتها في HTML.

```svelte
<div class="foo">
	<button disabled>can't touch this</button>
</div>
```

وكما في HTML، يمكن كتابة القيم دون علامات اقتباس.

<!-- prettier-ignore -->
```svelte
<input type=checkbox />
```

يمكن أن تحتوي قيم السمات على تعبيرات (expression) JavaScript.

```svelte
<a href="page/{p}">page {p}</a>
```

أو تكون هي نفسها تعبيرات JavaScript.

```svelte
<button disabled={!clickable}>...</button>
```

تُضاف السمات المنطقية (boolean) إلى العنصر (element) إذا كانت قيمتها [truthy](https://developer.mozilla.org/en-US/docs/Glossary/Truthy)، وتُستبعد إذا كانت [falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy).

وتُضاف كل السمات الأخرى ما لم تكن قيمتها [فارغة](https://developer.mozilla.org/en-US/docs/Glossary/Nullish) (nullish)، أي `null` أو `undefined`.

```svelte
<input required={false} placeholder="This input field is not required" />
<div title={null}>This div has no title attribute</div>
```

> [!NOTE] وضع تعبير مفرد بين علامات اقتباس لا يغيّر طريقة تحليل القيمة، لكنه في Svelte 6 سيؤدي إلى تحويل القيمة إلى سلسلة نصية (string):
>
> <!-- prettier-ignore -->
> ```svelte
> <button disabled="{number !== 42}">...</button>
> ```

عندما يتطابق اسم السمة مع قيمتها (`name={name}`)، يمكنك استبدال ذلك بـ `{name}`.

```svelte
<button {disabled}>...</button>
<!-- equivalent to
<button disabled={disabled}>...</button>
-->
```

تقبل عناصر النماذج (form) (`<input>` و`<textarea>`، ومنذ الإصدار 5.57.0 أيضًا `<select>`) السمتين `defaultValue` و`defaultChecked` (لمربعات الاختيار وأزرار الراديو). وتحدّد هاتان السمتان ما يحدث عند [إعادة تعيين](/playground/untitled#H4sIAAAAAAAAE22PwWrDMAyGXyX8Z7PcQxIoe4Medpl3cByFhTlysOStofTdi9sEethJ4pf08ekKdguhwUiTy0E_XMhUOR6rPXj_Jv9DIwymOZCg-bxCt7WclADmAJzW9U1-KWjJBif0X-4jK7EKGrRTTEtv2Wo785q1KvudRRZKpbU4FB5OnYXjyNsSs1hU9etl8eksfFEd4sXiYEkexKd5eIHt_xyAIatGPgiJhNSiP5fa1s9hb7mtH7IwULooGk2Zbl8G6ubwN_OIZnJByMDJxv45N_BZNC5n4pESpX3ndgeZS_rqcgEAAA) النموذج.

## الـ props الخاصة بالـ component [#Component-props]

جرت العادة أن تُسمّى القيم الممرّرة إلى الـ components «خصائص (property)» أو _props_، لا «سمات (attribute)»، فالسمات ميزة من ميزات الـ DOM.

وكما في العناصر، يمكن استبدال `name={name}` بالصيغة المختصرة `{name}`.

```svelte
<Widget foo={bar} answer={42} text="hello" />
```

## سمات الـ spread [#Spread-attributes]

تتيح _سمات الـ spread_ تمرير عدة سمات (attribute) أو props إلى عنصر (element) أو component دفعة واحدة.

يمكن أن تكون للعنصر أو الـ component عدة سمات spread، تتخللها سمات عادية. والترتيب مهم: إذا وُجدت `things.a` فستتقدّم على `a="b"`، بينما تتقدّم `c="d"` على `things.c`:

```svelte
<Widget a="b" {...things} c="d" />
```

## الأحداث [#Events]

يمكنك الاستماع إلى أحداث (event) الـ DOM بإضافة سمات (attribute) تبدأ بـ `on` إلى العنصر (element). فللاستماع إلى الحدث `click`، أضف السمة `onclick` إلى الزر:

```svelte
<button onclick={() => console.log('clicked')}>click me</button>
```

سمات الأحداث حسّاسة لحالة الأحرف. فالسمة `onclick` تستمع إلى الحدث `click`، أما `onClick` فتستمع إلى الحدث `Click`، وهو حدث مختلف. وبذلك يمكنك الاستماع إلى أحداث مخصصة تحتوي أسماؤها على أحرف كبيرة.

ولأن الأحداث ليست سوى سمات، فتنطبق عليها القواعد نفسها:

- يمكنك استخدام الصيغة المختصرة: `<button {onclick}>click me</button>`
- ويمكنك تطبيق الـ spread عليها: `<button {...thisSpreadContainsEventAttributes}>click me</button>`

من حيث التوقيت، تعمل سمات الأحداث دائمًا بعد الأحداث الصادرة عن الـ bindings (فمثلًا يعمل `oninput` دائمًا بعد تحديث `bind:value`). وداخليًا، تُربط بعض المعالجات (handler) مباشرةً بـ `addEventListener`، بينما يُفوَّض بعضها الآخر (_delegated_).

عند استخدام سمتي الحدثين `ontouchstart` و`ontouchmove`، تكون المعالجات [passive](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#using_passive_listeners) لتحسين الأداء. ويحسّن ذلك الاستجابة كثيرًا، إذ يسمح للمتصفح بتمرير المستند فورًا بدلًا من انتظار معرفة ما إذا كان المعالج سيستدعي `event.preventDefault()`.

وفي الحالات النادرة جدًا التي تحتاج فيها إلى منع هذه السلوكيات الافتراضية، استخدم [`on`](svelte-events#on) بدلًا من ذلك (مثلًا داخل [attachment](@attach)).

### تفويض الأحداث [#Event-delegation]

لتقليل استهلاك الذاكرة وتحسين الأداء، يستخدم Svelte أسلوبًا يسمى تفويض الأحداث (event delegation). ومعناه أنه في بعض الأحداث — انظر القائمة أدناه — يتولى مستمع (listener) واحد عند جذر التطبيق تشغيل أي معالجات على مسار الحدث.

وهناك أمور ينبغي الانتباه لها:

- عند عمل dispatch لحدث يدويًا مع وجود مستمع مُفوَّض، احرص على ضبط الخيار `{ bubbles: true }`، وإلا فلن يصل الحدث إلى جذر التطبيق
- عند استخدام `addEventListener` مباشرةً، تجنّب استدعاء `stopPropagation`، وإلا فلن يصل الحدث إلى جذر التطبيق ولن تُستدعى المعالجات. وبالمثل، فإن المعالجات المضافة يدويًا داخل جذر التطبيق ستعمل _قبل_ المعالجات المضافة بصورة تصريحية في مستوى أعمق من الـ DOM (مثل `onclick={...}`)، في مرحلتَي الـ capturing والـ bubbling معًا. ولهذه الأسباب يُفضَّل استخدام الدالة `on` المستوردة من `svelte/events` بدلًا من `addEventListener`، لأنها تضمن الحفاظ على الترتيب ومعالجة `stopPropagation` معالجة صحيحة.

المعالجات التالية هي التي تُفوَّض:

- `beforeinput`
- `click`
- `change`
- `dblclick`
- `contextmenu`
- `focusin`
- `focusout`
- `input`
- `keydown`
- `keyup`
- `mousedown`
- `mousemove`
- `mouseout`
- `mouseover`
- `mouseup`
- `pointerdown`
- `pointermove`
- `pointerout`
- `pointerover`
- `pointerup`
- `touchend`
- `touchmove`
- `touchstart`

## التعبيرات النصية [#Text-expressions]

يمكن تضمين تعبير (expression) JavaScript كنص بإحاطته بأقواس معقوصة.

```svelte
{expression}
```

التعبيرات التي قيمتها `null` أو `undefined` تُحذف، أما غيرها فتُحوَّل [إلى سلاسل نصية (string)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#string_coercion).

ولكتابة الأقواس المعقوصة داخل الـ template في Svelte، استخدم سلاسل [HTML entity](https://developer.mozilla.org/docs/Glossary/Entity) الخاصة بها: `&lbrace;` أو `&lcub;` أو `&#123;` للقوس `{`، و`&rbrace;` أو `&rcub;` أو `&#125;` للقوس `}`.

وإذا كنت تستخدم تعبيرًا نمطيًا (`RegExp`) بـ [الصيغة الحرفية](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp#literal_notation_and_constructor)، فعليك لفّه بين قوسين.

<!-- prettier-ignore -->
```svelte
<h1>Hello {name}!</h1>
<p>{a} + {b} = {a + b}.</p>

<div>{(/^[A-Za-z ]+$/).test(value) ? x : y}</div>
```

يُحوَّل التعبير إلى سلسلة نصية ويُهرَّب لمنع حقن الشيفرة. وإذا أردت عرض HTML، فاستخدم الوسم `{@html}` بدلًا من ذلك.

```svelte
{@html potentiallyUnsafeHtmlString}
```

> [!NOTE] احرص على تهريب السلسلة النصية الممرّرة، أو على ألا تملأها إلا بقيم تتحكم فيها أنت، وذلك لمنع [هجمات XSS](https://owasp.org/www-community/attacks/xss/)

## التعليقات [#Comments]

يمكنك استخدام تعليقات HTML داخل الـ components.

```svelte
<!-- this is a comment! --><h1>Hello world</h1>
```

التعليقات التي تبدأ بـ `svelte-ignore` تعطّل التحذيرات الخاصة بالكتلة (block) التالية من الـ markup. وغالبًا ما تكون هذه التحذيرات متعلقة بإمكانية الوصول (accessibility)، فتأكد من أنك تعطّلها لسبب وجيه.

```svelte
<!-- svelte-ignore a11y_autofocus -->
<input bind:value={name} autofocus />
```

ويمكنك إضافة تعليق خاص يبدأ بـ `@component`، فيظهر عند تمرير المؤشر فوق اسم الـ component في الملفات الأخرى.

````svelte
<!--
@component
- You can use markdown here.
- You can also use code blocks here.
- Usage:
  ```html
  <Main name="Aretha">
  ```
-->
<script>
	let { name } = $props();
</script>

<main>
	<h1>
		Hello, {name}
	</h1>
</main>
````

ويمكنك أيضًا وضع تعليقات بأسلوب JavaScript داخل الوسوم، بين السمات (attribute).

```svelte
<div
  // this is a comment!
  data-foo="bar"
>
  foo bar
</div>
```
