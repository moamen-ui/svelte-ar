---
title: "الـ transitions المخصصة بالـ CSS"
---

يضم الـ module المسمّى `svelte/transition` حفنة من الـ transitions المدمجة، لكن من السهل جدًا إنشاء transition خاص بك. وعلى سبيل المثال، هذا هو مصدر الـ transition المسمّى `fade`:

```js
function fade(node, { delay = 0, duration = 400 }) {
	const o = +getComputedStyle(node).opacity;

	return {
		delay,
		duration,
		css: (t) => `opacity: ${t * o}`
	};
}
```

تأخذ الدالة (function) وسيطين (argument) — الـ node الذي يُطبَّق عليه الـ transition، وأي معاملات مُرِّرت إليه — وتُرجع كائن (object) transition يمكن أن تكون له الخصائص (property) التالية:

- `delay` — عدد المللي ثانية قبل أن يبدأ الـ transition
- `duration` — مدة الـ transition بالمللي ثانية
- `easing` — دالة easing على الصورة `p => t` (انظر الفصل عن الـ [tween](/tutorial/svelte/tweens))
- `css` — دالة على الصورة `(t, u) => css` حيث `u === 1 - t`
- `tick` — دالة على الصورة `(t, u) => {...}` لها تأثير ما في الـ node

تكون قيمة `t` هي `0` عند بداية الـ intro أو نهاية الـ outro، و`1` عند نهاية الـ intro أو بداية الـ outro.

في أغلب الأحيان ينبغي أن تُرجع الخاصية `css` و_ألّا_ تُرجع الخاصية `tick`، لأن الـ CSS animations تعمل خارج الخيط الرئيسي (main thread) تفاديًا للتقطّع (jank) قدر الإمكان. ويعمل Svelte على «محاكاة» الـ transition وبناء CSS animation، ثم يتركه يعمل.

فمثلًا، يولّد الـ transition المسمّى `fade` الـ CSS animation التالي، وهو يشبه هذا:

<!-- prettier-ignore-start -->
```css
0% { opacity: 0 }
10% { opacity: 0.1 }
20% { opacity: 0.2 }
/* ... */
100% { opacity: 1 }
```
<!-- prettier-ignore-end -->

ويمكننا أن نكون أكثر إبداعًا من ذلك بكثير. فلنصنع شيئًا مُسرفًا حقًا:

```svelte
/// file: App.svelte
<script>
	import { fade } from 'svelte/transition';
	+++import { elasticOut } from 'svelte/easing';+++

	let visible = $state(true);

	function spin(node, { duration }) {
		return {
			duration,
			css: (t, u) => +++{
				const eased = elasticOut(t);

				return `
					transform: scale(${eased}) rotate(${eased * 1080}deg);
					color: hsl(
						${Math.trunc(t * 360)},
						${Math.min(100, 1000 * u)}%,
						${Math.min(50, 500 * u)}%
					);`
			}+++
		};
	}
</script>
```

تذكّر: مع القوة الكبيرة تأتي المسؤولية الكبيرة.
