---
title: "أحداث الـ transition"
---

قد يفيد أن تعرف متى تبدأ الـ transitions ومتى تنتهي. يعمل Svelte dispatch لأحداث (event) يمكنك الاستماع إليها مثل أي حدث DOM آخر:

```svelte
/// file: App.svelte
<p
	transition:fly={{ y: 200, duration: 2000 }}
+++	onintrostart={() => status = 'intro started'}
	onoutrostart={() => status = 'outro started'}
	onintroend={() => status = 'intro ended'}
	onoutroend={() => status = 'outro ended'}+++
>
	Flies in and out
</p>
```
