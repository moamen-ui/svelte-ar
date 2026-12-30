---
title: "دليل الـ migration إلى Svelte 4"
---

يقدّم دليل الـ migration هذا نظرة عامة على كيفية الانتقال من Svelte 3 إلى Svelte 4. راجع الـ pull requests المرتبطة لمزيد من التفاصيل عن كل تغيير. استخدم الـ migration script لتطبيق بعض هذه التغييرات تلقائيًا: `npx svelte-migrate@latest svelte-4`

إذا كنت مؤلف مكتبة، ففكّر هل ستدعم Svelte 4 فقط أم يمكنك دعم Svelte 3 أيضًا. ولأن معظم التغييرات الكاسرة (breaking change) لا تمسّ كثيرًا من الناس، فقد يكون ذلك ممكنًا بسهولة. وتذكّر كذلك تحديث نطاق الإصدارات في `peerDependencies`.

## الحد الأدنى من متطلبات الإصدار [#Minimum-version-requirements]

- رقِّ إلى Node 16 أو أعلى. الإصدارات الأقدم لم تعد مدعومة. ([#8566](https://github.com/sveltejs/svelte/issues/8566))
- إذا كنت تستخدم SvelteKit، فرقِّ إلى 1.20.4 أو أحدث ([sveltejs/kit#10172](https://github.com/sveltejs/kit/pull/10172))
- إذا كنت تستخدم Vite دون SvelteKit، فرقِّ `vite-plugin-svelte` إلى 2.4.1 أو أحدث ([#8516](https://github.com/sveltejs/svelte/issues/8516))
- إذا كنت تستخدم webpack، فرقِّه إلى webpack 5 أو أعلى، ورقِّ `svelte-loader` إلى 3.1.8 أو أعلى. الإصدارات الأقدم لم تعد مدعومة. ([#8515](https://github.com/sveltejs/svelte/issues/8515), [198dbcf](https://github.com/sveltejs/svelte/commit/198dbcf))
- إذا كنت تستخدم Rollup، فرقِّ `rollup-plugin-svelte` إلى 7.1.5 أو أعلى ([198dbcf](https://github.com/sveltejs/svelte/commit/198dbcf))
- إذا كنت تستخدم TypeScript، فرقِّه إلى TypeScript 5 أو أعلى. قد تظل الإصدارات الأقدم تعمل، لكن لا نضمن ذلك. ([#8488](https://github.com/sveltejs/svelte/issues/8488))

## شروط `browser` للـ bundlers [#Browser-conditions-for-bundlers]

يجب على الـ bundlers الآن تحديد الشرط `browser` عند بناء bundle للـ frontend الموجّه إلى المتصفح. يتولى SvelteKit وVite ذلك تلقائيًا. أما إن كنت تستخدم غيرهما، فقد تلاحظ أن الـ callbacks الخاصة بدورة الحياة، مثل `onMount`، لا تُستدعى، وعندها ستحتاج إلى تحديث إعدادات حلّ الـ modules.
- في Rollup يُضبط ذلك داخل الـ plugin المسمّى `@rollup/plugin-node-resolve` بتعيين `browser: true` في خياراته. انظر توثيق [`rollup-plugin-svelte`](https://github.com/sveltejs/rollup-plugin-svelte/#usage) لمزيد من التفاصيل
- في webpack يُضبط ذلك بإضافة `"browser"` إلى المصفوفة (array) `conditionNames`. وقد تحتاج أيضًا إلى تحديث إعدادات `alias` إن كنت قد ضبطتها. انظر توثيق [`svelte-loader`](https://github.com/sveltejs/svelte-loader#usage) لمزيد من التفاصيل

([#8516](https://github.com/sveltejs/svelte/issues/8516))

## إزالة المخرجات المتعلقة بـ CJS [#Removal-of-CJS-related-output]

لم يعد Svelte يدعم صيغة CommonJS (CJS) لمخرجات المصرّف (compiler)، كما أزال الـ hook المسمّى `svelte/register` وإصدار وقت التشغيل (runtime) الخاص بـ CJS. إذا كنت بحاجة إلى البقاء على صيغة CJS، ففكّر في استخدام bundler لتحويل مخرجات ESM الخاصة بـ Svelte إلى CJS في خطوة تلي البناء. ([#8613](https://github.com/sveltejs/svelte/issues/8613))

## أنواع أكثر صرامة لدوال Svelte [#Stricter-types-for-Svelte-functions]

أصبحت هناك أنواع (type) أكثر صرامة لكل من `createEventDispatcher` و`Action` و`ActionReturn` و`onMount`:

- صار `createEventDispatcher` يتيح تحديد ما إذا كان الـ payload اختياريًا أو مطلوبًا أو غير موجود، وتُفحص مواضع الاستدعاء وفقًا لذلك ([#7224](https://github.com/sveltejs/svelte/issues/7224))

```ts
// @errors: 2554 2345
import { createEventDispatcher } from 'svelte';

const dispatch = createEventDispatcher<{
	optional: number | null;
	required: string;
	noArgument: null;
}>();

// Svelte version 3:
dispatch('optional');
dispatch('required'); // I can still omit the detail argument
dispatch('noArgument', 'surprise'); // I can still add a detail argument

// Svelte version 4 using TypeScript strict mode:
dispatch('optional');
dispatch('required'); // error, missing argument
dispatch('noArgument', 'surprise'); // error, cannot pass an argument
```

- صار للنوعين `Action` و`ActionReturn` نوع افتراضي للمعامل (parameter) هو `undefined`، أي أنك تحتاج إلى تحديد النوع العام (generic) إذا أردت الإشارة إلى أن الـ action يستقبل معاملًا. سيُجري الـ migration script ذلك تلقائيًا ([#7442](https://github.com/sveltejs/svelte/pull/7442))

```ts
// @noErrors
---const action: Action = (node, params) => { ... } // this is now an error if you use params in any way---
+++const action: Action<HTMLElement, string> = (node, params) => { ... } // params is of type string+++
```

- يعرض `onMount` الآن خطأ في الأنواع إذا أرجعت منه دالة (function) بشكل غير متزامن (asynchronous)، لأن هذا على الأرجح خطأ برمجي في شيفرتك تتوقع فيه أن يُستدعى الـ callback عند الـ destroy، بينما لا يحدث ذلك إلا للدوال التي تُرجَع بشكل متزامن (synchronous) ([#8136](https://github.com/sveltejs/svelte/issues/8136))

```js
// @noErrors
// Example where this change reveals an actual bug
onMount(
---	// someCleanup() not called because function handed to onMount is async
	async () => {
		const something = await foo();---
+++	// someCleanup() is called because function handed to onMount is sync
	() => {
		foo().then(something => {...});
		// ...
		return () => someCleanup();
	}
);
```

## الـ custom elements مع Svelte [#Custom-Elements-with-Svelte]

أُعيدت هيكلة إنشاء الـ custom elements في Svelte وتحسينها بدرجة كبيرة. صار الخيار `tag` مهملًا (deprecated) لصالح الخيار الجديد `customElement`:

```svelte
---<svelte:options tag="my-component" />---
+++<svelte:options customElement="my-component" />+++
```

أُجري هذا التغيير لإتاحة [مزيد من قابلية الضبط](custom-elements#Component-options) في الحالات المتقدمة. سيعدّل الـ migration script شيفرتك تلقائيًا. كما تغيّر توقيت تحديث الخصائص (property) قليلًا. ([#8457](https://github.com/sveltejs/svelte/issues/8457))

## إهمال `SvelteComponentTyped` [#SvelteComponentTyped-is-deprecated]

صار `SvelteComponentTyped` مهملًا (deprecated)، لأن `SvelteComponent` أصبح يضم الآن كل إمكانات الأنواع (type) فيه. استبدل كل ظهور لـ `SvelteComponentTyped` بـ `SvelteComponent`.

```js
---import { SvelteComponentTyped } from 'svelte';---
+++import { SvelteComponent } from 'svelte';+++

---export class Foo extends SvelteComponentTyped<{ aProp: string }> {}---
+++export class Foo extends SvelteComponent<{ aProp: string }> {}+++
```

إذا كنت تستخدم `SvelteComponent` سابقًا كنوع لنسخة الـ component (instance)، فقد يظهر لك الآن خطأ في الأنواع غامض نوعًا ما، يُحَلّ بتغيير `: typeof SvelteComponent` إلى `: typeof SvelteComponent<any>`.

```svelte
<script>
	import ComponentA from './ComponentA.svelte';
	import ComponentB from './ComponentB.svelte';
	import { SvelteComponent } from 'svelte';

	let component: typeof SvelteComponent+++<any>+++;

	function choseRandomly() {
		component = Math.random() > 0.5 ? ComponentA : ComponentB;
	}
</script>

<button on:click={choseRandomly}>random</button>
<svelte:element this={component} />
```

سينفّذ الـ migration script الأمرين تلقائيًا. ([#8512](https://github.com/sveltejs/svelte/issues/8512))

## الـ transitions محلية افتراضيًا [#Transitions-are-local-by-default]

أصبحت الـ transitions محلية (local) افتراضيًا لتجنّب الالتباس عند التنقّل بين الصفحات. تعني «محلية» أن الـ transition لن يعمل إذا كان داخل كتلة (block) تحكم متداخلة (nested) (`each/if/await/key`) وكانت الكتلة التي تُنشأ أو تُزال هي كتلة أعلى منها لا الكتلة الأب (parent) المباشرة. في المثال التالي، لن يعمل الـ animation الخاص بدخول `slide` إلا عندما تتحول `success` من `false` إلى `true`، لكنه _لن_ يعمل عندما تتحول `show` من `false` إلى `true`:

```svelte
{#if show}
	...
	{#if success}
		<p in:slide>Success</p>
	{/if}
{/if}
```

لجعل الـ transitions عامة (global)، أضف المعدِّل `|global`، فتعمل حينها عند إنشاء _أي_ كتلة تحكم أعلى منها أو إزالتها. سيفعل الـ migration script ذلك تلقائيًا. ([#6686](https://github.com/sveltejs/svelte/issues/6686))

## الـ bindings الخاصة بالـ default slot [#Default-slot-bindings]

لم تعد الـ bindings الخاصة بالـ default slot متاحة للـ named slots، والعكس صحيح:

```svelte
<script>
	import Nested from './Nested.svelte';
</script>

<Nested let:count>
	<p>
		count in default slot — is available: {count}
	</p>
	<p slot="bar">
		count in bar slot — is not available: {count}
	</p>
</Nested>
```

هذا يجعل الـ slot bindings أكثر اتساقًا، إذ يكون السلوك غير معرَّف عندما يكون الـ default slot، مثلًا، قادمًا من قائمة بينما الـ named slot ليس كذلك. ([#6049](https://github.com/sveltejs/svelte/issues/6049))

## الـ preprocessors [#Preprocessors]

تغيّر الترتيب الذي تُطبَّق به الـ preprocessors. صارت الـ preprocessors تُنفَّذ الآن بالترتيب، وداخل المجموعة الواحدة يكون الترتيب: markup ثم script ثم style.

```js
// @errors: 2304
import { preprocess } from 'svelte/compiler';

const { code } = await preprocess(
	source,
	[
		{
			markup: () => {
				console.log('markup-1');
			},
			script: () => {
				console.log('script-1');
			},
			style: () => {
				console.log('style-1');
			}
		},
		{
			markup: () => {
				console.log('markup-2');
			},
			script: () => {
				console.log('script-2');
			},
			style: () => {
				console.log('style-2');
			}
		}
	],
	{
		filename: 'App.svelte'
	}
);

// Svelte 3 logs:
// markup-1
// markup-2
// script-1
// script-2
// style-1
// style-2

// Svelte 4 logs:
// markup-1
// script-1
// style-1
// markup-2
// script-2
// style-2
```

قد يؤثر هذا فيك مثلًا إذا كنت تستخدم `MDsveX`، وفي هذه الحالة تأكد من أنه يأتي قبل أي preprocessor خاص بـ script أو style.

```js
// @noErrors
preprocess: [
---	vitePreprocess(),
	mdsvex(mdsvexConfig)---
+++	mdsvex(mdsvexConfig),
	vitePreprocess()+++
]
```

ويجب أن يكون لكل preprocessor اسم أيضًا. ([#8618](https://github.com/sveltejs/svelte/issues/8618))

## الـ package الجديد لـ eslint [#New-eslint-package]

صار `eslint-plugin-svelte3` مهملًا (deprecated). قد يظل يعمل مع Svelte 4، لكننا لا نضمن ذلك. نوصي بالانتقال إلى الـ package الجديد الخاص بنا، [eslint-plugin-svelte](https://github.com/sveltejs/eslint-plugin-svelte). انظر [هذا المنشور على GitHub](https://github.com/sveltejs/kit/issues/10242#issuecomment-1610798405) للاطلاع على تعليمات الـ migration. أو يمكنك إنشاء مشروع جديد بالأمر `npm create svelte@latest`، واختيار خيار eslint (ومعه TypeScript إن لزم)، ثم نسخ الملفات المتعلقة به إلى مشروعك الحالي.

## تغييرات كاسرة أخرى [#Other-breaking-changes]

- تُضاف السمة (attribute) `inert` الآن إلى العناصر (element) التي تخضع لـ outro، لجعلها غير مرئية للتقنيات المساعدة ومنع التفاعل معها. ([#8628](https://github.com/sveltejs/svelte/pull/8628))
- صار وقت التشغيل (runtime) يستخدم `classList.toggle(name, boolean)`، وقد لا تعمل في المتصفحات القديمة جدًا. فكّر في استخدام [polyfill](https://github.com/eligrey/classList.js) إذا كنت بحاجة إلى دعم هذه المتصفحات. ([#8629](https://github.com/sveltejs/svelte/issues/8629))
- صار وقت التشغيل يستخدم الـ constructor الخاص بـ `CustomEvent`، وقد لا يعمل في المتصفحات القديمة جدًا. فكّر في استخدام [polyfill](https://github.com/theftprevention/event-constructor-polyfill/tree/master) إذا كنت بحاجة إلى دعم هذه المتصفحات. ([#8775](https://github.com/sveltejs/svelte/pull/8775))
- على من ينفّذون الـ stores الخاصة بهم من الصفر باستخدام الواجهة (interface) `StartStopNotifier` من `svelte/store` — وهي التي تُمرَّر إلى دالة (function) الإنشاء في `writable` وما شابهها — أن يمرّروا الآن دالة update إضافةً إلى الدالة set. لا يؤثر هذا في من يستخدمون الـ stores الحالية في Svelte أو يُنشئونها بها. ([#6750](https://github.com/sveltejs/svelte/issues/6750))
- سيرمي `derived` الآن خطأ إذا مُرّرت إليه قيم falsy بدلًا من الـ stores. ([#7947](https://github.com/sveltejs/svelte/issues/7947))
- أُزيلت تعريفات الأنواع (type definitions) الخاصة بـ `svelte/internal` لزيادة تثبيط استخدام تلك الدوال الداخلية التي ليست جزءًا من الـ API العام. ومن المرجح أن يتغير معظمها في Svelte 5
- صار Svelte يجمّع إزالة عقد (node) الـ DOM في batch، مما يغيّر ترتيبها قليلًا، وقد يؤثر ذلك في ترتيب الأحداث (event) المُطلَقة إذا كنت تستخدم `MutationObserver` على هذه العناصر ([#8763](https://github.com/sveltejs/svelte/pull/8763))
- إذا كنت قد وسّعت الـ typings العامة (global) عبر فضاء الأسماء (namespace) `svelte.JSX`، فعليك الانتقال إلى استخدام فضاء الأسماء `svelteHTML`. وبالمثل، إن كنت تستخدم `svelte.JSX` للوصول إلى تعريفات الأنواع منها، فعليك الانتقال إلى استخدام الأنواع من `svelte/elements`. يمكنك الاطلاع على مزيد من المعلومات حول ما يجب فعله [هنا](https://github.com/sveltejs/language-tools/blob/master/docs/preprocessors/typescript.md#im-getting-deprecation-warnings-for-sveltejsx--i-want-to-migrate-to-the-new-typings)
