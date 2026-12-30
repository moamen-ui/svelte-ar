---
title: {#key ...}
tags: template-key
---

```svelte
<!--- copy: false  --->
{#key expression}...{/key}
```

تزيل كتل (block) key محتواها وتعيد إنشاءه عندما تتغير قيمة تعبير (expression). وعند استخدامها حول الـ components، يؤدي ذلك إلى إنشاء نسخ جديدة منها وإعادة تهيئتها:

```svelte
{#key value}
	<Component />
{/key}
```

وهي مفيدة أيضًا إذا أردت تشغيل transition كلما تغيّرت قيمة:

```svelte
{#key value}
	<div transition:fade>{value}</div>
{/key}
```

يمكنك تتبّع عدة قيم عبر مصفوفة (array) — وسيُعاد إنشاء هذا الـ component عندما يتغير أي من `a` أو `b` أو `c`، لأن تغيّر أي منها يؤدي إلى إعادة حساب المصفوفة نفسها:

```svelte
{#key [a, b, c]}
	<Component />
{/key}
```
