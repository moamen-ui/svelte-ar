---
title: <slot>
---

في Svelte 5، يمكن تمرير المحتوى إلى الـ components في صورة [snippets](snippet) وعرضه باستخدام [الوسوم render](@render).

أما في الـ legacy mode، فيُعدّ المحتوى داخل وسوم (tag) الـ component _محتوى مُمرَّرًا إلى slot_، ويستطيع الـ component عرضه بعنصر (element) `<slot>`:

```svelte
<!--- file: App.svelte --->
<script>
	import Modal from './Modal.svelte';
</script>

<Modal>This is some slotted content</Modal>
```

```svelte
<!--- file: Modal.svelte --->
<div class="modal">
	<slot></slot>
</div>
```

> [!NOTE] إذا أردت عرض عنصر `<slot>` عادي، فيمكنك استخدام `<svelte:element this={'slot'} />`.

## الـ slots المسمّاة [#Named-slots]

يمكن أن يكون للـ component slots _مسمّاة_ إلى جانب الـ slot الافتراضي. في جهة الـ component الأب، أضف السمة (attribute) `slot="..."` إلى عنصر (element) أو component أو [`<svelte:fragment>`](legacy-svelte-fragment) يقع مباشرةً داخل وسوم (tag) الـ component.

```svelte
<!--- file: App.svelte --->
<script>
	import Modal from './Modal.svelte';

	let open = true;
</script>

{#if open}
	<Modal>
		This is some slotted content

		+++<div slot="buttons">+++
			<button on:click={() => open = false}>
				close
			</button>
		+++</div>+++
	</Modal>
{/if}
```

وفي جهة الـ component الابن، أضف عنصر `<slot name="...">` المقابل:

```svelte
<!--- file: Modal.svelte --->
<div class="modal">
	<slot></slot>
	<hr>
	+++<slot name="buttons"></slot>+++
</div>
```

## المحتوى الاحتياطي [#Fallback-content]

إذا لم يُمرَّر أي محتوى إلى الـ slot، فيمكن للـ component تعريف محتوى احتياطي (fallback) بوضعه داخل عنصر `<slot>`:

```svelte
<slot>
	This will be rendered if no slotted content is provided
</slot>
```

## تمرير البيانات إلى المحتوى المُمرَّر [#Passing-data-to-slotted-content]

يمكن عرض الـ slots صفر مرة أو أكثر، ويمكنها تمرير قيم _إلى الأعلى_ نحو الـ component الأب عبر الـ props. ويكشف الـ component الأب هذه القيم للـ template الخاص بالـ slot بالتوجيه (directive) `let:`.

```svelte
<!--- file: FancyList.svelte --->
<ul>
	{#each items as data}
		<li class="fancy">
			<!-- 'item' here... -->
			<slot item={process(data)} />
		</li>
	{/each}
</ul>
```

```svelte
<!--- file: App.svelte --->
<!-- ...corresponds to 'item' here: -->
<FancyList {items} let:item={processed}>
	<div>{processed.text}</div>
</FancyList>
```

وتنطبق قواعد الصيغة المختصرة (shorthand) المعتادة — فـ `let:item` يعادل `let:item={item}`، و`<slot {item}>` يعادل `<slot item={item}>`.

ويمكن للـ slots المسمّاة أن تكشف قيمًا أيضًا. ويوضع التوجيه `let:` على العنصر (element) الذي عليه السمة `slot`.

```svelte
<!--- file: FancyList.svelte --->
<ul>
	{#each items as item}
		<li class="fancy">
			<slot name="item" item={process(data)} />
		</li>
	{/each}
</ul>

<slot name="footer" />
```

```svelte
<!--- file: App.svelte --->
<FancyList {items}>
	<div slot="item" let:item>{item.text}</div>
	<p slot="footer">Copyright (c) 2019 Svelte Industries</p>
</FancyList>
```
