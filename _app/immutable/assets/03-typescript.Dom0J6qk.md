---
title: TypeScript
---

<!-- - [basically what we have today](https://svelte.dev/docs/typescript)
- built-in support, but only for type-only features
- generics
- using `Component` and the other helper types
- using `svelte-check` -->

يمكنك استخدام TypeScript داخل الـ components في Svelte. وتساعدك إضافات الـ IDE مثل [إضافة Svelte لـ VS Code](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode) على اكتشاف الأخطاء مباشرةً في المحرر، كما تفعل الأداة [`svelte-check`](https://www.npmjs.com/package/svelte-check) الشيء نفسه من سطر الأوامر، ويمكنك دمجها في الـ CI.

## `<script lang="ts">`

لاستخدام TypeScript داخل الـ components، أضف `lang="ts"` إلى وسوم (tag) `script`:

```svelte
<script lang="ts">
	let name: string = 'world';

	function greet(name: string) {
		alert(`Hello, ${name}!`);
	}
</script>

<button onclick={(e: Event) => greet(e.target.innerText)}>
	{name as string}
</button>
```

بهذا تستطيع استخدام الميزات التي تخص الأنواع فقط (_type-only_) في TypeScript، أي كل ما يختفي ببساطة عند التحويل إلى JavaScript، مثل توضيحات الأنواع (type annotation) وتصريحات الواجهات (interface). أما الميزات التي تتطلب أن يُخرج المصرّف (compiler) الخاص بـ TypeScript شيفرة فعلية فغير مدعومة، ومنها:

- استخدام الـ enums
- استخدام المُعدِّلات `private` أو `protected` أو `public` في الـ constructor مع القيم الابتدائية
- استخدام ميزات لم تصبح بعدُ جزءًا من معيار ECMAScript (أي ليست في المستوى 4 من عملية TC39)، ولذلك لم يُنفَّذ دعمها حتى الآن في Acorn، وهو الـ parser الذي نستخدمه لتحليل JavaScript

وإذا أردت استخدام إحدى هذه الميزات، فعليك إعداد preprocessor للوسم `script`.

## إعداد الـ preprocessor [#Preprocessor-setup]

لاستخدام ميزات TypeScript التي لا تقتصر على الأنواع داخل الـ components، عليك إضافة preprocessor يحوّل TypeScript إلى JavaScript.

### استخدام Vite [#Using-Vite]

إذا كنت تستخدم SvelteKit، أو Vite _من دون_ SvelteKit، فيمكنك استخدام `vitePreprocess` من `@sveltejs/vite-plugin-svelte` في ملف الإعدادات:

```ts
/// file: svelte.config.js
// @noErrors
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
	// Note the additional `{ script: true }`
	preprocess: vitePreprocess({ script: true })
};

export default config;
```

### استخدام أدوات بناء أخرى [#Using-other-build-tools]

أما إذا كنت تستخدم أدوات مثل Rollup (عبر [rollup-plugin-svelte](https://github.com/sveltejs/rollup-plugin-svelte)) أو Webpack (عبر [svelte-loader](https://github.com/sveltejs/svelte-loader))، فثبّت `typescript` و`svelte-preprocess` وأضف الـ preprocessor إلى إعدادات الـ plugin. راجع ملف README الخاص بكل plugin لمعرفة المزيد.

> [!NOTE] إذا كنت تبدأ مشروعًا جديدًا، فنوصي باستخدام SvelteKit أو Vite بدلًا من ذلك

## إعدادات tsconfig.json [#tsconfig.json-settings]

عند استخدام TypeScript، تأكد من أن الملف `tsconfig.json` مضبوط ضبطًا صحيحًا.

- استخدم [`target`](https://www.typescriptlang.org/tsconfig/#target) بقيمة `ES2015` على الأقل حتى لا تُصرَّف الأصناف (class) إلى دوال (function)
- اضبط [`verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax) على `true` لتبقى الـ imports كما هي
- اضبط [`isolatedModules`](https://www.typescriptlang.org/tsconfig/#isolatedModules) على `true` ليُنظر إلى كل ملف بمعزل عن غيره. فلدى TypeScript بعض الميزات التي تتطلب تحليلًا وتصريفًا عبر عدة ملفات، وهو ما لا يفعله المصرّف (compiler) الخاص بـ Svelte ولا أدوات مثل Vite.

## تحديد أنواع `$props` [#Typing-$props]

حدّد نوع `$props` كما تفعل مع أي كائن (object) عادي له خصائص (property) معينة.

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		requiredProperty: number;
		optionalProperty?: boolean;
		snippetWithStringArgument: Snippet<[string]>;
		eventHandler: (arg: string) => void;
		[key: string]: unknown;
	}

	let {
		requiredProperty,
		optionalProperty,
		snippetWithStringArgument,
		eventHandler,
		...everythingElse
	}: Props = $props();
</script>

<button onclick={() => eventHandler('clicked button')}>
	{@render snippetWithStringArgument('hello')}
</button>
```

## الأنواع العامة مع `$props` [#Generic-$props]

يمكن للـ components أن تصرّح عن علاقة عامة (generic) بين خصائصها. مثال ذلك component عام لعرض قائمة، يستقبل قائمة من العناصر وخاصية (property) callback تستقبل عنصرًا من تلك القائمة. وللتصريح بأن الخاصية `items` والـ callback المسمّى `select` يعملان على الأنواع نفسها، أضف السمة (attribute) المسمّاة `generics` إلى الوسم `script`:

```svelte
<script lang="ts" generics="Item extends { text: string }">
	interface Props {
		items: Item[];
		select(item: Item): void;
	}

	let { items, select }: Props = $props();
</script>

{#each items as item}
	<button onclick={() => select(item)}>
		{item.text}
	</button>
{/each}
```

ما تكتبه في `generics` هو ما تضعه بين القوسين `<...>` في الدالة العامة (generic function). أي أنه يمكنك استخدام عدة أنواع عامة، و`extends`، وأنواع بديلة احتياطية (fallback).

## تحديد أنواع الـ wrapper components [#Typing-wrapper-components]

إذا كنت تكتب component يلفّ عنصرًا (element) أصليًا، فقد ترغب في إتاحة جميع سمات (attribute) العنصر الأصلي للمستخدم. في هذه الحالة استخدم إحدى الواجهات (interface) التي توفرها `svelte/elements` أو وسّعها. هذا مثال على component مسمّى `Button`:

```svelte
<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let { children, ...rest }: HTMLButtonAttributes = $props();
</script>

<button {...rest}>
	{@render children?.()}
</button>
```

ليس لكل عنصر تعريف نوع (type definition) خاص به. وللعناصر التي ليس لها تعريف، استخدم `SvelteHTMLElements`:

```svelte
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { children, ...rest }: SvelteHTMLElements['div'] = $props();
</script>

<div {...rest}>
	{@render children?.()}
</div>
```

## تحديد أنواع `$state` [#Typing-$state]

يمكنك تحديد نوع `$state` كما تفعل مع أي متغير (variable) آخر.

```ts
let count: number = $state(0);
```

وإذا لم تعطِ `$state` قيمة ابتدائية، فسيكون `undefined` جزءًا من أنواعه.

```ts
// @noErrors
// Error: Type 'number | undefined' is not assignable to type 'number'
let count: number = $state();
```

يمكنك تمرير النوع مباشرةً معاملًا عامًا (generic parameter) للتعامل مع ذلك بأمان، وعندها سيستنتج TypeScript أن نوع المتغير هو `number | undefined`.

```ts
let count = $state<number>();
```

وإذا كنت تعلم أن المتغير _سيكون_ معرَّفًا قبل أول استخدام له، فاستخدم التحويل بـ `as` (casting). وهذا مفيد خصوصًا في سياق الأصناف (class):

```ts
class Counter {
	count = $state() as number;
	constructor(initial: number) {
		this.count = initial;
	}
}
```

## النوع `Component` [#The-Component-type]

الـ components في Svelte من النوع `Component`. ويمكنك استخدامه والأنواع المرتبطة به للتعبير عن قيود متنوعة.

ويمكنك استخدامه مع الـ components الديناميكية (dynamic) لتقييد أنواع الـ components التي يمكن تمريرها إليها:

```svelte
<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		// only components that have at most the "prop"
		// property required can be passed
		DynamicComponent: Component<{ prop: string }>;
	}

	let { DynamicComponent }: Props = $props();
</script>

<DynamicComponent prop="foo" />
```

> [!LEGACY] في Svelte 4 كانت الـ components من النوع `SvelteComponent`

ولاستخراج الخصائص (property) من component، استخدم `ComponentProps`.

```ts
import type { Component, ComponentProps } from 'svelte';
import MyComponent from './MyComponent.svelte';

function withProps<TComponent extends Component<any>>(
	component: TComponent,
	props: ComponentProps<TComponent>
) {}

// Errors if the second argument is not the correct props expected
// by the component in the first argument.
withProps(MyComponent, { foo: 'bar' });
```

استخدم `typeof MyComponent` لتحديد نوع component من Svelte 5. ولتحديد نوع الـ exports المتاحة من خلال [`bind:this`](bind#bind:this)، استخدم `ReturnType<typeof MyComponent>`. وهذا يعمل أيضًا مع الـ components الديناميكية التي تُمرَّر كـ props.

```svelte
<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		DynamicComponent: Component<{ label: string }, { focus: () => void }>;
	}

	let { DynamicComponent }: Props = $props();
	let componentInstance: ReturnType<typeof DynamicComponent> | null = $state(null);
</script>

<DynamicComponent label="Name" bind:this={componentInstance} />
<button onclick={() => componentInstance?.focus()}>Focus input</button>
```

يبدأ المثال بتهيئة الـ binding بالقيمة `null`. يُسند Svelte النسخة (instance) عند الـ mount، ويعيد الـ binding إلى `null` عند الـ unmount.

> [!LEGACY] في Svelte 4 كان الـ component المستورد صنفًا (class)، فكان `MyComponent` نفسه هو نوع نسخته.

## توسيع أنواع DOM المدمجة [#Enhancing-built-in-DOM-types]

يبذل Svelte أقصى جهده لتوفير جميع أنواع الـ DOM الخاصة بـ HTML. وقد ترغب أحيانًا في استخدام سمات (attribute) تجريبية أو أحداث (event) مخصصة قادمة من action. وفي هذه الحالات سيرمي TypeScript خطأ في الأنواع يقول إنه لا يعرف هذه الأنواع. فإن كانت السمة أو الحدث قياسيًا وغير تجريبي، فقد يكون السبب نقصًا في [تعريفات الأنواع (type definitions) الخاصة بـ HTML](https://github.com/sveltejs/svelte/blob/main/packages/svelte/elements.d.ts) لدينا، وفي هذه الحالة يسعدنا أن تفتح issue أو PR لإصلاحه.

أما إن كانت السمة أو الحدث مخصصًا أو تجريبيًا، فيمكنك توسيع التعريفات بإضافة تصريحات إلى الـ module المسمّى `svelte/elements` هكذا:

```ts
/// file: additional-svelte-typings.d.ts
import { HTMLButtonAttributes } from 'svelte/elements';

declare module 'svelte/elements' {
	// add a new element
	export interface SvelteHTMLElements {
		'custom-button': HTMLButtonAttributes;
	}

	// add a new global attribute that is available on all html elements
	export interface HTMLAttributes<T> {
		globalattribute?: string;
	}

	// add a new attribute for button elements
	export interface HTMLButtonAttributes {
		veryexperimentalattribute?: string;
	}
}

export {}; // ensure this is not an ambient module, else types will be overridden instead of augmented
```

ثم تأكد من أن ملف `d.ts` مشار إليه في `tsconfig.json`. فإذا كان فيه شيء مثل `"include": ["src/**/*"]` وملف `d.ts` داخل `src`، فينبغي أن يعمل. وقد تحتاج إلى إعادة التحميل لتظهر التغييرات.
