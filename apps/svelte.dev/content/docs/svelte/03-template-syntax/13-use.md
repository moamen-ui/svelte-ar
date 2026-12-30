---
title: use:
---

> [!NOTE]
> أصبحت الـ actions مهملة (deprecated) لصالح [الـ attachments](@attach)، المتاحة منذ Svelte 5.29. يمكنك تحويل الـ actions الحالية إلى attachments باستخدام [`fromAction`](svelte-attachments#fromAction).

الـ actions هي دوال (function) تُستدعى عند عمل mount للعنصر (element). تضيفها بالتوجيه (directive) `use:`، وعادةً تستخدم `$effect` كي تعيد ضبط أي حالة (state) عند عمل unmount للعنصر:

```svelte
<!--- file: App.svelte --->
<script>
	/** @type {import('svelte/action').Action} */
	function myaction(node) {
		// the node has been mounted in the DOM

		$effect(() => {
			// setup goes here

			return () => {
				// teardown goes here
			};
		});
	}
</script>

<div use:myaction>...</div>
```

يمكنك استدعاء الـ action مع وسيط (argument):

```svelte
<!--- file: App.svelte --->
<script>
	/** @type {import('svelte/action').Action} */
	function myaction(node, +++data+++) {
		// ...
	}
</script>

<div use:myaction={+++data+++}>...</div>
```

يُستدعى الـ action مرة واحدة فقط (ولا يُستدعى أثناء الـ server-side rendering)، و_لن_ يعمل من جديد إذا تغيّر الوسيط.

> [!LEGACY]
> قبل ظهور الـ rune المسمّى `$effect`، كان بإمكان الـ actions أن تُرجع كائنًا (object) يحوي الدالتين `update` و`destroy`، وتُستدعى `update` بآخر قيمة للوسيط إذا تغيّر. والأفضل الآن استخدام الـ effects.

## تحديد الأنواع [#Typing]

تستقبل الواجهة (interface) `Action` ثلاثة من معاملات الأنواع (type arguments) الاختيارية: نوع العقدة (node)، ويمكن أن يكون `Element` إذا كان الـ action ينطبق على أي عنصر (element)، ثم المعامل (parameter) الذي يستقبله الـ action، ثم أي معالجات أحداث (event handler) مخصصة ينشئها الـ action:

```svelte
<!--- file: App.svelte --->
<script>
	/**
	 * @type {import('svelte/action').Action<
	 * 	HTMLDivElement,
	 * 	undefined,
	 * 	{
	 * 		onswiperight: (e: CustomEvent) => void;
	 * 		onswipeleft: (e: CustomEvent) => void;
	 * 		// ...
	 * 	}
	 * >}
	 */
	function gestures(node) {
		$effect(() => {
			// ...
			node.dispatchEvent(new CustomEvent('swipeleft'));

			// ...
			node.dispatchEvent(new CustomEvent('swiperight'));
		});
	}
</script>

<div
	use:gestures
	onswipeleft={next}
	onswiperight={prev}
>...</div>
```
