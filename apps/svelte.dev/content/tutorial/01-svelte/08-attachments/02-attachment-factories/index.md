---
title: "مصانع الـ attachments"
---

كثيرًا ما تحتاج إلى أن يعتمد الـ attachment على بعض المعاملات (parameter) أو على حالة (state) الـ component. في هذه الحالة يمكنك استخدام [attachment factory](/docs/svelte/@attach#Attachment-factories) — وهي دالة (function) _تُرجع_ attachment.

في هذا التمرين نريد إضافة tooltip إلى الزر `<button>` باستخدام مكتبة [`Tippy.js`](https://atomiks.github.io/tippyjs/). الـ attachment موصول بالفعل بالوسم `{@attach tooltip}`، لكن إن مرّرت المؤشر فوق الزر (أو ركّزت عليه بلوحة المفاتيح) فلن تجد في الـ tooltip أي محتوى.

أولًا، نحتاج إلى تحويل الـ attachment البسيط إلى دالة _factory_ تُرجع attachment.

```js
/// file: App.svelte
function tooltip(---node---) {
+++	return (node) => {+++
		const tooltip = tippy(node);
		return tooltip.destroy;
+++	};+++
}
```

بعد ذلك، يجب أن تقبل الـ factory الخيارات التي نريد تمريرها إلى Tippy (في حالتنا `content` فقط):

```js
/// file: App.svelte
function tooltip(+++content+++) {
	return (node) => {
		const tooltip = tippy(node+++, { content }+++);
		return tooltip.destroy;
	};
}
```

> [!NOTE] يعمل التعبير (expression) `tooltip(content)` داخل effect، ولذلك يُدمَّر الـ attachment ويُعاد إنشاؤه كلما تغيّرت قيمة `content`.

وأخيرًا، نحتاج إلى استدعاء الـ attachment factory وتمرير الوسيط (argument) `content` في الوسم `{@attach}`:

```svelte
/// file: App.svelte
<button {@attach tooltip+++(content)+++}>
	Hover me
</button>
```
