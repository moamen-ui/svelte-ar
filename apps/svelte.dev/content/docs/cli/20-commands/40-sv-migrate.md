---
title: sv migrate
---

يحدّث الأمر `sv migrate` شيفرة مشاريع Svelte وSvelteKit من إصدار إلى آخر. تعتمد الـ migrations الأحدث على نظام الـ migration القائم على المهام (task) داخل `sv`. أما الـ migrations القديمة (legacy) فتُوكَل إلى [`svelte-migrate@1`](https://www.npmjs.com/package/svelte-migrate)، وتبقى متاحة للمشاريع الأقدم، لكنها لم تعد تتلقى تحديثات.

قبل البدء بالـ migration، تأكد من أن المشروع محفوظ في commit، واقرأ الـ changelog أو دليل الـ migration المرتبط به. لا تستطيع شيفرة الـ migration مراعاة كل تطبيق، لذا راجع الفروق الناتجة وشغّل فحوص مشروعك بعد كل خطوة.

## الاستخدام [#Usage]

```sh
npx sv migrate
```

إذا لم تحدد migration معيّنًا، يعرض `sv migrate` قائمة تختار منها.

ويمكنك أيضًا تحديد الـ migration مباشرةً من سطر الأوامر:

```sh
npx sv migrate [migration]
```

في الـ migrations القائمة على المهام، يعرض `sv migrate` المهام قبل تطبيقها. تعمل المهام التمهيدية (prerequisite) دائمًا، أما بقية المهام فيمكنك اختيارها تفاعليًا أو عبر `--tasks`.

لتسهيل مراجعة التغييرات، شغّل مهمة واحدة قابلة للاختيار في كل مرة، واحفظ النتيجة في commit قبل البدء بالمهمة التالية. صُمّم نظام المهام لإنتاج commits مركّزة، وليس لتوفير مسارات migration مستقلة عن بعضها. فلا تتوقع أن يعمل المشروع بعد تشغيل بضع مهام فقط، إذ تحتاج معظم المشاريع إلى كل المهام المنطبقة عليها قبل أن يكتمل الـ migration.

بعد نجاح migration قائم على المهام، يسألك `sv` هل تريد تثبيت الـ dependencies المحدّثة، ثم يشغّل السكربت `format` أو `fmt` الخاص بالمستودع (أو الـ monorepo) إن وُجد. وتترك بعض التحويلات تعليقات `@migration-task` في المواضع التي تحتاج إلى عمل يدوي، فابحث في المشروع عن هذه العلامة بنصّها تمامًا قبل أن تعدّ الـ migration مكتملًا.

## الـ migrations القائمة على المهام [#Task-based-migrations]

### `sveltekit-3`

يرقّي تطبيق SvelteKit 2 إلى SvelteKit 3. اقرأ [الـ changelog الخاص بـ SvelteKit 3](https://github.com/sveltejs/kit/blob/main/packages/kit/CHANGELOG.md#300) قبل تشغيله.

ينقسم هذا الـ migration إلى المهام التالية:

- `package-json` (تمهيدية) تحدّث إصدارات الـ packages إلى ما يناسب SvelteKit 3.
- `tsconfig` (تمهيدية) تجعل ملف `tsconfig` يمتدّ من `$app/tsconfig` المولَّد بدلًا من `.svelte-kit/tsconfig.json`.
- `svelte-config` (تمهيدية) تنقل الإعدادات المدعومة من `svelte.config.*` إلى `vite.config.*`، وتحدّث الـ imports الخاصة بملف الإعدادات القديم حيثما أمكن.
- `environment` تستبدل الـ modules القديمة الخاصة بالبيئة بـ `$app/env`، وتنشئ تصريحات `src/env.js` أو `src/env.ts` عند الحاجة.
- `paths` تنقل الـ APIs المهملة في `$app/paths` وأنواع المسارات إلى البديل الحالي.
- `external-redirects` تفعّل صراحةً سلوك إعادة التوجيه (redirect) الجديد لعمليات إعادة التوجيه إلى مواقع خارجية.
- `shallow-routing` تستبدل الـ APIs الخاصة بالـ shallow routing باستدعاءات `goto`.
- `params` تجمع الـ matchers الخاصة بالـ params في الملف `src/params.js` أو `src/params.ts`.
- `app-state` تنقل استخدام `$app/stores` إلى `$app/state`.

لا يغيّر هذا الـ migration إلا الأنماط التي تستطيع تحديدها بأمان. راجع تعليقات `@migration-task` والـ changelog الخاص بـ SvelteKit 3 لمعرفة التغييرات التي تحتاج إلى عمل يدوي.

### `app-state`

ينقل استخدام `$app/stores` إلى `$app/state` في ملفات `.svelte`. انظر [دليل الـ migration](/docs/kit/migrating-to-sveltekit-2#SvelteKit-2.12:-$app-stores-deprecated) لمزيد من التفاصيل.

### `class`

يستبدل [توجيهات (directive) `class:`](../svelte/class) بسمة (attribute) `class` واحدة في ملفات `.svelte`، في كل من الـ legacy mode والـ runes mode. فمثلًا يتحول `<div class="card" class:active class:disabled={!enabled}>` إلى `<div class={['card', { active, disabled: !enabled }]}>`.

يترك الـ migration تعليق `@migration-task` في الحالات التالية: أن يكون بإمكان الـ spread توفير السمة `class`، أو أن يكون بإمكان توجيه إزالة صنف (class) موجود، أو أن يؤدي دمج الأصناف إلى إعادة تنفيذ استدعاء دالة (function) أو تعبير `await` عند تحديثات لا علاقة لها بهما. كما ينبّه إلى أسماء الأصناف التي تحتوي على شرطات مائلة عكسية (backslash) وتفحصها أدوات CSS مثل Tailwind في الشيفرة المصدرية. وعلى `<svelte:element>` وحقول الإدخال التي لها `defaultValue` أو `defaultChecked`، ينبّه إلى تعابير الأصناف المقتبسة التي قد تُعرض بصورة مختلفة على الخادم وعلى العميل.

يعامل الـ migration الصيغة المختصرة (shorthand) مثل `{Class}` على أنها `class`، لكنه ينبّه إلى ضرورة مراجعتها يدويًا إذا كان للعنصر (element) أيضًا سمة `class` أخرى أو spread. راجع هذه الصيغ المختصرة على عناصر SVG وMathML حتى لو جاءت وحدها، لأن أسماء السمات هناك حسّاسة لحالة الأحرف.

راجع قيم الأصناف الديناميكية بحثًا عن تداخلات: فعلى خلاف `class:active`، لا يزيل `{ active: false }` داخل مصفوفة (array) الأصناف `active` من عنصر آخر في المصفوفة. وإن كنت تعتمد على تحوّل قيمة منطقية (boolean) أو `0` إلى اسم صنف، فحوّلها إلى سلسلة نصية (string) صراحةً، لأن مصفوفات الأصناف تتجاهل هذه القيم.

ولكي تدعم الكائنات (object) والمصفوفات في `class` على الـ custom elements كما على العناصر العادية، يحدّث الـ migration الـ package المسمّى `svelte` في `package.json` إذا كان يسمح بإصدار أقدم من 5.16.3. وإذا تعذّر تحديد الإصدار (مثلًا عند استخدام catalog لـ package manager)، يحذّرك الـ migration لتتحقق منه يدويًا. ويفحص الأمران `sv migrate class` و`sv migrate const` كلاهما الحقل `peerDependencies.svelte` دون تغييره، حتى لو كان هو الـ dependency الوحيد لمكتبتك على Svelte. راجع نطاق الإصدارات إن ظهر لك تحذير.

في الـ monorepo، يتخطى الأمران `sv migrate class` و`sv migrate const` الـ packages المتداخلة التي لها `package.json` خاص بها. شغّل الـ migration في كل package من packages Svelte باستخدام `--cwd <path>` لكي تفحص إصدار Svelte الصحيح. وإذا كان الـ package يرث Svelte من الـ workspace، فيحذّرك الـ migration عندما يحتاج الإصدار إلى مراجعة، بدلًا من إضافة dependency محلي.

### `const`

ينقل وسوم (tag) [`{@const ...}`](../svelte/@const) القديمة إلى [وسوم التصريح (declaration tag)](../svelte/declaration-tags) في ملفات `.svelte`، فيتحول `{@const x = y}` إلى `{const x = $derived(y)}`.

لا تتوفر وسوم التصريح إلا في الـ runes mode، ولذلك يترك الـ migration الـ components التي في الـ legacy mode دون تغيير. ويُنقل الـ component إذا كان يستخدم runes، أو فعّل ذلك صراحةً بـ `<svelte:options runes />`، أو وُضع في الـ runes mode بالخيار `compilerOptions.runes` في إعداداتك. وقراءة هذا الخيار تعني تحميل ملف إعداداتك، لذا ثبّت الـ dependencies الخاصة بمشروعك قبل تشغيل الـ migration. وإن تعذّر تحميل ملف الإعدادات، فلا تُنقل إلا الـ components التي تستخدم runes أو فعّلتها صراحةً.

تتطلب وسوم التصريح Svelte 5.56، ولذلك يحدّث الـ migration الـ package المسمّى `svelte` في `package.json` إذا كان يسمح بإصدار أقدم.

### `typescript-7`

ينقل مشروع Svelte 5 أو SvelteKit 3 إلى TypeScript 7.1 باستخدام content mappers. ويضيف في مشاريع SvelteKit أيضًا توضيحات صريحة للأنواع (type annotation) في ملفات `.ts` و`.js` (وهي `+page` و`+page.server` و`+layout` و`+layout.server` و`+server` والـ hooks والـ param matchers) التي كانت تعتمد سابقًا على توضيحات الأنواع التلقائية، إذ لم يعد TypeScript 7 يوفّر طريقة للتدخل في ملفات `.ts` و`.js`. أما مشاريع SvelteKit بالإصدار 2 أو الأقدم فعليها أن تشغّل `sv migrate sveltekit-3` أولًا.

إذا كان مشروعك يستخدم `catalog:` أو `catalog:name`، فيحدّث الـ migration الإصدارات المشار إليها في `pnpm-workspace.yaml` (مع pnpm)، أو `.yarnrc.yml` (مع Yarn)، أو ملف `package.json` في جذر الـ workspace (مع Bun). ويعرض التغييرات المقترحة ويطلب تأكيدك قبل كتابة أي ملف. وستحصل الـ packages الأخرى التي تستخدم المدخلات نفسها على الإصدارات الجديدة أيضًا. وإن أردت نقل تطبيق واحد فقط، فأعطِه أولًا مدخلات catalog منفصلة أو إصدارات مضمّنة (inline).

عند إضافة الـ Svelte content mapper، يبحث الـ migration عن ملفات Svelte المصدرية في الـ workspace والـ dependencies المحلية. وإذا أضفت dependency لاحقًا أو غيّرت طريقة تثبيتها، فقد تحتاج إلى تحديث مسارات `include` الخاصة بالـ mapper في `tsconfig.json` أو `jsconfig.json`.

يتخطى الـ migration الـ components التي لها تصريحات شقيقة (sibling) كي يستخدم TypeScript أنواعها المخصصة للاستخدام الخارجي. وإذا كان package يصدّر ملف `.svelte` مباشرةً وأبلغ TypeScript عن `TS18140` رغم وجود ملف `.svelte.d.ts` شقيق له، فأضف شرط `types` يشير إلى ملف التصريحات قبل شروط وقت التشغيل (runtime) في الحقل `exports` الخاص بالـ package.

### `package-4`

يرقّي مكتبة من `@sveltejs/package` 3 إلى 4. وإذا لم تكن تستخدم Svelte 5 بعد، فشغّل `sv migrate svelte-5` أولًا. وشغّل `sv migrate typescript-7` أولًا إن كانت مكتبتك تستخدم SvelteKit بإصدار أقدم من 3.5، أو تستخدم `svelte-check` (بما في ذلك عبر `sv check`) دون الـ Svelte content mapper.

## الـ migrations القديمة [#Legacy-migrations]

تعمل الـ migrations التالية عبر `svelte-migrate@1`. وهي باقية ليتمكن أصحاب المشاريع الأقدم من الانتقال إلى الإصدارات الأحدث، لكنها لم تعد تتلقى إصلاحات ولا دعمًا لأنماط الشيفرة المكتشفة حديثًا. احفظ مشروعك في commit أولًا وراجع ناتجها بعناية.

### `svelte-5`

يرقّي تطبيق Svelte 4 ليستخدم Svelte 5، ويحدّث كل component على حدة ليستخدم [الـ runes](../svelte/what-are-runes) وبقية صياغة Svelte 5 ([انظر دليل الـ migration](../svelte/v5-migration-guide)).

### `self-closing-tags`

يستبدل كل العناصر غير الفارغة (non-void) ذاتية الإغلاق في ملفات `.svelte`. انظر [الـ pull request](https://github.com/sveltejs/kit/pull/12128) لمزيد من التفاصيل.

### `svelte-4`

يرقّي تطبيق Svelte 3 ليستخدم Svelte 4 ([انظر دليل الـ migration](../svelte/v4-migration-guide)).

### `sveltekit-2`

يرقّي تطبيق SvelteKit 1 إلى SvelteKit 2 ([انظر دليل الـ migration](../kit/migrating-to-sveltekit-2)).

### `package`

يرقّي مكتبة تستخدم `@sveltejs/package` الإصدار 1 إلى الإصدار 2. انظر [الـ pull request](https://github.com/sveltejs/kit/pull/8922) لمزيد من التفاصيل.

### `routes`

يرقّي تطبيق SvelteKit من إصدار ما قبل الإطلاق ليتبع اصطلاحات الـ routing القائم على نظام الملفات في SvelteKit 1. انظر [الـ pull request](https://github.com/sveltejs/kit/discussions/5774) لمزيد من التفاصيل.

## الخيارات [#Options]

تنطبق هذه الخيارات على الـ migrations القائمة على المهام وعلى القديمة معًا.

### `-C`, `--cwd <path>`

يشغّل الـ migration في مجلد عمل مختلف. القيمة الافتراضية للمسار هي المجلد الحالي، ويجب أن يحتوي على `package.json`.

### `--no-git-check`

يسألك `sv migrate` افتراضيًا قبل إجراء أي تغيير إذا كانت شجرة العمل في git غير نظيفة. استخدم `--no-git-check` لتخطي هذا الفحص.

### `--confirm`

يتخطى سؤال التأكيد الأخير قبل تطبيق الـ migration. ولا يتخطى هذا الخيار اختيار الـ migration ولا فحص شجرة العمل غير النظيفة، فللاستخدام غير التفاعلي أعطِ اسم الـ migration والخيارات المقابلة لها.

## خيارات الـ migrations القائمة على المهام [#Task-based-migration-options]

لا تنطبق هذه الخيارات على الـ migrations القديمة. فالـ migrations القديمة لا تدعم اختيار المهام أو الملفات، وتدير تثبيت الـ dependencies بنفسها.

### `--update-catalogs`

يسمح للـ migrations بتحديث مدخلات الـ catalog المشتركة في pnpm أو Yarn أو Bun دون سؤال. ولا يكفي `--confirm` وحده للسماح بتغيير الـ catalogs. وللاستخدام غير التفاعلي، مرّر `--confirm` و`--update-catalogs` معًا عندما تكون تغييرات الـ catalog لازمة.

يعرض `sv migrate` افتراضيًا تغييرات الـ catalog المقترحة ويطلب تأكيدك قبل كتابتها. ولا يؤدي الرفض إلى التراجع عن تعديلات أجرتها مهمة بالفعل على ملفات أخرى.

### `--files <glob>`

يقصر الملفات التي يحفظها الـ migration على الملفات المطابقة لـ glob. هذا مخرج طوارئ (escape hatch) للمستخدمين المتقدمين، وليس وسيلة لتشغيل migration كامل على جزء من المشروع. فكثيرًا ما تجري المهمة تغييرات مترابطة عبر ملفات الإعدادات والشيفرة المصدرية والملفات المولَّدة، وقد يترك استبعاد أي منها الـ imports أو الإعدادات أو الأنواع غير متسقة، فيتعطل المشروع مؤقتًا.

وقد تحاول المهمة مع ذلك تعديل ملف خارج الـ glob أو إنشاءه. في هذه الحالة لا يحفظ `sv migrate` ذلك الملف، ويذكره تحت **Unmodified files**. راجع تلك القائمة، ثم أعد تشغيل المهمة المعنية دون المرشّح، أو بمرشّح أوسع، أو أجرِ التغييرات المتروكة يدويًا.

وعند استخدامه مع `--cwd`، يكون الـ glob نسبيًا إلى مجلد العمل.

### `--tasks [task...]`

يحدد مهام الـ migration دون عرض السؤال التفاعلي عنها. تعمل المهام التمهيدية دائمًا لأنها تضع الأساس لبقية المهام.

استخدم `--tasks` دون أي معرّف مهمة لطباعة كل المهام المتاحة للـ migration دون تشغيلها.

استخدم `--tasks all` لتشغيل كل المهام، أو `--tasks prerequisite` لتشغيل المهام التمهيدية وحدها.

وللإبقاء على التغييرات قابلة للمراجعة، مرّر معرّف مهمة واحدة في كل مرة، وراجع النتيجة واحفظها في commit، ثم شغّل المهمة التالية. استخدم `--tasks all` أساسًا في الأتمتة، أو حين تريد عن قصد مراجعة كل التغييرات معًا في مجموعة واحدة.

### `--install <package-manager>`

يثبّت الـ dependencies باستخدام package manager محدد:

- `npm`
- `pnpm`
- `yarn`
- `bun`
- `deno`

### `--no-install`

يتخطى تثبيت الـ dependencies بعد الـ migration.
