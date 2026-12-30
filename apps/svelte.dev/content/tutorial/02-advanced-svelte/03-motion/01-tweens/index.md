---
title: "القيم المتدرجة (tween)"
---

غالبًا ما تكون _الحركة_ وسيلة جيدة للإشارة إلى أن قيمة ما تتغير. ويأتي Svelte بأصناف (class) لإضافة الحركة إلى واجهات المستخدم.

استورد الصنف `Tween` من `svelte/motion`:

```svelte
/// file: App.svelte
<script>
	+++import { Tween } from 'svelte/motion';+++

	let progress = $state(0);
</script>
```

حوّل `progress` إلى نسخة (instance) من `Tween`:

```svelte
/// file: App.svelte
<script>
	import { Tween } from 'svelte/motion';

	let progress = +++new Tween+++(0);
</script>
```

للصنف `Tween` خاصية (property) `target` قابلة للكتابة وخاصية `current` للقراءة فقط — فحدّث العنصر (element) `<progress>`...

```svelte
<progress value={progress.+++current+++}></progress>
```

...وكل معالج من معالجات الأحداث (event):

```svelte
<button onclick={() => (progress.+++target+++ = 0)}>
	0%
</button>
```

الضغط على الأزرار يجعل شريط التقدم يتحرك إلى قيمته الجديدة. لكنه آلي بعض الشيء وغير مُرضٍ. نحتاج إلى إضافة دالة (function) easing:

```svelte
/// file: App.svelte
<script>
	import { Tween } from 'svelte/motion';
	+++import { cubicOut } from 'svelte/easing';+++

	let progress = new Tween(0, +++{
		duration: 400,
		easing: cubicOut
	}+++);
</script>
```

> [!NOTE] يحتوي الـ module المسمّى `svelte/easing` على [معادلات Penner للـ easing](https://web.archive.org/web/20190805215728/http://robertpenner.com/easing/)، أو يمكنك تقديم دالتك الخاصة `p => t` حيث `p` و`t` قيمتان بين 0 و1.

المجموعة الكاملة من الخيارات المتاحة لـ `Tween`:

- `delay` — عدد المللي ثانية قبل أن يبدأ الـ tween
- `duration` — إما مدة الـ tween بالمللي ثانية، أو دالة `(from, to) => milliseconds` تتيح لك (مثلًا) تحديد tweens أطول للتغيّرات الأكبر في القيمة
- `easing` — دالة `p => t`
- `interpolate` — دالة مخصصة `(from, to) => t => value` للاستيفاء (interpolation) بين قيم اعتباطية. افتراضيًا يستوفي Svelte بين الأرقام والتواريخ والمصفوفات (array) والكائنات (object) المتطابقة الشكل (ما دامت لا تحتوي إلا على أرقام وتواريخ أو مصفوفات وكائنات صالحة أخرى). وإن أردت استيفاء (مثلًا) سلاسل الألوان أو مصفوفات التحويل (transformation matrix)، فقدّم interpolator مخصصًا

ويمكنك أيضًا استدعاء `progress.set(value, options)` بدلًا من الإسناد مباشرةً إلى `progress.target`، وعندها تتغلب `options` على القيم الافتراضية. وتُرجع الدالة `set` promise يكتمل عند انتهاء الـ tween.
