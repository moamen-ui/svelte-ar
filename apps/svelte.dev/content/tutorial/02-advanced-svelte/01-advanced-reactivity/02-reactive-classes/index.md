---
title: "الأصناف التفاعلية"
---

المتغيرات (variable) ليست وحدها التي يمكن جعلها تفاعلية (reactive): ففي Svelte يمكننا أيضًا جعل خصائص (property) الأصناف (class) تفاعلية.

فلنجعل الخاصيتين `width` و`height` في الصنف `Box` تفاعليتين:

```js
/// file: App.svelte
class Box {
	width = +++$state(0);+++
	height = +++$state(0);+++
	area = 0;

	// ...
}
```

الآن، حين نتفاعل مع حقول range أو نضغط الزر «embiggen»، يستجيب الصندوق.

ويمكننا استخدام `$derived` أيضًا، ليتحدّث `box.area` تفاعليًا:

```js
/// file: App.svelte
class Box {
	width = $state(0);
	height = $state(0);
	area = +++$derived(this.width * this.height);+++

	// ...
}
```

> [!NOTE] إضافةً إلى `$state` و`$derived`، يمكنك استخدام `$state.raw` و`$derived.by` لتعريف حقول (field) تفاعلية.
