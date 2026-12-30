---
title: "نظرة عامة"
---

يُعدّ Svelte إطار عمل (framework) لبناء واجهات المستخدم على الويب. يستخدم مصرّفًا (compiler) لتحويل الـ components التصريحية (declarative) المكتوبة بـ HTML وCSS وJavaScript...

```svelte
<!--- file: App.svelte --->
<script>
	function greet() {
		alert('Welcome to Svelte!');
	}
</script>

<button onclick={greet}>click me</button>

<style>
	button {
		font-size: 2em;
	}
</style>
```

...إلى شيفرة JavaScript خفيفة ومحسّنة بدقة.

يمكنك استخدامه لبناء أي شيء على الويب، من الـ components المستقلة إلى تطبيقات full stack طموحة (باستخدام [SvelteKit](../kit)، إطار العمل المرافق لـ Svelte لبناء التطبيقات)، وكل ما بينهما.

هذه الصفحات هي توثيق المرجع. إن كنت جديدًا على Svelte فنوصيك بالبدء بـ[الدليل التفاعلي](/tutorial) والعودة إلى هنا عند وجود أسئلة.

يمكنك أيضًا تجربة Svelte عبر الإنترنت في الـ [playground](/playground)، أو في [StackBlitz](https://sveltekit.new) إن احتجت إلى بيئة أكثر اكتمالًا.
