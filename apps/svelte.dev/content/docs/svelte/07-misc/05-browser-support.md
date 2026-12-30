---
title: "دعم المتصفحات"
---

يعرض الجدول التالي الحد الأدنى لإصدارات المتصفحات التي يُتوقع أن يعمل عليها Svelte، وقد استُخلص من الـ APIs الخاصة بالمتصفح التي تستخدمها شيفرة Svelte الداخلية.

<!-- generated in ../../../../../packages/svelte/scripts/generate-browser-support.ts. do not edit -->

| المتصفح | الحد الأدنى للإصدار |
| - | - |
| Chrome/Edge | 96 |
| Firefox | 95 |
| Firefox (Android) | 94 |
| Safari | 15.2 |
| Opera | 82 |
| Opera (Android) | 67 |
| Samsung Internet | 17.0 |
| Android WebView | 96 |
| Internet Explorer | غير مدعوم |


> [!NOTE] يعادل هذا هدف <a href="https://web-platform-dx.github.io/baseline/">Baseline</a> لعام 2021.

يغطي هذا الجدول Svelte نفسه فقط، ولا يشمل [SvelteKit](/docs/kit) ولا مكتبات Svelte الأخرى ولا شيفرتك الخاصة.

## الاستثناءات [#Exceptions]

تتطلب بعض ميزات Svelte حدًا أدنى أعلى لإصدار المتصفح. لن تحتاج إلى النظر في الجدول التالي إلا إذا كنت تستخدم هذه الميزات تحديدًا.

<!-- generated in ../../../../../packages/svelte/scripts/generate-browser-support.ts. do not edit -->

| الميزة | Chrome/Edge | Firefox | Safari |
| - | - | - | - |
| [`$state.snapshot`](/docs/svelte/$state#$state.snapshot) | 98 | <span style="color: var(--sk-fg-4)">—</span> | 15.4 |
| [`bind:devicePixelContentBoxSize`](/docs/svelte/bind#Dimensions) | <span style="color: var(--sk-fg-4)">—</span> | <span style="color: var(--sk-fg-4)">—</span> | غير مدعوم |
| [`flip` من `svelte/animate`](/docs/svelte/svelte-animate#flip) | <span style="color: var(--sk-fg-4)">—</span> | 126 | <span style="color: var(--sk-fg-4)">—</span> |


## دعم المتصفحات الأقدم [#Supporting-older-browsers]

المتصفحات الأقدم (مثل تلك الموجودة في أجهزة التلفاز الذكية) غير مدعومة رسميًا، لكن يمكنك عادةً أن تجعل الأمور تعمل بالـ polyfills وقليل من الجهد.

جرّب إضافة [`@vitejs/plugin-legacy`](https://npmx.dev/package/@vitejs/plugin-legacy) إلى إعدادات Vite، وإضافة polyfills لـ DOM APIs الأحدث ([`after`](https://developer.mozilla.org/en-US/docs/Web/API/Element/after)، [`append`](https://developer.mozilla.org/en-US/docs/Web/API/Element/append)، [`before`](https://developer.mozilla.org/en-US/docs/Web/API/Element/before)، [`prepend`](https://developer.mozilla.org/en-US/docs/Web/API/Element/prepend)، [`remove`](https://developer.mozilla.org/en-US/docs/Web/API/Element/remove)، [`replaceWith`](https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceWith))، ثم كتابة `globalThis.customElements ??= undefined` قبل استيراد الـ components.
