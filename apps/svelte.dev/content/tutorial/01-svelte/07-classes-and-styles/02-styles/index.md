---
title: "التوجيه style"
tags: template-style
---

كما هو الحال مع `class`، يمكنك كتابة السمات (attribute) `style` المضمّنة كما هي، لأن Svelte في حقيقته HTML مع بعض الإضافات الأنيقة:

```svelte
/// file: App.svelte
<button
	class="card"
	+++style="transform: {flipped ? 'rotateY(0)' : ''}; --bg-1: palegoldenrod; --bg-2: black; --bg-3: goldenrod"+++
	onclick={() => flipped = !flipped}
>
```

وحين تكثر الأنماط قد يبدو الأمر فوضويًا بعض الشيء. ويمكننا ترتيبه باستخدام التوجيه (directive) `style:`:

```svelte
/// file: App.svelte
<button
	class="card"
+++	style:transform={flipped ? 'rotateY(0)' : ''}
	style:--bg-1="palegoldenrod"
	style:--bg-2="black"
	style:--bg-3="goldenrod"+++
	onclick={() => flipped = !flipped}
>
```
