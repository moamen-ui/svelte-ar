---
title: "المعالجات المضمّنة"
---

يمكنك أيضًا التصريح عن معالجات الأحداث (event handler) بصورة مضمّنة (inline):

```svelte
/// file: App.svelte
<script>
	let m = $state({ x: 0, y: 0 });

	---function onpointermove(event) {
		m.x = event.clientX;
		m.y = event.clientY;
	}---
</script>

<div
	onpointermove={+++(event) => {
		m.x = event.clientX;
		m.y = event.clientY;
	}+++}
	role="presentation"
>
	The pointer is at {m.x} x {m.y}
</div>
```
