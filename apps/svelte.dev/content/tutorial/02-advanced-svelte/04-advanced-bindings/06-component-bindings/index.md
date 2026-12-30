---
title: "الـ bindings مع الـ component"
---

كما يمكنك عمل bind لخصائص (property) عناصر (element) الـ DOM، يمكنك عمل bind للـ props الخاصة بالـ component. فمثلًا، يمكننا عمل bind للـ prop المسمّى `value` في الـ component المسمّى `<Keypad>` كأنه عنصر نموذج (form).

علينا أولًا أن نجعل الـ prop _bindable_. داخل `Keypad.svelte`، عدّل تصريح `$props()` ليستخدم الـ rune المسمّى `$bindable`:

```js
/// file: Keypad.svelte
let { value +++= $bindable('')+++, onsubmit } = $props();
```

ثم أضف في `App.svelte` التوجيه (directive) `bind:`:

```svelte
/// file: App.svelte
<Keypad +++bind:value={pin}+++ {onsubmit} />
```

الآن، عندما يتفاعل المستخدم مع لوحة الأرقام، تتحدّث قيمة `pin` في الـ component الأب (parent) فورًا.

> [!NOTE] استخدم الـ component bindings باعتدال. فقد يصعب تتبّع تدفق البيانات في تطبيقك إذا كثرت، خاصة إذا لم يكن هناك «مصدر وحيد للحقيقة».
