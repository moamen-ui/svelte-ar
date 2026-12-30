---
title: <svelte:window>
---

```svelte
<svelte:window onevent={handler} />
```

```svelte
<svelte:window bind:prop={value} />
```

يتيح لك العنصر (element) `<svelte:window>` إضافة مستمعي الأحداث (event listener) إلى الكائن (object) `window` دون الحاجة إلى إزالتها عند عمل destroy للـ component، ودون التحقق من وجود `window` أثناء الـ server-side rendering.

لا يجوز أن يظهر هذا العنصر إلا على المستوى الأعلى من الـ component، فلا يمكن وضعه داخل كتلة (block) أو عنصر آخر.

```svelte
<script>
	function handleKeydown(event) {
		alert(`pressed the ${event.key} key`);
	}
</script>

<svelte:window onkeydown={handleKeydown} />
```

يمكنك أيضًا عمل bind للخصائص (property) التالية:

- `innerWidth`
- `innerHeight`
- `outerWidth`
- `outerHeight`
- `scrollX`
- `scrollY`
- `online` — اسم بديل (alias) لـ `window.navigator.onLine`
- `devicePixelRatio`

كلها للقراءة فقط، عدا `scrollX` و`scrollY`.

```svelte
<svelte:window bind:scrollY={y} />
```

> [!NOTE] لاحظ أن الصفحة لن تُمرَّر إلى القيمة الابتدائية، تجنبًا لمشكلات إمكانية الوصول (accessibility). ولا يحدث التمرير إلا بسبب التغييرات اللاحقة في المتغير (variable) المرتبط بـ `scrollX` و`scrollY`. وإذا كان لديك سبب وجيه للتمرير عند عرض الـ component، فاستدعِ `scrollTo()` داخل `$effect`.
