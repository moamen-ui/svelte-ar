import { sveltekit } from '@sveltejs/kit/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import adapter from '@sveltejs/adapter-static';
import type { PluginOption, UserConfig } from 'vite';
import { browserslistToTargets } from 'lightningcss';
import browserslist from 'browserslist';
import site from '../../site.json' with { type: 'json' };

const base = new URL(site.url).pathname.replace(/\/$/, '') as '' | `/${string}`;

const plugins: PluginOption[] = [
	enhancedImages(),
	sveltekit({
		adapter: adapter(),

		files: { params: 'src/params-registry.ts' },

		inlineStyleThreshold: 1000,

		// site.json says where the site is published
		paths: { base, relative: false, origin: new URL(site.url).origin },

		prerender: {
			// not linked from any page
			entries: ['*', '/404', '/search'],
			handleHttpError({ referrer, referenceType, message }) {
				if (process.env.LINKS === 'report') return console.log(`BROKEN ${message} | ${referrer}`);
				throw new Error(`${message} when ${referenceType} by ${referrer}`);
			},
			handleMissingId(warning) {
				if (process.env.LINKS === 'report') return console.log(`BROKEN ${warning.message}`);
				throw new Error(warning.message);
			}
		}
	}) as PluginOption
];

const config: UserConfig = {
	plugins,
	css: {
		transformer: 'lightningcss',
		lightningcss: {
			targets: browserslistToTargets(browserslist(['>0.2%', 'not dead']))
		}
	},
	build: {
		cssMinify: 'lightningcss'
	},
	server: {
		fs: { allow: ['../../packages', '../../node_modules', '../../../KIT/kit/packages/kit'] }
	},
	optimizeDeps: {
		exclude: [
			'@sveltejs/site-kit',
			'flexsearch',
			// these are used by the REPL
			'@sveltejs/acorn-typescript',
			'@rollup/browser',
			'acorn',
			'magic-string',
			'resolve.exports',
			'tarparser',
			'zimmerframe',
			'esrap',
			'esrap/languages/ts',
			'tailwindcss'
		],
		include: ['@sveltejs/repl > @sveltejs/svelte-json-tree']
	},
	ssr: {
		noExternal: ['@sveltejs/site-kit', '@sveltejs/repl']
	},
	worker: {
		format: 'es'
	}
};

export default config;
