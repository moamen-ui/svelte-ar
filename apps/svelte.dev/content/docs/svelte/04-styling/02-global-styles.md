---
title: "الأنماط العامة"
tags: styles-global
---

## :global(...)

لتطبيق أنماط على محدِّد (selector) واحد بشكل عام، استخدم المعدِّل `:global(...)`:

```svelte
<style>
	:global(body) {
		/* applies to <body> */
		margin: 0;
	}

	div :global(strong) {
		/* applies to all <strong> elements, in any component,
		   that are inside <div> elements belonging
		   to this component */
		color: goldenrod;
	}

	p:global(.big.red) {
		/* applies to all <p> elements belonging to this component
		   with `class="big red"`, even if it is applied
		   programmatically (for example by a library) */
	}
</style>
```

إذا أردت إنشاء @keyframes يمكن الوصول إليها بشكل عام، فعليك أن تبدأ أسماء الـ keyframes بالبادئة `-global-`.

يُحذف الجزء `-global-` عند التصريف، ثم يُشار إلى الـ keyframes في بقية شيفرتك بالاسم `my-animation-name` فقط.

```svelte
<style>
	@keyframes -global-my-animation-name {
		/* code goes here */
	}
</style>
```

## :global

لتطبيق أنماط على مجموعة محدِّدات (selector) بشكل عام، أنشئ كتلة `:global {...}`:

```svelte
<style>
	:global {
		/* applies to every <div> in your application */
		div { ... }

		/* applies to every <p> in your application */
		p { ... }
	}

	.a :global {
		/* applies to every `.b .c .d` element, in any component,
		   that is inside an `.a` element in this component */
		.b .c .d {...}
	}
</style>
```

> [!NOTE] يمكن كتابة المثال الثاني أعلاه أيضًا بالمحدِّد المكافئ `.a :global .b .c .d`، حيث يصبح كل ما بعد `:global` غير محصور النطاق، لكننا نفضّل الصيغة المتداخلة.
