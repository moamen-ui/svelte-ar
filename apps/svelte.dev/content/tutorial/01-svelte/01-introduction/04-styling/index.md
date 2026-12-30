---
title: "التنسيق"
tags: styles-scoped
---

كما في HTML، يمكنك إضافة وسم `<style>` إلى الـ component. فلنضف بعض الأنماط إلى العنصر (element) `<p>`:

```svelte
/// file: App.svelte
<p>This is a paragraph.</p>

<style>
+++	p {
		color: goldenrod;
		font-family: 'Comic Sans MS', cursive;
		font-size: 2em;
	}+++
</style>
```

والمهم أن هذه القواعد _محصورة النطاق في الـ component_. فلن تغيّر عن طريق الخطأ نمط عناصر `<p>` في أماكن أخرى من تطبيقك، كما سنرى في الخطوة التالية.
