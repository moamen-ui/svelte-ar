---
title: "أول component لك"
---

في Svelte، يتكوّن التطبيق من component واحد أو أكثر. والـ component مقطع شيفرة قابل لإعادة الاستخدام ومكتفية بذاتها، تحتوي على HTML وCSS وJavaScript التي تنتمي إلى بعضها، وتُكتب في ملف `.svelte`. والملف `App.svelte` المفتوح في محرر الشيفرة على اليمين هو component بسيط.

## إضافة البيانات [#Adding-data]

الـ component الذي يعرض markup ثابتًا فقط ليس مثيرًا للاهتمام. فلنضف بعض البيانات.

أضف أولًا وسم script إلى الـ component وصرّح عن متغير (variable) اسمه `name`:

```svelte
/// file: App.svelte
+++<script>
	let name = 'Svelte';
</script>+++

<h1>Hello world!</h1>
```

ثم يمكننا الإشارة إلى `name` في الـ markup:

```svelte
/// file: App.svelte
<h1>Hello +++{name}+++!</h1>
```

يمكننا أن نضع داخل الأقواس المعقوفة أي شيفرة JavaScript نريدها. جرّب تغيير `name` إلى `name.toUpperCase()` للحصول على تحية أعلى صوتًا.

```svelte
/// file: App.svelte
<h1>Hello {name+++.toUpperCase()+++}!</h1>
```
