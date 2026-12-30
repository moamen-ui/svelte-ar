---
title: "الـ snippets كـ props ضمنية"
---

تسهيلًا للكتابة، تصبح الـ snippets المصرَّح عنها مباشرةً داخل الـ components props _على_ تلك الـ components. خذ الـ snippets المسمّاة `header` و`row` وانقلها إلى داخل `<FilteredList>`:

```svelte
/// file: App.svelte
<FilteredList
	data={colors}
	field="name"
	{header}
	{row}
>
	+++{#snippet header()}...{/snippet}+++

	+++{#snippet row(d)}...{/snippet}+++
</FilteredList>

---{#snippet header()}...{/snippet}---

---{#snippet row(d)}...{/snippet}---
```

يمكننا الآن حذفها من الـ props الصريحة:

```svelte
/// file: App.svelte
<FilteredList data={colors} field="name" ---{header} {row}--->
	{#snippet header()}...{/snippet}

	{#snippet row(d)}...{/snippet}
</FilteredList>
```

أي محتوى داخل الـ component وليس جزءًا من snippet مصرَّح عنه يصبح snippet خاصًا اسمه `children`. وبما أن `header` بلا معاملات (parameter)، يمكننا تحويله إلى `children` بإزالة وسوم الكتلة (block)...

```svelte
/// file: App.svelte
---{#snippet header()}---
<header>
	<span class="color"></span>
	<span class="name">name</span>
	<span class="hex">hex</span>
	<span class="rgb">rgb</span>
	<span class="hsl">hsl</span>
</header>
---{/snippet}---
```

...وإعادة تسمية الـ prop المسمّى `header` إلى `children` في الجهة الأخرى:

```svelte
/// file: FilteredList.svelte
<script>
	let { data, field, +++children+++, row } = $props();

	// ...
</script>
```

```svelte
/// file: FilteredList.svelte
<div class="header">
	+++{@render children()}+++
</div>
```
