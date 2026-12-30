---
title: {@debug ...}
---

> [!LEGACY]
> الوسم (tag) `{@debug ...}` مهمل (deprecated). استخدم بدلًا منه [`$inspect(...)`]($inspect#In-templates) الذي يعمل في الشيفرة البرمجية والـ templates على حد سواء.

يوفّر الوسم `{@debug ...}` بديلًا عن `console.log(...)`. فهو يسجّل قيم متغيرات (variable) محددة كلما تغيّرت، ويوقف تنفيذ الشيفرة مؤقتًا إذا كانت أدوات المطوّر (devtools) مفتوحة.

```svelte
<script>
	let user = {
		firstname: 'Ada',
		lastname: 'Lovelace'
	};
</script>

{@debug user}

<h1>Hello {user.firstname}!</h1>
```

يقبل `{@debug ...}` قائمة من أسماء المتغيرات مفصولة بفواصل (وليس تعبيرات (expression) اعتباطية).

```svelte
<!-- Compiles -->
{@debug user}
{@debug user1, user2, user3}

<!-- WON'T compile -->
{@debug user.firstname}
{@debug myArray[0]}
{@debug !isReady}
{@debug typeof user === 'object'}
```

أما الوسم `{@debug}` بلا أي وسائط (argument) فيُدرج عبارة (statement) `debugger` تُفعَّل عند تغيّر _أي_ حالة (state)، لا المتغيرات المحددة فقط.
