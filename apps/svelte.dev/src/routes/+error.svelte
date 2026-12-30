<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '#lib/components/NotFound.svelte';
</script>

<svelte:head>
	<title>{page.status}</title>
</svelte:head>

{#if page.status === 404}
	<NotFound />
{:else}
	<NotFound title="حدث خطأ ما!">تعذّر عرض هذه الصفحة. حاول إعادة تحميلها.</NotFound>
{/if}
