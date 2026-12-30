---
title: "نظرة عامة"
---

قدّم Svelte 5 تغييرات جوهرية في الـ API الخاص بـ Svelte، منها [الـ runes](what-are-runes) و[الـ snippets](snippet) وسمات الأحداث (event attribute). ولهذا أصبحت بعض ميزات Svelte 3/4 مهملة (deprecated) — وما زالت مدعومة حاليًا ما لم يُذكر خلاف ذلك — وستُزال في النهاية. نوصيك بأن [تنقل شيفرتك الحالية](v5-migration-guide) تدريجيًا.

توثّق الصفحات التالية هذه الميزات لفئتين:

- من لا يزالون يستخدمون Svelte 3/4
- من يستخدمون Svelte 5 ولديهم components لم تُنقل بعد

الـ legacy mode مهمل. وإذا اعتمد الـ component على الـ reactivity القديم أو عطّل الـ runes صراحةً، أصدر المصرّف (compiler) تحذير [`legacy_mode_deprecated`](compiler-warnings#legacy_mode_deprecated) مرة واحدة لكل component. أما الـ component الذي لا يحتاج إلى أي rune، مثل الذي لا يحتوي إلا على markup ثابت (static)، فلا يحتاج إلى أي تغيير.

وبمجرد أن يعمل الـ component في الـ runes mode — وتفعّله باستخدام الـ runes أو بضبط خيار المصرّف `runes: true` صراحةً — لن تتوفر ميزات الـ legacy mode.

أما الـ components التي تعمل في الـ legacy mode صراحةً، بسبب `<svelte:options runes={false} />` أو خيار المصرّف `runes: false` أو `export let` أو `$:` أو `$$props` أو `$$restProps`، فإنها تعيد تشغيل تعبير (expression) في الـ template عندما يتغير متغير (variable) يشير إليه، كما كان الحال في Svelte 3/4. لكن الـ `$state` الذي يقرؤه التعبير عبر حقل (field) في صنف (class) أو داخل استدعاء دالة (function) لا يُتتبَّع، فلا يعيد `counter.increment()` تشغيل `{counter.value}` إن كان `value` حقل `$state` في نسخة (instance) صنف معرَّف في [ملف `.svelte.js`](svelte-js-files). ولاستخدام هذه الحالة (state) في component يعمل بالـ legacy mode، حوّلها إلى store باستخدام [`toStore`](svelte-store#toStore):

```svelte
<svelte:options runes={false} />

<script>
	import { toStore } from 'svelte/store';
	import { counter } from './counter.svelte.js';

	const count = toStore(() => counter.value);
</script>

<button on:click={() => counter.increment()}>{$count}</button>
```

وإن كنت تهتم بصياغة (syntax) Svelte 3/4 وحدها، فيمكنك تصفح توثيقها في [v4.svelte.dev](https://v4.svelte.dev).
