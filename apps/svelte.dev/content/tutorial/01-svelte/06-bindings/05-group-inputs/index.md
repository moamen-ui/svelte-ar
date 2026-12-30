---
title: "الحقول المجمّعة"
---

إذا كانت لديك عدة حقول `type="radio"` أو `type="checkbox"` تتعلق بالقيمة نفسها، فيمكنك استخدام `bind:group` مع السمة (attribute) `value`. وحقول radio في المجموعة الواحدة يستبعد بعضها بعضًا، أما حقول checkbox في المجموعة الواحدة فتكوّن مصفوفة (array) من القيم المحددة.

أضف `bind:group={scoops}` إلى حقول radio...

```svelte
/// file: App.svelte
<input
	type="radio"
	name="scoops"
	value={number}
	+++bind:group={scoops}+++
/>
```

...وأضف `bind:group={flavours}` إلى حقول checkbox:

```svelte
/// file: App.svelte
<input
	type="checkbox"
	name="flavours"
	value={flavour}
	+++bind:group={flavours}+++
/>
```
