---
title: <svelte:head>
---

```svelte
<svelte:head>...</svelte:head>
```

يتيح لك هذا العنصر (element) إدراج عناصر في `document.head`. وأثناء الـ server-side rendering يُتاح محتوى `head` منفصلًا عن محتوى `body` الرئيسي.

وكما في `<svelte:window>` و`<svelte:document>` و`<svelte:body>`، لا يجوز أن يظهر هذا العنصر إلا على المستوى الأعلى من الـ component، ولا يجوز وضعه داخل كتلة (block) أو عنصر آخر.

```svelte
<svelte:head>
	<title>Hello world!</title>
	<meta name="description" content="This is where the description goes for SEO" />
</svelte:head>
```
