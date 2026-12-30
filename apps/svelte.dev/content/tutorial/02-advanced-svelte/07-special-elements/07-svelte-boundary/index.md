---
title: <svelte:boundary>
---

لمنع الأخطاء من ترك تطبيقك في حالة معطوبة، يمكنك احتواؤها داخل _error boundary_ باستخدام العنصر (element) `<svelte:boundary>`.

في هذا المثال يحتوي `<FlakyComponent>` على خلل: النقر على الزر يجعل قيمة `mouse` تساوي `null`، فيفشل عرض التعبيرين (expression) `{mouse.x}` و`{mouse.y}` في الـ template.

في عالم مثالي كنا سنصلح الخلل ببساطة. لكن هذا ليس خيارًا متاحًا دائمًا؛ فأحيانًا يكون الـ component ملكًا لشخص آخر، وأحيانًا تحتاج فقط إلى الحماية من غير المتوقع. ابدأ بلفّ `<FlakyComponent />` بالعنصر `<svelte:boundary>`:

```svelte
<!--- file: App.svelte --->
+++<svelte:boundary>+++
	<FlakyComponent />
+++</svelte:boundary>+++
```

لم يتغير شيء حتى الآن، لأن الـ boundary لم يحدد معالجًا. أضف [snippet](snippets-and-render-tags) باسم `failed` لتوفير واجهة مستخدم تظهر عند حدوث خطأ:

```svelte
<!--- file: App.svelte --->
<svelte:boundary>
	<FlakyComponent />

+++	{#snippet failed(error)}
		<p>Oops! {error.message}</p>
	{/snippet}+++
</svelte:boundary>
```

الآن، عندما ننقر على الزر، يُستبدل محتوى الـ boundary بالـ snippet. ويمكننا محاولة إعادة الأمور إلى نصابها باستخدام الوسيط (argument) الثاني الذي يُمرَّر إلى `failed`:

```svelte
<!--- file: App.svelte --->
<svelte:boundary>
	<FlakyComponent />

	{#snippet failed(error+++, reset+++)}
		<p>Oops! {error.message}</p>
		+++<button onclick={reset}>Reset</button>+++
	{/snippet}
</svelte:boundary>
```

يمكننا أيضًا تحديد معالج `onerror`، وهو يُستدعى بالوسائط نفسها التي تُمرَّر إلى الـ snippet المسمّى `failed`:

```svelte
<!--- file: App.svelte --->
<svelte:boundary +++onerror={(e) => console.error(e)}+++>
	<FlakyComponent />

	{#snippet failed(error, reset)}
		<p>Oops! {error.message}</p>
		<button onclick={reset}>Reset</button>
	{/snippet}
</svelte:boundary>
```

ويفيد هذا في إرسال معلومات الخطأ إلى خدمة تقارير، أو في إضافة واجهة مستخدم خارج الـ error boundary نفسه.
