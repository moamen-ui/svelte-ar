---
title: "حالة الصفحة والـ shallow routing"
---

أثناء تنقّلك داخل تطبيق SvelteKit تنشئ _عناصر السجل_ (history entry). والنقر على زرّي الرجوع والتقدّم يعبر هذه القائمة من العناصر، فيُعاد تشغيل أي دوال `load`، وتُستبدل الـ components الخاصة بالصفحات، ويُحدَّث موضع التمرير والعنصر (element) الذي عليه التركيز عند الحاجة.

وأحيانًا يفيد إنشاء عناصر سجل _دون_ إجراء تنقّل كامل. نسمّي هذا الـ _shallow routing_.

مثلًا، قد ترغب في عرض نافذة حوار (modal) يستطيع المستخدم إغلاقها بالرجوع. وهذا مفيد خصوصًا على الأجهزة المحمولة، حيث تكون إيماءات السحب أكثر طبيعية غالبًا من التعامل المباشر مع واجهة المستخدم. في هذه الحالات، قد تسبب نافذة الحوار التي _لا_ ترتبط بعنصر في السجل إحباطًا للمستخدم، إذ قد يسحب إلى الخلف محاولًا إغلاقها فيجد نفسه في الصفحة الخطأ.

يتيح SvelteKit ذلك عبر الدالة (function) [`goto`]($app-navigation#goto)، التي تسمح لك بربط حالة (state) بعنصر في السجل دون تنقّل، وذلك بالخيار `shallow: true`:

```svelte
<!--- file: +page.svelte --->
<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Modal from './Modal.svelte';

	function showModal() {
		goto('', {
			state: { showModal: true },
			shallow: true
		});
	}
</script>

<button onclick={showModal}>open</button>

{#if page.state.showModal}
	<Modal close={() => history.back()} />
{/if}
```

تتاح الحالة عالميًا عبر [كائن (object) الصفحة]($app-state#page) بالصيغة `page.state`. ويمكنك جعل حالة الصفحة آمنة الأنواع بالتصريح عن الواجهة (interface) [`App.PageState`](types#PageState) (عادةً في `src/app.d.ts`).

يمكن إغلاق نافذة الحوار بالرجوع (فتُلغى قيمة `page.state.showModal`) أو بالتفاعل معها بطريقة تؤدي إلى تشغيل الـ callback المسمّى `close`، وهو بدوره ينفّذ الرجوع برمجيًا.

ويمكنك أيضًا تحديث ما يظهر في شريط عنوان المتصفح أثناء التنقّل الضحل (shallow):

```js
import { goto } from '$app/navigation';
const state = { active: true };
// ---cut---
goto('/another/page', {
	state,
	shallow: true
});
```

> [!NOTE] إذا أعاد المستخدم تحميل الصفحة، فسيصل إلى `/another/page`، _لا_ إلى الصفحة المعروضة حاليًا — انظر [المحاذير](#Caveats).

وسواء اخترت تحديث الـ URL الظاهر أم لا، ستعمل [`beforeNavigate`]($app-navigation#beforeNavigate) و[`onNavigate`]($app-navigation#onNavigate) و[`afterNavigate`]($app-navigation#afterNavigate) مع `navigation.type === 'goto'` و`navigation.shallow === true`.

عندما يكون الـ shallow routing فعّالًا، تصبح `page.shallow` كائنًا بالشكل `{ url, params, route }` يصف الصفحة التي _كانت ستُعرض_ لو انتقل المستخدم إليها (وهذا ما يحدث مثلًا إذا أعاد تحميل الصفحة). أما `page.url` و`page.params` و`page.route` فتواصل وصف الصفحة المعروضة حاليًا.

```svelte
<!--- file: +page.svelte --->
<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
</script>

<p>The user-visible URL is {page.shallow?.url.href ?? page.url.href}</p>
<p>The actual page you're on is {page.url.href}</p>

<button onclick={() => goto('/shallow', { shallow: true })}>enter shallow route</button>
```

استدعاء `goto` عاديّ دون `shallow: true`، أو النقر على رابط قياسي، يُنهي الـ shallow routing.

والرجوع أو التقدّم إلى عنصر shallow يستعيد قيمتي `page.state` و`page.shallow` الخاصتين به. أما الصفحة المعروضة، ومن ثمّ `page.url`، فتبقى الصفحة التي كان المستخدم فيها عند استدعاء `goto`. وللانتقال إلى الـ URL الظاهر، استدعِ `goto(page.shallow.url)` دون `shallow: true`.

> [!LEGACY]
> في SvelteKit 2 كانت هذه الوظيفة تتحقق باستخدام `pushState` و`replaceState`، وهما الآن مهملتان (deprecated). استخدم `goto` مع `shallow: true` بدلًا منهما، واستخدم الخيار `replace` عند استبدال عنصر السجل الحالي.

## خيارات الـ routing [#Routing-options]

افتراضيًا تنشئ الأمثلة أعلاه عنصر تنقّل جديدًا في مكدّس السجل. وإذا لم تكن تريد ذلك، فيمكنك استبدال عنصر التنقّل الحالي بدلًا من ذلك:

```js
import { goto } from '$app/navigation';
const url = new URL('https://example.com');
const state = { showModal: true };
// ---cut---
goto(url, {
	state,
	replace: true
});
```

وافتراضيًا لا تُستعاد الحالة (state) المضبوطة بـ `goto` بعد إعادة تحميل الصفحة. ولتغيير ذلك استخدم `persistState`:

```js
import { goto } from '$app/navigation';
const url = new URL('https://example.com');
const state = { showModal: true };
// ---cut---
goto(url, {
	state,
	persistState: true
});
```

تحافظ عمليات التنقّل الضحلة افتراضيًا على موضع التمرير الحالي والعنصر (element) الذي عليه التركيز. ويمكنك أن تستثني نفسك من هذا السلوك (opt out) بالخيار `reset: true`:

```js
import { goto } from '$app/navigation';
const url = new URL('https://example.com');
// ---cut---
goto(url, {
	shallow: true,
	reset: true
});
```

> [!NOTE]
> لا تُملأ `page.state` إلا بعد تحميل JavaScript، وقد يتسبب ذلك في وميض واجهة المستخدم. استخدمها بحذر.

## تحميل البيانات لـ route [#Loading-data-for-a-route]

عند استخدام الـ shallow routing، قد ترغب في عرض `+page.svelte` آخر داخل الصفحة الحالية. فمثلًا، قد يؤدي النقر على صورة مصغّرة إلى ظهور عرض تفصيلي دون الانتقال إلى صفحة الصورة.

ولكي ينجح ذلك، عليك تحميل البيانات التي يتوقعها ذلك الـ `+page.svelte`. ومن الطرق المريحة لذلك استخدام [`preloadData`]($app-navigation#preloadData) داخل معالج حدث (event handler) `click` لعنصر `<a>`. فإذا كان العنصر (element) (أو أحد العناصر الأب) يستخدم [`data-sveltekit-preload-data`](link-options#data-sveltekit-preload-data)، فسيكون الطلب قد أُرسل مسبقًا، وسيعيد `preloadData` استخدامه.

```svelte
<!--- file: src/routes/photos/+page.svelte --->
<script>
	import { preloadData, goto } from '$app/navigation';
	import { page } from '$app/state';
	import Modal from './Modal.svelte';
	import PhotoPage from './[id]/+page.svelte';

	let { data } = $props();
</script>

{#each data.thumbnails as thumbnail}
	<a
		href="/photos/{thumbnail.id}"
		onclick={async (e) => {
			if (innerWidth < 640        // bail if the screen is too small
				|| e.shiftKey             // or the link is opened in a new window
				|| e.metaKey || e.ctrlKey // or a new tab (mac: metaKey, win/linux: ctrlKey)
				// should also consider clicking with a mouse scroll wheel
			) return;

			// prevent navigation
			e.preventDefault();

			const { href } = e.currentTarget;

			// run `load` functions (or rather, get the result of the `load` functions
			// that are already running because of `data-sveltekit-preload-data`)
			const result = await preloadData(href);

			if (result.type === 'loaded' && result.status === 200) {
				goto(href, { shallow: true, state: { selected: result.data } });
			} else {
				// something bad happened! try navigating
				goto(href);
			}
		}}
	>
		<img alt={thumbnail.alt} src={thumbnail.src} />
	</a>
{/each}

{#if page.state.selected}
	<Modal onclose={() => history.back()}>
		<!-- pass page data to the +page.svelte component,
		     just like SvelteKit would on navigation -->
		<PhotoPage data={page.state.selected} />
	</Modal>
{/if}
```

## المحاذير [#Caveats]

يتطلب الـ shallow routing وجود JavaScript. لذا انتبه عند استخدامه، وفكّر في سلوك احتياطي (fallback) معقول للحالة التي لا يتوفر فيها JavaScript.

الخادم لا يعلم شيئًا عن حالة (state) السجل. ولهذا تكون `page.state` كائنًا (object) فارغًا أثناء الـ SSR، وتؤدي إعادة التحميل إلى الانتقال مباشرةً إلى `page.shallow.url` السابق إن وُجد. بعبارة أخرى، إذا كانت قيمة `page.shallow.url.pathname` هي `/photos/123` قبل إعادة التحميل، فبعد إعادة التحميل ستكون `page.url.pathname` هي `/photos/123` وستكون `page.shallow` قيمة `null`، بصرف النظر عن الخيار `persistState`. (ينطبق هذا على التحميل الأولي للصفحة فقط، تفاديًا لوميض واجهة المستخدم عند بدء تطبيق العميل.)
