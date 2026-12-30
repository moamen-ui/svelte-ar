---
title: "أحداث الـ component"
---

يمكنك تمرير معالجات الأحداث (event handler) إلى الـ components مثل أي prop آخر. في `Stepper.svelte` أضف الـ props المسمّاة `increment` و`decrement`...

```svelte
/// file: Stepper.svelte
<script>
	let +++{ increment, decrement }+++ = $props();
</script>
```

...ثم اربطها:

```svelte
/// file: Stepper.svelte
<button +++onclick={decrement}+++>-1</button>
<button +++onclick={increment}+++>+1</button>
```

في `App.svelte` عرّف المعالجات:

```svelte
/// file: App.svelte
<Stepper
	+++increment={() => value += 1}+++
	+++decrement={() => value -= 1}+++
/>
```
