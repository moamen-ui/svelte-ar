---
title: {#snippet ...}
---

```svelte
<!--- copy: false  --->
{#snippet name()}...{/snippet}
```

```svelte
<!--- copy: false  --->
{#snippet name(param1, param2, paramN)}...{/snippet}
```

الـ snippets، و[الوسوم render](@render)، هي طريقة لإنشاء أجزاء markup قابلة لإعادة الاستخدام داخل الـ components. فبدلًا من كتابة شيفرة مكررة مثل [هذه](/playground/untitled#H4sIAAAAAAAAE5VUYW-kIBD9K8Tmsm2yXXRzvQ-s3eR-R-0HqqOQKhAZb9sz_vdDkV1t000vRmHewMx7w2AflbIGG7GnPlK8gYhFv42JthG-m9Gwf6BGcLbVXZuPSGrzVho8ZirDGpDIhldgySN5GpEMez9kaNuckY1ANJZRamRuu2ZnhEZt6a84pvs43mzD4pMsUDDi8DMkQFYCGdkvsJwblFq5uCik9bmJ4JZwUkv1eoknWigX2eGNN6aGXa6bjV8ybP-X7sM36T58SVcrIIV2xVIaA41xeD5kKqWXuqpUJEefOqVuOkL9DfBchGrzWfu0vb-RpTd3o-zBR045Ga3HfuE5BmJpKauuhbPtENlUF2sqR9jqpsPSxWsMrlngyj3VJiyYjJXb1-lMa7IWC-iSk2M5Zzh-SJjShe-siq5kpZRPs55BbSGU5YPyte4vVV_VfFXxVb10dSLf17pS2lM5HnpPxw4Zpv6x-F57p0jI3OKlVnhv5V9wPQrNYQQ9D_f6aGHlC89fq1Z3qmDkJCTCweOGF4VUFSPJvD_DhreVdA0eu8ehJJ5x91dBaBkpWm3ureCFPt3uzRv56d4kdp-2euG38XZ6dsnd3ZmPG9yRBCrzRUvi-MccOdwz3qE-fOZ7AwAhlrtTUx3c76vRhSwlFBHDtoPhefgHX3dM0PkEAAA=)...

```svelte
{#each images as image}
	{#if image.href}
		<a href={image.href}>
			<figure>
				<img src={image.src} alt={image.caption} width={image.width} height={image.height} />
				<figcaption>{image.caption}</figcaption>
			</figure>
		</a>
	{:else}
		<figure>
			<img src={image.src} alt={image.caption} width={image.width} height={image.height} />
			<figcaption>{image.caption}</figcaption>
		</figure>
	{/if}
{/each}
```

...يمكنك كتابة [هذه](/playground/untitled#H4sIAAAAAAAAE5VUYW-bMBD9KxbRlERKY4jWfSA02n5H6QcXDmwVbMs-lnaI_z6D7TTt1moTAnPvzvfenQ_GpBEd2CS_HxPJekjy5IfWyS7BFz0b9id0CM62ajDVjBS2MkLjqZQldoBE9KwFS-7I_YyUOPqlRGuqnKw5orY5pVpUduj3mitUln5LU3pI0_UuBp9FjTwnDr9AHETLMSeHK6xiGoWSLi9yYT034cwSRjohn17zcQPNFTs8s153sK9Uv_Yh0-5_5d7-o9zbD-UqCaRWrllSYZQxLw_HUhb0ta-y4NnJUxfUvc7QuLJSaO0a3oh2MLBZat8u-wsPnXzKQvTtVVF34xK5d69ThFmHEQ4SpzeVRediTG8rjD5vBSeN3E5JyHh6R1DQK9-iml5kjzQUN_lSgVU8DhYLx7wwjSvRkMDvTjiwF4zM1kXZ7DlF1eN3A7IG85e-zRrYEjjm0FkI4Cc7Ripm0pHOChexhcWXzreeZyRMU6Mk3ljxC9w4QH-cQZ_b3T5pjHxk1VNr1CDrnJy5QDh6XLO6FrLNSRb2l9gz0wo3S6m7HErSgLsPGMHkpDZK31jOanXeHPQz-eruLHUP0z6yTbpbrn223V70uMXNSpQSZjpL0y8hcxxpNqA6_ql3BQAxlxvfpQ_uT9GrWjQC6iRHM8D0MP0GQsIi92QEAAA=):

```svelte
{#snippet figure(image)}
	<figure>
		<img src={image.src} alt={image.caption} width={image.width} height={image.height} />
		<figcaption>{image.caption}</figcaption>
	</figure>
{/snippet}

{#each images as image}
	{#if image.href}
		<a href={image.href}>
			{@render figure(image)}
		</a>
	{:else}
		{@render figure(image)}
	{/if}
{/each}
```

تشبه الـ snippets تصريحات الدوال (function) في أنه يمكن أن يكون لها أي عدد من المعاملات (parameter)، ويمكن أن تكون لهذه المعاملات قيم افتراضية، ويمكنك تفكيك (destructure) كل معامل. لكن لا يمكنك استخدام rest parameters.

## نطاق الـ snippets [#Snippet-scope]

يمكن التصريح عن الـ snippets في أي مكان داخل الـ component. ويمكنها الإشارة إلى قيم مصرَّح عنها خارجها، مثلًا في الوسم `<script>` أو في كتل (block) `{#each ...}`...

<!-- codeblock:start {"title":"Snippets"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let { message = `it's great to see you!` } = $props();
</script>

{#snippet hello(name)}
	<p>hello {name}! {message}!</p>
{/snippet}

{@render hello('alice')}
{@render hello('bob')}
```
<!-- codeblock:end -->

...وهي «مرئية» لكل ما يقع في النطاق المعجمي (lexical scope) نفسه (أي الأشقاء (sibling)، وأبناء (child) هؤلاء الأشقاء):

```svelte
<div>
	{#snippet x()}
		{#snippet y()}...{/snippet}

		<!-- this is fine -->
		{@render y()}
	{/snippet}

	<!-- this will error, as `y` is not in scope -->
	{@render y()}
</div>

<!-- this will also error, as `x` is not in scope -->
{@render x()}
```

ويمكن للـ snippets أن تشير إلى نفسها وإلى بعضها:

<!-- codeblock:start {"title":"Self-referencing snippets"} -->
```svelte
<!--- file: App.svelte --->
{#snippet blastoff()}
	<span>🚀</span>
{/snippet}

{#snippet countdown(n)}
	{#if n > 0}
		<span>{n}...</span>
		{@render countdown(n - 1)}
	{:else}
		{@render blastoff()}
	{/if}
{/snippet}

{@render countdown(10)}
```
<!-- codeblock:end -->

## تمرير الـ snippets إلى الـ components [#Passing-snippets-to-components]

### الـ props الصريحة [#Explicit-props]

داخل الـ template، تُعدّ الـ snippets قيمًا مثل أي قيمة أخرى. ولذلك يمكن تمريرها إلى الـ components بوصفها props:

<!-- codeblock:start {"title":"Explicit snippet props"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Table from './Table.svelte';

	const fruits = [
		{ name: 'apples', qty: 5, price: 2 },
		{ name: 'bananas', qty: 10, price: 1 },
		{ name: 'cherries', qty: 20, price: 0.5 }
	];
</script>

{#snippet header()}
	<th>fruit</th>
	<th>qty</th>
	<th>price</th>
	<th>total</th>
{/snippet}

{#snippet row(d)}
	<td>{d.name}</td>
	<td>{d.qty}</td>
	<td>{d.price}</td>
	<td>{d.qty * d.price}</td>
{/snippet}

<Table data={fruits} +++{header} {row}+++ />
```

```svelte
<!--- file: Table.svelte --->
<script>
	let { data, header, row } = $props();
</script>

<table>
	{#if header}
		<thead>
			<tr>{@render header()}</tr>
		</thead>
	{/if}

	<tbody>
		{#each data as d}
			<tr>{@render row(d)}</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		text-align: left;
		border-spacing: 0;
	}

	tbody tr:nth-child(2n+1) {
		background: ButtonFace;
	}

	table :global(th), table :global(td) {
		padding: 0.5em;
	}
</style>
```
<!-- codeblock:end -->

فكّر في الأمر على أنه تمرير محتوى، لا بيانات، إلى الـ component. والفكرة مشابهة للـ slots في web components.

### الـ props الضمنية [#Implicit-props]

تسهيلًا للكتابة، تصبح الـ snippets المصرَّح عنها مباشرةً _داخل_ component بمثابة props _على_ ذلك الـ component بصورة ضمنية:

<!-- codeblock:start {"title":"Implicit snippet props"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Table from './Table.svelte';

	const fruits = [
		{ name: 'apples', qty: 5, price: 2 },
		{ name: 'bananas', qty: 10, price: 1 },
		{ name: 'cherries', qty: 20, price: 0.5 }
	];
</script>

<Table data={fruits}>
	{#snippet header()}
		<th>fruit</th>
		<th>qty</th>
		<th>price</th>
		<th>total</th>
	{/snippet}

	{#snippet row(d)}
		<td>{d.name}</td>
		<td>{d.qty}</td>
		<td>{d.price}</td>
		<td>{d.qty * d.price}</td>
	{/snippet}
</Table>
```

```svelte
<!--- file: Table.svelte --->
<script>
	let { data, header, row } = $props();
</script>

<table>
	{#if header}
		<thead>
			<tr>{@render header()}</tr>
		</thead>
	{/if}

	<tbody>
		{#each data as d}
			<tr>{@render row(d)}</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		text-align: left;
		border-spacing: 0;
	}

	tbody tr:nth-child(2n+1) {
		background: ButtonFace;
	}

	table :global(th), table :global(td) {
		padding: 0.5em;
	}
</style>
```
<!-- codeblock:end -->

### الـ snippet الضمني `children` [#Implicit-children-snippet]

أي محتوى داخل وسمي الـ component وليس تصريحًا عن snippet يصبح ضمنيًا جزءًا من الـ snippet المسمّى `children`:

<!-- codeblock:start {"title":"Implicit children snippet","selected":"Button.svelte"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Button from './Button.svelte';
</script>

<Button>click me</Button>
```

```svelte
<!--- file: Button.svelte --->
<script>
	let { children } = $props();
</script>

<!-- result will be <button>click me</button> -->
<button>{@render children()}</button>
```
<!-- codeblock:end -->

> [!NOTE] لاحظ أنه لا يمكنك أن تكون لديك prop مسمّى `children` إذا كان بداخل الـ component محتوى أيضًا — ولهذا السبب ينبغي تجنّب استخدام props بهذا الاسم

### الـ snippet props الاختيارية [#Optional-snippet-props]

يمكنك التصريح بأن الـ snippet props اختيارية. فإما أن تستخدم optional chaining حتى لا يُعرض شيء إذا لم يُحدَّد الـ snippet...

```svelte
<script>
    let { children } = $props();
</script>

{@render children?.()}
```

...أو تستخدم كتلة (block) `#if` لعرض محتوى بديل احتياطي (fallback):

```svelte
<script>
    let { children } = $props();
</script>

{#if children}
    {@render children()}
{:else}
    fallback content
{/if}
```

## تحديد أنواع الـ snippets [#Typing-snippets]

تنفّذ الـ snippets الواجهة (interface) `Snippet` المستوردة من `'svelte'`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		data: any[];
		children: Snippet;
		row: Snippet<[any]>;
	}

	let { data, children, row }: Props = $props();
</script>
```

مع هذا التغيير، ستظهر خطوط حمراء متعرجة إذا حاولت استخدام الـ component دون تمرير prop مسمّى `data` وsnippet مسمّى `row`. لاحظ أن معامل الأنواع (type argument) المُمرَّر إلى `Snippet` هو tuple، لأن الـ snippets يمكن أن يكون لها عدة معاملات (parameter).

ويمكننا إحكام الأمر أكثر بالتصريح عن نوع عام (generic)، بحيث يشير `data` و`row` إلى النوع (type) نفسه:

```svelte
<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';

	let {
		data,
		children,
		row
	}: {
		data: T[];
		children: Snippet;
		row: Snippet<[T]>;
	} = $props();
</script>
```

## تصدير الـ snippets [#Exporting-snippets]

يمكن تصدير الـ snippets المصرَّح عنها في المستوى الأعلى من ملف `.svelte` من `<script module>` لاستخدامها في components أخرى، بشرط ألا تشير إلى أي تصريحات (declaration) في `<script>` غير الخاص بالـ module (سواء بصورة مباشرة أو غير مباشرة عبر snippets أخرى):

<!-- codeblock:start {"title":"Exported snippets","selected":"snippets.svelte"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import { add } from './snippets.svelte';
</script>

{@render add(1, 2)}

```

```svelte
<!--- file: snippets.svelte --->
<script module>
	export { add };
</script>

{#snippet add(a, b)}
	{a} + {b} = {a + b}
{/snippet}
```
<!-- codeblock:end -->

> [!NOTE]
> يتطلب هذا Svelte 5.5.0 أو أحدث

## الـ snippets البرمجية [#Programmatic-snippets]

يمكن إنشاء الـ snippets برمجيًا باستخدام الـ API المسمّى [`createRawSnippet`](svelte#createRawSnippet). وهو مخصص لحالات الاستخدام المتقدمة.

## الـ snippets والـ slots [#Snippets-and-slots]

في Svelte 4، كان يمكن تمرير المحتوى إلى الـ components باستخدام [الـ slots](legacy-slots). والـ snippets أقوى وأكثر مرونة، ولذلك أُهملت الـ slots (deprecated) في Svelte 5.
