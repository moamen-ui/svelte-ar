---
title: transition:
tags: transitions
---

يبدأ الـ _transition_ عندما يدخل عنصر (element) إلى الـ DOM أو يخرج منه نتيجة تغيّر في الحالة (state).

عندما تخرج كتلة (block) من الـ DOM بـ transition، مثل كتلة `{#if ...}`، تبقى جميع العناصر داخلها، بما في ذلك العناصر التي ليست لها transitions خاصة بها، في الـ DOM إلى أن تكتمل كل الـ transitions الموجودة في الكتلة.

يشير التوجيه (directive) `transition:` إلى transition _ثنائي الاتجاه_ (bidirectional)، أي أنه يمكن عكسه بسلاسة أثناء تشغيله.

```svelte
<script>
	+++import { fade } from 'svelte/transition';+++

	let visible = $state(false);
</script>

<button onclick={() => visible = !visible}>toggle</button>

{#if visible}
	<div +++transition:fade+++>fades in and out</div>
{/if}
```

## المحلية والعامة [#Local-vs-global]

الـ transitions محلية (local) افتراضيًا. يُشغَّل الـ transition المحلي فقط عند إنشاء الكتلة (block) التي ينتمي إليها أو إزالتها، و_لا_ يُشغَّل عند إنشاء الكتل الأب (parent) أو إزالتها.

```svelte
{#if x}
	{#if y}
		<p transition:fade>fades in and out only when y changes</p>

		<p transition:fade|global>fades in and out when x or y change</p>
	{/if}
{/if}
```

## الـ transitions المدمجة [#Built-in-transitions]

يمكنك استيراد مجموعة من الـ transitions المدمجة من الـ module المسمّى [`svelte/transition`](svelte-transition).

## معاملات الـ transition [#Transition-parameters]

يمكن أن تكون للـ transitions معاملات (parameter).

(القوسان المعقوصان المزدوجان `{{curlies}}` ليسا صياغة (syntax) خاصة، بل هذا كائن (object) حرفي داخل وسم تعبير (expression tag).)

```svelte
{#if visible}
	<div transition:fade={{ duration: 2000 }}>fades in and out over two seconds</div>
{/if}
```

## إمكانية الوصول [#Accessibility]

تعمل الـ transitions عبر [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) وليس عبر CSS. لذلك لا تؤثر فيها قاعدة `@media (prefers-reduced-motion: reduce)` العامة التي تصفّر `transition-duration` و`animation-duration`.

استخدم [`prefersReducedMotion`](svelte-motion#prefersReducedMotion) لتعديل الـ transition وفقًا لذلك (أو تعطيله تمامًا) للأجهزة التي تطلب تقليل الحركة.

## دوال الـ transition المخصصة [#Custom-transition-functions]

```js
/// copy: false
// @noErrors
transition = (node: HTMLElement, params: any, options: { direction: 'in' | 'out' | 'both' }) => {
	delay?: number,
	duration?: number,
	easing?: (t: number) => number,
	css?: (t: number, u: number) => string,
	tick?: (t: number, u: number) => void
}
```

يمكن أن تستخدم الـ transitions دوال (function) مخصصة. فإذا كان الكائن (object) المُرجَع يحتوي على الدالة `css`، فسيولّد Svelte إطارات مفتاحية (keyframes) لـ [web animation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API).

الوسيط (argument) `t` الذي يُمرَّر إلى `css` هو تقدّم الـ transition بعد تطبيق دالة [`easing`](svelte-easing). تعمل الـ transitions من نوع _in_ من `0` إلى `1`، وتعمل الـ transitions من نوع _out_ من `1` إلى `0`، أي أن `1` هي الحالة (state) الطبيعية للعنصر (element)، كما لو لم تُطبَّق أي transition. وقد تجعل دوال الـ easing مثل `elasticOut` قيمة `t` تخرج عن هذا النطاق. أما الوسيط `u` فيساوي `1 - t`.

تُستدعى الدالة مرارًا _قبل_ بدء الـ transition، بقيم مختلفة لـ `t` و`u`.

```svelte
<!--- file: App.svelte --->
<script>
	import { elasticOut } from 'svelte/easing';

	/** @type {boolean} */
	export let visible;

	/**
	 * @param {HTMLElement} node
	 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number }} params
	 */
	function whoosh(node, params) {
		const existingTransform = getComputedStyle(node).transform.replace('none', '');

		return {
			delay: params.delay || 0,
			duration: params.duration || 400,
			easing: params.easing || elasticOut,
			css: (t, u) => `transform: ${existingTransform} scale(${t})`
		};
	}
</script>

{#if visible}
	<div in:whoosh>whooshes in</div>
{/if}
```

ويمكن للدالة المخصصة أن تُرجع أيضًا دالة `tick`، تُستدعى _أثناء_ الـ transition بالوسيطين `t` و`u` نفسيهما.

> [!NOTE] إذا أمكنك استخدام `css` بدلًا من `tick`، ففعل ذلك، لأن الـ web animations يمكن أن تعمل خارج الخيط الرئيسي (main thread)، فتمنع التقطّع على الأجهزة الأبطأ.

```svelte
<!--- file: App.svelte --->
<script>
	export let visible = false;

	/**
	 * @param {HTMLElement} node
	 * @param {{ speed?: number }} params
	 */
	function typewriter(node, { speed = 1 }) {
		const valid = node.childNodes.length === 1 && node.childNodes[0].nodeType === Node.TEXT_NODE;

		if (!valid) {
			throw new Error(`This transition only works on elements with a single text node child`);
		}

		const text = node.textContent;
		const duration = text.length / (speed * 0.01);

		return {
			duration,
			tick: (t) => {
				const i = ~~(text.length * t);
				node.textContent = text.slice(0, i);
			}
		};
	}
</script>

{#if visible}
	<p in:typewriter={{ speed: 1 }}>The quick brown fox jumps over the lazy dog</p>
{/if}
```

وإذا أرجع الـ transition دالة بدلًا من كائن transition، فستُستدعى هذه الدالة في الـ microtask التالي. وهذا يتيح للـ transitions أن تتنسّق مع بعضها، فتصبح [تأثيرات crossfade](/tutorial/deferred-transitions) ممكنة.

وتستقبل دوال الـ transition أيضًا وسيطًا ثالثًا هو `options`، يحتوي على معلومات عن الـ transition.

القيم المتاحة في الكائن `options` هي:

- `direction` - إحدى القيم `in` أو `out` أو `both`، بحسب نوع الـ transition

## أحداث الـ transition [#Transition-events]

يعمل العنصر (element) الذي له transitions dispatch للأحداث (event) التالية، إضافةً إلى أحداث الـ DOM القياسية:

- `introstart`
- `introend`
- `outrostart`
- `outroend`

```svelte
{#if visible}
	<p
		transition:fly={{ y: 200, duration: 2000 }}
		onintrostart={() => (status = 'intro started')}
		onoutrostart={() => (status = 'outro started')}
		onintroend={() => (status = 'intro ended')}
		onoutroend={() => (status = 'outro ended')}
	>
		Flies in and out
	</p>
{/if}
```
