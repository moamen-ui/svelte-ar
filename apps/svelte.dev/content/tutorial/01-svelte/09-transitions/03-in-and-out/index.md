---
title: "in وout"
---

بدلًا من التوجيه (directive) `transition`، يمكن أن يكون للعنصر (element) التوجيه `in` أو `out` أو كلاهما معًا. استورد `fade` إلى جانب `fly`...

```js
/// file: App.svelte
import { +++fade+++, fly } from 'svelte/transition';
```

...ثم استبدل التوجيه `transition` بتوجيهين منفصلين هما `in` و`out`:

```svelte
/// file: App.svelte
<p +++in+++:fly={{ y: 200, duration: 2000 }} +++out:fade+++>
	Flies in, +++fades out+++
</p>
```

في هذه الحالة _لا_ تنعكس الـ transitions.
