---
title: "كتل await"
tags: template-await
---

تضطر معظم تطبيقات الويب إلى التعامل مع بيانات غير متزامنة (asynchronous) في مرحلة ما. ويسهّل Svelte عليك _انتظار (await)_ قيمة الـ [promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) مباشرةً في الـ markup:

```svelte
/// file: App.svelte
+++{#await promise}+++
	<p>...rolling</p>
+++{:then number}
	<p>you rolled a {number}!</p>
{:catch error}
	<p style="color: red">{error.message}</p>
{/await}+++
```

> [!NOTE] لا يُعتدّ إلا بآخر `promise`، أي أنه لا داعي للقلق من حالات التسابق (race condition).

إذا كنت تعلم أن الـ promise لن يفشل، فيمكنك حذف كتلة (block) `catch`. ويمكنك أيضًا حذف الكتلة الأولى إذا لم ترد عرض أي شيء حتى يكتمل الـ promise:

```svelte
{#await promise then number}
	<p>you rolled a {number}!</p>
{/await}
```
