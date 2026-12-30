---
title: $bindable
---

عادةً تسير الـ props في اتجاه واحد، من الأب (parent) إلى الابن (child). وهذا يسهّل فهم كيفية تدفّق البيانات في تطبيقك.

في Svelte يمكن عمل bind للـ props الخاصة بالـ components، أي أن البيانات تستطيع أيضًا أن تتدفق _إلى أعلى_ من الابن إلى الأب. هذا ليس أمرًا ينبغي أن تفعله كثيرًا — فالإفراط فيه يجعل تدفق البيانات غير متوقع ويزيد صعوبة صيانة الـ components — لكنه قد يبسّط شيفرتك إذا استُخدم باعتدال وحذر.

ويعني ذلك أيضًا أن الـ state proxy يمكن أن يُعدَّل (mutate) داخل الابن.

> [!NOTE] التعديل ممكن أيضًا مع الـ props العادية، لكنه غير مُستحسن بشدة — فسيحذّرك Svelte إذا اكتشف أن الـ component يعدّل حالة (state) لا «يملكها».

لوسم الـ prop على أنه bindable نستخدم الـ rune المسمّى `$bindable`:

<!-- prettier-ignore -->
```svelte
/// file: FancyInput.svelte
<script>
	let { value = $bindable(), ...props } = $props();
</script>

<input bind:value={value} {...props} />

<style>
	input {
		font-family: 'Comic Sans MS';
		color: deeppink;
	}
</style>
```

يمكن الآن لأي component يستخدم `<FancyInput>` أن يضيف التوجيه (directive) [`bind:`](bind) ([مثال](/playground/untitled#H4sIAAAAAAAAE3WQwWrDMBBEf2URBSfg2nfFMZRCoYeecqx6UJx1IyqvhLUONcb_XqSkTUOSk1az7DBvJtEai0HI90nw6FHIJIhckO7i78n7IhzQctS2OuAtvXHESByEFFVoeuO5VqTYdN71DC-amvGV_MDQ9q6DrCjP0skkWymKJxYZOgxBfyKs4SGwZlxke7TWZcuVoqo8-1P1z3lraCcP2g64nk4GM5S1osrXf0JV-lrkgvGbheR-wDm_g30V8JL-1vpOCZFogpQsEsWcemtxscyhKArfOx9gjps0Lq4hzRVfemaYfu-PoIqqwKPFY_XpaIqj4tYRP7a6M3aUkD27zjSw0RTgbZN6Z8WNs66XsEP03tBXUueUJFlelvYx_wCuI3leNwIAAA==)):

<!-- prettier-ignore -->
```svelte
/// file: App.svelte
<script>
	import FancyInput from './FancyInput.svelte';

	let message = $state('hello');
</script>

<FancyInput bind:value={message} />
<p>{message}</p>
```

لا يُلزَم الـ component الأب باستخدام `bind:` — يمكنه ببساطة تمرير prop عادي. فبعض الآباء لا يريدون الاستماع إلى ما يقوله أبناؤهم.

في هذه الحالة، يمكنك تحديد قيمة احتياطية (fallback) تُستخدم حين لا يُمرَّر أي prop على الإطلاق:

```js
/// file: FancyInput.svelte
let { value = $bindable('fallback'), ...props } = $props();
```

عندما تكون للـ prop الـ bindable قيمة احتياطية، فعلى الأب أن يمرّر قيمة غير `undefined` إذا استخدم `bind:`. وهذا يزيل الالتباس حول أي القيمتين تسري، إذ ينبغي أن يشترك الأب والابن في القيمة نفسها عند عمل الـ binding.
