import '@sveltejs/site-kit/polyfills';
import flexsearch, { type Index as FlexSearchIndex } from 'flexsearch';
import { terms } from './arabic';
import type { Block, BlockGroup } from './types';

// @ts-expect-error
const Index = (flexsearch.Index as FlexSearchIndex) ?? flexsearch;

/** If the search is already initialized */
export let inited = false;

let indexes: FlexSearchIndex[];

const map = new Map<string, Block>();

const hrefs = new Map<string, string>();

/** The address of a page or a section holds its English title: many readers search for that */
function english(block: Block) {
	return block.href.replace(/^.*[/#]/, '').replace(/-/g, ' ');
}

/**
 * Initialize the search index
 */
export function init(blocks: Block[]) {
	if (inited) return;

	// we have multiple indexes, so we can rank sections (migration guide comes last)
	const max_rank = Math.max(...blocks.map((block) => block.rank ?? 0));

	const create = () =>
		// @ts-expect-error
		new Index({ tokenize: 'forward', encode: terms });
	indexes = Array.from({ length: max_rank + 1 }, create);

	for (const block of blocks) {
		const title = block.breadcrumbs.at(-1);
		map.set(block.href, block);
		// NOTE: we're not using a number as the ID here, but it is recommended:
		// https://github.com/nextapps-de/flexsearch#use-numeric-ids
		// If we were to switch to a number we would need a second map from ID to block
		// We need to keep the existing one to allow looking up recent searches by URL even if docs change
		// It's unclear how much browsers do string interning and how this might affect memory
		// We'd probably want to test both implementations across browsers if memory usage becomes an issue
		// TODO: fix the type by updating flexsearch after
		// https://github.com/nextapps-de/flexsearch/pull/364 is merged and released
		indexes[block.rank ?? 0].add(block.href, `${title} ${english(block)} ${block.content}`);

		hrefs.set(block.breadcrumbs.join('::'), block.href);
	}

	inited = true;
}

const CURRENT_SECTION_BOOST = 2;
const EXACT_MATCH_BOOST = 10;
const WORD_MATCH_BOOST = 4;
const NEAR_MATCH_BOOST = 2;
const BREADCRUMB_LENGTH_BOOST = 0.2;
const RANK_PENALTY = 1;

interface Entry {
	block: Block;
	score: number;
	rank: number;
}

/**
 * Search for a given query in the existing index
 */
export function search(query: string, path: string): BlockGroup[] {
	// compared as the index stores them, so that Arabic words match with and without the article
	const wanted = ` ${terms(query).join(' ')}`;
	const normal = (text: string) => ` ${terms(text).join(' ')} `;
	const exact_match = { test: (text: string) => normal(text) === `${wanted} ` };
	const word_match = { test: (text: string) => normal(text).includes(`${wanted} `) };
	const near_match = { test: (text: string) => normal(text).includes(wanted) };

	const parts = path.split('/');

	const blocks = indexes
		.flatMap((index) => index.search(query))
		// @ts-expect-error flexsearch types are wrong i think?
		.map(lookup)
		.map((block, rank) => {
			const block_parts = block.href.split('/');

			// prioritise current section and higher-ranked content
			let score = -(block.rank ?? 0) * RANK_PENALTY;
			const matching_parts = block_parts.findIndex((part, i) => part !== parts[i]);
			score +=
				(matching_parts === -1 ? block_parts.length : matching_parts) * CURRENT_SECTION_BOOST;

			const titles = [...block.breadcrumbs, english(block)];

			if (titles.some((text) => exact_match.test(text))) {
				score += EXACT_MATCH_BOOST;
			} else if (titles.some((text) => word_match.test(text))) {
				score += WORD_MATCH_BOOST;
			} else if (titles.some((text) => near_match.test(text))) {
				score += NEAR_MATCH_BOOST;
			}

			// prioritise branches over leaves
			score -= block.breadcrumbs.length * BREADCRUMB_LENGTH_BOOST;

			const entry: Entry = { block, score, rank };

			return entry;
		});

	const grouped: Record<string, { breadcrumbs: string[]; entries: Entry[] }> = {};

	for (const entry of blocks) {
		const breadcrumbs = entry.block.breadcrumbs.slice(0, 2);
		const group = (grouped[breadcrumbs.join('::')] ??= {
			breadcrumbs,
			entries: []
		});

		group.entries.push(entry);
	}

	const sorted = Object.values(grouped);

	// sort blocks within groups...
	for (const group of sorted) {
		group.entries.sort((a, b) => b.score - a.score || a.rank - b.rank);
	}

	// ...then sort groups
	sorted.sort((a, b) => b.entries[0].score - a.entries[0].score);

	return sorted.map((group) => {
		return {
			breadcrumbs: group.breadcrumbs,
			blocks: group.entries.map((entry) => entry.block)
		};
	});
}

/**
 * Get a block with details by its href
 */
export function lookup(href: string) {
	return map.get(href)!;
}
