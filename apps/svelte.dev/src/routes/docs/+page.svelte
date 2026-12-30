<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { link } from '@sveltejs/site-kit/site';

	// The old Svelte 3 docs used one giant docs page for everything, with hashes marking sections.
	// This mapping does a best effort to redirect to the new docs.
	const mappings = [
		['before-we-begin', 'overview'],
		['getting-started', 'overview'],
		['component-format', 'svelte-files'],
		['template-syntax-if', 'if'],
		['template-syntax-each', 'each'],
		['template-syntax-await', 'await'],
		['template-syntax-key', 'key'],
		['template-syntax-element-directives', 'basic-markup'],
		['template-syntax-element-directives-bind', 'bindings'],
		['template-syntax-element-directives-class', 'class'],
		['template-syntax-element-directives-style', 'style'],
		['template-syntax-element-directives-use-action', 'use'],
		['template-syntax-element-directives-transition-fn', 'transition'],
		['template-syntax-element-directives-in-fn-out-fn', 'in-and-out'],
		['template-syntax-element-directives-animate-fn', 'animate'],
		['template-syntax-component-directives', 'basic-markup'],
		// not sure what lived here
		// if I guessed right, there's not a great one for this
		['template-syntax-svelte', 'svelte-window'],
		['template-syntax', 'basic-markup'],
		['run-time-svelte-store', 'svelte-store'],
		['run-time-svelte-motion', 'svelte-motion'],
		['run-time-svelte-transition', 'svelte-transition'],
		['run-time-svelte-animate', 'svelte-animate'],
		['run-time-svelte-easing', 'svelte-easing'],
		['run-time-client-side-component-api', 'imperative-component-api'],
		['run-time-custom-element-api', 'custom-elements'],
		['run-time-server-side-component-api', 'imperative-component-api'],
		['run-time-svelte', 'svelte'],
		['run-time', 'svelte'],
		['compile-time', 'svelte-compiler'],
		['accessibility-warnings', 'compiler-warnings']
	];

	function get_url_to_redirect_to() {
		const hash = page.url.hash.replace(/^#/i, '');

		if (!hash) return;

		for (const [old_id, new_id] of mappings) {
			if (hash === old_id) return link(`/docs/svelte/${new_id}`);
		}
	}

	onMount(() => {
		const redirect = get_url_to_redirect_to();
		if (redirect) {
			goto(redirect, { replaceState: true });
		}
	});
</script>

<svelte:head>
	<title>التوثيق • Svelte بالعربية</title>
	<meta name="description" content="توثيق Svelte وSvelteKit بالعربية" />
</svelte:head>

<div class="page">
	<h1>التوثيق</h1>
	<p>
		انتقل إلى توثيق <a href={link('/docs/svelte')}>Svelte</a> أو
		<a href={link('/docs/kit')}>SvelteKit</a>، أو اختر من أين تبدأ:
	</p>

	<div class="options">
		<a href={link('/tutorial')}>
			<h2>أنا جديد تمامًا هنا</h2>
			<p>نوصيك بالبدء بالدليل التفاعلي، وهو يعلّمك استخدام Svelte هنا في متصفحك مباشرةً.</p>
		</a>

		<a href={link('/docs/svelte/v5-migration-guide')}>
			<h2>أنقل تطبيقًا من Svelte 4</h2>
			<p>
				إن كانت لديك خبرة بإصدار أقدم من Svelte، فسيطلعك دليل الـ migration على ما تغيّر في Svelte 5.
			</p>
		</a>

		<a href={link('/docs/svelte/arabic-terms')}>
			<h2>أبحث عن معنى مصطلح</h2>
			<p>
				تبقى المصطلحات التقنية بالإنجليزية في هذه الترجمة، وتجد في هذه الصفحة مقابلها العربي
				ومعناها.
			</p>
		</a>

		<a href={link('/playground')} class="external">
			<h2>أريد أن أجرّبه فحسب</h2>
			<p>
				توجّه إلى الـ playground في الموقع الأصلي لترى الأمثلة، وتنشئ تطبيقات Svelte في المتصفح،
				وتشاركها مع غيرك.
			</p>
		</a>

		<a href="https://v4.svelte.dev" class="external">
			<h2>أبحث عن التوثيق القديم</h2>
			<p>
				إن كنت تطوّر موقعًا يستخدم Svelte 3 أو Svelte 4 فقط، فقد يفيدك الموقع القديم (بالإنجليزية)
				مرجعًا إلى أن تنتقل إلى الإصدار الجديد.
			</p>
		</a>

		<a href={link('/chat')} class="external">
			<h2>ساعدوني! لا أعرف كيف أكمل</h2>
			<p>
				انضم إلى خادم Discord (بالإنجليزية)، حيث تلتقي بمستخدمي Svelte وتطرح عليهم أسئلتك. إنه مثل
				LLM لكن مع بشر.
			</p>
		</a>
	</div>
</div>

<style>
	.page {
		padding: var(--sk-page-padding-top) var(--sk-page-padding-side);
		max-width: var(--sk-page-content-width);
		box-sizing: content-box;
		margin: auto;
		text-wrap: balance;
	}

	.options a {
		display: block;
		color: inherit;
		text-decoration: none;
		margin: 1em -1.6rem;
		padding: 1.6rem;
		background-color: var(--sk-bg-1);
		border-radius: var(--sk-border-radius);

		&:hover {
			background-color: var(--sk-bg-2);
			filter: drop-shadow(1px 2px 4px rgb(0 0 0 / 0.1));
			text-decoration: none;
			transform: var(--safari-fix);
			-webkit-transform: var(--safari-fix);

			h2 {
				text-decoration: underline;
			}
		}

		h2 {
			position: relative;
			padding-inline-end: 4rem;

			&::after {
				content: '';
				position: absolute;
				width: 3rem;
				height: 3rem;
				top: 0.2rem;
				inset-inline-end: 0;

				background: var(--sk-fg-accent);
				mask: url(icons/arrow-right) no-repeat 100% 50%;
				mask-size: 100%;
				transform: scaleX(-1);
			}

			.external &::after {
				mask-image: url(icons/external-link);
			}
		}

		p:last-child {
			margin-bottom: 0;
		}

		@media (min-width: 30em) {
			margin: 1em -2.4rem;
			padding: 2.4rem;
		}
	}
</style>
