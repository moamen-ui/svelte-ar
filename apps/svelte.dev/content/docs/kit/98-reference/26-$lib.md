---
title: '#lib'
tags: lib
---

عند إنشاء مشروع SvelteKit جديد عبر [الـ CLI المسمّى `sv`](/docs/cli/overview)، يُنشئ الـ CLI تلقائيًا اسمًا بديلًا للاستيراد (alias) هو `#lib` لمجلد `src/lib`، وذلك بإضافة ما يلي إلى ملف `package.json`:

```json
{
	"imports": {
		"#lib": "./src/lib/index.js",
		"#lib/*": "./src/lib/*"
	}
}
```

تعتمد البادئة (prefix) `#` على ميزة [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) المدمجة في Node، التي تحجز `#` للأسماء البديلة الداخلية للـ package. ويتعامل Vite وTypeScript معها بصورة أصلية.

> [!LEGACY]
> كان هذا الاسم البديل سابقًا `$lib`، وكان SvelteKit يضبطه تلقائيًا. أما الآن فهو `#lib`، ويجب التصريح عنه في الحقل `imports` من ملف `package.json`. فيصبح `import { foo } from '$lib/foo.js'` هكذا: `import { foo } from '#lib/foo.js'`.

```svelte
<!--- file: src/lib/Component.svelte --->
A reusable component
```

```svelte
<!--- file: src/routes/+page.svelte --->
<script>
	import Component from '#lib/Component.svelte';
</script>

<Component />
```
