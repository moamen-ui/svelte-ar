---
title: "فتح الباب أمام الـ view transitions في SvelteKit 1.24"
description: "انتقالات سلسة بين الصفحات مع onNavigate"
author: Geoff Rich
authorURL: https://geoffrich.net
---

يجتاح [الـ view transitions API](https://developer.chrome.com/docs/web-platform/view-transitions/) عالم تطوير الويب مؤخرًا، وعن حق. فهو يبسّط عملية تحريك الانتقال بين حالتين للصفحة، وهذا مفيد خصوصًا في الانتقال بين الصفحات.

غير أنه لم يكن من السهل حتى الآن استخدام هذا الـ API في تطبيق SvelteKit، إذ كان من الصعب إيجاد المكان المناسب له في الـ lifecycle الخاص بالتنقّل (navigation). وقد أضاف SvelteKit 1.24 الـ lifecycle hook الجديد [`onNavigate`](/docs/kit/$app-navigation#onNavigate) ليجعل دمج الـ view transitions أسهل بكثير — فلنبدأ.

## كيف تعمل الـ view transitions [#How-view-transitions-work]

يمكنك بدء view transition باستدعاء `document.startViewTransition` وتمرير الـ callback الذي يحدّث الـ DOM بطريقة ما. وفي مثالنا اليوم، سيحدّث SvelteKit الـ DOM أثناء تنقّل المستخدم. وبعد أن ينتهي الـ callback، ينتقل المتصفح إلى الحالة (state) الجديدة للصفحة — وافتراضيًا يُجري تلاشيًا متقاطعًا (crossfade) بين الحالة القديمة والجديدة.

```js
// @errors: 2339 2304
const domUpdate = async () => {};
// ---cut---
document.startViewTransition(async () => {
	await domUpdate(); // mock function for demonstration purposes
});
```

يفعل المتصفح خلف الكواليس شيئًا بارعًا حقًا. فعند بدء الـ transition يلتقط الحالة الحالية للصفحة على هيئة لقطة شاشة، ثم يثبّت هذه اللقطة في مكانها بينما يتحدّث الـ DOM. وحين ينتهي التحديث يلتقط الحالة الجديدة ويحرّك الانتقال بين الحالتين.

هذه الميزة مطبّقة حاليًا في Chrome (والمتصفحات الأخرى المبنية على Chromium) فقط، لكن [WebKit يؤيدها أيضًا](https://github.com/WebKit/standards-positions/issues/48#issuecomment-1679760489). وحتى إن كان متصفحك لا يدعمها، فهي مرشحة مثالية لـ progressive enhancement، لأن بإمكاننا دائمًا الرجوع إلى تنقّل بلا حركة.

من المهم أن نلاحظ أن الـ view transitions هي API خاص بالمتصفح وليست جزءًا من SvelteKit. و`onNavigate` هو الـ API الوحيد الخاص بـ SvelteKit الذي سنستخدمه اليوم. أما كل ما عداه فيمكنك استخدامه في أي مكان تكتب فيه للويب! وللمزيد عن الـ view transitions API أنصحك بشدة بقراءة [شرح Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/) من كتابة Jake Archibald.

## كيف يعمل `onNavigate` [#How-onNavigate-works]

قبل أن نتعلم كتابة الـ view transitions، لنسلّط الضوء على الدالة (function) التي تجعل ذلك كله ممكنًا: [`onNavigate`](/docs/kit/$app-navigation#onNavigate).

كان في SvelteKit حتى وقت قريب دالتان من نوع lifecycle للتنقّل (navigation): [`beforeNavigate`](/docs/kit/$app-navigation#beforeNavigate) التي تُستدعى قبل بدء التنقّل، و[`afterNavigate`](/docs/kit/$app-navigation#afterNavigate) التي تُستدعى بعد تحديث الصفحة عقب التنقّل. ويقدّم SvelteKit 1.24 دالة ثالثة هي `onNavigate`، وتُستدعى عند كل تنقّل، قبل عرض الصفحة الجديدة مباشرةً. والأهم أنها تعمل _بعد_ اكتمال تحميل أي بيانات تحتاجها الصفحة — فبدء الـ view transition يمنع أي تفاعل مع الصفحة، ولهذا نريد أن نبدأه متأخرًا قدر الإمكان.

ويمكنك أيضًا أن تُرجع promise من `onNavigate`، فيعلّق التنقّل إلى أن يكتمل هذا الـ promise. وهذا يتيح لنا تأجيل إتمام التنقّل إلى أن يبدأ الـ view transition.

```js
// @errors: 2304 7006
function delayNavigation() {
	return new Promise((res) => setTimeout(res, 100));
}

onNavigate(async (navigation) => {
	// do some work immediately before the navigation completes

	// optionally return a promise to delay navigation until it resolves
	return delayNavigation();
});
```

وبعد أن فرغنا من هذا، لنرَ كيف تستخدم الـ view transitions في تطبيق SvelteKit الخاص بك.

## البدء مع الـ view transitions [#Getting-started-with-view-transitions]

أفضل طريقة لرؤية الـ view transitions أثناء العمل هي أن تجرّبها بنفسك. يمكنك تشغيل التطبيق التجريبي الخاص بـ SvelteKit بتنفيذ `npm create svelte@latest` في الطرفية على جهازك، أو في المتصفح عبر [StackBlitz](https://sveltekit.new). احرص على استخدام متصفح يدعم الـ view transitions API. وبعد أن يعمل التطبيق، أضف الشيفرة التالية إلى قسم الـ script في الملف `src/routes/+layout.svelte`.

```js
// @errors: 2305 7006 2339 2810
import { onNavigate } from '$app/navigation';

onNavigate((navigation) => {
	if (!document.startViewTransition) return;

	return new Promise((resolve) => {
		document.startViewTransition(async () => {
			resolve();
			await navigation.complete;
		});
	});
});
```

وبهذا يؤدي كل تنقّل إلى view transition. يمكنك أن ترى ذلك فورًا — فافتراضيًا يُجري المتصفح تلاشيًا متقاطعًا بين الصفحة القديمة والجديدة.

<video src="https://sveltejs.github.io/assets/video/vt-demo-1.mp4" controls muted playsinline></video>

> [!DETAILS] كيف تعمل الشيفرة
> قد تبدو هذه الشيفرة مخيفة بعض الشيء — وإن كنت فضوليًا فيمكنني شرحها سطرًا سطرًا، لكن يكفي الآن أن تعرف أن إضافتها تتيح لك التعامل مع الـ view transitions API أثناء التنقّل.
>
> كما ذكرنا أعلاه، يعمل الـ callback الخاص بـ `onNavigate` قبل عرض الصفحة الجديدة مباشرةً عقب التنقّل. وداخل الـ callback نتحقق من وجود `document.startViewTransition`. فإن لم تكن موجودة (أي أن المتصفح لا يدعمها) فنخرج مبكرًا.
>
> ثم نُرجع promise لتأخير إتمام التنقّل إلى أن يبدأ الـ view transition. ونستخدم [الـ promise constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/Promise) لنتحكم في وقت اكتمال الـ promise.
>
> ```js
> // @errors: 1108
> return new Promise((resolve) => {
> 	document.startViewTransition(async () => {
> 		resolve();
> 		await navigation.complete;
> 	});
> });
> ```
>
> داخل الـ promise constructor نبدأ الـ view transition. وداخل الـ callback الخاص بالـ view transition نُكمل الـ promise الذي أرجعناه للتو، وهذا يخبر SvelteKit بأن عليه إنهاء التنقّل. ومن المهم أن ينتظر التنقّل ولا ينتهي إلا _بعد_ أن نبدأ الـ view transition — فالمتصفح يحتاج إلى عمل snapshot للحالة القديمة كي ينتقل منها إلى الحالة (state) الجديدة.
>
> وأخيرًا، داخل الـ callback الخاص بالـ view transition ننتظر أن ينهي SvelteKit التنقّل عبر await على `navigation.complete`. وحين يكتمل `navigation.complete` تكون الصفحة الجديدة قد حُمّلت في الـ DOM، ويستطيع المتصفح تحريك الانتقال بين الحالتين.
>
> قد يبدو الأمر طويلًا بعض الشيء، لكننا حين لا نخفيه خلف abstraction نتيح لك التعامل مباشرةً مع الـ view transition وإجراء أي تخصيصات تحتاج إليها.

## تخصيص الـ transition بالـ CSS [#Customizing-the-transition-with-CSS]

يمكننا أيضًا تخصيص هذا الانتقال بين الصفحات باستخدام animation في الـ CSS. أضف قواعد الـ CSS التالية إلى قسم الـ style في الملف `+layout.svelte`.

```css
@keyframes fade-in {
	from {
		opacity: 0;
	}
}

@keyframes fade-out {
	to {
		opacity: 0;
	}
}

@keyframes slide-from-right {
	from {
		transform: translateX(30px);
	}
}

@keyframes slide-to-left {
	to {
		transform: translateX(-30px);
	}
}

:root::view-transition-old(root) {
	animation:
		90ms cubic-bezier(0.4, 0, 1, 1) both fade-out,
		300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-to-left;
}

:root::view-transition-new(root) {
	animation:
		210ms cubic-bezier(0, 0, 0.2, 1) 90ms both fade-in,
		300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-from-right;
}
```

الآن، عند التنقّل بين الصفحات، تتلاشى الصفحة القديمة وتنزلق إلى اليسار، وتظهر الصفحة الجديدة تدريجيًا منزلقةً من اليمين. وهذه الأنماط مأخوذة من [مقالة Chrome Developers الممتازة عن الـ view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/) من كتابة Jake Archibald، وهي تستحق القراءة إن أردت أن تفهم كل ما يمكنك فعله بهذا الـ API.

لاحظ أن علينا إضافة `:root` قبل العناصر (element) الوهمية `::view-transition`، فهذه العناصر لا توجد إلا في جذر المستند، ولا نريد أن يحصرها Svelte [في نطاق](/docs/svelte-components#style) الـ component.

ربما لاحظت أن الصفحة كلها تنزلق دخولًا وخروجًا، مع أن الترويسة متطابقة في الصفحتين القديمة والجديدة. ولجعل الانتقال أكثر سلاسة، يمكننا أن نمنح الترويسة `view-transition-name` فريدًا، فتتحرك بمعزل عن بقية الصفحة. في الملف `src/routes/Header.svelte` ابحث عن المحدِّد (selector) `header` في قسم الـ style وأضف اسمًا للـ view transition.

```css
header {
	display: flex;
	justify-content: space-between;
	view-transition-name: header;
}
```

الآن لن تتحرك الترويسة دخولًا وخروجًا عند التنقّل، بينما تتحرك بقية الصفحة.

<video src="https://sveltejs.github.io/assets/video/vt-demo-2.mp4" controls muted playsinline></video>

> [!DETAILS] تصحيح الأنواع
> بما أن `startViewTransition` ليست مدعومة في كل المتصفحات، فقد لا تعرف بيئة التطوير (IDE) الخاصة بك أنها موجودة. ولإزالة الأخطاء والحصول على تعريفات الأنواع (type definitions) الصحيحة، أضف ما يلي إلى الملف `app.d.ts`:
>
> ```dts
> declare global {
> 	// preserve any customizations you have here
> 	namespace App {
> 		// interface Error {}
> 		// interface Locals {}
> 		// interface PageData {}
> 		// interface Platform {}
> 	}
>
> 	// add these lines
> 	interface ViewTransition {
> 		updateCallbackDone: Promise<void>;
> 		ready: Promise<void>;
> 		finished: Promise<void>;
> 		skipTransition: () => void;
> 	}
>
> 	interface Document {
> 		startViewTransition(updateCallback: () => Promise<void>): ViewTransition;
> 	}
> }
>
> export {};
> ```

## تحريك عناصر منفردة [#Transitioning-individual-elements]

رأينا للتو أن منح عنصر (element) `view-transition-name` يفصله عن حركة بقية الصفحة. كما أن تعيين `view-transition-name` يوجّه المتصفح إلى تحريك العنصر بسلاسة نحو موضعه الجديد بعد اكتمال الانتقال. فالـ `view-transition-name` يعمل كمعرّف فريد يتيح للمتصفح مطابقة العناصر بين الحالتين القديمة والجديدة.

لنرَ كيف يبدو ذلك — في شريط التنقّل بالتطبيق التجريبي مثلث صغير يدل على الصفحة النشطة. وهو الآن يظهر فجأةً في موضعه الجديد بعد التنقّل. لنمنحه `view-transition-name` كي يحرّكه المتصفح إلى موضعه الجديد بدلًا من ذلك.

في الملف `src/routes/Header.svelte` ابحث عن قاعدة الـ CSS التي تنشئ مؤشر الصفحة النشطة وأضف إليها `view-transition-name`:

```css
li[aria-current='page']::before {
	/* other existing rules */
	view-transition-name: active-page;
}
```

بإضافة هذا السطر الواحد، سينزلق المؤشر بسلاسة إلى موضعه الجديد بدلًا من أن يقفز.

<video src="https://sveltejs.github.io/assets/video/vt-demo-3.mp4" controls muted playsinline></video>

(قد يسهل أن يفوتك الفرق — انظر إلى المثلث الصغير المتحرك في أعلى الشاشة!)

## تقليل الحركة [#Reduced-motion]

من المهم أن نحترم [تفضيلات الحركة](https://web.dev/prefers-reduced-motion/) لدى مستخدمينا عند تنفيذ الـ animation على الويب. فمجرد قدرتك على تنفيذ انتقال صفحات مبالَغ فيه لا يعني أنه ينبغي لك ذلك. ولتعطيل كل انتقالات الصفحات للمستخدمين الذين يفضّلون تقليل الحركة، أضف ما يلي إلى الملف العام `styles.css`:

```css
@media (prefers-reduced-motion) {
	::view-transition-group(*),
	::view-transition-old(*),
	::view-transition-new(*) {
		animation: none !important;
	}
}
```

قد يكون هذا أكثر الخيارات أمانًا، لكن تقليل الحركة لا يعني بالضرورة انعدام الـ animation. بل يمكنك النظر في كل view transition على حدة. فمثلًا، قد نعطّل حركة الانزلاق ونترك التلاشي المتقاطع الافتراضي (الذي لا ينطوي على حركة). ويمكنك فعل ذلك بلفّ قواعد `::view-transition` التي تريد تعطيلها داخل media query من نوع `prefers-reduced-motion: no-preference`:

```css
@media (prefers-reduced-motion: no-preference) {
	:root::view-transition-old(root) {
		animation:
			90ms cubic-bezier(0.4, 0, 1, 1) both fade-out,
			300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-to-left;
	}

	:root::view-transition-new(root) {
		animation:
			210ms cubic-bezier(0, 0, 0.2, 1) 90ms both fade-in,
			300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-from-right;
	}
}
```

## ما التالي؟ [#What's-next]

كما ترى، لا يخفي SvelteKit الكثير عن _كيفية_ عمل الـ view transitions — فأنت تتعامل مباشرةً مع `document.startViewTransition` و`::view-transition` المدمجتين في المتصفح، لا مع abstractions يوفّرها إطار العمل (framework) كتلك الموجودة في Nuxt وAstro. ونحن متحمسون لرؤية كيف سيستخدم الناس الـ view transitions في تطبيقات SvelteKit، ولمعرفة ما إذا كان من المنطقي أن نضيف في المستقبل abstractions أعلى مستوى من عندنا.

## الموارد [#Resources]

يمكنك العثور على شيفرة المثال المرافق لهذه المقالة [على GitHub](https://github.com/geoffrich/sveltekit-onnavigate-demo) والنسخة الحية [المنشورة على Vercel](https://sveltekit-onnavigate-demo.vercel.app/). وهذه موارد أخرى عن الـ view transitions قد تجدها مفيدة:

- [توثيق MDN للـ view transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
- [شرح Chrome للـ view transitions API](https://developer.chrome.com/docs/web-platform/view-transitions/)
- [Rich Harris يعرض الـ view transitions مع onNavigate](https://www.youtube.com/shorts/weOCWOD2UIo)
- [فيديو Svelte Summit الخاص بي الذي يوضح كيف تستخدم الـ view transitions لـ FLIP animations](https://youtu.be/K95TQ-Yh7Cw)
- [مثال قائمة الفواكه](https://sveltekit-shared-element-transitions-codelab.vercel.app/fruits) ([المصدر](https://github.com/geoffrich/sveltekit-view-transitions))
- [مثال قائمة فيديوهات Svelte Summit](https://http-203-svelte.vercel.app/) (مبني على [مثال لـ Jake Archibald](https://http203-playlist.netlify.app/)) ([المصدر](https://github.com/geoffrich/http-203-svelte))
