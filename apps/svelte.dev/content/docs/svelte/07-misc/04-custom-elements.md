---
title: "الـ custom elements"
---

<!-- - [basically what we have today](https://svelte.dev/docs/custom-elements-api) -->

يمكن أيضًا تصريف الـ components في Svelte إلى custom elements (وتسمى كذلك web components) باستخدام خيار المصرّف (compiler) `customElement: true`. وعليك تحديد اسم الوسم (tag) للـ component باستخدام [العنصر (element)](svelte-options) `<svelte:options>`. ويمكنك داخل الـ custom element الوصول إلى العنصر المضيف عبر الـ rune المسمّى [`$host`](https://svelte.dev/docs/svelte/$host).

```svelte
<svelte:options customElement="my-element" />

<script>
	let { name = 'world' } = $props();
</script>

<h1>Hello {name}!</h1>
<slot />
```

يمكنك ترك اسم الوسم لأي من الـ components الداخلية التي لا تريد إتاحتها للخارج، واستخدامها كما تستخدم أي components عادية في Svelte. ومع ذلك يستطيع مستهلكو الـ component تسميته لاحقًا عند الحاجة، عبر الخاصية الثابتة (static property) `element` التي تحتوي على الـ constructor الخاص بالـ custom element، والمتاحة عندما يكون خيار المصرّف `customElement` بالقيمة `true`.

```js
// @noErrors
import MyElement from './MyElement.svelte';

customElements.define('my-element', MyElement.element);
```

بعد تعريف الـ custom element، يمكن استخدامه كأي عنصر DOM عادي:

```js
document.body.innerHTML = `
	<my-element>
		<p>This is some slotted content</p>
	</my-element>
`;
```

تُتاح أي [props](basic-markup#Component-props) كخصائص لعنصر DOM، كما يمكن قراءتها وكتابتها كسمات (attribute) متى أمكن ذلك.

```js
// @noErrors
const el = document.querySelector('my-element');

// get the current value of the 'name' prop
console.log(el.name);

// set a new value, updating the shadow DOM
el.name = 'everybody';
```

لاحظ أنه عليك سرد جميع الخصائص صراحةً، أي أن كتابة `let props = $props()` دون التصريح عن `props` في [خيارات الـ component](#Component-options) تعني أن Svelte لا يستطيع معرفة الـ props التي يجب إتاحتها كخصائص على عنصر DOM.

## الـ lifecycle الخاص بالـ component [#Component-lifecycle]

تُنشأ الـ custom elements من الـ components في Svelte بأسلوب الـ wrapper، أي أن الـ component الداخلي في Svelte لا يعرف أنه custom element. ويتولى الـ wrapper الخاص بالـ custom element إدارة الـ lifecycle الخاص به بالشكل المناسب.

عند إنشاء custom element، لا يُنشأ الـ component الذي يلفّه في Svelte فورًا، بل يُنشأ في الـ tick التالي بعد استدعاء `connectedCallback`. أما الخصائص (property) التي تُسند إلى الـ custom element قبل إدراجه في الـ DOM فتُحفظ مؤقتًا ثم تُعيَّن عند إنشاء الـ component، فلا تضيع قيمها. لكن الأمر لا ينطبق على استدعاء الدوال (function) المصدَّرة من الـ custom element، إذ لا تصبح متاحة إلا بعد الـ mount للعنصر (element). وإذا احتجت إلى استدعاء دوال قبل إنشاء الـ component، فيمكنك الالتفاف على ذلك باستخدام [الخيار `extend`](#Component-options).

وعند إنشاء custom element مكتوب بـ Svelte أو تحديثه، ينعكس التغيير في الـ shadow DOM في الـ tick التالي لا فورًا. وبهذه الطريقة يمكن عمل batch للتحديثات، ولا يؤدي نقل عناصر الـ DOM، الذي يفصل العنصر مؤقتًا (وبشكل متزامن) عن الـ DOM، إلى عمل unmount للـ component الداخلي.

ويعمل Svelte destroy للـ component الداخلي في الـ tick التالي بعد استدعاء `disconnectedCallback`.

## خيارات الـ component [#Component-options]

عند بناء custom element، يمكنك تخصيص عدة جوانب منه بتعريف `customElement` ككائن (object) داخل `<svelte:options>`، وذلك منذ Svelte 4. ويمكن أن يحتوي هذا الكائن على الخصائص (property) التالية:

- `tag: string`: خاصية اختيارية تحدد اسم الـ custom element. وإذا حُددت، يُعرَّف custom element بهذا الاسم في سجل `customElements` الخاص بالمستند عند استيراد هذا الـ component.
- `shadow`: خاصية اختيارية لتعديل خصائص الـ shadow root. وتقبل القيم التالية:
  - `"none"`: لا يُنشأ shadow root. لاحظ أن الأنماط (styles) حينئذ لا تعود معزولة، ولا يمكنك استخدام الـ slots.
  - `"open"`: يُنشأ shadow root بالخيار `mode: "open"`.
  - [`ShadowRootInit`](https://developer.mozilla.org/en-US/docs/Web/API/Element/attachShadow#options): يمكنك تمرير كائن إعدادات يُمرَّر بدوره إلى `attachShadow()` عند إنشاء الـ shadow root.
- `props`: خاصية اختيارية لتعديل بعض تفاصيل خصائص الـ component وسلوكها. وتوفر الإعدادات التالية:
  - `attribute: string`: لتحديث prop في custom element لديك بديلان: إما إسناد القيمة إلى الخاصية على مرجع الـ custom element كما في المثال أعلاه، وإما استخدام سمة (attribute) HTML. وفي الحالة الثانية يكون اسم السمة الافتراضي هو اسم الخاصية بأحرف صغيرة. ويمكنك تغييره بإسناد `attribute: "<desired name>"`.
  - `reflect: boolean`: افتراضيًا لا تنعكس قيم الـ props المحدَّثة على الـ DOM. ولتفعيل هذا السلوك اضبط `reflect: true`.
  - `type: 'String' | 'Boolean' | 'Number' | 'Array' | 'Object'`: عند تحويل قيمة سمة إلى قيمة prop وعكسها، يُفترض افتراضيًا أن قيمة الـ prop من النوع `String`، وقد لا يكون هذا صحيحًا دائمًا. فمثلًا للنوع الرقمي، عرّفه بـ `type: "Number"`
    ولا يلزمك سرد جميع الخصائص، فغير المذكورة منها تستخدم الإعدادات الافتراضية.
- `extend`: خاصية اختيارية تتوقع دالة (function) وسيطًا (argument) لها. يُمرَّر إليها الصنف (class) الذي ولّده Svelte للـ custom element، وعليك أن تُرجع صنف custom element. وهذا مفيد إذا كانت لديك متطلبات محددة جدًا بخصوص الـ lifecycle الخاص بالـ custom element، أو أردت تحسين الصنف ليستخدم مثلًا [ElementInternals](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals#examples) لتكامل أفضل مع النماذج (form) في HTML.

```svelte
<svelte:options
	customElement={{
		tag: 'custom-element',
		shadow: {
			mode: import.meta.env.DEV ? 'open' : 'closed',
			clonable: true,
			// ...
		},
		props: {
			name: { reflect: true, type: 'Number', attribute: 'element-index' }
		},
		extend: (customElementConstructor) => {
			// Extend the class so we can let it participate in HTML forms
			return class extends customElementConstructor {
				static formAssociated = true;

				constructor() {
					super();
					this.attachedInternals = this.attachInternals();
				}

				// Add the function here, not below in the component so that
				// it's always available, not just when the inner Svelte component
				// is mounted
				randomIndex() {
					this.elementIndex = Math.random();
				}
			};
		}
	}}
/>

<script>
	let { elementIndex, attachedInternals } = $props();
	// ...
	function check() {
		attachedInternals.checkValidity();
	}
</script>

...
```

> [!NOTE] رغم أن TypeScript مدعوم في الدالة `extend`، فإن هذا الدعم محدود: عليك ضبط `lang="ts"` على أحد الـ scripts، ولا يمكنك استخدام سوى [الصياغة القابلة للمحو (erasable syntax)](https://www.typescriptlang.org/tsconfig/#erasableSyntaxOnly) فيها. ولا تعالجها الـ script preprocessors.

## تنبيهات وقيود [#Caveats-and-limitations]

يمكن أن تكون الـ custom elements وسيلة مفيدة لتغليف الـ components لاستهلاكها في تطبيقات لا تستخدم Svelte، فهي تعمل مع HTML وJavaScript الخالصين ومع [معظم أطر العمل (framework)](https://custom-elements-everywhere.com/). غير أن هناك بعض الفروق المهمة التي ينبغي الانتباه إليها:

- الأنماط (styles) _معزولة تمامًا_ (encapsulated) بدلًا من أن تكون _محصورة النطاق_ (scoped) فحسب، إلا إذا ضبطت `shadow: "none"`. ويعني ذلك أن أي أنماط لا تخص الـ component (كالموجودة في ملف `global.css` مثلًا) لن تنطبق على الـ custom element، بما في ذلك الأنماط ذات المعدِّل `:global(...)`
- بدلًا من استخراج الأنماط في ملف .css منفصل، تُضمَّن داخل الـ component كسلسلة نصية (string) في JavaScript
- الـ custom elements غير مناسبة عمومًا لـ server-side rendering، لأن الـ shadow DOM يبقى غير مرئي حتى تُحمَّل JavaScript
- في Svelte يُعرض المحتوى المُمرَّر عبر الـ slot بشكل _lazy_، أما في الـ DOM فيُعرض بشكل _eager_. أي أنه سيُنشأ دائمًا حتى لو كان العنصر `<slot>` الخاص بالـ component داخل كتلة (block) `{#if ...}`. وبالمثل، فوضع `<slot>` داخل كتلة `{#each ...}` لن يؤدي إلى عرض المحتوى المُمرَّر عدة مرات
- التوجيه (directive) `let:` المهمل (deprecated) لا أثر له، لأن الـ custom elements لا تملك وسيلة لتمرير البيانات إلى الـ component الأب (parent) الذي يملأ الـ slot
- الـ polyfills مطلوبة لدعم المتصفحات القديمة
- يمكنك استخدام ميزة الـ context في Svelte بين الـ components العادية في Svelte داخل custom element واحد، لكن لا يمكنك استخدامها بين الـ custom elements المختلفة. أي أنك لا تستطيع استدعاء `setContext` في custom element أب وقراءة القيمة بـ `getContext` في custom element ابن.
- لا تصرّح عن خصائص (property) أو سمات (attribute) تبدأ بـ `on`، فاستخدامها سيُفسَّر على أنه مستمع حدث (event listener). أي أن Svelte يتعامل مع `<custom-element oneworld={true}></custom-element>` على أنه `customElement.addEventListener('eworld', true)` (وليس `customElement.oneworld = true`)
