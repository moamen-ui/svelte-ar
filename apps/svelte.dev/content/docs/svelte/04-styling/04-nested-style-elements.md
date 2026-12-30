---
title: "عناصر <style> المتداخلة"
---

لا يجوز أن يوجد في الـ component إلا وسم `<style>` واحد على المستوى الأعلى.

لكن يمكن وضع وسم `<style>` داخل عناصر (element) أخرى أو داخل كتل (block) منطقية.

عندئذٍ يُدرج وسم `<style>` في الـ DOM كما هو، دون حصر نطاقه أو أي معالجة أخرى.

```svelte
<div>
	<style>
		/* this style tag will be inserted as-is */
		div {
			/* this will apply to all `<div>` elements in the DOM */
			color: red;
		}
	</style>
</div>
```
