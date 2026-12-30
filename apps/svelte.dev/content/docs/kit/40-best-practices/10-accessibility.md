---
title: "إمكانية الوصول"
---

يسعى SvelteKit إلى توفير منصة يمكن الوصول إليها لتطبيقك افتراضيًا. كما أن [فحوصات إمكانية الوصول (accessibility) وقت التصريف (compile time)](../svelte/compiler-warnings) في Svelte تنطبق على أي تطبيق SvelteKit تبنيه.

سنشرح هنا كيف تعمل ميزات إمكانية الوصول المدمجة في SvelteKit، وما عليك فعله لتعمل هذه الميزات بأفضل صورة. وتذكّر أنه مع أن SvelteKit يوفّر أساسًا يسهل الوصول إليه، فإنك تظل مسؤولًا عن التأكد من أن شيفرة تطبيقك نفسها يمكن الوصول إليها. وإذا كنت جديدًا على إمكانية الوصول، فانظر قسم [«قراءة إضافية»](accessibility#Further-reading) في هذا الدليل لمزيد من الموارد.

نعلم أن إتقان إمكانية الوصول قد يكون صعبًا. وإذا أردت اقتراح تحسينات على طريقة تعامل SvelteKit معها، فنرجو [فتح issue على GitHub](https://github.com/sveltejs/kit/issues).

## إعلانات الـ route [#Route-announcements]

في التطبيقات التقليدية المعروضة على الخادم (server)، يؤدي كل تنقّل (navigation) (مثل النقر على وسم `<a>`) إلى إعادة تحميل الصفحة بالكامل. وعندما يحدث ذلك، تقرأ قارئات الشاشة (screen reader) وغيرها من التقنيات المساعدة عنوان الصفحة الجديدة بصوت مسموع، ليفهم المستخدمون أن الصفحة قد تغيرت.

ولأن التنقّل بين الصفحات في SvelteKit يحدث دون إعادة تحميل الصفحة (وهو ما يُعرف بالـ [client-side routing](glossary#Routing))، فإن SvelteKit يحقن [منطقة حية (live region)](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/ARIA_Live_Regions) في الصفحة تقرأ اسم الصفحة الجديدة بعد كل تنقّل. ويحدد SvelteKit اسم الصفحة الذي سيعلنه بفحص العنصر (element) `<title>`.

وبسبب هذا السلوك، ينبغي أن يكون لكل صفحة في تطبيقك عنوان فريد ووصفي. ويمكنك تحقيق ذلك في SvelteKit بوضع العنصر `<svelte:head>` في كل صفحة:

```svelte
<!--- file: src/routes/+page.svelte --->
<svelte:head>
	<title>Todo List</title>
</svelte:head>
```

سيتيح ذلك لقارئات الشاشة وغيرها من التقنيات المساعدة التعرّف على الصفحة الجديدة بعد حدوث التنقّل. كما أن وجود عنوان وصفي مهم أيضًا لـ [SEO](seo#Manual-setup-title-and-meta).

## إدارة التركيز [#Focus-management]

في التطبيقات التقليدية المعروضة على الخادم (server)، يعيد كل تنقّل التركيز (focus) إلى أعلى الصفحة. وهذا يضمن أن من يتصفحون الويب بلوحة المفاتيح أو بقارئ الشاشة (screen reader) يبدؤون التفاعل مع الصفحة من بدايتها.

ولمحاكاة هذا السلوك أثناء الـ client-side routing، ينقل SvelteKit التركيز إلى العنصر `<body>` بعد كل تنقّل وبعد كل [إرسال نموذج (form) محسّن](form-actions#Progressive-enhancement). وهناك استثناء واحد: إذا وُجد عنصر عليه السمة (attribute) [`autofocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/autofocus)، فسينقل SvelteKit التركيز إليه بدلًا من `<body>`. احرص على [مراعاة أثر ذلك على التقنيات المساعدة](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/autofocus#accessibility_considerations) عند استخدام هذه السمة.

وإذا أردت تخصيص إدارة التركيز في SvelteKit، فيمكنك استخدام الـ hook المسمّى `afterNavigate`:

```js
/// <reference types="@sveltejs/kit" />
// ---cut---
import { afterNavigate } from '$app/navigation';

afterNavigate(() => {
	/** @type {HTMLElement | null} */
	const to_focus = document.querySelector('.focus-me');
	to_focus?.focus();
});
```

ويمكنك أيضًا الانتقال برمجيًا إلى صفحة أخرى بالدالة (function) [`goto`]($app-navigation#goto). وافتراضيًا يكون لها سلوك الـ client-side routing نفسه الذي يحدث عند النقر على رابط. لكن `goto` تقبل أيضًا الخيار `reset: false`، الذي يحافظ على موضع التمرير الحالي والعنصر الذي عليه التركيز بدلًا من إعادة ضبطهما. وإذا استخدمت هذا الخيار، فتأكد من أن العنصر الذي عليه التركيز ما زال موجودًا في الصفحة بعد التنقّل. فإذا لم يعد موجودًا، سيضيع تركيز المستخدم، وتصبح التجربة مربكة لمستخدمي التقنيات المساعدة.

## السمة "lang" [#The-lang-attribute]

افتراضيًا، يضبط الـ template الخاص بالصفحات في SvelteKit اللغة الافتراضية للمستند على الإنجليزية. وإذا لم يكن محتواك بالإنجليزية، فعليك تعديل العنصر `<html>` في `src/app.html` ليحمل السمة (attribute) [`lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang#accessibility) الصحيحة. وهذا يضمن أن تستخدم أي تقنية مساعدة تقرأ المستند النطق الصحيح. فمثلًا إذا كان محتواك بالألمانية، فعدّل `app.html` على النحو التالي:

```html
/// file: src/app.html
<html lang="de">
```

وإذا كان محتواك متاحًا بعدة لغات، فينبغي أن تضبط السمة `lang` بحسب لغة الصفحة الحالية. ويمكنك فعل ذلك بالـ [hook المسمّى handle](hooks#handle) في SvelteKit:

```html
/// file: src/app.html
<html lang="%lang%">
```

```js
/// file: src/hooks.server.js
// @filename: utils.ts
export function get_lang(event: import('@sveltejs/kit').RequestEvent) {
	return 'en';
}

// @filename: hooks.server.js
import { get_lang } from './utils';
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export function handle({ event, resolve }) {
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', get_lang(event))
	});
}
```

## قراءة إضافية [#Further-reading]

في معظم الأحوال، بناء تطبيق SvelteKit يمكن الوصول إليه هو نفسه بناء تطبيق ويب يمكن الوصول إليه. ويمكنك تطبيق المعلومات الواردة في موارد إمكانية الوصول العامة التالية على أي تجربة ويب تبنيها:

- [MDN Web Docs: Accessibility](https://developer.mozilla.org/en-US/docs/Learn/Accessibility)
- [The A11y Project](https://www.a11yproject.com/)
- [كيف تستوفي WCAG (مرجع سريع)](https://www.w3.org/WAI/WCAG21/quickref/)
