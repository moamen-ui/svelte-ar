---
title: animate:
---

يبدأ الـ animation عند إعادة ترتيب محتويات [كتلة each ذات المفتاح](each#Keyed-each-blocks). لا تعمل الـ animations عند إضافة عنصر (element) أو إزالته، بل فقط عندما يتغير فهرس (index) عنصر بيانات موجود أصلًا داخل كتلة (block) each. ويجب أن يكون توجيه (directive) animate على عنصر هو ابن مباشر (_immediate_ child) لكتلة each ذات المفتاح.

يمكن استخدام الـ animations مع [دوال (function) الـ animation المدمجة](svelte-animate) في Svelte، أو مع [دوال الـ animation المخصصة](#Custom-animation-functions).

```svelte
<!-- When `list` is reordered the animation will run -->
{#each list as item, index (item)}
	<li animate:flip>{item}</li>
{/each}
```

## معاملات الـ animation [#Animation-Parameters]

كما هي الحال مع الـ actions والـ transitions، يمكن أن تكون للـ animations معاملات (parameter).

(القوسان المعقوصان المزدوجان `{{curlies}}` ليسا صياغة (syntax) خاصة، بل هذا كائن (object) حرفي داخل وسم تعبير (expression tag).)

```svelte
{#each list as item, index (item)}
	<li animate:flip={{ delay: 500 }}>{item}</li>
{/each}
```

## دوال الـ animation المخصصة [#Custom-animation-functions]

```js
/// copy: false
// @noErrors
animation = (node: HTMLElement, { from: DOMRect, to: DOMRect } , params: any) => {
	delay?: number,
	duration?: number,
	easing?: (t: number) => number,
	css?: (t: number, u: number) => string,
	tick?: (t: number, u: number) => void
}
```

يمكن أن تستخدم الـ animations دوال (function) مخصصة تستقبل وسائط (argument) هي: `node`، وكائنًا (object) مسمّى `animation`، وأي `parameters`. والوسيط `animation` كائن يحتوي على الخاصيتين (property) `from` و`to`، تحمل كل منهما [DOMRect](https://developer.mozilla.org/en-US/docs/Web/API/DOMRect#Properties) يصف موضع العنصر (element) وأبعاده في موضعيه `start` و`end`. فالخاصية `from` هي الـ DOMRect للعنصر في موضعه الابتدائي، والخاصية `to` هي الـ DOMRect للعنصر في موضعه النهائي بعد إعادة ترتيب القائمة وتحديث الـ DOM.

وإذا كان الكائن المُرجَع يحتوي على الدالة `css`، فسينشئ Svelte [web animation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) يعمل على العنصر.

الوسيط `t` الذي يُمرَّر إلى `css` قيمة تتدرج من `0` إلى `1` بعد تطبيق دالة `easing`. أما الوسيط `u` فيساوي `1 - t`.

تُستدعى الدالة مرارًا _قبل_ بدء الـ animation، بقيم مختلفة لـ `t` و`u`.

<!-- TODO: Types -->

```svelte
<!--- file: App.svelte --->
<script>
	import { cubicOut } from 'svelte/easing';

	/**
	 * @param {HTMLElement} node
	 * @param {{ from: DOMRect; to: DOMRect }} states
	 * @param {any} params
	 */
	function whizz(node, { from, to }, params) {
		const dx = from.left - to.left;
		const dy = from.top - to.top;

		const d = Math.sqrt(dx * dx + dy * dy);

		return {
			delay: 0,
			duration: Math.sqrt(d) * 120,
			easing: cubicOut,
			css: (t, u) => `transform: translate(${u * dx}px, ${u * dy}px) rotate(${t * 360}deg);`
		};
	}
</script>

{#each list as item, index (item)}
	<div animate:whizz>{item}</div>
{/each}
```

ويمكن للدالة المخصصة أن تُرجع أيضًا دالة `tick`، تُستدعى _أثناء_ الـ animation بالوسيطين `t` و`u` نفسيهما.

> [!NOTE] إذا أمكنك استخدام `css` بدلًا من `tick`، ففعل ذلك، لأن الـ web animations يمكن أن تعمل خارج الخيط الرئيسي (main thread)، فتمنع التقطّع على الأجهزة الأبطأ.

```svelte
<!--- file: App.svelte --->
<script>
	import { cubicOut } from 'svelte/easing';

	/**
	 * @param {HTMLElement} node
	 * @param {{ from: DOMRect; to: DOMRect }} states
	 * @param {any} params
	 */
	function whizz(node, { from, to }, params) {
		const dx = from.left - to.left;
		const dy = from.top - to.top;

		const d = Math.sqrt(dx * dx + dy * dy);

		return {
			delay: 0,
			duration: Math.sqrt(d) * 120,
			easing: cubicOut,
			tick: (t, u) => Object.assign(node.style, { color: t > 0.5 ? 'Pink' : 'Blue' })
		};
	}
</script>

{#each list as item, index (item)}
	<div animate:whizz>{item}</div>
{/each}
```
