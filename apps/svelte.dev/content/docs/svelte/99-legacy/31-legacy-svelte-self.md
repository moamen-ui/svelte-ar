---
title: <svelte:self>
---

يتيح العنصر (element) `<svelte:self>` للـ component أن يضم نفسه بنفسه تعاوديًا.

ولا يجوز أن يظهر في المستوى الأعلى من الـ markup، بل يجب أن يكون داخل كتلة (block) if أو each، أو أن يُمرَّر إلى slot في component آخر، لمنع الحلقة اللانهائية.

```svelte
<script>
	export let count;
</script>

{#if count > 0}
	<p>counting down... {count}</p>
	<svelte:self count={count - 1} />
{:else}
	<p>lift-off!</p>
{/if}
```

> [!NOTE]
> هذا المفهوم لم يعد له داعٍ، لأن الـ components تستطيع استيراد نفسها:
> ```svelte
> <!--- file: App.svelte --->
> <script>
> 	import Self from './App.svelte'
> 	export let count;
> </script>
>
> {#if count > 0}
> 	<p>counting down... {count}</p>
> 	<Self count={count - 1} />
> {:else}
> 	<p>lift-off!</p>
> {/if}
> ```
