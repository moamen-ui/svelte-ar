---
title: "الاختيار المتعدد"
---

يمكن أن تكون للعنصر (element) `<select>` السمة `multiple`، وعندها يملأ مصفوفة (array) بدلًا من اختيار قيمة واحدة.

استبدل مربعات الاختيار بـ `<select multiple>`:

```svelte
/// file: App.svelte
<h2>Flavours</h2>

+++<select multiple bind:value={flavours}>+++
	{#each ['cookies and cream', 'mint choc chip', 'raspberry ripple'] as flavour}
+++		<option>{flavour}</option>+++
	{/each}
+++</select>+++
```

لاحظ أننا نستطيع حذف السمة `value` من `<option>`، لأن القيمة مطابقة لمحتوى العنصر.

> [!NOTE] اضغط مع الاستمرار على المفتاح `control` (أو `command` في macOS) لتحديد عدة خيارات.
