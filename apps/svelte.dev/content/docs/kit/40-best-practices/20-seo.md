---
title: "تحسين الظهور في محركات البحث (SEO)"
---

أهم جانب في تحسين الظهور في محركات البحث (SEO) هو إنشاء محتوى عالي الجودة تشير إليه روابط كثيرة من أنحاء الويب. ومع ذلك، هناك بعض الاعتبارات التقنية عند بناء المواقع التي تحقق ترتيبًا جيدًا.

## دون إعداد [#Out-of-the-box]

### SSR

مع أن محركات البحث تحسّنت في السنوات الأخيرة في فهرسة المحتوى المعروض بـ JavaScript على جانب العميل (client)، فإن المحتوى المعروض على الخادم (server) يُفهرس بوتيرة أعلى وبموثوقية أكبر. ويستخدم SvelteKit الـ SSR افتراضيًا، ومع أنه يمكنك تعطيله في [`handle`](hooks#handle)، فينبغي أن تبقيه مفعّلًا ما لم يكن لديك سبب وجيه لإيقافه.

> [!NOTE] عرض الصفحات في SvelteKit قابل للضبط بدرجة كبيرة، ويمكنك تنفيذ [العرض الديناميكي (dynamic rendering)](https://developers.google.com/search/docs/advanced/javascript/dynamic-rendering) عند الضرورة. لكن ذلك غير موصى به عمومًا، لأن للـ SSR فوائد أخرى تتجاوز الـ SEO.

### الأداء [#Performance]

تؤثر مؤشرات مثل [Core Web Vitals](https://web.dev/vitals/#core-web-vitals) في ترتيب الموقع في محركات البحث. ولأن Svelte وSvelteKit يضيفان عبئًا (overhead) ضئيلًا، فإنهما يسهّلان بناء مواقع عالية الأداء. ويمكنك اختبار أداء موقعك بأداتي Google هاتين: [PageSpeed Insights](https://pagespeed.web.dev/) و[Lighthouse](https://developers.google.com/web/tools/lighthouse). وبعدد قليل من الإجراءات الأساسية، مثل استخدام وضع [العرض الهجين (hybrid rendering)](glossary#Hybrid-app) الافتراضي في SvelteKit و[تحسين صورك](images)، يمكنك تحسين سرعة موقعك كثيرًا. واقرأ [صفحة الأداء](performance) لمزيد من التفاصيل.

### الـ URLs الموحَّدة [#Normalized-URLs]

يعيد SvelteKit توجيه المسارات (pathname) التي تنتهي بشرطة مائلة إلى المسارات التي لا تنتهي بها (أو العكس بحسب [إعداداتك](page-options#trailingSlash))، لأن تكرار الـ URLs سيئ لـ SEO.

## الإعداد اليدوي [#Manual-setup]

### &lt;title&gt; و&lt;meta&gt; [#title-and-meta]

ينبغي أن تحتوي كل صفحة على عنصرين (element) `<title>` و`<meta name="description">` مكتوبين جيدًا وفريدين داخل [`<svelte:head>`](../svelte/svelte-head). ويمكنك الاطلاع على إرشادات كتابة العناوين والأوصاف الوصفية، إلى جانب اقتراحات أخرى لجعل المحتوى مفهومًا لمحركات البحث، في توثيق Google عن [فحوصات SEO في Lighthouse](https://web.dev/lighthouse-seo/).

> [!NOTE] من الأنماط الشائعة إرجاع بيانات `data` متعلقة بـ SEO من الـ [`load`](load) functions الخاصة بالصفحات، ثم استخدامها (عبر [`page.data`]($app-state)) داخل `<svelte:head>` في الـ [layout](routing#layout) الجذر.

### الـ sitemaps [#Sitemaps]

تساعد [الـ sitemaps](https://developers.google.com/search/docs/advanced/sitemaps/build-sitemap) محركات البحث على ترتيب أولويات الصفحات داخل موقعك، وخصوصًا عندما يكون لديك قدر كبير من المحتوى. ويمكنك إنشاء sitemap ديناميكيًا (dynamic) باستخدام endpoint:

```js
/// file: src/routes/sitemap.xml/+server.js
export async function GET() {
	return new Response(
		`
		<?xml version="1.0" encoding="UTF-8" ?>
		<urlset
			xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
			xmlns:xhtml="http://www.w3.org/1999/xhtml"
			xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
			xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
			xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
			xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
		>
			<!-- <url> elements go here -->
		</urlset>`.trim(),
		{
			headers: {
				'Content-Type': 'application/xml'
			}
		}
	);
}
```
