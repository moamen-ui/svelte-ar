---
title: "$$props و$$restProps"
---

في الـ runes mode، من السهل الحصول على كائن (object) يضم كل الـ props الممرَّرة، باستخدام الـ rune المسمّى [`$props`]($props).

أما في الـ legacy mode، فنستخدم `$$props` و`$$restProps`:

- يضم `$$props` كل الـ props الممرَّرة، بما فيها تلك التي لم يُصرَّح عنها فرديًا بالكلمة المفتاحية `export`
- يضم `$$restProps` كل الـ props الممرَّرة _عدا_ تلك التي صُرِّح عنها فرديًا

فمثلًا، قد يحتاج الـ component المسمّى `<Button>` إلى تمرير كل الـ props الخاصة به إلى عنصر (element) `<button>` الداخلي، ما عدا الـ prop المسمّى `variant`:

```svelte
<script>
	export let variant;
</script>

<button {...$$restProps} class="variant-{variant} {$$props.class ?? ''}">
	click me
</button>

<style>
	.variant-danger {
		background: red;
	}
</style>
```

في Svelte 3/4، يسبب استخدام `$$props` و`$$restProps` عبئًا إضافيًا (overhead) بسيطًا على الأداء، فلا تستخدمهما إلا عند الحاجة.
