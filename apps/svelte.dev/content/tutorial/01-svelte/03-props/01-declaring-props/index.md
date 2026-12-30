---
title: "التصريح عن الـ props"
tags: rune-props
---

حتى الآن تعاملنا حصريًا مع الحالة (state) الداخلية، أي أن القيم لا يمكن الوصول إليها إلا داخل component معيّن.

في أي تطبيق حقيقي ستحتاج إلى تمرير البيانات من component إلى أبنائه (child). ولفعل ذلك علينا أن نصرّح عن _خصائص (property)_ تُختصر عادةً إلى 'props'. ونفعل ذلك في Svelte بالـ rune المسمّى `$props`. عدّل الـ component `Nested.svelte`:

```svelte
/// file: Nested.svelte
<script>
	let { answer } = +++$props()+++;
</script>
```
