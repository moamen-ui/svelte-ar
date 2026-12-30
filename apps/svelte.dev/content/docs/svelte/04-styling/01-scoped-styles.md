---
title: "الـ scoped styles"
tags: styles-scoped
---

يمكن أن يحتوي الـ component في Svelte على عنصر (element) `<style>` فيه CSS خاص بالـ component. هذا الـ CSS _محصور النطاق (scoped)_ افتراضيًا، أي أن أنماطه لا تنطبق على أي عنصر في الصفحة خارج الـ component المعني.

يتحقق ذلك بإضافة class إلى العناصر المتأثرة، يعتمد اسمه على hash لأنماط الـ component (مثل `svelte-123xyz`).

```svelte
<style>
	p {
		/* this will only affect <p> elements in this component */
		color: burlywood;
	}
</style>
```

## الأولوية [#Specificity]

يرفع كل محدِّد (selector) محصور النطاق [أولويته (specificity)](https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity) بمقدار 0-1-0، بسبب إضافة الـ class الخاص بالنطاق (مثل `.svelte-123xyz`) إلى المحدِّد. وهذا يعني، على سبيل المثال، أن المحدِّد `p` المعرَّف داخل الـ component يتقدم على المحدِّد `p` المعرَّف في ملف أنماط (stylesheet) عام، حتى لو حُمِّل ملف الأنماط العام بعده.

في بعض الحالات يجب إضافة الـ class الخاص بالنطاق إلى المحدِّد أكثر من مرة، لكنه يُضاف بعد المرة الأولى بالصيغة `:where(.svelte-xyz123)` حتى لا ترتفع الأولوية أكثر.

## الـ keyframes المحصورة النطاق [#Scoped-keyframes]

إذا عرّف الـ component قاعدة `@keyframes`، فإن اسمها يُحصر في نطاق الـ component بالطريقة نفسها المعتمدة على الـ hash. وتُعدَّل كل قواعد `animation` في الـ component بما يوافق ذلك:

```svelte
<style>
	.bouncy {
		animation: bounce 10s;
	}

	/* these keyframes are only accessible inside this component */
	@keyframes bounce {
		/* ... */
	}
</style>
```
