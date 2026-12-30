<script lang="ts">
	import { writable } from 'svelte/store';
	import Folder from './Folder.svelte';
	import * as context from './context.js';
	import Modal from '#lib/components/Modal.svelte';
	import { solution } from '../state.svelte';
	import { afterNavigate } from '$app/navigation';
	import type { Exercise } from '#lib/tutorial/index.d.ts';
	import type { Workspace, Item } from '@sveltejs/repl/workspace';

	interface Props {
		exercise: Exercise;
		mobile?: boolean;
		workspace: Workspace;
		constraints: {
			can_create: Set<string>;
			can_remove: Set<string>;
		};
	}

	let { exercise, mobile = false, workspace, constraints }: Props = $props();

	const hidden = new Set(['__client.js', 'node_modules', '__delete']);

	let modal_text = $state('');
	const kinds = { file: 'ملف', directory: 'مجلد' };

	const collapsed = writable({} as Record<string, boolean>);

	afterNavigate(() => {
		collapsed.set({});
	});

	context.set({
		collapsed,

		add: async (name, type) => {
			const expected = $solution[name];

			if (expected && type !== expected.type) {
				modal_text = `المطلوب أن يكون ${name.slice(exercise.scope.prefix.length)} ${kinds[expected.type]}، لا ${kinds[type]}!`;
				return;
			}

			if (!constraints.can_create.has(name)) {
				modal_text =
					'لا يمكن في هذا التمرين إنشاء ملفات أو مجلدات غير هذه:\n' +
					Array.from(constraints.can_create).join('\n');
				return;
			}

			const existing = workspace.files.find((file) => file.name === name);
			if (existing) {
				modal_text = `يوجد ${kinds[existing.type]} بهذا الاسم بالفعل`;
				return;
			}

			const basename = name.split('/').pop()!;

			const file: Item =
				type === 'file'
					? { type, name, basename, text: true, contents: '' }
					: { type, name, basename };

			workspace.add(file);
		},

		rename: async (to_rename, new_name) => {
			const new_full_name = to_rename.name.slice(0, -to_rename.basename.length) + new_name;

			if (workspace.files.some((f) => f.name === new_full_name)) {
				modal_text = `يوجد ملف أو مجلد باسم ${new_full_name} بالفعل`;
				return;
			}

			if (!constraints.can_create.has(new_full_name)) {
				modal_text =
					'لا يمكن في هذا التمرين إنشاء ملفات أو مجلدات غير هذه:\n' +
					Array.from(constraints.can_create).join('\n');
				return;
			}

			if (exercise.a[to_rename.name] && !constraints.can_remove.has(to_rename.name)) {
				modal_text =
					'لا يمكن في هذا التمرين حذف ملفات أو مجلدات غير هذه:\n' +
					Array.from(constraints.can_remove).join('\n');
				return;
			}

			workspace.rename(to_rename, new_full_name);
			workspace.focus();
		},

		remove: async (file) => {
			if (exercise.a[file.name] && !constraints.can_remove.has(file.name)) {
				modal_text =
					'لا يمكن في هذا الفصل حذف ملفات أو مجلدات غير هذه:\n' +
					Array.from(constraints.can_remove).join('\n');
				return;
			}

			workspace.remove(file);
		},

		select: (name) => {
			workspace.select(name);
		},

		// svelte-ignore state_referenced_locally
		workspace
	});

	function is_deleted(file: Item) {
		if (file.type === 'directory') return `${file.name}/__delete` in exercise.a;
		if (file.text) return file.contents.startsWith('__delete');

		return false;
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<ul
	class="filetree"
	class:mobile
	onkeydown={(e) => {
		if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			e.preventDefault();
			const lis = Array.from(e.currentTarget.querySelectorAll('li'));
			const focused = lis.findIndex((li) => li.contains(e.target as HTMLElement));

			const d = e.key === 'ArrowUp' ? -1 : +1;

			lis[focused + d]?.querySelector('button')?.focus();
		}
	}}
>
	<Folder
		prefix={exercise.scope.prefix}
		depth={0}
		directory={{
			type: 'directory',
			name: '',
			basename: exercise.scope.name
		}}
		contents={workspace.files.filter((file) => !hidden.has(file.basename) && !is_deleted(file))}
	/>
</ul>

{#if modal_text}
	<Modal on:close={() => (modal_text = '')}>
		<div class="modal-contents">
			<h2>هذا الإجراء غير متاح</h2>
			<p>{modal_text}</p>
			<button class="raised primary" onclick={() => (modal_text = '')}>حسنًا</button>
		</div>
	</Modal>
{/if}

<style>
	.filetree {
		font: var(--sk-font-ui-small);
		flex: 1;
		overflow-y: auto;
		overflow-x: hidden;
		padding: 1rem 0rem;
		margin: 0;
		background: var(--sk-bg-3);
		list-style: none;
	}

	.filetree.mobile {
		height: 100%;
	}

	.modal-contents p {
		white-space: pre-line;
	}
</style>
