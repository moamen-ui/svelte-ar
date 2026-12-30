---
title: "الـ custom renderers"
---

تُعرض الـ components في Svelte افتراضيًا على الـ DOM. أما الـ _custom renderer_ فيتيح لها العرض على شيء آخر — مشهد WebGL، أو واجهة مستخدم لتطبيق جوال أصلي، أو طرفية، أو مستند PDF — بينما تواصل كتابة components عادية في Svelte بما فيها من حالة (state) وprops وتحكم في سير العرض وكل ما اعتدت عليه.

الـ renderer كائن (object) صغير يخبر Svelte كيف تُنشأ عقد البيئة المستهدفة وكيف تُرتَّب وتُحدَّث. ويتولى Svelte كل ما عدا ذلك.

هذه الميزة تجريبية حاليًا، ولا بد من تفعيلها صراحةً بإضافة الخيار `experimental.customRenderer` في المكان الذي [تضبط](/docs/kit/configuration) فيه Svelte، وهو عادةً `svelte.config.js` أو `vite.config.js`:

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				experimental: {
					+++customRenderer: true+++
				}
			}
		})
	]
});
```

قد يتغير الـ API قبل إزالة الخيار التجريبي.

## اختيار الـ renderer [#Choosing-a-renderer]

عند ضبط الخيار على `true`، تظل الـ components تُعرض على الـ DOM ما لم تحدد غير ذلك. يختار الـ component الـ renderer عبر [`<svelte:options>`](svelte-options)، بالإشارة إلى الـ module الذي يصدّره:

```svelte
<!--- file: Scene.svelte --->
<svelte:options customRenderer="three-renderer" />

<script>
	let { speed } = $props();
	let rotation = $state(0);
</script>

<mesh rotation={[0, rotation, 0]} onclick={() => (rotation += speed)}>
	<boxGeometry args={[1, 1, 1]} />
</mesh>
```

> [!NOTE] الـ package المسمّى `three-renderer` وهمي، نستخدمه مثالًا في هذه الصفحة كلها.

العناصر (element) الموجودة في الـ component الذي يستخدم custom renderer — `<mesh>` و`<boxGeometry>` هنا — لا معنى خاصًا لها عند Svelte. ويمرّر Svelte أسماءها وسماتها (attribute) إلى الـ renderer، ويترك له تقرير ما يفعله بها.

يُحَلّ مسار الـ module كما يُحَلّ أي import آخر في الـ component، فقد يكون اسم package، أو اسمًا بديلًا (alias)، أو مسارًا نسبيًا إلى الـ component (`customRenderer="./renderer.js"`).

### ضبط renderer افتراضي [#Setting-a-default-renderer]

إذا كانت معظم الـ components عندك تستخدم الـ renderer نفسه، فيمكنك جعله الافتراضي بتمرير مسار الـ module بدلًا من `true`:

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				experimental: {
					+++customRenderer: 'three-renderer'+++
				}
			}
		})
	]
});
```

يظل بإمكان كل component أن يختار renderer مختلفًا، أو ألا يستخدم أي custom renderer بكتابة `<svelte:options customRenderer={null} />`.

يستورد كل component الـ module الخاص بالـ renderer الافتراضي، لذلك لا يصح أن يكون المسار المضبوط على مستوى المشروع نسبيًا — إذ سيُحَلّ نسبةً إلى كل component لا نسبةً إلى ملف الإعدادات. استخدم اسم package، أو subpath import مثل `#lib/renderer.js`، أو مسارًا مطلقًا.

### اختيار الـ renderer حسب الملف [#Choosing-a-renderer-by-file]

لمزيد من التحكم، مرّر دالة (function). تستقبل اسم ملف كل component، وتُرجع الـ module الخاص بالـ renderer لذلك الـ component، أو `null` إن كان المطلوب الـ DOM:

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			compilerOptions: {
				experimental: {
+++					customRenderer: ({ filename }) => {
						return filename.includes('/src/scene/') ? 'three-renderer' : null;
					}+++
				}
			}
		})
	]
});
```

ولأن الدالة تعرف أي ملف تختار له، فيمكنها أيضًا أن تُرجع مسارًا نسبيًا إلى ذلك الملف. وإذا وُجد `<svelte:options customRenderer={...}>` في component فإنه يتقدم على الدالة.

## التشغيل خارج المتصفح [#Running-outside-the-browser]

تستهدف الكثير من الـ renderers بيئات ليست متصفحات أصلًا، مثل الطرفية، أو مولّد PDF، أو بيئة تشغيل (runtime) أصلية، أو test runner. في هذه البيئات يُحَلّ `svelte` عادةً إلى تنفيذه الخاص بالخادم، وهو يعرض الـ components في صورة سلاسل نصية (string) بصيغة HTML بدلًا من تشغيلها.

لاستخدام الـ custom renderers هناك، أضف [شرط الحل](https://nodejs.org/api/packages.html#conditional-exports) (resolve condition) المسمّى `svelte-custom-renderer`، فيُحَلّ `svelte` عندئذٍ إلى التنفيذ الذي يشغّل الـ components. مع Node، شغّل شيفرتك بالخيار `--conditions=svelte-custom-renderer`. وإذا كنت تستخدم bundler فأضف `svelte-custom-renderer` إلى قائمة شروط الحل فيه. وإذا غاب هذا الشرط، يرمي Svelte خطأً يشرح ما عليك فعله.

ما زال لا بد من تصريف الـ components كما في أي تطبيق Svelte — مثلًا بعمل bundle لها بـ Vite و`vite-plugin-svelte`.

على سبيل المثال، هذه ساعة تعمل في طرفية:

```svelte
<!--- file: Clock.svelte --->
<svelte:options customRenderer="terminal-renderer" />

<script>
	let time = $state(new Date());

	$effect(() => {
		const interval = setInterval(() => (time = new Date()), 1000);
		return () => clearInterval(interval);
	});
</script>

<box border="round" padding={1}>
	<text bold>The time is {time.toLocaleTimeString()}</text>
</box>
```

لتشغيلها، مرّر الـ renderer إلى [`mount`](svelte#mount) مع هدف أنشأه ذلك الـ renderer:

```js
/// file: main.js
// @filename: ambient.d.ts
declare module 'terminal-renderer' {
	interface TerminalRendererFragment {}
	interface TerminalRendererElement {}
	interface TerminalRendererText {}
	interface TerminalRendererComment {}

	type TerminalNodes = {
		fragment: TerminalRendererFragment;
		element: TerminalRendererElement;
		text: TerminalRendererText;
		comment: TerminalRendererComment;
	}

	const renderer: import('svelte/renderer').Renderer<TerminalNodes>;
	export default renderer;

	export function draw(fragment: TerminalRendererFragment): void;
}
// @filename: index.js
// ---cut---
import { mount } from 'svelte';
import renderer, { draw } from 'terminal-renderer';
import Clock from './Clock.svelte';

const screen = renderer.createFragment();

mount(Clock, {
	target: screen,
	renderer
});

// draw `screen` to the terminal, and again whenever it changes
draw(screen);
```

> [!NOTE] مثل `three-renderer`، الـ package المسمّى `terminal-renderer` وهمي. أما الـ renderer الحقيقي للطرفية فيعيد رسم الشاشة كلما غيّر Svelte شيئًا، باستدعاء `insert` و`setText` وأمثالهما.

كل ثانية يحدّث الـ effect قيمة `time`، فيحدّث Svelte عقدة النص عبر الـ renderer، ويعيد الـ renderer رسم الشاشة. وسيعمل الـ renderer الخاص بـ PDF بالطريقة نفسها، إلا أنك بدلًا من الرسم المستمر ستحوّل المحتوى المعروض إلى PDF مرة واحدة بعد أن تُرجع `mount`.

وتعمل `props` وما يصدّره الـ component وكذلك [`unmount`](svelte#unmount) كما تعمل مع الـ DOM.

## الاستخدام في المتصفح [#Using-in-the-browser]

في المتصفح، يمكنك استخدام component يعتمد custom renderer داخل تطبيق Svelte عادي، مثل أي component آخر، بشرط أن يدعم الـ renderer الخاص به الاستخدام داخل الـ DOM. تدعمه معظم الـ renderers المصمَّمة للمتصفح، لكن راجع توثيق الـ renderer الذي تستخدمه، وانظر [دمج الـ renderers](#Mixing-renderers) لمعرفة كيف يعمل ذلك:

```svelte
<!--- file: App.svelte --->
<script>
	import Scene from './Scene.svelte';
</script>

<h1>My scene</h1>

<canvas width="800" height="600">
	<Scene speed={0.1} />
</canvas>
```

ويمكنك أيضًا عرض تطبيق كامل بـ custom renderer، بتمرير الـ renderer إلى [`mount`](svelte#mount) مع هدف أنشأه ذلك الـ renderer، كما في [مثال الطرفية](#Running-outside-the-browser) أعلاه:

```js
/// file: main.js
// @filename: ambient.d.ts
declare module 'three-renderer' {
	interface ThreeRendererFragment {}
	interface ThreeRendererElement {}
	interface ThreeRendererText {}
	interface ThreeRendererComment {}

	type ThreeNodes = {
		fragment: ThreeRendererFragment;
		element: ThreeRendererElement;
		text: ThreeRendererText;
		comment: ThreeRendererComment;
	}

	const renderer: import('svelte/renderer').Renderer<ThreeNodes>;
	export default renderer;

	export function draw(fragment: ThreeRendererFragment): void;
}
// @filename: index.js
// ---cut---
import { mount } from 'svelte';
import renderer from 'three-renderer';
import Scene from './Scene.svelte';

const root = renderer.createFragment();

mount(Scene, {
	target: root,
	renderer,
	props: { speed: 0.1 }
});

// `root` now contains the scene's nodes
```

## ما المدعوم [#What's-supported]

تدعم الـ components التي تستخدم custom renderer معظم ما في Svelte، ومنه الـ runes، والـ props، و[الـ snippets](snippet)، والـ components، و[الـ context](context)، وكتل (block) [`{#if}`](if) و[`{#each}`](each) و[`{#key}`](key) و[`{#await}`](await)، و[`<svelte:boundary>`](svelte-boundary)، و[`<svelte:element>`](svelte-element)، و[الـ attachments](@attach)، و[تعبيرات `await`](await-expressions)، و`bind:` على الـ components، و`bind:this` على العناصر (element) (وهو يعطيك عقدة العنصر الخاصة بالـ renderer).

تُمرَّر السمات، ومنها `class` و`style` و`class:` و`style:`، إلى الـ renderer بوصفها سمات (attribute) (انظر [كتابة renderer](#Writing-a-renderer)). أما سمات الأحداث (event) مثل `onclick` فتُمرَّر إلى الدالة `addEventListener` في الـ renderer.

بعض الميزات لا معنى لها إلا مع الـ DOM، وتسبب خطأ في وقت التصريف داخل الـ components التي تستخدم custom renderer:

- `bind:` على العناصر، باستثناء `bind:this`
- [الـ transitions](transition) (`transition:` و`in:` و`out:`) و[الـ animations](animate) (`animate:`)
- التوجيه (directive) القديم [`on:`](legacy-on)
- [`{@html ...}`](@html)
- [`<svelte:head>`](svelte-head) و[`<svelte:window>`](svelte-window) و[`<svelte:document>`](svelte-document) و[`<svelte:body>`](svelte-body)
- `<svelte:options css="injected" />`

### الأنماط [#Styles]

ما زال Svelte يحصر نطاق `<style>` في الـ component الذي يستخدم custom renderer، فيضيف صنف (class) CSS مثل `svelte-xyz123` إلى العناصر (element) التي ينطبق عليها، لكنه لا يحقن الأنماط في الصفحة — أما قدرة الـ renderer على الاستفادة من CSS فتعود إليه.

إذا ضُبط `css: 'injected'` في خيارات المصرّف (compiler) (وهو ما يحدث أثناء التطوير مع بعض الإعدادات)، فإنه يُتجاهل في الـ components التي تستخدم custom renderer. أما ضبط `<svelte:options css="injected" />` داخل component من هذا النوع فيُعدّ خطأً.

### الـ server-side rendering [#Server-side-rendering]

لا تعرض الـ components التي تستخدم custom renderer شيئًا أثناء الـ server-side rendering. وإذا استُخدم الـ custom renderer في المتصفح، فستُنشأ الـ components هناك بعد تحميل الصفحة. أما الـ DOM المحيط بها فيُعرض على الخادم ويعمل له hydrate كالمعتاد.

## كتابة renderer [#Writing-a-renderer]

التصدير الافتراضي لـ module الـ renderer كائن (object) يُنشأ بالدالة `createRenderer` من `svelte/renderer`. وفيما يلي renderer كامل يعرض على كائنات JavaScript عادية، وهو نقطة بداية جيدة للتجربة. أما الـ renderer الحقيقي فيستدعي المنصة التي يستهدفها — فينشئ views أصلية، أو كائنات مشهد، وهكذا.

```js
// @noErrors
/// file: renderer.js
import { createRenderer } from 'svelte/renderer';

export default createRenderer({
	createFragment() {
		return { type: 'fragment', children: [], parent: null };
	},
	createElement(name) {
		return {
			type: 'element',
			name,
			attributes: {},
			listeners: {},
			children: [],
			parent: null
		};
	},
	createText(data) {
		return { type: 'text', data, parent: null };
	},
	createComment(data) {
		return { type: 'comment', data, parent: null };
	},

	getNodeType(node) {
		return node.type;
	},
	getText(node) {
		return node.data;
	},
	setText(node, text) {
		node.data = text;
	},

	getAttribute(element, name) {
		return element.attributes[name] ?? null;
	},
	setAttribute(element, name, value) {
		element.attributes[name] = value;
	},
	removeAttribute(element, name) {
		delete element.attributes[name];
	},
	hasAttribute(element, name) {
		return name in element.attributes;
	},

	getFirstChild(node) {
		return node.children[0] ?? null;
	},
	getLastChild(node) {
		return node.children.at(-1) ?? null;
	},
	getNextSibling(node) {
		const siblings = node.parent?.children ?? [];
		return siblings[siblings.indexOf(node) + 1] ?? null;
	},
	getParent(node) {
		return node.parent;
	},

	insert(parent, node, anchor) {
		// inserting a fragment inserts its children, and leaves it empty
		const nodes = node.type === 'fragment' ? node.children.splice(0) : [node];

		// if necessary, remove the child from its existing parent
		for (const child of nodes) this.remove(child);

		const index = anchor ? parent.children.indexOf(anchor) : parent.children.length;
		parent.children.splice(index, 0, ...nodes);

		for (const child of nodes) child.parent = parent;
	},
	remove(node) {
		if (node.parent) {
			node.parent.children.splice(node.parent.children.indexOf(node), 1);
			node.parent = null;
		}
	},

	addEventListener(element, type, handler) {
		(element.listeners[type] ??= new Set()).add(handler);
	},
	removeEventListener(element, type, handler) {
		element.listeners[type]?.delete(handler);
	}
});
```

> [!NOTE] تُرجع `createRenderer` وسيطها (argument) كما هو دون تغيير — وغرضها توفير أمان الأنواع (type safety).

تصف الأقسام التالية ما يتوقعه Svelte من كل دالة (function).

### العقد [#Nodes]

يتعامل Svelte مع أربعة أنواع من العقد: الـ fragments والعناصر (element) وعقد النص والتعليقات. ويمكن أن تكون أي نوع من الكائنات (object) يناسب الـ renderer الذي تكتبه.

- `createFragment()` تنشئ fragment، وهو حاوية مؤقتة لعدة عقد. عند إدراج الـ fragment في مكان ما يُنقل أبناؤه (child) إلى هناك ويبقى الـ fragment فارغًا. وتُستخدم الـ fragments أيضًا أهدافًا للـ mount
- `createElement(name)` تنشئ عنصرًا بالاسم المعطى، مثل `'mesh'` (وأنت من يحدد العناصر المتاحة في هدف العرض عندك)
- `createText(data)` تنشئ عقدة نص
- `createComment(data)` تنشئ تعليقًا. يستخدم Svelte التعليقات علامات غير مرئية، مثلًا ليتذكر أين يذهب محتوى كتلة `{#if}`، ولذلك لا حاجة إلى عرضها
- `getNodeType(node)` تُرجع `'fragment'` أو `'element'` أو `'text'` أو `'comment'`
- `getText(node)` تُرجع نص عقدة النص، أو بيانات التعليق
- `setText(node, text)` تغيّر نص عقدة النص

### الشجرة [#The-tree]

- `insert(parent, node, anchor)` تُدرج `node` في `parent` قبل `anchor`، أو في النهاية إذا كانت `anchor` تساوي `null`. وقد تكون العقدة موجودة في الشجرة أصلًا، وعندئذٍ ينبغي نقلها
- `remove(node)` تزيل عقدة من أبيها (parent)
- `getParent(node)` و`getFirstChild(node)` و`getLastChild(node)` و`getNextSibling(node)` تُرجع العقدة المقابلة، أو `null`

### السمات [#Attributes]

- `setAttribute(element, name, value)` تُستدعى لكل سمة (attribute)، وقيمتها كما هي في الـ component — رقم، أو مصفوفة (array)، أو كائن (object)، أو دالة (function)، وهكذا — دون تحويلها إلى سلسلة نصية (string). ويشمل ذلك السمات التي تُعدّ خصائص (property) لا سمات في الـ DOM، مثل `value` و`checked`. أما هل يعاملها الـ renderer بوصفها خصائص أو سمات أو شيئًا آخر فالأمر عائد إليك
- `removeAttribute(element, name)` تُستدعى بدلًا من `setAttribute` عندما تكون القيمة `null` أو `undefined`
- `getAttribute(element, name)` تُرجع القيمة الحالية، أو `null` إن لم تكن السمة مضبوطة
- `hasAttribute(element, name)` تُرجع ما إذا كانت السمة مضبوطة. يستخدمها Svelte بدلًا من التحقق مما إذا كانت `getAttribute` تُرجع `null`، ولذلك يمكن في الـ renderer الخاص بك أن تكون السمة مضبوطة وقيمتها `null`

تُمرَّر `class` و`style` دائمًا سلاسل نصية. يدمج Svelte السمة `class` مع أي توجيهات `class:` وصنف النطاق (scoping class)، ويدمج السمة `style` مع أي توجيهات `style:`، ثم يضبط الناتج دفعة واحدة.

### الأحداث [#Events]

- `addEventListener(element, type, handler, options)` تُستدعى لسمات (attribute) الأحداث (event) مثل `onclick`، وتصف `options` ما إذا كان المستمع (listener) من نوع capturing (`onclickcapture`) أو passive. استدعِ `handler` كلما وقع الحدث — ويمكنك تمرير أي وسائط (argument) تناسب الـ renderer الخاص بك، وستُمرَّر بدورها إلى معالج الحدث (event handler) في الـ component
- `removeEventListener(element, type, handler, options)` تزيل مستمعًا. وكما في الـ DOM، لا يستدعيها Svelte عند إزالة عنصر (element): يُتوقع أن يُتخلَّص من العنصر ومستمعيه معًا

### الـ crossings [#Crossings]

الدالتان `embed` و`host` اختياريتان، ولا حاجة إليهما إلا إذا كان الـ renderer الخاص بك سيُدمج مع الـ DOM أو مع renderers أخرى. نصفهما [أدناه](#Mixing-renderers).

## TypeScript

إذا كنت تكتب renderer بـ TypeScript، فمرّر أنواع (type) عقدك إلى `createRenderer` لتكون معاملات (parameter) كل دالة (function) مصنّفة الأنواع:

```ts
// @noErrors
import { createRenderer } from 'svelte/renderer';

export default createRenderer<{
	fragment: SceneFragment;
	element: SceneObject;
	text: SceneText;
	comment: SceneMarker;
}>({
	// ...
});
```

وإن لم تفعل، فستُستنتج أنواع العقد من أنواع القيم المُرجَعة من `createFragment` و`createElement` و`createText` و`createComment`، بشرط أن تأتي هذه الدوال أولًا في الكائن (object). وتمرير الأنواع صراحةً يعطي رسائل خطأ أوضح، ويعمل بأي ترتيب.

النوع `Renderer` مُصدَّر أيضًا من `svelte/renderer`، للشيفرة التي تتعامل مع الـ renderers، مثل دالة تلفّ renderer. ويأخذ سجل أنواع العقد نفسه: `Renderer<{ fragment: ...; element: ...; text: ...; comment: ... }>`.

## دمج الـ renderers [#Mixing-renderers]

يمكن تداخل الـ components التي تستخدم renderers مختلفة، ما دامت الـ renderers المعنية تتوقع ذلك. فقد تحتوي الصفحة على مشهد ثلاثي الأبعاد، ويحتوي المشهد بدوره على محتوى DOM، مثل تسميات HTML موضوعة فوق الكائنات (object) ثلاثية الأبعاد. وتعمل الـ context والـ props والـ snippets و[الـ error boundaries](svelte-boundary) والـ reactivity كلها عبر الحدود بينها.

إذا كنت تستخدم مكتبة renderer، فمن المفترض أن يخبرك توثيقها بالأماكن التي يمكن استخدام components الخاصة بها فيها. وبقية هذا القسم موجّهة إلى كتّاب الـ renderers.

يُسمّى المكان الذي يظهر فيه محتوى من renderer داخل محتوى renderer آخر _crossing_. ويُسمّى الـ renderer الخارجي _host_، والداخلي _guest_. وفي كل crossing يحتاج Svelte إلى شيئين:

- `container` يملكه الـ guest، يُعرض فيه محتوى الـ guest
- وبصورة اختيارية، `node` يملكه الـ host، يمثّل محتوى الـ guest في شجرة الـ host. فإن لم تكن هناك عقدة، يُدرج Svelte عقدة نص فارغة

توفّر الـ renderers هذين الشيئين عبر دالتين اختياريتين: `embed` و`host`:

- الدالة `embed` تُستدعى على الـ guest. ومعناها «أعرف كيف أضع محتواي داخل شجرة renderer آخر»
- الدالة `host` تُستدعى على الـ host. ومعناها «أعرف كيف أفسح مكانًا لمحتوى renderer آخر داخل شجرتي»

يجرّب Svelte أولًا الدالة `embed` الخاصة بالـ guest، ثم `host` الخاصة بالـ host. وإن لم توجد أي منهما يرمي خطأً. والـ DOM ليس لديه أي من الدالتين، ولذلك فإن الـ custom renderer هو من يوفّرهما دائمًا في التطبيق المختلط:

| الحالة                                 | الدالة المستدعاة                        | مثال                                     |
| -------------------------------------- | --------------------------------------- | ---------------------------------------- |
| محتوى custom renderer داخل الـ DOM     | `embed` الخاصة بالـ custom renderer     | مشهد WebGL في صفحة عادية                 |
| محتوى DOM داخل custom renderer         | `host` الخاصة بالـ custom renderer      | تسميات HTML عائمة فوق مشهد ثلاثي الأبعاد |
| محتوى renderer A داخل renderer B       | `embed` الخاصة بـ A، أو `host` الخاصة بـ B إن لم يكن لدى A | renderer للرسوم البيانية داخل تطبيق أصلي |

بعبارة أخرى: نفّذ `embed` إذا كان الـ renderer الخاص بك سيُستخدم داخل تطبيقات DOM، وهو الحال مع معظم الـ renderers. ونفّذ `host` إذا كان ينبغي أن يظهر محتوى DOM (أو محتوى renderer آخر) داخل شجرة الـ renderer الخاص بك.

### `embed`

تستقبل `embed` الـ host في المعامل `host` (وهو `null` للـ DOM)، مع `parent` و`anchor` اللذين يحددان الموضع الذي يُعرض فيه المحتوى. وإليك كيف قد يستخدمها canvas renderer للعرض داخل عنصر `<canvas>` كتبه المستخدم، أو لإنشاء canvas خاص به في غير ذلك:

```js
// @noErrors
export default createRenderer({
	// ...

	embed({ host, parent }) {
		if (host !== null) {
			throw new Error('The canvas renderer can only be used inside the DOM');
		}

		const canvas = parent instanceof HTMLCanvasElement ? parent : document.createElement('canvas');
		const scene = create_scene(canvas);

		return {
			// only insert a canvas if we created one
			node: canvas === parent ? undefined : canvas,
			// the scene's root node, which the content is rendered into
			container: scene.root,
			// called once the content has been removed
			destroy: () => scene.dispose()
		};
	}
});
```

كما في هذا المثال، فإن رمي خطأ هو أفضل طريقة لرفض موضع لا يدعمه الـ renderer الخاص بك. وبه أيضًا يمكنك التعبير عن شروط مثل «داخل `<canvas>` فقط».

### `host`

الدالة `host` هي الصورة المقابلة. تستقبل الـ guest في المعامل `guest` (وهو `null` للـ DOM)، وتُرجع `node` من الـ renderer الخاص بك لتضعه في شجرتك، و`container` يملكه الـ guest:

```js
// @noErrors
export default createRenderer({
	// ...

	host({ guest }) {
		if (guest !== null) {
			throw new Error('Only DOM content can be rendered inside a scene');
		}

		// a scene object that displays a DOM element as an overlay
		const overlay = create_overlay();

		return {
			node: overlay,
			container: overlay.element,
			destroy: () => overlay.dispose()
		};
	}
});
```

### قواعد الـ crossings [#Rules-for-crossings]

- تُستدعى `embed` و`host` مرة واحدة لكل crossing، بصورة متزامنة (synchronous)، عند إنشاء الـ component (أو الـ snippet). وتحصل كل نسخة من الـ component (instance) على استدعاء خاص بها.
- قد لا يكون `parent` مرتبطًا بأي شيء بعد. فإذا كان الـ component في المستوى الأعلى من الـ markup الخاص بأبيه، فإن `parent` يكون fragment لم يُدرج بعد، ولذلك لا تقِس التخطيط ولا تفترض أن الصفحة متصلة داخل هاتين الدالتين. أما إذا كان الـ component داخل عنصر (element) مباشرةً، مثل `<canvas>` أعلاه، فإن `parent` هو ذلك العنصر.
- يدرج Svelte الـ `node` في شجرة الـ host ويزيله منها، ويدرج المحتوى في الـ `container` ويزيله منه. وتُستدعى `destroy` بعد ذلك كله، فاستخدمها لتحرير مواردك الخاصة فقط — ولا تزل الـ `node` ولا المحتوى بنفسك.
- يمكن أن تشترك عدة crossings في container واحد، مثل عدة مشاهد ترسم في canvas واحد. ويُبقي Svelte محتواها بالترتيب نفسه الذي تأتي به عقدها في شجرة الـ host، بما في ذلك عند إعادة ترتيبها بواسطة كتلة `{#each}` ذات مفتاح.
- تعمل معالجات أحداث (event) الـ DOM مثل `onclick` داخل container من نوع DOM، حتى لو لم يكن الـ container جزءًا من الصفحة. ولا تنتقل الأحداث من renderer إلى آخر.
- يمكن تمرير الـ snippets بين الـ renderers، ما دامت أنشأها component صُرّف بالخيار `experimental.customRenderer`. أما الـ snippets التي تُنشأ بـ [`createRawSnippet`](svelte#createRawSnippet) فلا يستطيع الـ custom renderer عرضها.
