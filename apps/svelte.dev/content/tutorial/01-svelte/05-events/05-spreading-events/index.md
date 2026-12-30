---
title: "الـ spread للأحداث"
---

يمكننا أيضًا أن نعمل [spread](spread-props) لمعالجات الأحداث (event handler) مباشرةً على العناصر (element). هنا عرّفنا معالج `onclick` في `App.svelte`، وكل ما علينا فعله هو تمرير الـ props إلى `<button>` في `BigRedButton.svelte`:

```svelte
/// file: BigRedButton.svelte
<button +++{...props}+++>
	Push
</button>
```
