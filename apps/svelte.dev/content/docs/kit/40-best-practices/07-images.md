---
title: "الصور"
---

يمكن أن يكون للصور أثر كبير في أداء تطبيقك. وللحصول على أفضل النتائج ينبغي تحسينها بالخطوات التالية:

- توليد صيغ مثالية مثل `.avif` و`.webp`
- إنشاء أحجام مختلفة للشاشات المختلفة
- التأكد من إمكانية عمل cache فعّال للـ assets

تنفيذ ذلك يدويًا عمل مرهق. وتوجد تقنيات متنوعة يمكنك استخدامها بحسب احتياجاتك وتفضيلاتك.

## المعالجة المدمجة في Vite [#Vite's-built-in-handling]

[يعالج Vite الـ assets المستوردة تلقائيًا](https://vitejs.dev/guide/assets.html) لتحسين الأداء. ويشمل ذلك الـ assets المشار إليها عبر الدالة (function) `url()` في الـ CSS. تُضاف hashes إلى أسماء الملفات ليمكن عمل cache لها، وتُضمَّن الـ assets التي يقل حجمها عن `assetsInlineLimit` مباشرةً في الشيفرة. وتُستخدم معالجة Vite للـ assets غالبًا مع الصور، لكنها مفيدة أيضًا مع الفيديو والصوت وغيرهما.

```svelte
<script>
	import logo from '#lib/assets/logo.png';
</script>

<img alt="The project logo" src={logo} />
```

## @sveltejs/enhanced-img

`@sveltejs/enhanced-img` هو plugin يُقدَّم فوق معالجة Vite المدمجة للـ assets. يوفّر معالجة للصور جاهزة للاستخدام فورًا: فهو يقدّم صيغًا أصغر حجمًا مثل `avif` أو `webp`، ويضبط تلقائيًا العرض `width` والارتفاع `height` الأصليين للصورة لتجنّب اهتزاز التخطيط (layout shift)، وينشئ صورًا بأحجام متعددة لمختلف الأجهزة، ويزيل بيانات EXIF حفاظًا على الخصوصية. ويعمل في أي مشروع مبني على Vite، ومنها مشاريع SvelteKit وغيرها.

> [!NOTE] لأن `@sveltejs/enhanced-img` من plugins البناء، فلا يستطيع تحسين سوى الملفات الموجودة على جهازك أثناء عملية البناء. وإذا كانت صورتك في مكان آخر (مثل مسار تقدّمه قاعدة البيانات أو الـ CMS أو الـ backend)، فاقرأ عن [تحميل الصور ديناميكيًا من CDN](#Loading-images-dynamically-from-a-CDN).

### الإعداد [#Setup]

ثبّت الـ package:

```sh
npm i -D @sveltejs/enhanced-img
```

عدّل الملف `vite.config.js`:

```js
/// file: vite.config.js
+++import { enhancedImages } from '@sveltejs/enhanced-img';+++
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		+++enhancedImages(), // must come before the SvelteKit plugin+++
		sveltekit({/* ... */})
	]
});
```

يستغرق أول بناء وقتًا أطول بسبب الكلفة الحسابية لتحويل الصور. لكن ناتج البناء يُحفظ في cache داخل `./node_modules/.cache/imagetools`، فتكون عمليات البناء اللاحقة سريعة.

### الاستخدام الأساسي [#Basic-usage]

استخدم الوسم `<enhanced:img>` بدلًا من `<img>` في الـ components الخاصة بك، وأشر إلى ملف الصورة بمسار [استيراد asset في Vite](https://vitejs.dev/guide/assets.html#static-asset-handling):

```svelte
<enhanced:img src="./path/to/your/image.jpg" alt="An alt text" />
```

وقت البناء (build time)، يُستبدل الوسم `<enhanced:img>` بوسم `<img>` ملفوف داخل `<picture>` يوفّر عدة صيغ وأحجام للصورة. لا يمكن إلا تصغير الصور دون فقدان الجودة، ولهذا يجب أن تقدّم الصورة بأعلى دقة تحتاج إليها، وستُولَّد منها نسخ أصغر لمختلف أنواع الأجهزة التي قد تطلب الصورة.

ينبغي أن تقدّم صورتك بضعف الدقة (2x) لشاشات HiDPI (وتُعرف أيضًا بشاشات retina). ويتولى `<enhanced:img>` تلقائيًا تقديم النسخ الأصغر للأجهزة الأصغر.

> [!NOTE] إذا أردت استخدام [محدِّد (selector) CSS لاسم الوسم](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Basic_selectors#type_selectors) داخل كتلة `<style>`، فعليك كتابة `enhanced\:img` لتهريب النقطتين الرأسيتين في اسم الوسم.

### اختيار الصورة ديناميكيًا [#Dynamically-choosing-an-image]

يمكنك أيضًا استيراد ملف الصورة يدويًا ثم تمريره إلى `<enhanced:img>`. وهذا مفيد عندما تكون لديك مجموعة من الصور الثابتة (static) وتريد اختيار إحداها ديناميكيًا (dynamic) أو [المرور عليها في حلقة](https://github.com/sveltejs/kit/blob/0ab1733e394b6310895a1d3bf0f126ce34531170/sites/kit.svelte.dev/src/routes/home/Showcase.svelte). في هذه الحالة عليك تعديل عبارة (statement) الـ `import` والعنصر (element) `<img>` كما هو موضح أدناه لتبيّن أنك تريد معالجتهما.

```svelte
<script>
	import MyImage from './path/to/your/image.jpg?enhanced';
</script>

<enhanced:img src={MyImage} alt="some alt text" />
```

ويمكنك أيضًا استخدام [`import.meta.glob` من Vite](https://vitejs.dev/guide/features.html#glob-import). لاحظ أن عليك تحديد `enhanced` عبر [query مخصص](https://vitejs.dev/guide/features.html#custom-queries):

```svelte
<script>
	const imageModules = import.meta.glob(
		'/path/to/assets/*.{avif,AVIF,gif,GIF,heif,HEIF,jpeg,JPEG,jpg,JPG,png,PNG,tiff,TIFF,webp,WEBP}',
		{
			eager: true,
			query: {
				enhanced: true
			}
		}
	)
</script>

{#each Object.entries(imageModules) as [_path, module]}
	<enhanced:img src={module.default} alt="some alt text" />
{/each}
```

> [!NOTE] صور svg مدعومة حاليًا بالطريقة الثابتة فقط

### الأبعاد الأصلية [#Intrinsic-Dimensions]

السمتان `width` و`height` اختياريتان، لأنه يمكن استنتاجهما من الصورة المصدر، وتُضافان تلقائيًا عندما يعالج الـ preprocessor الوسم `<enhanced:img>`. وبوجود هاتين السمتين (attribute) يستطيع المتصفح حجز المساحة الصحيحة، فيمنع [اهتزاز التخطيط (layout shift)](https://web.dev/articles/cls). وإذا أردت `width` و`height` مختلفين فيمكنك تنسيق الصورة بالـ CSS. ولأن الـ preprocessor يضيف `width` و`height` نيابةً عنك، فإذا أردت أن يُحسب أحد البعدين تلقائيًا فعليك تحديد ذلك:

```svelte
<style>
	.hero-image img {
		width: var(--size);
		height: auto;
	}
</style>
```

### `srcset` و`sizes` [#srcset-and-sizes]

إذا كانت لديك صورة كبيرة، مثل صورة hero تملأ عرض التصميم، فينبغي أن تحدد `sizes` لتُطلب نسخ أصغر على الأجهزة الأصغر. فمثلًا إذا كانت صورتك بعرض 1280px فقد ترغب في تحديد شيء مثل:

```svelte
<enhanced:img src="./image.png" sizes="min(1280px, 100vw)"/>
```

إذا حُدِّدت `sizes`، فسيولّد `<enhanced:img>` صورًا صغيرة للأجهزة الأصغر ويملأ السمة `srcset`.

أصغر صورة تُولَّد تلقائيًا عرضها 540px. وإذا أردت صورًا أصغر أو أردت تحديد عروض مخصصة، فيمكنك ذلك بمعامل (parameter) الـ query المسمّى `w`:

```svelte
<enhanced:img
	src="./image.png?w=1280;640;400"
	sizes="(min-width:1920px) 1280px, (min-width:1080px) 640px, (min-width:768px) 400px"
/>
```

وإذا لم تُحدَّد `sizes`، فستُولَّد صورة لشاشات HiDPI/Retina وصورة بالدقة العادية. ويجب أن تكون الصورة التي تقدمها بضعف الدقة التي تريد عرضها، ليستطيع المتصفح عرضها على الأجهزة ذات [نسبة بكسل الجهاز (device pixel ratio)](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio) العالية.

### التحويلات لكل صورة [#Per-image-transforms]

افتراضيًا تُحوَّل الصور المحسّنة إلى صيغ أكثر كفاءة. لكنك قد ترغب في تطبيق تحويلات أخرى مثل التمويه (blur) أو الجودة (quality) أو التسطيح (flatten) أو التدوير (rotate). ويمكنك تنفيذ تحويلات لكل صورة بإلحاق سلسلة استعلام (query string) بها:

```svelte
<enhanced:img src="./path/to/your/image.jpg?blur=15" alt="An alt text" />
```

[انظر مستودع imagetools للاطلاع على القائمة الكاملة بالتوجيهات (directive)](https://github.com/JonasKruckenberg/imagetools/blob/main/docs/directives.md).

## تحميل الصور ديناميكيًا من CDN [#Loading-images-dynamically-from-a-CDN]

في بعض الحالات قد لا تكون الصور متاحة وقت البناء (build time)، كأن تكون داخل نظام لإدارة المحتوى أو في مكان آخر.

يتيح لك استخدام شبكة توصيل المحتوى (CDN) تحسين هذه الصور ديناميكيًا، ويمنحك مرونة أكبر في الأحجام، لكنه قد يتطلب عبئًا إضافيًا (overhead) في الإعداد وتكاليف استخدام. وبحسب استراتيجية الـ cache، قد لا يتمكن المتصفح من استخدام نسخة الـ asset المخزّنة لديه إلى أن تصله [استجابة (response) 304](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/304) من الـ CDN. ويتيح بناء HTML الموجّه إلى الـ CDNs استخدام الوسم `<img>`، لأن الـ CDN يستطيع تقديم الصيغة المناسبة بحسب الـ header المسمّى `User-Agent`، بينما يجب أن تُنتج تحسينات وقت البناء وسوم `<picture>` بمصادر متعددة. وأخيرًا، قد تولّد بعض الـ CDNs الصور بشكل lazy، وقد يؤثر ذلك سلبًا في الأداء للمواقع قليلة الزيارات التي تتغير صورها باستمرار.

يمكن عمومًا استخدام الـ CDNs دون أي مكتبة. لكن توجد مكتبات عدة تدعم Svelte وتسهّل ذلك. فـ [`@unpic/svelte`](https://unpic.pics/img/svelte/) مكتبة محايدة تجاه الـ CDN وتدعم عددًا كبيرًا من المزوّدين. وقد تجد أيضًا أن بعض الـ CDNs المحددة مثل [Cloudinary](https://svelte.cloudinary.dev/) تدعم Svelte. وأخيرًا، فإن بعض أنظمة إدارة المحتوى (CMS) التي تدعم Svelte (مثل [Contentful](https://www.contentful.com/sveltekit-starter-guide/) و[Storyblok](https://www.storyblok.com/docs/guides/svelte) و[Contentstack](https://www.contentstack.com/docs/headless-cms/sveltekit)) توفّر دعمًا مدمجًا للتعامل مع الصور.

## أفضل الممارسات [#Best-practices]

- اختر لكل نوع من الصور الحل المناسب من الحلول المذكورة أعلاه. ويمكنك المزج بين الحلول الثلاثة في مشروع واحد. فمثلًا يمكنك استخدام معالجة Vite المدمجة لتوفير الصور المستخدمة في وسوم `<meta>`، واستخدام `@sveltejs/enhanced-img` لعرض صور الصفحة الرئيسية، واتباع أسلوب ديناميكي (dynamic) لعرض المحتوى الذي يرسله المستخدمون.
- فكّر في تقديم جميع الصور عبر CDN أيًّا كان نوع تحسين الصور الذي تستخدمه. فالـ CDNs تقلّل زمن التأخير (latency) بتوزيع نسخ من الـ assets الثابتة (static) حول العالم.
- ينبغي أن تكون صورك الأصلية بجودة ودقة جيدتين، وأن يكون عرضها ضعف العرض الذي ستُعرض به لتخدم أجهزة HiDPI. تستطيع معالجة الصور تصغيرها لتوفير عرض النطاق الترددي عند تقديمها للشاشات الأصغر، لكن تكبير الصور باختلاق بكسلات إضافية هدر لعرض النطاق.
- بالنسبة إلى الصور الأكبر بكثير من عرض الجهاز المحمول (نحو 400px)، مثل صورة hero تملأ عرض تصميم الصفحة، حدّد `sizes` ليمكن تقديم صور أصغر على الأجهزة الأصغر.
- بالنسبة إلى الصور المهمة، مثل صورة [أكبر عنصر محتوى مرسوم (LCP)](https://web.dev/articles/lcp)، اضبط `fetchpriority="high"` وتجنّب `loading="lazy"` لإعطاء أولوية لتحميلها في أبكر وقت ممكن.
- ضع للصورة حاوية أو تنسيقًا يقيّدها حتى لا تقفز في الصفحة أثناء التحميل فتؤثر في [تغيّر التخطيط التراكمي (CLS)](https://web.dev/articles/cls). تساعد السمتان `width` و`height` المتصفح على حجز المساحة بينما لا تزال الصورة قيد التحميل، ولذلك يضيف `@sveltejs/enhanced-img` السمتين `width` و`height` نيابةً عنك.
- قدّم دائمًا نص `alt` جيدًا. وسيحذّرك مصرّف (compiler) Svelte إن لم تفعل.
- لا تستخدم `em` أو `rem` في `sizes` مع تغيير الحجم الافتراضي لهذين المقياسين. فعند استخدامهما في `sizes` أو في استعلامات `@media`، تُعرَّفان كلتاهما بأنهما `font-size` الافتراضي للمستخدم. وفي تصريح `sizes` مثل `sizes="(min-width: 768px) min(100vw, 108rem), 64rem"`، قد تختلف قيمة `em` أو `rem` الفعلية التي تتحكم في تخطيط الصورة داخل الصفحة إذا غيّرها الـ CSS. فمثلًا لا تكتب شيئًا مثل `html { font-size: 62.5%; }`، لأن المساحة التي يحجزها الـ preloader في المتصفح ستصبح عندئذٍ أكبر من المساحة الفعلية في نموذج كائنات CSS (CSSOM) بعد إنشائه.
