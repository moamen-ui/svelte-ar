---
title: $derived
tags: rune-derived
---

يُصرَّح عن الـ derived state بالـ rune المسمّى `$derived`:

```svelte
<script>
	let count = $state(0);
	let doubled = $derived(count * 2);
</script>

<button onclick={() => count++}>
	{doubled}
</button>

<p>{count} doubled is {doubled}</p>
```

يجب أن يخلو التعبير (expression) داخل `$derived(...)` من الـ side effects. وسيمنع Svelte تغييرات الحالة (state)، مثل `count++`، داخل تعبيرات الـ derived.

وكما في `$state`، يمكنك وسم حقول الصنف (class) بـ `$derived`.

> [!NOTE] الشيفرة داخل الـ components في Svelte تُنفَّذ مرة واحدة فقط عند الإنشاء. ودون الـ rune المسمّى `$derived` سيحتفظ `doubled` بقيمته الأصلية حتى عندما يتغير `count`.

## `$derived.by`

تحتاج أحيانًا إلى اشتقاقات معقدة لا يتسع لها تعبير (expression) قصير. في هذه الحالات يمكنك استخدام `$derived.by` الذي يقبل دالة (function) وسيطًا (argument) له.

```svelte
<script>
	let numbers = $state([1, 2, 3]);
	let total = $derived.by(() => {
		let total = 0;
		for (const n of numbers) {
			total += n;
		}
		return total;
	});
</script>

<button onclick={() => numbers.push(numbers.length + 1)}>
	{numbers.join(' + ')} = {total}
</button>
```

في جوهره، `$derived(expression)` يعادل `$derived.by(() => expression)`.

## فهم الـ dependencies [#Understanding-dependencies]

كل ما يُقرأ بصورة متزامنة (synchronous) داخل تعبير `$derived` (أو داخل جسم الدالة (function) في `$derived.by`) يُعدّ _dependency_ للـ derived state. وعندما تتغير الحالة (state)، يُوسم الـ derived بأنه _قديم (dirty)_ ويُعاد حسابه عند قراءته في المرة التالية.

وبالإضافة إلى ذلك، إذا احتوى التعبير (expression) على [`await`](await-expressions)، فإن Svelte يحوّله بحيث تُتتبَّع أيضًا أي حالة تأتي _بعد_ الـ `await` — أي في حالة كهذه...

```js
let a = Promise.resolve(1);
let b = 2;
// ---cut---
let total = $derived(await a + b);
```

...يُتتبَّع كلٌّ من `a` و`b`، مع أن `b` لا يُقرأ إلا بعد اكتمال `a`، أي بعد التنفيذ الأولي. (لا ينطبق هذا على `await` داخل الدوال التي يستدعيها التعبير، بل على التعبير نفسه فقط.)

ولاستثناء جزء من الحالة من أن يُعامَل كـ dependency، استخدم [`untrack`](svelte#untrack).

## تجاوز قيم الـ derived [#Overriding-derived-values]

يُعاد حساب تعبيرات (expression) الـ derived عند تغيّر الـ dependencies الخاصة بها، لكن يمكنك تجاوز قيمها مؤقتًا بإعادة إسنادها (reassign) (ما لم تكن مصرَّحًا عنها بـ `const`). وهذا مفيد لأشياء مثل _optimistic UI_، حيث تُشتق القيمة من «مصدر الحقيقة» (مثل بيانات من الخادم (server)) لكنك تريد إظهار تغذية راجعة فورية للمستخدم:

```svelte
<script>
	let { post, like } = $props();

	let likes = $derived(post.likes);

	async function onclick() {
		// increment the `likes` count immediately...
		likes += 1;

		// and tell the server, which will eventually update `post`
		try {
			await like();
		} catch {
			// failed! roll back the change
			likes -= 1;
		}
	}
</script>

<button {onclick}>🧡 {likes}</button>
```

> [!NOTE] قبل Svelte 5.25 كانت قيم الـ derived للقراءة فقط.

## الـ derived والـ reactivity [#Deriveds-and-reactivity]

على خلاف `$state` الذي يحوّل الكائنات (object) والمصفوفات (array) إلى [proxies تفاعلية بعمق]($state#Deep-state)، تُترك قيم `$derived` كما هي. فمثلًا، [في حالة كهذه](/playground/untitled#H4sIAAAAAAAAE4VU22rjMBD9lUHd3aaQi9PdstS1A3t5XvpQ2Ic4D7I1iUUV2UjjNMX431eS7TRdSosxgjMzZ45mjt0yzffIYibvy0ojFJWqDKCQVBk2ZVup0LJ43TJ6rn2aBxw-FP2o67k9oCKP5dziW3hRaUJNjoYltjCyplWmM1JIIAn3FlL4ZIkTTtYez6jtj4w8WwyXv9GiIXiQxLVs9pfTMR7EuoSLIuLFbX7Z4930bZo_nBrD1bs834tlfvsBz9_SyX6PZXu9XaL4gOWn4sXjeyzftv4ZWfyxubpzxzg6LfD4MrooxELEosKCUPigQCMPKCZh0OtQE1iSxcsmdHuBvCiHZXALLXiN08EL3RRkaJ_kDVGle0HcSD5TPEeVtj67O4Nrg9aiSNtBY5oODJkrL5QsHtN2cgXp6nSJMWzpWWGasdlsGEMbzi5jPr5KFr0Ep7pdeM2-TCelCddIhDxAobi1jqF3cMaC1RKp64bAW9iFAmXGIHfd4wNXDabtOLN53w8W53VvJoZLh7xk4Rr3CoL-UNoLhWHrT1JQGcM17u96oES5K-kc2XOzkzqGCKL5De79OUTyyrg1zgwXsrEx3ESfx4Bz0M5UjVMHB24mw9SuXtXFoN13fYKOM1tyUT3FbvbWmSWCZX2Er-41u5xPoml45svRahl9Wb9aasbINJixDZwcPTbyTLZSUsAvrg_cPuCR7s782_WU8343Y72Qtlb8OYatwuOQvuN13M_hJKNfxann1v1U_B1KZ_D_mzhzhz24fw85CSz2irtN9w9HshBK7AQAAA==)...

```js
// @errors: 7005
let items = $state([ /*...*/ ]);

let index = $state(0);
let selected = $derived(items[index]);
```

...يمكنك تغيير خصائص (property) `selected` (أو عمل `bind:` لها) وسيؤثر ذلك في مصفوفة `items` الأصلية. أما لو لم تكن `items` تفاعلية بعمق (deeply reactive)، فلن يكون لتعديل `selected` أي أثر.

## `$derived.deep`

> [!NOTE] الـ rune المسمّى `$derived.deep` متاح منذ Svelte 5.63.

مثل `$derived`، لا يمكن استخدام `$derived.deep` إلا في تصريح. وهو يحوّل المصفوفات (array) والكائنات (object) البسيطة إلى [proxies تفاعلية بعمق]($state#Deep-state)، سواء عند تقييم التعبير (expression) أو عند تجاوز قيمة الـ derived:

```js
let user = $state('Ada');
let draft = $derived.deep({ name: user });

draft = { name: 'Grace' };
draft.name = 'Grace Hopper'; // still reactive
```

## التفكيك [#Destructuring]

إذا استخدمت التفكيك (destructuring) مع تصريح `$derived`، فستكون المتغيرات (variable) الناتجة كلها تفاعلية (reactive) — فهذه الشيفرة...

```js
function stuff() { return { a: 1, b: 2, c: 3 } }
// ---cut---
let { a, b, c } = $derived(stuff());
```

...تعادل تقريبًا هذه:

```js
function stuff() { return { a: 1, b: 2, c: 3 } }
// ---cut---
let _stuff = $derived(stuff());
let a = $derived(_stuff.a);
let b = $derived(_stuff.b);
let c = $derived(_stuff.c);
```

## انتشار التحديثات [#Update-propagation]

يستخدم Svelte ما يسمى _push-pull reactivity_ — فعندما تُحدَّث حالة (state)، يُبلَّغ فورًا كل ما يعتمد عليها (سواء مباشرةً أو بصورة غير مباشرة) بالتغيير (الـ «push»)، لكن قيم الـ derived لا يُعاد تقييمها إلا عند قراءتها فعلًا (الـ «pull»).

إذا كانت القيمة الجديدة لـ derived مطابقة مرجعيًا (referentially identical) لقيمته السابقة، فستُتخطّى التحديثات اللاحقة. أي أن Svelte لن يحدّث النص داخل الزر إلا عند تغيّر `large`، لا عند تغيّر `count`، مع أن `large` يعتمد على `count`:

```svelte
<script>
	let count = $state(0);
	let large = $derived(count > 10);
</script>

<button onclick={() => count++}>
	{large}
</button>
```
