---
title: "تمرير الـ snippets إلى الـ components"
---

بما أن الـ snippets — مثل الدوال (function) — مجرد قيم، فيمكن تمريرها إلى الـ components بوصفها props.

خذ الـ component المسمّى `<FilteredList>`. وظيفته ترشيح `data` التي تُمرَّر إليه، لكن لا رأي له في كيفية عرض تلك البيانات — فتلك مسؤولية الـ component الأب.

لدينا بالفعل بعض الـ snippets المعرَّفة. ابدأ بتمريرها إلى `<FilteredList>`:

```svelte
/// file: App.svelte
<FilteredList
	data={colors}
	field="name"
	+++{header}+++
	+++{row}+++
></FilteredList>
```

ثم، في الجهة الأخرى، صرّح عن `header` و`row` بوصفهما props:

```svelte
/// file: FilteredList.svelte
<script>
	let { data, field, +++header, row+++ } = $props();

	// ...
</script>
```

وأخيرًا، استبدل المحتوى النائب (placeholder) بوسوم render:

```svelte
/// file: FilteredList.svelte
<div class="header">
	+++{@render header()}+++
</div>

<div class="content">
	{#each filtered as d}
		+++{@render row(d)}+++
	{/each}
</div>
```

لن تضطر بعد الآن إلى حفظ الرمز السداسي (hex) للون `MistyRose` أو `PeachPuff`.
