<script lang="ts">
	import { site } from '@sveltejs/site-kit/site';

	/** the pages of the docs have menus on both sides */
	let { docs = false }: { docs?: boolean } = $props();
</script>

<footer class:docs>
	<p>
		موقع غير رسمي أعدّه مشروع <a href="https://github.com/moamen-ui/taareeb">تعريب</a>، ولا يتبع فريق
		Svelte ولم يعتمده. النص الأصلي من إعداد فريق Svelte والمساهمين فيه، وتُرجم بأدوات الذكاء
		الاصطناعي، وقورن بالأصل بها أيضًا في مرة منفصلة. ونرحّب بالتصحيحات.
	</p>
	<p>
		<a href={site.repo}>شيفرة الموقع والترخيص</a> ·
		<a href="{site.repo}/issues">أبلغ عن خطأ في الترجمة</a>
		{#if site.counter}· نعدّ الزيارات بأداة GoatCounter دون ملفات تعريف ارتباط{/if}
	</p>
</footer>

<style>
	footer {
		max-width: var(--sk-page-content-width);
		box-sizing: content-box;
		margin: 0 auto;
		padding: 0 var(--sk-page-padding-side) 3rem;
		color: var(--sk-fg-3);
	}

	p {
		font: var(--sk-font-ui-small);
		margin: 0 0 0.5rem;
	}

	@media (min-width: 52em) {
		.docs {
			margin-inline-start: 28rem;
		}
	}

	@media (min-width: 75em) {
		.docs {
			margin-inline: auto;
		}
	}
</style>
