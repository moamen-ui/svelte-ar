---
title: "الـ getters والـ setters"
---

تفيد الأصناف (class) خصوصًا حين تحتاج إلى التحقق من البيانات. ففي حالة الصنف `Box` هذا، ينبغي ألّا يكون ممكنًا الاستمرار في «embiggen» بعد الحد الأقصى الذي تسمح به المنزلقات، لكن هذا بالضبط ما يحدث.

يمكننا إصلاح ذلك باستبدال `width` و`height` بـ _getters_ و_setters_، وتُعرف أيضًا بـ _accessors_. أولًا، حوّلهما إلى [خصائص خاصة (private)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties):

```js
/// file: App.svelte
class Box {
	+++#width+++ = $state(0);
	+++#height+++ = $state(0);
	area = $derived(this.+++#width+++ * this.+++#height+++);

	constructor(width, height) {
		this.+++#width+++ = width;
		this.+++#height+++ = height;
	}

	// ...
}
```

ثم أنشئ بعض الـ getters والـ setters:

```js
/// file: App.svelte
class Box {
	// ...

+++	get width() {
		return this.#width;
	}

	get height() {
		return this.#height;
	}

	set width(value) {
		this.#width = value;
	}

	set height(value) {
		this.#height = value;
	}+++

	embiggen(amount) {
		this.width += amount;
		this.height += amount;
	}
}
```

وأخيرًا، أضف التحقّق (validation) إلى الـ setters:

```js
/// file: App.svelte
set width(value) {
	this.#width = +++Math.max(0, Math.min(MAX_SIZE, value));+++
}

set height(value) {
	this.#height = +++Math.max(0, Math.min(MAX_SIZE, value));+++
}
```

صار من المستحيل الآن زيادة حجم الصندوق فوق الحدود الآمنة، سواء عبر `bind:value` على حقول range، أو عبر الدالة `embiggen`، مهما ضغطت الزر بقوة.
