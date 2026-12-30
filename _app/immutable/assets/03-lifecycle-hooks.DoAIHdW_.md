---
title: "الـ lifecycle hooks"
---

<!-- - onMount/onDestroy
- mention that `$effect` might be better for your use case
- beforeUpdate/afterUpdate with deprecation notice?
- or skip this entirely and only have it in the reference docs? -->

في Svelte 5 يتكون الـ lifecycle الخاص بالـ component من جزأين فقط: إنشاؤه ثم عمل destroy له. أما كل ما بينهما، أي حين تتحدث حالة (state) معينة، فلا يخص الـ component ككل؛ إذ لا يُبلَّغ بالتغيير إلا الأجزاء التي تحتاج إلى التفاعل معه. وسبب ذلك أن أصغر جزء يتغير داخليًا ليس الـ component، بل الـ render effects التي ينشئها الـ component عند تهيئته. ولهذا لا يوجد hook مسمّى «قبل التحديث» أو «بعد التحديث».

## `onMount`

تجدول الدالة `onMount` استدعاء callback ليعمل فور عمل mount للـ component على الـ DOM. يجب استدعاؤها أثناء تهيئة الـ component (لكن لا يشترط أن تكون _داخله_، إذ يمكن استدعاؤها من module خارجي).

لا تعمل `onMount` داخل component يُعرض على الخادم.

```svelte
<script>
	import { onMount } from 'svelte';

	onMount(() => {
		console.log('the component has mounted');
	});
</script>
```

إذا أرجعت `onMount` دالة (function)، فستُستدعى هذه الدالة عند عمل unmount للـ component.

```svelte
<script>
	import { onMount } from 'svelte';

	onMount(() => {
		const interval = setInterval(() => {
			console.log('beep');
		}, 1000);

		return () => clearInterval(interval);
	});
</script>
```

> [!NOTE] لا يعمل هذا السلوك إلا إذا كانت الدالة الممرَّرة إلى `onMount` _متزامنة_ (synchronous)؛ فالدوال من نوع `async` تُرجع دائمًا `Promise`.

## `onDestroy`

تجدول استدعاء callback ليعمل مباشرةً قبل عمل unmount للـ component.

من بين `onMount` و`beforeUpdate` و`afterUpdate` و`onDestroy`، هذه هي الوحيدة التي تعمل داخل component على الخادم.

```svelte
<script>
	import { onDestroy } from 'svelte';

	onDestroy(() => {
		console.log('the component is being destroyed');
	});
</script>
```

حين يحل component محل آخر، كأن يحدث ذلك داخل كتلة (block) [`{#key}`](key) أو حين تتغير قيمة `Thing` في `<Thing />`، يُنشأ الـ component الجديد قبل عمل destroy للقديم. لذا يعمل `<script>` الخاص بالـ component الجديد قبل الـ callbacks الخاصة بـ `onDestroy` في الـ component القديم. وتعمل هذه الـ callbacks قبل الـ callbacks الخاصة بـ `onMount` في الـ component الجديد، إلا إذا كان الـ component القديم يشغّل [transition](transition) من نوع outro، فعندها تعمل حين ينتهي الـ transition.

## `tick`

مع أنه لا يوجد hook بعد التحديث، يمكنك استخدام `tick` لضمان تحديث واجهة المستخدم قبل المتابعة. تُرجع `tick` promise يكتمل بعد تطبيق أي تغييرات معلّقة في الحالة (state)، أو في الـ microtask التالي إن لم تكن هناك تغييرات.

```svelte
<script>
	import { tick } from 'svelte';

	$effect.pre(() => {
		console.log('the component is about to update');
		tick().then(() => {
				console.log('the component just updated');
		});
	});
</script>
```

## مهمل: `beforeUpdate` / `afterUpdate` [#Deprecated:-beforeUpdate-afterUpdate]

كان في Svelte 4 hooks تعمل قبل تحديث الـ component ككل وبعده. وحفاظًا على التوافق مع الإصدارات السابقة، أُبقي عليهما في Svelte 5 عبر shim، لكنهما غير متاحين داخل الـ components التي تستخدم الـ runes.

```svelte
<script>
	import { beforeUpdate, afterUpdate } from 'svelte';

	beforeUpdate(() => {
		console.log('the component is about to update');
	});

	afterUpdate(() => {
		console.log('the component just updated');
	});
</script>
```

استخدم `$effect.pre` بدلًا من `beforeUpdate`، و`$effect` بدلًا من `afterUpdate`؛ فهذه الـ runes تمنحك تحكمًا أدق ولا تتفاعل إلا مع التغييرات التي تهمك فعلًا.

### مثال: نافذة دردشة [#Chat-window-example]

لبناء نافذة دردشة تنتقل تلقائيًا إلى الأسفل عند ظهور رسائل جديدة (لكن فقط إذا كنت _أصلًا_ في أسفلها)، نحتاج إلى قياس الـ DOM قبل تحديثه.

في Svelte 4 نفعل ذلك بـ `beforeUpdate`، لكنه أسلوب معيب، لأنه يعمل قبل _كل_ تحديث سواء كان ذا صلة أم لا. في المثال أدناه نضطر إلى إضافة فحوص مثل `updatingMessages` حتى لا نعبث بموضع التمرير حين يبدّل أحدهم الوضع الداكن.

مع الـ runes يمكننا استخدام `$effect.pre`، وهو يتصرف مثل `$effect` لكنه يعمل قبل تحديثات الـ DOM المجدولة بعده (انظر [$effect.pre]($effect#$effect.pre) لمعرفة الترتيب الدقيق). وما دمنا نشير صراحةً إلى `messages` داخل جسم الـ effect، فسيعمل كلما تغيّرت `messages`، لكن _ليس_ عند تغيّر `theme`.

لذلك أصبحت `beforeUpdate`، ومعها نظيرتها `afterUpdate` التي لا تقل إشكالًا، مهملة (deprecated) في Svelte 5.

- [قبل](/playground/untitled#H4sIAAAAAAAAA31UXa_bNgz9K6yL1QkW52O3BXaVOMMeBgwY9tY93dwHxaZtLbJkSHQ-ZuS_D7Itx0nawkAiUTzi4SGpJsiERBuwtyZQvMSABb9XVTAL6FK5jT2iJAxmgdW1SZxlYxMjKtru1I5EWWlD0MAeM23wnyrlhDPgGaHxGxLJAa6QGV1C2F0XrnfKwSUS1M5NqPxvtJbnaCGGjEuLa-9ABZYIMYQpN4dwMJc3_7fwhDLRJQJpMLXCpOD0IZxBSIWwICxwqCRP2vOCqxx0TcBVCsTlAfjebR3Ohu8jZkeBJ5debxqnOJlMId5C4-w7EhlMPjzmMQWDVBu17nwSrSwBr0nbxGgpIR7uh0-fhvVcZ5lF-hNFXhD8fLN3qK-6gu2jsXeO4Muyp9pRugWbeqY7ctWYTOdUoLpPwn1P0SbL2bejTdcedfXLq4_9w4p27mpHWa0SElq5gqQS_8JLqk9qgkdUNB0r21rmB7xAHMcQ_qEITTjKqFOW8EwQQ-dM3ORI8yOXNQ5E2yo5t3Fl-rNvUCYzwo6bbT6f--2sDfs-uD1Hd30bjgTyKg3Zk85ziZMhH9_t_X_s-x5-g1A65UNg41G47tRmcZtItUnFERLJrY2bt9ANQjiDBhyAPV96fb-2czxC7QJf8F0Ae6FS5oYobry1A-xoU6y2ftY2i2LVm5uPyJPiNp3c-vXVq7Spto23bRaVBy4csHXaLFJx3HZCbYSqagKt2KHrkLi5a5grLLznvibSyrkmUiSHuOm09YS_trtWCSh1il2kDrR1KvqgG0sXiS2K5VLvuZzsdXoZSpQKW0l-YZBJPPe15VLkKhKEpWWQoOvR_uTf2pLILlGiFaGih9OinSYGq-XyWKxHDTIfXoc-qgvGYAWr9hHp4SU3uVAMlu6bf8ESlv2JPqLJpD5FF3YD-Ltdzfy9UbTPGZwKQb7doyjLGewlTw7r72fsllEqDLZ9zCDRsi7VQ1qff11WHnASKRUMXn65mUp-jnrzarn8qbfmvGJdNr1hr02KhsGqOoPVUqR35PY8OeRG1yplcORm4hLyb1LF01SonMHq4bLI8FTU9jHOObLivxbQu-31-Um5edtCd_KN-XTy3QTtocXKQxIttfFcs4FrphW58MjgZaA0TgCW3e9j7e8T22siXY7F-vj6-jpmUv2QSO_UzcUMuvFrRhQzXgp5YSBUgUbQM_v7gyGD5fzle0X4PHTEc6nH7DeLbjSDWVDqVGQC04C5h_r6fv0fOcNcLckIAAA=)
- [بعد](/playground/untitled#H4sIAAAAAAAAA31UXa_bNgz9K6zb1QkWO8luC-wqcYY9DBiw177d3AfFpm0tsmRIdD5m5L8Psi3nqy0MJBbFQx4ekm6DXEi0AXtrA8UrDFjwZ10Hs4DOtTvYA0rCYBZY3ZjUWdY2NaKmzVZtSVS1NgQtkEj3cIHc6ArCHhOutsr5SCSgEiuEBD5Z4oSTMONmH05X_rpCa3mB9urxFh5RprpCIA2mUZiWnD6EMwipFBaEBQ615Gl3X3JVgG4IuMqAuNwD37mjw9nwfXpD5CDw6CgPpk-Y55hSXBucTKaQbKB15i15Rqv-mGplCXhD2qZGSwnJGAk-fx7fY53nFulvFEVJ8OvV3qO-6Ro2j8bBOYKvi4HUlkQOk2uyqSe1JSfzZBpTieqer3uesk0Ws-9nm6486uJfL-7v4qXKG5WS0MpJm0n8B8-ZPqoJHlDRSMex7CzxHs-QJAmEfylCE94Q7oUjPBEk0DsTNwVSfOCywZGHi_XBuU3BIDVGjVpcewEJvMVx7I-zLuz7GOI5OiQQhnf1PVRHuigkTka-fkyHf1dRN6nwB4TSCRcCG0yrId56fl0Htc7EAVLJrU3at9CNbDiDFhyAPQe9vF-6JbpBbQPfr20AO6Ey5sY9ab21B2xpXS43fivW83I5mNuPyNPyuk7c-veLV2ldb1pvW89rD5w7YOe0nmfisOmFWgtVNwRa7fsBSNq7ebjA3DvuGiKtQKtUinSftL2ynu637tTpAJXOsM_TYzZOQ59ybekssUOxQuodl5Odzs5jgzJha8nPDHKJp6GzXIpCRYKwsgxSdBM43PzbWBL5OUq1IlT0cFt2q8BguVgcytXNeMTjag9ZXTIGS1h2X4ABXnFTCMVg4Z74K1awGG70AU0u9TE6syvAx3Yd83GjaFcwOJaC_CJEUV4w2Eme7lc_rti9Rpkw2E0xg1TLplIPZX35fVF7wFFkVDJ4-e1qqvgpGszLxeKXwVrwmvXVDIadNhkaBsv6BFZLkd2R2_F0XxjdqIzBgZuJK8h_UGqeZUIVDJYPwSLDM9HYxzynyIr_OsDgttOnJ-XiboTu5Lvl08t3FXSAlksPSbXUxnPNR665VuTSI4OXkdJtAbDofx97f1_YThPp6lasj6-vr7dM6p8SGZz6vZhBv3ztDcWcV0KeGQhVohH0zP7-YqxgEb_8qAlfxol4bvUt-_W8X81gFlQ6E7nALGBkGry8X_4HgI5CkEQIAAA=)

<!-- prettier-ignore -->
```svelte
<script>
	import { ---beforeUpdate, afterUpdate,--- tick } from 'svelte';

	---let updatingMessages = false;---
	let theme = +++$state('dark')+++;
	let messages = +++$state([])+++;

	let viewport;

	---beforeUpdate(() => {---
	+++$effect.pre(() => {+++
		---if (!updatingMessages) return;---
		+++messages;+++
		const autoscroll = viewport && viewport.offsetHeight + viewport.scrollTop > viewport.scrollHeight - 50;

		if (autoscroll) {
			tick().then(() => {
				viewport.scrollTo(0, viewport.scrollHeight);
			});
		}

		---updatingMessages = false;---
	});

	function handleKeydown(event) {
		if (event.key === 'Enter') {
			const text = event.target.value;
			if (!text) return;

			---updatingMessages = true;---
			messages = [...messages, text];
			event.target.value = '';
		}
	}

	function toggle() {
		theme = theme === 'dark' ? 'light' : 'dark';
	}
</script>

<div class={{ dark: theme === 'dark' }}>
	<div bind:this={viewport}>
		{#each messages as message}
			<p>{message}</p>
		{/each}
	</div>

	<input +++onkeydown+++={handleKeydown} />

	<button +++onclick+++={toggle}> Toggle dark mode </button>
</div>
```
