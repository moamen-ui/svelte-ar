---
title: "القيم الافتراضية"
---

يمكننا بسهولة تحديد قيم افتراضية للـ props في `Nested.svelte`:

```svelte
/// file: Nested.svelte
<script>
	let { answer +++= 'a mystery'+++ } = $props();
</script>
```

فإذا أضفنا الآن component ثانيًا _دون_ الـ prop `answer`، فسيعود إلى القيمة الافتراضية:

```svelte
/// file: App.svelte
<Nested answer={42}/>
+++<Nested />+++
```
