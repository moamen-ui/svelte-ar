---
title: "كتل key"
tags: template-key
---

تدمّر كتل key محتواها وتعيد إنشاءه عندما تتغير قيمة تعبير (expression). وهذا مفيد إذا أردت أن يشغّل العنصر (element) الـ transition الخاص به كلما تغيّرت قيمة، لا عند دخوله إلى الـ DOM أو خروجه منه فقط.

نريد هنا، مثلًا، تشغيل الـ transition المسمّى `typewriter` من `transition.js` كلما تغيّرت رسالة التحميل، أي `i`. لفّ العنصر `<p>` بكتلة key:

```svelte
/// file: App.svelte
+++{#key i}+++
	<p in:typewriter={{ speed: 10 }}>
		{messages[i] || ''}
	</p>
+++{/key}+++
```
