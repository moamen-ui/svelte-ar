# Arabic Svelte docs: rules and terms

Simple, clear Modern Standard Arabic for developers: sentence by sentence, but not word for word. Nothing left out, nothing added. Speak to the reader as «استخدم»، «أنشئ»، «يمكنك». "We" of the Svelte team stays «نحن» («نوصي…»، «يسعدنا…»). Svelte's texts are light and sometimes funny: keep that tone where it works in Arabic, without slang. The rule for terms is the same on all our Arabic docs sites (first [ngrx-ar](https://github.com/moamen-ui/ngrx-ar/blob/main/TERMS.md)); the lists below are those of Svelte and SvelteKit.

## The three kinds of words

**1. Technical terms stay in English**, with the Arabic article and no Arabic translation or brackets: «الـ component»، «كل snippet»، «من الـ stores»، «للـ load function».

- Svelte: component, rune, runes mode, legacy mode, prop, props, rest props, spread, snippet, slot, store, signal, state proxy, proxy, raw state, deep state, derived, derived state, effect, reactivity, binding, bindable, two-way binding, action, attachment, transition, animation, tween, spring, easing, context, lifecycle hook, mount, unmount, destroy, teardown, batch, microtask, template, markup, scoped styles, custom element, shadow root, shadow DOM, light DOM, error boundary, boundary, pending snippet, custom renderer, getter, setter, untrack, whitespace-free names like `$state`
- SvelteKit: load function, universal load function, server load function, form action, default action, named action, progressive enhancement, remote function, query, command, prerender, prerendering, prerenderable, hydration, hydrate, SSR, CSR, SSG, SPA, MPA, ISR, PWA, client-side rendering, server-side rendering, client-side routing, route, router, routing, route group, layout, layout group, breakout, endpoint, slug, matcher, param (of a route), rest parameter, optional parameter, shallow routing, page state, snapshot, preload, preloading, invalidate, invalidation, refresh, streaming, stream, service worker, adapter, hook, middleware, platform, edge function, serverless function, cookie, session, token, header (HTTP), CSRF, CORS, CSP, nonce, sitemap, canonical URL, tracing, span, instrumentation, schema, single-flight mutation, rewrite, asset, manifest
- Tools and language: import, imports, export, exports, module, module script, bundle, bundler, bundling, chunk, code splitting, tree-shaking, lazy loading, waterfall, minify, source map, polyfill, preprocessor, dependency, peer dependency, package, package manager, registry, plugin, add-on, preset, codemod, CLI, API, IDE, CI, dev server, preview server, HMR, watch mode, monorepo, workspace, worker, Web Worker, proxy, callback, promise, side effect, lazy, eager, cache, wrapper, helper, factory, fetch, await expression, async, dispatch, subscribe, subscription, immutable, serializable, serialization, deserialize, migration, major, minor, patch, beta, changelog, issue, pull request, commit, playground, mock, unit test, component test, end-to-end test, test runner, frontend, backend, metaframework, DOM, JSX, ESM, linter, blog
- AI pages: MCP, MCP server, MCP client, LLM, agent, coding agent, subagent, skill, prompt, plugin, marketplace, autofixer

Plurals stay in English too: «الـ components»، «عدة snippets». Verbs around them are Arabic.

Used as a verb: «يعمل mount للـ component»، «يعمل Svelte unmount له»، «يعمل prerender للصفحة»، «يعمل hydrate»، «يعمل preload للبيانات»، «يعمل invalidate»، «يعمل subscribe للـ store»، «يعمل dispatch للحدث»، «يعمل bind للخاصية»، «يعمل stream للبيانات»، «يعمل cache للنتيجة»، «يعمل render للـ snippet» (render of a page or element in general: يعرض)، «يعمل refresh للـ query»، «يعمل spread للـ props»، «يعمل untrack»، «يعمل fork». For the English passive use the noun or name who does it: "the page is prerendered" «يعمل SvelteKit prerender للصفحة»، "prerendered pages" «الصفحات التي عُمل لها prerender» or «الصفحات الناتجة من الـ prerendering». Arabic verbs stay Arabic: import (verb) يستورد، export (verb) يصدّر، declare يصرّح عن، assign يُسند، pass يمرّر، update يحدّث، rerun يُعاد تشغيله، compile يصرّف، navigate ينتقل، submit يرسل، redirect يعيد التوجيه، throw يرمي، return يُرجع، load يحمّل، deploy ينشر، migrate ينتقل إلى، upgrade يرقّي.

The Arabic equivalents of these words stand only on the page «المصطلحات» (`docs/svelte/arabic-terms`).

**2. General programming words are Arabic, with the English in brackets at the first use in each section** (a section is the text under one heading); after that Arabic alone in the same section. Every heading starts a new section, also `###` and `####`. Directly before a name in code («الدالة `onMount`»، «الخاصية `value`») the brackets may be left out; they then go on the next use without a name. No brackets in headings, table cells that repeat a word, or a word the page explains in the same sentence. The reader is to connect the word he knows with its Arabic: do not drop these brackets. In brackets stands the plain singular word, also after an Arabic plural: «الدوال (function)».

| English | Arabic |
|---|---|
| function; class; interface; type; generic | دالة، دوال (function)؛ صنف، أصناف (class)؛ واجهة، واجهات (interface)؛ نوع، أنواع (type)؛ نوع عام (generic) |
| method | دالة الصنف (method): heavy, so avoid it: name the method in code («استدعِ `array.push`») or write الدالة. "HTTP method" is «طريقة HTTP (HTTP method)» |
| argument; parameter | وسيط، وسائط (argument)؛ معامل، معاملات (parameter); a route parameter, `params` and "param" stay English |
| object; property; field (of a class); attribute; array; key; value | كائن (object)؛ خاصية، خصائص (property)؛ حقل (field)؛ سمة، سمات (attribute)؛ مصفوفة (array)؛ مفتاح (key)؛ قيمة |
| variable; environment variable; constant; string; boolean; number | متغير (variable)؛ متغير البيئة (environment variable)؛ ثابت (constant)؛ سلسلة نصية (string)؛ قيمة منطقية (boolean)؛ رقم |
| expression; statement; declaration; assignment; keyword; operator | تعبير (expression)؛ عبارة (statement)؛ تصريح (declaration)؛ إسناد (assignment)؛ كلمة مفتاحية (keyword)؛ معامل العملية: write «العامل (operator)» |
| state; reactive | الحالة (state)؛ تفاعلي (reactive): «حالة تفاعلية (reactive)»، "deeply reactive" «تفاعلي بعمق (deeply reactive)». The noun stays English: «الـ reactivity» |
| event; listener; handler, event handler; event delegation | حدث، أحداث (event)؛ مستمع (listener)؛ معالج الحدث (event handler)؛ تفويض الأحداث (event delegation) |
| element; node; tag; directive; block (`{#if}`, `{#each}`); selector | عنصر (element)؛ عقدة (node)؛ وسم (tag)؛ توجيه (directive)؛ كتلة، كتل (block)؛ محدِّد (selector) |
| parent, child, sibling | أب (parent)، ابن (child)، شقيق (sibling) |
| framework; library; compiler; syntax; runtime | إطار العمل، أطر العمل (framework)؛ مكتبة؛ المصرّف (compiler)؛ الصياغة (syntax)؛ بيئة التشغيل (runtime) for Node, Bun, the edge؛ وقت التشغيل (runtime) for the time |
| build time; compile time | وقت البناء (build time)؛ وقت التصريف (compile time) |
| instance; module-level | نسخة، نسخ (instance)؛ على مستوى الـ module |
| request; response; server; client; navigation; redirect | طلب (request)؛ استجابة (response)؛ الخادم (server)؛ العميل (client)؛ التنقّل (navigation)؛ إعادة توجيه (redirect) |
| form; form field, input; submission; validation; focus | نموذج، نماذج (form)؛ حقل، حقول (input)؛ إرسال (submission)؛ التحقّق (validation)؛ التركيز (focus) |
| asynchronous; synchronous; parallel; concurrent | غير متزامن (asynchronous)؛ متزامن (synchronous)؛ بالتوازي (parallel)؛ في الوقت نفسه (concurrent) |
| breaking change; deprecated; experimental; legacy | تغيير كاسر (breaking change)؛ مهمل (deprecated)؛ تجريبي (experimental)؛ قديم (legacy), but «الـ legacy mode» |
| static; dynamic; inline; nested; relative; absolute; global; local | ثابت (static)؛ ديناميكي (dynamic)؛ مضمّن (inline)؛ متداخل (nested)؛ نسبي (relative)؛ مطلق (absolute)؛ عام (global)؛ محلي (local) |
| scope; specificity; stylesheet; custom property | نطاق (scope)؛ الأولوية (specificity)؛ ملف الأنماط (stylesheet)؛ خاصية مخصصة (custom property) |
| suffix; prefix; pattern; placeholder; shorthand | لاحقة (suffix)؛ بادئة (prefix)؛ نمط (pattern)؛ عنصر نائب (placeholder)؛ صيغة مختصرة (shorthand) |
| fallback; default value | بديل احتياطي (fallback)؛ القيمة الافتراضية |
| type definitions; type checking; type inference; type safety | تعريفات الأنواع (type definitions)؛ فحص الأنواع (type checking)؛ استنتاج الأنواع (type inference)؛ أمان الأنواع (type safety) |
| accessibility; screen reader; observability; optimistic update | إمكانية الوصول (accessibility)؛ قارئ الشاشة (screen reader)؛ المراقبة (observability)؛ تحديث متفائل (optimistic update) |
| imperative; declarative; destructure; mutate, mutation; reassign | أمري (imperative)؛ تصريحي (declarative)؛ التفكيك (destructuring)؛ يعدّل، التعديل (mutation)؛ يعيد الإسناد (reassign) |
| overhead; bottleneck; trade-off; edge case; boilerplate; race condition | عبء إضافي (overhead)؛ عنق الزجاجة (bottleneck)؛ مقايضة (trade-off)؛ حالة نادرة (edge case)؛ شيفرة متكررة (boilerplate)؛ حالة تسابق (race condition) |
| vulnerability; escape hatch; opt in, opt out | ثغرة (vulnerability)؛ مخرج (escape hatch)؛ يفعّل صراحةً (opt in)، يستثني (opt out) |

**3. Ordinary words are Arabic without brackets:** application, app تطبيق، project مشروع، library مكتبة، file ملف، directory / folder مجلد، path مسار، root الجذر، code الشيفرة، option خيار، command أمر، command line سطر الأوامر، flag خيار، default الافتراضي، configuration الإعدادات، config file ملف الإعدادات، configure يضبط، example مثال، error خطأ، warning تحذير، performance الأداء، feature ميزة، version, release إصدار، browser متصفح، production / development الإنتاج / التطوير، the build البناء، user مستخدم، user interface, UI واجهة المستخدم، page صفحة، link رابط، button زر، image صورة، data البيانات، database قاعدة البيانات، custom مخصص، support يدعم، debugging تصحيح الأخطاء، documentation التوثيق، terminal الطرفية، port المنفذ، host المضيف، network الشبكة، environment البيئة، community المجتمع، maintainer القائم على المشروع، built-in مدمج، out of the box دون إعداد، under the hood داخليًا، by design عن قصد، gotcha أمر يجب الانتباه له، best practice أفضل ممارسة، reload يعيد التحميل.

A word in none of the lists: if developers normally say it in English, leave it in English.

Names stay English without «الـ»: Svelte, SvelteKit, Vite, Rollup, TypeScript, JavaScript, Node, Bun, Deno, Vercel, Netlify, Cloudflare, Vitest, Playwright, Storybook, Tailwind, React, Vue, Claude Code. Svelte and SvelteKit are masculine: «يوفّر Svelte…». The CLI is «الـ CLI» or by its command `sv`. HTML, CSS, JSON, URL: «ملف HTML»، «الـ CSS»، «الـ URL».

## Fixed texts

| English | Arabic |
|---|---|
| Installation; Usage; Setup; Options; Example; Examples; Further reading; See also; What you get | التثبيت؛ الاستخدام؛ الإعداد؛ الخيارات؛ مثال؛ أمثلة؛ قراءة إضافية؛ انظر أيضًا؛ ما الذي تحصل عليه |
| Troubleshooting; Deprecated; Available since 2.26 | استكشاف الأخطاء وإصلاحها؛ مهمل؛ متاح منذ الإصدار 2.26 |
| `<span class="tag">default</span>`, `<span class="tag deprecated">deprecated</span>` | افتراضي؛ مهمل (the words inside the span) |
| See the … section / docs | انظر قسم …؛ انظر توثيق … |
| the tutorial; the playground; the reference docs; the migration guide | الدليل التفاعلي؛ الـ playground؛ توثيق المرجع؛ دليل الـ migration |
| (in the tutorial) click the `solve` button | اضغط الزر «الحل» |
| Legacy mode (box) | the site adds the title of the box itself |

### Titles of the pages

The kit writes the titles of the pages of docs and tutorial (tools/titles.json). In a text or link that names a page or section by its title, use the same words:

- Overview: نظرة عامة · Introduction: مقدمة · Instructions: التعليمات · Local setup: الإعداد المحلي · Remote setup: الإعداد عن بُعد · Tools: الأدوات
- Resources: الموارد · Prompts: الـ prompts · CLI: سطر الأوامر (CLI) · MCP server: الـ MCP server · Skills: الـ skills · Subagents: الـ subagents
- Plugins: الـ plugins · AI: الذكاء الاصطناعي · Frequently asked questions: الأسئلة الشائعة · Commands: الأوامر · AI tools: أدوات الذكاء الاصطناعي · Enhanced images: الصور المحسّنة
- Experimental: الميزات التجريبية · SvelteKit adapter: الـ adapter في SvelteKit · [create your own]: [أنشئ add-on خاصًا بك] · Add-ons: الـ add-ons · Docs: التوثيق · Creating a project: إنشاء مشروع
- Project types: أنواع المشاريع · Project structure: بنية المشروع · Web standards: معايير الويب · Getting started: البدء · Routing: الـ routing · Loading data: تحميل البيانات
- Form actions: الـ form actions · Page options: خيارات الصفحة · State management: إدارة الحالة · Remote functions: الـ remote functions · Environment variables: متغيرات البيئة · Core concepts: المفاهيم الأساسية
- Building your app: بناء تطبيقك · Adapters: الـ adapters · Zero-config deployments: النشر دون إعداد · Node servers: خوادم Node · Bun servers: خوادم Bun · Static site generation: توليد المواقع الثابتة (SSG)
- Single-page apps: تطبيقات الصفحة الواحدة (SPA) · Writing adapters: كتابة الـ adapters · Build and deploy: البناء والنشر · Advanced routing: الـ routing المتقدم · Hooks: الـ hooks · Errors: الأخطاء
- Link options: خيارات الروابط · Service workers: الـ service workers · Server-only modules: الـ modules الخاصة بالخادم · Snapshots: الـ snapshots · Page state & shallow routing: حالة الصفحة والـ shallow routing · Observability: المراقبة (observability)
- Packaging: إنشاء الـ packages · Advanced: موضوعات متقدمة · Auth: المصادقة · Performance: الأداء · Icons: الأيقونات · Images: الصور
- Accessibility: إمكانية الوصول · SEO: تحسين الظهور في محركات البحث (SEO) · Best practices: أفضل الممارسات · Integrations: التكاملات · Breakpoint Debugging: تصحيح الأخطاء بنقاط التوقف · Migrating to SvelteKit v2: الـ migration إلى SvelteKit 2
- Migrating to SvelteKit v3: الـ migration إلى SvelteKit 3 · Additional resources: موارد إضافية · Glossary: مسرد SvelteKit · Appendix: ملاحق · Command Line Interface: واجهة سطر الأوامر · Types: الأنواع
- Reference: المرجع · Legacy: الواجهات القديمة · .svelte files: ملفات ‎.svelte · .svelte.js and .svelte.ts files: ملفات ‎.svelte.js و‎.svelte.ts · What are runes?: ما الـ runes؟ · Runes: الـ runes
- Basic markup: أساسيات الـ markup · in: and out:: ‎in:‎ و‎out:‎ · Template syntax: صياغة الـ template · Scoped styles: الـ scoped styles · Global styles: الأنماط العامة · Custom properties: الخصائص المخصصة
- Nested <style> elements: عناصر <style> المتداخلة · Styling: التنسيق · Special elements: العناصر الخاصة · Stores: الـ stores · Context: الـ context · Lifecycle hooks: الـ lifecycle hooks
- Imperative component API: الـ API الأمري للـ component · Hydratable data: بيانات قابلة للـ hydration · Runtime: وقت التشغيل · Testing: الاختبار · Custom elements: الـ custom elements · Browser support: دعم المتصفحات
- Svelte 4 migration guide: دليل الـ migration إلى Svelte 4 · Svelte 5 migration guide: دليل الـ migration إلى Svelte 5 · Custom renderers: الـ custom renderers · Misc: متفرقات · Compiler errors: أخطاء المصرّف · Compiler warnings: تحذيرات المصرّف
- Runtime errors: أخطاء وقت التشغيل · Runtime warnings: تحذيرات وقت التشغيل · Reactive let/var declarations: تصريحات let وvar التفاعلية · Reactive $: statements: عبارات ‎$:‎ التفاعلية · $$props and $$restProps: $$props و$$restProps · Legacy APIs: الواجهات القديمة
- Welcome to Svelte: مرحبًا بك في Svelte · Your first component: أول component لك · Dynamic attributes: السمات الديناميكية · Nested components: الـ components المتداخلة · HTML tags: وسوم HTML · State: الحالة
- Deep state: الـ deep state · Derived state: الـ derived state · Inspecting state: فحص الحالة · Effects: الـ effects · Universal reactivity: الـ reactivity في كل مكان · Reactivity: الـ reactivity
- Declaring props: التصريح عن الـ props · Default values: القيم الافتراضية · Spread props: الـ spread props · Props: الـ props · If blocks: كتل if · Else blocks: كتل else
- Else-if blocks: كتل else if · Each blocks: كتل each · Keyed each blocks: كتل each ذات المفتاح · Await blocks: كتل await · Logic: المنطق · DOM events: أحداث الـ DOM
- Inline handlers: المعالجات المضمّنة · Capturing: الـ capturing · Component events: أحداث الـ component · Spreading events: الـ spread للأحداث · Events: الأحداث · Text inputs: حقول النص
- Numeric inputs: حقول الأرقام · Checkbox inputs: مربعات الاختيار · Select bindings: الـ bindings مع select · Group inputs: الحقول المجمّعة · Select multiple: الاختيار المتعدد · Textarea inputs: حقول textarea
- Bindings: الـ bindings · The class attribute: السمة class · The style directive: التوجيه style · Component styles: أنماط الـ component · Classes and styles: الأصناف والأنماط · The attach tag: الوسم attach
- Attachment factories: مصانع الـ attachments · Attachments: الـ attachments · The transition directive: التوجيه transition · Adding parameters: إضافة معاملات · In and out: in وout · Custom CSS transitions: الـ transitions المخصصة بالـ CSS
- Custom JS transitions: الـ transitions المخصصة بالـ JS · Transition events: أحداث الـ transition · Global transitions: الـ transitions العامة · Key blocks: كتل key · Transitions: الـ transitions · Basic Svelte: أساسيات Svelte
- Raw state: الـ raw state · Reactive classes: الأصناف التفاعلية · Getters and setters: الـ getters والـ setters · Reactive built-ins: الكائنات المدمجة التفاعلية · Advanced reactivity: الـ reactivity المتقدمة · Snippets and render tags: الـ snippets والوسم render
- Passing snippets to components: تمرير الـ snippets إلى الـ components · Implicit snippet props: الـ snippets كـ props ضمنية · Reusing content: إعادة استخدام المحتوى · Tweened values: القيم المتدرجة (tween) · Springs: الـ springs · Motion: الحركة
- Contenteditable bindings: الـ bindings مع contenteditable · Each block bindings: الـ bindings في كتل each · Media elements: عناصر الوسائط · Dimensions: الأبعاد · This: this · Component bindings: الـ bindings مع الـ component
- Binding to component instances: الـ binding مع نسخة الـ component · Advanced bindings: الـ bindings المتقدمة · Deferred transitions: الـ transitions المؤجلة · Animations: الـ animations · Advanced transitions: الـ transitions المتقدمة · setContext and getContext: setContext وgetContext
- Context API: الـ Context API · <svelte:window> bindings: الـ bindings في <svelte:window> · Sharing code: مشاركة الشيفرة · Exports: الـ exports · Congratulations!: تهانينا! · Next steps: الخطوات التالية
- Advanced Svelte: Svelte المتقدم · Tutorial: الدليل التفاعلي · Blog: المدونة · Part 1: الجزء الأول · Part 2: الجزء الثاني

## One wording on all pages

| English | Always |
|---|---|
| the hook / rune / option … called X | «الـ hook المسمّى `handle`»؛ «الـ rune المسمّى `$state`» or only «`$state`» with an Arabic word before it; «الخيار `ssr`» |
| state is reactive; reactive state; reactive statement; reactive class | «الحالة تفاعلية»؛ «حالة تفاعلية»؛ «عبارة تفاعلية»؛ «صنف تفاعلي»; the noun «الـ reactivity» |
| track, tracked; dependency (of an effect) | «يتتبّع»؛ «الـ dependencies» |
| the effect runs, reruns | «يعمل الـ effect»، «يعمل الـ effect من جديد» |
| server-only; browser-only | «خاص بالخادم»؛ «خاص بالمتصفح» |
| a component's instance; mounted component | «نسخة الـ component (instance)»؛ «بعد الـ mount» |
| resolve a promise, reject | «يكتمل الـ promise»؛ «يفشل الـ promise» |
| `.svelte` file | «ملف `.svelte`» with the code marks |
| static assets | «الـ assets الثابتة (static)» |
| fallback value; default value | «قيمة احتياطية (fallback)»؛ «قيمة افتراضية» |
| nullish; truthy, falsy | «فارغة (nullish)»؛ truthy وfalsy stay English |
| primitive value; enumerable; arrow function | «قيمة بسيطة (primitive)»؛ «قابل للعدّ (enumerable)»؛ «دالة سهمية (arrow function)» |
| escape hatch | «مخرج طوارئ (escape hatch)» |
| analytics; logging | «التحليلات (analytics)»؛ «التسجيل (logging)» |
| identity function; type arguments | «دالة الهوية (identity function)»؛ «معاملات الأنواع (type arguments)» |
| renderer; host, guest, crossing (of custom renderers); package; iterable; lifecycle; shim; prop-drilling | stay English |
| demo (link) | «مثال» |
| minimal implementation | «تنفيذ مبسّط» |
| control flow | «سير التنفيذ (control flow)» |
| migrate (verb) | «ينتقل إلى»، «ينقل التطبيق إلى»؛ the noun «الـ migration» |
| type annotation | «توضيحات الأنواع (type annotation)» |
| namespace; alias | «فضاء الأسماء (namespace)»؛ «اسم بديل (alias)» |
| ambient types, ambient module | «الأنواع المحيطة (ambient)»؛ «module محيط» |
| stack trace; history entry, history stack | «تتبّع المكدّس (stack trace)»؛ «عنصر السجل (history entry)»، «مكدّس السجل» |
| modal; layout shift; latency | «نافذة حوار (modal)»؛ «اهتزاز التخطيط (layout shift)»؛ «زمن التأخير (latency)» |
| shallow navigation | «التنقّل الضحل (shallow)»; the feature is «الـ shallow routing» |
| read-only | «للقراءة فقط» |
| memoized, curried, peer dependency, reverse proxy, polling, intro, outro | stay English |
| people who are thanked | no guess of their gender |

## Writing

- Western digits. Arabic punctuation (، ؛ ؟). Prose quotes «…». Tanween before the alif: «تلقائيًا».
- «الـ» and the English word have a space between them: «الـ snippet»، «بالـ cache»، «للـ component»، «والـ stores». Without an article: «لـ Svelte»، «بـ SvelteKit».
- English terms are masculine (الـ component يعرض، الـ effect يعمل); their plurals take the feminine singular (الـ components تعمل، هذه الـ stores). «دالة»، «خاصية»، «حالة» and other Arabic words keep their own gender.
- No Arabic dual or ending on an English word: «اثنان من الـ stores»، «الـ component الخاص بك».
- `API`: «الـ API»، «الـ APIs», never واجهة.
- A sentence, heading or list item should not begin with inline code or an English word when an Arabic word can come first: «يوفّر Svelte…»، «الـ rune المسمّى `$state`…». Headings that are only a name in code (`## $state.raw`) stay as they are.
- No direction marks, no «تم + مصدر» chains (write the verb), no English comma after an Arabic word.

## Marks of the kit

- Exactly as in English: lines `⟦CODE 1⟧` and `⟦API⟧`, inline `code`, link targets, HTML tags with their attributes, table shape, list items with their indentation and numbers, paragraphs, and the marks `> [!NOTE]`, `> [!LEGACY]`, `> [!DETAILS]` at the start of a box.
- Translated: link texts, headings, table texts, the words after `[!DETAILS]`, text between HTML tags (`<summary>`, `<figcaption>`, `<p>`), and the attributes `alt`, `title`.
- HTML comments (`<!-- prettier-ignore-start -->`) stay.
- Blog posts begin with `title:` and `description:` between `---` lines: only their values are Arabic. A value that holds a colon and a space, or begins with a quote or a backtick, stands in "…".
- Do not write heading ids (`[#…]`): the kit adds the English ones, so links keep working.
- Code comments and texts inside code stay English. So do messages quoted from the compiler.
- Emphasis: `_word_` directly beside Arabic letters does not work; leave a space or a mark before and after it, or use `**…**`.
- `python3 tools/translate.py check <page>` must be clean. Its `hint` lines show first uses in a section that may lack their brackets: look at each one, correct it when it is right; a wrong hint may stay. When the check reports a word that is right in that place, use another wording.
