---
title: "الـ snippets والوسم render"
---

تتيح لك الـ snippets إعادة استخدام المحتوى داخل الـ component دون استخراجه إلى ملف مستقل.

في هذا التمرين ننشئ جدولًا لـ [القرود الثلاثة الحكيمة](https://en.wikipedia.org/wiki/Three_wise_monkeys)، مع تسلسلات الهروب (escape sequence) في unicode وكيانات (entity) HTML الخاصة بها. وحتى الآن ليس لدينا إلا قرد واحد.

كان بإمكاننا تكرار الـ markup بالطبع. أو إنشاء مصفوفة (array) من الكائنات `{ emoji, description }` وتمريرها إلى كتلة (block) `{#each ...}`. لكن الحل الأرتب هو تغليف الـ markup في كتلة قابلة لإعادة الاستخدام.

ابدأ بـ _التصريح عن snippet_:

```svelte
/// file: App.svelte
+++{#snippet monkey()}+++
	<tr>
		<td>{emoji}</td>
		<td>{description}</td>
		<td>\u{emoji.charCodeAt(0).toString(16)}\u{emoji.charCodeAt(1).toString(16)}</td>
		<td>&amp#{emoji.codePointAt(0)}</td>
	</tr>
+++{/snippet}+++
```

لم يعد القرد ظاهرًا إلى أن نعمل _render_ له. فلنفعل ذلك:

```svelte
/// file: App.svelte
<tbody>
	{#snippet monkey()}...{/snippet}

	+++{@render monkey()}+++
</tbody>
```

قبل أن نتمكن من استخدام الـ snippet لبقية القرود، علينا تمرير بيانات إليه. يمكن أن يكون للـ snippet أي عدد من المعاملات (parameter)، أو ألا يكون له أي معامل:

```svelte
/// file: App.svelte
<tbody>
	+++{#snippet monkey(emoji, description)}...{/snippet}+++

	+++{@render monkey('🙈', 'see no evil')}+++
</tbody>
```

> [!NOTE] يمكنك أيضًا استخدام معاملات مفكَّكة (destructured) إن أردت.

أضف بقية القرود:

- `'🙈', 'see no evil'`
- `'🙉', 'hear no evil'`
- `'🙊', 'speak no evil'`

وأخيرًا، احذف الكتلة `<script>` فلم نعد بحاجة إليها:

```svelte
/// file: App.svelte
---<script>
	let emoji = '🙈';
	let description = 'see no evil';
</script>---
```

> [!NOTE] يمكن التصريح عن الـ snippets في أي مكان داخل الـ component، لكنها، مثل الدوال (function)، لا تكون مرئية إلا للوسوم render في النطاق (scope) نفسه أو في نطاق ابن.
