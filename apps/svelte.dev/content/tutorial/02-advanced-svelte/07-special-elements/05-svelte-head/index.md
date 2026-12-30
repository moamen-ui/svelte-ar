---
title: <svelte:head>
---

يتيح لك العنصر (element) `<svelte:head>` إدراج عناصر داخل `<head>` في مستندك. ويفيد هذا مع الوسمين (tag) `<title>` و`<meta>` مثلًا، وهما أساسيان لتحسين الظهور في محركات البحث (SEO).

ولأن عرض هذين الوسمين صعب في سياق هذا الدليل، سنستخدمه لغرض آخر، وهو تحميل ملفات الأنماط (stylesheet).

```svelte
/// file: App.svelte
<script>
	const themes = ['margaritaville', 'retrowave', 'spaaaaace', 'halloween'];
	let selected = $state(themes[0]);
</script>

+++<svelte:head>
	<link rel="stylesheet" href="/tutorial/stylesheets/{selected}.css" />
</svelte:head>+++

<h1>Welcome to my site!</h1>
```

> [!NOTE] في وضع الـ SSR، يُرجَع محتوى `<svelte:head>` منفصلًا عن بقية الـ HTML.
