---
title: <svelte:fragment>
---

يتيح لك العنصر (element) `<svelte:fragment>` وضع المحتوى في [slot مسمّى](legacy-slots) دون لفّه بعنصر DOM حاوٍ. وهذا يُبقي تدفق العناصر في مستندك سليمًا.

```svelte
<!--- file: Widget.svelte --->
<div>
	<slot name="header">No header was provided</slot>
	<p>Some content between header and footer</p>
	<slot name="footer" />
</div>
```

```svelte
<!--- file: App.svelte --->
<script>
	import Widget from './Widget.svelte';
</script>

<Widget>
	<h1 slot="header">Hello</h1>
	<svelte:fragment slot="footer">
		<p>All rights reserved.</p>
		<p>Copyright (c) 2019 Svelte Industries</p>
	</svelte:fragment>
</Widget>
```

> [!NOTE]
> في Svelte 5 وما بعده، لم يعد لهذا المفهوم داعٍ، لأن الـ snippets لا تنشئ عنصرًا يلفّ محتواها
