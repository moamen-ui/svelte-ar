---
title: "الـ snapshots"
---

الحالة (state) المؤقتة في الـ DOM — مثل مواضع التمرير في الأشرطة الجانبية ومحتوى عناصر `<input>` وما شابه — تُفقد عند الانتقال من صفحة إلى أخرى.

فإذا ملأ المستخدم نموذجًا (form) ثم غادر الصفحة وعاد إليها قبل الإرسال، أو أعاد تحميل الصفحة، ضاعت القيم التي أدخلها. وحين يكون الحفاظ على هذه المدخلات مفيدًا، يمكنك التقاط _snapshot_ لحالة الـ DOM، ثم استعادتها إذا عاد المستخدم إلى الصفحة.

لفعل ذلك، استدعِ `snapshot` من `$app/navigation` أثناء تهيئة الـ component:

```svelte
<!--- file: +page.svelte --->
<script>
	import { snapshot } from '$app/navigation';

	let comment = $state('');

	snapshot({
		capture: () => comment,
		restore: (value) => (comment = value)
	});
</script>

<form method="POST">
	<label for="comment">Comment</label>
	<textarea id="comment" bind:value={comment} />
	<button>Post comment</button>
</form>
```

عندما تغادر هذه الصفحة — بما في ذلك عبر الـ [shallow routing](shallow-routing) — تُستدعى الدالة `capture` مباشرةً قبل تحديث الصفحة، وتُربط القيمة التي تُرجعها بعنصر السجل (history entry) الحالي في مكدّس سجل المتصفح. وإذا عدت إلى الصفحة، تُستدعى الدالة `restore` بالقيمة المخزّنة فور تحديث الصفحة.

يجب أن يكون لكل snapshot معرّف فريد حتى يبقى حيًا عبر إعادة الـ mount وإعادة تحميل الصفحة. وافتراضيًا يُولَّد هذا المعرّف من تتبّع المكدّس (stack trace) عند استدعاء `snapshot(...)`، لكن يمكنك أيضًا تمرير `id` صراحةً، مثلًا لتبقى الـ snapshots ثابتة بين عمليات النشر حتى لو اختلف تتبّع المكدّس بسبب تغييرات في الشيفرة المصدرية، أو للتمييز بين snapshots أُنشئت عبر دالة wrapper مشتركة أو في عدة نسخ (instance) من الـ component نفسه:

```js
import { snapshot } from '$app/navigation';

let comment = '';

// ---cut---
snapshot({
	+++id: 'comment',+++
	capture: () => comment,
	restore: (value) => (comment = value)
});
```

يعمل الـ callback الاختياري المسمّى `reset` في عمليات التنقّل التي لا توجد فيها قيمة ملتقطة لاستعادتها، كما عند إنشاء عنصر جديد في السجل.

يعمل [devalue](https://github.com/sveltejs/devalue) serialize للقيم الملتقطة، وهو يتعامل مع JSON والكائنات (object) مثل `Date` و`Map` والأنواع المخصصة المحدّدة في الـ hook المسمّى [`transport`](hooks#transport). وتُحفظ البيانات بعد الـ serialization في `sessionStorage`، مما يتيح استعادة الحالة عند إعادة تحميل الصفحة أو عند عودة المستخدم من موقع آخر.

> [!NOTE] تجنّب إرجاع كائنات كبيرة جدًا من `capture` — فالكائنات الملتقطة تبقى في الذاكرة طوال الجلسة، وقد يكون حجمها في الحالات القصوى أكبر من أن يُحفظ في `sessionStorage`.

## export const snapshot

> [!LEGACY]
> كانت الـ snapshots تُنشأ سابقًا بتصدير كائن `snapshot` يحتوي الدالتين `capture` و`restore` من الملف `+page.svelte` أو `+layout.svelte`. وهذه الصيغة مهملة (deprecated) لصالح الـ helper المسمّى `snapshot`، الذي يمكن استدعاؤه من أي component.

```svelte
<!--- file: +page.svelte --->
<script>
	let comment = $state('');

	/** @type {import('./$types').Snapshot<string>} */
	export const snapshot = {
		capture: () => comment,
		restore: (value) => comment = value
	};
</script>
```

يعمل Svelte serialize للقيم الملتقطة بهذه الطريقة بصيغة JSON، ولا تلتقطها عمليات التنقّل الضحلة (shallow).
