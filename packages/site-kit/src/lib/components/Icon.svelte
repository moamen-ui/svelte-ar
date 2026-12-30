<!--@component
use an svg icon that was provided through `Icons.svelte` from
- https://github.com/jacobmischka/svelte-feather-icon
- https://feathericons.com/
-->
<script lang="ts">
	let {
		name,
		size = 20
	}: {
		name: string;
		size?: string | number;
	} = $props();
</script>

<svg width={size} height={size} class:directional={/^arrow-(left|right)/.test(name)}>
	<use href="#{name}" />
</svg>

<style>
	/* arrows point the other way in a right to left page */
	.directional:dir(rtl) {
		transform: scaleX(-1);
	}

	svg {
		position: relative;
		overflow: hidden;
		vertical-align: middle;
		-o-object-fit: contain;
		object-fit: contain;
		-webkit-transform-origin: center center;
		transform-origin: center center;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		fill: none;
	}
</style>
