import { browser } from '$app/env';
import type { state as RollupState } from '#lib/tutorial/adapters/rollup/index.svelte.ts';
import type { Adapter } from '#lib/tutorial/index.d.ts';
import type { File, Item } from '@sveltejs/repl/workspace';

// The exercises of the SvelteKit tutorial need WebContainers, which need HTTP headers
// that a static host cannot send. This site has only the Svelte tutorial, built with Rollup.

let rollup_state = $state.raw<typeof RollupState>({} as any);

export const adapter_state = new (class {
	bundler = $derived(rollup_state.bundler);

	/** Startup progress */
	progress = $derived(rollup_state.progress || { value: 0, text: 'initialising' });
})();

let ready: Promise<Adapter> | undefined = undefined;

function load_rollup() {
	return (ready ??= import('#lib/tutorial/adapters/rollup/index.svelte.ts').then((module) => {
		rollup_state = module.state;
		return module.create();
	}));
}

if (browser) load_rollup();

export async function reset(files: Item[]) {
	await (await load_rollup()).reset(files);
}

export async function update(file: File) {
	await (await load_rollup()).update(file);
}
