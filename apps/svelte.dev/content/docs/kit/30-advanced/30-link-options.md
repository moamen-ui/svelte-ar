---
title: "خيارات الروابط"
tags: preloading
---

في SvelteKit تُستخدم عناصر (element) `<a>` — بدلًا من الـ components الخاصة بكل إطار عمل (framework) مثل `<Link>` — للتنقّل بين الـ routes في تطبيقك. إذا نقر المستخدم على رابط تكون قيمة `href` فيه «تابعة» للتطبيق (على عكس رابط يشير إلى موقع خارجي مثلًا)، فسينتقل SvelteKit إلى الصفحة الجديدة باستيراد شيفرتها ثم استدعاء أي دوال `load` تحتاجها لجلب البيانات.

يمكنك تخصيص سلوك الروابط بسمات (attribute) `data-sveltekit-*`، ويمكن وضعها على العنصر `<a>` نفسه أو على أحد العناصر الأب (parent).

تنطبق هذه الخيارات أيضًا على عناصر `<form>` التي تستخدم [`method="GET"`](form-actions#GET-vs-POST).

## data-sveltekit-preload-data

قبل أن يسجّل المتصفح نقرة المستخدم على رابط، يمكننا أن نرصد أن المستخدم مرّر مؤشر الفأرة فوقه (على الحاسوب)، أو أن حدثًا (event) من نوع `touchstart` أو `mousedown` قد وقع. وفي الحالتين يمكننا أن نخمّن بدرجة معقولة من الثقة أن حدث `click` قادم.

يستطيع SvelteKit استخدام هذه المعلومة ليسبق بخطوة في استيراد الشيفرة وجلب بيانات الصفحة، وقد يوفّر هذا بضع مئات من أجزاء الثانية — وهو الفرق بين واجهة مستخدم تبدو بطيئة وأخرى تبدو سريعة الاستجابة.

نتحكم في هذا السلوك بالسمة `data-sveltekit-preload-data`، وتقبل إحدى قيمتين:

- `"hover"` تعني أن الـ preloading يبدأ عندما يستقر مؤشر الفأرة فوق الرابط. وعلى الجوال يبدأ مع `touchstart`
- `"tap"` تعني أن الـ preloading يبدأ بمجرد تسجيل حدث `touchstart` أو `mousedown`

يطبّق قالب المشروع الافتراضي السمة `data-sveltekit-preload-data="hover"` على العنصر `<body>` في الملف `src/app.html`، أي أن كل رابط يُعمل له preload عند تمرير المؤشر فوقه افتراضيًا:

```html
<body data-sveltekit-preload-data="hover">
	<div style="display: contents">%sveltekit.body%</div>
</body>
```

أحيانًا لا يكون استدعاء `load` عند تمرير المؤشر فوق الرابط مناسبًا، إما لأنه قد ينتج عنه كثير من الحالات الخاطئة (فالنقر لا يتبع التمرير دائمًا)، وإما لأن البيانات تتغير بسرعة كبيرة، فيعني التأخير أنها قد تصبح قديمة.

في هذه الحالات يمكنك تحديد القيمة `"tap"`، فيستدعي SvelteKit الدالة `load` فقط عندما يلمس المستخدم الرابط أو ينقر عليه:

```html
<a data-sveltekit-preload-data="tap" href="/stonks">
	Get current stonk values
</a>
```

> [!NOTE] يمكنك أيضًا استدعاء `preloadData` برمجيًا من `$app/navigation`.

لا يُعمل preload للبيانات إطلاقًا إذا اختار المستخدم تقليل استهلاك البيانات، أي عندما تكون قيمة [`navigator.connection.saveData`](https://developer.mozilla.org/en-US/docs/Web/API/NetworkInformation/saveData) هي `true`.

## data-sveltekit-preload-code

حتى لو لم ترغب في عمل preload لـ **بيانات** الرابط، فقد يفيدك أن تعمل preload لـ **شيفرته**. تعمل السمة `data-sveltekit-preload-code` بطريقة شبيهة بالسمة `data-sveltekit-preload-data`، إلا أنها تقبل إحدى أربع قيم مرتبة من الأكثر استعجالًا إلى الأقل:

- `"eager"` تعني أن الـ preloading للروابط يبدأ فورًا
- `"viewport"` تعني أن الـ preloading للروابط يبدأ عند دخولها نافذة العرض (viewport)
- `"hover"` — كما سبق، لكن يُعمل preload للشيفرة فقط
- `"tap"` — كما سبق، لكن يُعمل preload للشيفرة فقط

لاحظ أن `viewport` و`eager` تنطبقان فقط على الروابط الموجودة في الـ DOM مباشرةً بعد التنقّل. أما الرابط الذي يُضاف لاحقًا (داخل كتلة `{#if ...}` مثلًا) فلن يُعمل له preload إلا عند تفعيله بـ `hover` أو `tap`. والغاية من ذلك تجنّب مشكلات الأداء الناتجة عن مراقبة الـ DOM بإلحاح بحثًا عن أي تغيير.

> [!NOTE] بما أن الـ preloading للشيفرة شرط مسبق للـ preloading للبيانات، فلن يكون لهذه السمة (attribute) أي أثر إلا إذا حدّدت قيمة أكثر استعجالًا من أي سمة `data-sveltekit-preload-data` موجودة.

وكما في `data-sveltekit-preload-data`، تُتجاهل هذه السمة إذا اختار المستخدم تقليل استهلاك البيانات.

## data-sveltekit-reload

أحيانًا نحتاج إلى أن نطلب من SvelteKit ألا يتولى معالجة رابط ما، وأن يترك المتصفح يعالجه. إضافة السمة `data-sveltekit-reload` إلى رابط...

```html
<a data-sveltekit-reload href="/path">Path</a>
```

...ستؤدي إلى تنقّل بتحميل الصفحة كاملةً عند النقر على الرابط.

وتُعامَل الروابط التي تحمل السمة `rel="external"` المعاملة نفسها، كما أنها تُتجاهل أثناء الـ [prerendering](page-options#prerender).

## data-sveltekit-replacestate

أحيانًا لا تريد أن ينشئ التنقّل عنصر سجل (history entry) جديدًا في جلسة المتصفح. إضافة السمة `data-sveltekit-replacestate` إلى رابط...

```html
<a data-sveltekit-replacestate href="/path">Path</a>
```

...ستستبدل عنصر `history` الحالي بدلًا من إنشاء عنصر جديد بـ `pushState` عند النقر على الرابط.

## data-sveltekit-reset

عند الانتقال إلى الروابط الداخلية، يحاكي SvelteKit السلوك الافتراضي للتنقّل في المتصفح: فيغيّر موضع التمرير إلى 0,0 ليكون المستخدم في أعلى الصفحة تمامًا من جهة اليسار (إلا إذا كان الرابط يتضمن `#hash`، فيمرّر عندئذٍ إلى العنصر (element) الذي يطابق المعرّف)، و[يعيد ضبط التركيز (focus)](accessibility#Focus-management).

في بعض الحالات قد ترغب في تعطيل هذا السلوك. إضافة السمة `data-sveltekit-reset="false"` إلى رابط...

```html
<a href="path" data-sveltekit-reset="false">Path</a>
```

...ستُبقي موضع التمرير الحالي والعنصر الذي عليه التركيز كما هما بعد النقر على الرابط.

ويمكن استخدام السمة (attribute) أيضًا مع `<form method="GET">` — مثل نموذج (form) بحث يُرسَل أثناء كتابة المستخدم، وتريد أن يبقى التركيز على حقل النص:

```html
<form data-sveltekit-reset="false">
	<input type="text" name="query">
</form>
```

وعمومًا، تجنّب الإبقاء على التركيز في الروابط، لأن العنصر الذي عليه التركيز سيكون الوسم `<a>` (وليس عنصرًا كان عليه التركيز سابقًا)، ولأن مستخدمي قارئات الشاشة (screen reader) وغيرها من التقنيات المساعدة يتوقعون عادةً أن ينتقل التركيز بعد التنقّل. كما ينبغي ألا تستخدم هذه السمة إلا على عناصر ما زالت موجودة بعد التنقّل، فإذا لم يعد العنصر موجودًا ضاع تركيز المستخدم، وهذا يربك مستخدمي التقنيات المساعدة.

## تعطيل الخيارات [#Disabling-options]

لتعطيل أي من هذه الخيارات داخل عنصر (element) كانت مفعّلة فيه، استخدم القيمة `"false"`:

```html
<div data-sveltekit-preload-data>
	<!-- these links will be preloaded -->
	<a href="/a">a</a>
	<a href="/b">b</a>
	<a href="/c">c</a>

	<div data-sveltekit-preload-data="false">
		<!-- these links will NOT be preloaded -->
		<a href="/d">d</a>
		<a href="/e">e</a>
		<a href="/f">f</a>
	</div>
</div>
```

ولتطبيق سمة (attribute) على عنصر بشرط معيّن، افعل ما يلي:

```svelte
<div data-sveltekit-preload-data={condition ? 'hover' : false}>
```
