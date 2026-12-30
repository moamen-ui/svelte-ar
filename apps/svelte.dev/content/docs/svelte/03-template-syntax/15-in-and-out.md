---
title: "‎in:‎ و‎out:‎"
tags: transitions
---

التوجيهان (directive) `in:` و`out:` مطابقان لـ [`transition:`](transition)، إلا أن الـ transitions الناتجة عنهما ليست ثنائية الاتجاه (bidirectional). فإذا بدأ الـ outro للكتلة (block) أثناء تشغيل `in` transition، فإن الـ `in` transition يواصل «تشغيله» بالتوازي مع الـ `out` transition بدلًا من أن ينعكس. وإذا أُلغي `out` transition، فستبدأ الـ transitions من جديد من الصفر.

```svelte
<script>
  import { fade, fly } from 'svelte/transition';

  let visible = $state(false);
</script>

<label>
  <input type="checkbox" bind:checked={visible}>
  visible
</label>

{#if visible}
	<div in:fly={{ y: 200 }} out:fade>flies in, fades out</div>
{/if}
```
