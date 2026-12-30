---
title: {@html ...}
tags: template-html
---

لحقن HTML خام داخل الـ component، استخدم الوسم `{@html ...}`:

```svelte
<article>
	{@html content}
</article>
```

> [!NOTE] احرص على تهريب السلسلة النصية الممرّرة، أو على ألا تملأها إلا بقيم تتحكم فيها أنت، وذلك لمنع [هجمات XSS](https://owasp.org/www-community/attacks/xss/). ولا تعرض أبدًا محتوى لم يخضع للتعقيم.

يجب أن يكون التعبير (expression) HTML صالحًا بذاته — فلن يعمل المثال التالي لأن `</div>` ليس HTML صالحًا:

```svelte
{@html '<div>'}content{@html '</div>'}
```

كما أنه لن يصرّف شيفرة Svelte.

## التنسيق [#Styling]

المحتوى المعروض بهذه الطريقة «غير مرئي» لـ Svelte، ولذلك لن يتلقى [scoped styles](scoped-styles). أي أن المثال التالي لن يعمل، وسيعدّ Svelte أنماط `a` و`img` غير مستخدمة:

<!-- prettier-ignore -->
```svelte
<article>
	{@html content}
</article>

<style>
	article {
		a { color: hotpink }
		img { width: 100% }
	}
</style>
```

بدلًا من ذلك، استخدم المعدِّل `:global` لاستهداف كل ما داخل `<article>`:

<!-- prettier-ignore -->
```svelte
<style>
	article +++:global+++ {
		a { color: hotpink }
		img { width: 100% }
	}
</style>
```
